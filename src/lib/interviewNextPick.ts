/**
 * gurupo-next-pick / gurupo-next-pick2
 * 取材の「今の取材／次の取材先」を決める。
 * 予定時刻を過ぎても、開始も完了もしていない予定は「今の取材」のまま残す。
 * 「次の取材先」は、取材開始を押したあと（および完了後）にだけ提案する。
 * 提案は開始した店を除いた残りのうち、日付と時刻がいちばん早いもの。
 */
export const GURUPO_NEXT_PICK = "gurupo-next-pick";
export const GURUPO_NEXT_PICK2 = "gurupo-next-pick2";

if (typeof globalThis !== "undefined") {
  (globalThis as unknown as Record<string, unknown>).__gurupoNextPick2 = GURUPO_NEXT_PICK2;
}

const STARTED_KEY_PREFIX = "gurupo-next-pick-started";
const PROPOSED_KEY_PREFIX = "gurupo-next-pick-after";

export type PickableInterview = {
  id: string;
  appointmentDate: string;
  appointmentTime: string;
  storeName?: string;
};

export type StartedInterviewMem = {
  storeId: string;
  date: string;
};

export type ProposedNextMem = {
  storeId: string;
  date: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function storageUid(uid: string): string {
  return uid || "anon";
}

export function startedInterviewStorageKey(uid: string): string {
  return `${STARTED_KEY_PREFIX}:${storageUid(uid)}`;
}

export function proposedNextStorageKey(uid: string): string {
  return `${PROPOSED_KEY_PREFIX}:${storageUid(uid)}`;
}

/** ホーム最上部に出す予定か（取材アポ・再対応のみ。手動の「訪問」は含めない）。 */
export function isInterviewHeroSchedule(id: string, purpose: string): boolean {
  return id.startsWith("appt-") || purpose === "取材アポ" || purpose === "再対応";
}

/** 日付＋時刻の昇順キー。日付や時刻が空のものは後ろへ回す。 */
export function appointmentSortKey(date: string, time: string): string {
  const d = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "9999-99-99";
  const t = time && /^\d{1,2}:\d{2}/.test(time) ? time.padStart(5, "0") : "99:99";
  return `${d}T${t}`;
}

export function compareAppointments(
  a: PickableInterview,
  b: PickableInterview
): number {
  const ka = appointmentSortKey(a.appointmentDate, a.appointmentTime);
  const kb = appointmentSortKey(b.appointmentDate, b.appointmentTime);
  if (ka !== kb) return ka.localeCompare(kb);
  const na = a.storeName ?? "";
  const nb = b.storeName ?? "";
  if (na !== nb) return na.localeCompare(nb, "ja");
  return a.id.localeCompare(b.id);
}

/** 予定時刻を過ぎていて、まだ開始・完了していないとき（遅れ表示用）。 */
export function isLateAppointment(
  date: string,
  time: string,
  todayYmd: string,
  nowHm: string
): boolean {
  if (!date || !time || !/^\d{1,2}:\d{2}/.test(time)) return false;
  const hm = time.length >= 5 ? time.slice(0, 5) : time.padStart(5, "0");
  if (date < todayYmd) return true;
  if (date === todayYmd && hm < nowHm) return true;
  return false;
}

function readDatedStoreId(
  key: string,
  todayYmd: string
): string | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StartedInterviewMem>;
    if (!parsed || parsed.date !== todayYmd || !parsed.storeId) {
      if (parsed && parsed.date && parsed.date !== todayYmd) {
        window.localStorage.removeItem(key);
      }
      return null;
    }
    return parsed.storeId;
  } catch {
    return null;
  }
}

function writeDatedStoreId(key: string, storeId: string, todayYmd: string): void {
  if (!canUseStorage() || !storeId) return;
  const payload: StartedInterviewMem = { storeId, date: todayYmd };
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // 保存できなくても選び方の本体は動く
  }
}

function removeStorageKey(key: string): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function rememberStartedInterview(storeId: string, todayYmd: string, uid: string): void {
  writeDatedStoreId(startedInterviewStorageKey(uid), storeId, todayYmd);
}

export function clearStartedInterview(uid: string): void {
  removeStorageKey(startedInterviewStorageKey(uid));
}

export function readStartedInterviewId(todayYmd: string, uid: string): string | null {
  return readDatedStoreId(startedInterviewStorageKey(uid), todayYmd);
}

export function rememberProposedNext(storeId: string, todayYmd: string, uid: string): void {
  writeDatedStoreId(proposedNextStorageKey(uid), storeId, todayYmd);
}

export function clearProposedNext(uid: string): void {
  removeStorageKey(proposedNextStorageKey(uid));
}

export function readProposedNextId(todayYmd: string, uid: string): string | null {
  return readDatedStoreId(proposedNextStorageKey(uid), todayYmd);
}

/**
 * 未完了の予定（渡された配列）から、今の取材と次の取材先を決める。
 * startedId があるときだけ next を返す（開始前は次を提案しない）。
 * next は開始した店を除いた残りのうち、日付＋時刻がいちばん早いもの
 *（開始中も完了後も同じ）。
 * startedId が配列に残っていればそれが current。完了済みで消えていれば、残りの先頭が current。
 */
export function pickCurrentAndNextInterview<T>(
  items: T[],
  get: (item: T) => PickableInterview,
  opts: { startedId?: string | null } = {}
): { current: T | null; next: T | null; started: boolean } {
  const sorted = [...items].sort((a, b) => compareAppointments(get(a), get(b)));
  if (sorted.length === 0) return { current: null, next: null, started: false };

  const startedId = opts.startedId || "";
  if (startedId) {
    const current = sorted.find((item) => get(item).id === startedId) ?? null;
    const next = sorted.find((item) => get(item).id !== startedId) ?? null;
    if (current) {
      return { current, next, started: true };
    }
    // 開始した店がもう未完了リストにない（完了後）→ 残りの先頭を今の取材、提案の「次は」にも使う
    return { current: next, next, started: true };
  }

  return { current: sorted[0], next: null, started: false };
}

/** 予定の日時をミリ秒に（端末の時刻として読む）。日付が無ければ null。時刻が無ければその日の 23:59 とみなす。 */
export function appointmentTimeMs(date: string, time: string): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [y, m, d] = date.split("-").map(Number);
  const tm = /^(\d{1,2}):(\d{2})/.exec(time || "");
  const hh = tm ? Number(tm[1]) : 23;
  const mm = tm ? Number(tm[2]) : 59;
  return new Date(y, m - 1, d, hh, mm).getTime();
}

/**
 * 取材タブ用（gurupo-next-pick3）：今の時刻にいちばん近い予定を「今の取材」にする。
 * 近さは前後どちらでも時刻の差で比べ、同じ差なら先の予定を優先。日時の無い予定は最後。
 * 取材を開始した店（startedId）があれば、それを今の取材にし、残りでいちばん近いものを「次の取材先」にする。
 * 開始した店がもう一覧に無い（完了後）ときは、残りでいちばん近いものを次の取材先として返す。
 */
export function pickNearestInterview<T>(
  items: T[],
  get: (item: T) => PickableInterview,
  opts: { nowMs: number; startedId?: string | null }
): { current: T | null; next: T | null; started: boolean; ordered: T[] } {
  const rank = (item: T): [number, number] => {
    const p = get(item);
    const ms = appointmentTimeMs(p.appointmentDate, p.appointmentTime);
    if (ms === null) return [Number.POSITIVE_INFINITY, 1];
    return [Math.abs(ms - opts.nowMs), ms >= opts.nowMs ? 0 : 1];
  };
  const ordered = [...items].sort((a, b) => {
    const [da, fa] = rank(a);
    const [db, fb] = rank(b);
    if (da !== db) return da - db;
    if (fa !== fb) return fa - fb;
    return compareAppointments(get(a), get(b));
  });
  if (ordered.length === 0) return { current: null, next: null, started: false, ordered };
  const startedId = opts.startedId || "";
  if (startedId) {
    const current = ordered.find((item) => get(item).id === startedId) ?? null;
    const next = ordered.find((item) => get(item).id !== startedId) ?? null;
    return { current: current ?? next, next, started: true, ordered };
  }
  return { current: ordered[0], next: null, started: false, ordered };
}

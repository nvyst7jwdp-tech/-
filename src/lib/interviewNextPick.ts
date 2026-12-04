/**
 * gurupo-next-pick
 * 取材の「今の取材／次の取材先」を決める。
 * 予定時刻を過ぎても、開始も完了もしていない予定は「今の取材」のまま残す。
 * 「次の取材先」は、取材開始を押したあと（および完了後）にだけ提案する。
 */
export const GURUPO_NEXT_PICK = "gurupo-next-pick";

const STARTED_KEY = "gurupo-next-pick-started";

export type PickableInterview = {
  id: string;
  appointmentDate: string;
  appointmentTime: string;
};

export type StartedInterviewMem = {
  storeId: string;
  date: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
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

export function rememberStartedInterview(storeId: string, todayYmd: string): void {
  if (!canUseStorage() || !storeId) return;
  const payload: StartedInterviewMem = { storeId, date: todayYmd };
  try {
    window.localStorage.setItem(STARTED_KEY, JSON.stringify(payload));
  } catch {
    // 保存できなくても選び方の本体は動く
  }
}

export function clearStartedInterview(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(STARTED_KEY);
  } catch {
    // ignore
  }
}

export function readStartedInterviewId(todayYmd: string): string | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(STARTED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StartedInterviewMem>;
    if (!parsed || parsed.date !== todayYmd || !parsed.storeId) {
      if (parsed && parsed.date && parsed.date !== todayYmd) {
        window.localStorage.removeItem(STARTED_KEY);
      }
      return null;
    }
    return parsed.storeId;
  } catch {
    return null;
  }
}

/**
 * 未完了の予定（渡された配列）から、今の取材と次の取材先を決める。
 * startedId があるときだけ next を返す（開始前は次を提案しない）。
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
    if (current) {
      const next =
        sorted.find((item) => {
          const id = get(item).id;
          if (id === startedId) return false;
          return compareAppointments(get(item), get(current)) > 0;
        }) ?? null;
      return { current, next, started: true };
    }
    // 開始した店がもう未完了リストにない（完了後）→ 残りの先頭を今の取材、提案の「次は」にも使う
    return { current: sorted[0], next: sorted[0], started: true };
  }

  return { current: sorted[0], next: null, started: false };
}

/**
 * 回る順番を「今日の予定」と「今の時刻」に合わせる計算（画面や通信から切り離して確かめられるようにする）。
 * - 今日の予定（お店のアポの日時・予定タブで足した予定）から、今日回るお店を見つける
 * - 予定の時間の順は変えずに、ほかのお店を移動が一番少なく済む所へ入れる
 * - 今出たときに、お店ごとに何時に着くか・予定に間に合うかを出す
 */
import { distanceMeters, orderRoute, type RoutePoint } from "./routeOrder.ts";
import { normalizeEventDate, normalizeEventTime } from "./dateNormalize.ts";

export interface PlannedStop {
  storeId: string;
  /** "HH:MM"（時間が入っていない予定は ""） */
  time: string;
  purpose: string;
}

export interface UnmatchedPlan {
  name: string;
  time: string;
  purpose: string;
}

interface StoreLike {
  id: string;
  name: string;
  status?: string;
  ownerUid?: string;
  interviewerUid?: string;
  appointmentDate?: string;
  appointmentTime?: string;
}

interface ScheduleLike {
  storeName?: string;
  date?: unknown;
  time?: unknown;
  purpose?: string;
}

/** 店名を比べやすくする（全角半角・大文字小文字・空白・記号の違いをならす） */
export function normalizeStoreName(name: string): string {
  return String(name ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・･·.,、。'’"“”()（）［］\[\]「」『』\-ー－〜~!！?？&＆]/g, "");
}

/**
 * 今日回るお店を予定から見つける。
 * - お店のアポ：ステータスが「アポ獲得」で、アポの日が今日、取材担当が自分（担当が空なら登録した人が自分）
 * - 予定タブの予定：自分の予定のうち今日のもの。店名が顧客と同じならそのお店にする（見つからない予定は unmatched）
 * 同じお店が2つあれば時間の早いほうを使う。時間の早い順に返す。
 */
export function plannedStopsForToday(params: {
  stores: StoreLike[];
  schedules: ScheduleLike[];
  uid: string;
  today: string;
}): { planned: PlannedStop[]; unmatched: UnmatchedPlan[] } {
  const { stores, schedules, uid, today } = params;
  const byId = new Map<string, PlannedStop>();
  const put = (p: PlannedStop) => {
    const prev = byId.get(p.storeId);
    if (!prev || (p.time && (!prev.time || p.time < prev.time))) byId.set(p.storeId, p);
  };
  for (const s of stores) {
    if (s.status !== "アポ獲得") continue;
    if (normalizeEventDate(s.appointmentDate) !== today) continue;
    const who = s.interviewerUid || s.ownerUid;
    if (who !== uid) continue;
    put({ storeId: s.id, time: normalizeEventTime(s.appointmentTime, ""), purpose: "アポ" });
  }
  const byName = new Map<string, StoreLike>();
  for (const s of stores) {
    const k = normalizeStoreName(s.name);
    if (k && !byName.has(k)) byName.set(k, s);
  }
  const unmatched: UnmatchedPlan[] = [];
  for (const sc of schedules) {
    if (normalizeEventDate(sc.date) !== today) continue;
    const time = normalizeEventTime(sc.time, "");
    const purpose = String(sc.purpose ?? "") || "訪問";
    const hit = byName.get(normalizeStoreName(String(sc.storeName ?? "")));
    if (hit) put({ storeId: hit.id, time, purpose });
    else if (String(sc.storeName ?? "").trim()) unmatched.push({ name: String(sc.storeName).trim(), time, purpose });
  }
  const planned = [...byId.values()].sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
  unmatched.sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
  return { planned, unmatched };
}

function pathLen(start: { lat: number; lng: number } | null, order: RoutePoint[]): number {
  let total = 0;
  let prev = start;
  for (const p of order) {
    if (prev) total += distanceMeters(prev, p);
    prev = p;
  }
  return total;
}

/**
 * 時間の決まったお店（anchors。時間の早い順に渡す）の順は変えずに、ほかのお店を移動の増え方が一番少ない所へ入れる。
 * anchors がなければ今までどおり近い順（orderRoute）。
 */
export function orderRouteWithAnchors<T extends RoutePoint>(
  start: { lat: number; lng: number } | null,
  anchors: T[],
  others: T[]
): T[] {
  if (anchors.length === 0) return orderRoute(start, others);
  const order = [...anchors];
  // 遠いお店から先に入れると、全体の形が崩れにくい
  const rest = [...others].sort((a, b) => {
    const ref = start ?? anchors[0];
    return distanceMeters(ref, b) - distanceMeters(ref, a) || a.id.localeCompare(b.id);
  });
  for (const p of rest) {
    let bestAt = order.length;
    let bestLen = Infinity;
    for (let i = 0; i <= order.length; i += 1) {
      const cand = [...order.slice(0, i), p, ...order.slice(i)];
      const len = pathLen(start, cand);
      if (len < bestLen - 0.5) {
        bestLen = len;
        bestAt = i;
      }
    }
    order.splice(bestAt, 0, p);
  }
  return order;
}

/** "HH:MM" → 0時からの分。だめなら null */
export function toMinutes(hhmm: string): number | null {
  const m = String(hhmm ?? "").match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function formatClock(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export interface EtaRow {
  /** 着く時刻（0時からの分） */
  arrive: number;
  /** 出る時刻（0時からの分） */
  leave: number;
  /** 予定の時刻に対して、遅れる分（間に合うときは 0 以下＝早く着く分のマイナス）。予定の時刻がなければ null */
  late: number | null;
}

/**
 * 今（nowMin）出たとき、各お店に何時に着くか。
 * 予定の時刻より早く着いたら、その時刻まで待ってから始める（待つ時間も足す）。1軒にいる時間は stayMin。
 */
export function etaChain(nowMin: number, legMinutes: number[], stayMin: number, apptTimes: (string | null)[]): EtaRow[] {
  const rows: EtaRow[] = [];
  let t = nowMin;
  legMinutes.forEach((mv, i) => {
    const arrive = t + mv;
    const appt = apptTimes[i] ? toMinutes(apptTimes[i] as string) : null;
    const start = appt !== null ? Math.max(arrive, appt) : arrive;
    const leave = start + stayMin;
    rows.push({ arrive, leave, late: appt !== null ? arrive - appt : null });
    t = leave;
  });
  return rows;
}

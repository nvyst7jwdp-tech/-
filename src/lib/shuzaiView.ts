/**
 * 取材タブ（取材予定・取材一覧）の見た目のための計算。読むだけで、保存の形は変えない。
 */
import { to100 } from "./score100.ts";

const WD = "日月火水木金土";

function parseYmd(ymd: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
function toYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export type WeekDay = { ymd: string; day: number; wd: string };

/** 週のカレンダーの7日（今日の2日前から4日先まで） */
export function weekDays(todayYmd: string): WeekDay[] {
  const base = parseYmd(todayYmd);
  if (!base) return [];
  const out: WeekDay[] = [];
  for (let i = -2; i <= 4; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    out.push({ ymd: toYmd(d), day: d.getDate(), wd: WD[d.getDay()] });
  }
  return out;
}

/** 「12/8」 */
export function mdLabel(ymd: string): string {
  const d = parseYmd((ymd || "").slice(0, 10));
  return d ? `${d.getMonth() + 1}/${d.getDate()}` : "";
}
/** 「19 火」 */
export function dayWdLabel(ymd: string): string {
  const d = parseYmd(ymd);
  return d ? `${d.getDate()} ${WD[d.getDay()]}` : "";
}
/** 見出しの右の「1.18 Mon」 */
export function headDateLabel(ymd: string): string {
  const d = parseYmd(ymd);
  if (!d) return "";
  return `${d.getMonth() + 1}.${d.getDate()} ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]}`;
}
/** 見出し：今日は「きょうの取材」、ほかは「◯月◯日の取材」 */
export function dayHeading(ymd: string, todayYmd: string): string {
  if (ymd === todayYmd) return "きょうの取材";
  const d = parseYmd(ymd);
  return d ? `${d.getMonth() + 1}月${d.getDate()}日の取材` : "取材";
}

type Appt = { appointmentDate: string; appointmentTime: string };

function byTime<T extends Appt>(a: T, b: T): number {
  if (a.appointmentDate !== b.appointmentDate) return a.appointmentDate.localeCompare(b.appointmentDate);
  // 時刻が空のものは後ろ
  const ta = a.appointmentTime || "99:99";
  const tb = b.appointmentTime || "99:99";
  return ta.localeCompare(tb);
}

/** その日の取材（時刻の早い順。時刻未定は後ろ） */
export function dayItems<T extends Appt>(items: readonly T[], ymd: string): T[] {
  return items.filter((s) => s.appointmentDate === ymd).sort(byTime);
}
/** 選んだ日より後の取材（近い順に max 件） */
export function upcomingAfter<T extends Appt>(items: readonly T[], ymd: string, max = 5): T[] {
  return items.filter((s) => s.appointmentDate > ymd).sort(byTime).slice(0, max);
}
/** 取材のある日の集まり */
export function daysWithItems(items: readonly Appt[]): Set<string> {
  return new Set(items.map((s) => s.appointmentDate).filter(Boolean));
}

/** 「あと2時間」「あと35分」。今日のこれからの取材だけ（それ以外は空） */
export function remainLabel(date: string, time: string, todayYmd: string, nowMs: number): string {
  if (date !== todayYmd) return "";
  const m = /^(\d{1,2}):(\d{2})/.exec(time || "");
  const d = parseYmd(date);
  if (!m || !d) return "";
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Number(m[1]), Number(m[2])).getTime();
  const min = Math.floor((at - nowMs) / 60000);
  if (min <= 0) return "";
  return min >= 60 ? `あと${Math.floor(min / 60)}時間` : `あと${min}分`;
}

type Rec = {
  storeId?: string | null;
  storeName?: string | null;
  recordedAt: string;
  interviewDate?: string;
  outcome?: string | null;
  scoreCard?: { totalScore: number; maxScore: number } | null;
};

/** その店のいちばん新しい取材の記録からの1行（「前回 12/8 ・ 76点」「再対応 ・ 前回 12/14」「はじめての取材」） */
export function prevLine(store: { id: string; name: string }, recs: readonly Rec[]): string {
  const mine = recs
    .filter((r) => (store.id && r.storeId ? r.storeId === store.id : Boolean(store.name) && r.storeName === store.name))
    .sort((a, b) => (b.recordedAt || "").localeCompare(a.recordedAt || ""));
  const last = mine[0];
  if (!last) return "はじめての取材";
  const md = mdLabel(last.interviewDate || last.recordedAt);
  if (last.outcome === "再対応") return md ? `再対応 ・ 前回 ${md}` : "再対応";
  const sc = last.scoreCard;
  const head = md ? `前回 ${md}` : "前回の記録あり";
  return sc ? `${head} ・ ${to100(sc.totalScore, sc.maxScore)}点` : head;
}

export type FlowBar = { id: string; score: number; md: string };

/** 点数の流れ：点数のある記録を新しいほうから max 件とり、古い順に並べる */
export function scoreFlow(recs: readonly (Rec & { id: string })[], max = 5): FlowBar[] {
  return recs
    .filter((r) => r.scoreCard)
    .sort((a, b) => (b.recordedAt || "").localeCompare(a.recordedAt || ""))
    .slice(0, max)
    .reverse()
    .map((r) => ({
      id: r.id,
      score: to100(r.scoreCard!.totalScore, r.scoreCard!.maxScore),
      md: mdLabel(r.interviewDate || r.recordedAt),
    }));
}

/** 記録の時刻「15:15」 */
export function recTime(recordedAt: string): string {
  const d = new Date(recordedAt);
  if (!recordedAt || Number.isNaN(d.getTime())) return "";
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** 日付ごとのまとまり（新しい日付が上、その中は新しい時刻の順） */
export function groupByDay<T extends { recordedAt: string; interviewDate?: string }>(
  recs: readonly T[],
  fallbackYmd: string
): { ymd: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const r of recs) {
    const key = r.interviewDate || fallbackYmd;
    const arr = map.get(key) ?? [];
    arr.push(r);
    map.set(key, arr);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([ymd, items]) => ({
      ymd,
      items: [...items].sort((a, b) => (b.recordedAt || "").localeCompare(a.recordedAt || "")),
    }));
}

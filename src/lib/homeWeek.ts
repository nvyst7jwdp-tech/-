// ホームの「今週の取材・アポ」と、週の日付の下の点。
// 今ある予定（予定タブで足した自分の予定）と、お店のアポ（アポ獲得・取材担当が自分）から作る。読むだけ。
import { storeKey } from "./scheduleMerge.ts";

export interface WeekStoreLike {
  id: string;
  name: string;
  status?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  interviewerUid?: string;
  ownerUid?: string;
  genre?: string;
}

export interface WeekScheduleLike {
  storeName: string;
  date: string;
  time: string;
  purpose: string;
}

export interface WeekItem {
  key: string;
  /** つながる顧客（予定タブの予定で、同じ名前の顧客がないときは空） */
  storeId: string;
  name: string;
  genre: string;
  date: string;
  time: string;
  /** 札に出す種類（取材・商談 など） */
  kind: string;
}

const YMD = /^\d{4}-\d{2}-\d{2}$/;

function addDays(ymd: string, n: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/** 札の言葉：予定の内容が空なら「予定」、長いものは先頭の8字 */
export function kindOf(purpose: string): string {
  const p = (purpose ?? "").trim();
  if (!p) return "予定";
  return p.length > 8 ? `${p.slice(0, 8)}…` : p;
}

/**
 * 自分の取材・アポと予定を1つの並びにする（日付 → 時刻の早い順。時刻のないものはその日の最後）。
 * 同じ店・同じ日・同じ時刻のものは、お店のアポを残して1つにまとめる。
 */
export function myAppointments(stores: readonly WeekStoreLike[], schedules: readonly WeekScheduleLike[], uid: string): WeekItem[] {
  const out: WeekItem[] = [];
  const seen = new Set<string>();
  const byName = new Map<string, WeekStoreLike>();
  for (const s of stores) {
    const k = storeKey(s.name);
    if (k && !byName.has(k)) byName.set(k, s);
  }
  for (const s of stores) {
    if (s.status !== "アポ獲得") continue;
    const date = (s.appointmentDate ?? "").slice(0, 10);
    if (!YMD.test(date)) continue;
    const staff = s.interviewerUid || s.ownerUid || "";
    if (staff !== uid) continue;
    const time = s.appointmentTime ?? "";
    seen.add(`${storeKey(s.name)}|${date}|${time}`);
    out.push({ key: `appt-${s.id}`, storeId: s.id, name: s.name, genre: s.genre ?? "", date, time, kind: "取材" });
  }
  schedules.forEach((sc, i) => {
    const date = (sc.date ?? "").slice(0, 10);
    if (!YMD.test(date)) return;
    const k = storeKey(sc.storeName);
    const slot = `${k}|${date}|${sc.time ?? ""}`;
    if (k && seen.has(slot)) return;
    if (k) seen.add(slot);
    const st = k ? byName.get(k) : undefined;
    out.push({
      key: `sch-${i}-${date}-${sc.time}`,
      storeId: st?.id ?? "",
      name: sc.storeName,
      genre: st?.genre ?? "",
      date,
      time: sc.time ?? "",
      kind: kindOf(sc.purpose),
    });
  });
  return out.sort((a, b) => a.date.localeCompare(b.date) || (a.time || "99:99").localeCompare(b.time || "99:99"));
}

/** 今日から7日先までを、近い順に max 件 */
export function weekAhead(items: readonly WeekItem[], todayYmd: string, max = 4): WeekItem[] {
  const end = addDays(todayYmd, 7);
  return items.filter((it) => it.date >= todayYmd && it.date <= end).slice(0, max);
}

/** 予定のある日の集まり（週の日付の下の点） */
export function daysWithAppointments(items: readonly WeekItem[]): Set<string> {
  return new Set(items.map((it) => it.date));
}

const WD = ["日", "月", "火", "水", "木", "金", "土"];

/** 「きょう 11:00」「12/31 木 13:00」（時刻がなければ日付だけ＋「時刻未定」） */
export function weekWhenLabel(date: string, time: string, todayYmd: string): string {
  const t = time || "時刻未定";
  if (date === todayYmd) return `きょう ${t}`;
  const [y, m, d] = date.split("-").map(Number);
  const wd = WD[new Date(y, m - 1, d).getDay()] ?? "";
  return `${m}/${d} ${wd} ${t}`;
}

/** 「12月30日（水）」 */
export function fullDateLabel(ymd: string): string {
  if (!YMD.test(ymd)) return "";
  const [y, m, d] = ymd.split("-").map(Number);
  return `${m}月${d}日（${WD[new Date(y, m - 1, d).getDay()] ?? ""}）`;
}

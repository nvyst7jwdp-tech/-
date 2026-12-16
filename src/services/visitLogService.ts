// 訪問の結果の記録（visits）。足すことと読むことだけ（書き換え・削除はしない）。
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { ensureOnline } from "../lib/network";
import { addDays, type VisitLog, type VisitResult } from "../lib/visitLog";
import { getTodayDateString } from "./homeDataService";
import type { UserProfile } from "../types/gurupo";

function toLog(id: string, v: Record<string, unknown>): VisitLog {
  return {
    id,
    ownerUid: String(v.ownerUid ?? ""),
    ownerName: String(v.ownerName ?? ""),
    storeId: String(v.storeId ?? ""),
    storeName: String(v.storeName ?? ""),
    storePhone: v.storePhone ? String(v.storePhone) : undefined,
    date: String(v.date ?? ""),
    month: String(v.month ?? ""),
    result: String(v.result ?? ""),
    reason: v.reason ? String(v.reason) : undefined,
    memo: v.memo ? String(v.memo) : undefined,
    nextDate: v.nextDate ? String(v.nextDate) : undefined,
    createdAt: String(v.createdAt ?? ""),
  };
}

export async function addVisitLog(
  profile: UserProfile,
  input: { storeId: string; storeName: string; storePhone?: string; result: VisitResult; reason?: string; memo?: string; nextDays: number },
): Promise<VisitLog> {
  ensureOnline();
  if (!db) throw new Error("データベースにつながっていません");
  const date = getTodayDateString();
  const data: Record<string, unknown> = {
    ownerUid: profile.uid,
    ownerName: profile.name,
    storeId: input.storeId,
    storeName: input.storeName,
    date,
    month: date.slice(0, 7),
    result: input.result,
    createdAt: new Date().toISOString(),
  };
  if (input.storePhone) data.storePhone = input.storePhone;
  if (input.reason) data.reason = input.reason;
  const memo = input.memo?.trim().slice(0, 200);
  if (memo) data.memo = memo;
  if (input.nextDays > 0) data.nextDate = addDays(date, input.nextDays);
  const ref = await addDoc(collection(db, "visits"), data);
  return toLog(ref.id, data);
}

/** そのお店の訪問の記録（新しい順） */
export async function fetchStoreVisitLogs(storeId: string): Promise<VisitLog[]> {
  if (!db || !storeId) return [];
  const snap = await getDocs(query(collection(db, "visits"), where("storeId", "==", storeId)));
  return snap.docs
    .map((d) => toLog(d.id, d.data()))
    .sort((a, b) => `${b.date}${b.createdAt}`.localeCompare(`${a.date}${a.createdAt}`));
}

/** 自分の直近3か月の訪問の記録（次の連絡を出すため） */
export async function fetchMyRecentVisitLogs(uid: string): Promise<VisitLog[]> {
  if (!db || !uid) return [];
  const today = getTodayDateString();
  const months = [0, 1, 2].map((i) => {
    const [y, m] = today.split("-").map(Number);
    const d = new Date(y, m - 1 - i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const snap = await getDocs(query(collection(db, "visits"), where("ownerUid", "==", uid), where("month", "in", months)));
  return snap.docs.map((d) => toLog(d.id, d.data())).filter((l) => l.storeId || l.storeName);
}

/** その月（と前の月）の訪問の記録。チームの分も読む（承認済みメンバーは visits を読める） */
export async function fetchVisitLogsOfMonths(months: string[], uid: string): Promise<{ logs: VisitLog[]; team: boolean }> {
  if (!db || months.length === 0) return { logs: [], team: false };
  const col = collection(db, "visits");
  const ms = months.slice(0, 10);
  try {
    const snap = await getDocs(query(col, where("month", "in", ms)));
    return { logs: snap.docs.map((d) => toLog(d.id, d.data())).filter((l) => l.result), team: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (!/permission|insufficient/i.test(msg)) throw err;
    // チームの分が読めないときは自分の分だけ
    const snap = await getDocs(query(col, where("ownerUid", "==", uid), where("month", "in", ms)));
    return { logs: snap.docs.map((d) => toLog(d.id, d.data())).filter((l) => l.result), team: false };
  }
}

/** 訪問の結果を全部読む（メニューの「データを書き出す」用。リーダー・管理者だけが使う。読むだけ） */
export async function fetchAllVisitLogs(): Promise<VisitLog[]> {
  ensureOnline();
  if (!db) return [];
  const snap = await getDocs(collection(db, "visits"));
  return snap.docs.map((d) => toLog(d.id, d.data())).filter((l) => l.result);
}

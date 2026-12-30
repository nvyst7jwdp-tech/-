import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { invalidateStoresCache } from "./storesCache";
import { loadUserNames, nameFor } from "./userNameDirectory";
import type { UserProfile } from "../types/gurupo";
import { dateQueryVariants, normalizeEventDate, normalizeEventTime } from "../lib/dateNormalize";
import { ensureOnline } from "../lib/network";

export { normalizeEventDate };

export interface CalendarVisitEvent {
  id: string;
  source: "store_appt" | "schedule";
  storeId?: string;
  title: string;
  storeName: string;
  purpose: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  address?: string;
  ownerUid: string;
  ownerName: string;
  interviewerUid: string;
  interviewerName: string;
  isFollowUp?: boolean;
}

/**
 * 自分のある日の予定（予定タブで足した schedules）だけを読む。回る順番で今日のお店を見つけるのに使う。
 * 読むだけ。"2026-12-3" のようにゼロ埋めされていない日付も拾う。
 */
export async function fetchMySchedulesOn(
  uid: string,
  date: string
): Promise<{ storeName: string; date: string; time: string; purpose: string }[]> {
  if (!db || !uid) return [];
  const snap = await getDocs(
    query(collection(db, "schedules"), where("date", "in", dateQueryVariants(date)), where("ownerUid", "==", uid))
  );
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      storeName: String(data.storeName ?? ""),
      date: normalizeEventDate(data.date),
      time: normalizeEventTime(data.time, ""),
      purpose: String(data.purpose ?? ""),
    };
  });
}

/**
 * 自分の予定（予定タブで足した schedules）を全部読む。ホームの「今週の取材・アポ」と週の日付の点に使う。読むだけ。
 */
export async function fetchMySchedules(
  uid: string
): Promise<{ storeName: string; date: string; time: string; purpose: string; isTest: boolean }[]> {
  if (!db || !uid) return [];
  const snap = await getDocs(query(collection(db, "schedules"), where("ownerUid", "==", uid)));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      storeName: String(data.storeName ?? ""),
      date: normalizeEventDate(data.date),
      time: normalizeEventTime(data.time, ""),
      purpose: String(data.purpose ?? ""),
      isTest: data.isTest === true,
    };
  });
}

export async function fetchVisitCalendarEvents(
  profile: UserProfile
): Promise<CalendarVisitEvent[]> {
  if (!db) return [];
  // member / manager / admin 全員がチーム予定カレンダーを閲覧可能
  const isLeader = true;

  const schedulesQ = isLeader
    ? query(collection(db, "schedules"))
    : query(collection(db, "schedules"), where("ownerUid", "==", profile.uid));

  const storesQ = isLeader
    ? query(collection(db, "stores"), where("status", "==", "アポ獲得"))
    : query(
        collection(db, "stores"),
        where("status", "==", "アポ獲得"),
        where("interviewerUid", "==", profile.uid)
      );

  // 旧データで interviewerUid 未設定（ownerUid のみ）の自分のアポも拾う
  const ownStoresQ = isLeader
    ? null
    : query(
        collection(db, "stores"),
        where("status", "==", "アポ獲得"),
        where("ownerUid", "==", profile.uid)
      );

  const [schSnap, stSnap, ownStSnap, names] = await Promise.all([
    getDocs(schedulesQ),
    getDocs(storesQ),
    ownStoresQ ? getDocs(ownStoresQ) : Promise.resolve(null),
    loadUserNames(),
  ]);

  const events: CalendarVisitEvent[] = [];
  const seenStoreIds = new Set<string>();

  const pushStoreDoc = (d: { id: string; data: () => Record<string, unknown> }) => {
    if (seenStoreIds.has(d.id)) return;
    seenStoreIds.add(d.id);
    const data = d.data();
    const date = normalizeEventDate(data.appointmentDate);
    if (!date) return;
    const time = normalizeEventTime(data.appointmentTime, "10:00");
    const storeName = String(data.name ?? "");
    const ownerUid = String(data.ownerUid ?? "");
    const ownerName = nameFor(names, ownerUid, String(data.ownerName ?? ""));
    const interviewerUid = String(data.interviewerUid || ownerUid);
    const interviewerName = nameFor(names, interviewerUid, String(data.interviewerName || ownerName || "担当"));
    const isFollowUp = data.isFollowUp === true || String(data.lastInterviewOutcome ?? "") === "再対応";
    events.push({
      id: `store-${d.id}`,
      source: "store_appt",
      storeId: d.id,
      title: isFollowUp ? `${storeName}（再対応）` : `${storeName}（取材アポ）`,
      storeName,
      purpose: isFollowUp ? "再対応" : "取材アポ",
      date,
      time,
      address: String(data.address ?? ""),
      ownerUid,
      ownerName,
      interviewerUid,
      interviewerName,
      isFollowUp,
    });
  };

  stSnap.docs.forEach(pushStoreDoc);
  ownStSnap?.docs.forEach(pushStoreDoc);

  schSnap.docs.forEach((d) => {
    const data = d.data();
    const date = normalizeEventDate(data.date);
    if (!date) return;
    const storeName = String(data.storeName ?? "");
    const purpose = String(data.purpose ?? "訪問");
    const ownerUid = String(data.ownerUid ?? "");
    const ownerName = nameFor(names, ownerUid, String(data.ownerName ?? ""));
    events.push({
      id: `sch-${d.id}`,
      source: "schedule",
      title: `${storeName}（${purpose}）`,
      storeName,
      purpose,
      date,
      time: normalizeEventTime(data.time, "10:00"),
      ownerUid,
      ownerName,
      interviewerUid: ownerUid,
      interviewerName: ownerName || "担当",
    });
  });

  return events.sort((a, b) =>
    a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
  );
}

export async function createManualVisitSchedule(
  profile: UserProfile,
  input: { storeName: string; purpose: string; date: string; time: string }
): Promise<CalendarVisitEvent> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const payload = {
    storeName: input.storeName.trim(),
    purpose: input.purpose.trim() || "訪問",
    date: input.date,
    time: input.time || "10:00",
    ownerUid: profile.uid,
    ownerName: profile.name,
    createdAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(db, "schedules"), payload);
  return {
    id: `sch-${ref.id}`,
    source: "schedule",
    title: `${payload.storeName}（${payload.purpose}）`,
    storeName: payload.storeName,
    purpose: payload.purpose,
    date: payload.date,
    time: payload.time,
    ownerUid: profile.uid,
    ownerName: profile.name,
    interviewerUid: profile.uid,
    interviewerName: profile.name,
  };
}

export async function deleteManualVisitSchedule(eventId: string): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const docId = eventId.replace(/^sch-/, "");
  await deleteDoc(doc(db, "schedules", docId));
}

export async function updateVisitScheduleEvent(
  event: CalendarVisitEvent,
  updates: { date: string; time: string; purpose?: string }
): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  if (event.source === "store_appt" && event.storeId) {
    await updateDoc(doc(db, "stores", event.storeId), {
      appointmentDate: updates.date,
      appointmentTime: updates.time,
      updatedAt: new Date().toISOString(),
    });
    invalidateStoresCache();
    return;
  }
  const docId = event.id.replace(/^sch-/, "");
  await updateDoc(doc(db, "schedules", docId), {
    date: updates.date,
    time: updates.time,
    ...(updates.purpose !== undefined ? { purpose: updates.purpose.trim() || "訪問" } : {}),
  });
}

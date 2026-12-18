import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { isTestStore, isTestStoreRecord } from "../lib/testStore";
import { db } from "../lib/firebase";
import { loadAllStoreDocs } from "./storesCache";
import { loadUserNames, nameFor } from "./userNameDirectory";
import type { UserProfile } from "../types/gurupo";
import type { TrendPoint } from "../components/KpiTrendChart";
import { isCopyFollowUpDue } from "../lib/contactHandling";
import { aggregateTeamResults, type TeamMemberResult, type TeamStoreRow } from "../lib/teamResults";
import { dateQueryVariants, normalizeEventDate, normalizeEventTime, timeSortKey } from "../lib/dateNormalize";
import { ensureOnline, isOffline } from "../lib/network";

export type HomeSchedule = {
  id: string;
  time: string;
  storeName: string;
  purpose: string;
  ownerUid: string;
  ownerName: string;
};

export type HomeStore = {
  id: string;
  name: string;
  status: string;
  situation: string;
  distanceKm: number | null;
  scheduledTime: string | null;
  phone: string;
};

export type HomeAnnouncement = {
  id: string;
  title: string;
  date: string;
  body: string;
  important: boolean;
  read: boolean;
};

export type StoreKpiSummary = {
  kick: number;
  appointment: number;
  listingOnly: number;
  contract: number;
  total: number;
};

export type KpiCounts = {
  visits: number;
  appointments: number;
  negotiations: number;
  contracts: number;
};

export type RankedMember = KpiCounts & {
  uid: string;
  name: string;
  rank: number;
};

export type HomeActionStore = {
  id: string;
  name: string;
  status: string;
  appointmentDate: string;
  appointmentTime: string;
  situation: string;
  isFollowUp: boolean;
};

export type HomeCopyFollowUp = HomeActionStore & {
  handlingName: string;
  /** メール・DM をコピーして対応中にした日時（ISO）。期限（3日）の起点 */
  handlingStartedAt: string;
  /** 3日たって、追いメールなどの対応が要るか */
  due: boolean;
};

export type HomeData = {
  selectedDate: string;
  weekRangeLabel: string;
  monthLabel: string;
  pendingSyncCount: number;
  schedules: HomeSchedule[];
  stores: HomeStore[];
  announcements: HomeAnnouncement[];
  dayKpi: StoreKpiSummary;
  weekKpi: StoreKpiSummary;
  monthKpi: StoreKpiSummary;
  weeklyTrend: TrendPoint[];
  monthlyTrend: TrendPoint[];
  kpiCounts: KpiCounts;
  selfRank: number | null;
  totalRankedMembers: number;
  rankedTeam: RankedMember[];
  todayFollowUps: HomeActionStore[];
  upcomingFollowUps: HomeActionStore[];
  copyFollowUps: HomeCopyFollowUp[];
};

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

export function formatMonthDayLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  const w = weekdays[dt.getDay()] ?? "";
  return `${m}月${d}日（${w}）`;
}

function toLocalDateString(isoOrDate: unknown): string {
  const raw = String(isoOrDate ?? "").trim();
  if (!raw) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  // 2026/12/3 や 2026年12月3日 などの表記ゆれは共通関数でそろえる
  const unified = normalizeEventDate(isoOrDate);
  if (/^\d{4}-\d{2}-\d{2}$/.test(unified)) return unified;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return raw.slice(0, 10);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(
    dt.getDate()
  ).padStart(2, "0")}`;
}

function getWeekBounds(dateStr: string): { start: string; end: string; label: string } {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const day = dt.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const fmt = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(
      x.getDate()
    ).padStart(2, "0")}`;

  return {
    start: fmt(monday),
    end: fmt(sunday),
    label: `${monday.getMonth() + 1}/${monday.getDate()}〜${sunday.getMonth() + 1}/${sunday.getDate()}`,
  };
}

function emptySummary(): StoreKpiSummary {
  return { kick: 0, appointment: 0, listingOnly: 0, contract: 0, total: 0 };
}

function addStoreToSummary(summary: StoreKpiSummary, status: string) {
  if (status === "キック") {
    summary.kick += 1;
    summary.total += 1;
  } else if (status === "アポ獲得") {
    summary.appointment += 1;
    summary.total += 1;
  } else if (status === "掲載のみ") {
    summary.listingOnly += 1;
    summary.total += 1;
  } else if (status === "契約済み") {
    summary.contract += 1;
    summary.total += 1;
  }
}

function getPendingSyncCountFromDevice(): number {
  try {
    const raw = localStorage.getItem("gurupo_pending_visits");
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function computeRankByContracts(
  rows: { uid: string; contracts: number }[],
  targetUid: string
): number | null {
  const target = rows.find((r) => r.uid === targetUid);
  if (!target) return null;
  return rows.filter((r) => r.contracts > target.contracts).length + 1;
}

export async function fetchHomeData(
  profile: UserProfile,
  targetDate = getTodayDateString()
): Promise<HomeData> {
  const weekBounds = getWeekBounds(targetDate);
  const monthPrefix = targetDate.slice(0, 7);
  const monthNum = Number(targetDate.slice(5, 7));
  const monthLabel = `${monthNum}月`;

  if (!db) {
    return {
      selectedDate: targetDate,
      weekRangeLabel: weekBounds.label,
      monthLabel,
      pendingSyncCount: getPendingSyncCountFromDevice(),
      schedules: [],
      stores: [],
      announcements: [],
      dayKpi: emptySummary(),
      weekKpi: emptySummary(),
      monthKpi: emptySummary(),
      weeklyTrend: [],
      monthlyTrend: [],
      kpiCounts: { visits: 0, appointments: 0, negotiations: 0, contracts: 0 },
      selfRank: null,
      totalRankedMembers: 0,
      rankedTeam: [],
      todayFollowUps: [],
      upcomingFollowUps: [],
      copyFollowUps: [],
    };
  }

  const isLeader = profile.role === "manager" || profile.role === "admin";

  // 1. 選択日の予定（"2026-12-3" のようにゼロ埋めされていない date も拾う）
  const dateVariants = dateQueryVariants(targetDate);
  const schedulesQuery = isLeader
    ? query(collection(db, "schedules"), where("date", "in", dateVariants))
    : query(
        collection(db, "schedules"),
        where("date", "in", dateVariants),
        where("ownerUid", "==", profile.uid)
      );

  // 2. 店舗データ（ホームKPI・推移グラフ・今日回る店舗・アポ予定と連動）
  // メンバーは顧客タブと同じ「登録者（ownerUid）または取材担当（interviewerUid）」の店舗だけ集計する
  const storesQuery = isLeader
    ? query(collection(db, "stores"))
    : query(collection(db, "stores"), where("ownerUid", "==", profile.uid));
  const interviewerStoresQuery = isLeader
    ? null
    : query(collection(db, "stores"), where("interviewerUid", "==", profile.uid));

  // 3. 選択月の訪問記録（従来のランキング・訪問集計用）
  const visitsQuery = isLeader
    ? query(collection(db, "visits"), where("month", "==", monthPrefix))
    : query(
        collection(db, "visits"),
        where("month", "==", monthPrefix),
        where("ownerUid", "==", profile.uid)
      );

  // 4. お知らせ
  const announcementsQuery = query(
    collection(db, "announcements"),
    orderBy("createdAt", "desc")
  );

  // 店舗は顧客の一覧・チーム成績と同じ全件の読み込みを使い回す（何度も全件を読まないため）。
  // 全件が読めないときだけ、今までどおり自分の店舗だけを読む
  const loadStoreDocs = async (): Promise<QueryDocumentSnapshot<DocumentData>[]> => {
    try {
      const all = await loadAllStoreDocs();
      if (isLeader) return all;
      return all.filter((d) => {
        const data = d.data();
        return data.ownerUid === profile.uid || data.interviewerUid === profile.uid;
      });
    } catch {
      const [own, inter] = await Promise.all([
        getDocs(storesQuery),
        interviewerStoresQuery ? getDocs(interviewerStoresQuery) : Promise.resolve(null),
      ]);
      return [...own.docs, ...(inter?.docs ?? [])];
    }
  };
  const [schSnap, storeDocList, visSnap, annSnap, names] = await Promise.all([
    getDocs(schedulesQuery),
    loadStoreDocs(),
    getDocs(visitsQuery),
    getDocs(announcementsQuery),
    loadUserNames(),
  ]);
  // 登録者としても取材担当としても該当する店舗は1件にまとめる
  const storeDocMap = new Map<string, QueryDocumentSnapshot<DocumentData>>();
  storeDocList.forEach((d) => storeDocMap.set(d.id, d));
  // 動作確認用のテスト店は集計に入れない
  const storeDocs = Array.from(storeDocMap.values()).filter((d) => !isTestStore(d.data()));
  const testIds = new Set(
    Array.from(storeDocMap.values())
      .filter((d) => isTestStore(d.data()))
      .map((d) => d.id)
  );

  const rawSchedules: HomeSchedule[] = schSnap.docs.filter((d) => !isTestStoreRecord(d.data(), testIds)).map((d) => {
    const data = d.data();
    return {
      id: d.id,
      time: normalizeEventTime(data.time) || String(data.time ?? "").trim(),
      storeName: String(data.storeName ?? ""),
      purpose: String(data.purpose ?? ""),
      ownerUid: String(data.ownerUid ?? ""),
      ownerName: nameFor(names, data.ownerUid, String(data.ownerName ?? "")),
    };
  });

  // 店舗データを集計（当日・週間・月間KPI ＋ 1週間おき/1ヶ月おきグラフ ＋ アポ予定）
  const dayKpi = emptySummary();
  const weekKpi = emptySummary();
  const monthKpi = emptySummary();

  // 1週間おき（直近6週）のバケット
  const weekBuckets: { start: string; end: string; label: string; point: TrendPoint }[] = [];
  for (let w = 5; w >= 0; w--) {
    const refDate = shiftDateString(targetDate, -w * 7);
    const wb = getWeekBounds(refDate);
    const [, mPart, dPart] = wb.start.split("-");
    weekBuckets.push({
      start: wb.start,
      end: wb.end,
      label: `${Number(mPart)}/${Number(dPart)}`,
      point: {
        label: `${Number(mPart)}/${Number(dPart)}`,
        kick: 0,
        appointment: 0,
        contract: 0,
      },
    });
  }

  // 1ヶ月おき（直近6ヶ月）のバケット
  const monthBuckets: { prefix: string; point: TrendPoint }[] = [];
  {
    const [ty, tm] = targetDate.split("-").map(Number);
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(ty, (tm || 1) - 1 - i, 1);
      const prefix = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
      monthBuckets.push({
        prefix,
        point: {
          label: `${dt.getMonth() + 1}月`,
          kick: 0,
          appointment: 0,
          contract: 0,
        },
      });
    }
  }

  const apptSchedulesFromStores: HomeSchedule[] = [];
  const activeStores: HomeStore[] = [];
  const todayFollowUps: HomeActionStore[] = [];
  const upcomingFollowUps: HomeActionStore[] = [];
  const copyFollowUps: HomeCopyFollowUp[] = [];
  const realTodayStr = getTodayDateString();

  for (const d of storeDocs) {
    const data = d.data();
    const status = String(data.status ?? "キック");
    const createdDate = toLocalDateString(data.createdAt);
    const contractDate = toLocalDateString(data.contractDate);
    const apptDate = toLocalDateString(data.appointmentDate);
    const apptTime = normalizeEventTime(data.appointmentTime);

    // KPI集計用の基準日（契約済みは契約日、それ以外は獲得日/登録日）
    const kpiDate =
      status === "契約済み" && contractDate ? contractDate : createdDate;

    if (kpiDate) {
      if (kpiDate === targetDate) {
        addStoreToSummary(dayKpi, status);
      }
      if (kpiDate >= weekBounds.start && kpiDate <= weekBounds.end) {
        addStoreToSummary(weekKpi, status);
      }
      if (kpiDate.startsWith(monthPrefix)) {
        addStoreToSummary(monthKpi, status);
      }

      for (const wb of weekBuckets) {
        if (kpiDate >= wb.start && kpiDate <= wb.end) {
          if (status === "キック") wb.point.kick += 1;
          if (status === "アポ獲得") wb.point.appointment += 1;
          if (status === "契約済み") wb.point.contract += 1;
        }
      }
      for (const mb of monthBuckets) {
        if (kpiDate.startsWith(mb.prefix)) {
          if (status === "キック") mb.point.kick += 1;
          if (status === "アポ獲得") mb.point.appointment += 1;
          if (status === "契約済み") mb.point.contract += 1;
        }
      }
    }

    const isFollowUp = data.isFollowUp === true || String(data.lastInterviewOutcome ?? "") === "再対応";

    // 店舗画面で設定したアポ獲得予定を選択日の予定に表示
    if (status === "アポ獲得" && apptDate === targetDate) {
      apptSchedulesFromStores.push({
        id: `appt-${d.id}`,
        time: normalizeEventTime(apptTime) || apptTime || "時間未定",
        storeName: String(data.name ?? ""),
        purpose: isFollowUp ? "再対応" : "取材アポ",
        ownerUid: String(data.interviewerUid || data.ownerUid || ""),
        ownerName: nameFor(names, data.interviewerUid || data.ownerUid, String(data.interviewerName || data.ownerName || "")),
      });
    }

    if (status === "アポ獲得" && isFollowUp) {
      const actionItem: HomeActionStore = {
        id: d.id,
        name: String(data.name ?? ""),
        status,
        appointmentDate: apptDate,
        appointmentTime: apptTime,
        situation: String(data.situation ?? ""),
        isFollowUp: true,
      };
      if (apptDate === realTodayStr) {
        todayFollowUps.push(actionItem);
      } else if (apptDate > realTodayStr) {
        upcomingFollowUps.push(actionItem);
      }
    }

    // コピーから3日後の追客（コピーした本人またはリーダーにだけ出す。書き込みはしない）
    const handlingUid = typeof data.handlingUid === "string" ? data.handlingUid : "";
    const handlingStartedAt =
      typeof data.handlingStartedAt === "string" ? data.handlingStartedAt : undefined;
    // 自分が送ったお店は、3日の期限が来る前から「返事待ち」として出す（期限が来たら追いメールの対応へ）
    const copyDue = isCopyFollowUpDue({ handlingUid, handlingStartedAt, status });
    const copyWaiting =
      handlingUid === profile.uid &&
      Boolean(handlingStartedAt) &&
      status !== "アポ獲得" &&
      status !== "契約済み";
    if (((isLeader || handlingUid === profile.uid) && copyDue) || copyWaiting) {
      copyFollowUps.push({
        id: d.id,
        name: String(data.name ?? ""),
        status,
        appointmentDate: apptDate,
        appointmentTime: apptTime,
        situation: String(data.situation ?? ""),
        isFollowUp: false,
        handlingName: typeof data.handlingName === "string" ? data.handlingName.trim() : "",
        handlingStartedAt: handlingStartedAt ?? "",
        due: copyDue,
      });
    }

    if (status !== "契約済み" && status !== "見送り") {
      activeStores.push({
        id: d.id,
        name: String(data.name ?? ""),
        status,
        situation: String(data.situation ?? ""),
        distanceKm: typeof data.distanceKm === "number" ? data.distanceKm : null,
        scheduledTime: apptDate === targetDate && apptTime ? apptTime : null,
        phone: String(data.phone ?? ""),
      });
    }
  }

  const schedules = [...rawSchedules, ...apptSchedulesFromStores].sort((a, b) =>
    timeSortKey(a.time).localeCompare(timeSortKey(b.time))
  );

  // 従来のvisits集計（メンバー別ランキング用）
  const kpiCounts: KpiCounts = { visits: 0, appointments: 0, negotiations: 0, contracts: 0 };
  const byOwner = new Map<string, { uid: string; name: string } & KpiCounts>();

  for (const docSnap of visSnap.docs) {
    const v = docSnap.data();
    if (isTestStoreRecord(v, testIds)) continue;
    const uid = String(v.ownerUid ?? "");
    const ownerName = nameFor(names, uid, String(v.ownerName ?? "メンバー"));
    const result = String(v.result ?? "");

    kpiCounts.visits += 1;
    if (result === "アポ獲得") kpiCounts.appointments += 1;
    if (result === "商談") kpiCounts.negotiations += 1;
    if (result === "契約") kpiCounts.contracts += 1;

    if (isLeader && uid) {
      const cur = byOwner.get(uid) ?? {
        uid,
        name: ownerName,
        visits: 0,
        appointments: 0,
        negotiations: 0,
        contracts: 0,
      };
      cur.visits += 1;
      if (result === "アポ獲得") cur.appointments += 1;
      if (result === "商談") cur.negotiations += 1;
      if (result === "契約") cur.contracts += 1;
      byOwner.set(uid, cur);
    }
  }

  const rawTeamList = Array.from(byOwner.values());
  const rankedTeam: RankedMember[] = isLeader
    ? rawTeamList
        .sort((a, b) => b.contracts - a.contracts)
        .map((row) => ({
          ...row,
          rank: computeRankByContracts(rawTeamList, row.uid) ?? 1,
        }))
    : [];

  const announcements: HomeAnnouncement[] = await Promise.all(
    annSnap.docs.slice(0, 20).map(async (d) => {
      const data = d.data();
      const readSnap = await getDoc(doc(db!, "announcements", d.id, "reads", profile.uid));
      return {
        id: d.id,
        title: String(data.title ?? ""),
        date: String(data.date ?? ""),
        body: String(data.body ?? ""),
        important: Boolean(data.important),
        read: readSnap.exists(),
      };
    })
  );

  // 「今日の再対応」に出る店は追客から除く（重複防止）。キックの店はこの後やることがないので出さない
  const shownIds = new Set(todayFollowUps.map((x) => x.id));
  // 期限が来たもの（追いメール）を先に、返事待ちは期限が近い順に並べる
  const dedupedCopyFollowUps = copyFollowUps
    .filter((x) => !shownIds.has(x.id))
    .sort((a, b) => Number(b.due) - Number(a.due) || a.handlingStartedAt.localeCompare(b.handlingStartedAt));

  return {
    selectedDate: targetDate,
    weekRangeLabel: weekBounds.label,
    monthLabel,
    pendingSyncCount: getPendingSyncCountFromDevice(),
    schedules,
    stores: activeStores,
    announcements,
    dayKpi,
    weekKpi,
    monthKpi,
    weeklyTrend: weekBuckets.map((b) => b.point),
    monthlyTrend: monthBuckets.map((b) => b.point),
    kpiCounts,
    selfRank: null,
    totalRankedMembers: rankedTeam.length,
    rankedTeam,
    todayFollowUps: todayFollowUps.sort((a, b) => timeSortKey(a.appointmentTime).localeCompare(timeSortKey(b.appointmentTime))),
    upcomingFollowUps: upcomingFollowUps
      .sort((a, b) => a.appointmentDate.localeCompare(b.appointmentDate) || timeSortKey(a.appointmentTime).localeCompare(timeSortKey(b.appointmentTime)))
      .slice(0, 5),
    copyFollowUps: dedupedCopyFollowUps,
  };
}

export async function markAnnouncementRead(uid: string, announcementId: string): Promise<void> {
  if (!db || isOffline()) return;
  await setDoc(doc(db, "announcements", announcementId, "reads", uid), {
    readAt: new Date().toISOString(),
  });
}

export async function createAnnouncement(
  profile: UserProfile,
  payload: { title: string; body: string; important: boolean }
): Promise<HomeAnnouncement> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const date = getTodayDateString();
  const docRef = await addDoc(collection(db, "announcements"), {
    title: payload.title.trim(),
    body: payload.body.trim(),
    important: payload.important,
    date,
    createdByUid: profile.uid,
    createdByName: profile.name,
    createdAt: new Date().toISOString(),
  });
  return {
    id: docRef.id,
    title: payload.title.trim(),
    body: payload.body.trim(),
    important: payload.important,
    date,
    read: false,
  };
}

export type TeamResults = {
  day: TeamMemberResult[];
  week: TeamMemberResult[];
  month: TeamMemberResult[];
  weekRangeLabel: string;
  monthLabel: string;
};

/**
 * チーム成績：全員の店舗を登録者ごとに集計する（承認済みメンバーは全員、店舗を読める）。
 * 数え方はホームの「実績」と同じ。書き込みはしない。
 */
export async function fetchTeamResults(targetDate = getTodayDateString()): Promise<TeamResults> {
  const week = getWeekBounds(targetDate);
  const monthPrefix = targetDate.slice(0, 7);
  const [, mm] = targetDate.split("-").map(Number);
  const empty: TeamResults = { day: [], week: [], month: [], weekRangeLabel: week.label, monthLabel: `${mm}月` };
  if (!db) return empty;
  const [storeDocs, names] = await Promise.all([loadAllStoreDocs(), loadUserNames()]);
  // 動作確認用のテスト店はチーム成績に入れない
  const rows: TeamStoreRow[] = storeDocs.filter((d) => !isTestStore(d.data())).map((d) => {
    const data = d.data();
    const status = String(data.status ?? "キック");
    const createdDate = toLocalDateString(data.createdAt);
    const contractDate = toLocalDateString(data.contractDate);
    return {
      uid: String(data.ownerUid ?? ""),
      name: nameFor(names, data.ownerUid, String(data.ownerName ?? "")),
      status,
      kpiDate: status === "契約済み" && contractDate ? contractDate : createdDate,
    };
  });
  return {
    ...empty,
    day: aggregateTeamResults(rows, (d) => d === targetDate),
    week: aggregateTeamResults(rows, (d) => d >= week.start && d <= week.end),
    month: aggregateTeamResults(rows, (d) => d.startsWith(monthPrefix)),
  };
}

import React, { useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  X,
  CheckCircle2,
  Megaphone,
  ChevronRight,
  ChevronDown,
  Plus,
  Mic,
  AlertTriangle,
  ListChecks,
  Clock,
  Star,
  TrendingUp,
} from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  createAnnouncement,
  fetchHomeData,
  formatMonthDayLabel,
  getTodayDateString,
  markAnnouncementRead,
  type HomeAnnouncement,
  type HomeData,
} from "../services/homeDataService";
import { ModalPortal } from "./ModalPortal";
import { ScheduleStoreDetailModal } from "./ScheduleStoreDetailModal";
import { fetchStores, type StoreRecord } from "../services/storesService";
import { withoutTestStores } from "../lib/testStore";
import {
  GURUPO_NEXT_PICK,
  GURUPO_NEXT_PICK2,
  isInterviewHeroSchedule,
  pickCurrentAndNextInterview,
  pickUpcomingInterview,
  readStartedInterviewId,
} from "../lib/interviewNextPick";
import {
  fetchScheduledInterviews,
  type ScheduledInterviewStore,
} from "../services/recordingService";
import { Toast, useToast } from "./Toast";
import { CONTACT_WAIT_DAYS, deadlineOf, deadlineText } from "../lib/taskDeadline";
import { ImportPendingRow, useHomeInterviewTasks } from "./HomeInterviewTasks";
import { OverdueApptRows } from "./HomeOverdueAppts";
import { overdueAppointments } from "../lib/overdueAppts";
import { MonthGoalCard } from "./MonthGoalCard";
import { DeclineReasonsCard } from "./DeclineReasonsCard";
import { FollowUpList, RenewalList, useRenewalAlerts, useVisitFollowUps } from "./HomeFollowUps";
import {
  HomeCard,
  HomeDayView,
  MyResultsCard,
  RoundCheck,
  SLOT_TONE,
  TeamBarsCard,
  TrendCard,
  WeekCalendar,
  useTeamResults,
  type ResultPeriod,
  type SlotTone,
} from "./HomeWidgets";
import { timeLabel } from "../lib/scheduleMerge";

/** gurupo-next-pick3: ホームの「次は」も取材タブと同じ全日付の未完了一覧を使う */
const GURUPO_NEXT_PICK3 = "gurupo-next-pick3";
/** gurupo-next-pick4: ホームの「次の取材予定」は取材タブの先頭と同じ決め方（pickUpcomingInterview）で出す */
const GURUPO_NEXT_PICK4 = "gurupo-next-pick4";
if (typeof globalThis !== "undefined") {
  const g = globalThis as unknown as Record<string, unknown>;
  g.__gurupoNextPick3 = GURUPO_NEXT_PICK3;
  g.__gurupoNextPick4 = GURUPO_NEXT_PICK4;
}

const EMPTY_HOME_DATA: HomeData = {
  selectedDate: getTodayDateString(),
  weekRangeLabel: "",
  monthLabel: "",
  pendingSyncCount: 0,
  schedules: [],
  stores: [],
  announcements: [],
  dayKpi: { kick: 0, appointment: 0, listingOnly: 0, contract: 0, total: 0 },
  weekKpi: { kick: 0, appointment: 0, listingOnly: 0, contract: 0, total: 0 },
  monthKpi: { kick: 0, appointment: 0, listingOnly: 0, contract: 0, total: 0 },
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

export function TodayScreen({
  profile,
  onNavigateTab,
  onOpenImportList,
  onOpenStoreStatus,
  onOpenImportRecord,
  animateCards = true,
  onStartInterview,
}: {
  profile: UserProfile;
  onNavigateTab: (tab: AppTab) => void;
  /** 「取材の取り込みが残っています」：取材タブの一覧を開く */
  onOpenImportList?: () => void;
  /** 「結果が入っていないアポ」の店を押したとき、顧客タブでその店の結果を入れる画面を開く */
  onOpenStoreStatus?: (storeId: string) => void;
  /** 「取り込みが残っています」の店を押したとき、その記録を取材タブで開く */
  onOpenImportRecord?: (recordId: string) => void;
  animateCards?: boolean;
  /** 「取材を始める」：取材タブへ移動し、その店舗を選択済みにする（開始前の確認モーダルは取材タブ側で出る） */
  onStartInterview?: (storeId?: string, ambiguousName?: boolean) => void;
}) {
  const isLeader = profile.role === "manager" || profile.role === "admin";
  const todayStr = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [data, setData] = useState<HomeData>(EMPTY_HOME_DATA);
  const [loading, setLoading] = useState(true);
  // 初回の読み込みだけ全体を読み込み表示にする。2回目以降（日送りなど）は前のデータを薄く残して表示する。
  const [firstLoad, setFirstLoad] = useState(true);
  const [showAnnouncementList, setShowAnnouncementList] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnBody, setNewAnnBody] = useState("");
  const [newAnnImportant, setNewAnnImportant] = useState(false);
  const [savingAnn, setSavingAnn] = useState(false);
  const [notice, showTempNotice] = useToast(2000);
  const [storesCache, setStoresCache] = useState<StoreRecord[]>([]);
  const followUps = useVisitFollowUps(profile.uid);
  const renewals = useRenewalAlerts(profile.uid, storesCache);
  // アポの日を過ぎて結果が入っていない店（昨日より前のアポ獲得のまま）
  const overdueAppts = useMemo(() => overdueAppointments(storesCache, todayStr), [storesCache, todayStr]);
  const [showAllOverdue, setShowAllOverdue] = useState(false);
  const [scheduledInterviews, setScheduledInterviews] = useState<ScheduledInterviewStore[]>([]);
  const interviewTasks = useHomeInterviewTasks(profile.uid);

  const [showAllTasks, setShowAllTasks] = useState(false);
  const [selectedScheduleDetail, setSelectedScheduleDetail] = useState<{ storeName: string; storeId?: string } | null>(null);
  // 遅れバッジ用に1分ごとに時刻を更新する（時刻経過だけでは今の予定を外さない）
  const [nowMin, setNowMin] = useState(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  });

  useEffect(() => {
    let intervalId = 0;
    const tick = () => {
      const n = new Date();
      setNowMin(n.getHours() * 60 + n.getMinutes());
    };
    const delay = Math.max(60_000 - (Date.now() % 60_000), 0);
    const timeoutId = window.setTimeout(() => {
      tick();
      intervalId = window.setInterval(tick, 60_000);
    }, delay);
    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchStores(profile).then((s) => { if (active) setStoresCache(withoutTestStores(s)); }).catch(() => {});
    void fetchScheduledInterviews(profile)
      .then((list) => { if (active) setScheduledInterviews(withoutTestStores(list)); })
      .catch(() => { if (active) setScheduledInterviews([]); });
    fetchHomeData(profile, selectedDate)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData({ ...EMPTY_HOME_DATA, selectedDate });
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setFirstLoad(false);
        }
      });
    return () => {
      active = false;
    };
  }, [profile, selectedDate]);

  const unreadCount = data.announcements.filter((a) => !a.read).length;
  const hasImportantUnread = data.announcements.some((a) => !a.read && a.important);
  const latestAnnouncement = data.announcements[0] ?? null;

  const handleMarkAsRead = async (item: HomeAnnouncement) => {
    await markAnnouncementRead(profile.uid, item.id);
    setData((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === item.id ? { ...a, read: true } : a
      ),
    }));
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnBody.trim()) return;
    setSavingAnn(true);
    try {
      const created = await createAnnouncement(profile, {
        title: newAnnTitle,
        body: newAnnBody,
        important: newAnnImportant,
      });
      setData((prev) => ({
        ...prev,
        announcements: [created, ...prev.announcements],
      }));
      setNewAnnTitle("");
      setNewAnnBody("");
      setNewAnnImportant(false);
      showTempNotice("お知らせを公開しました");
    } finally {
      setSavingAnn(false);
    }
  };

  const isTodaySelected = selectedDate === todayStr;
  const isPastDateSelected = selectedDate < todayStr;

  // ===== 次の取材 =====
  // 今日：取材タブの先頭と同じ決め方（全日付の未完了の取材予定から、時刻を20分過ぎたものは飛ばしていちばん早いもの）。
  // ほかの日：その日の最初の取材アポ・再対応。
  const nowMsHome = (() => {
    const d = new Date();
    d.setHours(Math.floor(nowMin / 60), nowMin % 60, 59, 999);
    return d.getTime();
  })();
  const startedStoreId = isTodaySelected ? readStartedInterviewId(todayStr, profile.uid) : null;
  const homeUpcomingPick = pickUpcomingInterview(
    isTodaySelected ? scheduledInterviews : [],
    (s) => ({ id: s.id, appointmentDate: s.appointmentDate, appointmentTime: s.appointmentTime, storeName: s.name }),
    { nowMs: nowMsHome, startedId: startedStoreId }
  );
  const interviewSchedules = data.schedules.filter((x) => isInterviewHeroSchedule(x.id, x.purpose));
  const myInterviewSchedules = interviewSchedules.filter((x) => x.ownerUid === profile.uid);
  const heroPool = isLeader && myInterviewSchedules.length > 0 ? myInterviewSchedules : interviewSchedules;
  const dayHero = isTodaySelected
    ? null
    : pickCurrentAndNextInterview(isPastDateSelected ? [] : heroPool, (x) => ({
        id: x.id.startsWith("appt-") ? x.id.slice(5) : x.id,
        appointmentDate: selectedDate,
        appointmentTime: /^\d{1,2}:\d{2}/.test(x.time) ? x.time : "",
        storeName: x.storeName,
      })).current;
  type NextInterview = { id: string; name: string; date: string; time: string; storeId?: string };
  const nextInterview: NextInterview | null = homeUpcomingPick.hero
    ? {
        id: homeUpcomingPick.hero.id,
        name: homeUpcomingPick.hero.name,
        date: homeUpcomingPick.hero.appointmentDate,
        time: homeUpcomingPick.hero.appointmentTime,
        storeId: homeUpcomingPick.hero.id,
      }
    : dayHero
    ? {
        id: dayHero.id,
        name: dayHero.storeName,
        date: selectedDate,
        time: /^\d{1,2}:\d{2}/.test(dayHero.time) ? dayHero.time : "",
        storeId: dayHero.id.startsWith("appt-") ? dayHero.id.slice(5) : undefined,
      }
    : null;
  const laterInterviews = isTodaySelected
    ? homeUpcomingPick.hero
      ? homeUpcomingPick.ordered
          .slice(homeUpcomingPick.ordered.indexOf(homeUpcomingPick.hero) + 1)
          .filter((s) => s.id !== startedStoreId)
          .slice(0, 2)
      : []
    : [];
  const daysFromToday = (d: string) => {
    const [y1, m1, d1] = todayStr.split("-").map(Number);
    const [y2, m2, d2] = d.split("-").map(Number);
    return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
  };
  const shortMd = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`;
  const whenLabel = (d: string) => {
    const n = daysFromToday(d);
    return n === 0 ? "今日" : n === 1 ? "あした" : n > 1 ? `あと${n}日` : shortMd(d);
  };

  // ===== 要注意：時刻を過ぎたアポ・遅れている再対応 =====
  const minutesOfTime = (t: string): number | null => {
    const m = /(\d{1,2}):(\d{2})/.exec(t);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  const overdueApptCount = isTodaySelected
    ? data.schedules.filter((x) => {
        if (!x.id.startsWith("appt-") || x.purpose === "再対応") return false;
        const mins = minutesOfTime(x.time);
        return mins !== null && mins < nowMin;
      }).length
    : 0;
  const lateFollowUpCount = isTodaySelected
    ? data.todayFollowUps.filter((x) => {
        const mins = minutesOfTime(x.appointmentTime);
        return mins !== null && mins < nowMin;
      }).length
    : 0;

  // ===== 時間割：予定と再対応だけ（取材のあとのタスクは別のカード）=====
  type Slot = {
    key: string;
    mins: number | null;
    time: string;
    title: string;
    sub: string;
    tone: SlotTone;
    onClick: () => void;
  };
  const slots: Slot[] = [];
  data.schedules.forEach((item) => {
    const mins = minutesOfTime(item.time);
    const storeId = (item as { storeId?: string }).storeId ?? (item.id.startsWith("appt-") ? item.id.slice(5) : undefined);
    const isFollow = item.purpose === "再対応";
    slots.push({
      key: `sched-${item.id}`,
      mins,
      time: mins === null ? "" : item.time,
      title: `${item.storeName}　${item.purpose}`.trim(),
      sub: item.ownerName && item.ownerUid !== profile.uid ? `担当：${item.ownerName}` : item.id.startsWith("appt-") ? "取材" : "",
      tone: isFollow ? "accent" : item.id.startsWith("appt-") ? "main" : "appo",
      onClick: () => setSelectedScheduleDetail({ storeName: item.storeName, storeId }),
    });
  });
  if (isTodaySelected) {
    data.todayFollowUps.forEach((st) => {
      slots.push({
        key: `today-${st.id}`,
        mins: minutesOfTime(st.appointmentTime),
        time: st.appointmentTime,
        title: `${st.name}　再対応`,
        sub: "今日の再対応",
        tone: "accent",
        onClick: () => onNavigateTab("recording"),
      });
    });
    data.copyFollowUps.forEach((st) => {
      const dl = deadlineOf(st.handlingStartedAt, CONTACT_WAIT_DAYS);
      slots.push({
        key: `copy-${st.id}`,
        mins: null,
        time: "",
        title: `${st.due ? "追いメール" : "返事待ち"}　${st.name}`,
        sub: dl ? (dl.daysLeft < 0 ? `返事待ち ${CONTACT_WAIT_DAYS - dl.daysLeft}日・すぐ対応` : `返事待ち・${deadlineText(dl)}`) : "返事待ち",
        tone: "contract",
        onClick: () => onNavigateTab("customers"),
      });
    });
  }
  const timedSlots = slots.filter((s) => s.mins !== null).sort((a, b) => (a.mins ?? 0) - (b.mins ?? 0));
  const untimedSlots = slots.filter((s) => s.mins === null);
  const orderedSlots = [...timedSlots, ...untimedSlots];
  const nextSlot = isTodaySelected ? timedSlots.find((s) => (s.mins ?? 0) >= nowMin) : timedSlots[0];

  // ===== タスク =====
  const groups = interviewTasks.groups;
  const overdueGroups = groups.filter((g) => g.deadline && g.deadline.daysLeft < 0);
  const oldestOverdue = overdueGroups.reduce((n, g) => Math.max(n, -(g.deadline?.daysLeft ?? 0)), 0);
  const firstOpenTask = groups.flatMap((g) => g.tasks).find((t) => !t.done);

  // ===== 成績 =====
  const [period, setPeriod] = useState<ResultPeriod>("month");
  const team = useTeamResults(selectedDate);

  // ===== 部品 =====
  const row = "transition-none [-webkit-tap-highlight-color:transparent]";

  const calendar = (
    <div>
      <WeekCalendar selectedDate={selectedDate} todayStr={todayStr} onSelect={setSelectedDate} />
      {!isTodaySelected && (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setSelectedDate(todayStr)}
            className={`min-h-[36px] rounded-full bg-main-soft px-4 text-xs font-semibold text-main-text ${row} active:bg-main-soft/70`}
          >
            今日に戻る
          </button>
        </div>
      )}
    </div>
  );

  const nextCard = (big: boolean) => (
    <section
      aria-label={isTodaySelected ? "次の取材" : "この日の最初の取材"}
      className={`${GURUPO_NEXT_PICK} ${GURUPO_NEXT_PICK2} ${GURUPO_NEXT_PICK3} ${GURUPO_NEXT_PICK4} relative flex flex-col overflow-hidden rounded-[22px] bg-linear-to-br from-main to-main-glow p-4 text-on-main shadow-card ${
        big ? "min-h-0 flex-1" : "min-h-[150px]"
      }`}
    >
      <Mic aria-hidden="true" strokeWidth={1.6} className="pointer-events-none absolute -right-5 -bottom-7 h-28 w-28 text-on-main/10" />
      <p className="relative text-xs font-bold tracking-wide text-on-main/85">
        {isTodaySelected ? (homeUpcomingPick.started ? "次の取材先" : "次の取材") : "この日の最初の取材"}
      </p>
      {nextInterview ? (
        <>
          <button
            type="button"
            onClick={() => setSelectedScheduleDetail({ storeName: nextInterview.name, storeId: nextInterview.storeId })}
            className={`relative mt-1.5 text-left ${row}`}
          >
            <span className={`block font-bold leading-tight ${big ? "text-[22px]" : "line-clamp-2 text-lg"}`}>{nextInterview.name}</span>
            <span className="mt-1 block text-xs font-medium tabular-nums text-on-main/90">
              {shortMd(nextInterview.date)} {timeLabel(nextInterview.time)}・{whenLabel(nextInterview.date)}
            </span>
          </button>
          {isTodaySelected && onStartInterview && nextInterview.date === todayStr && (
            <button
              type="button"
              onClick={() => onStartInterview(nextInterview.storeId, false)}
              className="relative mt-3 flex min-h-[44px] items-center justify-center gap-1 rounded-full bg-surface text-xs font-bold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              <Mic className="h-4 w-4" />
              取材を始める
            </button>
          )}
          {big && laterInterviews.length > 0 && (
            <div className="relative mt-auto pt-4">
              <p className="mb-0.5 text-[11px] font-bold tracking-wide text-on-main/80">そのあとの取材</p>
              {laterInterviews.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedScheduleDetail({ storeName: s.name, storeId: s.id })}
                  className={`flex min-h-[44px] w-full items-center gap-3 border-t border-on-main/25 text-left text-sm ${row}`}
                >
                  <span className="w-11 shrink-0 font-bold tabular-nums">{shortMd(s.appointmentDate)}</span>
                  <span className="min-w-0 flex-1 line-clamp-2 break-words">{s.name}</span>
                  <span className="shrink-0 tabular-nums text-on-main/85">{timeLabel(s.appointmentTime)}</span>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="relative mt-2 text-sm font-medium text-on-main/90">
          {isTodaySelected ? "取材の予定はまだありません。" : "この日の取材の予定はありません。"}
        </p>
      )}
    </section>
  );

  const newsCard = (
    <button
      type="button"
      onClick={() => setShowAnnouncementList(true)}
      aria-label={unreadCount > 0 ? `お知らせ（未読 ${unreadCount}件）` : "お知らせ"}
      className={`relative flex min-h-[150px] flex-col overflow-hidden rounded-[22px] bg-surface p-4 text-left shadow-card ${row} active:bg-surface-2`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-accent-soft to-transparent" />
      <Megaphone aria-hidden="true" strokeWidth={1.6} className="pointer-events-none absolute -right-4 -bottom-7 h-28 w-28 text-accent/10" />
      <span className="relative flex items-center justify-between gap-2">
        <span className="rounded-full bg-surface/70 px-2.5 py-1 text-xs font-bold tracking-wide text-accent-text">お知らせ</span>
        {unreadCount > 0 && (
          <span className="rounded-full bg-main px-2 py-0.5 text-[11px] font-bold tabular-nums text-on-main">{unreadCount}</span>
        )}
      </span>
      {latestAnnouncement ? (
        <>
          <span className="relative mt-2 line-clamp-3 text-sm font-medium leading-snug text-ink">
            {hasImportantUnread && <span className="mr-1 rounded bg-main px-1 py-0.5 text-[10px] font-bold text-on-main">重要</span>}
            {latestAnnouncement.title}
          </span>
          <span className="relative mt-auto pt-2 text-xs font-medium text-sub">
            {latestAnnouncement.date}
            {data.announcements.length > 1 ? `・ほか${data.announcements.length - 1}件` : ""}
          </span>
        </>
      ) : (
        <span className="relative mt-2 text-sm font-medium text-sub">お知らせはありません。</span>
      )}
    </button>
  );

  const deadlineLabel = (g: (typeof groups)[number]) => {
    const dl = g.deadline;
    if (!dl) return { text: "", cls: "text-sub" };
    if (dl.daysLeft < 0) return { text: `期限切れ ${-dl.daysLeft}日`, cls: "text-error-text" };
    if (dl.daysLeft === 0) return { text: "今日まで", cls: "text-warning-text" };
    return { text: `${dl.dueLabel}まで`, cls: "text-sub" };
  };
  const GROUP_TONES = [
    { dot: "bg-main", bar: "bg-main" },
    { dot: "bg-accent", bar: "bg-accent" },
    { dot: "bg-appo", bar: "bg-appo" },
  ] as const;

  const tasksCard = (withFollowUps: boolean, className = "") => (
    <HomeCard
      tone="main"
      title="タスク"
      icon={ListChecks}
      className={className}
      right={<span className="text-xs font-medium text-sub">{isTodaySelected ? `残り${interviewTasks.openCount}` : "今日の状態"}</span>}
    >
      {interviewTasks.error && <p className="mt-2 text-xs font-medium text-error-text">{interviewTasks.error}</p>}
      <OverdueApptRows
        items={overdueAppts}
        showAll={showAllOverdue}
        onToggleAll={() => setShowAllOverdue((v) => !v)}
        onOpen={(storeId) => (onOpenStoreStatus ? onOpenStoreStatus(storeId) : onNavigateTab("customers"))}
      />
      <ImportPendingRow
        items={interviewTasks.importPendingItems}
        onOpen={() => (onOpenImportList ? onOpenImportList() : onNavigateTab("recording"))}
        onOpenRecord={onOpenImportRecord}
      />
      {groups.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-xs font-medium text-sub">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
          取材のあとのタスクはありません。
        </p>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {(showAllTasks ? groups : groups.slice(0, 3)).map((g, i) => {
            const tone = GROUP_TONES[i % GROUP_TONES.length];
            const dl = deadlineLabel(g);
            const name = g.rec.storeName || "店名なし";
            return (
              <li key={g.rec.id} className="py-2.5">
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${tone.dot}`} />
                  <span className="min-w-0 flex-1 line-clamp-2 break-words text-sm font-semibold text-ink">{name}</span>
                  <span className={`shrink-0 text-xs font-medium tabular-nums ${dl.cls}`}>{dl.text}</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div
                    className={`h-full rounded-full motion-safe:transition-[width] motion-safe:duration-250 motion-safe:ease-out ${tone.bar}`}
                    style={{ width: `${g.total > 0 ? (g.done / g.total) * 100 : 0}%` }}
                  />
                </div>
                <ul className="mt-1">
                  {g.tasks.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        aria-pressed={t.done}
                        onClick={() => void interviewTasks.toggle(g.rec, t.id)}
                        className={`flex min-h-[44px] w-full items-center gap-3 rounded-control px-0.5 text-left text-sm ${row} active:bg-surface-2 ${
                          t.done ? "text-sub line-through" : "text-ink"
                        }`}
                      >
                        <RoundCheck done={t.done} />
                        <span className="min-w-0 flex-1 leading-snug">{t.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
      {groups.length > 3 && (
        <button
          type="button"
          aria-expanded={showAllTasks}
          onClick={() => setShowAllTasks((v) => !v)}
          className={`flex min-h-[44px] w-full items-center justify-center gap-1 border-t border-line text-xs font-medium text-main-text ${row} active:bg-surface-2`}
        >
          {showAllTasks ? "閉じる" : `ほか ${groups.length - 3}店のタスクを見る`}
          <ChevronDown className={`h-4 w-4 ${showAllTasks ? "rotate-180" : ""}`} />
        </button>
      )}
      {isTodaySelected && (
        <>
          <FollowUpList items={followUps.items} onDone={followUps.markDone} onOpenCustomers={() => onNavigateTab("customers")} />
          <RenewalList items={renewals.items} onDone={renewals.markDone} onOpenCustomers={() => onNavigateTab("customers")} />
        </>
      )}
      {withFollowUps && data.upcomingFollowUps.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-bold tracking-wide text-accent-text">近日中の再対応</p>
          <ul className="mt-0.5 divide-y divide-line">
            {data.upcomingFollowUps.slice(0, 4).map((st) => (
              <li key={st.id}>
                <button
                  type="button"
                  onClick={() => onNavigateTab("visit")}
                  className={`flex min-h-[44px] w-full items-center gap-2.5 text-left ${row} active:bg-surface-2`}
                >
                  <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 break-words text-sm text-ink">{st.name}</span>
                    <span className="block text-xs text-sub">再対応の予定</span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-sub">
                    {shortMd(st.appointmentDate)} {timeLabel(st.appointmentTime)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {isTodaySelected && groups.length > 0 && (
        <button
          type="button"
          onClick={() => onNavigateTab("recording")}
          className={`ml-auto flex min-h-[44px] items-center gap-0.5 text-xs font-medium text-sub ${row} active:text-ink`}
        >
          取材タブで記録を見る
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </HomeCard>
  );

  const alert =
    overdueApptCount > 0 || lateFollowUpCount > 0 ? (
      <div role="status" className="mt-2 flex items-start gap-1.5 rounded-2xl bg-error-soft px-3 py-2 text-xs font-medium text-error-text">
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-snug">
          {overdueApptCount > 0 && `時間を過ぎたアポが ${overdueApptCount}件 あります。`}
          {overdueApptCount > 0 && lateFollowUpCount > 0 && " "}
          {lateFollowUpCount > 0 && `再対応が ${lateFollowUpCount}件 遅れています。`}
        </p>
      </div>
    ) : null;

  const timelineCard = (dayView: boolean, className = "") => (
    <HomeCard
      tone="appo"
      title="時間割"
      icon={Clock}
      className={className}
      label={isTodaySelected ? "今日の時間割" : `${formatMonthDayLabel(selectedDate)} の予定`}
      right={<span className="text-xs font-medium text-sub">{slots.length}件</span>}
    >
      {alert}
      {slots.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-xs font-medium text-sub">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
          {isTodaySelected ? "今日の予定はありません。" : "この日の予定はまだ登録されていません。"}
        </p>
      ) : dayView ? (
        <HomeDayView
          timed={timedSlots}
          untimed={untimedSlots}
          nowMin={isTodaySelected ? nowMin : null}
          minutesOf={(s) => s.mins ?? 0}
        />
      ) : (
        <ol key={`tl-${selectedDate}`} className="relative mt-2 space-y-1 pl-5">
          <span
            aria-hidden="true"
            className="absolute top-3 bottom-3 left-[5px] w-0.5 rounded-full bg-linear-to-b from-main via-accent to-appo"
          />
          {orderedSlots.map((s, idx) => (
            <li
              key={s.key}
              className={`relative ${animateCards ? "gurupo-card-stagger" : ""}`}
              style={animateCards ? { animationDelay: `${Math.min(idx * 35, 210)}ms` } : undefined}
            >
              <span aria-hidden="true" className={`absolute top-[15px] -left-[19px] h-2.5 w-2.5 rounded-full ring-[3px] ring-surface ${SLOT_TONE[s.tone].dot}`} />
              <button type="button" onClick={s.onClick} className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-control py-1.5 text-left ${row} active:bg-surface-2`}>
                <span className="w-11 shrink-0 pt-0.5 text-[13px] font-semibold tabular-nums text-sub">{timeLabel(s.time)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{s.title}</span>
                  {s.sub && <span className="block truncate text-xs text-sub">{s.sub}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </HomeCard>
  );

  const tile = (label: string, value: number, sub: string, tone: SlotTone, Icon: typeof Clock, onClick?: () => void) => {
    const inner = (
      <>
        <span className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full ${SLOT_TONE[tone].soft} ${SLOT_TONE[tone].text}`}>
            <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
          </span>
          <span className="text-[13px] font-semibold text-sub">{label}</span>
        </span>
        <span className="mt-1 text-[30px] leading-none font-bold tabular-nums text-ink">
          {value}
          <span className="ml-0.5 text-sm font-semibold text-sub">件</span>
        </span>
        <span className="mt-1.5 truncate text-xs text-sub">{sub}</span>
      </>
    );
    const cls = `flex min-w-0 flex-col rounded-card bg-linear-to-br from-surface from-55% to-surface-2 p-3.5 text-left shadow-card`;
    return onClick ? (
      <button type="button" onClick={onClick} className={`${cls} ${row} active:bg-surface-2`}>
        {inner}
      </button>
    ) : (
      <div className={cls}>{inner}</div>
    );
  };

  const pendingSync =
    data.pendingSyncCount > 0 ? (
      <div className="flex items-center justify-between rounded-card bg-surface px-4 py-3 shadow-card">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-control bg-surface-2 text-ink">
            <RefreshCw className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-medium text-sub">同期待ちの記録</p>
            <p className="text-sm font-semibold text-ink">{data.pendingSyncCount} 件</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("visit")}
          className={`min-h-[44px] rounded-control border border-line-strong bg-surface px-3 text-xs font-semibold text-ink ${row} active:bg-surface-2`}
        >
          予定タブへ
        </button>
      </div>
    ) : null;

  const myCard = (className = "") => (
    <MyResultsCard uid={profile.uid} data={team.data} period={period} icon={Star} className={className} />
  );
  const goalCard = (className = "") => (
    <MonthGoalCard uid={profile.uid} data={team.data} month={selectedDate.slice(0, 7)} today={todayStr} className={className} />
  );
  const teamCard = (twoColumns: boolean, className = "") => (
    <TeamBarsCard
      uid={profile.uid}
      data={team.data}
      error={team.error}
      period={period}
      onPeriod={setPeriod}
      twoColumns={twoColumns}
      className={className}
    />
  );

  return (
    <div className="pt-1 pb-2">
      <h1 className="sr-only">ホーム</h1>
      <Toast message={notice} />

      {firstLoad ? (
        <div role="status" aria-live="polite" className="space-y-3">
          {calendar}
          <p className="py-1 text-center text-xs font-medium text-sub">データを読み込んでいます...</p>
          <div className="h-24 animate-pulse rounded-card bg-surface-2" />
          <div className="h-32 animate-pulse rounded-card bg-surface-2" />
        </div>
      ) : (
        <div aria-busy={loading} className={`transition-opacity duration-150 ${loading ? "pointer-events-none opacity-60" : ""}`}>
          {/* スマホ・iPad縦（〜1023px）：スマホは1列、iPad縦は2列の格子 */}
          <div className="space-y-3 md:space-y-4 lg:hidden">
            <div className="rounded-card md:bg-surface md:p-3 md:shadow-card">{calendar}</div>
            {pendingSync}
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              {nextCard(false)}
              {newsCard}
            </div>
            <div className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
              {tasksCard(true)}
              {timelineCard(false)}
            </div>
            <div className="space-y-3 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
              {myCard()}
              {goalCard()}
            </div>
            {teamCard(false)}
            <DeclineReasonsCard uid={profile.uid} month={selectedDate.slice(0, 7)} onNavigateTab={onNavigateTab} />
          </div>

          {/* iPad横・PC（1024px〜）：カ-2（数字のタイル＋3段、時間割は1日の目盛り） */}
          <div className="hidden space-y-4 lg:block">
            <div className="grid grid-cols-[1.55fr_1fr_1fr_1fr_1fr] gap-4">
              <div className="flex items-center rounded-card bg-surface px-3 py-2 shadow-card">
                <div className="w-full">{calendar}</div>
              </div>
              {tile("タスク", interviewTasks.openCount, firstOpenTask ? firstOpenTask.text : "やることはありません", "main", ListChecks)}
              {tile(
                "期限切れ",
                overdueGroups.length,
                overdueGroups.length > 0 ? `いちばん古いのは${oldestOverdue}日前` : "期限切れはありません",
                "error",
                AlertTriangle
              )}
              {tile(
                isTodaySelected ? "今日の予定" : "この日の予定",
                slots.length,
                nextSlot ? `次は ${nextSlot.time} ${nextSlot.title}` : slots.length > 0 ? "この日の予定は終わりました" : "予定はありません",
                "appo",
                Clock
              )}
              {tile("お知らせ", unreadCount, latestAnnouncement ? latestAnnouncement.title : "お知らせはありません", "accent", Megaphone, () =>
                setShowAnnouncementList(true)
              )}
            </div>
            {pendingSync}
            <div className="grid grid-cols-3 items-stretch gap-4">
              {tasksCard(true)}
              {timelineCard(true)}
              <div className="flex flex-col gap-4">
                {myCard()}
                {nextCard(true)}
              </div>
            </div>
            <div className="grid grid-cols-[2fr_1fr] items-stretch gap-4">
              {teamCard(true)}
              <div className="flex flex-col gap-4">
                {goalCard()}
                <TrendCard points={data.weeklyTrend} icon={TrendingUp} />
              </div>
            </div>
            <DeclineReasonsCard uid={profile.uid} month={selectedDate.slice(0, 7)} onNavigateTab={onNavigateTab} />
          </div>
        </div>
      )}


      {/* お知らせ一覧・投稿モーダル */}
      {showAnnouncementList && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ann-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center"
        >
          <div className="gurupo-toast-pop max-h-[85vh] w-full max-w-md space-y-4 overflow-y-auto rounded-sheet border border-line bg-surface p-5 shadow-raised">
            <div className="flex items-center justify-between">
              <h3 id="ann-modal-title" className="text-base font-semibold text-ink">
                お知らせ一覧
              </h3>
              <button
                type="button"
                onClick={() => setShowAnnouncementList(false)}
                aria-label="閉じる"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isLeader && (
              <form
                onSubmit={handleCreateAnnouncement}
                className="space-y-2 rounded-card border border-line bg-surface p-3.5"
              >
                <p className="text-xs font-semibold text-ink">新しいお知らせを投稿</p>
                <input
                  type="text"
                  required
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="タイトル"
                  className="min-h-[40px] w-full rounded-control border border-line-strong bg-surface px-3 text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  required
                  value={newAnnBody}
                  onChange={(e) => setNewAnnBody(e.target.value)}
                  placeholder="本文"
                  className="w-full rounded-control border border-line-strong bg-surface p-2.5 text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-semibold text-sub">
                  <input
                    type="checkbox"
                    checked={newAnnImportant}
                    onChange={(e) => setNewAnnImportant(e.target.checked)}
                  />
                  <span>「重要」として表示する</span>
                </label>
                <button
                  type="submit"
                  disabled={savingAnn}
                  className="flex min-h-[40px] w-full items-center justify-center gap-1 rounded-control bg-main text-xs font-semibold text-white disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none"
                >
                  <Plus className="h-4 w-4" />
                  <span>{savingAnn ? "保存中..." : "投稿する"}</span>
                </button>
              </form>
            )}

            {data.announcements.length === 0 ? (
              <p className="py-4 text-center text-xs font-medium text-sub">
                お知らせはまだありません。
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.announcements.map((a) => (
                  <article
                    key={a.id}
                    className={`rounded-card border p-3.5 ${
                      a.read ? "border-line bg-surface" : "border-main bg-main-soft"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {a.important && (
                          <span className="rounded bg-main px-1.5 py-0.5 text-[11px] font-semibold text-white">
                            重要
                          </span>
                        )}
                        <span className="text-xs font-medium text-sub">{a.date}</span>
                      </div>
                      <span className="text-xs font-medium text-sub">
                        {a.read ? "既読" : "未読"}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-semibold text-ink">{a.title}</h4>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs font-medium leading-relaxed text-sub">
                      {a.body}
                    </p>
                    {!a.read && (
                      <button
                        type="button"
                        onClick={() => void handleMarkAsRead(a)}
                        className="mt-2.5 min-h-[40px] w-full rounded-control bg-accent text-xs font-semibold text-white transition-opacity duration-100 active:opacity-80"
                      >
                        既読にする
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
        </ModalPortal>
      )}


      {selectedScheduleDetail && (
        <ScheduleStoreDetailModal
          storeName={selectedScheduleDetail.storeName}
          storeRecord={
            storesCache.find(
              (s) =>
                (selectedScheduleDetail.storeId && s.id === selectedScheduleDetail.storeId) ||
                s.name === selectedScheduleDetail.storeName
            ) ?? null
          }
          salesRepName={profile.name}
          salesRepUid={profile.uid}
          onClose={() => setSelectedScheduleDetail(null)}
        />
      )}
    </div>
  );
}

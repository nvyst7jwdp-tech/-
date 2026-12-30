import React, { useEffect, useMemo, useState, type ReactNode } from "react";
import { RefreshCw, X, CheckCircle2, Bell, ChevronRight, ChevronDown, Plus, AlertTriangle } from "lucide-react";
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
import { fetchMySchedules } from "../services/visitCalendarService";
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
import { MonthGoalCard, useMonthGoals } from "./MonthGoalCard";
import { DeclineReasonsCard } from "./DeclineReasonsCard";
import { FollowUpList, RenewalList, useRenewalAlerts, useVisitFollowUps } from "./HomeFollowUps";
import {
  HomeSection,
  RoundCheck,
  TeamBarsCard,
  TrendCard,
  WeekCalendar,
  myRankLine,
  useHomeMode,
  useTeamResults,
  type ResultPeriod,
} from "./HomeWidgets";
import { CardPhotoBand } from "./StoreCardParts";
import { timeLabel } from "../lib/scheduleMerge";
import { GOAL_ITEMS, goalPace } from "../lib/monthGoal";
import { daysWithAppointments, fullDateLabel, myAppointments, weekAhead, weekWhenLabel, type WeekScheduleLike } from "../lib/homeWeek";
import { prevLine, remainLabel } from "../lib/shuzaiView";
import { buildStoreRouteHref } from "../lib/storeRoute";
import { storePhotoOf } from "../lib/storePhotoMemo";
import { daysLeftText } from "../lib/visitLog";
import { monthLabel } from "../lib/contractTerms";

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
  onOpenStore,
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
  /** 「今週の取材・アポ」のカードを押したとき、顧客タブでその店を開く */
  onOpenStore?: (storeId: string) => void;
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
  // タスクの行のうち、開いているもの
  const [openTask, setOpenTask] = useState<string | null>(null);
  const mode = useHomeMode();
  const monthGoals = useMonthGoals(profile.uid);
  // 自分の予定（予定タブで足したもの）。「今週の取材・アポ」と週の日付の点に使う。読むだけ
  const [mySchedules, setMySchedules] = useState<WeekScheduleLike[]>([]);
  useEffect(() => {
    let active = true;
    void fetchMySchedules(profile.uid)
      .then((list) => active && setMySchedules(list.filter((x) => !x.isTest)))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profile.uid]);
  const myAppts = useMemo(() => myAppointments(storesCache, mySchedules, profile.uid), [storesCache, mySchedules, profile.uid]);
  const apptDays = useMemo(() => daysWithAppointments(myAppts), [myAppts]);
  const weekItems = useMemo(() => weekAhead(myAppts, todayStr), [myAppts, todayStr]);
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

  // ===== 時間割：予定と再対応だけ（取材のあとのタスクは別の欄）=====
  type Slot = {
    key: string;
    mins: number | null;
    time: string;
    /** 店名（予定の名前） */
    name: string;
    /** 種類の札（取材・商談 など） */
    badge: string;
    sub: string;
    onClick: () => void;
  };
  const slots: Slot[] = [];
  data.schedules.forEach((item) => {
    const mins = minutesOfTime(item.time);
    const storeId = (item as { storeId?: string }).storeId ?? (item.id.startsWith("appt-") ? item.id.slice(5) : undefined);
    slots.push({
      key: `sched-${item.id}`,
      mins,
      time: mins === null ? "" : item.time,
      name: item.storeName,
      badge: item.purpose || (item.id.startsWith("appt-") ? "取材" : ""),
      sub: item.ownerName ? `担当 ${item.ownerName}` : "",
      onClick: () => setSelectedScheduleDetail({ storeName: item.storeName, storeId }),
    });
  });
  if (isTodaySelected) {
    data.todayFollowUps.forEach((st) => {
      slots.push({
        key: `today-${st.id}`,
        mins: minutesOfTime(st.appointmentTime),
        time: st.appointmentTime,
        name: st.name,
        badge: "再対応",
        sub: "今日の再対応",
        onClick: () => onNavigateTab("recording"),
      });
    });
    data.copyFollowUps.forEach((st) => {
      const dl = deadlineOf(st.handlingStartedAt, CONTACT_WAIT_DAYS);
      slots.push({
        key: `copy-${st.id}`,
        mins: null,
        time: "",
        name: st.name,
        badge: st.due ? "追いメール" : "返事待ち",
        sub: dl ? (dl.daysLeft < 0 ? `返事待ち ${CONTACT_WAIT_DAYS - dl.daysLeft}日・すぐ対応` : `返事待ち・${deadlineText(dl)}`) : "返事待ち",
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

  // ===== 成績・目標 =====
  const [period, setPeriod] = useState<ResultPeriod>("month");
  const team = useTeamResults(selectedDate);
  const month = selectedDate.slice(0, 7);
  const monthGoal = monthGoals.goals[month] ?? {};
  const mineMonth = team.data?.month.find((r) => r.uid === profile.uid);
  const myVisits = isLeader ? data.rankedTeam.find((m) => m.uid === profile.uid)?.visits ?? 0 : data.kpiCounts.visits;
  const monthWord = month === todayStr.slice(0, 7) ? "今月" : `${Number(month.slice(5, 7))}月`;

  // ===== 部品 =====
  const row = "transition-none [-webkit-tap-highlight-color:transparent]";
  const chip = "shrink-0 rounded-badge bg-hm-bg px-2 py-0.5 text-[12px] text-ink";

  const calendar = (
    <div className={mode === "ip" ? "max-w-[460px]" : ""}>
      <WeekCalendar selectedDate={selectedDate} todayStr={todayStr} onSelect={setSelectedDate} dots={apptDays} />
      {!isTodaySelected && (
        <div className="mt-1 flex justify-center">
          <button
            type="button"
            onClick={() => setSelectedDate(todayStr)}
            className={`min-h-[44px] rounded-full px-4 text-[12px] text-ink underline underline-offset-4 ${row} active:bg-surface`}
          >
            今日に戻る
          </button>
        </div>
      )}
    </div>
  );

  // 数字の札4つ（iPad・PC だけ）：契約・掲載・アポは目標と比べ、訪問は件数
  const tiles = (
    <div className="grid grid-cols-4 gap-3">
      {GOAL_ITEMS.map(({ key, label }) => {
        const target = monthGoal[key] ?? 0;
        const actual = mineMonth ? mineMonth[key] : 0;
        const p = goalPace(target, actual, month, todayStr);
        return (
          <div key={key} className="min-w-0 rounded-card bg-surface p-4 shadow-hm">
            <p className="hm-note text-[12px]">{label}</p>
            <p className="mt-1.5 whitespace-nowrap text-ink">
              <span className="hm-num text-[34px] leading-none">{team.data ? actual : "—"}</span>
              <span className="hm-note text-[13px] tabular-nums">{target > 0 ? ` / ${target}` : " 件"}</span>
            </p>
            <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
              {target > 0 && team.data && <div className="gurupo-bar-grow h-full rounded-full bg-main" style={{ width: `${p.ratio * 100}%` }} />}
            </div>
            <p className="hm-note mt-2 truncate text-[12px]">{target > 0 ? (p.done ? "達成" : `あと${p.remain}件`) : monthWord}</p>
          </div>
        );
      })}
      <div className="min-w-0 rounded-card bg-surface p-4 shadow-hm">
        <p className="hm-note text-[12px]">訪問</p>
        <p className="mt-1.5 whitespace-nowrap text-ink">
          <span className="hm-num text-[34px] leading-none">{myVisits}</span>
          <span className="hm-note text-[13px]"> 件</span>
        </p>
        <div className="mt-3 h-[3px]" aria-hidden="true" />
        <p className="hm-note mt-2 truncate text-[12px]">{monthWord}</p>
      </div>
    </div>
  );

  // 次の取材の白いカード
  const nextStore = nextInterview?.storeId ? storesCache.find((s) => s.id === nextInterview.storeId) : undefined;
  const nextSched = nextInterview ? scheduledInterviews.find((s) => s.id === nextInterview.storeId) : undefined;
  const nextAddress = nextSched?.address || nextStore?.address || "";
  const nextStaff = nextSched?.interviewerName || nextStore?.interviewerName || "";
  // 前回の取材の1行は、自分の記録に前回があるときだけ出す（ホームは自分の記録しか読まないため「はじめての取材」とは言い切らない）
  const nextPrev = nextInterview ? prevLine({ id: nextInterview.storeId ?? "", name: nextInterview.name }, interviewTasks.records) : "";
  const nextNote = nextPrev === "はじめての取材" ? "" : nextPrev;
  const nextRemain = nextInterview
    ? remainLabel(nextInterview.date, nextInterview.time, todayStr, nowMsHome) || whenLabel(nextInterview.date)
    : "";
  const nextHasTime = !!nextInterview && /^\d{1,2}:\d{2}/.test(nextInterview.time);

  const nextCard = (withLater: boolean) => (
    <section
      aria-label={isTodaySelected ? "次の取材" : "この日の最初の取材"}
      className={`${GURUPO_NEXT_PICK} ${GURUPO_NEXT_PICK2} ${GURUPO_NEXT_PICK3} ${GURUPO_NEXT_PICK4} rounded-card bg-surface p-5 shadow-hm`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="hm-note text-[12px]">
          {isTodaySelected ? (homeUpcomingPick.started ? "次の取材先" : "次の取材") : "この日の最初の取材"}
        </p>
        {nextRemain && <p className="hm-note text-[12px] tabular-nums">{nextRemain}</p>}
      </div>
      {nextInterview ? (
        <>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 text-ink">
            <span className={`hm-num leading-none ${nextHasTime ? "text-[44px]" : "text-[24px]"}`}>{timeLabel(nextInterview.time)}</span>
            <span className="hm-note text-[13px]">{fullDateLabel(nextInterview.date)}</span>
          </p>
          <button
            type="button"
            onClick={() => setSelectedScheduleDetail({ storeName: nextInterview.name, storeId: nextInterview.storeId })}
            className={`mt-3 block min-h-[44px] w-full text-left ${row}`}
          >
            <span className="hm-h line-clamp-2 break-words text-[19px] leading-snug text-ink">{nextInterview.name}</span>
            {nextAddress && <span className="hm-note mt-1.5 block break-words text-[13px]">{nextAddress}</span>}
            {(nextStaff || nextNote) && (
              <span className="hm-note mt-1 block text-[13px]">
                {[nextStaff ? `担当 ${nextStaff}` : "", nextNote].filter(Boolean).join(" ・ ")}
              </span>
            )}
          </button>
          <div className="mt-3 flex items-center justify-between gap-3">
            <a
              href={buildStoreRouteHref(nextInterview.name, nextAddress, nextStore)}
              target="_blank"
              rel="noopener noreferrer"
              className={`hm-h flex min-h-[44px] items-center text-[14px] text-ink underline underline-offset-[6px] ${row}`}
            >
              経路を見る
            </a>
            {isTodaySelected && onStartInterview && nextInterview.date === todayStr && (
              <button
                type="button"
                onClick={() => onStartInterview(nextInterview.storeId, false)}
                className="hm-h min-h-[48px] rounded-full bg-main px-7 text-[15px] tracking-[0.08em] text-on-main motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                取材を始める
              </button>
            )}
          </div>
          {withLater && laterInterviews.length > 0 && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="hm-note text-[12px]">そのあとの取材</p>
              {laterInterviews.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedScheduleDetail({ storeName: s.name, storeId: s.id })}
                  className={`flex min-h-[44px] w-full items-center gap-3 text-left ${i > 0 ? "border-t border-line" : ""} ${row}`}
                >
                  <span className="hm-num-s w-14 shrink-0 text-[15px] text-ink">{timeLabel(s.appointmentTime)}</span>
                  <span className="hm-h line-clamp-2 min-w-0 flex-1 break-words text-[14px] text-ink">{s.name}</span>
                  <span className="hm-note shrink-0 text-[12px] tabular-nums">
                    {s.appointmentDate === todayStr ? "きょう" : shortMd(s.appointmentDate)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="hm-note mt-2 text-[14px]">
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
      className={`flex min-h-[60px] w-full items-center gap-3 rounded-card bg-surface px-5 py-3 text-left shadow-hm ${row} active:bg-surface/70`}
    >
      <Bell aria-hidden="true" className="h-4 w-4 shrink-0 text-main" strokeWidth={1.8} />
      <span className="line-clamp-2 min-w-0 flex-1 break-words text-[14px] leading-snug text-ink">
        {latestAnnouncement ? (
          <>
            {hasImportantUnread && <span className="mr-1.5 rounded-badge border border-main px-1.5 py-0.5 text-[12px]">重要</span>}
            お知らせ：{latestAnnouncement.title}
          </>
        ) : (
          <span className="hm-note">お知らせはありません。</span>
        )}
      </span>
      {unreadCount > 0 && <span className={chip}>未読{unreadCount > 1 ? ` ${unreadCount}` : ""}</span>}
    </button>
  );

  const deadlineLabel = (g: (typeof groups)[number]) => {
    const dl = g.deadline;
    if (!dl) return { text: "", cls: "text-sub" };
    if (dl.daysLeft < 0) return { text: `期限切れ ${-dl.daysLeft}日`, cls: "text-error-text" };
    if (dl.daysLeft === 0) return { text: "今日まで", cls: "text-warning-text" };
    return { text: `${dl.dueLabel}まで`, cls: "text-sub" };
  };

  // タスク：種類ごとに1行。行を押すと、今ある一覧をその行の下に開く
  type TaskRow = { id: string; title: string; sub: string; count?: number; tone?: "error" | "warning"; body: ReactNode };
  const moreOf = (n: number) => (n > 1 ? ` ほか${n - 1}件` : "");
  const taskRows: TaskRow[] = [];
  if (overdueAppts.length > 0) {
    taskRows.push({
      id: "overdue",
      title: "結果が入っていないアポ",
      sub: `${overdueAppts[0].name || "店名なし"}${moreOf(overdueAppts.length)}`,
      count: overdueAppts.length,
      tone: "error",
      body: (
        <OverdueApptRows
          items={overdueAppts}
          showAll={showAllOverdue}
          onToggleAll={() => setShowAllOverdue((v) => !v)}
          onOpen={(storeId) => (onOpenStoreStatus ? onOpenStoreStatus(storeId) : onNavigateTab("customers"))}
        />
      ),
    });
  }
  if (interviewTasks.importPendingItems.length > 0) {
    const items = interviewTasks.importPendingItems;
    taskRows.push({
      id: "import",
      title: "取材の取り込みが残っています",
      sub: `${items[0].storeName || "店舗未設定"}${moreOf(items.length)}`,
      count: items.length,
      tone: "warning",
      body: (
        <ImportPendingRow
          items={items}
          onOpen={() => (onOpenImportList ? onOpenImportList() : onNavigateTab("recording"))}
          onOpenRecord={onOpenImportRecord}
        />
      ),
    });
  }
  if (groups.length > 0) {
    const first = deadlineLabel(groups[0]);
    taskRows.push({
      id: "after",
      title: "取材のあとのタスク",
      sub: `${groups[0].rec.storeName || "店名なし"}${first.text ? ` ・ ${first.text}` : ""}${groups.length > 1 ? ` ほか${groups.length - 1}店` : ""}`,
      count: interviewTasks.openCount > 0 ? interviewTasks.openCount : undefined,
      tone: overdueGroups.length > 0 ? "error" : undefined,
      body: (
        <>
          <ul className="divide-y divide-line">
            {(showAllTasks ? groups : groups.slice(0, 3)).map((g) => {
              const dl = deadlineLabel(g);
              const name = g.rec.storeName || "店名なし";
              return (
                <li key={g.rec.id} className="py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="hm-h line-clamp-2 min-w-0 flex-1 break-words text-[14px] text-ink">{name}</span>
                    <span className={`shrink-0 text-[12px] tabular-nums ${dl.cls}`}>{dl.text}</span>
                  </div>
                  <div className="mt-1.5 h-[3px] overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-main motion-safe:transition-[width] motion-safe:duration-250 motion-safe:ease-out"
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
                          className={`flex min-h-[44px] w-full items-center gap-3 text-left text-[14px] ${row} active:bg-hm-bg ${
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
          {groups.length > 3 && (
            <button
              type="button"
              aria-expanded={showAllTasks}
              onClick={() => setShowAllTasks((v) => !v)}
              className={`flex min-h-[44px] w-full items-center justify-center gap-1 border-t border-line text-[12px] text-ink ${row} active:bg-hm-bg`}
            >
              {showAllTasks ? "閉じる" : `ほか ${groups.length - 3}店のタスクを見る`}
              <ChevronDown className={`h-4 w-4 text-sub ${showAllTasks ? "rotate-180" : ""}`} />
            </button>
          )}
          {isTodaySelected && (
            <button
              type="button"
              onClick={() => onNavigateTab("recording")}
              className={`ml-auto flex min-h-[44px] items-center gap-0.5 text-[12px] text-sub ${row} active:text-ink`}
            >
              取材タブで記録を見る
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </>
      ),
    });
  }
  if (isTodaySelected && followUps.items.length > 0) {
    const f = followUps.items[0];
    taskRows.push({
      id: "follow",
      title: "次の連絡",
      sub: `${f.log.storeName} ・ ${daysLeftText(f.daysLeft)}${moreOf(followUps.items.length)}`,
      body: <FollowUpList items={followUps.items} onDone={followUps.markDone} onOpenCustomers={() => onNavigateTab("customers")} />,
    });
  }
  if (isTodaySelected && renewals.items.length > 0) {
    const r = renewals.items[0];
    taskRows.push({
      id: "renewal",
      title: "更新・縛りの終わり",
      sub: `${r.storeName} ・ ${monthLabel(r.term.endMonth)}${moreOf(renewals.items.length)}`,
      body: <RenewalList items={renewals.items} onDone={renewals.markDone} onOpenCustomers={() => onNavigateTab("customers")} />,
    });
  }
  if (data.upcomingFollowUps.length > 0) {
    const u = data.upcomingFollowUps;
    taskRows.push({
      id: "upcoming",
      title: "近日中の再対応",
      sub: `${u[0].name} ・ ${shortMd(u[0].appointmentDate)}${moreOf(u.length)}`,
      body: (
        <ul className="divide-y divide-line">
          {u.slice(0, 4).map((st) => (
            <li key={st.id}>
              <button
                type="button"
                onClick={() => onNavigateTab("visit")}
                className={`flex min-h-[48px] w-full items-center gap-2.5 text-left ${row} active:bg-hm-bg`}
              >
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 break-words text-[14px] text-ink">{st.name}</span>
                  <span className="hm-note block text-[12px]">再対応の予定</span>
                </span>
                <span className="hm-note shrink-0 text-[12px] tabular-nums">
                  {shortMd(st.appointmentDate)} {timeLabel(st.appointmentTime)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ),
    });
  }

  const tasksSection = (
    <HomeSection title="タスク" right={isTodaySelected ? `${taskRows.length}件` : "今日の状態"}>
      {interviewTasks.error && <p className="mt-2 px-1 text-[12px] text-error-text">{interviewTasks.error}</p>}
      {taskRows.length === 0 ? (
        <p className="hm-note mt-2 flex items-center gap-2 px-1 text-[13px]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-main" />
          取材のあとのタスクはありません。
        </p>
      ) : (
        <ul className="mt-1 divide-y divide-line px-1">
          {taskRows.map((t) => {
            const open = openTask === t.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenTask(open ? null : t.id)}
                  className={`flex min-h-[60px] w-full items-center gap-3 py-2 text-left ${row} active:bg-surface/70`}
                >
                  <span aria-hidden="true" className="h-[22px] w-[22px] shrink-0 rounded-full border-[1.5px] border-ink/80" />
                  <span className="min-w-0 flex-1">
                    <span className="hm-h block text-[15px] leading-snug text-ink">{t.title}</span>
                    <span className="hm-note block truncate text-[12px]">{t.sub}</span>
                  </span>
                  {t.count !== undefined && (
                    <span
                      className={`shrink-0 rounded-badge px-2 py-0.5 text-[12px] tabular-nums ${
                        t.tone === "error" ? "bg-error-soft text-error-text" : t.tone === "warning" ? "bg-warning-soft text-warning-text" : "bg-surface text-ink"
                      }`}
                    >
                      {t.count}件
                    </span>
                  )}
                  <ChevronRight aria-hidden="true" className={`h-4 w-4 shrink-0 text-hm-main-2 ${open ? "rotate-90" : ""}`} />
                </button>
                {open && <div className="gurupo-sim-fade mb-3 rounded-[16px] bg-surface px-4 py-1 shadow-hm">{t.body}</div>}
              </li>
            );
          })}
        </ul>
      )}
    </HomeSection>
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

  // きょうの時間割：時間の線。次の予定は白いカード、ほかは薄いカード
  const timelineSection = (
    <HomeSection
      title={isTodaySelected ? "きょうの時間割" : `${formatMonthDayLabel(selectedDate)} の予定`}
      label={isTodaySelected ? "今日の時間割" : `${formatMonthDayLabel(selectedDate)} の予定`}
      right={`${fullDateLabel(selectedDate)}${slots.length > 0 ? ` ・ ${slots.length}件` : ""}`}
    >
      {alert}
      {slots.length === 0 ? (
        <p className="hm-note mt-2 flex items-center gap-2 px-1 text-[13px]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-main" />
          {isTodaySelected ? "今日の予定はありません。" : "この日の予定はまだ登録されていません。"}
        </p>
      ) : (
        <ol key={`tl-${selectedDate}`} className="mt-3 px-1">
          {orderedSlots.map((s, idx) => {
            const isNext = s === nextSlot;
            const last = idx === orderedSlots.length - 1;
            return (
              <li
                key={s.key}
                className={`relative pb-3 pl-7 ${animateCards ? "gurupo-card-stagger" : ""}`}
                style={animateCards ? { animationDelay: `${Math.min(idx * 35, 210)}ms` } : undefined}
              >
                {!last && <span aria-hidden="true" className="absolute top-[16px] -bottom-[5px] left-[5px] w-px bg-ink/60" />}
                <span
                  aria-hidden="true"
                  className={`absolute top-[5px] left-0 h-[11px] w-[11px] rounded-full border ${isNext ? "border-main bg-main" : "border-ink/70 bg-hm-bg"}`}
                />
                <p className="hm-h text-[14px] tabular-nums text-ink">{timeLabel(s.time)}</p>
                <button
                  type="button"
                  onClick={s.onClick}
                  className={`mt-2 flex min-h-[60px] w-full items-center gap-3 rounded-[16px] px-4 py-3 text-left ${row} ${
                    isNext ? "bg-surface shadow-hm" : "bg-surface/70"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="hm-h line-clamp-2 break-words text-[15px] leading-snug text-ink">{s.name}</span>
                    {(s.badge || s.sub) && (
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        {s.badge && <span className={chip}>{s.badge}</span>}
                        {s.sub && <span className="hm-note text-[12px]">{s.sub}</span>}
                      </span>
                    )}
                  </span>
                  <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-hm-main-2" />
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </HomeSection>
  );

  // 今週の取材・アポ：今日から7日先までの自分の取材・アポ（4件まで）。0件なら出さない
  const weekSection =
    weekItems.length > 0 ? (
      <HomeSection title="今週の取材・アポ" right={`${weekItems.length}件`}>
        <div className={mode === "sp" ? "hm-week-row -mx-3 mt-2 px-3 pb-3" : "mt-2 grid grid-cols-4 gap-3"}>
          {weekItems.map((it, idx) => (
            <button
              key={it.key}
              type="button"
              onClick={() => (it.storeId ? (onOpenStore ? onOpenStore(it.storeId) : onNavigateTab("customers")) : onNavigateTab("visit"))}
              className={`flex min-w-0 flex-col overflow-hidden rounded-card bg-surface text-left shadow-hm ${row} ${
                mode === "sp" ? "w-[210px] shrink-0 snap-start" : ""
              }`}
            >
              <CardPhotoBand index={idx} photoUrl={storePhotoOf(storesCache.find((s) => s.id === it.storeId))} genre={it.genre} name={it.name} heightClass="h-[110px]" />
              <span className="flex w-full flex-1 flex-col p-4">
                <span className="hm-h line-clamp-2 min-h-[2.75em] break-words text-[15px] leading-snug text-ink">{it.name || "店名なし"}</span>
                <span className="mt-2 flex items-center justify-between gap-2">
                  <span className="hm-note min-w-0 truncate text-[12px] tabular-nums">{weekWhenLabel(it.date, it.time, todayStr)}</span>
                  <span className={chip}>{it.kind}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </HomeSection>
    ) : null;

  const pendingSync =
    data.pendingSyncCount > 0 ? (
      <div className="flex items-center justify-between rounded-card bg-surface px-5 py-3 shadow-hm">
        <div className="flex items-center gap-2.5">
          <RefreshCw className="h-4 w-4 text-sub" aria-hidden="true" />
          <div>
            <p className="hm-note text-[12px]">同期待ちの記録</p>
            <p className="text-[14px] text-ink">{data.pendingSyncCount} 件</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("visit")}
          className={`min-h-[44px] rounded-full border border-line bg-surface px-4 text-[12px] text-ink ${row} active:bg-hm-bg`}
        >
          予定タブへ
        </button>
      </div>
    ) : null;

  const goalCard = (
    <MonthGoalCard
      uid={profile.uid}
      data={team.data}
      month={month}
      today={todayStr}
      goals={monthGoals.goals}
      onSave={monthGoals.save}
      note={myRankLine(team.data, profile.uid)}
    />
  );
  const teamCard = <TeamBarsCard uid={profile.uid} data={team.data} error={team.error} period={period} onPeriod={setPeriod} />;
  const trendCard = <TrendCard points={data.weeklyTrend} />;
  const declineCard = <DeclineReasonsCard uid={profile.uid} month={month} onNavigateTab={onNavigateTab} />;
  const wide = mode === "ip" || mode === "il";

  return (
    <div className="hm-theme pt-1 pb-2 trw:px-3 trw:pt-3">
      <h1 className="sr-only">ホーム</h1>
      <Toast message={notice} />

      {firstLoad ? (
        <div role="status" aria-live="polite" className="space-y-3">
          {calendar}
          <p className="hm-note py-1 text-center text-[12px]">データを読み込んでいます...</p>
          <div className="h-24 animate-pulse rounded-card bg-surface-2" />
          <div className="h-32 animate-pulse rounded-card bg-surface-2" />
        </div>
      ) : (
        <div aria-busy={loading} className={`space-y-6 transition-opacity duration-150 ${loading ? "pointer-events-none opacity-60" : ""}`}>
          {mode === "sp" && (
            <>
              {calendar}
              {pendingSync}
              <div className="space-y-3">
                {nextCard(false)}
                {newsCard}
              </div>
              {tasksSection}
              {timelineSection}
              {weekSection}
              <div className="space-y-3">
                {goalCard}
                {teamCard}
                {trendCard}
                {declineCard}
              </div>
            </>
          )}
          {mode === "sl" && (
            <>
              <div className="grid grid-cols-[340px_minmax(0,1fr)] items-start gap-6">
                <div className="min-w-0 space-y-3">
                  {calendar}
                  {pendingSync}
                  {nextCard(false)}
                  {newsCard}
                  <div className="pt-3">{timelineSection}</div>
                </div>
                <div className="min-w-0 space-y-3">
                  <div className="pb-3">{tasksSection}</div>
                  {goalCard}
                  {teamCard}
                </div>
              </div>
              {weekSection}
              {trendCard}
              {declineCard}
            </>
          )}
          {mode === "ip" && (
            <>
              {calendar}
              {tiles}
              {pendingSync}
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-6">
                <div className="min-w-0 space-y-3">
                  {nextCard(true)}
                  {newsCard}
                  <div className="pt-3">{timelineSection}</div>
                </div>
                <div className="min-w-0 space-y-3">
                  <div className="pb-3">{tasksSection}</div>
                  {goalCard}
                  {teamCard}
                </div>
              </div>
            </>
          )}
          {mode === "il" && (
            <>
              <div className="grid grid-cols-[360px_minmax(0,1fr)] items-center gap-6">
                {calendar}
                {tiles}
              </div>
              {pendingSync}
              <div className="grid grid-cols-[360px_minmax(0,1fr)_minmax(0,1fr)] items-start gap-6">
                <div className="min-w-0 space-y-3">
                  {nextCard(true)}
                  {newsCard}
                </div>
                <div className="min-w-0 space-y-6">
                  {tasksSection}
                  {timelineSection}
                </div>
                <div className="min-w-0 space-y-3">
                  {goalCard}
                  {teamCard}
                </div>
              </div>
            </>
          )}
          {wide && (
            <>
              {weekSection}
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-6">
                {trendCard}
                {declineCard}
              </div>
            </>
          )}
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

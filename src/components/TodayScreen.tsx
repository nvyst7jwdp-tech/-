import React, { useEffect, useState } from "react";
import {
  MapPin,
  RefreshCw,
  Award,
  X,
  CheckCircle2,
  Bell,
  ChevronRight,
  ChevronLeft,
  Plus,
  Navigation,
  Phone,
  Mic,
  AlertTriangle,
} from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  createAnnouncement,
  fetchHomeData,
  formatMonthDayLabel,
  getTodayDateString,
  markAnnouncementRead,
  shiftDateString,
  type HomeAnnouncement,
  type HomeData,
} from "../services/homeDataService";
import { KpiTrendChart } from "./KpiTrendChart";
import { CountUpNumber } from "./CountUpNumber";
import { ModalPortal } from "./ModalPortal";
import { ScheduleStoreDetailModal } from "./ScheduleStoreDetailModal";
import { fetchStores, type StoreRecord } from "../services/storesService";
import { buildStoreRouteHref } from "../lib/storeRoute";
import {
  GURUPO_NEXT_PICK,
  GURUPO_NEXT_PICK2,
  isInterviewHeroSchedule,
  isLateAppointment,
  pickCurrentAndNextInterview,
  pickUpcomingInterview,
  readStartedInterviewId,
} from "../lib/interviewNextPick";
import {
  fetchScheduledInterviews,
  type ScheduledInterviewStore,
} from "../services/recordingService";
import { Toast, useToast } from "./Toast";
import { GenreTile } from "./GenreTile";
import { CONTACT_WAIT_DAYS, deadlineOf, deadlineText, deadlineTone } from "../lib/taskDeadline";
import { HomeInterviewTasks } from "./HomeInterviewTasks";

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
  kickFollowUps: [],
  copyFollowUps: [],
};

export function TodayScreen({
  profile,
  onNavigateTab,
  animateCards = true,
  onStartInterview,
}: {
  profile: UserProfile;
  onNavigateTab: (tab: AppTab) => void;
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
  const [selectedPeriodTab, setSelectedPeriodTab] = useState<"today" | "week" | "month">("today");
  const [periodDropdownOpen, setPeriodDropdownOpen] = useState(false);
  const activeChartGranularity: "weekly" | "monthly" = selectedPeriodTab === "month" ? "monthly" : "weekly";
  const [showAnnouncementList, setShowAnnouncementList] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnBody, setNewAnnBody] = useState("");
  const [newAnnImportant, setNewAnnImportant] = useState(false);
  const [savingAnn, setSavingAnn] = useState(false);
  const [notice, showTempNotice] = useToast(2000);
  const [storesCache, setStoresCache] = useState<StoreRecord[]>([]);
  const [scheduledInterviews, setScheduledInterviews] = useState<ScheduledInterviewStore[]>([]);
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
    void fetchStores(profile).then((s) => { if (active) setStoresCache(s); }).catch(() => {});
    void fetchScheduledInterviews(profile)
      .then((list) => { if (active) setScheduledInterviews(list); })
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

  const cardAnim = (index: number) =>
    animateCards
      ? {
          className: "gurupo-card-stagger",
          style: { animationDelay: `${Math.min(index * 35, 180)}ms` },
        }
      : { className: "", style: undefined };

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

  // 実績の数字を数え直すきっかけ。日付を送ったときは、新しい数字が届いた時点で数え直す（2回数えないよう日付は含めない）
  const kpiTrigger = selectedPeriodTab;
  const isTodaySelected = selectedDate === todayStr;

  // ホーム最上部の「今の予定」：取材アポと再対応だけ（手動の「訪問」は「ほかの予定」へ）。
  // 開始も完了もしていない予定は、時刻を過ぎても残す。
  // リーダー／管理者は自分の予定を優先し、自分がなければチームの予定にフォールバックする。
  const isPastDateSelected = selectedDate < todayStr;
  const interviewSchedules = data.schedules.filter((x) =>
    isInterviewHeroSchedule(x.id, x.purpose)
  );
  const myInterviewSchedules = interviewSchedules.filter((x) => x.ownerUid === profile.uid);
  const heroPool =
    isLeader && myInterviewSchedules.length > 0 ? myInterviewSchedules : interviewSchedules;
  const startedStoreId = isTodaySelected ? readStartedInterviewId(todayStr, profile.uid) : null;
  // 最上部の「次の予定」は、選んでいる日の取材アポ・再対応だけ（手動の訪問は含めない）。
  const toHeroPickable = (x: (typeof heroPool)[number]) => ({
    id: x.id.startsWith("appt-") ? x.id.slice(5) : x.id,
    appointmentDate: selectedDate,
    appointmentTime: /^\d{1,2}:\d{2}/.test(x.time) ? x.time : "",
    storeName: x.storeName,
  });
  // 今日は取材タブと同じ決め方（gurupo-next-pick5）：予定時刻から20分を過ぎたら、取材開始を押していなくても次の予定へ進む。
  // 取材を始めた店はその店を出し続ける。ほかの日は今までどおりその日の最初の予定。
  const nowMsHome = (() => {
    const d = new Date();
    d.setHours(Math.floor(nowMin / 60), nowMin % 60, 59, 999);
    return d.getTime();
  })();
  const heroSchedule = isTodaySelected
    ? (startedStoreId && heroPool.find((x) => toHeroPickable(x).id === startedStoreId)) ||
      pickUpcomingInterview(heroPool, toHeroPickable, { nowMs: nowMsHome, startedId: startedStoreId }).hero
    : pickCurrentAndNextInterview(isPastDateSelected ? [] : heroPool, toHeroPickable).current;
  // 「次の取材先」も取材タブの先頭と同じ（全日付の未完了の取材予定から、20分を過ぎたものは飛ばしていちばん早いもの）。
  const homeUpcomingPick = pickUpcomingInterview(
    isTodaySelected ? scheduledInterviews : [],
    (s) => ({
      id: s.id,
      appointmentDate: s.appointmentDate,
      appointmentTime: s.appointmentTime,
      storeName: s.name,
    }),
    { nowMs: nowMsHome, startedId: startedStoreId }
  );
  const heroScheduleStoreId = heroSchedule ? toHeroPickable(heroSchedule).id : "";
  // 上の「次の予定」と同じ店なら二重に出さない
  const homeNextStore =
    homeUpcomingPick.hero && homeUpcomingPick.hero.id !== heroScheduleStoreId ? homeUpcomingPick.hero : null;
  const homeNextIsAfterStart = homeUpcomingPick.started;
  const otherSchedules = heroSchedule
    ? data.schedules.filter((x) => x.id !== heroSchedule.id)
    : data.schedules;
  const nowHmHome = `${String(Math.floor(nowMin / 60)).padStart(2, "0")}:${String(nowMin % 60).padStart(2, "0")}`;
  const heroIsLate =
    Boolean(heroSchedule) &&
    isTodaySelected &&
    isLateAppointment(selectedDate, heroSchedule && /^\d{1,2}:\d{2}/.test(heroSchedule.time) ? heroSchedule.time : "", todayStr, nowHmHome);
  const heroStoreId = heroSchedule?.id.startsWith("appt-") ? heroSchedule.id.slice(5) : undefined;

  // 要注意（赤系を出すのはここだけ）：時刻を過ぎたのに店舗がまだ「アポ獲得」のままの予定、時刻を過ぎた再対応。
  // 既に画面に出ているデータ（schedules / todayFollowUps）から数えるだけで、見える範囲は変えない。
  const minutesOfTime = (t: string): number | null => {
    const m = /(\d{1,2}):(\d{2})/.exec(t);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  const overdueApptCount = isTodaySelected
    ? data.schedules.filter((x) => {
        if (!x.id.startsWith("appt-")) return false;
        // 再対応のアポは下の lateFollowUpCount で数えるので、ここでは数えない（二重に数えない）
        if (x.purpose === "再対応") return false;
        const mins = minutesOfTime(x.time);
        return mins !== null && mins < nowMin;
      }).length
    : 0;
  const lateFollowUpCount = data.todayFollowUps.filter((x) => {
    const mins = minutesOfTime(x.appointmentTime);
    return mins !== null && mins < nowMin;
  }).length;
  // 店舗の特定は id 一致を優先。店名一致は、同じ名前の店舗がちょうど1件のときだけ使う。
  const heroStore = (() => {
    if (!heroSchedule) return null;
    if (heroStoreId) {
      const byId = storesCache.find((st) => st.id === heroStoreId);
      if (byId) return byId;
    }
    const name = heroSchedule.storeName.trim();
    if (!name) return null;
    const byName = storesCache.filter((st) => st.name === heroSchedule.storeName);
    return byName.length === 1 ? byName[0] : null;
  })();
  // 予定の店のジャンル（イラストの札用）。id 一致を優先し、店名一致は同じ名前が1件のときだけ。
  const genreOfSchedule = (id: string, storeName: string, storeId?: string): string | undefined => {
    const sid = storeId || (id.startsWith("appt-") ? id.slice(5) : "");
    if (sid) {
      const byId = storesCache.find((st) => st.id === sid);
      if (byId) return byId.genre;
    }
    const byName = storesCache.filter((st) => st.name === storeName);
    return byName.length === 1 ? byName[0].genre : undefined;
  };
  // 手動登録の「訪問」予定（取材アポではない）には「取材を始める」を出さない
  const canStartInterview = heroSchedule
    ? heroSchedule.id.startsWith("appt-") || heroSchedule.purpose.trim() !== "訪問"
    : false;
  const chartPoints =
    activeChartGranularity === "weekly" ? data.weeklyTrend : data.monthlyTrend;

  return (
    <div className="space-y-5">
      {/* ヘッダー ＋ 日付表示（○月○日）と「◁」「▷」日送り */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-ink">ホーム</h1>
          {!isTodaySelected && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="rounded-badge border border-main bg-main-soft px-2.5 py-1 text-[11px] font-semibold text-main-text"
            >
              今日に戻る
            </button>
          )}
        </div>

        <div className="flex items-center justify-between rounded-card border border-line bg-surface px-2 py-1.5">
          <button
            type="button"
            aria-label="前日へ"
            onClick={() => setSelectedDate((d) => shiftDateString(d, -1))}
            className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-2 text-ink active:opacity-80"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 text-center">
            <span className="text-base font-semibold text-ink">
              {formatMonthDayLabel(selectedDate)}
            </span>
            {isTodaySelected && (
              <span className="rounded-badge bg-main px-1.5 py-0.5 text-[11px] font-semibold text-white">
                今日
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label="翌日へ"
            onClick={() => setSelectedDate((d) => shiftDateString(d, 1))}
            className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-2 text-ink active:opacity-80"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <Toast message={notice} />

      {firstLoad ? (
        <div role="status" aria-live="polite" className="space-y-3">
          <p className="py-1 text-center text-xs font-medium text-sub">
            データを読み込んでいます...
          </p>
          <div className="h-24 animate-pulse rounded-card bg-surface-2" />
          <div className="h-32 animate-pulse rounded-card bg-surface-2" />
          <div className="h-20 animate-pulse rounded-card bg-surface-2" />
        </div>
      ) : (
        <div
          aria-busy={loading}
          className={`space-y-5 transition-opacity duration-150 ${
            loading ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {/* 1. 次の予定（最優先）：経路・電話・取材開始へ1タップで行ける */}
          {heroSchedule && (
            <section
              aria-label={isTodaySelected ? "次の予定" : "この日の最初の予定"}
              className={`overflow-hidden rounded-card border border-line bg-surface shadow-raised ${cardAnim(0).className}`}
              style={cardAnim(0).style}
            >
              <div className="flex items-center justify-between gap-2 bg-accent px-4 py-2 text-on-accent">
                <span className="text-xs font-semibold">
                  {isTodaySelected ? "次の予定" : "この日の最初の予定"}
                </span>
                {heroSchedule.ownerName && (
                  <span className="text-xs font-semibold">担当：{heroSchedule.ownerName}</span>
                )}
              </div>
              <div className="space-y-3 p-4">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedScheduleDetail({ storeName: heroSchedule.storeName, storeId: heroStore?.id })
                  }
                  className="flex w-full items-start gap-3 text-left"
                >
                  <GenreTile genre={heroStore?.genre} name={heroSchedule.storeName} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xl font-bold leading-snug text-ink">
                    <span className="mr-2 text-2xl tabular-nums">{heroSchedule.time}</span>
                    <span>{heroSchedule.storeName}</span>
                    {heroIsLate && (
                      <span className="ml-2 align-middle gurupo-type-badge gurupo-nowrap rounded-badge bg-surface-2 px-1.5 py-0.5 font-semibold text-sub">
                        遅れ
                      </span>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sub">
                    {heroSchedule.purpose && (() => {
                      const isAppt =
                        heroSchedule.id.startsWith("appt-") || heroSchedule.purpose === "取材アポ";
                      const isFollow = heroSchedule.purpose === "再対応";
                      const chipClass = isAppt
                        ? "rounded-badge bg-appo-soft px-2 py-0.5 text-[11px] font-semibold text-appo-text"
                        : isFollow
                        ? "rounded-badge bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-text"
                        : "rounded-badge bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-sub";
                      const symbol = isAppt ? "◆ " : isFollow ? "↻ " : "";
                      return (
                        <span className={chipClass}>
                          {symbol}
                          {heroSchedule.purpose}
                        </span>
                      );
                    })()}
                    {heroStore?.address && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-main-text" />
                        <span>{heroStore.address}</span>
                      </span>
                    )}
                  </div>
                  </div>
                </button>
                <div className={`grid gap-2 ${canStartInterview ? "grid-cols-[1fr_1fr_1.6fr]" : "grid-cols-2"}`}>
                  <a
                    href={buildStoreRouteHref(heroSchedule.storeName, heroStore?.address ?? "", heroStore)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] items-center justify-center gap-1 rounded-control border border-line-strong bg-surface text-sm font-semibold text-ink active:bg-surface-2"
                  >
                    <Navigation className="h-4 w-4 text-main-text" />
                    <span>経路</span>
                  </a>
                  {heroStore?.phone ? (
                    <a
                      href={`tel:${heroStore.phone}`}
                      className="flex min-h-[48px] items-center justify-center gap-1 rounded-control border border-line-strong bg-surface text-sm font-semibold text-ink active:bg-surface-2"
                    >
                      <Phone className="h-4 w-4 text-main-text" />
                      <span>電話</span>
                    </a>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="flex min-h-[48px] items-center justify-center gap-1 rounded-control border border-line bg-surface-2 text-sm font-semibold text-sub"
                    >
                      <Phone className="h-4 w-4" />
                      <span>電話なし</span>
                    </span>
                  )}
                  {canStartInterview && (
                    <button
                      type="button"
                      onClick={() => {
                        // 店舗が特定できない案内は、遷移先の取材タブ側で表示する（App の recordingStartNotice）
                        if (onStartInterview) {
                          const name = heroSchedule.storeName.trim();
                          const ambiguousName =
                            !heroStore &&
                            Boolean(name) &&
                            storesCache.filter((st) => st.name === heroSchedule.storeName).length > 1;
                          onStartInterview(heroStore?.id, ambiguousName);
                        } else onNavigateTab("recording");
                      }}
                      className="flex min-h-[48px] items-center justify-center gap-1 rounded-control bg-main text-sm font-bold text-on-main"
                    >
                      <Mic className="h-4 w-4" />
                      <span>取材を始める</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}
          {isTodaySelected && homeNextStore && (
            <section
              className={`${GURUPO_NEXT_PICK} ${GURUPO_NEXT_PICK2} ${GURUPO_NEXT_PICK3} ${GURUPO_NEXT_PICK4} overflow-hidden rounded-card border border-line bg-surface shadow-card`}
              aria-label={homeNextIsAfterStart ? "次の取材先" : "次の取材予定"}
            >
              <div className="px-4 py-3">
                <div className="flex items-center gap-3">
                <GenreTile genre={genreOfSchedule(homeNextStore.id, homeNextStore.name, homeNextStore.id)} name={homeNextStore.name} size="sm" />
                <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-sub">{homeNextIsAfterStart ? "次の取材先" : "次の取材予定"}</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  次は{homeNextStore.name}
                  {(homeNextStore.appointmentDate || homeNextStore.appointmentTime) ? (
                    <span className="ml-1 text-xs font-medium text-sub">
                      （{homeNextStore.appointmentDate !== todayStr ? `${homeNextStore.appointmentDate} ` : ""}{homeNextStore.appointmentTime}）
                    </span>
                  ) : null}
                </p>
                </div>
                </div>
                {onStartInterview && (
                  <button
                    type="button"
                    onClick={() => onStartInterview(homeNextStore.id, false)}
                    className="mt-2 min-h-[44px] w-full rounded-control bg-main text-xs font-semibold text-on-main"
                  >
                    この取材先を開く
                  </button>
                )}
              </div>
            </section>
          )}

          {/* 2. 当日KPI：次の予定の下に1ブロック（ラベル行＋数字1行）へ縮小。週・月は「当日▼」で切り替えて詳細を開く */}
          <section aria-labelledby="day-kpi-heading" className="space-y-3">
            <div className="rounded-card border border-line bg-surface px-3 py-2 shadow-card">
              <div className="flex min-h-[40px] items-center gap-2">
                <div className="shrink-0">
                  <h2 id="day-kpi-heading" className="text-xs font-semibold leading-none text-ink">
                    実績
                  </h2>
                  <span className="sr-only">
                    {formatMonthDayLabel(selectedDate)} の実績（
                    {isLeader ? "チーム全体" : "あなた"}）
                  </span>
                  <button
                    type="button"
                    onClick={() => setPeriodDropdownOpen((o) => !o)}
                    className="mt-1 inline-flex min-h-[24px] items-center gap-0.5 rounded-badge bg-surface-2 px-1.5 text-[11px] font-semibold text-ink"
                    aria-expanded={periodDropdownOpen}
                    aria-label="実績の期間を切り替える"
                  >
                    <span>{selectedPeriodTab === "today" ? "当日" : selectedPeriodTab === "week" ? "週間" : "月間"}</span>
                    <span>{periodDropdownOpen ? "▲" : "▼"}</span>
                  </button>
                </div>
                <div className="grid min-w-0 flex-1 grid-cols-4 gap-1 text-center">
                  <div className="gurupo-kpi-cell rounded-control bg-surface-2 px-0.5 py-0.5">
                    <p className="text-lg font-bold leading-none tabular-nums text-ink">
                      <CountUpNumber value={data.dayKpi.kick} trigger={kpiTrigger} />
                    </p>
                    <p className="gurupo-type-badge gurupo-nowrap leading-tight text-sub">▶ キック</p>
                  </div>
                  <div className="gurupo-kpi-cell rounded-control bg-surface-2 px-0.5 py-0.5">
                    <p className="text-lg font-bold leading-none tabular-nums text-ink">
                      <CountUpNumber value={data.dayKpi.appointment} trigger={kpiTrigger} />
                    </p>
                    <p className="gurupo-type-badge gurupo-nowrap leading-tight text-sub">◆ アポ</p>
                  </div>
                  <div className="gurupo-kpi-cell rounded-control bg-surface-2 px-0.5 py-0.5">
                    <p className="text-lg font-bold leading-none tabular-nums text-ink">
                      <CountUpNumber value={data.dayKpi.listingOnly} trigger={kpiTrigger} />
                    </p>
                    <p className="gurupo-type-badge gurupo-nowrap leading-tight text-sub">■ 掲載</p>
                  </div>
                  <div className="gurupo-kpi-cell rounded-control bg-surface-2 px-0.5 py-0.5">
                    <p className="text-lg font-bold leading-none tabular-nums text-ink">
                      <CountUpNumber value={data.dayKpi.contract} trigger={kpiTrigger} />
                    </p>
                    <p className="gurupo-type-badge gurupo-nowrap leading-tight text-sub">✓ 契約</p>
                  </div>
                </div>
              </div>
              {periodDropdownOpen && (
                <div className="gurupo-drop-reveal mt-2 grid grid-cols-3 gap-1 rounded-control bg-surface-2 p-1">
                  {([
                    { id: "today", label: "今日の実績" },
                    { id: "week", label: "週間" },
                    { id: "month", label: "月間" },
                  ] as const).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setSelectedPeriodTab(t.id);
                        setPeriodDropdownOpen(false);
                      }}
                      className={`min-h-[32px] rounded-badge text-[11px] font-semibold ${
                        selectedPeriodTab === t.id
                          ? "bg-main text-on-main"
                          : "text-sub hover:bg-surface"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
              {(overdueApptCount > 0 || lateFollowUpCount > 0) && (
                <div
                  role="status"
                  className="gurupo-kpi-alert mt-2 flex items-start gap-1.5 rounded-control border border-error/40 bg-error-soft px-2.5 py-2 text-xs font-semibold text-error-text"
                >
                  <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="leading-snug">
                    {overdueApptCount > 0 && `時間を過ぎたアポが ${overdueApptCount}件 あります。`}
                    {overdueApptCount > 0 && lateFollowUpCount > 0 && " "}
                    {lateFollowUpCount > 0 && `再対応が ${lateFollowUpCount}件 遅れています。`}
                  </p>
                </div>
              )}
            </div>

            {/* 週間・月間独立表示＆折れ線グラフ（週間/月間選択時のみ表示） */}
            {(selectedPeriodTab === "week" || selectedPeriodTab === "month") && (
              <div className="gurupo-drop-reveal space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-card border border-line bg-surface p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-ink">週間トータル</p>
                  <span className="text-xs font-medium text-sub">
                    {data.weekRangeLabel}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-xs font-semibold tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-sub">キック</span>
                    <span className="font-semibold text-ink"><CountUpNumber value={data.weekKpi.kick} trigger={kpiTrigger} />件</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sub">アポ獲得</span>
                    <span className="font-semibold text-ink">
                      <CountUpNumber value={data.weekKpi.appointment} trigger={kpiTrigger} />件
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sub">掲載 / 契約</span>
                    <span className="font-semibold text-ink">
                      <CountUpNumber value={data.weekKpi.listingOnly} trigger={kpiTrigger} /> / <CountUpNumber value={data.weekKpi.contract} trigger={kpiTrigger} />件
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-card border border-line bg-surface p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-semibold text-ink">月間トータル</p>
                  <span className="text-xs font-medium text-sub">
                    {data.monthLabel}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-xs font-semibold tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-sub">キック</span>
                    <span className="font-semibold text-ink"><CountUpNumber value={data.monthKpi.kick} trigger={kpiTrigger} />件</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sub">アポ獲得</span>
                    <span className="font-semibold text-ink">
                      <CountUpNumber value={data.monthKpi.appointment} trigger={kpiTrigger} />件
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sub">掲載 / 契約</span>
                    <span className="font-semibold text-ink">
                      <CountUpNumber value={data.monthKpi.listingOnly} trigger={kpiTrigger} /> / <CountUpNumber value={data.monthKpi.contract} trigger={kpiTrigger} />件
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* KPI推移折れ線グラフ（1週間おき / 1ヶ月おき切替） */}
            <KpiTrendChart
              points={chartPoints}
              granularity={activeChartGranularity}
              onChangeGranularity={(g) => {
                setSelectedPeriodTab(g === "weekly" ? "week" : "month");
              }}
            />
              </div>
            )}
          </section>

          {/* 同期待ちの件数（端末に未送信の記録があるときだけ表示） */}
          {data.pendingSyncCount > 0 && (
          <div
            className={`flex items-center justify-between rounded-card border border-line bg-surface px-4 py-3 ${cardAnim(1).className}`}
            style={cardAnim(1).style}
          >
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
              className="min-h-[40px] rounded-control border-2 border-line-strong bg-surface px-3 text-xs font-semibold text-ink transition-opacity duration-100 active:opacity-80"
            >
              予定タブへ
            </button>
          </div>
          )}

          {/* 選択日の予定（通常予定＋店舗画面の取材アポ） */}
          <section key={`schedule-${selectedDate}`} aria-labelledby="today-schedule-heading" className="gurupo-card-stagger">
            <div className="mb-2.5 flex items-center justify-between">
              <h2
                id="today-schedule-heading"
                className="gurupo-section-title text-base font-semibold text-ink"
              >
                <span>
                  {heroSchedule ? "ほかの予定" : `${formatMonthDayLabel(selectedDate)} の予定`}
                </span>
              </h2>
              <span className="text-xs font-medium text-sub">{otherSchedules.length}件</span>
            </div>

            {otherSchedules.length === 0 ? (
              <div className="rounded-card border border-line bg-surface p-4 text-xs font-medium text-sub">
                {heroSchedule ? "ほかの予定はありません。" : "この日の予定はまだ登録されていません。"}
              </div>
            ) : (
              <div className="space-y-2">
                {otherSchedules.map((item, idx) => {
                  const anim = cardAnim(idx + 2);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedScheduleDetail({ storeName: item.storeName, storeId: (item as { storeId?: string }).storeId })}
                      style={anim.style}
                      className={`flex w-full items-center justify-between gap-3 rounded-card border border-line bg-surface p-3.5 text-left transition active:opacity-80 ${anim.className}`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <GenreTile
                          genre={genreOfSchedule(item.id, item.storeName, (item as { storeId?: string }).storeId)}
                          name={item.storeName}
                          size="sm"
                        />
                        <span className="rounded-badge bg-accent px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
                          {item.time}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {item.storeName} {item.purpose}
                          </p>
                          {item.ownerName && (
                            <p className="mt-0.5 text-xs font-medium text-sub">
                              担当：{item.ownerName}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-badge border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink">
                        詳細
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {(data.todayFollowUps.length > 0 ||
            data.kickFollowUps.length > 0 ||
            data.copyFollowUps.length > 0) && (
            <section key={`actions-${selectedDate}`} aria-labelledby="today-actions-heading" className="gurupo-card-stagger space-y-2.5" style={{ animationDelay: "40ms" }}>
              <div className="flex items-center justify-between">
                <h2 id="today-actions-heading" className="gurupo-section-title text-base font-semibold text-ink">
                  今日のやること
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab("stores")}
                  className="text-xs font-semibold text-main-text"
                >
                  店舗を見る
                </button>
              </div>
              <div className="space-y-2">
                {data.todayFollowUps.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onNavigateTab("recording")}
                    className="flex w-full items-center justify-between gap-2 rounded-card border border-warning bg-warning-soft p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-warning px-1.5 py-0.5 text-[11px] font-semibold text-white">
                          ↻ 今日の再対応
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-warning-text">
                          {st.appointmentTime || "時間未定"}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-ink">{st.name}</p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-main-text">取材へ</span>
                  </button>
                ))}
                {data.kickFollowUps.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onNavigateTab("stores")}
                    className="flex w-full items-center justify-between gap-2 rounded-card border border-line bg-surface p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <span className="rounded bg-kick-soft px-1.5 py-0.5 text-[11px] font-semibold text-kick-text">
                        キック後フォロー
                      </span>
                      <p className="mt-1 truncate text-sm font-semibold text-ink">{st.name}</p>
                      {st.situation && (
                        <p className="mt-0.5 truncate text-xs font-medium text-sub">{st.situation}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-medium text-sub">店舗へ</span>
                  </button>
                ))}
                {data.copyFollowUps.map((st) => {
                  // メール・DM を送ってから3日が期限。過ぎたら、返事がなければ追いメールなどで対応する
                  const dl = deadlineOf(st.handlingStartedAt, CONTACT_WAIT_DAYS);
                  return (
                    <button
                      key={`copy-${st.id}`}
                      type="button"
                      onClick={() => onNavigateTab("customers")}
                      className="flex w-full items-center justify-between gap-2 rounded-card border border-line bg-surface p-3.5 text-left"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-progress-soft px-1.5 py-0.5 text-[11px] font-semibold text-progress-text">
                            {st.due ? "返事がなければ追いメール" : "メール・DMの返事待ち"}
                          </span>
                          {dl && (
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${deadlineTone(dl)}`}>
                              {deadlineText(dl)}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-ink">{st.name}</p>
                        <p className="mt-0.5 truncate text-xs font-medium text-sub">
                          {st.due
                            ? "反応がなければ、追いメールを送るか電話で対応してください"
                            : st.handlingName
                            ? `${st.handlingName}さんが送信`
                            : "送信済み"}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-sub">顧客へ</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}


          {/* 取材のあとのタスク：自分の取材記録の、まだ終わっていないタスク（なければ出さない） */}
          <HomeInterviewTasks
            uid={profile.uid}
            genreOf={(storeName, storeId) => genreOfSchedule("", storeName, storeId)}
            onOpenRecording={() => onNavigateTab("recording")}
          />

          {/* 期限切れのやること警告：0件のときは赤い警告を出さず、落ち着いた表示にする */}
          {data.kickFollowUps.length > 0 ? (
            <section aria-label="期限切れのやること警告" className="rounded-card border border-error bg-error-soft p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-error-text">
                  <span aria-hidden="true" className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-error text-[11px] font-semibold text-white">×</span>
                  期限切れのやること（要確認）
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab("customers")}
                  className="text-xs font-semibold text-error-text underline"
                >
                  顧客で確認
                </button>
              </div>
              <p className="mt-1 text-xs font-medium text-error-text">
                {`未完了のキック後フォロー等が ${data.kickFollowUps.length}件 あります。`}
              </p>
            </section>
          ) : (
            <section
              aria-label="期限切れのやること"
              className="flex items-center gap-2 rounded-card border border-line bg-surface px-3.5 py-2.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
              <p className="text-xs font-medium text-sub">期限切れの未完了タスクはありません。</p>
            </section>
          )}

          {/* お知らせカード */}
          <button
            type="button"
            onClick={() => setShowAnnouncementList(true)}
            style={cardAnim(0).style}
            className={`flex w-full items-center justify-between gap-3 rounded-card border border-line bg-surface px-4 py-3 text-left transition-opacity duration-100 active:opacity-80 ${cardAnim(0).className}`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Bell className="h-4 w-4 text-main-text" />
                <span className="text-xs font-semibold text-ink">お知らせ</span>
                {hasImportantUnread && (
                  <span className="rounded bg-main px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    重要
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    unreadCount > 0 ? "bg-warning-soft text-warning-text" : "bg-kick-soft text-kick-text"
                  }`}
                >
                  {unreadCount > 0 ? `未読 ${unreadCount}件` : "未読 0件"}
                </span>
              </div>
              <p className="mt-1 truncate text-xs font-medium text-sub">
                {latestAnnouncement ? latestAnnouncement.title : "お知らせはまだありません"}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-sub" />
          </button>

          {data.upcomingFollowUps.length > 0 && (
            <section aria-labelledby="upcoming-followups-heading" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 id="upcoming-followups-heading" className="gurupo-section-title text-base font-semibold text-ink">
                  近日中の再対応
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab("visit")}
                  className="text-xs font-semibold text-main-text"
                >
                  予定を見る
                </button>
              </div>
              <div className="space-y-2">
                {data.upcomingFollowUps.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onNavigateTab("visit")}
                    className="flex w-full items-center justify-between gap-2 rounded-card border border-line bg-surface p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning-text">
                          再対応予定
                        </span>
                        <span className="text-xs font-medium tabular-nums text-sub">
                          {st.appointmentDate} {st.appointmentTime || ""}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-ink">{st.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* チーム順位（リーダー時のみ） */}
          {isLeader && (
            <div className="rounded-card border border-line bg-surface p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Award className="h-4 w-4 text-main-text" />
                <span>チーム順位一覧（{data.monthLabel}・契約件数）</span>
              </p>
              {data.rankedTeam.length === 0 ? (
                <p className="text-xs font-medium text-sub">
                  この月の訪問・契約データはまだありません。
                </p>
              ) : (
                <div className="divide-y divide-line">
                  {data.rankedTeam.map((row) => (
                    <div key={row.uid} className="flex items-center justify-between py-2 text-xs">
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] text-white">
                          {row.rank}
                        </span>
                        <span>{row.name}</span>
                      </div>
                      <span className="font-medium tabular-nums text-sub">
                        契約 {row.contracts}件 ・ 訪問 {row.visits}件
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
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

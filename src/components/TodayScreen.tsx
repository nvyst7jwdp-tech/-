import React, { useEffect, useState } from "react";
import {
  Calendar,
  RefreshCw,
  TrendingUp,
  Award,
  X,
  CheckCircle2,
  Bell,
  ChevronRight,
  ChevronLeft,
  Plus,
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
import { ScheduleStoreDetailModal } from "./ScheduleStoreDetailModal";
import { fetchStores, type StoreRecord } from "../services/storesService";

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
};

export function TodayScreen({
  profile,
  onNavigateTab,
  animateCards = true,
}: {
  profile: UserProfile;
  onNavigateTab: (tab: AppTab) => void;
  animateCards?: boolean;
}) {
  const isLeader = profile.role === "manager" || profile.role === "admin";
  const todayStr = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [data, setData] = useState<HomeData>(EMPTY_HOME_DATA);
  const [loading, setLoading] = useState(true);
  const [selectedPeriodTab, setSelectedPeriodTab] = useState<"today" | "week" | "month">("today");
  const [periodDropdownOpen, setPeriodDropdownOpen] = useState(false);
  const activeChartGranularity: "weekly" | "monthly" = selectedPeriodTab === "month" ? "monthly" : "weekly";
  const [showAnnouncementList, setShowAnnouncementList] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnBody, setNewAnnBody] = useState("");
  const [newAnnImportant, setNewAnnImportant] = useState(false);
  const [savingAnn, setSavingAnn] = useState(false);
  const [notice, setNotice] = useState("");
  const [storesCache, setStoresCache] = useState<StoreRecord[]>([]);
  const [selectedScheduleDetail, setSelectedScheduleDetail] = useState<{ storeName: string; storeId?: string } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchStores(profile).then((s) => { if (active) setStoresCache(s); }).catch(() => {});
    fetchHomeData(profile, selectedDate)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setData({ ...EMPTY_HOME_DATA, selectedDate });
      })
      .finally(() => {
        if (active) setLoading(false);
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

  const showTempNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2000);
  };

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
  const chartPoints =
    activeChartGranularity === "weekly" ? data.weeklyTrend : data.monthlyTrend;

  return (
    <div className="space-y-5">
      {/* ヘッダー ＋ 日付表示（○月○日）と「◁」「▷」日送り */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-extrabold text-[#1C1A16]">ホーム</h1>
          {!isTodaySelected && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayStr)}
              className="rounded-lg border border-[#D94E2B] bg-[#FFF5F2] px-2.5 py-1 text-[11px] font-extrabold text-[#B93818]"
            >
              今日に戻る
            </button>
          )}
        </div>

        <div className="flex items-center justify-between rounded-2xl border-2 border-[#1C1A16] bg-white px-2 py-1.5">
          <button
            type="button"
            aria-label="前日へ"
            onClick={() => setSelectedDate((d) => shiftDateString(d, -1))}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#1C1A16] active:scale-[0.95]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 text-center">
            <span className="text-base font-extrabold text-[#1C1A16]">
              {formatMonthDayLabel(selectedDate)}
            </span>
            {isTodaySelected && (
              <span className="rounded-md bg-[#D94E2B] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                今日
              </span>
            )}
          </div>

          <button
            type="button"
            aria-label="翌日へ"
            onClick={() => setSelectedDate((d) => shiftDateString(d, 1))}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#1C1A16] active:scale-[0.95]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="gurupo-toast-pop flex items-center gap-2 rounded-2xl border-2 border-emerald-700 bg-emerald-900 px-4 py-2.5 text-xs font-extrabold text-white"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span>{notice}</span>
        </div>
      )}

      {loading ? (
        <p className="py-4 text-center text-xs font-bold text-[#575249]">
          データを読み込んでいます...
        </p>
      ) : (
        <>
          {/* 1. 当日KPI（最優先・目立つ位置） */}
          <section aria-labelledby="day-kpi-heading" className="space-y-3">
            <div className="rounded-2xl border-2 border-[#1C1A16] bg-[#1C1A16] p-4 text-white shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="day-kpi-heading"
                  className="flex items-center gap-1.5 text-sm font-extrabold"
                >
                  <TrendingUp className="h-4 w-4 text-[#F27D52]" />
                  <span>
                    {formatMonthDayLabel(selectedDate)} の実績（
                    {isLeader ? "チーム全体" : "あなた"}）
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => setPeriodDropdownOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#D94E2B] px-2.5 py-1 text-[11px] font-extrabold text-white"
                >
                  <span>{selectedPeriodTab === "today" ? "当日" : selectedPeriodTab === "week" ? "週間" : "月間"}</span>
                  <span>{periodDropdownOpen ? "▲" : "▼"}</span>
                </button>
              </div>
              {periodDropdownOpen && (
                <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-white/10 p-1">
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
                      className={`min-h-[30px] rounded-lg text-[11px] font-extrabold transition ${
                        selectedPeriodTab === t.id
                          ? "bg-white text-[#1C1A16]"
                          : "text-stone-200 hover:bg-white/15"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                <div className="rounded-xl bg-white/10 px-1.5 py-2.5">
                  <p className="text-[10px] font-bold text-stone-300">キック</p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums">
                    {data.dayKpi.kick}
                  </p>
                </div>
                <div className="rounded-xl bg-[#2563EB]/35 px-1.5 py-2.5">
                  <p className="text-[10px] font-bold text-blue-200">アポ獲得</p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums text-white">
                    {data.dayKpi.appointment}
                  </p>
                </div>
                <div className="rounded-xl bg-white/10 px-1.5 py-2.5">
                  <p className="text-[10px] font-bold text-stone-300">掲載のみ</p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums">
                    {data.dayKpi.listingOnly}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-600/35 px-1.5 py-2.5">
                  <p className="text-[10px] font-bold text-emerald-200">契約済み</p>
                  <p className="mt-0.5 text-xl font-extrabold tabular-nums text-white">
                    {data.dayKpi.contract}
                  </p>
                </div>
              </div>
            </div>

            {/* 週間・月間独立表示＆折れ線グラフ（週間/月間選択時のみ表示） */}
            {(selectedPeriodTab === "week" || selectedPeriodTab === "month") && (
              <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-extrabold text-[#1C1A16]">週間トータル</p>
                  <span className="text-[10px] font-bold text-[#575249]">
                    {data.weekRangeLabel}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-xs font-bold tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#575249]">キック</span>
                    <span className="font-extrabold text-[#1C1A16]">{data.weekKpi.kick}件</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#575249]">アポ獲得</span>
                    <span className="font-extrabold text-[#2563EB]">
                      {data.weekKpi.appointment}件
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#575249]">掲載 / 契約</span>
                    <span className="font-extrabold text-[#059669]">
                      {data.weekKpi.listingOnly} / {data.weekKpi.contract}件
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-extrabold text-[#1C1A16]">月間トータル</p>
                  <span className="text-[10px] font-bold text-[#575249]">
                    {data.monthLabel}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-xs font-bold tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#575249]">キック</span>
                    <span className="font-extrabold text-[#1C1A16]">{data.monthKpi.kick}件</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#575249]">アポ獲得</span>
                    <span className="font-extrabold text-[#2563EB]">
                      {data.monthKpi.appointment}件
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#575249]">掲載 / 契約</span>
                    <span className="font-extrabold text-[#059669]">
                      {data.monthKpi.listingOnly} / {data.monthKpi.contract}件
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
              </>
            )}
          </section>

          {/* 同期待ちの件数（端末に未送信の記録があるときだけ表示） */}
          {data.pendingSyncCount > 0 && (
          <div
            className={`flex items-center justify-between rounded-2xl border-2 border-[#D5CEC0] bg-white px-4 py-3 ${cardAnim(1).className}`}
            style={cardAnim(1).style}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFEAE0] text-[#1C1A16]">
                <RefreshCw className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#575249]">同期待ちの記録</p>
                <p className="text-sm font-extrabold text-[#1C1A16]">{data.pendingSyncCount} 件</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("visit")}
              className="min-h-[40px] rounded-xl border-2 border-[#1C1A16] bg-[#FBF9F4] px-3 text-xs font-extrabold text-[#1C1A16] transition-transform duration-100 active:scale-[0.97]"
            >
              予定タブへ
            </button>
          </div>
          )}

          {/* 選択日の予定（通常予定＋店舗画面の取材アポ） */}
          <section aria-labelledby="today-schedule-heading">
            <div className="mb-2.5 flex items-center justify-between">
              <h2
                id="today-schedule-heading"
                className="flex items-center gap-2 text-base font-extrabold text-[#1C1A16]"
              >
                <Calendar className="h-5 w-5 text-[#D94E2B]" />
                <span>{formatMonthDayLabel(selectedDate)} の予定</span>
              </h2>
              <span className="text-xs font-bold text-[#575249]">{data.schedules.length}件</span>
            </div>

            {data.schedules.length === 0 ? (
              <div className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4 text-xs font-bold text-[#575249]">
                この日の予定はまだ登録されていません。
              </div>
            ) : (
              <div className="space-y-2">
                {data.schedules.map((item, idx) => {
                  const anim = cardAnim(idx + 2);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedScheduleDetail({ storeName: item.storeName, storeId: (item as { storeId?: string }).storeId })}
                      style={anim.style}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5 text-left transition active:scale-[0.99] ${anim.className}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-[#1C1A16] px-2.5 py-1 text-xs font-extrabold tabular-nums text-white">
                          {item.time}
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-[#1C1A16]">
                            {item.storeName} {item.purpose}
                          </p>
                          {item.ownerName && (
                            <p className="mt-0.5 text-[11px] font-bold text-[#575249]">
                              担当：{item.ownerName}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg border border-[#D5CEC0] bg-[#FBF9F4] px-2 py-1 text-[10px] font-extrabold text-[#1C1A16]">
                        詳細
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {(data.todayFollowUps.length > 0 || data.kickFollowUps.length > 0) && (
            <section aria-labelledby="today-actions-heading" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 id="today-actions-heading" className="text-base font-extrabold text-[#1C1A16]">
                  今日のやること
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab("stores")}
                  className="text-xs font-extrabold text-[#B93818]"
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
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-amber-400 bg-amber-50 p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                          今日の再対応
                        </span>
                        <span className="text-xs font-extrabold tabular-nums text-amber-950">
                          {st.appointmentTime || "時間未定"}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-extrabold text-[#1C1A16]">{st.name}</p>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-[#B93818]">取材へ</span>
                  </button>
                ))}
                {data.kickFollowUps.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onNavigateTab("stores")}
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <span className="rounded bg-stone-200 px-1.5 py-0.5 text-[10px] font-extrabold text-stone-900">
                        キック後フォロー
                      </span>
                      <p className="mt-1 truncate text-sm font-extrabold text-[#1C1A16]">{st.name}</p>
                      {st.situation && (
                        <p className="mt-0.5 truncate text-[11px] font-bold text-[#575249]">{st.situation}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-[#474239]">店舗へ</span>
                  </button>
                ))}
              </div>
            </section>
          )}


          {/* 期限切れのやること警告：0件のときは赤い警告を出さず、落ち着いた表示にする */}
          {data.kickFollowUps.length > 0 ? (
            <section aria-label="期限切れのやること警告" className="rounded-2xl border-2 border-red-400 bg-red-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-red-900">
                  期限切れのやること（要確認）
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab("customers")}
                  className="text-[11px] font-extrabold text-red-800 underline"
                >
                  顧客で確認
                </button>
              </div>
              <p className="mt-1 text-[11px] font-bold text-red-800">
                {`未完了のキック後フォロー等が ${data.kickFollowUps.length}件 あります。`}
              </p>
            </section>
          ) : (
            <section
              aria-label="期限切れのやること"
              className="flex items-center gap-2 rounded-2xl border-2 border-[#D5CEC0] bg-white px-3.5 py-2.5"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-[11px] font-bold text-[#575249]">期限切れの未完了タスクはありません。</p>
            </section>
          )}

          {/* お知らせカード */}
          <button
            type="button"
            onClick={() => setShowAnnouncementList(true)}
            style={cardAnim(0).style}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#D5CEC0] bg-white px-4 py-3 text-left transition-transform duration-100 active:scale-[0.98] ${cardAnim(0).className}`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Bell className="h-4 w-4 text-[#D94E2B]" />
                <span className="text-xs font-extrabold text-[#1C1A16]">お知らせ</span>
                {hasImportantUnread && (
                  <span className="rounded bg-[#D94E2B] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    重要
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    unreadCount > 0 ? "bg-amber-100 text-amber-950" : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {unreadCount > 0 ? `未読 ${unreadCount}件` : "未読 0件"}
                </span>
              </div>
              <p className="mt-1 truncate text-xs font-bold text-[#474239]">
                {latestAnnouncement ? latestAnnouncement.title : "お知らせはまだありません"}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#575249]" />
          </button>

          {data.upcomingFollowUps.length > 0 && (
            <section aria-labelledby="upcoming-followups-heading" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 id="upcoming-followups-heading" className="text-base font-extrabold text-[#1C1A16]">
                  近日中の再対応
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab("visit")}
                  className="text-xs font-extrabold text-[#B93818]"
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
                    className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-950">
                          再対応予定
                        </span>
                        <span className="text-xs font-extrabold tabular-nums text-[#474239]">
                          {st.appointmentDate} {st.appointmentTime || ""}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-extrabold text-[#1C1A16]">{st.name}</p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* チーム順位（リーダー時のみ） */}
          {isLeader && (
            <div className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#1C1A16]">
                <Award className="h-4 w-4 text-[#D94E2B]" />
                <span>チーム順位一覧（{data.monthLabel}・契約件数）</span>
              </p>
              {data.rankedTeam.length === 0 ? (
                <p className="text-xs font-bold text-[#575249]">
                  この月の訪問・契約データはまだありません。
                </p>
              ) : (
                <div className="divide-y divide-[#EAE3D5]">
                  {data.rankedTeam.map((row) => (
                    <div key={row.uid} className="flex items-center justify-between py-2 text-xs">
                      <div className="flex items-center gap-2 font-bold">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1C1A16] text-[11px] text-white">
                          {row.rank}
                        </span>
                        <span>{row.name}</span>
                      </div>
                      <span className="font-bold tabular-nums text-[#3D3932]">
                        契約 {row.contracts}件 ・ 訪問 {row.visits}件
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* お知らせ一覧・投稿モーダル */}
      {showAnnouncementList && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ann-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 sm:items-center"
        >
          <div className="gurupo-toast-pop max-h-[85vh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border-2 border-[#1C1A16] bg-[#FBF9F4] p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 id="ann-modal-title" className="text-base font-extrabold text-[#1C1A16]">
                お知らせ一覧
              </h3>
              <button
                type="button"
                onClick={() => setShowAnnouncementList(false)}
                aria-label="閉じる"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFEAE0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isLeader && (
              <form
                onSubmit={handleCreateAnnouncement}
                className="space-y-2 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5"
              >
                <p className="text-xs font-extrabold text-[#1C1A16]">新しいお知らせを投稿</p>
                <input
                  type="text"
                  required
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="タイトル"
                  className="min-h-[40px] w-full rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] px-3 text-xs font-bold"
                />
                <textarea
                  rows={2}
                  required
                  value={newAnnBody}
                  onChange={(e) => setNewAnnBody(e.target.value)}
                  placeholder="本文"
                  className="w-full rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] p-2.5 text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-bold text-[#3D3932]">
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
                  className="flex min-h-[40px] w-full items-center justify-center gap-1 rounded-xl bg-[#D94E2B] text-xs font-extrabold text-white disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  <span>{savingAnn ? "保存中..." : "投稿する"}</span>
                </button>
              </form>
            )}

            {data.announcements.length === 0 ? (
              <p className="py-4 text-center text-xs font-bold text-[#575249]">
                お知らせはまだありません。
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.announcements.map((a) => (
                  <article
                    key={a.id}
                    className={`rounded-2xl border-2 p-3.5 ${
                      a.read ? "border-[#D5CEC0] bg-white" : "border-[#D94E2B] bg-[#FFF8F6]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {a.important && (
                          <span className="rounded bg-[#D94E2B] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            重要
                          </span>
                        )}
                        <span className="text-xs font-bold text-[#575249]">{a.date}</span>
                      </div>
                      <span className="text-[11px] font-extrabold text-[#474239]">
                        {a.read ? "既読" : "未読"}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-sm font-extrabold text-[#1C1A16]">{a.title}</h4>
                    <p className="mt-1 text-xs font-medium leading-relaxed text-[#474239]">
                      {a.body}
                    </p>
                    {!a.read && (
                      <button
                        type="button"
                        onClick={() => void handleMarkAsRead(a)}
                        className="mt-2.5 min-h-[40px] w-full rounded-xl bg-[#1C1A16] text-xs font-extrabold text-white transition-transform duration-100 active:scale-[0.97]"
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
          onClose={() => setSelectedScheduleDetail(null)}
        />
      )}
    </div>
  );
}

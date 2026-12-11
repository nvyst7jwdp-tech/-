import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Bell,
  Plus,
  X,
  Trash2,
  MapPin,
  ExternalLink,
  RefreshCw,
  Pencil,
  Store,
} from "lucide-react";
import { QDecor, Q_CARD } from "./QDecor";
import type { UserProfile } from "../types/gurupo";
import {
  createManualVisitSchedule,
  deleteManualVisitSchedule,
  fetchVisitCalendarEvents,
  updateVisitScheduleEvent,
  type CalendarVisitEvent,
} from "../services/visitCalendarService";
import { fetchStores, type StoreRecord } from "../services/storesService";
import { GenreTile } from "./GenreTile";
import { ScheduleStoreDetailModal } from "./ScheduleStoreDetailModal";
import { ModalPortal } from "./ModalPortal";
import {
  buildGoogleCalendarTemplateUrl,
  createGoogleCalendarEvent,
  getSyncedCalendarEventIds,
  isGoogleCalendarSyncEnabled,
  markCalendarEventSynced,
  requestGoogleCalendarAccessToken,
  setGoogleCalendarSyncEnabled,
} from "../services/googleCalendarService";
import { Toast, useToast } from "./Toast";

function fmtDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function parseDate(str: string): Date {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function addDays(str: string, delta: number): string {
  const dt = parseDate(str);
  dt.setDate(dt.getDate() + delta);
  return fmtDate(dt);
}

function getMonthGridDates(anchorStr: string): { date: string; inMonth: boolean }[] {
  const dt = parseDate(anchorStr);
  const year = dt.getFullYear();
  const month = dt.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const gridStart = new Date(year, month, 1 - startOffset);
  return Array.from({ length: 42 }, (_, i) => {
    const x = new Date(gridStart);
    x.setDate(gridStart.getDate() + i);
    return {
      date: fmtDate(x),
      inMonth: x.getMonth() === month,
    };
  });
}

const WEEKDAY_LABELS = ["月", "火", "水", "木", "金", "土", "日"];

export function VisitScreen({
  profile,
  onOpenTraining,
}: {
  profile: UserProfile;
  /** 店舗詳細のカンペから「詳しく学ぶ」：研修タブでその商材を開く */
  onOpenTraining?: (productId: string) => void;
}) {
  const isLeader = profile.role === "manager" || profile.role === "admin";
  const todayStr = fmtDate(new Date());
  const tomorrowStr = addDays(todayStr, 1);

  const [events, setEvents] = useState<CalendarVisitEvent[]>([]);
  const [storesMap, setStoresMap] = useState<Record<string, StoreRecord>>({});
  const [detailEvent, setDetailEvent] = useState<CalendarVisitEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarVisitEvent | null>(null);
  const [editEvDate, setEditEvDate] = useState("");
  const [editEvTime, setEditEvTime] = useState("");
  const [editEvPurpose, setEditEvPurpose] = useState("");
  const [savingEditEv, setSavingEditEv] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState<"mine" | "team">(isLeader ? "team" : "mine");
  const effectiveScope: "mine" | "team" = scope;
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [toast, showToast] = useToast(2600);
  const [deletingEvent, setDeletingEvent] = useState<CalendarVisitEvent | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Google カレンダー連携状態
  const [gcalEnabled, setGcalEnabled] = useState<boolean>(() =>
    isGoogleCalendarSyncEnabled(profile.uid)
  );
  const [syncedIds, setSyncedIds] = useState<Set<string>>(() =>
    getSyncedCalendarEventIds(profile.uid)
  );
  const [syncingGcal, setSyncingGcal] = useState(false);

  // リマインド状態
  const [reminderDismissed, setReminderDismissed] = useState(false);

  // 手動予定追加モーダル
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStoreName, setNewStoreName] = useState("");
  const [newPurpose, setNewPurpose] = useState("取材・商談");
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState("11:00");
  const [savingNew, setSavingNew] = useState(false);

  const loadEvents = () => {
    setLoading(true);
    Promise.all([fetchVisitCalendarEvents(profile), fetchStores(profile)])
      .then(([list, stores]) => {
        setEvents(list);
        const map: Record<string, StoreRecord> = {};
        stores.forEach((s) => {
          map[s.id] = s;
          if (s.name) map[`name:${s.name}`] = s;
        });
        setStoresMap(map);
      })
      .finally(() => setLoading(false));
  };

  const handleSaveEditEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !editEvDate || !editEvTime) return;
    setSavingEditEv(true);
    try {
      await updateVisitScheduleEvent(editingEvent, {
        date: editEvDate,
        time: editEvTime,
        purpose: editingEvent.source === "schedule" ? editEvPurpose : undefined,
      });
      setEvents((prev) =>
        prev.map((item) =>
          item.id === editingEvent.id
            ? {
                ...item,
                date: editEvDate,
                time: editEvTime,
                purpose: editingEvent.source === "schedule" ? editEvPurpose.trim() || item.purpose : item.purpose,
                title:
                  editingEvent.source === "schedule"
                    ? `${item.storeName}（${editEvPurpose.trim() || item.purpose}）`
                    : item.title,
              }
            : item
        )
      );
      setEditingEvent(null);
      showToast("予定を変更しました");
    } finally {
      setSavingEditEv(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [profile]);

  const scopedEvents = useMemo(() => {
    if (effectiveScope === "team") return events;
    return events.filter(
      (ev) => ev.interviewerUid === profile.uid || ev.ownerUid === profile.uid
    );
  }, [events, effectiveScope, profile.uid]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarVisitEvent[]>();
    scopedEvents.forEach((ev) => {
      const arr = map.get(ev.date) ?? [];
      arr.push(ev);
      map.set(ev.date, arr);
    });
    return map;
  }, [scopedEvents]);

  // 表示中の月の件数（自分／チーム）。0件の理由が分かるように切替ボタンに出す
  const monthPrefix = selectedDate.slice(0, 7);
  const teamMonthCount = useMemo(
    () => events.filter((ev) => ev.date.startsWith(monthPrefix)).length,
    [events, monthPrefix]
  );
  const mineMonthCount = useMemo(
    () =>
      events.filter(
        (ev) =>
          ev.date.startsWith(monthPrefix) &&
          (ev.interviewerUid === profile.uid || ev.ownerUid === profile.uid)
      ).length,
    [events, monthPrefix, profile.uid]
  );

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];
  const tomorrowEvents = eventsByDate.get(tomorrowStr) ?? [];

  const monthGrid = useMemo(() => getMonthGridDates(selectedDate), [selectedDate]);

  const selectedMonthLabel = useMemo(() => {
    const d = parseDate(selectedDate);
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  }, [selectedDate]);

  const handleShiftPeriod = (dir: -1 | 1) => {
    const dt = parseDate(selectedDate);
    dt.setMonth(dt.getMonth() + dir);
    setSelectedDate(fmtDate(dt));
  };

  const handleToggleGcal = () => {
    const next = !gcalEnabled;
    setGcalEnabled(next);
    setGoogleCalendarSyncEnabled(profile.uid, next);
    showToast(
      next ? "Googleカレンダー連携をオンにしました" : "Googleカレンダー連携をオフにしました"
    );
  };

  const handleSyncToGoogleCalendar = async () => {
    if (!gcalEnabled) {
      showToast("先にGoogleカレンダー連携をオンにしてください");
      return;
    }
    const unsynced = scopedEvents.filter((ev) => !syncedIds.has(ev.id));
    if (unsynced.length === 0) {
      showToast("未同期の予定はありません");
      return;
    }
    setSyncingGcal(true);
    try {
      const token = await requestGoogleCalendarAccessToken();
      let count = 0;
      for (const ev of unsynced.slice(0, 10)) {
        await createGoogleCalendarEvent({
          accessToken: token,
          title: ev.title,
          date: ev.date,
          time: ev.time,
          location: ev.address,
          description: `担当：${ev.interviewerName}（ぐるポ 営業ポータルより同期）`,
        });
        markCalendarEventSynced(profile.uid, ev.id);
        count += 1;
      }
      setSyncedIds(getSyncedCalendarEventIds(profile.uid));
      showToast(`${count}件の予定をGoogleカレンダーに同期しました`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "同期に失敗しました");
    } finally {
      setSyncingGcal(false);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStoreName.trim() || !newDate) return;
    setSavingNew(true);
    try {
      const created = await createManualVisitSchedule(profile, {
        storeName: newStoreName,
        purpose: newPurpose,
        date: newDate,
        time: newTime,
      });
      setEvents((prev) =>
        [...prev, created].sort((a, b) =>
          a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)
        )
      );
      setSelectedDate(newDate);
      setNewStoreName("");
      setShowAddModal(false);
      showToast("予定を追加しました");
    } finally {
      setSavingNew(false);
    }
  };

  // 手動予定の削除は firestore.rules（schedules の delete）と同じ条件：リーダー or 登録者のみ。
  const canDeleteSchedule = (ev: CalendarVisitEvent) =>
    ev.source === "schedule" && (isLeader || ev.ownerUid === profile.uid);

  const handleConfirmDeleteSchedule = async () => {
    const ev = deletingEvent;
    if (!ev || ev.source !== "schedule" || !canDeleteSchedule(ev)) return;
    setDeletingBusy(true);
    setDeleteError("");
    try {
      await deleteManualVisitSchedule(ev.id);
      setEvents((prev) => prev.filter((x) => x.id !== ev.id));
      setDeletingEvent(null);
      showToast("予定を削除しました");
    } catch {
      setDeleteError("削除できませんでした。通信状況を確認して、もう一度お試しください。");
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-ink">予定</h1>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={loadEvents}
            aria-label="予定を再読み込み"
            className="flex h-10 w-10 items-center justify-center rounded-control border-2 border-line bg-surface text-ink active:opacity-80"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setNewDate(selectedDate);
              setShowAddModal(true);
            }}
            className="flex min-h-[40px] items-center gap-1 rounded-control bg-main px-3 text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" />
            <span>予定を追加</span>
          </button>
        </div>
      </div>

      <Toast message={toast} />

      {/* 翌日の予定リマインドバナー */}
      {!reminderDismissed && tomorrowEvents.length > 0 && (
        <div
          role="alert"
          className="space-y-2 rounded-card border border-main bg-main-soft p-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-main-text">
              <Bell className="h-4 w-4 text-main-text" />
              <span>明日の予定リマインド（{tomorrowEvents.length}件）</span>
            </p>
            <button
              type="button"
              onClick={() => setReminderDismissed(true)}
              className="text-xs font-semibold text-main-text underline"
            >
              確認済み
            </button>
          </div>
          <ul className="space-y-1">
            {tomorrowEvents.slice(0, 3).map((ev) => (
              <li key={ev.id} className="text-xs font-semibold text-ink">
                ・{ev.time} {ev.storeName}{ev.isFollowUp ? "【再対応】" : ""}（担当：{ev.interviewerName}）
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 自分の予定 / チーム予定 ＆ 週 / 月 切り替え */}
      <div className="space-y-2">
        <div
          role="group"
          aria-label="予定の表示範囲"
          className="grid grid-cols-2 gap-1 rounded-card border border-line bg-surface-2 p-1"
        >
          <button
            type="button"
            onClick={() => setScope("mine")}
            className={`min-h-[38px] rounded-control text-xs font-semibold ${
              effectiveScope === "mine" ? "bg-accent text-white" : "text-sub"
            }`}
          >
            自分の予定（今月{mineMonthCount}）
          </button>
          <button
            type="button"
            onClick={() => setScope("team")}
            className={`flex min-h-[38px] items-center justify-center gap-1 rounded-control text-xs font-semibold ${
              effectiveScope === "team"
                ? "bg-accent text-white"
                : "text-sub"
            }`}
          >
            <span>チーム予定（今月{teamMonthCount}）</span>
          </button>
        </div>

        {/* Googleカレンダー連携オン/オフ */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line bg-surface px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-main-text" />
            <div>
              <p className="text-xs font-semibold text-ink">Googleカレンダー連携</p>
              <p className="text-xs font-medium text-sub">
                {gcalEnabled ? "オン（予定をGoogleカレンダーへ同期可能）" : "オフ"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {gcalEnabled && (
              <button
                type="button"
                disabled={syncingGcal}
                onClick={() => void handleSyncToGoogleCalendar()}
                className="min-h-[32px] rounded-badge bg-accent px-2.5 text-[11px] font-semibold text-white disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none"
              >
                {syncingGcal ? "同期中..." : "今すぐ同期"}
              </button>
            )}
            <button
              type="button"
              role="switch"
              aria-checked={gcalEnabled}
              onClick={handleToggleGcal}
              className={`min-h-[32px] rounded-full px-3 text-[11px] font-semibold ${
                gcalEnabled
                  ? "bg-success text-white"
                  : "border border-line bg-surface-2 text-sub"
              }`}
            >
              {gcalEnabled ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </div>

      {/* カレンダー本体（週表示 / 月表示） */}
      <section className={`${Q_CARD} space-y-3 p-3.5`}>
        <QDecor tone="appo" icon={CalendarIcon} />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="前の期間"
              onClick={() => handleShiftPeriod(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-badge bg-surface-2"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-1.5 text-sm font-semibold text-ink">
              {selectedMonthLabel}
            </span>
            <button
              type="button"
              aria-label="次の期間"
              onClick={() => handleShiftPeriod(1)}
              className="flex h-8 w-8 items-center justify-center rounded-badge bg-surface-2"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedDate !== todayStr && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="rounded-badge border border-main bg-main-soft px-2 py-1 text-[11px] font-semibold text-main-text"
              >
                今日
              </button>
            )}
            <span className="rounded-badge border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-ink">
              月表示
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-sub">
          {WEEKDAY_LABELS.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {monthGrid.map((cell) => {
            const dt = parseDate(cell.date);
            const count = eventsByDate.get(cell.date)?.length ?? 0;
            const isSelected = cell.date === selectedDate;
            const isToday = cell.date === todayStr;
            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => setSelectedDate(cell.date)}
                className={`flex min-h-[42px] flex-col items-center justify-center rounded-badge border text-[11px] font-semibold ${
                  isSelected
                    ? "border-main bg-main text-on-main"
                    : isToday
                    ? "border-main bg-main-soft text-main-text"
                    : cell.inMonth
                    ? "border-line bg-surface text-ink"
                    : "border-transparent bg-transparent text-sub"
                }`}
              >
                <span>{dt.getDate()}</span>
                {count > 0 ? (
                  <span
                    aria-label={`予定${count}件`}
                    className={`mt-0.5 min-w-[18px] rounded-full px-1 text-[11px] leading-[14px] font-semibold ${
                      isSelected ? "bg-surface text-main-text" : "bg-appo text-white"
                    }`}
                  >
                    {count}
                  </span>
                ) : (
                  <span className="mt-0.5 h-[14px]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
        {effectiveScope === "mine" && mineMonthCount === 0 && teamMonthCount > 0 && (
          <button
            type="button"
            onClick={() => setScope("team")}
            className="w-full rounded-badge border border-dashed border-line py-2 text-[11px] font-semibold text-appo-text"
          >
            この月の自分の予定はありません。チーム予定（{teamMonthCount}件）を見る
          </button>
        )}
      </section>

      {/* 選択日の予定一覧 */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">
            {parseDate(selectedDate).getMonth() + 1}月{parseDate(selectedDate).getDate()}
            日の予定（{selectedDayEvents.length}件）
          </h2>
          <span className="text-xs font-medium text-sub">
            店舗画面のアポは自動連動
          </span>
        </div>

        {selectedDayEvents.length === 0 ? (
          <div className="rounded-card border border-line bg-surface p-4 text-center text-xs font-medium text-sub">
            この日の予定はありません。
          </div>
        ) : (
          selectedDayEvents.map((ev) => {
            const isSynced = syncedIds.has(ev.id);
            const gcalUrl = buildGoogleCalendarTemplateUrl({
              title: ev.title,
              date: ev.date,
              time: ev.time,
              location: ev.address,
              description: `担当：${ev.interviewerName}`,
            });
            return (
              <article
                key={ev.id}
                className="space-y-2 rounded-card bg-surface p-3.5 shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-badge bg-accent px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
                      {ev.time}
                    </span>
                    <span
                      className={`rounded-badge px-2 py-0.5 text-[11px] font-semibold ${
                        ev.source === "store_appt"
                          ? "bg-appo-soft text-appo-text"
                          : "bg-kick-soft text-kick-text"
                      }`}
                    >
                      {ev.source === "store_appt" ? "店舗アポ連動" : ev.purpose}
                    </span>
                    {ev.isFollowUp && (
                      <span className="rounded-badge bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning-text">
                        再対応
                      </span>
                    )}
                    {isSynced && (
                      <span className="rounded-badge bg-success-soft px-1.5 py-0.5 text-[11px] font-semibold text-success-text">
                        同期済み
                      </span>
                    )}
                  </div>
                  {canDeleteSchedule(ev) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeletingEvent(ev);
                      }}
                      aria-label="予定を削除"
                      className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-error/40 bg-error-soft text-error-text"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <GenreTile
                    genre={((ev.storeId && storesMap[ev.storeId]) || storesMap[`name:${ev.storeName}`])?.genre}
                    name={ev.storeName}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-ink">{ev.storeName}</h3>
                    <p className="text-xs font-medium text-sub">
                      取材担当：{ev.interviewerName}
                    </p>
                  </div>
                </div>
                {ev.address && (
                  <p className="flex items-center gap-1 text-xs text-sub">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-main-text" />
                    <span>{ev.address}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDetailEvent(ev)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-badge border border-line-strong bg-accent px-2.5 text-[11px] font-semibold text-white active:opacity-80"
                  >
                    <Store className="h-3 w-3" />
                    <span>店舗詳細を見る</span>
                  </button>

                  {(ev.ownerUid === profile.uid || ev.interviewerUid === profile.uid || isLeader) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEvent(ev);
                        setEditEvDate(ev.date);
                        setEditEvTime(ev.time);
                        setEditEvPurpose(ev.purpose);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-badge border border-line bg-surface px-2.5 text-[11px] font-semibold text-ink active:opacity-80"
                    >
                      <Pencil className="h-3 w-3 text-main-text" />
                      <span>日時変更</span>
                    </button>
                  )}

                  {gcalEnabled && (
                    <a
                      href={gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-badge border border-line bg-surface px-2.5 text-[11px] font-semibold text-ink"
                    >
                      <ExternalLink className="h-3 w-3 text-main-text" />
                      <span>Googleカレンダーで開く</span>
                    </a>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* 予定削除確認モーダル */}
      {deletingEvent && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="gurupo-toast-pop w-full max-w-sm space-y-4 rounded-sheet border border-line bg-surface p-5 shadow-raised">
            <h2 className="text-base font-semibold text-ink">予定を削除しますか？</h2>
            <p className="text-xs font-medium leading-relaxed text-sub">
              「<span className="font-semibold text-ink">{deletingEvent.storeName}</span>」（
              {deletingEvent.date} {deletingEvent.time}）の予定を削除します。この操作は取り消せません。
            </p>
            {deleteError && (
              <p role="alert" className="rounded-control border border-error/40 bg-error-soft px-3 py-2 text-xs font-semibold text-error-text">
                <span aria-hidden="true" className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-error text-[11px] font-semibold text-white">×</span>
                {deleteError}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => {
                  setDeletingEvent(null);
                  setDeleteError("");
                }}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold text-ink disabled:opacity-60"
              >
                キャンセル
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => void handleConfirmDeleteSchedule()}
                className="min-h-[44px] rounded-control bg-error text-xs font-semibold text-white disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                {deletingBusy ? "削除中..." : "削除する"}
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* 手動予定追加モーダル */}
      {showAddModal && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleCreateSchedule}
            className="gurupo-toast-pop w-full max-w-md space-y-3 rounded-sheet border border-line bg-surface p-5 shadow-raised"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">予定を追加</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={newStoreName}
              onChange={(e) => setNewStoreName(e.target.value)}
              placeholder="店舗名・タイトル（必須）"
              className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm font-semibold"
            />
            <input
              type="text"
              value={newPurpose}
              onChange={(e) => setNewPurpose(e.target.value)}
              placeholder="内容（例：取材、打ち合わせ）"
              className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-2 text-sm font-semibold"
              />
              <input
                type="time"
                required
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-2 text-sm font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={savingNew}
              className="min-h-[46px] w-full rounded-card bg-main text-sm font-bold text-white disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              {savingNew ? "保存中..." : "予定を保存"}
            </button>
          </form>
        </div>
        </ModalPortal>
      )}

      {/* 予定日時変更モーダル */}
      {editingEvent && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleSaveEditEvent}
            className="gurupo-toast-pop w-full max-w-md space-y-3 rounded-sheet border border-line bg-surface p-5 shadow-raised"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{editingEvent.storeName} の予定変更</h2>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {editingEvent.source === "schedule" && (
              <input
                type="text"
                value={editEvPurpose}
                onChange={(e) => setEditEvPurpose(e.target.value)}
                placeholder="内容（例：取材、打ち合わせ）"
                className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm font-semibold"
              />
            )}
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={editEvDate}
                onChange={(e) => setEditEvDate(e.target.value)}
                className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-2 text-sm font-semibold"
              />
              <input
                type="time"
                required
                value={editEvTime}
                onChange={(e) => setEditEvTime(e.target.value)}
                className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-2 text-sm font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={savingEditEv}
              className="min-h-[46px] w-full rounded-card bg-main text-sm font-bold text-white disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              {savingEditEv ? "保存中..." : "変更を保存"}
            </button>
          </form>
        </div>
        </ModalPortal>
      )}

      {/* 店舗詳細モーダル（ステータス・営業情報パネル・写真・口コミ） */}
      {detailEvent && (
        <ScheduleStoreDetailModal
          storeName={detailEvent.storeName}
          address={detailEvent.address}
          storeRecord={
            (detailEvent.storeId && storesMap[detailEvent.storeId]) ||
            storesMap[`name:${detailEvent.storeName}`] ||
            null
          }
          salesRepName={profile.name}
          salesRepUid={profile.uid}
          onClose={() => setDetailEvent(null)}
          onLearnMore={onOpenTraining}
        />
      )}
    </div>
  );
}

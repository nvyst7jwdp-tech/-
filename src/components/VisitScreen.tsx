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
  BarChart3,
} from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { CountUpNumber } from "./CountUpNumber";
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
import { Toast, useToast, useUndoToast } from "./Toast";
import { deleteQueue } from "../lib/pendingDelete";
import { showAppToast } from "../services/interviewSessionStore";
import { isOffline, notifyOffline } from "../lib/network";
import { useNowTick } from "../lib/useNowTick";
import { staggerDelay } from "./StoreCardParts";
import { mergeSameSlotEvents } from "../lib/scheduleMerge";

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

/** カレンダーの点の色分け：取材・アポは青、商談・そのほかは紫 */
type MergedEvent = CalendarVisitEvent & { duplicates: CalendarVisitEvent[] };

function isInterviewEvent(ev: CalendarVisitEvent): boolean {
  return ev.source === "store_appt" || (/取材|アポ|再対応|訪問/.test(ev.purpose) && !/商談/.test(ev.purpose));
}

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
  // 自分／チームは、選んだほうを端末に覚える（はじめは自分。勝手にチームへ切り替えない）
  const scopeKey = `gurupo_schedule_scope_v1:${profile.uid}`;
  const [scope, setScopeState] = useState<"mine" | "team">(() => {
    try {
      return window.localStorage.getItem(scopeKey) === "team" ? "team" : "mine";
    } catch {
      return "mine";
    }
  });
  const setScope = (next: "mine" | "team") => {
    setScopeState(next);
    try {
      window.localStorage.setItem(scopeKey, next);
    } catch {
      /* 覚えられなくても切り替えはする */
    }
  };
  const effectiveScope: "mine" | "team" = scope;
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  // 月を変えた向き（カレンダーを横にすべらせる）
  const [monthDir, setMonthDir] = useState<"next" | "prev" | null>(null);
  const [toast, showToast] = useToast(2600);
  const [deletingEvent, setDeletingEvent] = useState<CalendarVisitEvent | null>(null);
  const [deleteError, setDeleteError] = useState("");
  // 削除の取り消し：画面からはすぐ消し、6秒たってから本当に削除する。タブを離れるときはすぐ削除する
  const undoToast = useUndoToast();
  // 削除を待っている予定を戻す（タブを切り替えて開き直しても戻せるよう、画面が開くたびに登録する）
  useEffect(() => {
    const off = deleteQueue.registerRestorer("schedule", (payload) => {
      const ev = payload as CalendarVisitEvent;
      setEvents((prev) => (prev.some((x) => x.id === ev.id) ? prev : [...prev, ev]));
    });
    // 削除を待っている間にタブを切り替えて戻ってきたら、「元に戻す」をもう一度出す
    if (deleteQueue.groupSize("schedule") > 0) {
      deleteQueue.extendGroup("schedule");
      showScheduleUndo();
    }
    return off;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function showScheduleUndo() {
    const n = deleteQueue.groupSize("schedule");
    undoToast.show(n > 1 ? `予定を${n}件削除しました` : "削除しました", () => {
      deleteQueue.undoGroup("schedule");
    });
  }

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
        setEvents(list.filter((e) => !deleteQueue.has(`schedule:${e.id}`)));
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

  // 同じ店・同じ日・同じ時刻の予定は1つにまとめて出す（データは変えない）
  const mergedEvents = useMemo(() => mergeSameSlotEvents(events), [events]);
  const scopedEvents = useMemo(() => {
    if (effectiveScope === "team") return mergedEvents;
    return mergedEvents.filter(
      (ev) =>
        ev.interviewerUid === profile.uid ||
        ev.ownerUid === profile.uid ||
        ev.duplicates.some((d) => d.interviewerUid === profile.uid || d.ownerUid === profile.uid)
    );
  }, [mergedEvents, effectiveScope, profile.uid]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, MergedEvent[]>();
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
    () => mergedEvents.filter((ev) => ev.date.startsWith(monthPrefix)).length,
    [mergedEvents, monthPrefix]
  );
  const mineMonthCount = useMemo(
    () =>
      mergedEvents.filter(
        (ev) =>
          ev.date.startsWith(monthPrefix) &&
          (ev.interviewerUid === profile.uid ||
            ev.ownerUid === profile.uid ||
            ev.duplicates.some((d) => d.interviewerUid === profile.uid || d.ownerUid === profile.uid))
      ).length,
    [mergedEvents, monthPrefix, profile.uid]
  );

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];
  const tomorrowEvents = eventsByDate.get(tomorrowStr) ?? [];

  // 月のマス（最後の週がまるごと翌月なら出さない）
  const monthGrid = useMemo(() => {
    const all = getMonthGridDates(selectedDate);
    const rows = [0, 1, 2, 3, 4, 5].map((r) => all.slice(r * 7, r * 7 + 7)).filter((row) => row.some((c) => c.inMonth));
    return rows.flat();
  }, [selectedDate]);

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

  const handleConfirmDeleteSchedule = () => {
    const ev = deletingEvent;
    if (!ev || ev.source !== "schedule" || !canDeleteSchedule(ev)) return;
    if (isOffline()) {
      notifyOffline();
      return;
    }
    setDeleteError("");
    // 画面からはすぐ消す。本当の削除は6秒後（その間は「元に戻す」で戻せる）
    setEvents((prev) => prev.filter((x) => x.id !== ev.id));
    setDeletingEvent(null);
    deleteQueue.schedule({
      key: `schedule:${ev.id}`,
      group: "schedule",
      payload: ev,
      run: () => deleteManualVisitSchedule(ev.id),
      onError: () => {
        undoToast.hide();
        showAppToast("削除できませんでした。通信状況を確認して、もう一度お試しください。");
      },
    });
    showScheduleUndo();
  };

  // 次の予定（今日を選んでいるときだけ。いまより後でいちばん早いもの）
  const nowMs = useNowTick(60000);
  const nextEventId = useMemo(() => {
    if (selectedDate !== todayStr) return null;
    const d = new Date(nowMs);
    const nowMin = d.getHours() * 60 + d.getMinutes();
    const sorted = [...selectedDayEvents].sort((x, y) => x.time.localeCompare(y.time));
    const hit = sorted.find((ev) => {
      const [h, m] = ev.time.split(":").map(Number);
      return (h || 0) * 60 + (m || 0) >= nowMin;
    });
    return hit?.id ?? null;
  }, [selectedDate, todayStr, selectedDayEvents, nowMs]);
  const untilLabel = (time: string) => {
    const d = new Date(nowMs);
    const [h, m] = time.split(":").map(Number);
    const diff = (h || 0) * 60 + (m || 0) - (d.getHours() * 60 + d.getMinutes());
    if (diff <= 0) return "まもなく";
    const hh = Math.floor(diff / 60);
    const mm = diff % 60;
    return hh > 0 ? `あと${hh}時間${mm > 0 ? `${mm}分` : ""}` : `あと${mm}分`;
  };
  const sortedDayEvents = useMemo(
    () => [...selectedDayEvents].sort((x, y) => x.time.localeCompare(y.time)),
    [selectedDayEvents]
  );
  const selDt = parseDate(selectedDate);

  // 今月のまとめ（表示中の月・いまの表示範囲）
  const monthStats = useMemo(() => {
    const list = scopedEvents.filter((ev) => ev.date.startsWith(monthPrefix));
    const interview = list.filter(isInterviewEvent).length;
    const weeks: { label: string; count: number }[] = [];
    for (let r = 0; r < 6; r++) {
      const row = monthGrid.slice(r * 7, r * 7 + 7).filter((c) => c.inMonth);
      if (row.length === 0) continue;
      const first = parseDate(row[0].date).getDate();
      const last = parseDate(row[row.length - 1].date).getDate();
      const count = row.reduce((n, c) => n + (eventsByDate.get(c.date)?.length ?? 0), 0);
      weeks.push({ label: `${first}〜${last}日`, count });
    }
    const maxWeek = Math.max(0, ...weeks.map((w) => w.count));
    const personMap = new Map<string, number>();
    list.forEach((ev) => {
      const k = ev.interviewerName || "未設定";
      personMap.set(k, (personMap.get(k) ?? 0) + 1);
    });
    const people = [...personMap.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((x, y) => y.count - x.count)
      .slice(0, 5);
    let busiest: { date: string; count: number } | null = null;
    for (const c of monthGrid) {
      if (!c.inMonth) continue;
      const n = eventsByDate.get(c.date)?.length ?? 0;
      if (n > 0 && (!busiest || n > busiest.count)) busiest = { date: c.date, count: n };
    }
    return { total: list.length, interview, other: list.length - interview, weeks, maxWeek, people, busiest };
  }, [scopedEvents, monthPrefix, monthGrid, eventsByDate]);

  // このあとの予定（選んだ日より先を近い順に6件）
  const upcomingEvents = useMemo(
    () =>
      scopedEvents
        .filter((ev) => ev.date > selectedDate)
        .sort((x, y) => (x.date === y.date ? x.time.localeCompare(y.time) : x.date.localeCompare(y.date)))
        .slice(0, 6),
    [scopedEvents, selectedDate]
  );
  const selWeekday = ["日", "月", "火", "水", "木", "金", "土"][selDt.getDay()];

  const lineBtn =
    "inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

  return (
    <div className="space-y-4">
      {/* 上の段：自分／チームの切り替え・Googleカレンダー・再読み込み・予定を追加 */}
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="予定の表示範囲" className="flex rounded-full bg-surface-2 p-1">
          {(
            [
              { key: "mine", label: `自分 ${mineMonthCount}` },
              { key: "team", label: `チーム ${teamMonthCount}` },
            ] as const
          ).map((o) => {
            const on = effectiveScope === o.key;
            return (
              <button
                key={o.key}
                type="button"
                aria-pressed={on}
                onClick={() => setScope(o.key)}
                className={`min-h-[40px] rounded-full px-4 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                  on ? "bg-linear-to-r from-main to-main-glow font-bold text-white shadow-card" : "font-medium text-sub"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>

        <div className="order-last flex min-h-[44px] w-full items-center gap-2 rounded-control border border-line bg-surface px-3 sm:order-none sm:w-auto">
          <CalendarIcon className="h-4 w-4 text-sub" />
          <span className="flex-1 text-xs text-sub sm:flex-none">Googleカレンダー連携</span>
          <button
            type="button"
            role="switch"
            aria-checked={gcalEnabled}
            aria-label="Googleカレンダー連携"
            onClick={handleToggleGcal}
            className={`relative h-6 w-10 shrink-0 rounded-full transition-none ${gcalEnabled ? "bg-success" : "bg-surface-2"}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-card ${gcalEnabled ? "left-[18px]" : "left-0.5"}`} />
          </button>
          {gcalEnabled && (
            <button
              type="button"
              disabled={syncingGcal}
              onClick={() => void handleSyncToGoogleCalendar()}
              className="min-h-[32px] rounded-full bg-success-soft px-2.5 text-[11px] font-semibold text-success-text disabled:text-sub"
            >
              {syncingGcal ? "同期中..." : "今すぐ同期"}
            </button>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={loadEvents}
            aria-label="予定を再読み込み"
            className="flex h-11 w-11 items-center justify-center rounded-control border border-line bg-surface text-sub transition-none active:bg-surface-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setNewDate(selectedDate);
              setShowAddModal(true);
            }}
            className="flex min-h-[44px] items-center gap-1 rounded-control border border-line bg-surface px-3.5 text-xs font-bold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" />
            <span>予定を追加</span>
          </button>
        </div>
      </div>

      <Toast message={toast} />
      {undoToast.toast}

      {/* 翌日の予定リマインド */}
      {!reminderDismissed && tomorrowEvents.length > 0 && (
        <div role="alert" className="gurupo-drop-reveal space-y-1.5 rounded-card bg-linear-to-r from-main-soft to-surface p-3.5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-main-text">
              <Bell className="h-4 w-4" />
              <span>あしたの予定（{tomorrowEvents.length}件）</span>
            </p>
            <button
              type="button"
              onClick={() => setReminderDismissed(true)}
              className="min-h-[36px] rounded-full bg-surface px-3 text-[11px] font-medium text-main-text"
            >
              確認した
            </button>
          </div>
          <ul className="space-y-0.5">
            {tomorrowEvents.slice(0, 3).map((ev) => (
              <li key={ev.id} className="text-xs text-ink">
                <span className="font-semibold tabular-nums">{ev.time}</span> {ev.storeName}
                {ev.isFollowUp ? "（再対応）" : ""}　<span className="text-sub">担当：{ev.interviewerName}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-start">
        {/* 左の列（スマホ・iPad縦は中身を順番どおりに上下へ並べる） */}
        <div className="contents lg:flex lg:flex-col lg:gap-5">
        {/* 濃淡のカレンダー（予定が多い日ほど濃いオレンジ。点の色で取材・アポ／商談・そのほか） */}
        <section className={`${Q_CARD} order-1 p-3.5 md:p-4 lg:order-none`}>
          <QDecor tone="appo" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="前の月"
              onClick={() => {
                setMonthDir("prev");
                handleShiftPeriod(-1);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-sub transition-none active:bg-line"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[7.5em] text-center text-base font-bold text-ink">{selectedMonthLabel}</span>
            <button
              type="button"
              aria-label="次の月"
              onClick={() => {
                setMonthDir("next");
                handleShiftPeriod(1);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-sub transition-none active:bg-line"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            {selectedDate !== todayStr && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="ml-1 min-h-[36px] rounded-full border border-line bg-surface px-3 text-[11px] font-medium text-main-text"
              >
                今日
              </button>
            )}
            <span className="ml-auto hidden text-[11px] text-sub sm:inline">色が濃い日ほど予定が多い</span>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] text-sub md:gap-1.5">
            {WEEKDAY_LABELS.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>

          <div
            key={monthPrefix}
            className={`mt-1 grid grid-cols-7 gap-1 md:gap-1.5 ${monthDir === "next" ? "gurupo-slide-next" : monthDir === "prev" ? "gurupo-slide-prev" : ""}`}
          >
            {monthGrid.map((cell) => {
              const dt = parseDate(cell.date);
              const dayEvents = eventsByDate.get(cell.date) ?? [];
              const count = dayEvents.length;
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === todayStr;
              const heat =
                count === 0
                  ? cell.inMonth
                    ? "bg-surface"
                    : "bg-transparent"
                  : count === 1
                    ? "bg-main-soft/60"
                    : count === 2
                      ? "bg-main-soft"
                      : count === 3
                        ? "bg-main-glow/30"
                        : "bg-main-glow/45";
              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  aria-label={`${dt.getMonth() + 1}月${dt.getDate()}日${count > 0 ? `・予定${count}件` : ""}${isToday ? "・今日" : ""}`}
                  aria-pressed={isSelected}
                  className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-control text-xs transition-none [-webkit-tap-highlight-color:transparent] md:min-h-[60px] md:text-sm ${
                    isSelected
                      ? "bg-linear-to-br from-main to-main-glow font-bold text-white shadow-raised"
                      : `${heat} ${cell.inMonth ? "text-ink" : "text-sub/50"} ${isToday ? "font-bold text-main-text" : ""}`
                  }`}
                >
                  <span>{dt.getDate()}</span>
                  <span className="flex h-1.5 gap-0.5" aria-hidden="true">
                    {dayEvents.slice(0, 4).map((ev) => (
                      <i
                        key={ev.id}
                        className={`block h-1.5 w-1.5 rounded-full ${
                          isSelected ? "bg-surface" : isInterviewEvent(ev) ? "bg-appo" : "bg-accent"
                        }`}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-sub">
            <span className="flex items-center gap-1">
              <i className="block h-2 w-2 rounded-full bg-appo" />
              取材・アポ
            </span>
            <span className="flex items-center gap-1">
              <i className="block h-2 w-2 rounded-full bg-accent" />
              商談・そのほか
            </span>
            <span className="ml-auto">店舗画面のアポは自動で入ります</span>
          </div>

          {effectiveScope === "mine" && mineMonthCount === 0 && teamMonthCount > 0 && (
            <button
              type="button"
              onClick={() => setScope("team")}
              className="mt-3 min-h-[44px] w-full rounded-control border border-dashed border-line text-[11px] font-medium text-appo-text"
            >
              この月の自分の予定はありません。チームの予定（{teamMonthCount}件）を見る
            </button>
          )}
        </section>

        {/* 今月のまとめ（件数・週ごと・担当ごと） */}
        <section className={`${Q_CARD} order-4 p-4 lg:order-none`}>
          <QDecor tone="main" icon={BarChart3} />
          <p className={qPill("main")}>{parseDate(selectedDate).getMonth() + 1}月のまとめ</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(
              [
                { label: "予定", value: monthStats.total, cls: "text-ink" },
                { label: "取材・アポ", value: monthStats.interview, cls: "text-appo-text" },
                { label: "商談など", value: monthStats.other, cls: "text-accent-text" },
              ] as const
            ).map((t) => (
              <div key={t.label} className="rounded-control bg-surface/80 px-3 py-2.5">
                <p className="text-[11px] text-sub">{t.label}</p>
                <p className={`text-2xl font-bold tabular-nums ${t.cls}`}>
                  <CountUpNumber value={t.value} trigger={`${monthPrefix}-${effectiveScope}`} />
                  <span className="ml-0.5 text-xs font-normal text-sub">件</span>
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-ink">週ごとの件数</p>
              <ul className="mt-2 space-y-1.5">
                {monthStats.weeks.map((w, i) => (
                  <li key={w.label} className="flex items-center gap-2 text-[11px]">
                    <span className="w-[5.5em] shrink-0 text-sub">{w.label}</span>
                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <span
                        className="gurupo-bar-grow block h-full rounded-full bg-linear-to-r from-main to-main-glow"
                        style={{ width: `${monthStats.maxWeek ? (w.count / monthStats.maxWeek) * 100 : 0}%`, animationDelay: `${i * 50}ms` }}
                      />
                    </span>
                    <span className="w-6 shrink-0 text-right font-semibold tabular-nums text-ink">{w.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-ink">{effectiveScope === "team" ? "取材担当ごと" : "いちばん多い日"}</p>
              {effectiveScope === "team" ? (
                monthStats.people.length === 0 ? (
                  <p className="mt-2 text-[11px] text-sub">この月の予定はまだありません。</p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {monthStats.people.map((pp, i) => (
                      <li key={pp.name} className="flex items-center gap-2 text-[11px]">
                        <span className="w-[5.5em] shrink-0 truncate text-sub">{pp.name}</span>
                        <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                          <span
                            className="gurupo-bar-grow block h-full rounded-full bg-linear-to-r from-appo to-accent"
                            style={{ width: `${(pp.count / monthStats.people[0].count) * 100}%`, animationDelay: `${i * 50}ms` }}
                          />
                        </span>
                        <span className="w-6 shrink-0 text-right font-semibold tabular-nums text-ink">{pp.count}</span>
                      </li>
                    ))}
                  </ul>
                )
              ) : monthStats.busiest ? (
                <button
                  type="button"
                  onClick={() => setSelectedDate(monthStats.busiest!.date)}
                  className="mt-2 flex min-h-[44px] w-full items-center gap-3 rounded-control bg-surface/80 px-3 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                >
                  <span className="text-lg font-bold text-main-text">
                    {parseDate(monthStats.busiest.date).getDate()}日
                  </span>
                  <span className="text-xs text-sub">{monthStats.busiest.count}件の予定</span>
                  <ChevronRight className="ml-auto h-4 w-4 text-sub" />
                </button>
              ) : (
                <p className="mt-2 text-[11px] text-sub">この月の予定はまだありません。</p>
              )}
            </div>
          </div>
        </section>
        </div>

        {/* 右の列 */}
        <div className="contents lg:flex lg:flex-col lg:gap-5">
        {/* 選んだ日の流れ（時間の線でつなぐ。次の予定は薄いグラデーション） */}
        <section className="order-2 min-w-0 lg:order-none">
          <div className="mb-3 flex items-baseline gap-2">
            <h2 className="text-xl font-bold text-ink">
              {selDt.getMonth() + 1}月{selDt.getDate()}日（{selWeekday}）
            </h2>
            <span className="text-xs text-sub">{sortedDayEvents.length}件</span>
            {selectedDate === todayStr && (
              <span className="rounded-full bg-main-soft px-2 py-0.5 text-[10px] font-semibold text-main-text">今日</span>
            )}
          </div>

          {sortedDayEvents.length === 0 ? (
            <div key={selectedDate} className="gurupo-card-stagger rounded-card bg-surface p-6 text-center shadow-card">
              <p className="text-xs text-sub">この日の予定はありません。</p>
              <button
                type="button"
                onClick={() => {
                  setNewDate(selectedDate);
                  setShowAddModal(true);
                }}
                className={`${lineBtn} mt-3 text-main-text`}
              >
                <Plus className="h-4 w-4" />
                この日に予定を追加
              </button>
            </div>
          ) : (
            <ol key={selectedDate} className="relative pl-[58px]">
              <span
                aria-hidden="true"
                className="gurupo-drop-reveal absolute top-3 bottom-3 left-[44px] w-0.5 rounded-full bg-linear-to-b from-main via-main-glow to-surface-2"
              />
              {sortedDayEvents.map((ev, idx) => {
                const isSynced = syncedIds.has(ev.id);
                const isNext = ev.id === nextEventId;
                const interview = isInterviewEvent(ev);
                const gcalUrl = buildGoogleCalendarTemplateUrl({
                  title: ev.title,
                  date: ev.date,
                  time: ev.time,
                  location: ev.address,
                  description: `担当：${ev.interviewerName}`,
                });
                return (
                  <li key={ev.id} className="relative mb-3 last:mb-0">
                    <span
                      className={`absolute top-4 -left-[62px] w-[38px] text-right text-[11px] font-bold tabular-nums ${
                        isNext ? "text-main-text" : "text-sub"
                      }`}
                    >
                      {ev.time}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute top-[17px] -left-[19px] h-3 w-3 rounded-full border-2 border-main ${
                        isNext ? "bg-main outline-4 outline-main-soft" : "bg-surface"
                      }`}
                    />
                    <article
                      style={staggerDelay(idx, 60)}
                      className={`gurupo-card-stagger space-y-2.5 rounded-card p-3.5 shadow-card ${
                        isNext ? "bg-linear-to-br from-main-soft to-surface" : "bg-surface"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                              interview ? "bg-appo-soft text-appo-text" : "bg-accent-soft text-accent-text"
                            }`}
                          >
                            {ev.source === "store_appt" ? "店舗アポ連動" : ev.purpose}
                          </span>
                          {isNext && (
                            <span className="rounded-full bg-main px-2 py-0.5 text-[11px] font-semibold text-white">
                              次の予定・{untilLabel(ev.time)}
                            </span>
                          )}
                          {ev.isFollowUp && (
                            <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11px] font-medium text-warning-text">再対応</span>
                          )}
                          {ev.duplicates.length > 0 && (
                            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-sub">
                              同じ予定{ev.duplicates.length + 1}件をまとめて表示
                            </span>
                          )}
                          {isSynced && (
                            <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success-text">同期済み</span>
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
                            className="-mt-1 -mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-error-text transition-none active:bg-error-soft"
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
                          <h3 className="line-clamp-2 break-words text-sm font-semibold text-ink">{ev.storeName}</h3>
                          <p className="text-xs text-sub">取材担当：{ev.interviewerName}</p>
                        </div>
                      </div>
                      {ev.address && (
                        <p className="flex items-center gap-1 text-xs text-sub">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-sub" />
                          <span className="truncate">{ev.address}</span>
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setDetailEvent(ev)} className={lineBtn}>
                          <Store className="h-3.5 w-3.5 text-sub" />
                          <span>お店を見る</span>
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
                            className={lineBtn}
                          >
                            <Pencil className="h-3.5 w-3.5 text-sub" />
                            <span>日時を変える</span>
                          </button>
                        )}
                        {gcalEnabled && (
                          <a href={gcalUrl} target="_blank" rel="noopener noreferrer" className={lineBtn}>
                            <ExternalLink className="h-3.5 w-3.5 text-sub" />
                            <span>Googleカレンダー</span>
                          </a>
                        )}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* このあとの予定（選んだ日より先。押すとその日へ） */}
        <section className="order-3 min-w-0 lg:order-none">
          <div className="mb-2 flex items-baseline gap-2">
            <h2 className="text-sm font-bold text-ink">このあとの予定</h2>
            <span className="text-[11px] text-sub">{upcomingEvents.length > 0 ? `近い順に${upcomingEvents.length}件` : ""}</span>
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="rounded-card bg-surface p-4 text-center text-xs text-sub shadow-card">この先の予定はまだありません。</div>
          ) : (
            <ul key={`${selectedDate}-${effectiveScope}`} className="overflow-hidden rounded-card bg-surface shadow-card">
              {upcomingEvents.map((ev, i) => {
                const d = parseDate(ev.date);
                const showDate = i === 0 || upcomingEvents[i - 1].date !== ev.date;
                return (
                  <li key={ev.id} style={staggerDelay(i, 80)} className={`gurupo-card-stagger ${i > 0 ? "border-t border-line" : ""}`}>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(ev.date)}
                      className="flex min-h-[52px] w-full items-center gap-3 px-3.5 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      <span className={`w-[3.6em] shrink-0 text-center text-[11px] leading-tight ${showDate ? "text-ink" : "text-transparent"}`}>
                        <span className="block text-base font-bold">{d.getDate()}</span>
                        {["日", "月", "火", "水", "木", "金", "土"][d.getDay()]}曜
                      </span>
                      <span className={`h-2 w-2 shrink-0 rounded-full ${isInterviewEvent(ev) ? "bg-appo" : "bg-accent"}`} aria-hidden="true" />
                      <span className="w-[3em] shrink-0 text-xs font-semibold tabular-nums text-sub">{ev.time}</span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 break-words text-sm text-ink">{ev.storeName}</span>
                        <span className="block truncate text-[11px] text-sub">
                          {ev.source === "store_appt" ? "店舗アポ連動" : ev.purpose}・{ev.interviewerName}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        </div>
      </div>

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
              {deletingEvent.date} {deletingEvent.time}）の予定を削除します。削除したあと6秒の間は「元に戻す」で戻せます。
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
                onClick={handleConfirmDeleteSchedule}
                className="min-h-[44px] rounded-control bg-error text-xs font-semibold text-white disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                削除する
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

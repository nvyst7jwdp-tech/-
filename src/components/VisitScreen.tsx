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
  Clock,
} from "lucide-react";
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
import { mergeSameSlotEvents, timeLabel } from "../lib/scheduleMerge";
import { cellLines, phoneChips, PURPOSE_WORDS, ymdJa } from "../lib/yoteiView";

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

  const tap = "transition-none [-webkit-tap-highlight-color:transparent]";
  const openAdd = () => {
    setNewDate(selectedDate);
    setShowAddModal(true);
  };
  const WD = ["日", "月", "火", "水", "木", "金", "土"];
  const kindText = (ev: CalendarVisitEvent) => (ev.source === "store_appt" ? "店舗アポ連動" : ev.purpose);
  const canEdit = (ev: CalendarVisitEvent) =>
    ev.ownerUid === profile.uid || ev.interviewerUid === profile.uid || isLeader;
  const quietBtn = `inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] px-2.5 text-xs text-sub ${tap} active:bg-surface-2`;

  return (
    <div className="shz-theme -mx-3 -mb-4 -mt-2 min-h-[calc(100%+24px)] px-4 pb-8 pt-4 trw:px-7 trw:pt-6">
      <Toast message={toast} />
      {undoToast.toast}

      <div className="yt-grid">
        {/* 上の段：自分／チームの切り替え・Googleカレンダー・再読み込み・予定を追加 */}
        <div className="yt-a-head space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="予定の表示範囲" className="flex gap-2">
              {(
                [
                  { key: "mine", label: "自分", count: mineMonthCount },
                  { key: "team", label: "チーム", count: teamMonthCount },
                ] as const
              ).map((o) => {
                const on = effectiveScope === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setScope(o.key)}
                    className={`min-h-[44px] rounded-full px-5 text-sm ${tap} ${
                      on ? "shz-name bg-ink text-white" : "bg-surface-2 text-sub"
                    }`}
                  >
                    {o.label}
                    <span className="shz-num-s ml-1.5 text-xs opacity-80">{o.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="order-last flex min-h-[44px] w-full items-center gap-2 rounded-full bg-surface pl-4 pr-3 trw:order-none trw:w-auto">
              <CalendarIcon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span className="flex-1 text-sm trw:flex-none">Googleカレンダー連携</span>
              {gcalEnabled && (
                <button
                  type="button"
                  disabled={syncingGcal}
                  onClick={() => void handleSyncToGoogleCalendar()}
                  className={`min-h-[36px] rounded-full bg-shz-bg px-3 text-xs text-ink disabled:text-sub ${tap}`}
                >
                  {syncingGcal ? "同期中..." : "今すぐ同期"}
                </button>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={gcalEnabled}
                aria-label="Googleカレンダー連携"
                onClick={handleToggleGcal}
                className="flex h-11 w-12 shrink-0 items-center justify-center transition-none [-webkit-tap-highlight-color:transparent]"
              >
                <span className={`relative block h-6 w-10 rounded-full ${gcalEnabled ? "bg-ink" : "bg-surface-2"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-card ${gcalEnabled ? "left-[18px]" : "left-0.5"}`} />
                </span>
              </button>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={loadEvents}
                aria-label="予定を再読み込み"
                className={`flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink ${tap} active:bg-surface-2`}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={openAdd}
                aria-label="予定を追加"
                className="flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-ink text-sm text-white trw:px-5 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                <Plus className="h-4 w-4" strokeWidth={1.8} />
                <span className="hidden trw:inline">予定を追加</span>
              </button>
            </div>
          </div>

          {/* 翌日の予定リマインド */}
          {!reminderDismissed && tomorrowEvents.length > 0 && (
            <div role="alert" className="gurupo-drop-reveal space-y-1.5 rounded-[6px] bg-surface px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="shz-h flex items-center gap-1.5 text-sm">
                  <Bell className="h-4 w-4" strokeWidth={1.6} />
                  <span>あしたの予定（{tomorrowEvents.length}件）</span>
                </p>
                <button
                  type="button"
                  onClick={() => setReminderDismissed(true)}
                  className={`min-h-[44px] rounded-full bg-shz-bg px-4 text-xs text-ink ${tap}`}
                >
                  確認した
                </button>
              </div>
              <ul className="space-y-0.5">
                {tomorrowEvents.slice(0, 3).map((ev) => (
                  <li key={ev.id} className="text-xs text-ink">
                    <span className="shz-num-s text-[13px]">{timeLabel(ev.time)}</span> {ev.storeName}
                    {ev.isFollowUp ? "（再対応）" : ""}　<span className="shz-note">担当：{ev.interviewerName}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* 月のカレンダー（マスを細い線で分ける。iPad は「時刻 店名」、スマホは種類の小さな札） */}
        <section className="yt-a-cal rounded-[6px] bg-surface px-2 py-3 trw:p-4">
          <div className="flex items-center gap-2 px-1">
            <p className="shz-num text-[26px] leading-none trw:text-[28px]">
              {selDt.getFullYear()}
              <span className="shz-num-s mx-1 text-sm">年</span>
              {selDt.getMonth() + 1}
              <span className="shz-num-s ml-1 text-sm">月</span>
            </p>
            {selectedDate !== todayStr && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className={`ml-1 min-h-[44px] rounded-full border border-line bg-surface px-3.5 text-xs text-ink ${tap} active:bg-surface-2`}
              >
                今日
              </button>
            )}
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                aria-label="前の月"
                onClick={() => {
                  setMonthDir("prev");
                  handleShiftPeriod(-1);
                }}
                className={`flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink ${tap} active:bg-line`}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                aria-label="次の月"
                onClick={() => {
                  setMonthDir("next");
                  handleShiftPeriod(1);
                }}
                className={`flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink ${tap} active:bg-line`}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          <div className="shz-note mt-3 grid grid-cols-7 pb-1.5 text-center text-xs">
            {WEEKDAY_LABELS.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>

          <div
            key={monthPrefix}
            className={`grid grid-cols-7 border-b border-line ${monthDir === "next" ? "gurupo-slide-next" : monthDir === "prev" ? "gurupo-slide-prev" : ""}`}
          >
            {monthGrid.map((cell, i) => {
              const dt = parseDate(cell.date);
              const dayEvents = [...(eventsByDate.get(cell.date) ?? [])].sort((x, y) => x.time.localeCompare(y.time));
              const count = dayEvents.length;
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === todayStr;
              const chips = phoneChips(dayEvents.map((ev) => ({ interview: isInterviewEvent(ev), purpose: ev.purpose })));
              const lines = cellLines(dayEvents, 3);
              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  aria-label={`${dt.getMonth() + 1}月${dt.getDate()}日${count > 0 ? `・予定${count}件` : ""}${isToday ? "・今日" : ""}`}
                  aria-pressed={isSelected}
                  className={`flex min-h-[72px] min-w-0 flex-col items-center gap-1 border-t border-line pb-1.5 pt-1.5 text-left trw:min-h-[100px] trw:items-stretch trw:px-1 ${tap} active:bg-shz-bg ${
                    i % 7 !== 0 ? "border-l" : ""
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] text-[15px] tabular-nums trw:ml-0.5 trw:self-start ${
                      isToday
                        ? "bg-ink font-[600] text-white"
                        : isSelected
                          ? "border border-ink text-ink"
                          : cell.inMonth
                            ? "text-ink"
                            : "text-sub/45"
                    }`}
                  >
                    {dt.getDate()}
                  </span>
                  <span className="flex w-full flex-col items-center gap-0.5 trw:hidden" aria-hidden="true">
                    {chips.map((c) => (
                      <span
                        key={c.key}
                        className={`whitespace-nowrap rounded-[4px] border-l-2 px-[3px] text-[12px] leading-[18px] tracking-normal ${kindCls(c.kind === "int")}`}
                      >
                        {c.label}
                      </span>
                    ))}
                  </span>
                  <span className="hidden w-full flex-col gap-0.5 trw:flex" aria-hidden="true">
                    {lines.shown.map((ev) => (
                      <span
                        key={ev.id}
                        className={`block truncate rounded-[4px] border-l-2 px-1 text-[12px] leading-[20px] ${kindCls(isInterviewEvent(ev))}`}
                      >
                        {ev.time ? `${ev.time} ` : ""}
                        {ev.storeName}
                      </span>
                    ))}
                    {lines.more > 0 && <span className="shz-note px-1 text-[12px] leading-[18px]">ほか{lines.more}件</span>}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="shz-note mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs">
            <span className="flex items-center gap-1.5">
              <i className="block h-2 w-2 rounded-full bg-yt-int" />
              取材・アポ
            </span>
            <span className="flex items-center gap-1.5">
              <i className="block h-2 w-2 rounded-full bg-yt-oth" />
              商談・そのほか
            </span>
            <span className="ml-auto">店舗画面のアポは自動で入ります</span>
          </div>

          {effectiveScope === "mine" && mineMonthCount === 0 && teamMonthCount > 0 && (
            <p className="shz-note mt-1 flex flex-wrap items-center gap-x-1 px-1 text-xs">
              <span>この月の自分の予定はありません。</span>
              <button
                type="button"
                onClick={() => setScope("team")}
                className={`inline-flex min-h-[44px] items-center text-ink underline underline-offset-4 ${tap}`}
              >
                チームの予定（{teamMonthCount}件）を見る
              </button>
            </p>
          )}
        </section>

        {/* 選んだ日・このあとの予定 */}
        <div className="yt-a-side yt-side">
          <section className="min-w-0">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="shz-h text-[17px]">
                {selDt.getMonth() + 1}月{selDt.getDate()}日（{selWeekday}）
              </h2>
              <span className="shz-note text-xs">
                {selectedDate === todayStr ? "今日 ・ " : ""}
                {sortedDayEvents.length}件
              </span>
            </div>

            {sortedDayEvents.length === 0 ? (
              <div key={selectedDate} className="gurupo-card-stagger rounded-[6px] bg-surface/60 px-4 py-6 text-center">
                <p className="shz-note text-sm">この日の予定はありません。</p>
                <button
                  type="button"
                  onClick={openAdd}
                  className={`mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line bg-surface px-5 text-sm text-ink ${tap} active:bg-surface-2`}
                >
                  <Plus className="h-4 w-4" strokeWidth={1.6} />
                  この日に予定を追加
                </button>
              </div>
            ) : (
              <ol key={selectedDate}>
                {sortedDayEvents.map((ev, idx) => {
                  const isSynced = syncedIds.has(ev.id);
                  const isNext = ev.id === nextEventId;
                  const last = idx === sortedDayEvents.length - 1;
                  const gcalUrl = buildGoogleCalendarTemplateUrl({
                    title: ev.title,
                    date: ev.date,
                    time: ev.time,
                    location: ev.address,
                    description: `担当：${ev.interviewerName}`,
                  });
                  const showActions = canEdit(ev) || gcalEnabled || canDeleteSchedule(ev);
                  return (
                    <li key={ev.id} className="relative pb-4 pl-7 last:pb-0">
                      {!last && (
                        <span aria-hidden="true" className="gurupo-drop-reveal absolute -bottom-[6px] left-[4.5px] top-[16px] w-px bg-ink" />
                      )}
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-[6px] h-2.5 w-2.5 rounded-full border border-ink ${isNext ? "bg-ink" : "bg-shz-bg"}`}
                      />
                      <p className="flex items-baseline gap-2.5 leading-[22px]">
                        <span className="shz-name text-[15px] tabular-nums">{timeLabel(ev.time)}</span>
                        {isNext && <span className="shz-note text-xs">{untilLabel(ev.time)}</span>}
                      </p>
                      <article
                        style={staggerDelay(idx, 60)}
                        className={`gurupo-card-stagger mt-2 rounded-[6px] ${isNext ? "bg-surface" : "bg-surface/60"}`}
                      >
                        <button
                          type="button"
                          onClick={() => setDetailEvent(ev)}
                          aria-label={`${ev.storeName}のお店を見る`}
                          className={`flex min-h-[64px] w-full items-center gap-3 rounded-[6px] px-4 py-3 text-left ${tap} active:bg-surface-2/60`}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="shz-name line-clamp-2 break-words text-[15px] leading-snug">{ev.storeName}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="max-w-full truncate rounded-[4px] bg-surface-2 px-1.5 py-0.5 text-xs">{kindText(ev)}</span>
                              {ev.isFollowUp && (
                                <span className="rounded-[4px] bg-warning-soft px-1.5 py-0.5 text-xs text-warning-text">再対応</span>
                              )}
                              {ev.duplicates.length > 0 && (
                                <span className="rounded-[4px] bg-surface-2 px-1.5 py-0.5 text-xs text-sub">
                                  同じ予定{ev.duplicates.length + 1}件をまとめて表示
                                </span>
                              )}
                              {isSynced && <span className="rounded-[4px] bg-surface-2 px-1.5 py-0.5 text-xs text-sub">同期済み</span>}
                              <span className="shz-note text-xs">担当 {ev.interviewerName}</span>
                            </span>
                            {ev.address && (
                              <span className="shz-note mt-1.5 flex items-center gap-1 text-xs">
                                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                                <span className="truncate">{ev.address}</span>
                              </span>
                            )}
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-sub" strokeWidth={1.6} />
                        </button>
                        {showActions && (
                          <div className="flex flex-wrap items-center gap-x-1 border-t border-shz-line-soft px-1.5">
                            {canEdit(ev) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEvent(ev);
                                  setEditEvDate(ev.date);
                                  setEditEvTime(ev.time);
                                  setEditEvPurpose(ev.purpose);
                                }}
                                className={quietBtn}
                              >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                                <span>日時を変える</span>
                              </button>
                            )}
                            {gcalEnabled && (
                              <a href={gcalUrl} target="_blank" rel="noopener noreferrer" className={quietBtn}>
                                <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                                <span>Googleカレンダー</span>
                              </a>
                            )}
                            {canDeleteSchedule(ev) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeletingEvent(ev);
                                }}
                                aria-label="予定を削除"
                                className={`${quietBtn} ml-auto text-error-text active:bg-error-soft`}
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                                <span>削除</span>
                              </button>
                            )}
                          </div>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* このあとの予定（選んだ日より先。押すとその日へ） */}
          <section className="min-w-0">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="shz-h text-[17px]">このあとの予定</h2>
              <span className="shz-note text-xs">{upcomingEvents.length > 0 ? `${upcomingEvents.length}件` : ""}</span>
            </div>
            {upcomingEvents.length === 0 ? (
              <p className="shz-note rounded-[6px] bg-surface/60 px-4 py-5 text-center text-sm">この先の予定はまだありません。</p>
            ) : (
              <ol key={`${selectedDate}-${effectiveScope}`}>
                {upcomingEvents.map((ev, i) => {
                  const d = parseDate(ev.date);
                  const last = i === upcomingEvents.length - 1;
                  return (
                    <li key={ev.id} className="relative pb-4 pl-7 last:pb-0">
                      {!last && <span aria-hidden="true" className="absolute -bottom-[6px] left-[4.5px] top-[16px] w-px bg-ink" />}
                      <span aria-hidden="true" className="absolute left-0 top-[6px] h-2.5 w-2.5 rounded-full border border-ink bg-shz-bg" />
                      <p className="shz-name text-[15px] leading-[22px] tabular-nums">
                        {d.getDate()} {WD[d.getDay()]}
                        <span className="ml-3">{timeLabel(ev.time)}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedDate(ev.date)}
                        style={staggerDelay(i, 80)}
                        className={`gurupo-card-stagger mt-2 flex min-h-[64px] w-full items-center gap-3 rounded-[6px] bg-surface/60 px-4 py-3 text-left ${tap} active:bg-surface`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="shz-name line-clamp-2 break-words text-[15px] leading-snug">{ev.storeName}</span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="max-w-full truncate rounded-[4px] bg-surface-2 px-1.5 py-0.5 text-xs">{kindText(ev)}</span>
                            <span className="shz-note text-xs">担当 {ev.interviewerName}</span>
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-sub" strokeWidth={1.6} />
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>

        {/* 月のまとめ（件数・週ごと・担当ごと／いちばん多い日） */}
        <section className="yt-a-sum rounded-[6px] bg-surface p-4 trw:p-5">
          <h2 className="shz-h text-[15px]">{selDt.getMonth() + 1}月のまとめ</h2>
          <div className="mt-4 grid grid-cols-1 gap-5 trw:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] trw:items-center trw:gap-x-8">
            <div className="flex">
              {(
                [
                  { label: "予定", value: monthStats.total },
                  { label: "取材・アポ", value: monthStats.interview },
                  { label: "商談など", value: monthStats.other },
                ] as const
              ).map((t, i) => (
                <div key={t.label} className={`min-w-0 flex-1 pr-3 ${i > 0 ? "border-l border-line pl-4" : ""}`}>
                  <p className="shz-note text-xs">{t.label}</p>
                  <p className="shz-num mt-1.5 text-[30px] leading-none">
                    <CountUpNumber value={t.value} trigger={`${monthPrefix}-${effectiveScope}`} />
                    <span className="shz-note ml-1 text-xs">件</span>
                  </p>
                </div>
              ))}
            </div>

            <ul aria-label="週ごとの件数">
              {monthStats.weeks.map((w, i) => (
                <li key={w.label} className="flex min-h-[28px] items-center gap-3 text-xs">
                  <span className="shz-note w-[5.5em] shrink-0">{w.label}</span>
                  <span className="h-[2px] flex-1 bg-shz-track">
                    <span
                      className="gurupo-bar-grow block h-full bg-ink"
                      style={{ width: `${monthStats.maxWeek ? (w.count / monthStats.maxWeek) * 100 : 0}%`, animationDelay: `${i * 50}ms` }}
                    />
                  </span>
                  <span className="shz-num-s w-6 shrink-0 text-right text-sm">{w.count}</span>
                </li>
              ))}
            </ul>

            <div className="border-t border-shz-line-soft pt-4 trw:col-span-2">
              <p className="shz-note text-xs">{effectiveScope === "team" ? "取材担当ごと" : "いちばん多い日"}</p>
              {effectiveScope === "team" ? (
                monthStats.people.length === 0 ? (
                  <p className="shz-note mt-2 text-xs">この月の予定はまだありません。</p>
                ) : (
                  <ul className="mt-1.5 grid grid-cols-1 gap-x-8 trw:grid-cols-2">
                    {monthStats.people.map((pp, i) => (
                      <li key={pp.name} className="flex min-h-[28px] items-center gap-3 text-xs">
                        <span className="w-[5.5em] shrink-0 truncate">{pp.name}</span>
                        <span className="h-[2px] flex-1 bg-shz-track">
                          <span
                            className="gurupo-bar-grow block h-full bg-ink"
                            style={{ width: `${(pp.count / monthStats.people[0].count) * 100}%`, animationDelay: `${i * 50}ms` }}
                          />
                        </span>
                        <span className="shz-num-s w-6 shrink-0 text-right text-sm">{pp.count}</span>
                      </li>
                    ))}
                  </ul>
                )
              ) : monthStats.busiest ? (
                <button
                  type="button"
                  onClick={() => setSelectedDate(monthStats.busiest!.date)}
                  className={`mt-1 flex min-h-[44px] w-full items-center gap-3 rounded-[6px] text-left ${tap} active:bg-shz-bg`}
                >
                  <span className="shz-num text-[22px] leading-none">
                    {parseDate(monthStats.busiest.date).getDate()}
                    <span className="shz-note ml-0.5 text-xs">日</span>
                  </span>
                  <span className="shz-note text-xs">{monthStats.busiest.count}件の予定</span>
                  <ChevronRight className="ml-auto h-4 w-4 text-sub" strokeWidth={1.6} />
                </button>
              ) : (
                <p className="shz-note mt-2 text-xs">この月の予定はまだありません。</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* 予定の削除の確認（スマホは下からの画面、iPad・PC は中央の箱） */}
      {deletingEvent && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="予定を削除しますか？"
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 trw:items-center trw:p-6"
          >
            <div className="shz-theme gurupo-sheet-rise relative max-h-[94dvh] w-full overflow-y-auto rounded-t-[28px] px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2.5 trw:w-[420px] trw:rounded-[24px] trw:px-6 trw:pb-6 trw:pt-6">
              <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-shz-line trw:hidden" />
              <h2 className="shz-h text-center text-base">予定を削除しますか？</h2>
              <div className="mt-4 rounded-[6px] bg-surface px-4 py-3.5">
                <p className="shz-name line-clamp-2 break-words text-[15px] leading-snug">{deletingEvent.storeName}</p>
                <p className="shz-note mt-1 text-xs tabular-nums">
                  {deletingEvent.date} {deletingEvent.time}
                </p>
              </div>
              <p className="shz-note mt-3 text-xs leading-relaxed">
                この予定を削除します。削除したあと6秒の間は「元に戻す」で戻せます。
              </p>
              {deleteError && (
                <p role="alert" className="mt-3 rounded-[6px] bg-error-soft px-3 py-2 text-xs text-error-text">
                  {deleteError}
                </p>
              )}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDeletingEvent(null);
                    setDeleteError("");
                  }}
                  className={`min-h-[52px] rounded-full border border-line bg-surface text-[15px] text-ink ${tap} active:bg-surface-2`}
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteSchedule}
                  className="min-h-[52px] rounded-full bg-error text-[15px] text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                >
                  削除する
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* 予定を追加（スマホは下からの画面、iPad・PC は中央の箱） */}
      {showAddModal && (
        <YtSheet title="予定を追加" onClose={() => setShowAddModal(false)} onSubmit={handleCreateSchedule}>
          <label className="block">
            <span className="shz-note text-xs">店舗名・タイトル（必須）</span>
            <input
              type="text"
              required
              value={newStoreName}
              onChange={(e) => setNewStoreName(e.target.value)}
              className="yt-title shz-name mt-1 w-full rounded-none border-0 border-b border-ink bg-transparent pb-2 pt-1 text-ink outline-none"
            />
          </label>
          <YtWhenCard date={newDate} time={newTime} onDate={setNewDate} onTime={setNewTime} />
          <YtPurposeCard value={newPurpose} onChange={setNewPurpose} />
          <YtSaveButton busy={savingNew} label="予定を保存" />
        </YtSheet>
      )}

      {/* 予定を直す */}
      {editingEvent && (
        <YtSheet title={`${editingEvent.storeName} の予定変更`} onClose={() => setEditingEvent(null)} onSubmit={handleSaveEditEvent}>
          <YtWhenCard date={editEvDate} time={editEvTime} onDate={setEditEvDate} onTime={setEditEvTime} />
          {editingEvent.source === "schedule" && <YtPurposeCard value={editEvPurpose} onChange={setEditEvPurpose} />}
          <YtSaveButton busy={savingEditEv} label="変更を保存" />
        </YtSheet>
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

const YT_TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

/** 種類の色（取材・アポ＝青、商談・そのほか＝紫） */
function kindCls(interview: boolean): string {
  return interview ? "border-yt-int bg-yt-int-bg text-yt-int-text" : "border-yt-oth bg-yt-oth-bg text-yt-oth-text";
}

/** 予定を追加・直すの入れ物：スマホは下からの画面、iPad・PC は中央の 480px の箱 */
function YtSheet({
  title,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 trw:items-center trw:p-6"
      >
        <form
          onSubmit={onSubmit}
          className="shz-theme gurupo-sheet-rise relative max-h-[94dvh] w-full overflow-y-auto rounded-t-[28px] px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2.5 trw:w-[480px] trw:rounded-[24px] trw:px-6 trw:pb-6 trw:pt-5"
        >
          <div aria-hidden="true" className="mx-auto mb-2 h-1 w-10 rounded-full bg-shz-line trw:hidden" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink ${YT_TAP} active:bg-surface-2`}
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <h2 className="shz-h line-clamp-2 min-w-0 flex-1 break-words text-center text-base">{title}</h2>
            <span className="w-11 shrink-0" aria-hidden="true" />
          </div>
          <div className="mt-4 space-y-3.5">{children}</div>
        </form>
      </div>
    </ModalPortal>
  );
}

/** 押すと端末の選ぶ画面を開く（パソコンでは showPicker、iPhone・iPad は押すだけで開く） */
function openPicker(e: React.MouseEvent<HTMLInputElement>) {
  try {
    e.currentTarget.showPicker();
  } catch {
    /* 開けない端末では、ふつうの入力欄として使う */
  }
}

/** 「日付」「時刻」の行。右の薄い札を押すと、端末の日付・時刻を選ぶ画面が開く */
function YtWhenCard({
  date,
  time,
  onDate,
  onTime,
}: {
  date: string;
  time: string;
  onDate: (v: string) => void;
  onTime: (v: string) => void;
}) {
  const chip =
    "relative inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-shz-bg px-3.5 text-[15px] tabular-nums focus-within:outline focus-within:outline-1 focus-within:outline-ink";
  const field = "absolute inset-0 h-full w-full cursor-pointer opacity-0";
  return (
    <div className="rounded-[6px] bg-surface px-4">
      <label className="flex min-h-[56px] items-center justify-between gap-3">
        <span className="shz-h text-[15px]">日付</span>
        <span className={chip}>
          <CalendarIcon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          <span>{ymdJa(date)}</span>
          <input type="date" required value={date} onChange={(e) => onDate(e.target.value)} onClick={openPicker} className={field} />
        </span>
      </label>
      <label className="flex min-h-[56px] items-center justify-between gap-3 border-t border-shz-line-soft">
        <span className="shz-h text-[15px]">時刻</span>
        <span className={chip}>
          <Clock className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          <span>{time || "時刻を選ぶ"}</span>
          <input type="time" required value={time} onChange={(e) => onTime(e.target.value)} onClick={openPicker} className={field} />
        </span>
      </label>
    </div>
  );
}

/** 「内容」：札を押すとその言葉を内容の欄に入れるだけ（保存の形は変えない）。自由にも書ける */
function YtPurposeCard({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="rounded-[6px] bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="shz-h text-[15px]">内容</p>
        <p className="shz-note text-xs">えらぶか、自由に書く</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {PURPOSE_WORDS.map((p) => {
          const on = value.trim() === p.word;
          return (
            <button
              key={p.word}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(p.word)}
              className={`min-h-[44px] rounded-full border px-4 text-sm ${YT_TAP} ${
                on ? kindCls(p.kind === "int") : "border-line bg-surface text-ink"
              }`}
            >
              {p.word}
            </button>
          );
        })}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="内容（例：取材、打ち合わせ）"
        aria-label="内容"
        className="mt-3 min-h-[48px] w-full rounded-[10px] border-0 bg-shz-bg px-3.5 text-base text-ink outline-none focus:outline focus:outline-1 focus:outline-ink"
      />
    </div>
  );
}

function YtSaveButton({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="!mt-5 min-h-[52px] w-full rounded-full bg-ink text-base text-white disabled:bg-surface-2 disabled:text-sub motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
    >
      {busy ? "保存中..." : label}
    </button>
  );
}

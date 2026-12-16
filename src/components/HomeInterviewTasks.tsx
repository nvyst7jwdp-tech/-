import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronRight, FileClock, Square } from "lucide-react";
import { countImportPending } from "../lib/importPending";
import {
  subscribeMyRecordings,
  updateRecordingTasks,
  type RecordingRecord,
  type RecordingTaskItem,
} from "../services/recordingService";
import { GenreTile } from "./GenreTile";
import {
  INTERVIEW_TASK_DAYS,
  deadlineOf,
  deadlineText,
  deadlineTone,
  isEssentialTask,
  type Deadline,
} from "../lib/taskDeadline";

import { isTestStoreRecord } from "../lib/testStore";

/** 店の id ではなく店名でテスト店を見分ける（ここでは店の一覧を読まないため） */
const NO_IDS: ReadonlySet<string> = new Set<string>();
export interface InterviewTaskGroup {
  rec: RecordingRecord;
  deadline: Deadline | null;
  tasks: RecordingTaskItem[];
  /** 必ずやるタスクの数と、そのうち終わった数（「タスク 1/2」と進み具合の棒に使う） */
  total: number;
  done: number;
}

function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

/**
 * ホームの「取材のあとのタスク」：自分の取材記録のうち、まだ終わっていない「必ずやること」を店ごとにまとめる。
 * 期限は取材した日から2日。期限が近い順に並べる。
 * チェックすると取材タブと同じ記録のタスクが完了になる。この画面で完了にしたものは、取り消せるよう線を引いて残す。
 */
export function useHomeInterviewTasks(uid: string) {
  const [records, setRecords] = useState<RecordingRecord[]>([]);
  const [error, setError] = useState("");
  // この画面で完了にした「記録ID:タスクID」。消さずに線を引いて残す
  const [doneHere, setDoneHere] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    return subscribeMyRecordings(
      uid,
      (items) => {
        // 動作確認用のテスト店の記録は、タスク・取り込み前の数に入れない
        setRecords(items.filter((r) => !isTestStoreRecord(r, NO_IDS)));
        setError("");
      },
      () => setError("タスクを読み込めませんでした。")
    );
  }, [uid]);

  const groups: InterviewTaskGroup[] = useMemo(
    () =>
      records
        .map((rec) => {
          const essential = rec.tasks.filter((t) => isEssentialTask(t.text));
          return {
            rec,
            deadline: deadlineOf(rec.recordedAt, INTERVIEW_TASK_DAYS),
            tasks: essential.filter((t) => !t.done || doneHere.has(`${rec.id}:${t.id}`)),
            total: essential.length,
            done: essential.filter((t) => t.done).length,
          };
        })
        .filter((g) => g.tasks.length > 0)
        .sort((a, b) => (a.deadline?.daysLeft ?? 99) - (b.deadline?.daysLeft ?? 99)),
    [records, doneHere]
  );

  const openCount = groups.reduce((n, g) => n + g.tasks.filter((t) => !t.done).length, 0);
  // 取材を終えたが、文字起こしを Claude で解析して取り込んでいない記録の数
  const importPendingCount = useMemo(() => countImportPending(records, uid), [records, uid]);

  const toggle = async (rec: RecordingRecord, taskId: string) => {
    const key = `${rec.id}:${taskId}`;
    const nextTasks = rec.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    setDoneHere((prev) => new Set(prev).add(key));
    setRecords((prev) => prev.map((r) => (r.id === rec.id ? { ...r, tasks: nextTasks } : r)));
    try {
      await updateRecordingTasks(rec.id, nextTasks);
    } catch {
      setError("タスクを更新できませんでした。通信を確かめて、もう一度押してください。");
      setRecords((prev) => prev.map((r) => (r.id === rec.id ? rec : r)));
    }
  };

  return { groups, openCount, importPendingCount, toggle, error };
}

/** ホームのタスクに出す「取材の取り込みが残っています（◯件）」。1件以上のときだけ出す。押すと取材タブの一覧へ */
export function ImportPendingRow({ count, onOpen }: { count: number; onOpen: () => void }) {
  if (count <= 0) return null;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="mt-2 flex min-h-[44px] w-full items-center gap-2 rounded-control bg-warning-soft px-3 py-2 text-left text-xs font-semibold text-warning-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-warning-soft/70"
    >
      <FileClock className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">取材の取り込みが残っています（{count}件）</span>
      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </button>
  );
}

const COLLAPSED_COUNT = 2;

/** 取材1件ぶんのタスクのカード（ホームの時間割に置く） */
export function InterviewTaskCard({
  group,
  genre,
  onToggle,
  barClass = "from-main to-main-glow",
}: {
  group: InterviewTaskGroup;
  genre?: string;
  onToggle: (rec: RecordingRecord, taskId: string) => void;
  /** 進み具合の棒の色（時間割の線の点と同じ色にする） */
  barClass?: string;
}) {
  const { rec, tasks, deadline, total, done } = group;
  const open0 = tasks.some((t) => !t.done);
  const name = rec.storeName || "店名なし";
  // 画面がいっぱいにならないよう、はじめは2件だけ出し、残りは「ほか N件」で開く
  const [open, setOpen] = useState(false);
  const visible = open ? tasks : tasks.slice(0, COLLAPSED_COUNT);
  const hidden = tasks.length - visible.length;
  return (
    <article className="rounded-card bg-surface p-3.5 shadow-card">
      <div className="flex items-center gap-1.5">
        {deadline && open0 ? (
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${deadlineTone(deadline)}`}>
            {deadline.daysLeft < 0 ? `すぐ・${deadlineText(deadline)}` : deadlineText(deadline)}
          </span>
        ) : (
          <span className="rounded-full bg-contract-soft px-2 py-0.5 text-[11px] font-semibold text-contract-text">すべて完了</span>
        )}
        <span className="ml-auto text-xs font-semibold tabular-nums text-ink">
          タスク {done}/{total}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2.5">
        <GenreTile genre={genre} name={name} size="sm" />
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
          {name}
          <span className="ml-1.5 text-xs font-medium tabular-nums text-sub">{shortDate(rec.recordedAt)} の取材</span>
        </p>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        <div
          className={`h-full rounded-full bg-linear-to-r motion-safe:transition-[width] motion-safe:duration-250 motion-safe:ease-out ${barClass}`}
          style={{ width: `${total > 0 ? (done / total) * 100 : 0}%` }}
        />
      </div>
      <ul className="mt-1 divide-y divide-line">
        {visible.map((task) => (
          <li key={task.id}>
            <button
              type="button"
              aria-pressed={task.done}
              onClick={() => onToggle(rec, task.id)}
              className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-control px-1.5 py-2 text-left text-xs leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 ${
                task.done ? "text-sub line-through" : "font-medium text-ink"
              }`}
            >
              {task.done ? (
                <span className="gurupo-check-pop flex h-4 w-4 shrink-0 items-center justify-center rounded bg-linear-to-br from-contract to-success text-on-main">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              ) : (
                <Square className="h-4 w-4 shrink-0 text-sub" />
              )}
              <span className="min-w-0 flex-1">{task.text}</span>
            </button>
          </li>
        ))}
      </ul>
      {tasks.length > COLLAPSED_COUNT && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="-mb-1.5 flex min-h-[44px] w-full items-center justify-center gap-1 border-t border-line text-xs font-medium text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          {open ? "閉じる" : `ほか ${hidden}件のタスクを見る`}
          <ChevronDown className={`h-4 w-4 ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </article>
  );
}

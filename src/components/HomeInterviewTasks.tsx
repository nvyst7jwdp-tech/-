import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Square } from "lucide-react";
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

export interface InterviewTaskGroup {
  rec: RecordingRecord;
  deadline: Deadline | null;
  tasks: RecordingTaskItem[];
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
        setRecords(items);
        setError("");
      },
      () => setError("タスクを読み込めませんでした。")
    );
  }, [uid]);

  const groups: InterviewTaskGroup[] = useMemo(
    () =>
      records
        .map((rec) => ({
          rec,
          deadline: deadlineOf(rec.recordedAt, INTERVIEW_TASK_DAYS),
          tasks: rec.tasks.filter(
            (t) => isEssentialTask(t.text) && (!t.done || doneHere.has(`${rec.id}:${t.id}`))
          ),
        }))
        .filter((g) => g.tasks.length > 0)
        .sort((a, b) => (a.deadline?.daysLeft ?? 99) - (b.deadline?.daysLeft ?? 99)),
    [records, doneHere]
  );

  const openCount = groups.reduce((n, g) => n + g.tasks.filter((t) => !t.done).length, 0);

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

  return { groups, openCount, toggle, error };
}

const COLLAPSED_COUNT = 2;

/** 取材1件ぶんのタスクのカード（ホームの時間割に置く） */
export function InterviewTaskCard({
  group,
  genre,
  onToggle,
}: {
  group: InterviewTaskGroup;
  genre?: string;
  onToggle: (rec: RecordingRecord, taskId: string) => void;
}) {
  const { rec, tasks, deadline } = group;
  const name = rec.storeName || "店名なし";
  // 画面がいっぱいにならないよう、はじめは2件だけ出し、残りは「ほか N件」で開く
  const [open, setOpen] = useState(false);
  const visible = open ? tasks : tasks.slice(0, COLLAPSED_COUNT);
  const hidden = tasks.length - visible.length;
  return (
    <article className="rounded-card bg-surface p-3.5 shadow-card">
      <div className="flex items-center gap-2.5">
        <GenreTile genre={genre} name={name} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-appo-soft px-2 py-0.5 text-[11px] font-semibold text-appo-text">取材のあと</span>
            {deadline && tasks.some((t) => !t.done) && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${deadlineTone(deadline)}`}>
                {deadlineText(deadline)}
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-sm font-semibold text-ink">
            {name}
            <span className="ml-1.5 text-xs font-medium tabular-nums text-sub">{shortDate(rec.recordedAt)} の取材</span>
          </p>
        </div>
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

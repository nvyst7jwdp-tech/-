import { useEffect, useMemo, useState } from "react";
import { CheckSquare, ChevronRight, ListChecks, Square } from "lucide-react";
import {
  subscribeMyRecordings,
  updateRecordingTasks,
  type RecordingRecord,
} from "../services/recordingService";
import { GenreTile } from "./GenreTile";
import {
  INTERVIEW_TASK_DAYS,
  deadlineOf,
  deadlineText,
  deadlineTone,
  isEssentialTask,
} from "../lib/taskDeadline";

/** ホームに出す取材の件数の上限（多すぎると他の情報が下に押し出されるため） */
const MAX_RECORDS = 6;

function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

/**
 * ホームの「取材のあとのタスク」：自分の取材記録のうち、まだ終わっていない「必ずやること」を店ごとに出す。
 * 期限は取材した日から2日。期限が近い順に並べ、期限切れは赤い札にする。
 * チェックすると取材タブと同じ記録のタスクが完了になる。この画面で完了にしたものは、取り消せるよう線を引いて残す。
 */
export function HomeInterviewTasks({
  uid,
  genreOf,
  onOpenRecording,
}: {
  uid: string;
  genreOf: (storeName: string, storeId?: string) => string | undefined;
  onOpenRecording: () => void;
}) {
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

  const groups = useMemo(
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

  if (groups.length === 0 && !error) return null;

  const shown = groups.slice(0, MAX_RECORDS);

  return (
    <section aria-labelledby="home-interview-tasks-heading">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 id="home-interview-tasks-heading" className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <ListChecks className="h-4 w-4 text-appo-text" />
          <span>取材のあとのタスク</span>
          {openCount > 0 && (
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-sub">
              残り {openCount}件
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={onOpenRecording}
          className="flex min-h-[44px] items-center gap-0.5 px-1 text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:text-ink"
        >
          取材タブで見る
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {error && <p className="mb-2 text-xs font-medium text-error-text">{error}</p>}

      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map(({ rec, tasks, deadline }) => {
          const name = rec.storeName || "店名なし";
          return (
            <article key={rec.id} className="rounded-card bg-surface p-3.5 shadow-card">
              <div className="flex items-center gap-2.5">
                <GenreTile genre={genreOf(name, rec.storeId)} name={name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{name}</p>
                  <p className="text-xs font-medium tabular-nums text-sub">{shortDate(rec.recordedAt)} の取材</p>
                </div>
                {deadline && tasks.some((t) => !t.done) && (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${deadlineTone(deadline)}`}
                  >
                    {deadlineText(deadline)}
                  </span>
                )}
              </div>
              <ul className="mt-2 divide-y divide-line">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      aria-pressed={task.done}
                      onClick={() => void toggle(rec, task.id)}
                      className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-control px-1.5 py-2.5 text-left text-xs leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 ${
                        task.done ? "text-sub line-through" : "font-medium text-ink"
                      }`}
                    >
                      {task.done ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-sub" />
                      )}
                      <span className="min-w-0 flex-1">{task.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      {groups.length > MAX_RECORDS && (
        <p className="mt-2 text-xs font-medium text-sub">ほかに {groups.length - MAX_RECORDS}件の取材にタスクがあります。取材タブで見られます。</p>
      )}
    </section>
  );
}

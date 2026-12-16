// ホームの「今月の目標」：契約・掲載・アポの目標を自分で決め、成績（月間）と比べて進み具合を出す。
// 目標は端末に保存する（`src/lib/monthGoal.ts`）。
import { useState } from "react";
import { Minus, Plus, Target } from "lucide-react";
import type { TeamResults } from "../services/homeDataService";
import { GOAL_ITEMS, GOAL_MAX, goalPace, loadGoals, paceText, saveGoal, type GoalKey, type MonthGoal } from "../lib/monthGoal";
import { HomeCard } from "./HomeWidgets";

const BAR: Record<GoalKey, string> = { contract: "bg-main", listingOnly: "bg-listing", appointment: "bg-appo" };
const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

export function MonthGoalCard({
  uid,
  data,
  month,
  today,
  className = "",
}: {
  uid: string;
  data: TeamResults | null;
  /** 目標の月（YYYY-MM）。ホームで選んでいる日の月 */
  month: string;
  today: string;
  className?: string;
}) {
  const [goals, setGoals] = useState<Record<string, MonthGoal>>(() => loadGoals(uid));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<MonthGoal>({});
  const goal = goals[month] ?? {};
  const has = GOAL_ITEMS.some((g) => (goal[g.key] ?? 0) > 0);
  const mine = data?.month.find((r) => r.uid === uid);
  const monthName = `${Number(month.slice(5, 7))}月`;
  const isPast = month < today.slice(0, 7);

  const start = () => {
    // 目標がまだなら、前の月の目標を下書きにする
    const [y, m] = month.split("-").map(Number);
    const prev = `${m === 1 ? y - 1 : y}-${String(m === 1 ? 12 : m - 1).padStart(2, "0")}`;
    setDraft(has ? goal : goals[prev] ?? {});
    setEditing(true);
  };
  const step = (key: GoalKey, d: number) =>
    setDraft((cur) => ({ ...cur, [key]: Math.min(GOAL_MAX, Math.max(0, (cur[key] ?? 0) + d)) }));
  const save = () => {
    setGoals(saveGoal(uid, month, draft));
    setEditing(false);
  };

  return (
    <HomeCard
      tone="main"
      title={`${monthName}の目標`}
      icon={Target}
      className={className}
      right={
        !editing && !isPast && has ? (
          <button type="button" onClick={start} className={`min-h-11 rounded-full px-3 text-xs text-main-text ${TAP} active:bg-surface-2`}>
            変える
          </button>
        ) : undefined
      }
    >
      {editing ? (
        <div className="mt-2">
          <ul className="divide-y divide-line">
            {GOAL_ITEMS.map(({ key, label }) => (
              <li key={key} className="flex items-center gap-2 py-1.5">
                <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${BAR[key]}`} />
                <span className="flex-1 text-sm text-ink">{label}</span>
                <button
                  type="button"
                  aria-label={`${label}を1件へらす`}
                  onClick={() => step(key, -1)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sub ${TAP} active:bg-surface-2`}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-12 text-center text-lg font-semibold tabular-nums text-ink" aria-live="polite">
                  {draft[key] ?? 0}
                  <span className="ml-0.5 text-xs font-normal text-sub">件</span>
                </span>
                <button
                  type="button"
                  aria-label={`${label}を1件ふやす`}
                  onClick={() => step(key, 1)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sub ${TAP} active:bg-surface-2`}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className={`min-h-11 flex-1 rounded-control border border-line bg-surface text-sm text-ink ${TAP} active:bg-surface-2`}
            >
              やめる
            </button>
            <button
              type="button"
              onClick={save}
              className="min-h-11 flex-[2] rounded-control bg-main-soft text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              決める
            </button>
          </div>
          <p className="mt-2 text-[11px] text-sub">0件にした項目は出しません。目標はこの端末に残ります。</p>
        </div>
      ) : !has ? (
        <div className="mt-2">
          <p className="text-sm text-sub">
            {isPast ? `${monthName}は目標を決めていませんでした。` : "契約・掲載・アポの目標を決めると、成績と比べて進み具合を出します。"}
          </p>
          {!isPast && (
            <button
              type="button"
              onClick={start}
              className={`mt-2 min-h-11 w-full rounded-control border border-line bg-surface text-sm text-ink ${TAP} active:bg-surface-2`}
            >
              目標を決める
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {GOAL_ITEMS.filter((g) => (goal[g.key] ?? 0) > 0).map(({ key, label }) => {
            const target = goal[key] ?? 0;
            const actual = mine ? mine[key] : 0;
            const p = goalPace(target, actual, month, today);
            return (
              <li key={key} className="py-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm text-ink">{label}</span>
                  <span className="text-sm tabular-nums text-ink">
                    <span className="text-lg font-semibold">{data ? actual : "—"}</span>
                    <span className="text-sub">／{target}件</span>
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div className={`h-full rounded-full ${BAR[key]}`} style={{ width: `${data ? p.ratio * 100 : 0}%` }} />
                </div>
                {data && (
                  <p
                    className={`mt-1 text-xs ${
                      p.done ? "font-semibold text-success-text" : p.lead !== null && p.lead < 0 ? "text-error-text" : "text-sub"
                    }`}
                  >
                    {paceText(p)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </HomeCard>
  );
}

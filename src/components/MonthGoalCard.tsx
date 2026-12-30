// ホームの「◯月の目標」：契約・掲載・アポの目標を自分で決め、成績（月間）と比べて進み具合を出す。
// 左に三重の輪（目標にどこまで届いたか）、右に3本の棒。目標は端末に保存する（`src/lib/monthGoal.ts`）。
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { TeamResults } from "../services/homeDataService";
import { GOAL_ITEMS, GOAL_MAX, goalPace, loadGoals, paceText, saveGoal, type GoalKey, type MonthGoal } from "../lib/monthGoal";
import { HomeCard } from "./HomeWidgets";

const DOT: Record<GoalKey, string> = { contract: "bg-main", listingOnly: "bg-listing", appointment: "bg-appo" };
const STROKE: Record<GoalKey, string> = { contract: "stroke-main", listingOnly: "stroke-listing", appointment: "stroke-appo" };
const RING_R: Record<GoalKey, number> = { contract: 40, listingOnly: 28, appointment: 16 };
const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

/** 目標の読み書き（ホームの数字の札と◯月の目標のカードで同じものを使う） */
export function useMonthGoals(uid: string) {
  const [goals, setGoals] = useState<Record<string, MonthGoal>>(() => loadGoals(uid));
  const save = (month: string, goal: MonthGoal) => setGoals(saveGoal(uid, month, goal));
  return { goals, save };
}

export function MonthGoalCard({
  uid,
  data,
  month,
  today,
  goals,
  onSave,
  note = "",
  className = "",
}: {
  uid: string;
  data: TeamResults | null;
  /** 目標の月（YYYY-MM）。ホームで選んでいる日の月 */
  month: string;
  today: string;
  goals: Record<string, MonthGoal>;
  onSave: (month: string, goal: MonthGoal) => void;
  /** カードの下に出す1行（チームでの順位） */
  note?: string;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<MonthGoal>({});
  const goal = goals[month] ?? {};
  const has = GOAL_ITEMS.some((g) => (goal[g.key] ?? 0) > 0);
  const mine = data?.month.find((r) => r.uid === uid);
  const monthName = `${Number(month.slice(5, 7))}月`;
  const isPast = month < today.slice(0, 7);
  const isThisMonth = month === today.slice(0, 7);
  const daysLeft = goalPace(1, 0, month, today).daysLeft;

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
    onSave(month, draft);
    setEditing(false);
  };

  return (
    <HomeCard
      title={`${monthName}の目標`}
      className={className}
      right={
        <span className="flex items-center gap-1">
          {isThisMonth && <span className="hm-note text-[12px] tabular-nums">あと{daysLeft}日</span>}
          {!editing && !isPast && has && (
            <button type="button" onClick={start} className={`-mr-2 min-h-11 rounded-full px-2.5 text-[12px] text-ink underline underline-offset-4 ${TAP} active:bg-hm-bg`}>
              変える
            </button>
          )}
        </span>
      }
    >
      {editing ? (
        <div className="mt-2">
          <ul className="divide-y divide-line">
            {GOAL_ITEMS.map(({ key, label }) => (
              <li key={key} className="flex items-center gap-2 py-1.5">
                <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${DOT[key]}`} />
                <span className="flex-1 text-[14px] text-ink">{label}</span>
                <button
                  type="button"
                  aria-label={`${label}を1件へらす`}
                  onClick={() => step(key, -1)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sub ${TAP} active:bg-hm-bg`}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="hm-num-s w-12 text-center text-[20px] text-ink" aria-live="polite">
                  {draft[key] ?? 0}
                  <span className="hm-note ml-0.5 text-[12px]">件</span>
                </span>
                <button
                  type="button"
                  aria-label={`${label}を1件ふやす`}
                  onClick={() => step(key, 1)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sub ${TAP} active:bg-hm-bg`}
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
              className={`min-h-11 flex-1 rounded-full border border-line bg-surface text-[14px] text-ink ${TAP} active:bg-hm-bg`}
            >
              やめる
            </button>
            <button
              type="button"
              onClick={save}
              className="hm-h min-h-11 flex-[2] rounded-full bg-main text-[14px] text-on-main motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              決める
            </button>
          </div>
          <p className="hm-note mt-2 text-[12px]">0件にした項目は出しません。目標はこの端末に残ります。</p>
        </div>
      ) : !has ? (
        <div className="mt-2">
          <p className="hm-note text-[13px] leading-relaxed">
            {isPast ? `${monthName}は目標を決めていませんでした。` : "契約・掲載・アポの目標を決めると、成績と比べて進み具合を出します。"}
          </p>
          {data && (
            <ul className="mt-2 flex gap-4 text-[13px] text-ink">
              {GOAL_ITEMS.map(({ key, label }) => (
                <li key={key} className="flex items-baseline gap-1.5">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 self-center rounded-full ${DOT[key]}`} />
                  {label}
                  <span className="hm-num-s text-[18px]">{mine ? mine[key] : 0}</span>
                </li>
              ))}
            </ul>
          )}
          {!isPast && (
            <button
              type="button"
              onClick={start}
              className={`mt-3 min-h-11 w-full rounded-full border border-line bg-surface text-[14px] text-ink ${TAP} active:bg-hm-bg`}
            >
              目標を決める
            </button>
          )}
        </div>
      ) : (
        <div className="mt-2 flex items-center gap-4">
          <svg viewBox="0 0 96 96" className="h-[92px] w-[92px] shrink-0" aria-hidden="true">
            {GOAL_ITEMS.map(({ key }) => {
              const r = RING_R[key];
              const c = 2 * Math.PI * r;
              const target = goal[key] ?? 0;
              const actual = mine ? mine[key] : 0;
              const ratio = target > 0 && data ? Math.min(1, actual / target) : 0;
              const len = ratio > 0 ? Math.max(0.04, ratio) * c : 0;
              return (
                <g key={key}>
                  <circle cx="48" cy="48" r={r} fill="none" strokeWidth="8" className="stroke-surface-2" />
                  {len > 0 && (
                    <circle
                      cx="48"
                      cy="48"
                      r={r}
                      fill="none"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${len} ${c}`}
                      transform="rotate(-90 48 48)"
                      className={STROKE[key]}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <ul className="min-w-0 flex-1 space-y-2.5">
            {GOAL_ITEMS.filter((g) => (goal[g.key] ?? 0) > 0).map(({ key, label }) => {
              const target = goal[key] ?? 0;
              const actual = mine ? mine[key] : 0;
              const p = goalPace(target, actual, month, today);
              return (
                <li key={key}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="flex items-center gap-2 text-[14px] text-ink">
                      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${DOT[key]}`} />
                      {label}
                    </span>
                    <span className="text-ink">
                      <span className="hm-num-s text-[20px]">{data ? actual : "—"}</span>
                      <span className="hm-note text-[12px] tabular-nums"> / {target}</span>
                    </span>
                  </div>
                  <div className="mt-1 h-[3px] overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                    <div className="gurupo-bar-grow h-full rounded-full bg-main" style={{ width: `${data ? p.ratio * 100 : 0}%` }} />
                  </div>
                  {data && (
                    <p className={`mt-1 text-[12px] leading-snug ${p.done ? "text-ink" : p.lead !== null && p.lead < 0 ? "text-error-text" : "hm-note"}`}>
                      {paceText(p)}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {note && !editing && <p className="hm-note mt-3 border-t border-line pt-3 text-[12px]">{note}</p>}
    </HomeCard>
  );
}

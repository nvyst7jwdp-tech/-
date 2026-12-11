import { useEffect, useState } from "react";
import { ChevronDown, Users } from "lucide-react";
import { fetchTeamResults, type TeamResults } from "../services/homeDataService";
import type { TeamMemberResult } from "../lib/teamResults";

type Period = "day" | "week" | "month";

/** 横棒の色。実績のドーナツグラフと同じ並び・同じ色にする */
const PARTS = [
  { key: "contract", label: "契約", bar: "bg-contract" },
  { key: "listingOnly", label: "掲載", bar: "bg-main" },
  { key: "appointment", label: "アポ", bar: "bg-appo" },
  { key: "kick", label: "キック", bar: "bg-kick" },
] as const;

const COLLAPSED = 5;

/**
 * ホームの「チーム成績」：メンバー全員の成績を、期間ごとに順位と横棒で並べる。
 * 順位は 契約 → 掲載 → アポ → キック の多い順。自分の行は色を付けて目立たせる。
 */
export function TeamResultsCard({ uid, date }: { uid: string; date: string }) {
  const [period, setPeriod] = useState<Period>("month");
  const [data, setData] = useState<TeamResults | null>(null);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchTeamResults(date)
      .then((r) => {
        if (!alive) return;
        setData(r);
        setError("");
      })
      .catch(() => alive && setError("チーム成績を読み込めませんでした。"));
    return () => {
      alive = false;
    };
  }, [date]);

  const rows: TeamMemberResult[] = data ? data[period] : [];
  const max = Math.max(1, ...rows.map((r) => r.total));
  const mine = rows.find((r) => r.uid === uid);
  const visible = showAll ? rows : rows.slice(0, COLLAPSED);
  // 自分が上位に入っていないときは、最後に自分の行を足して見せる
  const extraMine = !showAll && mine && !visible.includes(mine) ? mine : null;
  const periodLabel =
    period === "day" ? "今日" : period === "week" ? data?.weekRangeLabel ?? "" : data?.monthLabel ?? "";

  const renderRow = (r: TeamMemberResult) => {
    const isMe = r.uid === uid;
    return (
      <li key={r.uid} className={`px-1 py-2.5 ${isMe ? "-mx-1 rounded-control bg-main-soft px-2" : ""}`}>
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
              r.rank === 1 ? "bg-linear-to-br from-main to-main-glow text-on-main" : "bg-surface-2 text-sub"
            }`}
          >
            {r.rank}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
            {r.name}
            {isMe && <span className="ml-1 text-xs font-semibold text-main-text">（あなた）</span>}
          </span>
          <span className="shrink-0 text-xs font-medium tabular-nums text-sub">
            契約 <span className="text-sm font-semibold text-ink">{r.contract}</span>
          </span>
        </div>
        <div
          className="mt-1.5 ml-8.5 flex h-2 gap-0.5 overflow-hidden rounded-full"
          style={{ width: `calc((100% - 2.125rem) * ${r.total / max})` }}
          role="img"
          aria-label={PARTS.map((p) => `${p.label}${r[p.key]}件`).join("、")}
        >
          {PARTS.filter((p) => r[p.key] > 0).map((p) => (
            <span key={p.key} className={`h-full ${p.bar}`} style={{ flexGrow: r[p.key] }} title={`${p.label} ${r[p.key]}件`} />
          ))}
        </div>
        <p className="mt-1 ml-8.5 text-[11px] font-medium tabular-nums text-sub">
          {PARTS.map((p) => `${p.label} ${r[p.key]}`).join("・")}
        </p>
      </li>
    );
  };

  return (
    <section aria-labelledby="team-results-heading" className="rounded-card bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <h2 id="team-results-heading" className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <Users className="h-4 w-4 text-accent" />
          チーム成績
          <span className="text-xs font-medium text-sub">{periodLabel}</span>
        </h2>
        <div role="tablist" aria-label="チーム成績の期間" className="flex shrink-0 rounded-full bg-surface-2 p-0.5">
          {([
            { id: "day", label: "今日" },
            { id: "week", label: "週間" },
            { id: "month", label: "月間" },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={period === t.id}
              onClick={() => setPeriod(t.id)}
              className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${
                period === t.id ? "bg-surface text-main-text shadow-card" : "text-sub"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 凡例（色だけに頼らないよう、各行にも件数を書く） */}
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-sub">
        {PARTS.map((p) => (
          <span key={p.key} className="inline-flex items-center gap-1">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${p.bar}`} />
            {p.label}
          </span>
        ))}
      </div>

      {error ? (
        <p className="mt-3 text-xs font-medium text-error-text">{error}</p>
      ) : !data ? (
        <div className="mt-3 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="gurupo-skeleton h-10 rounded-control" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-xs font-medium text-sub">この期間の成績はまだありません。</p>
      ) : (
        <>
          {mine && (
            <p className="mt-2 text-xs font-medium text-sub">
              あなたは <span className="text-sm font-semibold text-main-text">{mine.rank}位</span>（{rows.length}人中）
            </p>
          )}
          <ol key={period} className="gurupo-drop-reveal mt-1 divide-y divide-line">
            {visible.map(renderRow)}
            {extraMine && renderRow(extraMine)}
          </ol>
          {rows.length > COLLAPSED && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((v) => !v)}
              className="mt-1 flex min-h-[44px] w-full items-center justify-center gap-1 border-t border-line text-xs font-medium text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              {showAll ? "閉じる" : `全員（${rows.length}人）を見る`}
              <ChevronDown className={`h-4 w-4 ${showAll ? "rotate-180" : ""}`} />
            </button>
          )}
        </>
      )}
    </section>
  );
}

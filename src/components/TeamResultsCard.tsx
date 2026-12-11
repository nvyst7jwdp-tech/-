import { useEffect, useState } from "react";
import { ChevronDown, Trophy, User } from "lucide-react";
import { fetchTeamResults, type TeamResults } from "../services/homeDataService";
import type { TeamMemberResult } from "../lib/teamResults";
import { KpiRing } from "./KpiRing";

type Period = "day" | "week" | "month";
type View = "team" | "me";

/** 人ごとの色（同じ人はいつも同じ色。順位が変わっても色は変えない） */
const PERSON_COLORS = [
  { av: "bg-main", bar: "bg-main-soft" },
  { av: "bg-appo", bar: "bg-appo-soft" },
  { av: "bg-accent", bar: "bg-accent-soft" },
  { av: "bg-contract", bar: "bg-contract-soft" },
  { av: "bg-progress", bar: "bg-progress-soft" },
  { av: "bg-kick", bar: "bg-kick-soft" },
] as const;

function colorOf(uid: string) {
  let h = 0;
  for (let i = 0; i < uid.length; i++) h = (h * 31 + uid.charCodeAt(i)) >>> 0;
  return PERSON_COLORS[h % PERSON_COLORS.length];
}

/** 表彰台：1位はオレンジ、2位は青、3位は紫（高さで順位が分かるようにする） */
const PODIUM = [
  { place: 2, height: "h-[62px]", grad: "from-appo/55 to-appo" },
  { place: 1, height: "h-[84px]", grad: "from-main-glow/60 to-main-glow" },
  { place: 3, height: "h-[46px]", grad: "from-accent/50 to-accent" },
] as const;

const COLLAPSED = 5;

/**
 * ホームの「成績」：メンバー全員が見られる。
 * チーム … 上位3人を表彰台、全員を人ごとの色の棒で並べる（順位は 契約 → 掲載 → アポ → キック の多い順）。
 * あなた … 自分の内訳を輪のグラフで見せ、順位と1位までの差を出す。
 */
export function TeamResultsCard({ uid, date }: { uid: string; date: string }) {
  const [view, setView] = useState<View>("team");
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
      .catch(() => alive && setError("成績を読み込めませんでした。"));
    return () => {
      alive = false;
    };
  }, [date]);

  const rows: TeamMemberResult[] = data ? data[period] : [];
  const max = Math.max(1, ...rows.map((r) => r.total));
  const mine = rows.find((r) => r.uid === uid) ?? null;
  const top = rows[0] ?? null;
  const visible = showAll ? rows : rows.slice(0, COLLAPSED);
  const extraMine = !showAll && mine && !visible.includes(mine) ? mine : null;
  const periodLabel =
    period === "day" ? "今日" : period === "week" ? data?.weekRangeLabel ?? "" : data?.monthLabel ?? "";
  const gapToTop = top && mine && top.uid !== uid ? top.contract - mine.contract : 0;

  const renderBar = (r: TeamMemberResult) => {
    const isMe = r.uid === uid;
    const c = colorOf(r.uid);
    return (
      <li key={r.uid} className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[11px] text-xs font-bold text-on-main ${c.av}`}
        >
          {r.name.slice(0, 1)}
        </span>
        <div
          className={`relative h-9 min-w-0 flex-1 overflow-hidden rounded-[11px] bg-surface-2 ${isMe ? "ring-2 ring-appo ring-inset" : ""}`}
          title={`契約${r.contract}・掲載${r.listingOnly}・アポ${r.appointment}・キック${r.kick}`}
        >
          <span className={`absolute inset-y-0 left-0 rounded-[11px] ${c.bar}`} style={{ width: `${(r.total / max) * 100}%` }} />
          <span className="relative flex h-full items-center justify-between gap-2 px-3 text-xs">
            <span className="truncate font-semibold text-ink">
              <span className="mr-1.5 tabular-nums text-sub">{r.rank}位</span>
              {r.name}
              {isMe && <span className="ml-1 text-main-text">（あなた）</span>}
            </span>
            <span className="shrink-0 font-medium tabular-nums text-sub">
              契約 <span className="text-sm font-bold text-ink">{r.contract}</span>・計 {r.total}
            </span>
          </span>
        </div>
      </li>
    );
  };

  return (
    <section aria-labelledby="results-heading" className="rounded-card bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <h2 id="results-heading" className="text-sm font-semibold text-ink">
          成績 <span className="ml-1 text-xs font-medium text-sub">{periodLabel}</span>
        </h2>
        <div role="tablist" aria-label="成績の期間" className="flex shrink-0 rounded-full bg-surface-2 p-0.5">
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

      {/* チーム／あなた の切り替え */}
      <div role="tablist" aria-label="成績の見方" className="mt-3 grid grid-cols-2 rounded-full bg-surface-2 p-1">
        {([
          { id: "team", label: "チーム", Icon: Trophy },
          { id: "me", label: "あなた", Icon: User },
        ] as const).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${
              view === id ? "bg-surface text-main-text shadow-card" : "text-sub"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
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
      ) : view === "me" ? (
        <div key={`me-${period}`} className="gurupo-drop-reveal mt-4">
          <KpiRing
            kpi={mine ?? { kick: 0, appointment: 0, listingOnly: 0, contract: 0 }}
            trigger={`${period}-${view}`}
            caption={periodLabel}
            center={
              mine ? (
                <>
                  <span className="text-[11px] font-medium text-sub">順位</span>
                  <span className="text-2xl leading-none font-bold tabular-nums text-ink">{mine.rank}位</span>
                  <span className="mt-0.5 text-[11px] font-medium text-sub">{rows.length}人中</span>
                </>
              ) : undefined
            }
          />
          <p className="mt-3 rounded-control bg-surface-2 px-3 py-2.5 text-xs font-medium text-sub">
            {!mine
              ? "この期間の成績はまだありません。"
              : mine.rank === 1
              ? "🎉 いま1位です。この調子！"
              : gapToTop > 0
              ? `🔥 1位の${top?.name}さんまで 契約${gapToTop}件`
              : `🔥 1位の${top?.name}さんまで あと少し（契約は同じ数）`}
          </p>
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-xs font-medium text-sub">この期間の成績はまだありません。</p>
      ) : (
        <div key={`team-${period}`} className="gurupo-drop-reveal">
          {/* 表彰台（上位3人） */}
          <div className="mt-4 flex items-end justify-center gap-2" aria-label="上位3人">
            {PODIUM.map((p) => {
              const r = rows[p.place - 1];
              if (!r) return <div key={p.place} className="w-[30%] max-w-[104px]" />;
              const c = colorOf(r.uid);
              return (
                <div key={p.place} className="w-[30%] max-w-[104px] text-center">
                  <span
                    className={`mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-on-main ${c.av}`}
                  >
                    {r.name.slice(0, 1)}
                  </span>
                  <p className="truncate text-xs font-medium text-sub">
                    {r.name}
                    {p.place === 1 ? " 👑" : ""}
                  </p>
                  <div
                    className={`mt-1 flex flex-col items-center rounded-t-[14px] rounded-b-md bg-linear-to-b pt-1.5 text-on-main ${p.height} ${p.grad}`}
                  >
                    <span className="text-lg leading-none font-extrabold">{r.rank}</span>
                    <span className="mt-0.5 text-[11px] font-semibold">契約{r.contract}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {/* 全員の棒 */}
          <ol className="mt-4 space-y-2">
            {visible.map(renderBar)}
            {extraMine && renderBar(extraMine)}
          </ol>
          {rows.length > COLLAPSED && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((v) => !v)}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-1 border-t border-line text-xs font-medium text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              {showAll ? "閉じる" : `全員（${rows.length}人）を見る`}
              <ChevronDown className={`h-4 w-4 ${showAll ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}

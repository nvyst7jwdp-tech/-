import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Crown, type LucideIcon } from "lucide-react";
import { fetchTeamResults, shiftDateString, type TeamResults } from "../services/homeDataService";
import type { TeamMemberResult } from "../lib/teamResults";
import type { TrendPoint } from "./KpiTrendChart";

/* =====================================================================
   ホームの部品（③の色・Q案の飾り）
   飾りは色と模様だけ：カードの上のほうに色をにじませ、右下に大きなうすいアイコン、見出しは小さな丸い札。
   動き（transform）は使わない。
   ===================================================================== */

export type HomeTone = "main" | "appo" | "listing" | "accent" | "contract";

/** Tailwind が見つけられるよう、色ごとのクラスを書き並べておく */
const TONE: Record<HomeTone, { tint: string; pill: string; mark: string }> = {
  main: { tint: "from-main-soft", pill: "text-main-text", mark: "text-main/10" },
  appo: { tint: "from-appo-soft", pill: "text-appo-text", mark: "text-appo/10" },
  listing: { tint: "from-listing-soft", pill: "text-listing-text", mark: "text-listing/10" },
  accent: { tint: "from-accent-soft", pill: "text-accent-text", mark: "text-accent/10" },
  contract: { tint: "from-contract-soft", pill: "text-contract-text", mark: "text-contract/10" },
};

/** ホームのカード（上に色のにじみ・右下に大きなうすいアイコン・見出しは丸い札） */
export function HomeCard({
  tone,
  title,
  right,
  icon: Icon,
  className = "",
  children,
  label,
}: {
  tone: HomeTone;
  title: string;
  right?: ReactNode;
  icon?: LucideIcon;
  className?: string;
  children: ReactNode;
  /** 読み上げ用の名前（省くと title） */
  label?: string;
}) {
  const t = TONE[tone];
  return (
    <section aria-label={label ?? title} className={`relative overflow-hidden rounded-card bg-surface p-4 shadow-card ${className}`}>
      <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b to-transparent ${t.tint}`} />
      {Icon && (
        <Icon
          aria-hidden="true"
          strokeWidth={1.6}
          className={`pointer-events-none absolute -right-4 -bottom-8 h-36 w-36 ${t.mark}`}
        />
      )}
      <div className="relative flex min-h-[28px] items-center justify-between gap-2">
        <h2 className={`rounded-full bg-surface/70 px-2.5 py-1 text-xs font-bold tracking-wide ${t.pill}`}>{title}</h2>
        {right}
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}

/* ===== カレンダー（点線の枠で囲んだ1週間の日付だけ） ===== */

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];
function weekdayOf(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return WEEKDAYS[new Date(y, (m || 1) - 1, dd || 1).getDay()] ?? "";
}
function mdLabel(d: string) {
  return `${Number(d.slice(5, 7))}月${Number(d.slice(8, 10))}日`;
}

export function WeekCalendar({
  selectedDate,
  todayStr,
  onSelect,
}: {
  selectedDate: string;
  todayStr: string;
  onSelect: (date: string) => void;
}) {
  const days = [-3, -2, -1, 0, 1, 2, 3].map((n) => shiftDateString(selectedDate, n));
  const arrow =
    "hidden h-11 w-9 shrink-0 items-center justify-center rounded-full text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 md:flex";
  return (
    <nav
      aria-label="日付を選ぶ"
      className="m-1.5 flex items-center gap-0.5 rounded-[20px] outline-2 outline-offset-[6px] outline-dashed outline-accent/45"
    >
      <button type="button" aria-label="前の週へ" onClick={() => onSelect(shiftDateString(selectedDate, -7))} className={arrow}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      {days.map((d) => {
        const on = d === selectedDate;
        const isToday = d === todayStr;
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            aria-label={`${mdLabel(d)}${isToday ? "（今日）" : ""}`}
            onClick={() => onSelect(d)}
            className="flex min-h-[60px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl transition-none [-webkit-tap-highlight-color:transparent]"
          >
            <span className="text-[11px] font-semibold text-sub">{weekdayOf(d)}</span>
            <span
              className={`relative flex h-10 w-10 items-center justify-center rounded-full text-[17px] font-semibold tabular-nums ${
                on ? "bg-main text-on-main" : isToday ? "text-main-text" : "text-ink"
              }`}
            >
              {Number(d.slice(8))}
              {isToday && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 h-1 w-1 rounded-full ${on ? "bg-on-main" : "bg-main"}`}
                />
              )}
            </span>
          </button>
        );
      })}
      <button type="button" aria-label="次の週へ" onClick={() => onSelect(shiftDateString(selectedDate, 7))} className={arrow}>
        <ChevronRight className="h-5 w-5" />
      </button>
    </nav>
  );
}

/* ===== 成績（チーム②とあなたの三重の輪）===== */

export type ResultPeriod = "day" | "week" | "month";

export function useTeamResults(date: string) {
  const [data, setData] = useState<TeamResults | null>(null);
  const [error, setError] = useState("");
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
  return { data, error };
}

export function periodLabelOf(data: TeamResults | null, period: ResultPeriod) {
  return period === "day" ? "今日" : period === "week" ? data?.weekRangeLabel ?? "" : data?.monthLabel ?? "";
}

/** 内訳の色（ホームのどこでも同じ）：契約＝オレンジ、掲載のみ＝金、アポ獲得＝青、キック＝灰色 */
const PARTS = [
  { key: "contract", label: "契約", bg: "bg-main", stroke: "stroke-main" },
  { key: "listingOnly", label: "掲載のみ", bg: "bg-listing", stroke: "stroke-listing" },
  { key: "appointment", label: "アポ獲得", bg: "bg-appo", stroke: "stroke-appo" },
  { key: "kick", label: "キック", bg: "bg-kick", stroke: "stroke-kick" },
] as const;

const SHORT: Record<(typeof PARTS)[number]["key"], string> = {
  contract: "契約",
  listingOnly: "掲載",
  appointment: "アポ",
  kick: "キック",
};

function headline(r: TeamMemberResult) {
  const p = PARTS.find((x) => r[x.key] > 0);
  return p ? `${SHORT[p.key]}${r[p.key]}` : "0";
}

function Legend() {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-medium text-sub" aria-hidden="true">
      {PARTS.map((p) => (
        <li key={p.key} className="flex items-center gap-1">
          <span className={`h-2 w-2 rounded-full ${p.bg}`} />
          {p.label}
        </li>
      ))}
    </ul>
  );
}

export function PeriodTabs({ period, onChange }: { period: ResultPeriod; onChange: (p: ResultPeriod) => void }) {
  return (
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
          onClick={() => onChange(t.id)}
          className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${
            period === t.id ? "bg-surface text-main-text shadow-card" : "text-sub"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

const COLLAPSED = 5;
const MEDALS = ["🥇", "🥈", "🥉"];

/** チーム成績（②）：1人1行、棒の中を契約・掲載・アポ・キックの色で分ける */
export function TeamBarsCard({
  uid,
  data,
  error,
  period,
  onPeriod,
  twoColumns = false,
  className = "",
}: {
  uid: string;
  data: TeamResults | null;
  error: string;
  period: ResultPeriod;
  onPeriod: (p: ResultPeriod) => void;
  /** 横長の画面：2列に分けて並べる */
  twoColumns?: boolean;
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const rows: TeamMemberResult[] = data ? data[period] : [];
  const max = Math.max(1, ...rows.map((r) => r.total));
  const limit = twoColumns ? 6 : COLLAPSED;
  const visible = showAll ? rows : rows.slice(0, limit);
  const mine = rows.find((r) => r.uid === uid) ?? null;
  const extraMine = !showAll && mine && !visible.includes(mine) ? mine : null;
  const list = extraMine ? [...visible, extraMine] : visible;

  return (
    <HomeCard
      tone="accent"
      title="チーム成績"
      icon={Crown}
      className={className}
      right={<PeriodTabs period={period} onChange={onPeriod} />}
    >
      {error ? (
        <p className="mt-3 text-xs font-medium text-error-text">{error}</p>
      ) : !data ? (
        <div className="mt-3 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="gurupo-skeleton h-9 rounded-control" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-xs font-medium text-sub">この期間の成績はまだありません。</p>
      ) : (
        <>
          <ol
            className={`mt-2 ${twoColumns ? "grid grid-flow-col grid-rows-3 gap-x-7" : ""}`}
            aria-label={`チームの順位（${periodLabelOf(data, period)}）`}
          >
            {list.map((r, i) => {
              const isMe = r.uid === uid;
              return (
                <li
                  key={r.uid}
                  className={`flex min-h-[44px] items-center gap-2.5 ${
                    isMe ? "-mx-2 rounded-xl bg-main-soft/60 px-2" : ""
                  } ${i > 0 && !isMe ? "border-t border-line" : ""}`}
                >
                  <span className="w-5 shrink-0 text-center text-sm tabular-nums text-sub" aria-label={`${r.rank}位`}>
                    {r.rank <= 3 ? MEDALS[r.rank - 1] : r.rank}
                  </span>
                  <span className="w-16 shrink-0 truncate text-sm font-medium text-ink">{isMe ? "あなた" : r.name}</span>
                  <span
                    className="flex h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-2"
                    title={`契約${r.contract}・掲載${r.listingOnly}・アポ${r.appointment}・キック${r.kick}`}
                  >
                    {PARTS.map((p) =>
                      r[p.key] > 0 ? (
                        <span key={p.key} className={`h-full ${p.bg}`} style={{ width: `${(r[p.key] / max) * 100}%` }} />
                      ) : null
                    )}
                  </span>
                  <span className={`w-14 shrink-0 text-right text-xs tabular-nums ${r.rank === 1 ? "font-bold text-ink" : "text-sub"}`}>
                    {headline(r)}
                  </span>
                </li>
              );
            })}
          </ol>
          {rows.length > limit && (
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
          <Legend />
        </>
      )}
    </HomeCard>
  );
}

/** あなたの成績：契約・掲載・アポの三重の輪（いちばん多い人を満杯として比べる）と順位 */
export function MyResultsCard({
  uid,
  data,
  period,
  icon,
  className = "",
}: {
  uid: string;
  data: TeamResults | null;
  period: ResultPeriod;
  icon?: LucideIcon;
  className?: string;
}) {
  const rows: TeamMemberResult[] = data ? data[period] : [];
  const mine = rows.find((r) => r.uid === uid) ?? null;
  const top = rows[0] ?? null;
  const gap = top && mine && top.uid !== uid ? top.contract - mine.contract : 0;
  const rings = [
    { key: "contract", r: 40, stroke: "stroke-main" },
    { key: "listingOnly", r: 28, stroke: "stroke-listing" },
    { key: "appointment", r: 16, stroke: "stroke-appo" },
  ] as const;
  const message = !data
    ? "読み込んでいます…"
    : !mine
    ? "この期間の成績はまだありません。"
    : mine.rank === 1
    ? "🎉 いま1位です"
    : gap > 0
    ? `🔥 1位まで 契約${gap}件`
    : "🔥 1位まで あと少し";
  return (
    <HomeCard
      tone="listing"
      title="あなたの成績"
      icon={icon}
      className={className}
      right={<span className="text-xs font-medium text-sub">{periodLabelOf(data, period)}</span>}
    >
      <div className="mt-2 flex items-center gap-4">
        <svg viewBox="0 0 96 96" className="h-24 w-24 shrink-0" aria-hidden="true">
          {rings.map((g) => {
            const c = 2 * Math.PI * g.r;
            const most = Math.max(1, ...rows.map((x) => x[g.key]));
            const v = mine ? mine[g.key] : 0;
            const len = v > 0 ? Math.max(0.04, v / most) * c : 0;
            return (
              <g key={g.key}>
                <circle cx="48" cy="48" r={g.r} fill="none" strokeWidth="9" className="stroke-surface-2" />
                {len > 0 && (
                  <circle
                    cx="48"
                    cy="48"
                    r={g.r}
                    fill="none"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${len} ${c}`}
                    transform="rotate(-90 48 48)"
                    className={g.stroke}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <div className="min-w-0">
          <p className="text-[30px] leading-none font-bold tabular-nums text-ink">
            {mine ? mine.rank : "—"}
            <span className="ml-0.5 text-sm font-semibold text-sub">位</span>
            {rows.length > 0 && <span className="ml-1.5 text-xs font-medium text-sub">{rows.length}人中</span>}
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs font-medium text-sub">
            {PARTS.slice(0, 3).map((p) => (
              <li key={p.key} className="flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${p.bg}`} />
                {SHORT[p.key]} {mine ? mine[p.key] : 0}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-xs font-medium text-sub">{message}</p>
        </div>
      </div>
    </HomeCard>
  );
}

/** 成績の推移（横長の画面だけ）：週ごとの積み上げの柱 */
export function TrendCard({ points, icon, className = "" }: { points: TrendPoint[]; icon?: LucideIcon; className?: string }) {
  const shown = points.slice(-4);
  const max = Math.max(1, ...shown.map((p) => p.contract + p.appointment + p.kick));
  const parts = [
    { key: "contract", bg: "bg-main" },
    { key: "appointment", bg: "bg-appo" },
    { key: "kick", bg: "bg-kick" },
  ] as const;
  return (
    <HomeCard tone="listing" title="成績の推移" icon={icon} className={className} right={<span className="text-xs font-medium text-sub">週ごと</span>}>
      {shown.length === 0 ? (
        <p className="mt-3 text-xs font-medium text-sub">まだ記録がありません。</p>
      ) : (
        <>
          <div className="mt-3 flex h-28 items-end justify-around border-b border-line" aria-hidden="true">
            {shown.map((p) => (
              <div key={p.label} className="flex w-8 flex-col-reverse overflow-hidden rounded-t-[7px] rounded-b-[3px]">
                {parts.map((x) =>
                  p[x.key] > 0 ? <span key={x.key} className={x.bg} style={{ height: `${(p[x.key] / max) * 104}px` }} /> : null
                )}
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-around text-[11px] font-medium text-sub">
            {shown.map((p, i) => (
              <span key={p.label} className={i === shown.length - 1 ? "font-bold text-main-text" : ""}>
                {i === shown.length - 1 ? "今週" : p.label}
              </span>
            ))}
          </div>
          <p className="sr-only">
            {shown.map((p) => `${p.label}：契約${p.contract}・アポ${p.appointment}・キック${p.kick}`).join("、")}
          </p>
        </>
      )}
    </HomeCard>
  );
}

/* ===== タスクの丸いチェック ===== */
export function RoundCheck({ done }: { done: boolean }) {
  return done ? (
    <span className="gurupo-check-pop flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-main text-on-main">
      <Check className="h-3.5 w-3.5" strokeWidth={3} />
    </span>
  ) : (
    <span className="h-[22px] w-[22px] shrink-0 rounded-full border-[1.5px] border-line-strong" />
  );
}

/* ===== 時間割の色と「1日の目盛り」（横長の画面）===== */

export type SlotTone = "main" | "accent" | "appo" | "contract" | "error";

export const SLOT_TONE: Record<SlotTone, { dot: string; soft: string; text: string }> = {
  main: { dot: "bg-main", soft: "bg-main-soft", text: "text-main-text" },
  accent: { dot: "bg-accent", soft: "bg-accent-soft", text: "text-accent-text" },
  appo: { dot: "bg-appo", soft: "bg-appo-soft", text: "text-appo-text" },
  contract: { dot: "bg-contract", soft: "bg-contract-soft", text: "text-contract-text" },
  error: { dot: "bg-error", soft: "bg-error-soft", text: "text-error-text" },
};

type DaySlot = { key: string; time: string; title: string; sub: string; tone: SlotTone; onClick: () => void };

const HOUR_PX = 40;

/**
 * 9時〜20時（予定がはみ出すときは広げる）の目盛りに、予定を1時間の長さで置く。
 * 重なる予定は横に分けて並べる。時刻のないもの（返事待ちなど）は上にまとめる。
 */
export function HomeDayView<T extends DaySlot>({
  timed,
  untimed,
  nowMin,
  minutesOf,
}: {
  timed: T[];
  untimed: T[];
  /** 今の時刻（分）。今日でなければ null */
  nowMin: number | null;
  minutesOf: (s: T) => number;
}) {
  const mins = timed.map(minutesOf);
  const startH = Math.min(9, ...mins.map((m) => Math.floor(m / 60)));
  const endH = Math.max(20, ...mins.map((m) => Math.ceil((m + 60) / 60)));
  const hours = Array.from({ length: endH - startH + 1 }, (_, i) => startH + i);
  const top = (m: number) => ((m - startH * 60) / 60) * HOUR_PX;

  // 重なりの組ごとに、横の列を割り当てる
  const placed: { s: T; m: number; lane: number; lanes: number }[] = [];
  let cluster: { s: T; m: number; lane: number; lanes: number }[] = [];
  let clusterEnd = -1;
  const flush = () => {
    const n = Math.max(1, ...cluster.map((c) => c.lane + 1));
    cluster.forEach((c) => (c.lanes = n));
    placed.push(...cluster);
    cluster = [];
  };
  timed.forEach((s) => {
    const m = minutesOf(s);
    if (m >= clusterEnd && cluster.length > 0) flush();
    const used = new Set(cluster.filter((c) => c.m + 60 > m).map((c) => c.lane));
    let lane = 0;
    while (used.has(lane)) lane++;
    cluster.push({ s, m, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, m + 60);
  });
  if (cluster.length > 0) flush();

  return (
    <div className="mt-2">
      {untimed.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5" aria-label="時刻の決まっていないもの">
          {untimed.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                onClick={s.onClick}
                className={`flex min-h-[36px] max-w-full items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${SLOT_TONE[s.tone].soft} ${SLOT_TONE[s.tone].text}`}
              >
                <span className="truncate">{s.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative" style={{ height: (endH - startH) * HOUR_PX + 8 }}>
        {hours.map((h) => (
          <div key={h} className="absolute inset-x-0 border-t border-line" style={{ top: top(h * 60) }}>
            <span className="absolute -top-2 left-0 bg-surface pr-1.5 text-[11px] tabular-nums text-sub">{h}:00</span>
          </div>
        ))}
        <ol aria-label="時刻のある予定">
          {placed.map(({ s, m, lane, lanes }) => (
            <li
              key={s.key}
              className="absolute"
              style={{
                top: top(m) + 1,
                height: HOUR_PX - 3,
                left: `calc(44px + (100% - 48px) * ${lane / lanes})`,
                width: `calc((100% - 48px) / ${lanes} - 3px)`,
              }}
            >
              <button
                type="button"
                onClick={s.onClick}
                className={`flex h-full w-full items-center gap-2 overflow-hidden rounded-[10px] px-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] ${SLOT_TONE[s.tone].soft}`}
              >
                <span className="truncate text-[13px] font-semibold text-ink">{s.title}</span>
                <span className={`shrink-0 truncate text-xs tabular-nums ${SLOT_TONE[s.tone].text}`}>
                  {s.time}
                  {s.sub ? `・${s.sub}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {nowMin !== null && nowMin >= startH * 60 && nowMin <= endH * 60 && (
          <div aria-hidden="true" className="absolute right-0 left-[38px] border-t-2 border-main" style={{ top: top(nowMin) }}>
            <span className="absolute -top-[5px] -left-1 h-2 w-2 rounded-full bg-main" />
          </div>
        )}
      </div>
    </div>
  );
}

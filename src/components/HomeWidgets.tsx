import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchTeamResults, shiftDateString, type TeamResults } from "../services/homeDataService";
import type { TeamMemberResult } from "../lib/teamResults";
import type { TrendPoint } from "./KpiTrendChart";

/* =====================================================================
   ホームの部品（ホームだけの色 hm-*。利用者が画像で決めた形）
   白いカード（角丸20px・うすい影・枠線なし）。Q案の飾り（上の薄い色・右下の大きなアイコン・丸い札）は使わない。
   動き（transform）は使わない。
   ===================================================================== */

const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

/** 画面の向きごとの並べ方：sp＝スマホ縦、sl＝スマホ横、ip＝iPad縦、il＝iPad横・PC */
export type HomeMode = "sp" | "sl" | "ip" | "il";

function readMode(): HomeMode {
  if (typeof window === "undefined") return "sp";
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w > h && h <= 500) return "sl";
  if (w >= 1024) return "il";
  if (w >= 768) return "ip";
  return "sp";
}

export function useHomeMode(): HomeMode {
  const [mode, setMode] = useState<HomeMode>(readMode);
  useEffect(() => {
    const on = () => setMode(readMode());
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
    };
  }, []);
  return mode;
}

/** ホームの白いカード（見出しは文字だけ） */
export function HomeCard({
  title,
  right,
  className = "",
  children,
  label,
}: {
  title: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
  /** 読み上げ用の名前（省くと title） */
  label?: string;
}) {
  return (
    <section aria-label={label ?? title} className={`rounded-card bg-surface p-5 shadow-hm ${className}`}>
      <div className="flex min-h-[28px] items-center justify-between gap-2">
        <h2 className="hm-h text-[16px] text-ink">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

/** カードにしない欄（見出しと右の小さな文字だけ。中身は地に直接並べる） */
export function HomeSection({
  title,
  right,
  className = "",
  children,
  label,
}: {
  title: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <section aria-label={label ?? title} className={className}>
      <div className="flex min-h-[28px] items-center justify-between gap-2 px-1">
        <h2 className="hm-h text-[16px] text-ink">{title}</h2>
        {typeof right === "string" ? <span className="hm-note text-[12px]">{right}</span> : right}
      </div>
      {children}
    </section>
  );
}

/* ===== 週の日付（7日を横に。選んだ日は主な色の角丸に白い数字、予定のある日は下に点） ===== */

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
  dots,
}: {
  selectedDate: string;
  todayStr: string;
  onSelect: (date: string) => void;
  /** 予定のある日 */
  dots?: ReadonlySet<string>;
}) {
  const days = [-3, -2, -1, 0, 1, 2, 3].map((n) => shiftDateString(selectedDate, n));
  const arrow = `hidden h-11 w-8 shrink-0 items-center justify-center rounded-full text-sub ${TAP} active:bg-surface-2 trw:flex`;
  return (
    <nav aria-label="日付を選ぶ" className="flex items-center">
      <button type="button" aria-label="前の週へ" onClick={() => onSelect(shiftDateString(selectedDate, -7))} className={arrow}>
        <ChevronLeft className="h-4 w-4" />
      </button>
      {days.map((d) => {
        const on = d === selectedDate;
        const isToday = d === todayStr;
        const has = dots?.has(d) ?? false;
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            aria-label={`${mdLabel(d)}${isToday ? "（今日）" : ""}${has ? "・予定あり" : ""}`}
            onClick={() => onSelect(d)}
            className={`flex min-h-[72px] min-w-0 flex-1 flex-col items-center ${TAP}`}
          >
            <span
              className={`flex h-[58px] w-full max-w-[44px] flex-col items-center justify-center gap-0.5 rounded-[14px] ${
                on ? "bg-main text-on-main" : isToday ? "text-main" : "text-ink"
              }`}
            >
              <span className={`text-[11px] ${on ? "" : isToday ? "" : "text-sub"}`}>{weekdayOf(d)}</span>
              <span className={`text-[19px] leading-none tabular-nums ${on ? "font-[500]" : "hm-num-s"}`}>{Number(d.slice(8))}</span>
            </span>
            <span aria-hidden="true" className={`mt-1.5 h-1 w-1 rounded-full ${has ? "bg-main" : ""}`} />
          </button>
        );
      })}
      <button type="button" aria-label="次の週へ" onClick={() => onSelect(shiftDateString(selectedDate, 7))} className={arrow}>
        <ChevronRight className="h-4 w-4" />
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

/** 内訳の色（ホームのどこでも同じ）：契約＝主な色、掲載＝その2番目、アポ＝3番目、キック＝灰色 */
const PARTS = [
  { key: "contract", label: "契約", bg: "bg-main" },
  { key: "listingOnly", label: "掲載", bg: "bg-listing" },
  { key: "appointment", label: "アポ", bg: "bg-appo" },
  { key: "kick", label: "キック", bg: "bg-kick" },
] as const;

function Legend() {
  return (
    <ul className="hm-note mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[12px]" aria-hidden="true">
      {PARTS.map((p) => (
        <li key={p.key} className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${p.bg}`} />
          {p.label}
        </li>
      ))}
    </ul>
  );
}

export function PeriodTabs({ period, onChange }: { period: ResultPeriod; onChange: (p: ResultPeriod) => void }) {
  return (
    <div role="tablist" aria-label="成績の期間" className="flex shrink-0 rounded-full bg-hm-bg p-0.5">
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
          className={`min-h-[44px] rounded-full px-3 text-[12px] ${TAP} ${period === t.id ? "hm-h bg-surface text-ink shadow-hm" : "text-sub"}`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

const COLLAPSED = 5;

/** チーム成績：1人1行、棒の中を契約・掲載・アポ・キックで分け、右に合計 */
export function TeamBarsCard({
  uid,
  data,
  error,
  period,
  onPeriod,
  className = "",
}: {
  uid: string;
  data: TeamResults | null;
  error: string;
  period: ResultPeriod;
  onPeriod: (p: ResultPeriod) => void;
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const rows: TeamMemberResult[] = data ? data[period] : [];
  const max = Math.max(1, ...rows.map((r) => r.total));
  const visible = showAll ? rows : rows.slice(0, COLLAPSED);
  const mine = rows.find((r) => r.uid === uid) ?? null;
  const extraMine = !showAll && mine && !visible.includes(mine) ? mine : null;
  const list = extraMine ? [...visible, extraMine] : visible;

  return (
    <HomeCard title="チーム成績" className={className} right={<PeriodTabs period={period} onChange={onPeriod} />}>
      {error ? (
        <p className="mt-3 text-[13px] text-error-text">{error}</p>
      ) : !data ? (
        <div className="mt-3 space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="gurupo-skeleton h-9 rounded-control" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p className="hm-note mt-3 text-[13px]">この期間の成績はまだありません。</p>
      ) : (
        <>
          <p className="hm-note mt-0.5 text-[12px]">{periodLabelOf(data, period)}</p>
          <ol className="mt-1" aria-label={`チームの順位（${periodLabelOf(data, period)}）`}>
            {list.map((r) => {
              const isMe = r.uid === uid;
              return (
                <li key={r.uid} className="flex min-h-[38px] items-center gap-2.5">
                  <span className="hm-note w-4 shrink-0 text-center text-[12px] tabular-nums" aria-label={`${r.rank}位`}>
                    {r.rank}
                  </span>
                  <span className={`w-16 shrink-0 truncate text-[14px] text-ink ${isMe ? "hm-h" : ""}`}>{isMe ? "あなた" : r.name}</span>
                  <span
                    className="flex h-2 min-w-0 flex-1 overflow-hidden rounded-[2px] bg-surface-2"
                    title={`契約${r.contract}・掲載${r.listingOnly}・アポ${r.appointment}・キック${r.kick}`}
                  >
                    {PARTS.map((p) =>
                      r[p.key] > 0 ? (
                        <span key={p.key} className={`gurupo-bar-grow h-full ${p.bg}`} style={{ width: `${(r[p.key] / max) * 100}%` }} />
                      ) : null
                    )}
                  </span>
                  <span className="hm-num-s w-8 shrink-0 text-right text-[15px] text-ink">{r.total}</span>
                </li>
              );
            })}
          </ol>
          {rows.length > COLLAPSED && (
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => setShowAll((v) => !v)}
              className={`mt-1 flex min-h-[44px] w-full items-center justify-center gap-1 border-t border-line text-[12px] text-ink ${TAP} active:bg-hm-bg`}
            >
              {showAll ? "閉じる" : `全員（${rows.length}人）を見る`}
              <ChevronDown className={`h-4 w-4 text-sub ${showAll ? "rotate-180" : ""}`} />
            </button>
          )}
          <Legend />
        </>
      )}
    </HomeCard>
  );
}

/** あなたの順位の1行（◯月の目標のカードの下に出す） */
export function myRankLine(data: TeamResults | null, uid: string): string {
  const rows: TeamMemberResult[] = data ? data.month : [];
  const mine = rows.find((r) => r.uid === uid) ?? null;
  if (!data || !mine) return "";
  const top = rows[0] ?? null;
  const gap = top && top.uid !== uid ? top.contract - mine.contract : 0;
  const msg = mine.rank === 1 ? "いま1位です" : gap > 0 ? `1位まで 契約${gap}件` : "1位まで あと少し";
  return `チームで ${mine.rank}位（${rows.length}人中）・${msg}`;
}

/** 成績の推移：週ごとの積み上げの柱 */
export function TrendCard({ points, className = "" }: { points: TrendPoint[]; className?: string }) {
  const shown = points.slice(-4);
  const max = Math.max(1, ...shown.map((p) => p.contract + p.appointment + p.kick));
  const parts = [
    { key: "contract", bg: "bg-main" },
    { key: "appointment", bg: "bg-appo" },
    { key: "kick", bg: "bg-kick" },
  ] as const;
  return (
    <HomeCard title="成績の推移" className={className} right={<span className="hm-note text-[12px]">週ごと</span>}>
      {shown.length === 0 ? (
        <p className="hm-note mt-3 text-[13px]">まだ記録がありません。</p>
      ) : (
        <>
          <div className="mt-3 flex h-28 items-end justify-around border-b border-line" aria-hidden="true">
            {shown.map((p) => (
              <div key={p.label} className="flex w-8 flex-col-reverse overflow-hidden rounded-t-[4px]">
                {parts.map((x) =>
                  p[x.key] > 0 ? <span key={x.key} className={x.bg} style={{ height: `${(p[x.key] / max) * 104}px` }} /> : null
                )}
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-around text-[12px] text-sub">
            {shown.map((p, i) => (
              <span key={p.label} className={i === shown.length - 1 ? "hm-h text-ink" : "hm-note"}>
                {i === shown.length - 1 ? "今週" : p.label}
              </span>
            ))}
          </div>
          <ul className="hm-note mt-3 flex flex-wrap gap-x-3.5 gap-y-1 text-[12px]" aria-hidden="true">
            <li className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-main" />契約</li>
            <li className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-appo" />アポ</li>
            <li className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-kick" />キック</li>
          </ul>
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

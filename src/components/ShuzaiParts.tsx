/**
 * 取材タブ（取材予定・取材一覧）の見た目の部品。
 * 色は .shz-theme の中の名前（bg-surface＝白・bg-surface-2＝選んでいない面・bg-ink＝黒）で使う。
 * 動きは付けない（輪と棒が伸びるだけ）。押したときは背景がすぐ変わるだけ。
 */
import type { ReactNode } from "react";
import { ChevronRight, Search } from "lucide-react";
import type { FlowBar, WeekDay } from "../lib/shuzaiView";

const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

/** 丸い切り替え「取材予定 件数｜取材一覧 件数」 */
export function ShzSwitch({
  tab,
  onTab,
  scheduledCount,
  recordCount,
}: {
  tab: "scheduled" | "records";
  onTab: (t: "scheduled" | "records") => void;
  scheduledCount: number;
  recordCount: number;
}) {
  const items = [
    { id: "scheduled" as const, label: "取材予定", count: scheduledCount },
    { id: "records" as const, label: "取材一覧", count: recordCount },
  ];
  return (
    <div role="tablist" aria-label="取材タブの切り替え" className="flex flex-wrap gap-2">
      {items.map((t) => {
        const on = tab === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onTab(t.id)}
            className={`flex min-h-[44px] items-center gap-2 rounded-full px-5 text-sm shz-h ${TAP} ${
              on ? "bg-ink text-white" : "bg-surface-2 text-sub active:bg-line"
            }`}
          >
            <span className="whitespace-nowrap">{t.label}</span>
            <span className={`shz-num-s text-[13px] ${on ? "text-white/70" : "text-sub"}`}>{t.count}</span>
          </button>
        );
      })}
    </div>
  );
}

/** 週のカレンダー（7日）。選んだ日は黒い角丸、取材のある日は下に点 */
export function ShzWeek({
  days,
  selected,
  marked,
  onPick,
}: {
  days: WeekDay[];
  selected: string;
  marked: ReadonlySet<string>;
  onPick: (ymd: string) => void;
}) {
  return (
    <div className="grid grid-cols-7 gap-1" role="group" aria-label="日付を選ぶ">
      {days.map((d) => {
        const on = d.ymd === selected;
        const has = marked.has(d.ymd);
        return (
          <button
            key={d.ymd}
            type="button"
            aria-pressed={on}
            aria-label={`${d.day}日（${d.wd}）${has ? "・取材あり" : ""}`}
            onClick={() => onPick(d.ymd)}
            className={`flex min-h-[72px] flex-col items-center pb-1.5 ${TAP}`}
          >
            <span
              className={`flex w-full max-w-[72px] flex-col items-center rounded-[18px] py-2 ${
                on ? "bg-ink text-white" : "text-ink active:bg-surface-2"
              }`}
            >
              <span className={`text-[12px] ${on ? "text-white/80" : "text-sub"}`}>{d.wd}</span>
              <span className="shz-num-s mt-0.5 text-[20px] leading-tight">{d.day}</span>
            </span>
            <span aria-hidden="true" className={`mt-1 h-[5px] w-[5px] rounded-full ${has ? "bg-ink" : "bg-transparent"}`} />
          </button>
        );
      })}
    </div>
  );
}

export type ShzPlanItem = {
  key: string;
  /** 左の時刻（「16:00」「19 火　11:00」「時刻未定」） */
  time: string;
  /** 時刻の右（「あと2時間」） */
  remain?: string;
  /** 予定時刻を過ぎているときの札 */
  late?: boolean;
  /** 次の取材（大きい白いカード） */
  big?: boolean;
  name: string;
  unnamed?: boolean;
  address?: string;
  /** 「担当 ◯◯ ・ はじめての取材」 */
  sub: string;
  routeHref?: string;
  onPick: () => void;
};

/** 時間の線（左に縦線と丸、横に時刻）。次の取材だけ大きい白いカード、ほかは薄い小さなカード */
export function ShzTimeline({ items }: { items: ShzPlanItem[] }) {
  return (
    <ol className="space-y-5">
      {items.map((it, i) => (
        <li key={it.key} className="relative pl-8">
          {i < items.length - 1 && (
            <span aria-hidden="true" className="absolute bottom-[-24px] left-[6px] top-[10px] w-px bg-ink" />
          )}
          <span
            aria-hidden="true"
            className={`absolute left-0 top-[5px] h-[13px] w-[13px] rounded-full border border-ink ${it.big ? "bg-ink" : "bg-canvas"}`}
          />
          <div className="flex items-baseline justify-between gap-2">
            <p className="shz-num-s text-[17px] text-ink">{it.time}</p>
            <span className="flex shrink-0 items-center gap-1.5">
              {it.late && (
                <span className="rounded-badge bg-warning-soft px-2 py-0.5 text-[12px] text-warning-text">予定時刻を過ぎています</span>
              )}
              {it.remain && <span className="shz-note text-[13px]">{it.remain}</span>}
            </span>
          </div>
          {it.big ? (
            <div className="mt-2.5 rounded-[6px] bg-surface p-5">
              <p className={`shz-name line-clamp-2 break-words text-[19px] leading-snug ${it.unnamed ? "text-sub" : "text-ink"}`}>{it.name}</p>
              {it.address && <p className="shz-note mt-2 break-words text-[13px]">{it.address}</p>}
              <p className="shz-note mt-1 text-[13px]">{it.sub}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                {it.routeHref ? (
                  <a
                    href={it.routeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`shz-h flex min-h-[44px] items-center text-[14px] text-ink underline underline-offset-[6px] ${TAP}`}
                  >
                    経路を見る
                  </a>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={it.onPick}
                  className="shz-h min-h-[48px] shrink-0 rounded-full bg-ink px-7 text-[15px] text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                >
                  取材を始める
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={it.onPick}
              className={`mt-2.5 flex min-h-[64px] w-full items-center gap-3 rounded-[6px] bg-surface/60 px-5 py-3 text-left active:bg-surface ${TAP}`}
            >
              <span className="min-w-0 flex-1">
                <span className={`shz-name line-clamp-2 break-words text-[15px] leading-snug ${it.unnamed ? "text-sub" : "text-ink"}`}>{it.name}</span>
                <span className="shz-note mt-0.5 block text-[12px]">{it.sub}</span>
              </span>
              <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-sub" strokeWidth={1.5} />
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}

/** 見出しの行（左に見出し、右に小さな説明） */
export function ShzHead({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="shz-h text-[17px] text-ink">{title}</h2>
      {right ? <span className="shz-note shrink-0 text-[13px]">{right}</span> : null}
    </div>
  );
}

/** 丸い検索の欄 */
export function ShzSearch({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <Search aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-sub" strokeWidth={1.5} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-h-[48px] w-full rounded-full bg-surface-2 pl-12 pr-5 text-sm text-ink placeholder:text-sub focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      />
    </div>
  );
}

/** 数字のタイル4つ */
export function ShzTiles({ items }: { items: { label: string; value: string; unit: string }[] }) {
  return (
    <div className="shz-tiles">
      {items.map((k) => (
        <div key={k.label} className="shz-tile flex flex-col justify-center rounded-[6px] bg-surface px-4 py-3.5">
          <p className="shz-note text-[12px]">{k.label}</p>
          <p className="mt-1 flex items-baseline gap-1 text-ink">
            <span className="shz-num text-[34px] leading-none">{k.value}</span>
            {k.unit && <span className="shz-note text-[12px]">{k.unit}</span>}
          </p>
        </div>
      ))}
    </div>
  );
}

/** 点数の流れ（古い順に左から黒い棒。棒の上に点数、下に月/日） */
export function ShzFlow({ bars }: { bars: FlowBar[] }) {
  if (bars.length === 0) return null;
  return (
    <section className="flex h-full flex-col rounded-[6px] bg-surface px-4 py-4" aria-label="点数の流れ">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="shz-h text-[15px] text-ink">点数の流れ</h2>
        <span className="shz-note text-[12px]">最近の5件</span>
      </div>
      <div className="mt-6 flex flex-1 flex-col justify-end">
        <div className="shz-flow-bars flex items-end border-b border-ink">
          {bars.map((b) => (
            <div key={b.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <span className="shz-num-s mb-1 text-[13px] text-ink">{b.score}</span>
              <span
                aria-hidden="true"
                className="gurupo-bar-grow-y block w-[46%] max-w-[64px] bg-ink"
                style={{ height: `${Math.max(2, Math.min(100, b.score)) * 0.78}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex">
          {bars.map((b) => (
            <span key={b.id} className="shz-note min-w-0 flex-1 text-center text-[12px] tabular-nums">{b.md}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 「Claudeで解析して取り込む」の白いカード */
export function ShzImportCard({ onClick }: { onClick: () => void }) {
  return (
    <section className="flex h-full items-center gap-3 rounded-[6px] bg-surface px-4 py-4">
      <div className="min-w-0 flex-1">
        <p className="shz-h text-[14px] text-ink">Claudeで解析して取り込む</p>
        <p className="shz-note mt-0.5 text-[12px]">文字起こしを貼って取り込む</p>
      </div>
      <button
        type="button"
        onClick={onClick}
        className="shz-h min-h-[48px] shrink-0 rounded-full bg-ink px-5 text-[14px] text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
      >
        取り込む
      </button>
    </section>
  );
}

/** 絞り込みの丸い札 */
export function ShzPills<T extends string>({ items, value, onChange }: { items: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="gurupo-hscroll flex gap-2 overflow-x-auto" role="group" aria-label="絞り込み">
      {items.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={value === t}
          onClick={() => onChange(t)}
          className={`shz-h min-h-[44px] shrink-0 rounded-full px-5 text-[13px] ${TAP} ${
            value === t ? "bg-ink text-white" : "bg-surface-2 text-sub active:bg-line"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/** 細い線の輪と点数（なければ「—」） */
export function ShzRing({ score, size = 44 }: { score: number | null; size?: number }) {
  const stroke = 1.5;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const c = size / 2;
  const pct = score == null ? 0 : Math.max(0, Math.min(100, score));
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={score == null ? "点数なし" : `${score}/100点`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--color-shz-line)" strokeWidth={stroke} />
        {score != null && (
          <circle
            className="gurupo-ring-draw"
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke="var(--color-shz-ink)"
            strokeWidth={stroke}
            strokeDasharray={len}
            strokeDashoffset={len * (1 - pct / 100)}
            transform={`rotate(-90 ${c} ${c})`}
            style={{ ["--ring-len" as string]: `${len}` }}
          />
        )}
      </svg>
      <span className="shz-num-s absolute inset-0 flex items-center justify-center text-[15px] text-ink">
        {score == null ? "—" : score}
      </span>
    </span>
  );
}

export type ShzBadge = { text: string; tone: "plain" | "warn" | "error" };
export type ShzRecRow = {
  id: string;
  disabled: boolean;
  title: string;
  /** 「12/18 15:15」 */
  when: string;
  time: string;
  owner: string;
  /** 結果（「掲載のみ」「再対応：12/20」）。なければ空 */
  outcome: string;
  /** 取り込み前・期限切れ・店舗未設定 */
  badges: ShzBadge[];
  taskDone: number;
  taskAll: number;
  score: number | null;
  onOpen: () => void;
};

const BADGE_TONE: Record<ShzBadge["tone"], string> = {
  plain: "bg-canvas text-ink",
  warn: "bg-warning-soft text-warning-text",
  error: "bg-error-soft text-error-text",
};
function Badge({ b }: { b: ShzBadge }) {
  return <span className={`whitespace-nowrap rounded-badge px-2 py-0.5 text-[12px] ${BADGE_TONE[b.tone]}`}>{b.text}</span>;
}

/** 一覧（スマホ）：カードにせず細い区切り線で並べる */
export function ShzRecRows({ rows }: { rows: ShzRecRow[] }) {
  return (
    <ul className="border-t border-line">
      {rows.map((r) => (
        <li key={r.id} className="border-b border-line">
          <button
            type="button"
            disabled={r.disabled}
            onClick={r.onOpen}
            className={`flex min-h-[64px] w-full items-center gap-3 px-0.5 py-3.5 text-left active:bg-surface/60 disabled:opacity-80 ${TAP}`}
          >
            <span className="min-w-0 flex-1">
              <span className="shz-name line-clamp-2 break-words text-[16px] leading-snug text-ink">{r.title}</span>
              <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="shz-note text-[13px] tabular-nums">
                  {r.when}
                  {r.owner ? ` ・ ${r.owner}` : ""}
                </span>
                {r.outcome && <span className="text-[13px] text-ink">{r.outcome}</span>}
                {r.badges.map((b) => (
                  <Badge key={b.text} b={b} />
                ))}
              </span>
            </span>
            <ShzRing score={r.score} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** 一覧（iPad・PC）：日付で区切った表 */
export function ShzRecTable({ groups }: { groups: { ymd: string; label: string; rows: ShzRecRow[] }[] }) {
  const cols =
    "grid items-center gap-x-4 grid-cols-[56px_minmax(0,1.7fr)_minmax(0,1.4fr)_132px_52px] lg:grid-cols-[56px_minmax(0,1.5fr)_minmax(0,0.9fr)_minmax(0,1.5fr)_132px_52px]";
  return (
    <div className="rounded-[6px] bg-surface px-5 pb-2 pt-1" role="table" aria-label="取材一覧">
      <div role="row" className={`${cols} shz-note border-b border-ink py-3 text-[12px]`}>
        <span role="columnheader">時刻</span>
        <span role="columnheader">店名</span>
        <span role="columnheader" className="hidden lg:block">担当</span>
        <span role="columnheader">結果</span>
        <span role="columnheader">タスク</span>
        <span role="columnheader" className="text-right">点数</span>
      </div>
      {groups.map((g) => (
        <div key={g.ymd} role="rowgroup">
          <div className="flex items-baseline justify-between border-b border-line pb-2 pt-5">
            <span className="shz-num-s text-[16px] text-ink">{g.label}</span>
            <span className="shz-note text-[12px]">{g.rows.length}件</span>
          </div>
          {g.rows.map((r, i) => (
            <button
              key={r.id}
              type="button"
              role="row"
              disabled={r.disabled}
              onClick={r.onOpen}
              className={`${cols} min-h-[60px] w-full py-2.5 text-left active:bg-canvas disabled:opacity-80 ${TAP} ${
                i < g.rows.length - 1 ? "border-b border-shz-line-soft" : ""
              }`}
            >
              <span role="cell" className="shz-num-s text-[13px] text-sub">{r.time}</span>
              <span role="cell" className="min-w-0">
                <span className="shz-name line-clamp-2 break-words text-[15px] leading-snug text-ink">{r.title}</span>
                {r.owner && <span className="shz-note mt-0.5 block truncate text-[12px] lg:hidden">{r.owner}</span>}
              </span>
              <span role="cell" className="shz-note hidden truncate text-[13px] lg:block">{r.owner}</span>
              <span role="cell" className="flex min-w-0 flex-wrap items-center gap-1.5">
                {r.outcome && <Badge b={{ text: r.outcome, tone: "plain" }} />}
                {r.badges.map((b) => (
                  <Badge key={b.text} b={b} />
                ))}
              </span>
              <span role="cell" className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-[2px] min-w-0 flex-1 overflow-hidden bg-shz-track">
                  {r.taskAll > 0 && (
                    <span className="gurupo-bar-grow block h-full bg-ink" style={{ width: `${Math.round((r.taskDone / r.taskAll) * 100)}%` }} />
                  )}
                </span>
                <span className="shz-note w-8 shrink-0 text-right text-[12px] tabular-nums">
                  {r.taskAll > 0 ? `${r.taskDone}/${r.taskAll}` : "—"}
                </span>
              </span>
              <span role="cell" className="shz-num text-right text-[26px] leading-none text-ink">{r.score == null ? "—" : r.score}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

// 試算タブの共通の部品：条件の入れる欄（説明はⓘにしまう）・切り替え・比べるカード・並べ方・出典
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ExternalLink, Info, Minus, Plus, Store, TriangleAlert } from "lucide-react";
import { SimShopView, todayJa, type ShopShare } from "./SimShopView";
import { StaleBadge } from "./StaleBadge";
import { STALE_MESSAGE, daysSince, isPriceStale, oldestDate } from "../lib/priceStaleness";

export const TAP =
  "transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
export const yen = (n: number) => `${Math.abs(Math.round(n)).toLocaleString("ja-JP")}円`;
export const dateJa = (d: string) => d.replace(/-/g, "/");

/** 項目名の横のⓘ。押すと説明を下に出す */
function InfoToggle({ label, open, onToggle }: { label: string; open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-label={`${label}の説明`}
      aria-expanded={open}
      onClick={onToggle}
      className={`-my-2 flex h-11 w-9 shrink-0 items-center justify-center rounded-full ${open ? "text-main" : "text-sub"} active:bg-surface-2 ${TAP}`}
    >
      <Info className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // 長い項目名は、スマホでは入れる欄を下の行に出す（項目名が細く折れないように）
  const long = label.length > 11;
  return (
    <div className="min-w-0 py-2">
      <div className={`flex min-h-11 items-center gap-x-2 ${long ? "flex-wrap justify-end gap-y-1 lg:flex-nowrap" : ""}`}>
        <span className={`flex min-w-0 flex-1 items-center text-[14px] text-ink ${long ? "basis-full lg:basis-auto" : ""}`}>
          <span className="min-w-0">{label}</span>
          {help && <InfoToggle label={label} open={open} onToggle={() => setOpen((v) => !v)} />}
        </span>
        {children}
      </div>
      {help && open && <p className="mt-1 rounded-control bg-surface-2/70 px-3 py-2 text-[12px] leading-relaxed text-sub">{help}</p>}
    </div>
  );
}

export function NumberStepper({
  label,
  unit,
  value,
  min,
  max,
  step,
  help,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  help?: string;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100));
  return (
    <Field label={label} help={help}>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label={`${label}を減らす`}
          onClick={() => onChange(clamp(value - step))}
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface active:bg-surface-2 ${TAP}`}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <label className="flex h-11 w-[6.75rem] items-center gap-1 rounded-control border border-line bg-surface px-2 focus-within:border-main">
          <input
            type="number"
            inputMode="decimal"
            value={Number.isFinite(value) ? value : 0}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
            aria-label={label}
            className="min-w-0 flex-1 bg-transparent text-right text-[16px] text-ink outline-none"
          />
          <span className="shrink-0 text-[12px] text-sub">{unit}</span>
        </label>
        <button
          type="button"
          aria-label={`${label}を増やす`}
          onClick={() => onChange(clamp(value + step))}
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface active:bg-surface-2 ${TAP}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </Field>
  );
}

export function SelectField({
  label,
  help,
  value,
  options,
  onChange,
  wide,
}: {
  label: string;
  help?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  /** 選択肢が長いとき、欄を下の行に広げる */
  wide?: boolean;
}) {
  const select = (
    <span className={`relative ${wide ? "block w-full" : "w-[11.5rem] shrink-0"}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="h-11 w-full appearance-none truncate rounded-control border border-line bg-surface pr-8 pl-3 text-[15px] text-ink outline-none focus:border-main"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-sub" aria-hidden="true" />
    </span>
  );
  if (!wide)
    return (
      <Field label={label} help={help}>
        {select}
      </Field>
    );
  return (
    <div className="py-2">
      <Field label={label} help={help}>
        <span />
      </Field>
      {select}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  help,
  value,
  options,
  onChange,
}: {
  label: string;
  help?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <Field label={label} help={help}>
      <div role="radiogroup" aria-label={label} className="flex shrink-0 rounded-full border border-line bg-surface p-0.5">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={`min-h-10 rounded-full px-3 text-[13px] ${TAP} ${on ? "bg-main-soft font-semibold text-main-text" : "text-ink active:bg-surface-2"}`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/** 今との差。下がる額は緑、上がる額は赤 */
export function DiffBadge({ diff }: { diff: number }) {
  if (diff === 0) return <span className="inline-flex rounded-full bg-surface-2 px-2.5 py-1 text-[13px] text-ink">今と同じ</span>;
  const down = diff > 0;
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[13px] font-semibold ${down ? "bg-success-soft text-success-text" : "bg-error-soft text-error-text"}`}
    >
      今より{yen(diff)} {down ? "下がる" : "上がる"}
    </span>
  );
}

export interface CardData {
  key: string;
  name: string;
  sub?: string;
  mark?: ReactNode;
  isCurrent?: boolean;
  monthly: number;
  /** 今 − この商材（プラスなら下がる）。今の契約は null */
  diff: number | null;
  initial?: number;
  payback?: number | null;
  best?: boolean;
  focus?: boolean;
  unavailable?: string;
  warnings?: string[];
  /** 確認日の古い料金（PRICE_STALE_DAYS より前）を使っている */
  stale?: boolean;
  /** カードの中で選ぶもの（プランなど） */
  control?: ReactNode;
  details?: ReactNode;
}

export function CompareCard({ c, share, current }: { c: CardData; share?: ShopShare; current?: CardData }) {
  const [open, setOpen] = useState(false);
  const [shop, setShop] = useState(false);
  const canShow = !!share && !!current && !c.isCurrent && !c.unavailable && c.diff !== null && current.monthly > 0;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (c.focus) ref.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [c.focus]);
  return (
    <article
      ref={ref}
      aria-label={c.name}
      className={`flex min-w-0 flex-col rounded-card bg-surface shadow-card ${c.focus ? "ring-2 ring-main" : ""} ${c.isCurrent ? "!bg-surface-2" : ""}`}
    >
      <button
        type="button"
        aria-expanded={open}
        disabled={!!c.unavailable || !c.details}
        onClick={() => setOpen((v) => !v)}
        className={`block w-full px-4 pt-3.5 pb-3 text-left enabled:active:bg-surface-2/60 rounded-t-card ${TAP}`}
      >
        <span className="flex items-start gap-2.5">
          {c.mark}
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="text-[15px] font-semibold text-ink">{c.name}</span>
              {c.isCurrent && <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] text-sub">今の契約</span>}
              {c.best && <span className="rounded-full bg-main px-2 py-0.5 text-[11px] font-semibold text-on-main">この条件で最安</span>}
            </span>
            {c.sub && <span className="mt-0.5 block text-[12px] leading-snug text-sub">{c.sub}</span>}
          </span>
        </span>
        {c.unavailable ? (
          <span className="mt-3 block text-[13px] text-sub">{c.unavailable}</span>
        ) : (
          <>
            <span className="mt-2.5 block text-ink">
              <span className="text-[26px] leading-none font-semibold tracking-tight">{Math.round(c.monthly).toLocaleString("ja-JP")}</span>
              <span className="ml-0.5 text-[13px] text-sub">円／月</span>
            </span>
            <span className="mt-2 block min-h-[30px]">
              {c.diff === null ? <span className="text-[13px] text-sub">比べるもと</span> : <DiffBadge diff={c.diff} />}
            </span>
            {c.stale && <StaleBadge className="mt-2" />}
            {c.diff !== null && (
              <span className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-line pt-2.5 text-[12px]">
                <>
                  <span className="text-sub">年の目安</span>
                  <span className="text-right text-ink">
                    {c.diff === 0 ? "差なし" : `${yen(c.diff * 12)} ${c.diff > 0 ? "下がる" : "上がる"}`}
                    <span className="block text-[11px] text-sub">この月×12の目安</span>
                  </span>
                  <span className="text-sub">初期費用</span>
                  <span className="text-right text-ink">{c.initial ? yen(c.initial) : "0円"}</span>
                  <span className="text-sub">回収</span>
                  <span className="text-right text-ink">{c.payback ? `約${c.payback}か月` : c.initial ? "回収できない差" : "なし（初期費用0円）"}</span>
                </>
              </span>
            )}
          </>
        )}
        {(c.warnings?.length ?? 0) > 0 && (
          <span className="mt-2 block space-y-1">
            {c.warnings!.map((w) => (
              <span key={w} className="flex gap-1.5 text-[12px] leading-snug text-warning-text">
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{w}</span>
              </span>
            ))}
          </span>
        )}
      </button>
      {c.control && <div className="border-t border-line px-4 py-1">{c.control}</div>}
      {canShow && (c.stale || current.stale) && (
        <p className="mt-auto border-t border-line px-4 py-2 text-[12px] leading-snug text-warning-text">{STALE_MESSAGE}</p>
      )}
      {(canShow || (!c.unavailable && c.details)) && (
        <div className={`flex border-t border-line ${canShow && (c.stale || current.stale) ? "" : "mt-auto"}`}>
          {canShow && (
            <button
              type="button"
              onClick={() => setShop(true)}
              className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 text-[13px] text-main-text active:bg-surface-2 rounded-bl-card ${
                c.details ? "border-r border-line" : "rounded-br-card"
              } ${TAP}`}
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              お店に見せる
            </button>
          )}
          {!c.unavailable && c.details && (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className={`flex min-h-11 flex-1 items-center justify-center gap-1 text-[13px] text-sub active:bg-surface-2 rounded-br-card ${canShow ? "" : "rounded-bl-card"} ${TAP}`}
            >
              {open ? "内訳をたたむ" : "内訳を見る"}
              <ChevronDown className={`h-4 w-4 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {open && !c.unavailable && c.details && <div className="border-t border-line px-4 pt-2 pb-3">{c.details}</div>}
      {shop && share && current && (
        <SimShopView
          onClose={() => setShop(false)}
          data={{
            kind: share.kind,
            name: c.name,
            plan: c.sub,
            currentLabel: share.currentName,
            current: current.monthly,
            monthly: c.monthly,
            diff: c.diff ?? 0,
            initial: c.initial,
            payback: c.payback,
            conditions: share.conditions,
            asOf: todayJa(),
          }}
        />
      )}
    </article>
  );
}

/**
 * 今の契約と商材のカードを並べる。iPad・PC は横並び（格子）、スマホは今の契約を上に置き、
 * 商材は横スワイプで切り替える。
 */
export function CompareCards({ current, items, share }: { current: CardData; items: CardData[]; share?: ShopShare }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const onScroll = () => {
    const el = rail.current;
    if (!el || !el.firstElementChild) return;
    const w = (el.firstElementChild as HTMLElement).offsetWidth + 12;
    setIndex(Math.min(items.length - 1, Math.max(0, Math.round(el.scrollLeft / w))));
  };
  return (
    <div className="space-y-3 md:grid md:grid-cols-3 md:items-start md:gap-3 md:space-y-0 lg:grid-cols-4">
      <CompareCard c={current} />
      {items.length > 1 && (
        <p className="flex items-center justify-between px-1 text-[12px] text-sub md:hidden" aria-live="polite">
          <span>左右にスワイプして商材を切り替え</span>
          <span>
            {index + 1} / {items.length}
          </span>
        </p>
      )}
      <div
        ref={rail}
        onScroll={onScroll}
        className="-mx-3 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto overscroll-x-contain px-3 pb-1 md:contents"
      >
        {items.map((c) => (
          <div key={c.key} className="w-[86%] max-w-[22rem] shrink-0 snap-center md:w-auto md:max-w-none">
            <CompareCard c={c} share={share} current={current} />
          </div>
        ))}
      </div>
    </div>
  );
}

export interface SourceItem {
  id: string;
  label: string;
  url: string;
  checkedDate: string;
}

/** 出典の一覧（番号・確認日。PRICE_STALE_DAYS より前は注意を出す） */
export function SourceList({ sources, today = new Date() }: { sources: SourceItem[]; today?: Date }) {
  return (
    <ol className="divide-y divide-line border-y border-line text-[13px]">
      {sources.map((s, i) => {
        const days = daysSince(s.checkedDate, today);
        return (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className={`flex min-h-11 items-center gap-2 py-2 text-ink active:bg-surface-2 ${TAP}`}>
              <span className="shrink-0 text-sub">［{i + 1}］</span>
              <span className="min-w-0 flex-1">
                {s.label}
                <span className="ml-1 text-[11px] text-sub">確認日 {dateJa(s.checkedDate)}</span>
                {days !== null && isPriceStale(s.checkedDate, today) && <span className="ml-1 text-[11px] text-warning-text">確認から{days}日たっています</span>}
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sub" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** 料金の確認日のうちいちばん古いものが PRICE_STALE_DAYS より前か（確認日のないものは数えない） */
export function hasStaleDate(dates: string[], today = new Date()): boolean {
  const oldest = oldestDate(dates);
  return !!oldest && isPriceStale(oldest, today);
}

export function Notes({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <>
      <h3 className="mt-3 text-[13px] text-sub">{title}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-ink">
        {items.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </>
  );
}

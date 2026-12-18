// 試算タブの共通の部品：条件の入れる欄（説明はⓘにしまう）・切り替え・商材の中身の形・出典
import { useState, type ReactNode } from "react";
import { ChevronDown, ExternalLink, Info, Minus, Plus } from "lucide-react";
import { daysSince, isPriceStale, oldestDate } from "../lib/priceStaleness";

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
      className={`-my-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${open ? "text-main" : "text-sub"} active:bg-surface-2 ${TAP}`}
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

export interface CardData {
  key: string;
  name: string;
  sub?: string;
  mark?: ReactNode;
  isCurrent?: boolean;
  /** 今の契約をまだ自分で選んでいない（はじめの仮の選択のまま） */
  unset?: boolean;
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
  /** 月額の内訳（マイナスは値引きなど）。ドーナツと行に出す */
  breakdown?: { label: string; yen: number }[];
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

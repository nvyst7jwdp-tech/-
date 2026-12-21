import { createContext, useContext, useLayoutEffect, useState, type ComponentType, type ReactNode } from "react";
import { ChevronLeft, Layers, X } from "lucide-react";
import { STUDY_FIELDS } from "../data/studyFields";
import type { ServiceCategory } from "../data/trainingServices";
import { BrandIcon } from "./BrandIcon";
import { GENRE_ICON } from "./TrainingFun";

/**
 * 研修タブの見た目の部品（利用者が決めた見本 kenshu-v2 の形。試算タブと同じ世界観）。
 * 地はごく薄い生成り、カードは白、面は生成り、線は薄いグレー、文字は黒とグレー。
 * ミントは「選んでいる所・押してほしいボタン・進み具合の細い棒・今の章の番号」にだけ使う。
 * 並び：スマホ縦は1列、スマホ横（trl）は左に大きなカード・右に切り替えと一覧、iPad縦（trp）は大きなカードの右に操作、
 * iPad横・PC（lg）は左に大きなカードと操作・右に一覧。
 */

type Icon = ComponentType<{ className?: string; strokeWidth?: number }>;

/* ───────── 上の帯の出し方（一覧・詳しい画面・資料） ───────── */

export type TrView = "list" | "detail" | "lesson";
const TrViewContext = createContext<(v: TrView) => void>(() => {});
export const TrViewProvider = TrViewContext.Provider;

/** 詳しい画面・資料を出している間だけ置く。上の帯の出し方を変える（消えたら一覧に戻す） */
export function TrViewMark({ kind }: { kind: TrView }) {
  const set = useContext(TrViewContext);
  useLayoutEffect(() => {
    set(kind);
    return () => set("list");
  }, [kind, set]);
  return null;
}

/* ───────── 上の帯 ───────── */

/** 画面の上の白い帯：中央に名前、左に戻る、右に小さな丸いボタン。下に切り替え（tabs） */
export function TrHeader({
  title,
  onBack,
  backLabel = "戻る",
  right,
  tabs,
  hideOnTrl = false,
}: {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  right?: ReactNode;
  tabs?: ReactNode;
  /** スマホ横では帯を出さない（切り替えは右の列に出す） */
  hideOnTrl?: boolean;
}) {
  return (
    <header className={`sticky -top-2 z-20 -mx-3 -mt-2 border-b border-sim-line bg-sim-bg ${hideOnTrl ? "trl:hidden" : ""}`}>
      <div className="mx-auto grid max-w-[1600px] grid-cols-[48px_minmax(0,1fr)_48px] items-center px-2 pt-1.5 md:px-4">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="flex h-11 w-11 items-center justify-center rounded-full text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2.2} />
          </button>
        ) : (
          <span />
        )}
        <h2 className="truncate text-center text-[17px] font-bold text-sim-ink">{title}</h2>
        <div className="flex justify-end">{right}</div>
      </div>
      {tabs && <div className="mx-auto max-w-[1600px] px-3 md:px-5">{tabs}</div>}
    </header>
  );
}

/** 文字だけの切り替え。選んでいるものは太字と下のミントの線 */
export function TrTabs<K extends string>({
  items,
  value,
  onChange,
  label,
  className = "",
}: {
  items: readonly { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={`-mx-1 flex gap-1 overflow-x-auto gurupo-hscroll px-1 ${className}`}>
      {items.map((it) => {
        const on = it.key === value;
        return (
          <button
            key={it.key}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(it.key)}
            className="relative flex min-h-[48px] shrink-0 items-center px-2.5 transition-none [-webkit-tap-highlight-color:transparent] sm:px-3"
          >
            <span className={`whitespace-nowrap text-[16px] sm:text-[17px] ${on ? "font-bold text-sim-ink" : "text-sim-sub"}`}>{it.label}</span>
            {on && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-[3px] rounded-full bg-sim-accent sm:inset-x-3" />}
          </button>
        );
      })}
    </div>
  );
}

/** 右上の「?」。押すと短い説明を出す */
export function TrHelpButton({ title, rows }: { title: string; rows: readonly { label: string; text: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`${title}の説明`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-11 items-center justify-center rounded-full transition-none [-webkit-tap-highlight-color:transparent]"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-sim-sub/50 text-[15px] font-bold text-sim-sub">?</span>
      </button>
      {open && (
        <div className="gurupo-sim-fade absolute top-12 right-0 z-30 w-[min(20rem,calc(100vw-2rem))] rounded-[18px] bg-sim-bg p-4 text-left shadow-raised">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-sim-ink">{title}</p>
            <button
              type="button"
              aria-label="閉じる"
              onClick={() => setOpen(false)}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-sim-sub transition-none active:bg-sim-seg"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="divide-y divide-sim-line">
            {rows.map((r) => (
              <li key={r.label} className="flex gap-3 py-2 text-[13px]">
                <span className="w-24 shrink-0 font-semibold text-sim-ink">{r.label}</span>
                <span className="text-sim-sub">{r.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ───────── 並び ───────── */

/**
 * 一覧の並び。hero（大きなカード）と side（操作）を左、main を右。
 * スマホ縦は上から順に、iPad縦は hero の右に side、スマホ横とiPad横・PCは2列。
 * trlTabs はスマホ横だけ右の列の上に出す切り替え。
 */
export function TrLayout({ hero, side, trlTabs, children }: { hero: ReactNode; side?: ReactNode; trlTabs?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full grid-cols-1 max-w-[1600px] gap-5 pt-3 trl:grid-cols-[minmax(0,19.5rem)_minmax(0,1fr)] trl:pt-2 md:px-2 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-8 lg:pt-4">
      <div className="min-w-0 space-y-5 trp:grid trp:grid-cols-2 trp:items-center trp:gap-6 trp:space-y-0">
        {hero}
        {side}
      </div>
      <div className="min-w-0 space-y-5">
        {trlTabs && <div className="hidden border-b border-sim-line trl:block">{trlTabs}</div>}
        {children}
      </div>
    </div>
  );
}

/* ───────── 大きなカード ───────── */

export type TrStat = { label: string; value: ReactNode; unit?: ReactNode; onClick?: () => void; ariaLabel?: string };

export const TR_HERO = "rounded-[22px] bg-sim-bg shadow-[0_12px_32px_-20px_var(--color-sim-sub)]";

/** 上の大きなカード：小さな札・名前・大きな数字・説明・3つの数 */
export function TrHero({
  label,
  title,
  titleSub,
  big,
  bigSize = "num",
  unit,
  lines,
  wideLines,
  extra,
  stats,
  onClick,
  ariaLabel,
}: {
  label: ReactNode;
  title?: ReactNode;
  titleSub?: ReactNode;
  big: ReactNode;
  /** num＝数字（とても大きい）、word＝言葉（大きい） */
  bigSize?: "num" | "word";
  unit?: ReactNode;
  lines?: ReactNode[];
  /** iPad・PC だけに足す説明 */
  wideLines?: ReactNode[];
  extra?: ReactNode;
  stats?: TrStat[];
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const head = (
    <>
      <p className="text-left text-[12px] text-sim-sub">{label}</p>
      {title && <p className="mt-1 text-[16px] tracking-[0.12em] text-sim-sub">{title}</p>}
      {titleSub && <p className="text-[12px] text-sim-sub">{titleSub}</p>}
      <p className="mt-1 flex items-baseline justify-center gap-2 text-sim-ink">
        <span
          className={
            bigSize === "num"
              ? "text-[72px] leading-[1.05] font-bold tracking-[-0.03em] tabular-nums trw:text-[92px]"
              : "text-[38px] leading-tight font-bold break-words trl:text-[32px] trw:text-[52px]"
          }
        >
          {big}
        </span>
        {unit && <span className="text-[17px] font-bold text-sim-sub">{unit}</span>}
      </p>
      {lines?.map((l, i) => (
        <p key={i} className="mt-1 text-[14px] leading-relaxed text-sim-ink/80">
          {l}
        </p>
      ))}
      {wideLines?.map((l, i) => (
        <p key={`w${i}`} className="hidden text-[14px] leading-relaxed text-sim-ink/80 trw:block">
          {l}
        </p>
      ))}
    </>
  );
  return (
    <section className={`${TR_HERO} px-5 pt-4 pb-4 text-center md:px-7 md:pt-5`}>
      {onClick ? (
        <button type="button" onClick={onClick} aria-label={ariaLabel} className="block w-full text-center transition-none [-webkit-tap-highlight-color:transparent]">
          {head}
        </button>
      ) : (
        head
      )}
      {extra}
      {stats && stats.length > 0 && (
        <div className={`mt-3 grid border-t border-sim-line pt-2.5 ${stats.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {stats.map((s) => {
            const body = (
              <>
                <span className="block truncate text-[12px] text-sim-sub">{s.label}</span>
                <span className="mt-0.5 block whitespace-nowrap">
                  <span className="text-[20px] font-bold text-sim-ink tabular-nums">{s.value}</span>
                  {s.unit && <span className="ml-0.5 text-[13px] text-sim-sub"> {s.unit}</span>}
                </span>
              </>
            );
            return s.onClick ? (
              <button
                key={s.label}
                type="button"
                onClick={s.onClick}
                aria-label={s.ariaLabel}
                className="min-h-[52px] min-w-0 rounded-[12px] px-1 transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
              >
                {body}
              </button>
            ) : (
              <div key={s.label} className="min-h-[52px] min-w-0 px-1">
                {body}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ───────── 操作（左・真ん中の丸い大きなボタン・右） ───────── */

export type TrAction = { icon: Icon; label: string; onClick: () => void; disabled?: boolean; pressed?: boolean };

export function TrActions({ left, center, right }: { left: TrAction; center: TrAction; right: TrAction }) {
  const side = (a: TrAction) => (
    <button
      type="button"
      onClick={a.onClick}
      disabled={a.disabled}
      aria-pressed={a.pressed}
      className="flex min-h-[64px] min-w-[72px] flex-col items-center justify-center gap-0.5 rounded-[16px] px-2 text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg disabled:opacity-40"
    >
      <a.icon className="h-6 w-6" strokeWidth={1.9} />
      <span className={`text-[12px] ${a.pressed ? "font-bold text-sim-ink" : "text-sim-sub"}`}>{a.label}</span>
    </button>
  );
  const C = center.icon;
  return (
    <div className="grid grid-cols-3 items-center justify-items-center">
      {side(left)}
      <button
        type="button"
        onClick={center.onClick}
        disabled={center.disabled}
        className="flex flex-col items-center gap-1.5 transition-none [-webkit-tap-highlight-color:transparent] disabled:opacity-50"
      >
        <span className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-sim-accent text-sim-bg shadow-[0_10px_22px_-8px_var(--color-sim-accent)] motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]">
          <C className="h-8 w-8" strokeWidth={2.2} />
        </span>
        <span className="text-[12px] text-sim-sub">{center.label}</span>
      </button>
      {side(right)}
    </div>
  );
}

/* ───────── 分野の札 ───────── */

export type TrField = ServiceCategory | "すべて";

/** すべて＋8分野の四角い札。選んでいる札はミントの枠と薄い面、名前の下に線 */
export function TrFieldTiles({
  value,
  onChange,
  fields = STUDY_FIELDS,
  label = "分野",
  noAll = false,
}: {
  /** 「すべて」の札を出さない（ワード） */
  noAll?: boolean;
  value: TrField;
  onChange: (f: TrField) => void;
  fields?: readonly ServiceCategory[];
  label?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="-mx-3 flex gap-2.5 overflow-x-auto gurupo-hscroll px-3 pt-0.5 pb-1 md:mx-0 md:px-0">
      {((noAll ? fields : ["すべて", ...fields]) as readonly TrField[]).map((f) => {
        const on = f === value;
        const I: Icon = f === "すべて" ? Layers : GENRE_ICON[f];
        return (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(f)}
            className="flex w-[84px] shrink-0 flex-col items-center gap-1.5 transition-none [-webkit-tap-highlight-color:transparent]"
          >
            <span
              className={`flex h-[58px] w-[84px] items-center justify-center rounded-[16px] ${
                on
                  ? "border-2 border-sim-accent bg-sim-accent-soft text-sim-down"
                  : "border border-sim-line bg-sim-bg text-sim-ink shadow-[0_3px_0_var(--color-sim-seg)]"
              }`}
            >
              <I className="h-6 w-6" strokeWidth={1.9} />
            </span>
            <span className={`relative whitespace-nowrap pb-1.5 text-[12px] ${on ? "font-bold text-sim-ink" : "text-sim-sub"}`}>
              {f}
              {on && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-sim-accent" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** 分野の絵（見出しの右の四角） */
export function fieldIcon(f: TrField): Icon {
  return f === "すべて" ? Layers : GENRE_ICON[f];
}

/* ───────── 見出し ───────── */

export function TrSection({ title, sub, icon: I, id, children }: { title: ReactNode; sub?: ReactNode; icon?: Icon; id?: string; children?: ReactNode }) {
  return (
    <section id={id} className="min-w-0 scroll-mt-28 space-y-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[22px] leading-tight font-bold text-sim-ink">{title}</h3>
          {sub && <div className="mt-0.5 flex min-w-0 text-[13px] text-sim-sub">{sub}</div>}
        </div>
        {I && (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-sim-seg text-sim-ink" aria-hidden="true">
            <I className="h-6 w-6" strokeWidth={1.9} />
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

/* ───────── 一覧のカード ───────── */

export const TR_ITEM = "rounded-[18px] border border-sim-line bg-sim-bg shadow-[0_3px_0_var(--color-sim-seg)]";
/** 一覧の格子（スマホ縦1列、それより広いと2列） */
export const TR_GRID = "grid grid-cols-1 gap-3 trl:grid-cols-2 md:grid-cols-2";

/** 生成りの四角に文字か絵を入れた目印 */
export function TrMarkBox({ children, size = 52 }: { children: ReactNode; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[14px] bg-sim-seg text-[20px] font-semibold text-sim-ink"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

/** 公式マーク（なければ頭文字・絵） */
export function TrMark({ domain, fallback, size = 52 }: { domain?: string; fallback: ReactNode; size?: number }) {
  const box = <TrMarkBox size={size}>{fallback}</TrMarkBox>;
  return domain ? <BrandIcon domain={domain} size={size} rounded="rounded-[14px]" fallback={box} /> : box;
}

/** 名前の頭の1文字（英字は大文字） */
export const initialOf = (s: string) => {
  const c = Array.from(s.trim())[0] ?? "";
  return c.toUpperCase();
};

/** 一覧の1件：目印・名前・ひとこと・（あれば）進み具合の棒 */
export function TrItemCard({
  mark,
  title,
  sub,
  progress,
  right,
  onClick,
  expanded,
  ariaExpanded,
}: {
  mark: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  /** pct は 0〜100。label は棒の右に出す文字 */
  progress?: { pct: number; label: ReactNode };
  right?: ReactNode;
  onClick: () => void;
  expanded?: ReactNode;
  ariaExpanded?: boolean;
}) {
  return (
    <div className={`${TR_ITEM} min-w-0 overflow-hidden`}>
      <button
        type="button"
        onClick={onClick}
        aria-expanded={ariaExpanded}
        className="flex min-h-[84px] w-full items-center gap-4 px-4 py-3.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg/50"
      >
        {mark}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] font-semibold text-sim-ink">{title}</span>
          {sub && <span className="block truncate text-[13px] text-sim-sub">{sub}</span>}
          {progress && (
            <span className="mt-2 flex items-center gap-3">
              <TrBar pct={progress.pct} />
              <span className="shrink-0 text-[12px] text-sim-sub tabular-nums">{progress.label}</span>
            </span>
          )}
        </span>
        {right}
      </button>
      {expanded}
    </div>
  );
}

/** 進み具合の細い棒（ミント） */
export function TrBar({ pct }: { pct: number }) {
  const w = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <span className="relative block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-sim-seg" aria-hidden="true">
      <span className="tr-bar absolute inset-y-0 left-0 min-w-1.5 rounded-full bg-sim-accent" style={{ width: `${w}%` }} />
    </span>
  );
}

/** 「済」の小さな札（一覧のカードの右） */
export function TrDone() {
  return <span className="shrink-0 rounded-full bg-sim-seg px-2.5 py-1 text-[12px] font-bold text-sim-ink">済</span>;
}

/** ベージュの横長のボタン（もっと見る・たたむ など） */
export const TR_PILL =
  "flex min-h-[52px] w-full items-center justify-center gap-1 rounded-full bg-sim-seg px-4 text-[15px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-line";

/** 白い入力欄・選ぶ欄の枠 */
export const TR_FIELD = "flex min-h-[48px] items-center gap-2 rounded-[14px] border border-sim-line bg-sim-bg px-3.5";

/* ───────── 下の帯 ───────── */

/** 下のタブの上に出す白い帯：太字の名前・灰色のひとこと・ミントの丸いボタン */
export function TrBottomBar({
  label,
  sub,
  action,
  back,
}: {
  label: ReactNode;
  sub?: ReactNode;
  action?: { label: string; onClick: () => void; disabled?: boolean };
  /** 左に置く戻るボタン（白地に細い線）。あるときは、名前と説明を2行に重ねて場所をあける */
  back?: { label: string; onClick: () => void };
}) {
  return (
    <div className="sticky -bottom-4 z-20 -mx-3 mt-auto -mb-4 border-t border-sim-line bg-sim-bg">
      <div className="mx-auto flex min-h-[64px] max-w-[1600px] items-center gap-3 px-4 py-2 md:px-5" aria-live="polite">
        {back && (
          <button
            type="button"
            onClick={back.onClick}
            className="flex min-h-[44px] shrink-0 items-center rounded-full border border-sim-line bg-sim-bg px-4 text-[15px] font-medium text-sim-ink transition-none active:bg-sim-seg [-webkit-tap-highlight-color:transparent]"
          >
            {back.label}
          </button>
        )}
        {back ? (
          <div className="min-w-0 flex-1 md:flex md:items-center md:gap-3">
            <p className="truncate text-[13px] font-bold text-sim-ink md:shrink-0 md:text-[16px]">{label}</p>
            <p className="truncate text-[13px] text-sim-sub md:min-w-0 md:flex-1 md:text-[14px]">{sub}</p>
          </div>
        ) : (
          <>
            <p className="shrink-0 text-[16px] font-bold text-sim-ink">{label}</p>
            <p className="min-w-0 flex-1 truncate text-[14px] text-sim-sub">{sub}</p>
          </>
        )}
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            disabled={action.disabled}
            className="flex min-h-[44px] shrink-0 items-center rounded-full bg-sim-accent px-5 text-[15px] font-bold text-sim-bg motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] disabled:opacity-50"
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}

/** 今日の日付（大きなカードの小さな札） */
export function todayLabel(): string {
  const d = new Date();
  return `${d.getMonth() + 1}月${d.getDate()}日（${"日月火水木金土"[d.getDay()]}）`;
}

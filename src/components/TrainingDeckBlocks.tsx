// 資料型の研修スライドの部品（データは src/data/trainingDeckTypes.ts）。
// 見た目は「レポート型」（利用者が B 案を選んだ）：影や色の帯を減らし、細い線と余白で整理する。
// 色は章番号・番号・小さなアイコンだけ。太字は見出しと選んでいるものだけ。
// 並びは章の中身の幅（@container）で切り替える：スマホ1列、iPad・PC 2〜3列。
import {
  AlertTriangle,
  Bike,
  ChartColumn,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Info,
  JapaneseYen,
  MapPin,
  ArrowDown,
  ArrowRight,
  Megaphone,
  Moon,
  Phone,
  ShieldCheck,
  Store,
  Tablet,
  UtensilsCrossed,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { createContext, useContext, useState } from "react";
import { renderEmphasis } from "./TrainingEmphasis";
import type { DeckBlock, DeckCell, DeckChecked, DeckIcon, DeckSimulation, DeckSource } from "../data/trainingDeckTypes";
import { simulateAll } from "../lib/trainingDeckSim";

const ICONS: Record<DeckIcon, LucideIcon> = {
  store: Store,
  bike: Bike,
  tablet: Tablet,
  yen: JapaneseYen,
  users: Users,
  clock: Clock,
  map: MapPin,
  menu: UtensilsCrossed,
  shield: ShieldCheck,
  chart: ChartColumn,
  megaphone: Megaphone,
  moon: Moon,
  x: X,
  check: Check,
  doc: FileText,
  phone: Phone,
};

/** 小さな見出し（字間を広げた灰色の札） */
const LABEL = "text-xs tracking-[0.14em] text-sub";
/** まとまりの見出し */
const TITLE = "text-lg font-bold leading-snug text-ink md:text-xl";
const LATEST = "商談前に公式ページで最新を確認してください";

/**
 * 章を1つずつ開く資料（白いカードに「図 → 文 → 注記 → 出典」）の中で出すとき true。
 * 見出しは小さな丸い札、表は見出しのカードつき、手順は線と丸、箇条書きは番号の丸にする（文・数字・出典は同じものを全部出す）。
 */
export const DeckDocContext = createContext(false);

/** まとまりの見出し。資料のカードの中では小さな丸い札にする */
function BlockTitle({ children, className = "" }: { children: string; className?: string }) {
  const doc = useContext(DeckDocContext);
  if (doc)
    return (
      <h5 className={`mb-4 inline-flex min-h-[28px] items-center rounded-full bg-sim-seg px-3 py-1 text-[13px] leading-snug text-sim-ink ${className}`}>
        {children}
      </h5>
    );
  return <h5 className={`${TITLE} ${className}`}>{children}</h5>;
}

const yen = (n: number) => `${Math.round(n).toLocaleString("ja-JP")}円`;
/** 売上の候補は「30万円」のように短く出す */
const manYen = (n: number) => (n % 10000 === 0 ? `${(n / 10000).toLocaleString("ja-JP")}万円` : yen(n));
const two = (n: number) => String(n).padStart(2, "0");

function fmtDate(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : ymd;
}

function SourceLine({ ids, sources, checked }: { ids?: string[]; sources: DeckSource[]; checked?: DeckChecked[] }) {
  const doc = useContext(DeckDocContext);
  const list = (ids ?? []).map((id) => sources.find((s) => s.id === id)).filter((s): s is DeckSource => !!s);
  if (list.length === 0 && !checked?.length) return null;
  return (
    <div className="mt-3 space-y-1 text-xs leading-relaxed text-sub">
      {list.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-4 gap-y-0.5">
          <span className="tracking-[0.14em]">出典</span>
          {list.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 underline decoration-line-strong underline-offset-4 [-webkit-tap-highlight-color:transparent] ${doc ? "min-h-[44px]" : "min-h-[28px]"}`}
            >
              {s.label}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ))}
        </p>
      )}
      {checked && checked.length > 0 && (
        <p>
          <span className="mr-4 tracking-[0.14em]">確認日</span>
          {checked.map((c) => `${c.label} ${fmtDate(c.date)}`).join("　／　")}
        </p>
      )}
    </div>
  );
}

function LatestNotice() {
  return (
    <p className="flex items-start gap-1.5 text-sm text-warning-text">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {LATEST}
    </p>
  );
}

function Cell({ c }: { c: DeckCell }) {
  if (typeof c === "string") return <>{c}</>;
  if (c.tone === "check")
    return (
      <span className="inline-block rounded-[6px] border border-dashed border-line-strong px-1.5 py-0.5 text-xs text-sub">{c.text}</span>
    );
  if (c.tone === "good") return <span className="text-contract-text">{c.text}</span>;
  return <span className="text-sub">{c.text}</span>;
}

// ===== 大きな数字（最大3つ。縦の細い線で区切る） =====
function Kpis({ block, sources }: { block: Extract<DeckBlock, { type: "kpis" }>; sources: DeckSource[] }) {
  const doc = useContext(DeckDocContext);
  // 資料のカード：名前 → 大きな数字 → 注記 の順
  if (doc)
    return (
      <div>
        <div className="grid grid-cols-1 gap-y-5 @md:grid-cols-3 @md:gap-x-6">
          {block.items.map((k) => (
            <div key={k.label} className="min-w-0">
              <p className="text-[14px] leading-snug text-sim-sub">{k.label}</p>
              <p className="mt-1.5 leading-none text-sim-ink">
                <span className="text-[38px] font-bold tracking-tight tabular-nums">{k.value}</span>
                {k.unit && <span className="ml-1 text-[15px] text-sim-sub">{k.unit}</span>}
              </p>
              {k.note && <p className="mt-2 text-xs leading-relaxed text-sim-sub">{k.note}</p>}
            </div>
          ))}
        </div>
        <SourceLine ids={Array.from(new Set(block.items.flatMap((k) => k.sourceIds)))} sources={sources} />
      </div>
    );
  return (
    <div>
      <div className="grid grid-cols-1 @md:grid-cols-3">
        {block.items.map((k, i) => (
          <div
            key={k.label}
            className={`py-4 @md:py-1 @md:pr-6 ${i > 0 ? "border-t border-line @md:border-t-0 @md:border-l @md:pl-6" : ""}`}
          >
            <p className="leading-none text-ink">
              <span className="text-[40px] font-semibold tracking-tight tabular-nums md:text-[46px]">{k.value}</span>
              {k.unit && <span className="ml-1 text-base text-sub">{k.unit}</span>}
            </p>
            <p className="mt-2.5 text-[15px] text-ink">{k.label}</p>
            {k.note && <p className="mt-0.5 text-xs text-sub">{k.note}</p>}
          </div>
        ))}
      </div>
      <SourceLine ids={Array.from(new Set(block.items.flatMap((k) => k.sourceIds)))} sources={sources} />
    </div>
  );
}

// ===== 表（広い画面は表、せまい画面は項目ごとに細い線で区切る） =====
/** あり・なしだけのマスは、黒い丸にチェック／「—」にする（読み上げには元の文字を残す） */
const YES = new Set(["○", "◯", "〇", "あり"]);
const NO = new Set(["×", "✕", "なし", "—", "ー", "-", "－"]);
function DocCell({ c }: { c: DeckCell }) {
  const text = typeof c === "string" ? c : c.text;
  if (YES.has(text.trim()))
    return (
      <span role="img" aria-label={text} className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sim-ink text-sim-bg">
        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
      </span>
    );
  if (NO.has(text.trim()))
    return (
      <span role="img" aria-label={text} className="text-sim-sub">
        —
      </span>
    );
  return <Cell c={c} />;
}

/** 資料のカードの中の表：見出しのカード・左の項目の列は固定・横にすべらせる。注記 → 最新の確認 → 出典 の順 */
function DocTable({ block, sources }: { block: Extract<DeckBlock, { type: "table" }>; sources: DeckSource[] }) {
  const hl = block.highlightCol;
  const cols = block.columns.slice(1);
  // 文の長いマスがある表は列を広めにする（スマホでも 12px より小さくしない。入りきらない分は横にすべらせる）
  const long = block.rows.some((r) => r.cells.some((c) => (typeof c === "string" ? c : c.text).length > 28));
  const colRem = long ? 13 : 8.5;
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <BlockTitle className="!mb-0">{block.title}</BlockTitle>
        {block.checked.length > 0 && (
          <p className="ml-auto pt-1 text-right text-xs leading-relaxed text-sim-sub">
            <span className="mr-2">確認日</span>
            {block.checked.map((c) => `${c.label} ${fmtDate(c.date)}`).join("　／　")}
          </p>
        )}
      </div>
      {block.lead && <p className="mt-3 text-[15px] leading-[1.85] text-sim-ink">{block.lead}</p>}
      <div className="gurupo-hscroll mt-4 overflow-x-auto" tabIndex={0} role="group" aria-label={`${block.title}（横に動かせます）`}>
        <table className="w-full border-separate border-spacing-0 text-left text-[14px]" style={{ minWidth: `${7 + cols.length * colRem}rem` }}>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-[1] w-[7rem] min-w-[7rem] bg-sim-bg p-0 pr-2 align-bottom text-xs font-normal text-sim-sub shadow-[6px_0_8px_-8px_var(--color-sim-sub)]">
                <span className="block pb-2">{block.columns[0]}</span>
              </th>
              {cols.map((c, i) => (
                <th key={`${i}-${c}`} scope="col" className="p-0 pl-2 align-bottom font-normal">
                  <span className="block overflow-hidden rounded-t-[12px] bg-sim-seg/60">
                    <span className={`block h-2 ${i + 1 === hl ? "bg-sim-ink" : "bg-sim-sub/50"}`} aria-hidden="true" />
                    <span className={`block px-3 py-2.5 text-[14px] leading-snug text-sim-ink ${i + 1 === hl ? "font-bold" : ""}`}>{c}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r, ri) => (
              <tr key={`${ri}-${r.head}`}>
                <th
                  scope="row"
                  className="sticky left-0 z-[1] w-[7rem] min-w-[7rem] border-t border-sim-line bg-sim-bg py-3 pr-2 align-top text-[13px] font-normal leading-relaxed text-sim-ink shadow-[6px_0_8px_-8px_var(--color-sim-sub)]"
                >
                  {r.head}
                </th>
                {r.cells.map((c, i) => (
                  <td key={i} className="border-t border-l-8 border-sim-line border-l-sim-bg bg-sim-seg/60 px-3 py-3 align-top leading-relaxed text-sim-ink">
                    <DocCell c={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {block.notes && block.notes.length > 0 && (
        <ul className="mt-3 space-y-0.5 text-xs leading-relaxed text-sim-sub">
          {block.notes.map((n) => (
            <li key={n}>※ {n}</li>
          ))}
        </ul>
      )}
      {block.latestNotice && (
        <div className="mt-3">
          <LatestNotice />
        </div>
      )}
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Table({ block, sources }: { block: Extract<DeckBlock, { type: "table" }>; sources: DeckSource[] }) {
  const doc = useContext(DeckDocContext);
  if (doc) return <DocTable block={block} sources={sources} />;
  return <FlatTable block={block} sources={sources} />;
}

function FlatTable({ block, sources }: { block: Extract<DeckBlock, { type: "table" }>; sources: DeckSource[] }) {
  const hl = block.highlightCol;
  const cols = block.columns.slice(1);
  return (
    <div>
      <h5 className={TITLE}>{block.title}</h5>
      {block.lead && <p className="mt-1.5 text-[15px] leading-relaxed text-sub">{block.lead}</p>}
      {/* 広い画面：表 */}
      <div className="mt-4 hidden overflow-x-auto @xl:block">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead>
            <tr className="border-b-[1.5px] border-ink">
              {block.columns.map((c, i) => (
                <th
                  key={c}
                  scope="col"
                  className={`px-2.5 pb-3 text-xs font-normal tracking-[0.1em] ${i === hl ? "text-main-text" : "text-sub"} ${i === 0 ? "w-[24%]" : ""}`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r, ri) => (
              <tr key={`${ri}-${r.head}`} className="border-b border-line">
                <th scope="row" className="px-2.5 py-3.5 align-top font-semibold text-ink">
                  {r.head}
                </th>
                {r.cells.map((c, i) => (
                  <td key={i} className="px-2.5 py-3.5 align-top leading-relaxed text-ink">
                    <Cell c={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* せまい画面 */}
      <ul className="mt-3 border-t-[1.5px] border-ink @xl:hidden">
        {block.rows.map((r, ri) => (
          <li key={`${ri}-${r.head}`} className="border-b border-line py-3">
            <p className="text-[15px] font-semibold text-ink">{r.head}</p>
            <dl className="mt-1.5 space-y-1">
              {r.cells.map((c, i) => (
                <div key={i} className="grid grid-cols-[6.5em_1fr] gap-2 text-[15px]">
                  <dt className={`text-xs leading-6 ${i + 1 === hl ? "text-main-text" : "text-sub"}`}>{cols[i]}</dt>
                  <dd className="leading-relaxed text-ink">
                    <Cell c={c} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {block.notes && block.notes.length > 0 && (
        <ul className="mt-3 space-y-0.5 text-xs leading-relaxed text-sub">
          {block.notes.map((n) => (
            <li key={n}>※ {n}</li>
          ))}
        </ul>
      )}
      {block.latestNotice && (
        <div className="mt-4">
          <LatestNotice />
        </div>
      )}
      <SourceLine ids={block.sourceIds} sources={sources} checked={block.checked} />
    </div>
  );
}

// ===== 番号つきの手順（縦の細い線で区切って横に並べる） =====
// Tailwind が見つけられるよう、段の数ごとのクラスを書き並べておく
const STEP_LAYOUT = {
  5: { grid: "@4xl:grid-cols-5", item: "@4xl:py-0 @4xl:pr-5", divider: "border-t border-line @4xl:border-t-0 @4xl:border-l @4xl:pl-5" },
  4: { grid: "@3xl:grid-cols-4", item: "@3xl:py-0 @3xl:pr-5", divider: "border-t border-line @3xl:border-t-0 @3xl:border-l @3xl:pl-5" },
  3: { grid: "@2xl:grid-cols-3", item: "@2xl:py-0 @2xl:pr-5", divider: "border-t border-line @2xl:border-t-0 @2xl:border-l @2xl:pl-5" },
} as const;
/** 資料のカードの中の手順：丸を線でつなぎ、「STEP 1」の札・名前・文・だれが／日数 */
function DocSteps({ block, sources }: { block: Extract<DeckBlock, { type: "steps" }>; sources: DeckSource[] }) {
  return (
    <div>
      {block.title && <BlockTitle>{block.title}</BlockTitle>}
      <ol>
        {block.steps.map((s, i) => {
          const last = i === block.steps.length - 1;
          return (
            <li key={`${i}-${s.title}`} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-3">
              <span className="flex flex-col items-center" aria-hidden="true">
                <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full border-[3px] border-sim-ink bg-sim-bg" />
                {!last && <span className="w-px flex-1 bg-sim-sub/40" />}
              </span>
              <div className={last ? "" : "pb-5"}>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="rounded-full bg-sim-seg px-2 py-0.5 text-xs tracking-[0.06em] text-sim-ink">STEP {i + 1}</span>
                  {s.days && <span className="text-[14px] font-bold text-sim-ink">{s.days === "要確認" ? "日数は要確認" : s.days}</span>}
                  {s.who && <span className="text-xs text-sim-sub">{s.who}</span>}
                </p>
                <p className="mt-1.5 text-[15px] font-semibold leading-snug text-sim-ink">{s.title}</p>
                <p className="mt-1 text-[15px] leading-[1.85] text-sim-ink">{s.body}</p>
                {s.say && <p className="mt-1.5 text-[15px] leading-[1.85] text-sim-sub">{s.say}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {block.note && <p className="mt-3 text-xs leading-relaxed text-sim-sub">※ {block.note}</p>}
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Steps({ block, sources }: { block: Extract<DeckBlock, { type: "steps" }>; sources: DeckSource[] }) {
  const doc = useContext(DeckDocContext);
  if (doc) return <DocSteps block={block} sources={sources} />;
  return <FlatSteps block={block} sources={sources} />;
}

function FlatSteps({ block, sources }: { block: Extract<DeckBlock, { type: "steps" }>; sources: DeckSource[] }) {
  const n = block.steps.length;
  const L = n >= 5 ? STEP_LAYOUT[5] : n === 4 ? STEP_LAYOUT[4] : STEP_LAYOUT[3];
  return (
    <div>
      {block.title && <h5 className={`${TITLE} mb-4`}>{block.title}</h5>}
      <ol className={`grid grid-cols-1 ${L.grid}`}>
        {block.steps.map((s, i) => (
          <li key={s.title} className={`flex flex-col py-4 first:pt-0 ${L.item} ${i > 0 ? L.divider : ""}`}>
            <span className="text-[28px] font-light leading-none tracking-tight text-main">{two(i + 1)}</span>
            <p className="mt-2 text-[15px] font-semibold leading-snug text-ink">{s.title}</p>
            <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{s.body}</p>
            {s.say && <p className="mt-2 text-[15px] leading-relaxed text-main-text">{s.say}</p>}
            {(s.who || s.days) && (
              <p className="mt-auto pt-2 text-xs text-sub">
                {s.who}
                {s.who && s.days && "　・　"}
                {s.days && (s.days === "要確認" ? "日数は要確認" : s.days)}
              </p>
            )}
          </li>
        ))}
      </ol>
      {block.note && <p className="mt-3 text-xs text-sub">※ {block.note}</p>}
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

/** 資料のカードの中の2つの流れ：箱と矢印でつなぐ（しくみの図）。最初の箱だけ黒い線 */
function DocStepsPair({ block, sources }: { block: Extract<DeckBlock, { type: "stepsPair" }>; sources: DeckSource[] }) {
  const side = (title: string, steps: string[]) => (
    <div className="min-w-0">
      <BlockTitle>{title}</BlockTitle>
      <ol className="flex flex-col items-stretch gap-1.5 @3xl:flex-row @3xl:flex-wrap @3xl:items-center">
        {steps.map((s, i) => (
          <li key={`${i}-${s}`} className="flex flex-col items-stretch gap-1.5 @3xl:flex-row @3xl:items-center">
            {i > 0 && (
              <span className="flex justify-center text-sim-sub" aria-hidden="true">
                <ArrowDown className="h-4 w-4 @3xl:hidden" />
                <ArrowRight className="hidden h-4 w-4 @3xl:block" />
              </span>
            )}
            <span
              className={`block rounded-[12px] px-3.5 py-2.5 text-[15px] leading-relaxed text-sim-ink @3xl:max-w-[16rem] ${
                i === 0 ? "border-[1.5px] border-sim-ink bg-sim-seg" : "border border-sim-line bg-sim-bg"
              }`}
            >
              {s}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <div>
      <div className="grid grid-cols-1 gap-7">
        {side(block.left.title, block.left.steps)}
        {side(block.right.title, block.right.steps)}
      </div>
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function StepsPair({ block, sources }: { block: Extract<DeckBlock, { type: "stepsPair" }>; sources: DeckSource[] }) {
  const doc = useContext(DeckDocContext);
  if (doc) return <DocStepsPair block={block} sources={sources} />;
  return <FlatStepsPair block={block} sources={sources} />;
}

function FlatStepsPair({ block, sources }: { block: Extract<DeckBlock, { type: "stepsPair" }>; sources: DeckSource[] }) {
  const side = (title: string, steps: string[], Icon: LucideIcon) => (
    <div>
      <h5 className="flex items-center gap-2 border-b-[1.5px] border-ink pb-2.5 text-[15px] font-bold text-ink md:text-base">
        <Icon className="h-4 w-4 text-main" aria-hidden="true" />
        {title}
      </h5>
      <ol>
        {steps.map((s, i) => (
          <li key={s} className="flex items-baseline gap-3 border-b border-line py-2.5 text-[15px] leading-relaxed text-ink">
            <span className="w-6 shrink-0 text-sm font-light tabular-nums text-main">{two(i + 1)}</span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <div>
      <div className="grid grid-cols-1 gap-8 @2xl:grid-cols-2 @2xl:gap-10">
        {side(block.left.title, block.left.steps, Bike)}
        {side(block.right.title, block.right.steps, Store)}
      </div>
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Cards({ block, sources }: { block: Extract<DeckBlock, { type: "cards" }>; sources: DeckSource[] }) {
  const caution = block.tone === "caution";
  const n = block.items.length;
  return (
    <div>
      {block.title && <BlockTitle className="mb-3">{block.title}</BlockTitle>}
      <ul className={`grid grid-cols-1 gap-x-8 @md:grid-cols-2 ${n % 3 === 0 ? "@3xl:grid-cols-3" : "@3xl:grid-cols-4"}`}>
        {block.items.map((c) => {
          const Icon = ICONS[c.icon];
          return (
            <li key={c.title} className="border-t border-line py-3.5">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <Icon className={`h-4 w-4 shrink-0 ${caution ? "text-warning" : "text-main"}`} aria-hidden="true" />
                {c.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-sub">{c.body}</p>
            </li>
          );
        })}
      </ul>
      <SourceLine ids={Array.from(new Set(block.items.flatMap((c) => c.sourceIds ?? [])))} sources={sources} />
    </div>
  );
}

function Points({ block, sources }: { block: Extract<DeckBlock, { type: "points" }>; sources: DeckSource[] }) {
  const doc = useContext(DeckDocContext);
  // 資料のカード：番号の丸 ＋ 15px・行間 1.8
  if (doc)
    return (
      <div>
        {block.title && <BlockTitle>{block.title}</BlockTitle>}
        <ol className="space-y-3">
          {block.items.map((t, i) => (
            <li key={`${i}-${t}`} className="flex gap-3 text-[15px] leading-[1.8] text-sim-ink">
              <span
                className="mt-[3px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-sim-seg text-xs tabular-nums text-sim-ink"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="min-w-0">{renderEmphasis(t)}</span>
            </li>
          ))}
        </ol>
        <SourceLine ids={block.sourceIds} sources={sources} />
      </div>
    );
  return (
    <div>
      {block.title && <h5 className={`${TITLE} mb-2`}>{block.title}</h5>}
      <ul className="border-t border-line">
        {block.items.map((t) => (
          <li key={t} className="flex gap-3 border-b border-line py-3 text-[15px] leading-relaxed text-ink">
            <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 self-start rounded-full bg-main" aria-hidden="true" />
            <span>{renderEmphasis(t)}</span>
          </li>
        ))}
      </ul>
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Bars({ block, sources }: { block: Extract<DeckBlock, { type: "bars" }>; sources: DeckSource[] }) {
  const max = Math.max(...block.items.map((i) => i.value), 1);
  return (
    <div>
      <BlockTitle className="!mb-0">{block.title}</BlockTitle>
      <p className={`${LABEL} mt-1 mb-4`}>単位　{block.unit}</p>
      <ul className="space-y-3.5">
        {block.items.map((it) => (
          <li key={it.label} className="grid grid-cols-[4.5em_1fr_auto] items-center gap-3">
            <span className="text-sm text-ink">{it.label}</span>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full ${it.estimate ? "bg-main/45" : "bg-main"}`}
                style={{ width: `${Math.max(6, (it.value / max) * 100)}%` }}
              />
            </div>
            <span className="whitespace-nowrap text-right text-[15px] tabular-nums text-ink">
              {it.value.toLocaleString("ja-JP")}
              {it.sub && <span className="ml-1 text-xs text-sub">{it.sub}</span>}
            </span>
          </li>
        ))}
      </ul>
      {block.notes?.map((n) => (
        <p key={n} className="mt-3 text-xs text-sub">
          ※ {n}
        </p>
      ))}
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Images({ block }: { block: Extract<DeckBlock, { type: "images" }> }) {
  const n = block.items.length;
  const grid = n === 1 ? "" : n === 2 ? "@xl:grid-cols-2" : "@xl:grid-cols-2 @3xl:grid-cols-3";
  return (
    <ul className={`grid grid-cols-1 gap-x-6 gap-y-5 ${grid}`}>
      {block.items.map((im) => (
        <li key={im.src} className="flex flex-col">
          <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-control bg-surface-2/50 p-2">
            <img src={im.src} alt={im.caption} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
          </div>
          <p className="mt-2 text-sm leading-snug text-ink">{im.caption}</p>
          <a
            href={im.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex min-h-[28px] items-center gap-1 text-xs text-sub underline decoration-line-strong underline-offset-4 [-webkit-tap-highlight-color:transparent]"
          >
            出典　{im.sourceLabel}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Talks({ block }: { block: Extract<DeckBlock, { type: "talks" }> }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 @2xl:grid-cols-2">
      {block.items.map((t) => (
        <li key={t.scene} className="border-t border-line py-4">
          <p className={LABEL}>{t.scene}</p>
          <p className="mt-1.5 text-base leading-relaxed text-ink md:text-[17px]">{t.line}</p>
          {t.point && <p className="mt-1.5 text-xs leading-relaxed text-sub">ポイント　{t.point}</p>}
        </li>
      ))}
    </ul>
  );
}

function Objections({ block, sources }: { block: Extract<DeckBlock, { type: "objections" }>; sources: DeckSource[] }) {
  return (
    <ol className="grid grid-cols-1 gap-x-10 @3xl:grid-cols-2">
      {block.items.map((o, i) => (
        <li key={o.say} className="flex flex-col border-t border-line py-4 @3xl:[&:nth-child(odd):last-child]:col-span-2">
          <p className="flex items-baseline gap-3 text-[15px] text-sub">
            <span className="text-[22px] font-light leading-none tabular-nums text-main">{two(i + 1)}</span>
            <span>「{o.say}」</span>
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink md:text-base">{o.answer}</p>
          {o.check && <p className="mt-2 text-xs text-sub">確かめること　{o.check}</p>}
          <div className="mt-auto">
            <SourceLine ids={o.sourceIds} sources={sources} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Donts({ block }: { block: Extract<DeckBlock, { type: "donts" }> }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 @2xl:grid-cols-2">
      {block.items.map((d) => (
        <li key={d.text} className="border-t border-line py-4">
          <p className="flex items-start gap-2 text-[15px] font-semibold text-ink md:text-base">
            <X className="mt-0.5 h-4 w-4 shrink-0 text-error" strokeWidth={2.4} aria-hidden="true" />
            {d.text}
          </p>
          <p className="mt-1 pl-6 text-sm leading-relaxed text-sub">{d.why}</p>
          {d.instead && (
            <p className="mt-2 flex items-start gap-2 text-[15px] leading-relaxed text-ink">
              <Check className="mt-1 h-4 w-4 shrink-0 text-contract" strokeWidth={2.4} aria-hidden="true" />
              {d.instead}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function Checklist({ block }: { block: Extract<DeckBlock, { type: "checklist" }> }) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 @2xl:grid-cols-2">
      {block.groups.map((g) => (
        <section key={g.title}>
          <h5 className="border-b-[1.5px] border-ink pb-2.5 text-[15px] font-bold text-ink md:text-base">{g.title}</h5>
          <ul>
            {g.items.map((t) => (
              <li key={t} className="flex items-start gap-3 border-b border-line py-2.5 text-[15px] leading-relaxed text-ink">
                <span className="mt-1 h-4 w-4 shrink-0 rounded-[4px] border border-line-strong" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Strengths({ block, sources }: { block: Extract<DeckBlock, { type: "strengths" }>; sources: DeckSource[] }) {
  return (
    <ol className="grid grid-cols-1 gap-x-10 @2xl:grid-cols-2">
      {block.items.map((s, i) => (
        <li
          key={s.what}
          className="flex flex-col border-t border-line py-5 @2xl:[&:nth-child(odd):last-child]:col-span-2"
        >
          <div className="flex items-baseline gap-3">
            <span className="text-[30px] font-light leading-none tabular-nums text-main">{two(i + 1)}</span>
            <h5 className="text-base font-bold leading-snug text-ink md:text-lg">{s.what}</h5>
          </div>
          <dl className="mt-3 grid grid-cols-[6.5em_1fr] gap-x-3 gap-y-2 text-[15px] leading-relaxed">
            <dt className="pt-0.5 text-xs leading-6 text-sub">なぜ強いか</dt>
            <dd className="text-ink">{s.why}</dd>
            <dt className="pt-0.5 text-xs leading-6 text-sub">どう言うか</dt>
            <dd className="text-main-text">{s.pitch}</dd>
            <dt className="pt-0.5 text-xs leading-6 text-sub">根拠</dt>
            <dd className="text-ink">{s.evidence}</dd>
          </dl>
          <div className="mt-auto">
            <SourceLine ids={s.sourceIds} sources={sources} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Simulation({ sim, sources }: { sim: DeckSimulation; sources: DeckSource[] }) {
  const [sales, setSales] = useState(sim.salesLevels[Math.min(1, sim.salesLevels.length - 1)] ?? 0);
  const results = simulateAll(sim, sales);
  return (
    <div>
      <BlockTitle className="!mb-0">{sim.title}</BlockTitle>
      <div className="mt-3">
        <p className={LABEL}>計算の前提</p>
        <ul className="mt-1.5 space-y-0.5 text-sm leading-relaxed text-sub">
          {sim.assumptions.map((a) => (
            <li key={a}>・{a}</li>
          ))}
        </ul>
      </div>
      <div role="radiogroup" aria-label="月の売上（税込）" className="mt-4 grid grid-cols-2 gap-2 @xl:flex @xl:flex-wrap">
        {sim.salesLevels.map((v) => {
          const on = v === sales;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSales(v)}
              className={`min-h-[44px] rounded-full border px-4 text-sm transition-none [-webkit-tap-highlight-color:transparent] ${
                on ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink"
              }`}
            >
              月の売上 {manYen(v)}
            </button>
          );
        })}
      </div>
      <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-6 @2xl:grid-cols-2">
        {results.map((r, pi) => {
          const plan = sim.plans[pi];
          return (
            <section key={r.plan}>
              <div className="flex items-baseline justify-between gap-2 border-b-[1.5px] border-ink pb-2.5">
                <h6 className="text-base font-bold text-ink">{r.plan}</h6>
                <span className="text-xs text-sub">商品代金（税抜）{yen(r.net)}</span>
              </div>
              <dl className="text-[15px]">
                {r.lines.map((l) => (
                  <div key={l.label} className="flex items-baseline justify-between gap-2 border-b border-line py-2.5">
                    <dt className="text-ink">
                      {l.label}
                      {l.optional && <span className="ml-1 text-xs text-sub">（借りる場合）</span>}
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap tabular-nums text-ink">
                      {l.upTo && <span className="mr-1 text-xs text-sub">最大</span>}
                      {yen(l.yen)}
                    </dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-2 border-b border-line py-3">
                  <dt className="font-semibold text-ink">出前館への支払い（目安）</dt>
                  <dd className="whitespace-nowrap text-lg font-bold tabular-nums text-main-text">{yen(r.total)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 py-3">
                  <dt className="text-ink">売上から引いた額</dt>
                  <dd className="whitespace-nowrap text-lg font-semibold tabular-nums text-ink">{yen(r.remain)}</dd>
                </div>
              </dl>
              <p className="text-xs text-sub">売上のうち出前館への支払いはおよそ {Math.round(r.share * 100)}%（材料費・人件費は別）</p>
              {plan?.note && <p className="mt-1 text-xs text-sub">※ {plan.note}</p>}
            </section>
          );
        })}
      </div>
      <div className="mt-5">
        <LatestNotice />
      </div>
      <SourceLine ids={sim.sourceIds} sources={sources} />
    </div>
  );
}

function SourcesList({ sources }: { sources: DeckSource[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-10 @2xl:grid-cols-2">
      {sources.map((s) => (
        <li key={s.id} className="border-t border-line">
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[56px] items-center gap-3 py-3 transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] text-ink">{s.label}</span>
              <span className="block text-xs text-sub">確認日 {fmtDate(s.checkedDate)}</span>
            </span>
            <ExternalLink className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Note({ block, sources }: { block: Extract<DeckBlock, { type: "note" }>; sources: DeckSource[] }) {
  const warn = block.tone === "warning";
  const Icon = warn ? AlertTriangle : Info;
  return (
    <div>
      <p className={`flex items-start gap-2 text-[15px] leading-relaxed ${warn ? "text-warning-text" : "text-ink"}`}>
        <Icon className={`mt-1 h-4 w-4 shrink-0 ${warn ? "" : "text-main"}`} aria-hidden="true" />
        <span>{renderEmphasis(block.body)}</span>
      </p>
      <SourceLine ids={block.sourceIds} sources={sources} />
    </div>
  );
}

/** 図になる部品（資料のカードでは文より先に出す） */
const FIGURES = new Set<DeckBlock["type"]>(["kpis", "table", "steps", "stepsPair", "bars", "images", "simulation"]);
export const isDeckFigure = (b: DeckBlock): boolean => FIGURES.has(b.type);

function Split({ block, sources }: { block: Extract<DeckBlock, { type: "split" }>; sources: DeckSource[] }) {
  const doc = useContext(DeckDocContext);
  // 資料のカードでは「図 → 文」の順にする（左に図が無く、右にだけあるときは右を先に出す）
  const swap = doc && !block.left.some(isDeckFigure) && block.right.some(isDeckFigure);
  const first = swap ? block.right : block.left;
  const second = swap ? block.left : block.right;
  // 左右に並べる（右が空かないように、図・画像を文の横に置く）。せまい画面は縦
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-9 @3xl:grid-cols-2">
      <div className="min-w-0 space-y-9">
        {first.map((b, i) => (
          <DeckBlockView key={i} block={b} sources={sources} />
        ))}
      </div>
      <div className="min-w-0 space-y-9">
        {second.map((b, i) => (
          <DeckBlockView key={i} block={b} sources={sources} />
        ))}
      </div>
    </div>
  );
}

export function DeckBlockView({ block, sources }: { block: DeckBlock; sources: DeckSource[] }) {
  switch (block.type) {
    case "kpis":
      return <Kpis block={block} sources={sources} />;
    case "table":
      return <Table block={block} sources={sources} />;
    case "steps":
      return <Steps block={block} sources={sources} />;
    case "stepsPair":
      return <StepsPair block={block} sources={sources} />;
    case "cards":
      return <Cards block={block} sources={sources} />;
    case "split":
      return <Split block={block} sources={sources} />;
    case "points":
      return <Points block={block} sources={sources} />;
    case "bars":
      return <Bars block={block} sources={sources} />;
    case "images":
      return <Images block={block} />;
    case "talks":
      return <Talks block={block} />;
    case "objections":
      return <Objections block={block} sources={sources} />;
    case "donts":
      return <Donts block={block} />;
    case "checklist":
      return <Checklist block={block} />;
    case "strengths":
      return <Strengths block={block} sources={sources} />;
    case "simulation":
      return <Simulation sim={block.sim} sources={sources} />;
    case "sources":
      return <SourcesList sources={sources} />;
    case "note":
      return <Note block={block} sources={sources} />;
  }
}

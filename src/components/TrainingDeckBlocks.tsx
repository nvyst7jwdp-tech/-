// 資料型の研修スライドの部品（データは src/data/trainingDeckTypes.ts）。
// 白いパネルに細い区切り線、色はアイコンなど小さな目印だけ。太字は見出しと選んでいるものだけ。
// 並びは章の中身の幅（@container）で切り替える：スマホ1列、iPad・PC 2〜3列。
import {
  AlertTriangle,
  BadgeCheck,
  Bike,
  CalendarCheck2,
  ChartColumn,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  MapPin,
  Megaphone,
  MessageCircle,
  Moon,
  Phone,
  ShieldCheck,
  Store,
  Tablet,
  UtensilsCrossed,
  Users,
  XCircle,
  JapaneseYen,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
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
  x: XCircle,
  check: CheckCircle2,
  doc: FileText,
  phone: Phone,
};

/** 白×カラフル：大きな数字・カードの目印の色を順に変える（テーマの色の名前だけを使う） */
const TINTS = [
  { soft: "bg-main-soft", text: "text-main-text", dot: "bg-main" },
  { soft: "bg-appo-soft", text: "text-appo-text", dot: "bg-appo" },
  { soft: "bg-contract-soft", text: "text-contract-text", dot: "bg-contract" },
  { soft: "bg-accent-soft", text: "text-accent-text", dot: "bg-accent" },
  { soft: "bg-listing-soft", text: "text-listing-text", dot: "bg-listing" },
] as const;
const tint = (i: number) => TINTS[i % TINTS.length];

const PANEL = "rounded-card bg-canvas/70 p-3.5 md:p-4";
const H = "text-[15px] font-bold text-ink md:text-base";
const LATEST = "商談前に公式ページで最新を確認してください";

const yen = (n: number) => `${Math.round(n).toLocaleString("ja-JP")}円`;
/** 売上の候補は「30万円」のように短く出す */
const manYen = (n: number) => (n % 10000 === 0 ? `${(n / 10000).toLocaleString("ja-JP")}万円` : yen(n));

function fmtDate(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : ymd;
}

function SourceLinks({ ids, sources }: { ids?: string[]; sources: DeckSource[] }) {
  const list = (ids ?? []).map((id) => sources.find((s) => s.id === id)).filter((s): s is DeckSource => !!s);
  if (list.length === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sub">
      <span>出典</span>
      {list.map((s) => (
        <a
          key={s.id}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[28px] items-center gap-1 text-appo-text underline underline-offset-2 [-webkit-tap-highlight-color:transparent]"
        >
          {s.label}
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      ))}
    </p>
  );
}

function CheckedRow({ checked }: { checked: DeckChecked[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {checked.map((c) => (
        <span key={c.label} className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs text-sub shadow-xs">
          <CalendarCheck2 className="h-3.5 w-3.5 text-appo" aria-hidden="true" />
          {c.label}　確認日 {fmtDate(c.date)}
        </span>
      ))}
    </div>
  );
}

function LatestNotice() {
  return (
    <p className="flex items-start gap-1.5 rounded-control bg-warning-soft px-3 py-2 text-xs font-semibold text-warning-text md:text-sm">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {LATEST}
    </p>
  );
}

function cellText(c: DeckCell): string {
  return typeof c === "string" ? c : c.text;
}
function Cell({ c }: { c: DeckCell }) {
  if (typeof c === "string") return <>{c}</>;
  if (c.tone === "check")
    return (
      <span className="inline-block rounded-[6px] border border-dashed border-line-strong bg-surface-2 px-1.5 py-0.5 text-xs font-semibold text-sub">
        {c.text}
      </span>
    );
  if (c.tone === "good")
    return (
      <span className="inline-flex items-center gap-1 text-contract-text">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        {c.text}
      </span>
    );
  return <span className="text-sub">{c.text}</span>;
}

// ===== 大きな数字（最大3つ） =====
function Kpis({ block, sources }: { block: Extract<DeckBlock, { type: "kpis" }>; sources: DeckSource[] }) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-3">
        {block.items.map((k, i) => (
          <div key={k.label} className="flex items-center gap-3 rounded-card bg-surface p-3.5 shadow-xs @md:flex-col @md:text-center">
            <div className={`flex h-[72px] w-[72px] shrink-0 flex-col items-center justify-center rounded-full ${tint(i).soft} @md:h-24 @md:w-24`}>
              <span className={`text-2xl font-bold leading-none tabular-nums ${tint(i).text} @md:text-3xl`}>{k.value}</span>
              {k.unit && <span className={`mt-0.5 text-[11px] font-semibold ${tint(i).text}`}>{k.unit}</span>}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{k.label}</p>
              {k.note && <p className="mt-0.5 text-xs text-sub">{k.note}</p>}
            </div>
          </div>
        ))}
      </div>
      <SourceLinks ids={Array.from(new Set(block.items.flatMap((k) => k.sourceIds)))} sources={sources} />
    </div>
  );
}

// ===== 表（広い画面は表、せまい画面は1行ずつのカード） =====
function Table({ block, sources }: { block: Extract<DeckBlock, { type: "table" }>; sources: DeckSource[] }) {
  const hl = block.highlightCol;
  const cols = block.columns.slice(1);
  return (
    <div className={PANEL}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h5 className={H}>{block.title}</h5>
        <CheckedRow checked={block.checked} />
      </div>
      {block.lead && <p className="mb-2 text-sm text-sub">{block.lead}</p>}
      {block.latestNotice && (
        <div className="mb-2.5">
          <LatestNotice />
        </div>
      )}
      {/* 広い画面：表 */}
      <div className="hidden overflow-x-auto rounded-control bg-surface shadow-xs @xl:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {block.columns.map((c, i) => (
                <th
                  key={c}
                  scope="col"
                  className={`px-3 py-2.5 text-xs font-semibold ${i === hl ? "bg-main-soft/60 text-main-text" : "text-sub"} ${i === 0 ? "w-[22%]" : ""}`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r) => (
              <tr key={r.head} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-3 py-2.5 align-top text-sm font-semibold text-ink">
                  {r.head}
                </th>
                {r.cells.map((c, i) => (
                  <td key={i} className={`px-3 py-2.5 align-top leading-relaxed text-ink ${i + 1 === hl ? "bg-main-soft/25" : ""}`}>
                    <Cell c={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* せまい画面：1行ずつ */}
      <ul className="divide-y divide-line rounded-control bg-surface shadow-xs @xl:hidden">
        {block.rows.map((r) => (
          <li key={r.head} className="px-3 py-2.5">
            <p className="text-sm font-semibold text-ink">{r.head}</p>
            <dl className="mt-1 space-y-1">
              {r.cells.map((c, i) => (
                <div key={i} className="grid grid-cols-[6.5em_1fr] gap-2 text-sm">
                  <dt className={`text-xs leading-5 ${i + 1 === hl ? "font-semibold text-main-text" : "text-sub"}`}>{cols[i]}</dt>
                  <dd className="leading-relaxed text-ink" aria-label={`${cols[i]}：${cellText(c)}`}>
                    <Cell c={c} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {block.notes && block.notes.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-xs leading-relaxed text-sub">
          {block.notes.map((n) => (
            <li key={n}>※ {n}</li>
          ))}
        </ul>
      )}
      <SourceLinks ids={block.sourceIds} sources={sources} />
    </div>
  );
}

// ===== 番号つきの手順 =====
function Steps({ block, sources }: { block: Extract<DeckBlock, { type: "steps" }>; sources: DeckSource[] }) {
  const n = block.steps.length;
  const grid = n >= 5 ? "@3xl:grid-cols-5" : n === 4 ? "@3xl:grid-cols-4" : "@3xl:grid-cols-3";
  return (
    <div className={PANEL}>
      {block.title && <h5 className={`${H} mb-2.5`}>{block.title}</h5>}
      <ol className={`grid grid-cols-1 gap-2.5 @md:grid-cols-2 ${grid}`}>
        {block.steps.map((s, i) => (
          <li key={s.title} className="flex flex-col rounded-card bg-surface p-3 shadow-xs">
            <div className="flex items-center gap-2">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${tint(i).soft} ${tint(i).text}`}>
                {i + 1}
              </span>
              <p className="text-sm font-semibold leading-snug text-ink">{s.title}</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink">{s.body}</p>
            {s.say && (
              <p className="mt-2 flex items-start gap-1.5 rounded-control bg-main-soft/40 px-2.5 py-2 text-sm leading-relaxed text-ink">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-main" aria-hidden="true" />
                <span>{s.say}</span>
              </p>
            )}
            {(s.who || s.days) && (
              <div className="mt-auto flex flex-wrap gap-1.5 pt-2 text-xs text-sub">
                {s.who && <span className="rounded-full bg-surface-2 px-2 py-0.5">{s.who}</span>}
                {s.days && (
                  <span
                    className={
                      s.days === "要確認"
                        ? "rounded-[6px] border border-dashed border-line-strong bg-surface-2 px-1.5 py-0.5 font-semibold"
                        : "rounded-full bg-appo-soft px-2 py-0.5 text-appo-text"
                    }
                  >
                    {s.days === "要確認" ? "日数は要確認" : s.days}
                  </span>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
      {block.note && <p className="mt-2 text-xs text-sub">※ {block.note}</p>}
      <SourceLinks ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function StepsPair({ block, sources }: { block: Extract<DeckBlock, { type: "stepsPair" }>; sources: DeckSource[] }) {
  const side = (title: string, steps: string[], ti: number, Icon: LucideIcon) => (
    <div className="rounded-card bg-surface p-3.5 shadow-xs">
      <div className="mb-2 flex items-center gap-2">
        <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tint(ti).soft}`}>
          <Icon className={`h-5 w-5 ${tint(ti).text}`} aria-hidden="true" />
        </span>
        <h5 className="text-sm font-bold text-ink md:text-[15px]">{title}</h5>
      </div>
      <ol className="divide-y divide-line">
        {steps.map((s, i) => (
          <li key={s} className="flex items-start gap-2.5 py-2 text-sm leading-relaxed text-ink">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${tint(ti).soft} ${tint(ti).text}`}>
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <div>
      <div className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2">
        {side(block.left.title, block.left.steps, 1, Bike)}
        {side(block.right.title, block.right.steps, 2, Store)}
      </div>
      <SourceLinks ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Cards({ block, sources }: { block: Extract<DeckBlock, { type: "cards" }>; sources: DeckSource[] }) {
  const caution = block.tone === "caution";
  const n = block.items.length;
  return (
    <div>
      {block.title && <h5 className={`${H} mb-2`}>{block.title}</h5>}
      <ul className={`grid grid-cols-1 gap-2.5 @md:grid-cols-2 ${n % 3 === 0 ? "@3xl:grid-cols-3" : "@3xl:grid-cols-4"}`}>
        {block.items.map((c, i) => {
          const Icon = ICONS[c.icon];
          return (
            <li key={c.title} className="flex items-start gap-3 rounded-card bg-surface p-3 shadow-xs @3xl:flex-col">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${caution ? "bg-warning-soft" : tint(i).soft}`}>
                <Icon className={`h-5 w-5 ${caution ? "text-warning-text" : tint(i).text}`} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{c.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-sub">{c.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <SourceLinks ids={Array.from(new Set(block.items.flatMap((c) => c.sourceIds ?? [])))} sources={sources} />
    </div>
  );
}

function Points({ block, sources }: { block: Extract<DeckBlock, { type: "points" }>; sources: DeckSource[] }) {
  return (
    <div className={`${PANEL} h-full`}>
      {block.title && <h5 className={`${H} mb-1.5`}>{block.title}</h5>}
      <ul className="divide-y divide-line">
        {block.items.map((t) => (
          <li key={t} className="flex items-start gap-2 py-2 text-sm leading-relaxed text-ink md:text-[15px]">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-contract" aria-hidden="true" />
            <span>{renderEmphasis(t)}</span>
          </li>
        ))}
      </ul>
      <SourceLinks ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Bars({ block, sources }: { block: Extract<DeckBlock, { type: "bars" }>; sources: DeckSource[] }) {
  const max = Math.max(...block.items.map((i) => i.value), 1);
  return (
    <div className={`${PANEL} h-full`}>
      <h5 className={`${H} mb-0.5`}>{block.title}</h5>
      <p className="mb-2.5 text-xs text-sub">単位：{block.unit}</p>
      <ul className="space-y-2.5">
        {block.items.map((it, i) => (
          <li key={it.label} className="grid grid-cols-[4.5em_1fr] items-center gap-2">
            <span className="text-sm font-semibold text-ink">{it.label}</span>
            <div className="flex items-center gap-2">
              <div className="h-7 min-w-0 flex-1 overflow-hidden rounded-full bg-surface">
                <div
                  className={`h-full rounded-full ${it.estimate ? "bg-main/45" : i === block.items.length - 1 ? "bg-main" : "bg-main/70"}`}
                  style={{ width: `${Math.max(8, (it.value / max) * 100)}%` }}
                />
              </div>
              <span className="w-[7em] shrink-0 whitespace-nowrap text-right text-sm font-semibold tabular-nums text-ink">
                {it.value.toLocaleString("ja-JP")}
                {it.sub && <span className="ml-1 text-xs font-normal text-sub">{it.sub}</span>}
              </span>
            </div>
          </li>
        ))}
      </ul>
      {block.notes?.map((n) => (
        <p key={n} className="mt-2 text-xs text-sub">
          ※ {n}
        </p>
      ))}
      <SourceLinks ids={block.sourceIds} sources={sources} />
    </div>
  );
}

function Images({ block }: { block: Extract<DeckBlock, { type: "images" }> }) {
  const n = block.items.length;
  const grid = n === 1 ? "" : n === 2 ? "@xl:grid-cols-2" : "@xl:grid-cols-2 @3xl:grid-cols-3";
  return (
    <ul className={`grid grid-cols-1 gap-2.5 ${grid}`}>
      {block.items.map((im) => (
        <li key={im.src} className="flex flex-col overflow-hidden rounded-card bg-surface shadow-xs">
          <div className="flex aspect-[4/3] items-center justify-center bg-surface-2/60 p-2">
            <img src={im.src} alt={im.caption} loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" />
          </div>
          <div className="flex flex-1 flex-col justify-between gap-1 p-2.5">
            <p className="text-sm leading-snug text-ink">{im.caption}</p>
            <a
              href={im.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[28px] items-center gap-1 text-xs text-appo-text underline underline-offset-2 [-webkit-tap-highlight-color:transparent]"
            >
              出典：{im.sourceLabel}
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Talks({ block }: { block: Extract<DeckBlock, { type: "talks" }> }) {
  return (
    <ul className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2">
      {block.items.map((t, i) => (
        <li key={t.scene} className="rounded-card bg-surface p-3.5 shadow-xs">
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tint(i).soft} ${tint(i).text}`}>{t.scene}</span>
          <p className="mt-2 flex items-start gap-1.5 text-[15px] leading-relaxed text-ink">
            <MessageCircle className="mt-1 h-4 w-4 shrink-0 text-main" aria-hidden="true" />
            <span>{t.line}</span>
          </p>
          {t.point && <p className="mt-1.5 text-xs leading-relaxed text-sub">ポイント：{t.point}</p>}
        </li>
      ))}
    </ul>
  );
}

function Objections({ block, sources }: { block: Extract<DeckBlock, { type: "objections" }>; sources: DeckSource[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2.5 @3xl:grid-cols-2">
      {block.items.map((o, i) => (
        <li key={o.say} className="flex flex-col rounded-card bg-surface p-3.5 shadow-xs">
          <p className="flex items-start gap-2 text-sm text-sub">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold text-sub">{i + 1}</span>
            <span className="pt-0.5">お店「{o.say}」</span>
          </p>
          <p className="mt-2 rounded-control bg-main-soft/40 px-3 py-2 text-[15px] leading-relaxed text-ink">
            <span className="mr-1 text-xs font-bold text-main-text">返し方</span>
            {o.answer}
          </p>
          {o.check && <p className="mt-2 text-xs text-sub">確かめること：{o.check}</p>}
          <div className="mt-auto">
            <SourceLinks ids={o.sourceIds} sources={sources} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Donts({ block }: { block: Extract<DeckBlock, { type: "donts" }> }) {
  return (
    <ul className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2">
      {block.items.map((d) => (
        <li key={d.text} className="rounded-card bg-surface p-3.5 shadow-xs">
          <p className="flex items-start gap-2 text-[15px] font-semibold text-ink">
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" aria-hidden="true" />
            {d.text}
          </p>
          <p className="mt-1 pl-7 text-sm leading-relaxed text-sub">理由：{d.why}</p>
          {d.instead && (
            <p className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-ink">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-contract" aria-hidden="true" />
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
    <div className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2">
      {block.groups.map((g, gi) => (
        <section key={g.title} className="rounded-card bg-surface p-3.5 shadow-xs">
          <h5 className="mb-1 flex items-center gap-2 text-sm font-bold text-ink md:text-[15px]">
            <span className={`h-2.5 w-2.5 rounded-full ${tint(gi).dot}`} aria-hidden="true" />
            {g.title}
          </h5>
          <ul className="divide-y divide-line">
            {g.items.map((t) => (
              <li key={t} className="flex items-start gap-2 py-2 text-sm leading-relaxed text-ink">
                <span className="mt-0.5 h-4 w-4 shrink-0 rounded-[4px] border border-line-strong bg-surface" aria-hidden="true" />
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
    <ol className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2 @5xl:grid-cols-3">
      {block.items.map((s, i) => (
        <li
          key={s.what}
          className="flex flex-col rounded-card bg-surface p-3.5 shadow-xs @2xl:[&:nth-child(odd):last-child]:col-span-2 @5xl:[&:nth-child(odd):last-child]:col-span-1"
        >
          <div className="flex items-center gap-2.5">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${tint(i).soft} ${tint(i).text}`}>
              {i + 1}
            </span>
            <h5 className="text-[15px] font-bold leading-snug text-ink md:text-base">{s.what}</h5>
          </div>
          <dl className="mt-2.5 divide-y divide-line text-sm leading-relaxed">
            <div className="py-1.5">
              <dt className="text-xs text-sub">なぜ強いか</dt>
              <dd className="text-ink">{s.why}</dd>
            </div>
            <div className="py-1.5">
              <dt className="text-xs text-sub">営業でどう言うか</dt>
              <dd className="text-ink">{s.pitch}</dd>
            </div>
            <div className="py-1.5">
              <dt className="text-xs text-sub">根拠</dt>
              <dd className="text-ink">{s.evidence}</dd>
            </div>
          </dl>
          <div className="mt-auto">
            <SourceLinks ids={s.sourceIds} sources={sources} />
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
    <div className={PANEL}>
      <h5 className={`${H} mb-2`}>{sim.title}</h5>
      <div className="mb-2.5 rounded-control bg-surface px-3 py-2.5 shadow-xs">
        <p className="mb-1 text-xs font-semibold text-sub">計算の前提</p>
        <ul className="space-y-0.5 text-xs leading-relaxed text-ink">
          {sim.assumptions.map((a) => (
            <li key={a}>・{a}</li>
          ))}
        </ul>
      </div>
      <div className="mb-2.5">
        <LatestNotice />
      </div>
      <div role="radiogroup" aria-label="月の売上（税込）" className="mb-3 grid grid-cols-2 gap-2 @xl:flex @xl:flex-wrap">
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
      <div className="grid grid-cols-1 gap-2.5 @2xl:grid-cols-2">
        {results.map((r, pi) => {
          const plan = sim.plans[pi];
          return (
            <section key={r.plan} className="rounded-card bg-surface p-3.5 shadow-xs">
              <div className="flex items-baseline justify-between gap-2">
                <h6 className="text-[15px] font-bold text-ink">{r.plan}</h6>
                <span className="text-xs text-sub">商品代金（税抜）{yen(r.net)}</span>
              </div>
              <dl className="mt-2 divide-y divide-line text-sm">
                {r.lines.map((l) => (
                  <div key={l.label} className="flex items-baseline justify-between gap-2 py-1.5">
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
                <div className="flex items-baseline justify-between gap-2 py-2">
                  <dt className="font-semibold text-ink">出前館への支払い（目安）</dt>
                  <dd className="font-bold tabular-nums text-main-text">{yen(r.total)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 py-2">
                  <dt className="text-ink">売上から引いた額</dt>
                  <dd className="font-semibold tabular-nums text-contract-text">{yen(r.remain)}</dd>
                </div>
              </dl>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-contract-soft" aria-hidden="true">
                <div className="h-full rounded-full bg-main/70" style={{ width: `${Math.min(100, r.share * 100)}%` }} />
              </div>
              <p className="mt-1 text-xs text-sub">
                売上のうち出前館への支払いはおよそ {Math.round(r.share * 100)}%（材料費・人件費は別）
              </p>
              {plan?.note && <p className="mt-1 text-xs text-sub">※ {plan.note}</p>}
            </section>
          );
        })}
      </div>
      <SourceLinks ids={sim.sourceIds} sources={sources} />
    </div>
  );
}

function SourcesList({ sources }: { sources: DeckSource[] }) {
  return (
    <ul className="grid grid-cols-1 divide-y divide-line rounded-card bg-surface shadow-xs @2xl:grid-cols-2 @2xl:divide-y-0">
      {sources.map((s) => (
        <li key={s.id} className="@2xl:border-b @2xl:border-line">
          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[56px] items-center gap-3 px-3.5 py-2.5 transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            <FileText className="h-5 w-5 shrink-0 text-appo" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-ink">{s.label}</span>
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
    <div className={`rounded-control px-3.5 py-3 ${warn ? "bg-warning-soft text-warning-text" : "bg-appo-soft text-appo-text"}`}>
      <p className="flex items-start gap-2 text-sm leading-relaxed md:text-[15px]">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{renderEmphasis(block.body)}</span>
      </p>
      <SourceLinks ids={block.sourceIds} sources={sources} />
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
      // 左右に並べる（右が空かないように、図・画像を文の横に置く）。せまい画面は縦
      return (
        <div className="grid grid-cols-1 gap-3 @3xl:grid-cols-2">
          <div className="min-w-0 space-y-3">
            {block.left.map((b, i) => (
              <DeckBlockView key={i} block={b} sources={sources} />
            ))}
          </div>
          <div className="min-w-0 space-y-3">
            {block.right.map((b, i) => (
              <DeckBlockView key={i} block={b} sources={sources} />
            ))}
          </div>
        </div>
      );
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

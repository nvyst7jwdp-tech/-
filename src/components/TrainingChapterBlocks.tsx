import { AlertTriangle, CheckCircle2, Clock, HelpCircle, Info, MessageCircle } from "lucide-react";
import { Fragment } from "react";
import { KeyPointBox, renderEmphasis } from "./TrainingEmphasis";
import { ExpandableList } from "./TrainingExpandable";
import { pickIcon } from "./salesDeckIllust";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import type {
  Block,
  BundleDiscount,
  CostCompareRow,
  Money,
  PlanTable,
} from "../data/trainingLessonTypes";
import { BeforeAfterVisual, CompareAnglesView, DifferentiationChart, FlowStepsView } from "./TrainingCharts";
import { FaqList, FitLists, ReferenceList } from "./TrainingPractice";
import { PricingTables } from "./TrainingPricingTables";
import { TrainingDataChart } from "./TrainingDataChart";
import { TrainingVisualSlide } from "./TrainingVisualSlide";
import { DeckBlockView } from "./TrainingDeckBlocks";

type VisualSlides = Parameters<typeof TrainingVisualSlide>[0]["slides"];

// ===== 金額・表の部品（データが入ったときに使う入れ物。金額は右揃え、確かめられないものは「公式で確認」） =====
const OFFICIAL_CHECK = "公式で確認";

function isMoney(v: unknown): v is Money {
  return typeof v === "object" && v !== null && "amountYen" in v;
}

export function moneyText(m: Money): string {
  if (m.status === "official_check" || m.amountYen === null) return OFFICIAL_CHECK;
  const unit = m.unit ? `/${m.unit}` : "";
  const tax = m.tax === "不明" ? "" : `（${m.tax}）`;
  return `${m.amountYen.toLocaleString("ja-JP")}円${unit}${tax}`;
}

/** 「公式で確認」は緑の文字ではなく、破線の枠のタグで出す */
function OfficialCheckTag() {
  return (
    <span className="inline-block whitespace-nowrap rounded-[6px] border border-dashed border-line-strong bg-surface-2 px-1.5 py-0.5 text-xs font-semibold text-sub">
      {OFFICIAL_CHECK}
    </span>
  );
}

const UNIT_LABEL: Record<NonNullable<Money["unit"]>, string> = { 月: "月額", 年: "年額", 回: "1回あたり", 一括: "一括" };

/** 金額だけ（注記は表の外へ出す）。compact なら単位・税区分も付けない（表の下に一度だけ書く） */
function MoneyAmount({ m, compact }: { m: Money; compact?: boolean }) {
  if (m.status === "official_check" || m.amountYen === null) return <OfficialCheckTag />;
  const yen = <span className="whitespace-nowrap tabular-nums">{m.amountYen.toLocaleString("ja-JP")}円</span>;
  if (compact) return yen;
  const unit = m.unit ? `/${m.unit}` : "";
  const tax = m.tax === "不明" ? "" : `・${m.tax}`;
  return (
    <>
      {yen}
      {(unit || tax) && <span className="block text-[11px] font-normal text-sub">{`${unit}${tax}`.replace(/^・/, "")}</span>}
    </>
  );
}

function Marker({ n }: { n: number }) {
  return <sup className="ml-0.5 text-[10px] font-semibold text-warning-text">※{n}</sup>;
}

function fmtDate(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? `${m[1]}/${Number(m[2])}/${Number(m[3])}` : ymd;
}

function DateTag({ ymd }: { ymd: string }) {
  return (
    <span className="inline-block whitespace-nowrap rounded-[6px] border border-line bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-sub">
      確認日 {fmtDate(ymd)}
    </span>
  );
}

function uniq<T>(list: T[]): T[] {
  return Array.from(new Set(list));
}

/**
 * 「提供エリア」のような長い補足の列（先頭以外の key が area の列）。
 * スマホでは列にせず、各行の下に別の行で出す（列が1文字幅まで縮んで縦書きになるのを防ぐ）。
 */
function isSubRowColumn(c: PlanTable["columns"][number], index: number): boolean {
  return index > 0 && c.key === "area";
}
/** この文字数以下の短い文字のマス（例：1ギガ、タイプC）は途中で改行しない */
const NOWRAP_TEXT_MAX = 6;

function PlanTableView({ table }: { table: PlanTable }) {
  const moneys = table.groups.flatMap((g) => g.rows.flatMap((r) => Object.values(r.cells).filter(isMoney)));
  const priced = moneys.filter((m) => m.amountYen !== null && m.status !== "official_check");
  // 単位と税区分が全部同じなら、マスには金額だけを出し、表の下に一度だけ書く
  const uniform =
    priced.length > 0 && priced.every((m) => m.unit === priced[0].unit && m.tax === priced[0].tax);
  const basis = uniform
    ? [priced[0].unit ? UNIT_LABEL[priced[0].unit] : "", priced[0].tax === "不明" ? "" : priced[0].tax]
        .filter(Boolean)
        .join("・")
    : "";
  // 金額のマスに入っていた長い出典・注記は、表の下にまとめる（最大2行）
  const notes = uniq(moneys.map((m) => m.note?.trim() ?? "").filter(Boolean));
  const dates = uniq(moneys.map((m) => m.checkedDate).filter(Boolean)).sort();

  return (
    <div className="space-y-2">
      {/* スマホでも横スクロールにならない幅（最小幅なし・金額は折り返さない・見出しは折り返す） */}
      <div className="max-w-full min-w-0 overflow-x-auto rounded-control border border-line">
        <table className="w-full border-collapse text-xs text-ink">
          <thead>
            <tr className="bg-surface-2">
              {table.columns.map((c, ci) => (
                <th
                  key={c.key}
                  className={`px-1.5 py-2 align-bottom font-semibold sm:px-2.5 ${c.align === "right" ? "text-right" : "text-left"} ${
                    isSubRowColumn(c, ci) ? "hidden sm:table-cell" : ""
                  }`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.groups.map((g) => (
              <PlanGroup key={g.label} group={g} table={table} compact={uniform} />
            ))}
          </tbody>
        </table>
      </div>
      {(basis || notes.length > 0 || dates.length > 0) && (
        <div className="space-y-1 text-xs text-sub">
          {basis && <p>金額は{basis}です。</p>}
          {notes.length > 0 && <p className="line-clamp-2">出典：{notes.join("／")}</p>}
          {dates.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {dates.map((d) => (
                <DateTag key={d} ymd={d} />
              ))}
            </div>
          )}
        </div>
      )}
      {table.footnotes?.map((f) => (
        <p key={f} className="text-xs text-sub [overflow-wrap:anywhere]">
          {f}
        </p>
      ))}
    </div>
  );
}

function PlanGroup({
  group,
  table,
  compact,
}: {
  group: PlanTable["groups"][number];
  table: PlanTable;
  compact: boolean;
}) {
  const subCols = table.columns.filter((c, ci) => isSubRowColumn(c, ci));
  const mobileColCount = table.columns.length - subCols.length;
  return (
    <>
      <tr className="bg-main-soft/60">
        {/* 長い見出しも折り返して全部見せる（右端で切れない） */}
        <th
          colSpan={table.columns.length}
          className="whitespace-normal px-1.5 py-1.5 text-left font-semibold text-main-text [overflow-wrap:anywhere] sm:px-2.5"
        >
          {group.label}
        </th>
      </tr>
      {group.rows.map((row, i) => {
        const subTexts = subCols
          .map((c) => ({ c, v: row.cells[c.key] }))
          .filter((x): x is { c: PlanTable["columns"][number]; v: string } => typeof x.v === "string" && x.v !== "");
        return (
          <Fragment key={i}>
            <tr className={i % 2 === 1 ? "bg-surface-2/60" : ""}>
              {table.columns.map((c, ci) => {
                const v = row.cells[c.key];
                const nowrap = typeof v === "string" && v.length <= NOWRAP_TEXT_MAX;
                return (
                  <td
                    key={c.key}
                    className={`px-1.5 py-2 sm:px-2.5 ${c.align === "right" ? "text-right" : "text-left"} ${
                      nowrap ? "whitespace-nowrap" : "[overflow-wrap:anywhere]"
                    } ${isSubRowColumn(c, ci) ? "hidden sm:table-cell" : ""} ${
                      subTexts.length > 0 ? "max-sm:pb-1" : ""
                    }`}
                  >
                    {v === undefined ? "" : isMoney(v) ? <MoneyAmount m={v} compact={compact} /> : v}
                  </td>
                );
              })}
            </tr>
            {subTexts.length > 0 && (
              <tr className={`sm:hidden ${i % 2 === 1 ? "bg-surface-2/60" : ""}`}>
                <td colSpan={mobileColCount} className="px-1.5 pb-2 pt-0 text-xs text-sub [overflow-wrap:anywhere]">
                  {subTexts.map(({ c, v }) => (
                    <span key={c.key} className="block">
                      {c.label}：{v}
                    </span>
                  ))}
                </td>
              </tr>
            )}
          </Fragment>
        );
      })}
    </>
  );
}

const CAMPAIGN_KIND_LABEL: Record<NonNullable<CostCompareRow["campaign"]>["kind"], string> = {
  point_refund: "ポイント付与",
  monthly_discount: "月額の割引",
  cashback: "キャッシュバック",
  fee_waiver: "手数料の免除",
  other: "特典あり",
};
/** これより長いキャンペーン文は表に入れず、表の下の「条件：」の箱へ出す */
const SHORT_TEXT_MAX = 16;

function CostCompareView({ rows }: { rows: CostCompareRow[] }) {
  // 表の外に出す文（※番号つき）と、キャンペーン（同じものは一度だけ）
  const notes: string[] = [];
  const addNote = (text: string | undefined): number | null => {
    const t = text?.trim();
    if (!t) return null;
    const found = notes.indexOf(t);
    if (found >= 0) return found + 1;
    notes.push(t);
    return notes.length;
  };
  const campaigns = uniq(rows.map((r) => r.campaign).filter((c): c is NonNullable<typeof c> => !!c)).filter(
    (c, i, all) => all.findIndex((x) => x.name === c.name) === i
  );

  const view = rows.map((r) => {
    const isTotal = r.item.includes("合計");
    const normalMark = addNote(r.normal.note);
    let after: React.ReactNode;
    let afterMark: number | null = null;
    if (isMoney(r.afterCampaign)) {
      after = <MoneyAmount m={r.afterCampaign} />;
      afterMark = addNote(r.afterCampaign.note);
    } else if (r.afterCampaign.status === "official_check") {
      after = <OfficialCheckTag />;
      afterMark = addNote(r.afterCampaign.text);
    } else if (r.afterCampaign.text.length <= SHORT_TEXT_MAX) {
      after = r.afterCampaign.text;
    } else {
      after = (
        <span className="font-semibold">{r.campaign ? CAMPAIGN_KIND_LABEL[r.campaign.kind] : "条件あり"}</span>
      );
      afterMark = addNote(`${r.item}：${r.afterCampaign.text}`);
    }
    return { r, isTotal, normalMark, after, afterMark };
  });

  return (
    <div className="space-y-2">
      <div className="max-w-full min-w-0 overflow-x-auto rounded-control border border-line">
        <table className="w-full border-collapse text-xs text-ink">
          <thead>
            <tr className="bg-surface-2">
              <th className="px-1.5 py-2 text-left align-bottom font-semibold sm:px-2.5">項目</th>
              <th className="px-1.5 py-2 text-right align-bottom font-semibold sm:px-2.5">通常</th>
              <th className="px-1.5 py-2 text-right align-bottom font-semibold sm:px-2.5">キャンペーン適用後</th>
            </tr>
          </thead>
          <tbody>
            {view.map(({ r, isTotal, normalMark, after, afterMark }, vi) => (
              <tr
                key={r.item}
                className={`align-top ${isTotal ? "bg-[#FBF6EE] font-semibold" : vi % 2 === 1 ? "bg-surface-2/60" : ""}`}
              >
                <td className="px-1.5 py-2 sm:px-2.5">{r.item}</td>
                <td className="px-1.5 py-2 text-right sm:px-2.5">
                  <MoneyAmount m={r.normal} />
                  {normalMark !== null && <Marker n={normalMark} />}
                </td>
                <td className="px-1.5 py-2 text-right sm:px-2.5">
                  {after}
                  {afterMark !== null && <Marker n={afterMark} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(campaigns.length > 0 || notes.length > 0) && (
        <div className="space-y-2 rounded-control bg-warning-soft p-3 text-xs leading-relaxed text-warning-text">
          <p className="font-semibold">条件：</p>
          {campaigns.map((c) => (
            <div key={c.name} className="space-y-0.5">
              <p className="font-semibold">{c.name}</p>
              {c.period && <p>期間：{c.period}</p>}
              {c.timing && <p>時期：{c.timing}</p>}
              {c.conditions && c.conditions.length > 0 && (
                <ul className="space-y-0.5">
                  {c.conditions.map((x) => (
                    <li key={x}>・{x}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {notes.length > 0 && (
            <ol className="space-y-0.5">
              {notes.map((n, i) => (
                <li key={i}>
                  ※{i + 1} {n}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

const BUNDLE_EXISTS: Record<BundleDiscount["exists"], string> = {
  yes: "あり",
  no: "なし",
  official_check: "公式で確認",
};
const BUNDLE_APPLIES: Record<BundleDiscount["appliesTo"], string> = {
  mobile_bill: "スマホ側の割引",
  line_bill: "回線側の割引",
  other: "その他",
};

function BundleView({ bundle }: { bundle: BundleDiscount }) {
  return (
    <div className="space-y-1.5 rounded-card border border-line bg-surface-2/70 p-4 text-xs text-ink">
      <p className="text-sm font-semibold">
        セット割：{BUNDLE_EXISTS[bundle.exists]}
        {bundle.name ? `（${bundle.name}）` : ""}
      </p>
      <p className="text-sub">割引の対象：{BUNDLE_APPLIES[bundle.appliesTo]}</p>
      {bundle.targetMobiles && bundle.targetMobiles.length > 0 && (
        <p>対象：{bundle.targetMobiles.join("、")}</p>
      )}
      {bundle.discount && (
        <p>
          割引額：{moneyText(bundle.discount)}
          {bundle.discount.note ? `（${bundle.discount.note}）` : ""}
        </p>
      )}
      {bundle.conditions?.map((c) => (
        <p key={c} className="text-sub">
          ・{c}
        </p>
      ))}
    </div>
  );
}

const CALLOUT_STYLE = {
  info: { box: "border-line bg-surface-2/70 text-ink", Icon: Info },
  warning: { box: "border-warning/40 bg-warning-soft/60 text-warning-text", Icon: AlertTriangle },
  check: { box: "border-main/40 bg-main-soft/50 text-main-text", Icon: CheckCircle2 },
} as const;

function BulletList({
  title,
  items,
  tone,
  previewCount,
  caseStyle,
}: {
  title?: string;
  items: string[];
  tone?: "default" | "warning";
  /** 指定があれば、最初の previewCount 件＋「もっと見る（あとN件）」。見出しに「（全N件）」 */
  previewCount?: number;
  /** 事例の要点：1文ずつ左の縦線＋薄い地の囲みで目立たせる（点は出さない） */
  caseStyle?: boolean;
}) {
  const warn = tone === "warning";
  const preview = typeof previewCount === "number" && previewCount > 0 ? previewCount : undefined;
  const caseBox = "rounded-r-control border-l-4 border-main bg-main-soft/60 px-3 py-2 font-medium [overflow-wrap:anywhere]";
  const dot = (it: string) => {
    const Icon = warn ? AlertTriangle : pickIcon(it, CheckCircle2);
    return (
      <span
        aria-hidden="true"
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full md:h-8 md:w-8 ${
          warn ? "bg-error/10 text-error-text" : "bg-main/10 text-main"
        }`}
      >
        <Icon className="h-4 w-4 md:h-[18px] md:w-[18px]" strokeWidth={2} />
      </span>
    );
  };
  const renderRow = (it: string) =>
    caseStyle ? (
      <div className={caseBox}>{renderEmphasis(it)}</div>
    ) : (
    <div className="flex items-start gap-2.5">
      {dot(it)}
      <span className="min-w-0 pt-0.5 [overflow-wrap:anywhere]">{renderEmphasis(it)}</span>
    </div>
    );
  return (
    <div
      className={`min-w-0 rounded-card border p-4 ${
        warn ? "border-error/40 bg-error-soft/60" : "border-line bg-surface-2/60"
      }`}
    >
      {title && (
        <h4 className={`mb-3 text-sm font-bold md:text-base ${warn ? "text-error-text" : "text-accent"}`}>
          {title}
          {preview !== undefined && `（全${items.length}件）`}
        </h4>
      )}
      {preview !== undefined ? (
        <div className="text-[15px] leading-relaxed text-ink md:text-base">
          <ExpandableList
            items={items}
            previewCount={preview}
            idPrefix="bullets"
            listClassName="space-y-2.5"
            renderItem={(it) => renderRow(it)}
          />
        </div>
      ) : (
      <ul className="space-y-2.5 text-[15px] leading-relaxed text-ink md:text-base">
        {items.map((it, i) =>
          caseStyle ? (
            <li key={i} className={caseBox}>
              {renderEmphasis(it)}
            </li>
          ) : (
          <li key={i} className="flex items-start gap-2.5">
            {dot(it)}
            <span className="min-w-0 pt-0.5 [overflow-wrap:anywhere]">{renderEmphasis(it)}</span>
          </li>
          )
        )}
      </ul>
      )}
    </div>
  );
}

/** 章の中の部品を描く。material を参照する部品は実践チェック欄と同じ描画を使う */
/** この研修のゴール（研修資料の型：何を学ぶか・なぜ学ぶか・研修後にできること） */
function GoalCard({ what, why, how }: { what: string; why: string[]; how: string[] }) {
  return (
    <div className="space-y-4">
      {/* 何を学ぶか：一言で大きく */}
      <div className="rounded-card border-l-4 border-main bg-main/5 px-4 py-3 md:px-6 md:py-4">
        <p className="text-xs font-semibold text-main md:text-sm">何を学ぶか</p>
        <p className="mt-1 text-lg font-bold leading-snug text-accent md:text-2xl">{renderEmphasis(what)}</p>
      </div>
      {why.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-bold text-accent md:text-base">お店のこんな悩みを解決します</p>
          <ul className="grid gap-2 @lg:grid-cols-2 md:gap-3">
            {why.map((w) => {
              const Icon = pickIcon(w, HelpCircle);
              return (
                <li key={w} className="flex items-center gap-3 rounded-card border border-line bg-surface px-3 py-3 md:px-4">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent md:h-12 md:w-12">
                    <Icon className="h-5 w-5 md:h-6 md:w-6" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 text-[15px] font-semibold leading-snug text-ink [overflow-wrap:anywhere] md:text-base">{w}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {how.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-bold text-accent md:text-base">研修のあとにできること</p>
          <ol className="grid gap-2 @lg:grid-cols-2 md:gap-3">
            {how.map((h, i) => (
              <li key={h} className="flex items-center gap-3 rounded-card bg-surface-2/70 px-3 py-2.5 md:px-4 md:py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-main text-sm font-bold text-white">
                  {i + 1}
                </span>
                <span className="min-w-0 text-[15px] leading-snug text-ink [overflow-wrap:anywhere] md:text-base">{renderEmphasis(h)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export function ChapterBlock({
  block,
  material,
  visualSlides,
  sources,
  report,
}: {
  block: Block;
  material: ProductTrainingMaterial;
  visualSlides: VisualSlides;
  sources?: import("../data/trainingLessonTypes").Source[];
  /** 資料型の研修スライド（レポート型）の中で出すとき。画像を同じ大きさで横に並べる */
  report?: boolean;
}) {
  switch (block.type) {
    case "text":
      return <p className="text-[15px] leading-relaxed text-ink md:text-base">{renderEmphasis(block.body)}</p>;
    case "bullets":
      return (
        <BulletList title={block.title} items={block.items} tone={block.tone} previewCount={block.previewCount}
          caseStyle={block.caseStyle}
        />
      );
    case "talk":
      return (
        <div className="flex items-start gap-3 rounded-card border border-main-soft bg-main-soft/40 p-3 md:p-4">
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-main text-white">
            <MessageCircle className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            {block.speaker && <div className="mb-1 text-xs font-semibold text-main-text md:text-sm">{block.speaker}</div>}
            <p className="text-[15px] leading-relaxed text-ink md:text-base">{renderEmphasis(block.body)}</p>
          </div>
        </div>
      );
    case "keypoint":
      return <KeyPointBox items={block.items} />;
    case "planTable":
      return <PlanTableView table={block.table} />;
    case "costCompare":
      return <CostCompareView rows={block.rows} />;
    case "pricingTables":
      return <PricingTables extras={block.extras} />;
    case "chart":
      return <TrainingDataChart chart={block.chart} />;
    case "bundle":
      return <BundleView bundle={block.bundle} />;
    case "image":
      // 該当スライド番号の画像がなければ何も出ない
      return <TrainingVisualSlide slides={visualSlides} slideNo={block.slideNo} report={report} />;
    case "callout": {
      const { box, Icon } = CALLOUT_STYLE[block.tone];
      return (
        <div className={`flex items-start gap-2.5 rounded-control border p-3 text-[15px] leading-relaxed md:p-4 md:text-base ${box}`}>
          <Icon className="mt-0.5 h-5 w-5 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{renderEmphasis(block.body)}</span>
        </div>
      );
    }
    case "pending":
      return (
        <div className="flex items-center gap-2 rounded-control border border-dashed border-line-strong bg-surface-2/50 p-3 text-sm text-sub">
          <Clock className="h-4 w-4 shrink-0" />
          <span>{block.label}は準備中です。</span>
        </div>
      );
    case "overview":
      return (
        <div className="rounded-card border border-main-soft bg-main-soft/50 p-4">
          <h4 className="text-sm font-bold text-main-text md:text-base">サービス概要・全体像</h4>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink md:text-base">{renderEmphasis(material.overview)}</p>
        </div>
      );
    case "goal":
      return <GoalCard what={block.what} why={block.why} how={block.how} />;
    case "genreSummary":
      return (
        <div className="rounded-card border border-main-soft border-l-4 border-l-main bg-main-soft/50 p-4">
          <h4 className="text-sm font-bold text-main-text md:text-base">このジャンルで解決できる課題（まとめ）</h4>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink md:text-base">{renderEmphasis(block.body)}</p>
        </div>
      );
    case "fit":
      return <FitLists material={material} />;
    case "compareAngles":
      return <CompareAnglesView productName={material.productName} rivals={block.rivals} angles={block.angles} />;
    case "differentiation":
      return (
        <DifferentiationChart productName={material.productName} items={material.differentiation} />
      );
    case "requirements":
      return (
        <BulletList title="導入に必要なもの・事前確認事項" items={material.requirements} />
      );
    case "flowSteps":
      return <FlowStepsView steps={block.steps} totalNote={block.totalNote} />;
    case "beforeAfter":
      return (
        <BeforeAfterVisual
          items={block.items}
          solvedIssues={material.solvedIssues}
          caseStudies={material.caseStudies}
        />
      );
    case "faq":
      return <FaqList material={material} />;
    case "quiz":
      // クイズは実践チェック欄のクイズタブだけで出す（spec §11 案A）。章の中には出さない（入口の行は「まとめ・振り返り」の章の頭）
      return null;
    case "references":
      return <ReferenceList material={material} sources={block.fromMaterial ? undefined : sources} />;
    case "deck":
      return <DeckBlockView block={block.block} sources={sources ?? []} />;
    case "needsConfirmation":
      return (
        <div className="rounded-control border border-warning/40 bg-warning-soft p-3 text-xs text-warning-text">
          <span className="font-semibold">要確認事項：</span>
          {renderEmphasis(material.needsConfirmation.join(" ／ "))}
        </div>
      );
  }
}

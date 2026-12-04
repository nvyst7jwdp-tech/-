import { AlertTriangle, CheckCircle2, Clock, Info } from "lucide-react";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import type {
  Block,
  BundleDiscount,
  CostCompareRow,
  Money,
  PlanTable,
} from "../data/trainingLessonTypes";
import {
  BeforeAfterVisual,
  DifferentiationChart,
  FlowDiagram,
  GenreVisualIllustration,
} from "./TrainingCharts";
import { FaqList, FitLists, QuizPanel, ReferenceList, type QuizState } from "./TrainingPractice";
import { TrainingVisualSlide } from "./TrainingVisualSlide";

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

function MoneyCell({ value }: { value: string | Money }) {
  if (!isMoney(value)) return <>{value}</>;
  return (
    <>
      <span className="tabular-nums">{moneyText(value)}</span>
      {value.note && <span className="block text-xs text-sub">{value.note}</span>}
    </>
  );
}

function PlanTableView({ table }: { table: PlanTable }) {
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-control border border-line">
        <table className="w-full min-w-[420px] border-collapse text-xs text-ink">
          <thead>
            <tr className="bg-surface-2">
              {table.columns.map((c) => (
                <th
                  key={c.key}
                  className={`px-2.5 py-2 font-semibold ${c.align === "right" ? "text-right" : "text-left"}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.groups.map((g) => (
              <PlanGroup key={g.label} group={g} table={table} />
            ))}
          </tbody>
        </table>
      </div>
      {table.footnotes?.map((f) => (
        <p key={f} className="text-xs text-sub">
          {f}
        </p>
      ))}
    </div>
  );
}

function PlanGroup({ group, table }: { group: PlanTable["groups"][number]; table: PlanTable }) {
  return (
    <>
      <tr className="bg-main-soft/60">
        <th colSpan={table.columns.length} className="px-2.5 py-1.5 text-left font-semibold text-main-text">
          {group.label}
        </th>
      </tr>
      {group.rows.map((row, i) => (
        <tr key={i} className="border-t border-line">
          {table.columns.map((c) => {
            const v = row.cells[c.key];
            return (
              <td key={c.key} className={`px-2.5 py-2 ${c.align === "right" ? "text-right" : "text-left"}`}>
                {v === undefined ? "" : <MoneyCell value={v} />}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}

function CostCompareView({ rows }: { rows: CostCompareRow[] }) {
  return (
    <div className="overflow-x-auto rounded-control border border-line">
      <table className="w-full min-w-[360px] border-collapse text-xs text-ink">
        <thead>
          <tr className="bg-surface-2">
            <th className="px-2.5 py-2 text-left font-semibold">項目</th>
            <th className="px-2.5 py-2 text-right font-semibold">通常</th>
            <th className="px-2.5 py-2 text-right font-semibold">キャンペーン適用後</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const isTotal = r.item.includes("合計");
            return (
              <tr
                key={r.item}
                className={`align-top ${isTotal ? "bg-[#FBF6EE] font-semibold" : "border-t border-line"}`}
              >
                <td className="px-2.5 py-2">{r.item}
                  {r.campaign && (
                    <span className="block text-xs font-normal text-sub">
                      {r.campaign.name}
                      {r.campaign.period ? `／${r.campaign.period}` : ""}
                      {r.campaign.timing ? `／${r.campaign.timing}` : ""}
                    </span>
                  )}
                </td>
                <td className="px-2.5 py-2 text-right tabular-nums">
                  <MoneyCell value={r.normal} />
                </td>
                <td className={`px-2.5 py-2 text-right tabular-nums ${isTotal ? "text-success-text" : ""}`}>
                  {isMoney(r.afterCampaign) ? (
                    <MoneyCell value={r.afterCampaign} />
                  ) : r.afterCampaign.status === "official_check" ? (
                    OFFICIAL_CHECK
                  ) : (
                    r.afterCampaign.text
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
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
}: {
  title?: string;
  items: string[];
  tone?: "default" | "warning";
}) {
  const warn = tone === "warning";
  return (
    <div
      className={`rounded-card border p-4 ${
        warn ? "border-error/40 bg-error-soft/60" : "border-line bg-surface-2/60"
      }`}
    >
      {title && (
        <h4 className={`mb-2 text-xs font-semibold ${warn ? "text-error-text" : "text-ink"}`}>{title}</h4>
      )}
      <ul className="space-y-1.5 text-sm leading-relaxed text-ink">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-2">
            <span
              className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${warn ? "bg-error" : "bg-main"}`}
            />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 章の中の部品を描く。material を参照する部品は実践チェック欄と同じ描画を使う */
export function ChapterBlock({
  block,
  material,
  visualSlides,
  quiz,
  questions,
  sources,
}: {
  block: Block;
  material: ProductTrainingMaterial;
  visualSlides: VisualSlides;
  quiz: QuizState;
  questions?: ProductTrainingMaterial["quizzes"];
  sources?: import("../data/trainingLessonTypes").Source[];
}) {
  switch (block.type) {
    case "text":
      return <p className="text-sm leading-relaxed text-ink">{block.body}</p>;
    case "bullets":
      return <BulletList title={block.title} items={block.items} tone={block.tone} />;
    case "talk":
      return (
        <div className="rounded-control border border-main-soft bg-main-soft/40 p-3">
          {block.speaker && <div className="mb-1 text-xs font-semibold text-main-text">{block.speaker}</div>}
          <p className="text-sm leading-relaxed text-ink">{block.body}</p>
        </div>
      );
    case "planTable":
      return <PlanTableView table={block.table} />;
    case "costCompare":
      return <CostCompareView rows={block.rows} />;
    case "bundle":
      return <BundleView bundle={block.bundle} />;
    case "image":
      // 該当スライド番号の画像がなければ何も出ない
      return <TrainingVisualSlide slides={visualSlides} slideNo={block.slideNo} />;
    case "callout": {
      const { box, Icon } = CALLOUT_STYLE[block.tone];
      return (
        <div className={`flex items-start gap-2 rounded-control border p-3 text-sm leading-relaxed ${box}`}>
          <Icon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{block.body}</span>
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
    case "genreVisual":
      return <GenreVisualIllustration genre={material.genre} />;
    case "overview":
      return (
        <div className="rounded-card border border-main-soft bg-main-soft/50 p-4">
          <h4 className="text-xs font-semibold text-main-text">サービス概要・全体像</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink">{material.overview}</p>
        </div>
      );
    case "fit":
      return <FitLists material={material} />;
    case "differentiation":
      return (
        <DifferentiationChart productName={material.productName} items={material.differentiation} />
      );
    case "requirements":
      return (
        <BulletList title="導入に必要なもの・事前確認事項" items={material.requirements} />
      );
    case "flowDiagram":
      return <FlowDiagram steps={material.flowSteps} />;
    case "beforeAfter":
      return (
        <BeforeAfterVisual solvedIssues={material.solvedIssues} caseStudies={material.caseStudies} />
      );
    case "faq":
      return <FaqList material={material} />;
    case "quiz":
      return <QuizPanel material={material} quiz={quiz} questions={questions} />;
    case "references":
      return <ReferenceList material={material} sources={sources} />;
    case "needsConfirmation":
      return (
        <div className="rounded-control border border-warning/40 bg-warning-soft p-3 text-xs text-warning-text">
          <span className="font-semibold">要確認事項：</span>
          {material.needsConfirmation.join(" ／ ")}
        </div>
      );
  }
}

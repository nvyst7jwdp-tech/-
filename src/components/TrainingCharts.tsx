import type { DifferentiationPoint } from "../data/trainingTypes";
import { ArrowDown } from "lucide-react";
import type { BeforeAfterItem, CompareAngle, CompareRival, FlowStep } from "../data/trainingLessonTypes";
import { renderEmphasis } from "./TrainingEmphasis";
import { ExpandableList } from "./TrainingExpandable";

const VERDICT: Record<CompareAngle["verdict"], { mark: string; text: string; cls: string }> = {
  win: { mark: "◎", text: "自社が強い", cls: "border-success/40 bg-success-soft text-success-text" },
  even: { mark: "○", text: "同程度", cls: "border-line-strong bg-surface-2 text-ink" },
  lose: { mark: "△", text: "他社が強い", cls: "border-warning/40 bg-warning-soft text-warning-text" },
};

function VerdictTag({ verdict }: { verdict: CompareAngle["verdict"] }) {
  const v = VERDICT[verdict] ?? VERDICT.even;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-badge border px-2 py-0.5 text-xs font-semibold ${v.cls}`}>
      <span aria-hidden="true">{v.mark}</span>
      {v.text}
    </span>
  );
}

/**
 * 他との違い（spec §8 案A：観点別）。行＝観点、列＝この商材／他社A／他社B／判定。
 * 章の中身が 512px 以上（@lg）で表、未満は観点ごとのカード。判定は記号＋文字。他社は最大2社。
 */
export function CompareAnglesView({
  productName,
  rivals,
  angles,
}: {
  productName: string;
  rivals: CompareRival[];
  angles: CompareAngle[];
}) {
  const rs = (rivals ?? []).slice(0, 2);
  const list = (angles ?? []).filter((a) => a && a.label);
  if (list.length === 0) return null;
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4">
      <h4 className="mb-1 text-xs font-semibold text-ink">他との違い（観点別）</h4>
      <p className="mb-3 text-xs text-sub">◎ 自社が強い／○ 同程度／△ 他社が強い</p>

      {/* 広いとき：表 */}
      <div className="hidden overflow-hidden rounded-control border border-line @lg:block">
        <table className="w-full border-collapse text-sm text-ink">
          <thead>
            <tr className="bg-surface text-left text-xs">
              <th className="px-2.5 py-2 font-semibold">観点</th>
              <th className="px-2.5 py-2 font-semibold text-main-text">{productName}</th>
              {rs.map((r) => (
                <th key={r.id} className="px-2.5 py-2 font-semibold">
                  {r.name}
                </th>
              ))}
              <th className="px-2.5 py-2 font-semibold">判定</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a, i) => (
              <tr key={`${i}-${a.label}`} className="border-t border-line bg-surface align-top">
                <th scope="row" className="px-2.5 py-2 text-left text-xs font-semibold">
                  {a.label}
                </th>
                <td className="px-2.5 py-2 font-semibold [overflow-wrap:anywhere]">{a.self}</td>
                {rs.map((r) => (
                  <td key={r.id} className="px-2.5 py-2 text-sub [overflow-wrap:anywhere]">
                    {a.rivals?.[r.id] ?? "—"}
                  </td>
                ))}
                <td className="px-2.5 py-2">
                  <VerdictTag verdict={a.verdict} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 狭いとき：観点ごとのカード */}
      <ul className="space-y-2 @lg:hidden">
        {list.map((a, i) => (
          <li key={`${i}-${a.label}`} className="rounded-control border border-line bg-surface p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-ink">{a.label}</span>
              <VerdictTag verdict={a.verdict} />
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-sm">
              <dt className="text-xs font-semibold text-main-text">{productName}</dt>
              <dd className="font-semibold text-ink [overflow-wrap:anywhere]">{a.self}</dd>
              {rs.map((r) => (
                <div key={r.id} className="contents">
                  <dt className="text-xs font-semibold text-sub">{r.name}</dt>
                  <dd className="text-ink [overflow-wrap:anywhere]">{a.rivals?.[r.id] ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 旧形式の「他との違い」（rival / difference / winPoint）。compareAngles のデータが無い商材だけで使う */
export function DifferentiationChart({
  productName,
  items,
}: {
  productName: string;
  items: DifferentiationPoint[];
}) {
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-ink">
            同ジャンル他サービスとの違い・差別化ポイント
          </span>
          <p className="text-xs text-sub">
            「{productName}」を他社と比べてどう使い分けるか一目で比較
          </p>
        </div>
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-white">
          競合比較
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-control border border-line bg-surface p-3 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-badge bg-surface-2 px-2 py-0.5 text-xs font-semibold text-sub">
                vs {item.rival}
              </span>
              <span className="rounded-badge bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-text">
                勝ち筋：{item.winPoint}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed font-medium text-sub">
              {item.difference}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function BeforeAfterRow({ item, showCase, no }: { item: BeforeAfterItem; showCase: boolean; no?: number }) {
  return (
    <div className="rounded-control border border-line bg-surface p-3">
      {no !== undefined && <p className="mb-2 text-xs font-bold text-main-text">導入イメージ {no}</p>}
      {/* 章の中身が 512px 以上なら横並び（→ は文字）、未満は縦（↓ のアイコン。回転しない） */}
      <div className="flex flex-col gap-2 @lg:grid @lg:grid-cols-[1fr_auto_1fr] @lg:items-stretch">
        <div className="rounded-control border border-error/40 bg-error-soft/40 p-3">
          <span className="text-xs font-semibold text-error-text">BEFORE（導入前）</span>
          <p className="mt-1 text-sm font-medium leading-relaxed text-ink">{renderEmphasis(item.before)}</p>
        </div>
        <span aria-hidden="true" className="flex items-center justify-center font-bold text-main">
          <ArrowDown className="h-5 w-5 @lg:hidden" />
          <span className="hidden text-base @lg:inline">→</span>
        </span>
        <div className="rounded-control border border-success/40 bg-success-soft/40 p-3">
          <span className="text-xs font-semibold text-success-text">AFTER（導入後）</span>
          <p className="mt-1 border-l-4 border-main pl-2 text-sm font-bold leading-relaxed text-ink">
            {renderEmphasis(item.after)}
          </p>
        </div>
      </div>
      {showCase &&
        (item.caseStudy && item.caseStudy.body ? (
          <div className="mt-2 rounded-control bg-surface-2 p-3 text-sm leading-relaxed text-ink">
            <span className="text-xs font-semibold text-accent-text">導入事例</span>
            <p className="mt-1">{item.caseStudy.body}</p>
            {item.caseStudy.meta && <p className="mt-1 text-xs text-sub">{item.caseStudy.meta}</p>}
          </div>
        ) : (
          <p className="mt-2 rounded-control border border-dashed border-line-strong bg-surface-2/50 p-3 text-xs text-sub">
            事例は準備中です
          </p>
        ))}
    </div>
  );
}

/** 導入イメージ（spec §6）。items があれば3件＋もっと見る。無い従来データは先頭の1組だけ（事例の枠は出さない） */
export function BeforeAfterVisual({
  items,
  solvedIssues,
  caseStudies,
}: {
  items?: BeforeAfterItem[];
  solvedIssues: string[];
  caseStudies: string[];
}) {
  const list = (items ?? []).filter((it) => it && (it.before || it.after));
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4">
      <h4 className="mb-2.5 text-xs font-semibold text-ink">
        導入イメージ（Before → After）{list.length > 0 && `（全${list.length}件）`}
      </h4>
      {list.length > 0 ? (
        <ExpandableList
          items={list}
          previewCount={3}
          idPrefix="before-after"
          listClassName="space-y-2.5"
          renderItem={(it, i) => <BeforeAfterRow item={it} showCase no={i + 1} />}
        />
      ) : (
        <BeforeAfterRow
          item={{
            before: solvedIssues[0] ?? "現状のコスト・集客・業務負荷の課題",
            after: caseStudies[0] ?? "課題解決・売上や業務効率の改善",
          }}
          showCase={false}
        />
      )}
    </div>
  );
}

/** 縦ステップ（spec §9）。who と days が全ステップにそろっている時だけ出す（数字を作れない商材では出さない） */
export function FlowStepsView({ steps, totalNote }: { steps: FlowStep[]; totalNote?: string }) {
  const ready =
    Array.isArray(steps) &&
    steps.length > 0 &&
    steps.every((st) => !!st && !!st.title && !!st.who && typeof st.days === "string" && st.days.trim() !== "");
  if (!ready) return null;
  return (
    <div className="rounded-card border border-line bg-surface-2/60 p-4">
      <h4 className="mb-3 text-xs font-semibold text-ink">申込から導入までのステップ</h4>
      <ol>
        {steps.map((st, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={`${i}-${st.title}`} className="flex gap-3">
              {/* 番号の丸と、次のステップへつなぐ線（線は flex の伸びで描く。transform は使わない） */}
              <div className="flex shrink-0 flex-col items-center">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-main text-xs font-bold text-white">
                  {i + 1}
                </span>
                {!last && <span aria-hidden="true" className="w-[2px] flex-1 bg-line-strong" />}
              </div>
              <div className={`min-w-0 flex-1 ${last ? "" : "pb-4"}`}>
                <p className="text-sm font-bold leading-snug text-ink">{st.title}</p>
                <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-xs leading-relaxed text-ink">
                  <dt className="font-semibold text-sub">誰が</dt>
                  <dd>{st.who}</dd>
                  {st.prepare && (
                    <>
                      <dt className="font-semibold text-sub">用意するもの</dt>
                      <dd className="[overflow-wrap:anywhere]">{st.prepare}</dd>
                    </>
                  )}
                  <dt className="font-semibold text-sub">目安</dt>
                  <dd>{st.days}</dd>
                </dl>
              </div>
            </li>
          );
        })}
      </ol>
      {totalNote && (
        <p className="mt-3 rounded-control bg-main-soft px-3 py-2 text-xs font-semibold text-main-text">{totalNote}</p>
      )}
    </div>
  );
}

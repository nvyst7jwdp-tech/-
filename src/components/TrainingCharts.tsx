import type { DifferentiationPoint } from "../data/trainingTypes";
import { ArrowDown } from "lucide-react";
import type { BeforeAfterItem, FlowStep } from "../data/trainingLessonTypes";
import { renderEmphasis } from "./TrainingEmphasis";
import { ExpandableList } from "./TrainingExpandable";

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
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white">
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
              <span className="rounded-badge bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-sub">
                vs {item.rival}
              </span>
              <span className="rounded-badge bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text">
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

function BeforeAfterRow({ item, showCase }: { item: BeforeAfterItem; showCase: boolean }) {
  return (
    <div className="rounded-control border border-line bg-surface p-3">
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
          <p className="mt-1 text-sm font-medium leading-relaxed text-ink">{renderEmphasis(item.after)}</p>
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
          renderItem={(it) => <BeforeAfterRow item={it} showCase />}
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

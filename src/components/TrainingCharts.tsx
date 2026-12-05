import type { DifferentiationPoint } from "../data/trainingTypes";
import type { FlowStep } from "../data/trainingLessonTypes";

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

export function BeforeAfterVisual({
  solvedIssues,
  caseStudies,
}: {
  solvedIssues: string[];
  caseStudies: string[];
}) {
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4">
      <div className="mb-2.5 text-xs font-medium text-sub">
        導入イメージ図解（Before 課題 → After 導入効果）
      </div>
      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-11">
        <div className="rounded-control border border-error/40 bg-surface p-3 md:col-span-5">
          <span className="rounded bg-error-soft px-2 py-0.5 text-[11px] font-semibold text-error-text">
            BEFORE（導入前の悩み）
          </span>
          <p className="mt-1.5 text-xs font-semibold text-sub">
            {solvedIssues[0] ?? "現状のコスト・集客・業務負荷の課題"}
          </p>
        </div>
        <div className="flex justify-center md:col-span-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-main text-xs font-semibold text-white">
            →
          </div>
        </div>
        <div className="rounded-control border border-success/40 bg-surface p-3 md:col-span-5">
          <span className="rounded bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text">
            AFTER（導入後の変化）
          </span>
          <p className="mt-1.5 text-xs font-semibold text-sub">
            {caseStudies[0] ?? "課題解決・売上や業務効率の改善"}
          </p>
        </div>
      </div>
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

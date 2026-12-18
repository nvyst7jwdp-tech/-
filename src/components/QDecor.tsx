import type { LucideIcon } from "lucide-react";

/* =====================================================================
   Q案の飾り（ホーム以外のタブでも使う）
   - カードの上のほうに色をにじませる
   - 右下に大きなうすいアイコン
   - 見出しは小さな丸い札
   色と模様だけで、動き（transform）は使わない。
   使い方：<section className={`${Q_CARD} p-4`}><QDecor tone="main" icon={Mail} />…</section>
   飾りは z-index を下げて敷くので、カードには isolate を付けておく（Q_CARD に入っている）。
   ===================================================================== */

export type QTone = "main" | "appo" | "listing" | "accent" | "contract" | "progress";

/** Tailwind が見つけられるよう、色ごとのクラスを書き並べておく */
export const Q_TONE: Record<QTone, { tint: string; pill: string; mark: string }> = {
  main: { tint: "from-main-soft", pill: "text-main-text", mark: "text-main/10" },
  appo: { tint: "from-appo-soft", pill: "text-appo-text", mark: "text-appo/10" },
  listing: { tint: "from-listing-soft", pill: "text-listing-text", mark: "text-listing/10" },
  accent: { tint: "from-accent-soft", pill: "text-accent-text", mark: "text-accent/10" },
  contract: { tint: "from-contract-soft", pill: "text-contract-text", mark: "text-contract/10" },
  progress: { tint: "from-progress-soft", pill: "text-progress-text", mark: "text-progress/10" },
};

/** 枠線なし・薄い影の白いカード（飾りを下に敷ける形） */
export const Q_CARD = "relative isolate overflow-hidden rounded-card bg-surface shadow-card";

/** 見出しの丸い札 */
export function qPill(tone: QTone): string {
  return `inline-flex w-fit items-center gap-1.5 rounded-full bg-surface/75 px-2.5 py-1 text-xs font-bold tracking-wide ${Q_TONE[tone].pill}`;
}

/** カードの中に置く飾り（上の色のにじみ＋右下のうすいアイコン） */
export function QDecor({ tone, icon: Icon }: { tone: QTone; icon?: LucideIcon }) {
  const t = Q_TONE[tone];
  return (
    <>
      <span aria-hidden="true" data-qdecor="" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-20 bg-linear-to-b to-transparent ${t.tint}`} />
      {Icon && (
        <Icon
          aria-hidden="true"
          data-qdecor=""
          strokeWidth={1.6}
          className={`pointer-events-none absolute -right-4 -bottom-8 -z-10 h-32 w-32 ${t.mark}`}
        />
      )}
    </>
  );
}

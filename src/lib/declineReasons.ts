// 断られた理由のまとめ。訪問の結果（visits）のうち「断られた」を理由ごとに数え、次の一手の言葉を付ける。
// 読むだけで、記録は書き換えない。数字はすべて記録を数えたもの。
import { DECLINE_REASONS, type VisitLog } from "./visitLog.ts";

export type DeclineReason = (typeof DECLINE_REASONS)[number];

/** 理由ごとの次の一手（数字や効果の言い切りは書かない） */
export const REASON_HINT: Record<DeclineReason, { text: string; action?: "sim" | "customers" }> = {
  今の契約で満足: { text: "今の契約が終わる月を聞いて「更新・縛りの終わり」に残すと、近づいたらホームに出ます", action: "customers" },
  費用が気になる: { text: "試算で今の料金と比べ、「お店に見せる」で店主向けの画面にして見せる", action: "sim" },
  "忙しい・時間がない": { text: "落ち着く曜日や時間を聞いて、次の連絡の日をそこに合わせる" },
  決める人がいない: { text: "決める人の名前と会える日を聞き、その日に合わせて行く" },
  前に嫌な思いをした: { text: "何があったかを聞き、同じことが起きないかを先に確かめて伝える" },
  そのほか: { text: "メモを見返して、ほかに多い理由がないか確かめる" },
};

export interface ReasonRow {
  reason: DeclineReason;
  count: number;
  logs: VisitLog[];
}

export interface DeclineSummary {
  /** 訪問の結果を残した件数 */
  visits: number;
  /** そのうち断られた件数 */
  declined: number;
  /** 多い順（同じ数なら選ぶ画面の順）。0件の理由は入れない */
  rows: ReasonRow[];
}

const asReason = (r: string | undefined): DeclineReason =>
  (DECLINE_REASONS as readonly string[]).includes(r ?? "") ? (r as DeclineReason) : "そのほか";

/** uid を渡すと自分の分だけ、null ならチーム全員 */
export function summarizeDeclines(logs: VisitLog[], uid: string | null): DeclineSummary {
  const mine = uid ? logs.filter((l) => l.ownerUid === uid) : logs;
  const map = new Map<DeclineReason, VisitLog[]>();
  let declined = 0;
  for (const l of mine) {
    if (l.result !== "断られた") continue;
    declined += 1;
    const r = asReason(l.reason);
    map.set(r, [...(map.get(r) ?? []), l]);
  }
  const rows = DECLINE_REASONS.map((reason) => ({
    reason,
    count: map.get(reason)?.length ?? 0,
    logs: (map.get(reason) ?? []).sort((a, b) => `${b.date}${b.createdAt}`.localeCompare(`${a.date}${a.createdAt}`)),
  }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count || DECLINE_REASONS.indexOf(a.reason) - DECLINE_REASONS.indexOf(b.reason));
  return { visits: mine.length, declined, rows };
}

/** 前の月（YYYY-MM） */
export function prevMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
}

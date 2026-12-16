// 取材分析の採点カード（純関数のみ。Firestore へは書き込まない）。
// - 過去の記録の採点カードを、項目ごとに上限で切り、合計とランクを再計算して表示する

import type { InterviewScoreCard, ScoreBreakdownItem } from "../services/recordingService";

/* ───────────── 採点カード ───────────── */

type ScoreRank = InterviewScoreCard["rank"];

/** 現行方式（7項目）。キーワードで旧ラベルのゆれも拾う。 */
const CURRENT_ITEMS: { keywords: string[]; max: number }[] = [
  { keywords: ["アイスブレイク"], max: 15 },
  { keywords: ["課題・ニーズ"], max: 15 },
  { keywords: ["ぐるポ価値"], max: 15 },
  { keywords: ["商材提案の的確"], max: 15 },
  { keywords: ["クロージング・商材獲得力"], max: 15 }, // 掲載のみは 5
  { keywords: ["切り返し"], max: 10 },
  { keywords: ["次回アポ", "導線"], max: 15 },
];
const CLOSING_INDEX = 4;

/** 旧方式（4項目・100点）のラベル */
const LEGACY_LABELS = [
  "商材獲得・クロージング",
  "クロスセル・複数提案",
  "次回つながり・関係構築",
  "ヒアリング・説明品質",
];

function matchCurrentIndex(label: string): number {
  return CURRENT_ITEMS.findIndex((it) => it.keywords.some((k) => label.includes(k)));
}

function finiteNumber(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function rankFromRatio(ratio: number): ScoreRank {
  return ratio >= 0.85 ? "S" : ratio >= 0.7 ? "A" : ratio >= 0.5 ? "B" : "C";
}

/**
 * 採点カードを正規化する（純関数）。
 * - 7項目方式のラベルは項目の満点を固定（クロージングだけ 15 または 5＝掲載のみ）
 * - 各項目の点数を 0〜満点に収める（例：次回導線 19/15 → 15/15）
 * - 合計＝項目の合計、満点＝項目の満点の合計、ランク＝達成率から再計算
 * 旧4項目・90点満点のデータも、同じ形（達成率つき）で表示できるようにする。
 */
export function sanitizeScoreCard(raw: unknown): InterviewScoreCard | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const rawMaxScore = finiteNumber(r.maxScore, 0);
  const list = Array.isArray(r.breakdown) ? r.breakdown : [];

  const breakdown: ScoreBreakdownItem[] = [];
  for (const b of list) {
    if (!b || typeof b !== "object") continue;
    const o = b as Record<string, unknown>;
    const label = String(o.label ?? "").trim() || "項目";
    const rawMax = finiteNumber(o.max, 0);
    const idx = matchCurrentIndex(label);
    let max: number;
    if (idx === CLOSING_INDEX) {
      max = rawMax === 5 || rawMaxScore === 90 ? 5 : 15;
    } else if (idx >= 0) {
      max = CURRENT_ITEMS[idx].max;
    } else {
      max = rawMax;
    }
    if (!(max > 0)) continue;
    const score = Math.min(max, Math.max(0, Math.round(finiteNumber(o.score, 0))));
    breakdown.push({ label, score, max, comment: String(o.comment ?? "").trim() });
  }

  let totalScore: number;
  let maxScore: number;
  if (breakdown.length > 0) {
    totalScore = breakdown.reduce((a, b) => a + b.score, 0);
    maxScore = breakdown.reduce((a, b) => a + b.max, 0);
  } else {
    maxScore = rawMaxScore > 0 ? rawMaxScore : 100;
    totalScore = Math.min(maxScore, Math.max(0, Math.round(finiteNumber(r.totalScore, 0))));
  }

  return {
    totalScore,
    maxScore,
    rank: rankFromRatio(totalScore / Math.max(1, maxScore)),
    breakdown,
    summaryComment: String(r.summaryComment ?? "").trim(),
  };
}

export type ScoreScheme = "current" | "listing90" | "legacy4" | "other";

/** 表示用：どの採点方式のカードか */
export function getScoreScheme(card: InterviewScoreCard): ScoreScheme {
  const labels = card.breakdown.map((b) => b.label);
  if (labels.length > 0 && labels.every((l) => LEGACY_LABELS.includes(l))) return "legacy4";
  const idxs = new Set(labels.map(matchCurrentIndex).filter((i) => i >= 0));
  if (idxs.size === CURRENT_ITEMS.length) return card.maxScore === 90 ? "listing90" : "current";
  return "other";
}

export const SCORE_SCHEME_BADGE: Record<ScoreScheme, string> = {
  current: "",
  listing90: "掲載のみ・90点満点",
  legacy4: "旧採点（4項目・100点満点）",
  other: "",
};

export function scorePercent(card: InterviewScoreCard): number {
  return Math.round((card.totalScore / Math.max(1, card.maxScore)) * 100);
}

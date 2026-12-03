// 取材分析の品質ガード（純関数のみ。Firestore へは書き込まない）。
// - 採点カードの正規化（項目ごとに上限で切り、合計とランクを再計算）
// - 文字起こしの「同じ文のくり返し（ループ）」の検出と折りたたみ
// - 「解析中のまま止まっている」録音の判定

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

/* ───────────── 文字起こしのくり返し（ループ）対策 ───────────── */

export interface LoopTurn {
  speaker: string;
  text: string;
}

function normKey(s: string): string {
  return s.replace(/[\s、。！？!?,，．.「」『』（）()ー〜~…・]/g, "");
}

function splitSentences(text: string): string[] {
  return text.match(/[^。！？!?\n]+[。！？!?\n]*|[。！？!?\n]+/g) ?? [];
}

/**
 * 同じ並び（周期 1〜maxPeriod）が minReps 回以上続く箇所を、1周期ぶんに折りたたむ。
 * 短い相づち（キーが minLen 文字未満）は shortMinReps 回以上のときだけ折りたたむ。
 */
function collapseCycles<T>(
  items: T[],
  keyOf: (t: T) => string,
  opts: { maxPeriod: number; minReps: number; minLen: number; shortMinReps: number }
): { items: T[]; removed: number } {
  const keys = items.map(keyOf);
  const out: T[] = [];
  let removed = 0;
  let i = 0;
  const same = (a: number, b: number, p: number) => {
    for (let k = 0; k < p; k += 1) if (keys[a + k] !== keys[b + k]) return false;
    return true;
  };
  while (i < items.length) {
    let collapsed = false;
    for (let p = 1; p <= opts.maxPeriod && !collapsed; p += 1) {
      if (i + 2 * p > items.length) break;
      if (!same(i, i + p, p)) continue;
      let reps = 2;
      while (i + (reps + 1) * p <= items.length && same(i, i + reps * p, p)) reps += 1;
      const blockLen = keys.slice(i, i + p).join("").length;
      const need = blockLen >= opts.minLen ? opts.minReps : opts.shortMinReps;
      if (reps >= need) {
        for (let k = 0; k < p; k += 1) out.push(items[i + k]);
        removed += (reps - 1) * p;
        i += reps * p;
        collapsed = true;
      }
    }
    if (!collapsed) {
      out.push(items[i]);
      i += 1;
    }
  }
  return { items: out, removed };
}

/** 1つの文章内のくり返しを折りたたむ（文単位 → 句読点のない連続くり返し） */
export function collapseRepeatedText(text: string): string {
  if (!text) return text;
  const sents = splitSentences(text);
  const c = collapseCycles(sents, normKey, { maxPeriod: 4, minReps: 3, minLen: 6, shortMinReps: 6 });
  const joined = c.removed > 0 ? c.items.join("") : text;
  // 句読点がなく同じ語句が連続するケース（6〜80字が3回以上）
  return joined.replace(/(.{6,80}?)\1{2,}/gs, "$1");
}

export interface TranscriptCleanResult<T extends LoopTurn> {
  turns: T[];
  transcript: string;
  /** 削った割合（0〜1）。0.25 以上は「ほぼループ」とみなす */
  removedRatio: number;
  heavy: boolean;
}

export const LOOP_HEAVY_RATIO = 0.25;

function totalChars(texts: string[]): number {
  return texts.reduce((a, t) => a + normKey(t).length, 0);
}

export function cleanTranscriptLoops<T extends LoopTurn>(
  turns: T[],
  transcript: string
): TranscriptCleanResult<T> {
  const beforeTurns = totalChars(turns.map((t) => t.text));
  const beforeText = totalChars([transcript]);

  let cleanedTurns = turns;
  if (turns.length > 0) {
    // 1) 同じ話者の同一発言が続く／数発言がくり返される
    const c = collapseCycles(turns, (t) => `${t.speaker}|${normKey(t.text)}`, {
      maxPeriod: 3,
      minReps: 3,
      minLen: 6,
      shortMinReps: 6,
    });
    // 2) 各発言の中のくり返し
    cleanedTurns = c.items.map((t) => {
      const text = collapseRepeatedText(t.text);
      return text === t.text ? t : { ...t, text };
    });
  }

  const cleanedTranscript =
    turns.length > 0
      ? cleanedTurns.map((t) => `【${t.speaker}】${t.text}`).join("\n\n")
      : collapseRepeatedText(transcript);

  const before = turns.length > 0 ? beforeTurns : beforeText;
  const after =
    turns.length > 0
      ? totalChars(cleanedTurns.map((t) => t.text))
      : totalChars([cleanedTranscript]);
  const removedRatio = before > 0 ? Math.max(0, 1 - after / before) : 0;
  const changed = after < before;
  return {
    turns: cleanedTurns,
    transcript: changed || turns.length > 0 ? cleanedTranscript : transcript,
    removedRatio,
    heavy: before >= 200 && removedRatio >= LOOP_HEAVY_RATIO,
  };
}

/* ───────────── 解析中のまま止まっている録音 ───────────── */

export const ANALYSIS_STUCK_MINUTES = 15;

/**
 * 「解析中」のまま 15 分以上たち、この端末で解析が動いていなければ「止まっている」とみなす。
 * 表示側の判定のみ（Firestore の status は書き換えない）。
 * 起点は analysisStartedAt（再解析の開始時刻）→ なければ recordedAt。
 */
export function isAnalysisStuck(
  rec: { status: string; recordedAt: string; analysisStartedAt?: string },
  hasLocalProgress: boolean,
  now: number = Date.now()
): boolean {
  if (rec.status !== "processing" || hasLocalProgress) return false;
  const startedMs = Date.parse(rec.analysisStartedAt || rec.recordedAt);
  if (!Number.isFinite(startedMs)) return false;
  return now - startedMs >= ANALYSIS_STUCK_MINUTES * 60 * 1000;
}

// 取材の採点基準（Claude で解析するときに使う厳しめの採点）。純関数のみ。
// - 項目と満点はここで決め、Claude には点数と理由だけを出してもらう（満点は Claude に変えさせない）
// - 電気と光回線・Wi-Fi を主に取っていく方針なので、固定費の聞き取りと2商材の提案に重みを置く

import type { InterviewScoreCard, ScoreBreakdownItem } from "../services/recordingService";

/** 保存する採点カードに付ける目印。これが付いたカードは、ここの満点で読み直す */
export const RUBRIC_SCHEME = "rubric-v1";

export interface RubricItem {
  key: string;
  group: string;
  label: string;
  max: number;
  /** 満点の条件（Claude への説明にそのまま使う） */
  full: string;
  /** 0点になる条件 */
  zero: string;
}

export const RUBRIC_ITEMS: RubricItem[] = [
  { key: "opening", group: "入り", label: "あいさつ・取材の目的と流れの説明", max: 4,
    full: "名乗り、取材の目的、かかる時間、流れを最初に伝えている", zero: "目的も流れも伝えずに質問を始めている" },
  { key: "rapport", group: "入り", label: "関係づくり（反応・共感・深掘りの相づち）", max: 6,
    full: "相手の話を受けて共感や具体的な返しをし、相手が自分から話を広げている", zero: "質問を読み上げるだけで、相手の答えを受けていない" },
  { key: "basics", group: "聞き取り", label: "お店の基本情報（席数・客層・営業時間・客単価・人数）", max: 6,
    full: "5つすべてを数字で聞けている", zero: "ほとんど聞けていない" },
  { key: "story", group: "聞き取り", label: "開業のきっかけ・こだわり（記事の材料）", max: 6,
    full: "きっかけ、こだわりの理由、具体的な数字や固有名詞まで聞けている", zero: "記事にできる話が取れていない" },
  { key: "pain", group: "聞き取り", label: "困りごと・課題の深掘り（なぜ・どれくらい・いつから）", max: 8,
    full: "課題を2つ以上、理由と程度（金額・頻度・期間）まで掘り下げている", zero: "課題を聞いていない" },
  { key: "fixedCost", group: "聞き取り", label: "固定費の現状（電気・回線・Wi-Fi・決済の契約先と月額）", max: 10,
    full: "電気と回線・Wi-Fi の契約先・月額（または検針票や請求書の有無）を聞けている", zero: "電気にも回線にも触れていない" },
  { key: "electricity", group: "提案", label: "電気の提案", max: 10,
    full: "現状を聞いたうえで、お店に合う理由と下がる見込みを伝え、検針票の確認など次の一歩につなげている", zero: "電気の話を出していない" },
  { key: "internet", group: "提案", label: "光回線・Wi-Fi の提案", max: 10,
    full: "今の回線・Wi-Fi の困りごとや料金を聞いたうえで提案し、次の一歩につなげている", zero: "回線・Wi-Fi の話を出していない" },
  { key: "otherProducts", group: "提案", label: "ほかの商材の提案・組み合わせ", max: 5,
    full: "会話の課題に合う商材を、電気・回線と組み合わせて具体的に出している", zero: "ほかの商材に触れていない" },
  { key: "gurupoValue", group: "提案", label: "ぐるポ掲載の価値の伝え方", max: 5,
    full: "このお店の場合の集客の見込みを、具体例で伝えている", zero: "掲載の価値を説明していない" },
  { key: "objection", group: "締め", label: "懸念・断りへの対応", max: 8,
    full: "出た懸念に対して、理由を聞き返し、根拠を示して解消している", zero: "懸念をそのまま受け流している（懸念が出ていない場合は、先回りして不安を消せたかで採点）" },
  { key: "closing", group: "締め", label: "クロージング（申込み・書類の預かりなど具体的な一歩）", max: 12,
    full: "申込み、または検針票・請求書の預かりなど、その場で具体的な一歩を取れている", zero: "提案だけで終わり、何もお願いしていない" },
  { key: "nextStep", group: "締め", label: "次回の約束（日時・やること・持ち物）", max: 6,
    full: "次に会う日時、やること、用意してもらう物まで決めている", zero: "次の約束がない" },
  { key: "balance", group: "締め", label: "話す量と聞く姿勢", max: 4,
    full: "相手が話している時間が長く、営業が話をさえぎっていない", zero: "営業が一方的に話している" },
];

export const RUBRIC_MAX_TOTAL = RUBRIC_ITEMS.reduce((a, b) => a + b.max, 0);

/** 厳しめのランク：S は90%以上、A は75%以上、B は60%以上 */
export function rubricRank(ratio: number): InterviewScoreCard["rank"] {
  return ratio >= 0.9 ? "S" : ratio >= 0.75 ? "A" : ratio >= 0.6 ? "B" : "C";
}

/** Claude へのお願い文に入れる採点基準の説明 */
export function rubricPromptText(): string {
  const lines = RUBRIC_ITEMS.map(
    (it) => `   - ${it.key}（${it.label}、${it.max}点）：満点＝${it.full}／0点＝${it.zero}`
  );
  return [
    `9. scoreCard: 取材を下の${RUBRIC_ITEMS.length}項目で厳しく採点する（合計${RUBRIC_MAX_TOTAL}点）。`,
    "   - 甘く付けない。会話の中に証拠がない項目は0点。満点の半分を超える点は、会話の番号で示せる証拠があるときだけ付ける",
    "   - 満点は、その項目でお手本になるくらいできているときだけ。ふつうの取材は合計60点前後になる厳しさで付ける",
    "   - 電気と光回線・Wi-Fi を取ることが一番の目的。そこに触れていない取材は高い点にしない",
    "   - items: 項目ごとに { key, score（0〜満点の整数）, reason（なぜその点か。足りなかった点を具体的に）, turns（証拠の会話の no の配列。無ければ []） }",
    "   - summaryComment: 一番点を落とした理由と、次の取材で最初に直すことを1〜2文で",
    ...lines,
  ].join("\n");
}

function finite(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Claude の答えの scoreCard を、保存する採点カードにする。
 * 満点はここの基準で決め、点数は 0〜満点に収め、合計とランクは計算し直す。
 * 項目が1つも読めなければ null（採点なしで保存する）。
 */
export function parseRubricScore(raw: unknown): (InterviewScoreCard & { scheme: string }) | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const list = Array.isArray(r.items) ? r.items : Array.isArray(r.breakdown) ? r.breakdown : [];
  const byKey = new Map<string, Record<string, unknown>>();
  for (const x of list) {
    if (x && typeof x === "object") {
      const o = x as Record<string, unknown>;
      const key = String(o.key ?? "").trim();
      if (key) byKey.set(key, o);
    }
  }
  if (!RUBRIC_ITEMS.some((it) => byKey.has(it.key))) return null;
  const breakdown: ScoreBreakdownItem[] = RUBRIC_ITEMS.map((it) => {
    const o = byKey.get(it.key);
    const score = o ? Math.min(it.max, Math.max(0, Math.round(finite(o.score)))) : 0;
    const reason = o ? String(o.reason ?? o.comment ?? "").trim() : "";
    return { label: it.label, score, max: it.max, comment: reason || (o ? "" : "採点がありませんでした（0点）") };
  });
  const totalScore = breakdown.reduce((a, b) => a + b.score, 0);
  return {
    scheme: RUBRIC_SCHEME,
    totalScore,
    maxScore: RUBRIC_MAX_TOTAL,
    rank: rubricRank(totalScore / RUBRIC_MAX_TOTAL),
    breakdown,
    summaryComment: String(r.summaryComment ?? "").trim(),
  };
}

/** 保存済みの採点カード（scheme が rubric-v1）を、基準の満点で読み直す */
export function readRubricCard(raw: Record<string, unknown>): InterviewScoreCard | null {
  const list = Array.isArray(raw.breakdown) ? raw.breakdown : [];
  const breakdown: ScoreBreakdownItem[] = [];
  for (const it of RUBRIC_ITEMS) {
    const o = list.find((x) => x && typeof x === "object" && (x as Record<string, unknown>).label === it.label) as
      | Record<string, unknown>
      | undefined;
    if (!o) continue;
    breakdown.push({
      label: it.label,
      score: Math.min(it.max, Math.max(0, Math.round(finite(o.score)))),
      max: it.max,
      comment: String(o.comment ?? "").trim(),
    });
  }
  if (breakdown.length === 0) return null;
  const totalScore = breakdown.reduce((a, b) => a + b.score, 0);
  const maxScore = breakdown.reduce((a, b) => a + b.max, 0);
  return {
    totalScore,
    maxScore,
    rank: rubricRank(totalScore / Math.max(1, maxScore)),
    breakdown,
    summaryComment: String(raw.summaryComment ?? "").trim(),
  };
}

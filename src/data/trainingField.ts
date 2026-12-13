// 研修タブ「現場」用のデータ。今の研修データから組み立てる（新しい文章は足さない）。
import { TRAINING_MATERIALS, TRAINING_MATERIALS_BY_ID } from "./trainingMaterials";
import { getFiberFaqs, getFiberSources } from "./trainingLessonContentFiber";
import { getLessonExtras } from "./trainingLessonExtras";
import { getSalesDeck } from "./salesDecks";

export interface FieldFaq {
  question: string;
  answer: string;
}

export interface FieldSheet {
  productId: string;
  productName: string;
  genre: string;
  /** 料金の要点（料金の箇条の先頭から3行まで） */
  pricePoints: string[];
  /** 断り文句と返し方（登録されている順に3件まで） */
  faqs: FieldFaq[];
  /** 料金表・出典の確認日のうち一番新しい日（YYYY-MM-DD）。無ければ null＝未確認 */
  priceCheckedDate: string | null;
  hasSalesDeck: boolean;
}

/** 現場で選べる商材（ジャンルまとめは除く） */
export const FIELD_MATERIALS = TRAINING_MATERIALS.filter((m) => !m.isGenreOverview);

/** 料金表（lessonExtras）と光回線の出典に付いている確認日を集め、一番新しい日を返す */
function latestPriceDate(productId: string): string | null {
  const dates: string[] = [];
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) {
      o.forEach(walk);
      return;
    }
    const rec = o as Record<string, unknown>;
    if (typeof rec.checkedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rec.checkedDate)) dates.push(rec.checkedDate);
    Object.values(rec).forEach(walk);
  };
  walk(getLessonExtras(productId));
  walk(getFiberSources(productId));
  return dates.length > 0 ? dates.sort().at(-1) ?? null : null;
}

const cache = new Map<string, FieldSheet>();

export function getFieldSheet(productId: string): FieldSheet | undefined {
  const hit = cache.get(productId);
  if (hit) return hit;
  const m = TRAINING_MATERIALS_BY_ID[productId];
  if (!m || m.isGenreOverview) return undefined;
  const fiberFaqs = getFiberFaqs(productId);
  const faqs: FieldFaq[] = (fiberFaqs ?? m.faqCounters)
    .map((f) => ({ question: f.question, answer: f.counterTalk }))
    .filter((f) => f.question && f.answer)
    .slice(0, 3);
  const sheet: FieldSheet = {
    productId,
    productName: m.productName,
    genre: m.genre,
    pricePoints: m.pricingAndCampaigns.filter(Boolean).slice(0, 3),
    faqs,
    priceCheckedDate: latestPriceDate(productId),
    hasSalesDeck: Boolean(getSalesDeck(productId)),
  };
  cache.set(productId, sheet);
  return sheet;
}

/** 2026-12-05 → 2026/12/5 */
export function formatCheckedDate(date: string | null): string {
  if (!date) return "未確認";
  const [y, mo, d] = date.split("-").map(Number);
  return `${y}/${mo}/${d}`;
}

// ===== 端末に保存するもの（人ごと） =====
const MODE_KEY = (uid: string) => `gurupo_training_mode_v1:${uid}`;
const RECENT_KEY = (uid: string) => `gurupo_training_recent_v1:${uid}`;
export const RECENT_MAX = 5;

/** 研修タブの切り替え：勉強（商材）・その他サービス・ワード・クイズ。以前の「現場」は外した（保存されていたら勉強で開く） */
export type TrainingMode = "study" | "services" | "words" | "quiz";

export function loadTrainingMode(uid: string): TrainingMode {
  try {
    const v = localStorage.getItem(MODE_KEY(uid));
    return v === "services" || v === "words" || v === "quiz" ? v : "study";
  } catch {
    return "study";
  }
}

export function saveTrainingMode(uid: string, mode: TrainingMode): void {
  try {
    localStorage.setItem(MODE_KEY(uid), mode);
  } catch {
    // ignore storage errors
  }
}

export function loadRecent(uid: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY(uid)) ?? "[]");
    return Array.isArray(raw)
      ? raw.filter((x): x is string => typeof x === "string" && Boolean(TRAINING_MATERIALS_BY_ID[x])).slice(0, RECENT_MAX)
      : [];
  } catch {
    return [];
  }
}

/** 見た商材を先頭に入れて保存し、新しい一覧を返す */
export function pushRecent(uid: string, productId: string): string[] {
  const next = [productId, ...loadRecent(uid).filter((x) => x !== productId)].slice(0, RECENT_MAX);
  try {
    localStorage.setItem(RECENT_KEY(uid), JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

// ===== 断り文句の横断検索 =====
export interface FaqHit extends FieldFaq {
  productId: string;
  productName: string;
}

/** よく使う言い方のボタン。押すと、似た言い方もまとめて探す */
export const OBJECTION_CHIPS: { label: string; words: string[] }[] = [
  { label: "今のままでいい", words: ["今のまま", "困っていない", "不満はない", "十分", "必要ない", "いらない"] },
  { label: "高い", words: ["高い", "高く", "費用", "料金", "月額", "初期", "工事費", "手数料", "年会費", "端末代", "お金"] },
  { label: "縛り・解約", words: ["縛り", "解約", "違約金", "途中で"] },
  { label: "面倒", words: ["面倒", "手間", "時間がかか", "大変", "難し"] },
  { label: "工事・開通", words: ["工事", "開通", "立ち会い", "間に合"] },
  { label: "急に来られても", words: ["急に", "しつこ", "怪し"] },
];

let allFaqs: FaqHit[] | null = null;
function faqIndex(): FaqHit[] {
  if (!allFaqs) {
    allFaqs = FIELD_MATERIALS.flatMap((m) => {
      const sheet = getFieldSheet(m.productId);
      return (sheet?.faqs ?? []).map((f) => ({ ...f, productId: m.productId, productName: m.productName }));
    });
  }
  return allFaqs;
}

const norm = (s: string) => s.replace(/[「」『』\s　？?！!。、]/g, "").toLowerCase();

/**
 * 全商材の断り文句を探す。ボタンの言葉と同じなら、その仲間の言い方でも探す。
 * 断り文句に当たったものを先に、返し方だけに当たったものを後に並べる。
 */
export function searchObjections(query: string): FaqHit[] {
  const q = norm(query);
  if (!q) return [];
  const chip = OBJECTION_CHIPS.find((c) => norm(c.label) === q);
  const words = chip ? chip.words.map(norm) : [q];
  const inQuestion: FaqHit[] = [];
  const inAnswer: FaqHit[] = [];
  for (const f of faqIndex()) {
    const qq = norm(f.question);
    if (words.some((w) => qq.includes(w))) inQuestion.push(f);
    else if (!chip && norm(f.answer).includes(q)) inAnswer.push(f);
  }
  return [...inQuestion, ...inAnswer];
}

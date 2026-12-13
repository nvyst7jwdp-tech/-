/* =====================================================================
   ロープレの相手役とフィードバックに渡す、研修の中身（断り文句・お店が気にすること・
   よくある質問・言ってはいけないこと）を取り出す。
   - 資料型（src/data/trainingDeck*.ts）があればその「断り文句」「言ってはいけないこと」を使う
     （buildTrainingLesson と同じく、資料型があればそちらを優先）。
   - 資料型のない商材は、今までのデータ（faqCounters・光回線の FAQ・cautions）から取る。
   - 金額・率などの数字は入れない（数字は「◯」に置きかえる）。
   データの読み込みは画面側（roleplayTrainingData.ts）で行い、ここは試せる形の処理だけにする。
   ===================================================================== */

export interface RoleplayTrainingPack {
  productName: string;
  /** 断り文句（お店が言いそうなこと） */
  objections: string[];
  /** お店が気にすること */
  concerns: string[];
  /** よくある質問 */
  faqs: string[];
  /** 言ってはいけないこと */
  donts: string[];
}

/** 取り出しに使う形（研修データの一部だけ） */
export interface TrainingSourceInput {
  productName: string;
  faqCounters?: { question: string }[];
  fiberFaqs?: { question: string }[];
  cautions?: string[];
  deckBlocks?: unknown[];
}

const PER_KIND = 5;
const MAX_LEN = 60;

/** 数字（金額・率・期間など）を「◯」にして、かぎかっこや余白を整える */
export function stripNumbers(text: string): string {
  return String(text ?? "")
    .replace(/[」』]\s*[「『]/g, "・")
    .replace(/[「」『』]/g, "")
    .replace(
      /[0-9０-９][0-9０-９,，.．]*\s*(万|千|億)?\s*(円|%|％|割|倍|か月|ヶ月|ケ月|カ月|年|日|件|分|時間|社|回|人|台|GB|Gbps|Mbps|kWh|KWH)?/g,
      "◯"
    )
    .replace(/◯(\s*[〜～~・／/-]\s*◯)+/g, "◯")
    .replace(/\s+/g, " ")
    .trim();
}

function tidyList(list: string[], max = PER_KIND): string[] {
  const out: string[] = [];
  for (const raw of list) {
    let t = stripNumbers(raw);
    if (t.length > MAX_LEN) t = t.slice(0, MAX_LEN - 1) + "…";
    if (t.replace(/[◯\s。、？?！!…]/g, "").length < 4) continue;
    if (!out.includes(t)) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}

/** 断り文句らしい言い方（資料型がない商材で、FAQ から分けるため） */
const OBJECTION_WORDS = /高い|いらない|要らない|必要ない|間に合って|今は|忙しい|考え|やめ|辞め|面倒|手間|赤字|損|不安|違約|縛り|解約|使わない|変えたくない|わからない|難しい/;

interface BlockLike {
  type?: unknown;
  items?: unknown;
  left?: unknown;
  right?: unknown;
}

function walkBlocks(blocks: unknown[], visit: (b: BlockLike) => void): void {
  for (const raw of blocks) {
    if (!raw || typeof raw !== "object") continue;
    const b = raw as BlockLike;
    visit(b);
    if (b.type === "split") {
      if (Array.isArray(b.left)) walkBlocks(b.left, visit);
      if (Array.isArray(b.right)) walkBlocks(b.right, visit);
    }
  }
}

function itemsOf(b: BlockLike): Record<string, unknown>[] {
  return Array.isArray(b.items) ? (b.items.filter((x) => x && typeof x === "object") as Record<string, unknown>[]) : [];
}

/** 研修データから、ロープレ用の中身を取り出す。何も取れなければ null（今までの指示で動く） */
export function trainingPackOf(input: TrainingSourceInput): RoleplayTrainingPack | null {
  const deckObjections: string[] = [];
  const deckConcerns: string[] = [];
  const deckDonts: string[] = [];
  if (input.deckBlocks && input.deckBlocks.length > 0) {
    walkBlocks(input.deckBlocks, (b) => {
      if (b.type === "objections") {
        for (const it of itemsOf(b)) {
          if (typeof it.say === "string") deckObjections.push(it.say);
          if (typeof it.check === "string") deckConcerns.push(it.check);
        }
      } else if (b.type === "donts") {
        for (const it of itemsOf(b)) if (typeof it.text === "string") deckDonts.push(it.text);
      }
    });
  }
  const questions = [...(input.fiberFaqs ?? []), ...(input.faqCounters ?? [])]
    .map((f) => String(f?.question ?? ""))
    .filter(Boolean);
  const faqObjections = questions.filter((q) => OBJECTION_WORDS.test(q));
  const objections = tidyList(deckObjections.length > 0 ? deckObjections : faqObjections);
  const faqs = tidyList(questions.filter((q) => !objections.includes(stripNumbers(q))));
  const concerns = tidyList([...deckConcerns, ...(input.cautions ?? [])]);
  const donts = tidyList(deckDonts);
  if (objections.length + concerns.length + faqs.length + donts.length === 0) return null;
  return { productName: input.productName, objections, concerns, faqs, donts };
}

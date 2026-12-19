// 研修の資料：章を1つ開いたときの中身。「題 → まとまりごとの白いカード」。
// カードの中は「図 → 今の文を全部 → 注記 → 出典」。文・数字・注記・出典・確認日は今のデータのまま全部出す（たたまない・減らさない）。
// 図に描けないまとまりは、図なしで文だけのカードにする。
// 色：図の強調は黒、比べる相手は生成り〜グレー。ミントは進み具合の棒と「読んだ・つぎへ」だけ。
import type { ReactNode } from "react";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import type { Block, Chapter, Source } from "../data/trainingLessonTypes";
import type { DeckBlock } from "../data/trainingDeckTypes";
import { ChapterBlock } from "./TrainingChapterBlocks";
import { DeckDocContext, isDeckFigure } from "./TrainingDeckBlocks";
import { ShowAllContext } from "./TrainingExpandable";
import type { useTrainingVisualSlides } from "./TrainingVisualSlide";

type VisualSlides = ReturnType<typeof useTrainingVisualSlides>;

/** カードの大きさ。wide＝いつも横いっぱい、normal＝横向き・PCでは2列、short＝iPad縦でも2列 */
export type DocCardSize = "wide" | "normal" | "short";
export interface DocCard {
  blocks: Block[];
  size: DocCardSize;
  /** 今までの研修スライドの部品（色の枠・影を消して出す） */
  legacy: boolean;
}

const SIZE_RANK: Record<DocCardSize, number> = { short: 0, normal: 1, wide: 2 };
const bigger = (a: DocCardSize, b: DocCardSize): DocCardSize => (SIZE_RANK[a] >= SIZE_RANK[b] ? a : b);

function deckSize(b: DeckBlock): DocCardSize {
  switch (b.type) {
    case "note":
      return "short";
    case "points":
      return b.items.length <= 3 && b.items.join("").length <= 140 ? "short" : "normal";
    case "kpis":
    case "bars":
      return "normal";
    case "cards":
      return b.items.length >= 3 ? "wide" : "normal";
    default:
      return "wide";
  }
}

function blockSize(b: Block): DocCardSize {
  switch (b.type) {
    case "deck":
      return deckSize(b.block);
    case "callout":
    case "pending":
    case "needsConfirmation":
      return "short";
    case "text":
    case "goal":
    case "keypoint":
    case "overview":
    case "genreSummary":
    case "bullets":
    case "talk":
    case "requirements":
      return "normal";
    default:
      return "wide";
  }
}

/** 前のカードに続けて入れる部品か：資料型の補足（note）と、見出しのない箇条書き。図や見出しのすぐ下の文として読むもの */
function joinsPrevious(b: Block): boolean {
  if (b.type !== "deck") return false;
  if (b.block.type === "note") return true;
  return b.block.type === "points" && !b.block.title;
}

/**
 * 章の部品を、白いカードのまとまりに分ける。部品は1つも捨てない（クイズだけは今までどおり章に出さない＝クイズタブで解く）。
 * 写真の部品は、その番号の写真が無いと何も出ないので、空のカードを作らないよう先に外す（今までも何も出ていなかったもの）。
 */
export function buildDocCards(blocks: Block[], hasSlide: (no: number) => boolean = () => true): DocCard[] {
  const cards: DocCard[] = [];
  for (const b of blocks) {
    if (b.type === "quiz") continue;
    if (b.type === "image" && !hasSlide(b.slideNo)) continue;
    const prev = cards[cards.length - 1];
    if (prev && joinsPrevious(b)) {
      const last = prev.blocks[prev.blocks.length - 1];
      if (last.type === "deck" && last.block.type !== "split") {
        prev.blocks.push(b);
        prev.size = bigger(prev.size, blockSize(b));
        continue;
      }
    }
    cards.push({ blocks: [b], size: blockSize(b), legacy: b.type !== "deck" });
  }
  // カードの中は「図 → 文」。続けて入れた文より後ろに図が来ることはない（図は必ず新しいカードを始める）
  return cards;
}

/** 2列の向きで、となりに並ぶ相手のいないカードを横いっぱいにする（穴をあけないため） */
function spans(cards: DocCard[], half: (c: DocCard) => boolean): boolean[] {
  const full = cards.map((c) => !half(c));
  let i = 0;
  while (i < cards.length) {
    if (full[i]) {
      i += 1;
      continue;
    }
    let j = i;
    while (j < cards.length && !full[j]) j += 1;
    // i..j-1 が続けて半分のカード。奇数なら最後の1枚を横いっぱいに
    if ((j - i) % 2 === 1) full[j - 1] = true;
    i = j;
  }
  return full;
}

/** カードの上の小さな丸い札（まとまりの名前。データに名前のあるものだけ） */
export function DocPill({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 inline-flex min-h-[28px] items-center rounded-full bg-sim-seg px-3 py-1 text-[13px] leading-snug text-sim-ink">{children}</p>
  );
}

export const DOC_CARD = "@container min-w-0 rounded-[18px] bg-sim-bg p-4 shadow-[0_10px_28px_-22px_var(--color-sim-sub)] md:p-5";

/** 章の中身（白いカードの並び）。スマホ縦1列／スマホ横・iPad横・PC 2列／iPad縦は短いカードだけ2列 */
export function ChapterDocCards({
  chapter,
  material,
  visualSlides,
  sources,
  children,
}: {
  chapter: Chapter;
  material: ProductTrainingMaterial;
  visualSlides: VisualSlides;
  sources?: Source[];
  /** 章の最後に足すカード（まとめの章のクイズ・実践チェックの入口） */
  children?: ReactNode;
}) {
  const hasSlide = (no: number) => !!visualSlides?.some((s) => s.no === no && s.images.length > 0);
  const cards = buildDocCards(chapter.blocks, hasSlide);
  const landFull = spans(cards, (c) => c.size !== "wide");
  const portFull = spans(cards, (c) => c.size === "short");
  return (
    <div className="grid grid-cols-1 gap-3 trl:grid-cols-2 trp:grid-cols-2 lg:grid-cols-2 md:gap-4">
      {cards.map((card, ci) => (
        <section
          key={ci}
          data-doc-card={card.size}
          className={`${DOC_CARD} ${card.legacy ? "gurupo-report-legacy" : ""} ${landFull[ci] ? "trl:col-span-2 lg:col-span-2" : ""} ${
            portFull[ci] ? "trp:col-span-2" : ""
          }`}
        >
          {/* 「もっと見る」は使わず全部出す（文を奥に隠さない） */}
          <ShowAllContext.Provider value>
            <DeckDocContext.Provider value>
              <div className="space-y-5">
                {card.blocks.map((b, bi) => (
                  <ChapterBlock key={bi} block={b} material={material} visualSlides={visualSlides} sources={sources} report />
                ))}
              </div>
            </DeckDocContext.Provider>
          </ShowAllContext.Provider>
        </section>
      ))}
      {children}
    </div>
  );
}

/** 図になる部品から始まるカードか（確かめ用） */
export const startsWithFigure = (card: DocCard): boolean => {
  const b = card.blocks[0];
  return b.type === "deck" && isDeckFigure(b.block);
};

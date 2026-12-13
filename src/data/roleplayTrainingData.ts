import { PRODUCT_MASTER } from "./productMaster";
import { TRAINING_MATERIALS_BY_ID } from "./trainingMaterials";
import { getTrainingDeck } from "./trainingDecks";
import { getFiberFaqs } from "./trainingLessonContentFiber";
import { trainingPackOf, type RoleplayTrainingPack } from "../lib/roleplayTraining";

const cache = new Map<string, RoleplayTrainingPack | null>();

/**
 * 商材ID からロープレ用の研修の中身を取り出す。
 * buildTrainingLesson と同じく、資料型（getTrainingDeck）があればそれを、なければ今までのデータを使う。
 */
export function getRoleplayTrainingPack(productId: string): RoleplayTrainingPack | null {
  if (cache.has(productId)) return cache.get(productId) ?? null;
  const m = TRAINING_MATERIALS_BY_ID[productId];
  const name = m?.productName ?? PRODUCT_MASTER.find((p) => p.id === productId)?.name ?? "";
  let pack: RoleplayTrainingPack | null = null;
  if (name && !m?.isGenreOverview) {
    const deck = getTrainingDeck(productId);
    pack = trainingPackOf({
      productName: name,
      faqCounters: m?.faqCounters,
      fiberFaqs: getFiberFaqs(productId),
      cautions: m?.cautions,
      deckBlocks: deck ? deck.chapters.flatMap((c) => c.blocks) : undefined,
    });
  }
  cache.set(productId, pack);
  return pack;
}

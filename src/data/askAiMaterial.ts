import { PRODUCT_MASTER } from "./productMaster";
import { TRAINING_MATERIALS_BY_ID } from "./trainingMaterials";
import { loadTrainingDeck } from "./trainingDecks";
import { deckContext, materialContext } from "../lib/askAi";

const cache = new Map<string, string>();

/**
 * くわしい研修資料の文章。資料型があればそれを、なければ研修スライドの章（光回線の料金表・セット割・グラフなど）を使う。
 * 研修スライドの組み立ては重いので、使うときだけ読み込む。
 */
async function deepContext(productId: string): Promise<string> {
  const deck = await loadTrainingDeck(productId);
  if (deck) return deckContext(deck);
  const m = TRAINING_MATERIALS_BY_ID[productId];
  if (!m || m.isGenreOverview) return "";
  const [{ buildTrainingLesson }, { lessonContext }] = await Promise.all([import("./trainingLessons"), import("../lib/askAiLesson")]);
  return lessonContext(buildTrainingLesson(m, undefined));
}

/**
 * 商材ID から、AIに渡す研修の資料を作る。
 * くわしい研修資料（資料型・光回線の料金表など。公式で確かめた日つき）を先に入れ、そのあとに基本の資料を足す。
 * くわしい資料を読み込めなかったときは、基本の資料だけで答える。資料がなければ商材名だけ。
 */
export async function loadAskContext(productId: string): Promise<string> {
  const hit = cache.get(productId);
  if (hit !== undefined) return hit;
  const m = TRAINING_MATERIALS_BY_ID[productId];
  const name = m?.productName ?? PRODUCT_MASTER.find((p) => p.id === productId)?.name ?? "";
  const base = m ? materialContext(m) : name ? materialContext({ productName: name }) : "";
  const deep = await deepContext(productId).catch(() => "");
  const text = deep ? [`商材：${name}`, "＜くわしい研修資料（公式で確かめた日つき）＞", deep, "", "＜基本の資料＞", base].join("\n") : base;
  cache.set(productId, text);
  return text;
}

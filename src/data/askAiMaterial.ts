import { PRODUCT_MASTER } from "./productMaster";
import { TRAINING_MATERIALS_BY_ID } from "./trainingMaterials";
import { loadTrainingDeck } from "./trainingDecks";
import { deckContext, materialContext } from "../lib/askAi";
import { loadAskReference } from "./askReference";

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

/** その他サービス（まず基礎・サービス1つずつ）の資料。研修の文と「公式で確かめたこと」を使う（どちらも開いたときだけ読み込む） */
async function serviceContext(id: string): Promise<{ name: string; text: string } | null> {
  const [{ SERVICE_TOPICS }, { SERVICE_DEEP }, { SERVICE_ITEMS_BY_ID }, { serviceTopicText, serviceItemText, factsText }] = await Promise.all([
    import("./trainingServices"),
    import("./trainingServiceDeep"),
    import("./trainingServiceItems"),
    import("../lib/askAiService"),
  ]);
  const topic = SERVICE_TOPICS.find((t) => t.id === id);
  const item = SERVICE_ITEMS_BY_ID[id];
  if (!topic && !item) return null;
  const name = topic ? topic.title : item.name;
  const base = topic ? serviceTopicText(topic, SERVICE_DEEP[id]) : serviceItemText(item);
  const facts = await import("./serviceFacts")
    .then((m) => m.loadServiceFacts(id))
    .catch(() => undefined);
  const parts = [`その他サービス：${name}`, "＜研修の資料＞", base];
  if (facts) parts.push("", "＜公式で確かめたこと（確認日つき）＞", factsText(facts));
  return { name, text: parts.join("\n") };
}

/**
 * 商材ID・その他サービスの id から、AIに渡す資料を作る。
 * 商材：くわしい研修資料（資料型・光回線の料金表など。公式で確かめた日つき）を先に入れ、そのあとに基本の資料を足す。
 * その他サービス：研修の文と「公式で確かめたこと」。
 * どちらも最後に「公式以外も含む参考情報」（askReference。比較サイト・口コミ・SNS など）を足す。
 * くわしい資料を読み込めなかったときは、あるものだけで答える。
 */
export async function loadAskContext(id: string): Promise<string> {
  const hit = cache.get(id);
  if (hit !== undefined) return hit;
  const ref = await loadAskReference(id);
  const refPart = ref ? ["", "＜公式以外も含む参考情報（比較サイト・口コミ・SNS など。言い切らずに伝える）＞", ref] : [];
  if (!id.startsWith("prod-")) {
    const svc = await serviceContext(id).catch(() => null);
    const text = svc ? [svc.text, ...refPart].join("\n") : "";
    cache.set(id, text);
    return text;
  }
  const m = TRAINING_MATERIALS_BY_ID[id];
  const name = m?.productName ?? PRODUCT_MASTER.find((p) => p.id === id)?.name ?? "";
  const base = m ? materialContext(m) : name ? materialContext({ productName: name }) : "";
  const deep = await deepContext(id).catch(() => "");
  const main = deep ? [`商材：${name}`, "＜くわしい研修資料（公式で確かめた日つき）＞", deep, "", "＜基本の資料＞", base] : [base];
  const text = [...main, ...refPart].join("\n");
  cache.set(id, text);
  return text;
}

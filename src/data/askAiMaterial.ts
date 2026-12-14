import { PRODUCT_MASTER } from "./productMaster";
import { TRAINING_MATERIALS_BY_ID } from "./trainingMaterials";
import { materialContext } from "../lib/askAi";

const cache = new Map<string, string>();

/** 商材ID から、AIに渡す研修の資料（短くまとめた文章）を作る。資料がなければ商材名だけ */
export function getAskContext(productId: string): string {
  const hit = cache.get(productId);
  if (hit !== undefined) return hit;
  const m = TRAINING_MATERIALS_BY_ID[productId];
  const name = m?.productName ?? PRODUCT_MASTER.find((p) => p.id === productId)?.name ?? "";
  const text = m ? materialContext(m) : name ? materialContext({ productName: name }) : "";
  cache.set(productId, text);
  return text;
}

/**
 * 試算タブの電気以外：商材の料金データ（./simModels/<id>.ts）に足す、プランの名義（個人・法人）と、同じ会社のほかのプラン。
 * 商材ごとに ./simModelsMore/<id>.ts に `export const MORE: SimModelMore` で書き、商材を開いたときに合わせる。
 * 決まりは商材の料金データと同じ（公式で確かめた税込の額だけ・出典つき）。確かめは scripts/simCurrent.test.ts。
 */
import type { SimModel, SimPlan, SimSegment, SimSource } from "./simTypes";

export interface SimModelMore {
  productId: string;
  /** 今のプランの名義（プランの id → 個人・法人・どちらも） */
  segments: Record<string, SimSegment>;
  /** 足すプラン（申し込めるものだけ） */
  plans: SimPlan[];
  sources: SimSource[];
}

export function withModelMore(model: SimModel, more: SimModelMore | undefined): SimModel {
  if (!more) return model;
  const plans = model.plans.map((p) => (more.segments[p.id] && !p.segment ? { ...p, segment: more.segments[p.id] } : p));
  for (const p of more.plans) if (!plans.some((x) => x.id === p.id)) plans.push(p);
  const sources = [...model.sources, ...more.sources.filter((s) => !model.sources.some((x) => x.id === s.id))];
  return { ...model, plans, sources };
}

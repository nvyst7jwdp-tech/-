// 試算タブの電気以外：選んだ「いまの契約」の月の料金を計算する
import type { SimCurrentCatalog, SimCurrentCompany, SimCurrentPlan, SimInput, SimModel, SimSource } from "../data/simTypes";
import { calcLines, monthlyOf, type SimRow } from "./simCalc.ts";

/** 選んだ値の書き方：「会社の id:プランの id」。"manual" は ほかの会社（料金を入れる） */
export const MANUAL = "manual";

export function currentKey(company: SimCurrentCompany, plan: SimCurrentPlan): string {
  return `${company.id}:${plan.id}`;
}

export function findCurrent(cat: SimCurrentCatalog | undefined, key: string | undefined): { company: SimCurrentCompany; plan: SimCurrentPlan } | null {
  if (!cat || !key || key === MANUAL) return null;
  const i = key.indexOf(":");
  if (i < 0) return null;
  const company = cat.companies.find((c) => c.id === key.slice(0, i));
  const plan = company?.plans.find((p) => p.id === key.slice(i + 1));
  return company && plan ? { company, plan } : null;
}

/** 料金で計算できるプランか（lines か、商材のプランを指す from がある） */
export function canCalc(plan: SimCurrentPlan, models: SimModel[]): boolean {
  if (plan.lines?.length) return true;
  if (!plan.from) return false;
  const m = models.find((x) => x.productId === plan.from!.productId);
  return !!m?.plans.some((p) => p.id === plan.from!.planId);
}

export interface CurrentCalc {
  monthly: number;
  rows: SimRow[];
  sources: SimSource[];
  sourceIds: string[];
}

/** いまの契約の月の料金。計算できないときは null（入れた料金でくらべる） */
export function calcCurrent(
  cat: SimCurrentCatalog,
  plan: SimCurrentPlan,
  models: SimModel[],
  inputs: SimInput[],
  values: Record<string, number>,
): CurrentCalc | null {
  if (plan.lines?.length) {
    const { rows, total } = calcLines(plan.lines, inputs, values);
    const ids = [...new Set([...plan.sourceIds, ...plan.lines.flatMap((l) => l.sourceIds)])];
    return { monthly: monthlyOf(total), rows, sources: cat.sources.filter((s) => ids.includes(s.id)), sourceIds: ids };
  }
  if (plan.from) {
    const m = models.find((x) => x.productId === plan.from!.productId);
    const p = m?.plans.find((x) => x.id === plan.from!.planId);
    if (!m || !p) return null;
    // 商材の割引のうち付けるかを選ぶもの（optional）は入れない
    const { rows, total } = calcLines(p.lines, inputs, values);
    const ids = [...new Set(p.lines.flatMap((l) => l.sourceIds))];
    return { monthly: monthlyOf(total), rows, sources: m.sources.filter((s) => ids.includes(s.id)), sourceIds: ids };
  }
  return null;
}

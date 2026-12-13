// 研修スライドの「月の売上ごとの試算」の計算。データ（trainingDeckTypes の DeckSimulation）の前提だけで計算する。
import type { DeckSimPlan, DeckSimulation } from "../data/trainingDeckTypes";

export interface SimLine {
  label: string;
  yen: number;
  upTo: boolean;
  optional: boolean;
}
export interface SimResult {
  plan: string;
  /** 月の売上（税込） */
  sales: number;
  /** 商品代金（税抜） */
  net: number;
  lines: SimLine[];
  /** 手数料と決まった費用の合計（借りる物も含む） */
  total: number;
  /** 売上から合計を引いた額（材料費・人件費などは引いていない） */
  remain: number;
  /** 売上に対する合計の割合（0〜1） */
  share: number;
}

/** 円未満は切り捨て（目安なので細かい端数は出さない） */
const floorYen = (n: number) => Math.floor(n + 1e-6);

export function simulatePlan(sim: DeckSimulation, plan: DeckSimPlan, sales: number): SimResult {
  const net = floorYen(sales / (1 + sim.taxRate));
  const cashless = sales * sim.cashlessRatio;
  const lines: SimLine[] = [
    ...plan.fees.map((f) => ({
      label: f.label,
      yen: floorYen((f.base === "net" ? net : cashless) * f.rate),
      upTo: !!f.upTo,
      optional: false,
    })),
    ...plan.fixed.map((x) => ({ label: x.label, yen: x.yen, upTo: false, optional: !!x.optional })),
  ];
  const total = lines.reduce((s, l) => s + l.yen, 0);
  return { plan: plan.name, sales, net, lines, total, remain: sales - total, share: sales > 0 ? total / sales : 0 };
}

export function simulateAll(sim: DeckSimulation, sales: number): SimResult[] {
  return sim.plans.map((p) => simulatePlan(sim, p, sales));
}

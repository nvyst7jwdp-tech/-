// シミュレーションタブの計算。データ（simTypes の SimModel）にある公式の金額だけで計算する。
import type { SimLine, SimModel, SimPlan } from "../data/simTypes";

export interface SimRow {
  label: string;
  yen: number;
  /** 割引の行（引く額）か */
  minus: boolean;
  detail?: string;
}

export interface SimResult {
  plan: SimPlan;
  rows: SimRow[];
  /** 替えたあとの月の料金（税込・円未満切り捨て） */
  monthly: number;
  /** 今の月の料金 − 替えたあと（プラスなら下がる） */
  diff: number;
  yearly: number;
  initialTotal: number;
  /** 始める費用を月の差で取り戻せる月数（差がないときは null） */
  paybackMonths: number | null;
}

const floorYen = (n: number) => Math.floor(n + 1e-6);

function tieredYen(tiers: { upTo: number | null; yen: number }[], amount: number): number {
  let rest = Math.max(0, amount);
  let prev = 0;
  let sum = 0;
  for (const t of tiers) {
    if (rest <= 0) break;
    const width = t.upTo === null ? rest : Math.max(0, t.upTo - prev);
    const use = Math.min(rest, width);
    sum += use * t.yen;
    rest -= use;
    if (t.upTo !== null) prev = t.upTo;
  }
  return sum;
}

function lineYen(line: SimLine, values: Record<string, number>): number {
  switch (line.kind) {
    case "fixed":
      return line.yen;
    case "per":
      return (values[line.input] ?? 0) * line.yen;
    case "tiered":
      return tieredYen(line.tiers, values[line.input] ?? 0);
    case "discount":
      return line.yen;
  }
}

export function inputDefaults(model: SimModel): Record<string, number> {
  return Object.fromEntries(model.inputs.map((i) => [i.id, i.default]));
}

export function simulate(
  model: SimModel,
  planId: string,
  current: number,
  values: Record<string, number>,
  /** 付ける割引（optional の割引の label） */
  enabled: Set<string> = new Set(),
): SimResult {
  const plan = model.plans.find((p) => p.id === planId) ?? model.plans[0];
  const rows: SimRow[] = [];
  let total = 0;
  for (const line of plan.lines) {
    if (line.kind === "discount" && line.optional && !enabled.has(line.label)) continue;
    const yen = lineYen(line, values);
    const minus = line.kind === "discount";
    total += minus ? -yen : yen;
    const inputId = line.kind === "per" || line.kind === "tiered" ? line.input : undefined;
    const input = inputId ? model.inputs.find((i) => i.id === inputId) : undefined;
    rows.push({
      label: line.label,
      yen: floorYen(yen),
      minus,
      detail: input && inputId ? `${(values[inputId] ?? 0).toLocaleString("ja-JP")}${input.unit}` : undefined,
    });
  }
  const monthly = Math.max(0, floorYen(total));
  const diff = Math.floor(current) - monthly;
  const initialTotal = (plan.initial ?? []).reduce((s, x) => s + x.yen, 0);
  const paybackMonths = diff > 0 && initialTotal > 0 ? Math.ceil(initialTotal / diff) : null;
  return { plan, rows, monthly, diff, yearly: diff * 12, initialTotal, paybackMonths };
}

/** 画面に出す確認日（出典のうちいちばん新しい日） */
export function latestSimDate(model: SimModel): string {
  return model.sources.map((s) => s.checkedDate).sort().at(-1) ?? "";
}

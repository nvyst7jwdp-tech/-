// 試算タブの見た目のための計算（金額は今の計算の結果だけを使い、ここでは新しい数字を作らない）

export type SimPeriod = "1m" | "1y" | "3y";
export const SIM_PERIODS: { id: SimPeriod; label: string; months: number; chartMonths: number }[] = [
  { id: "1m", label: "1か月", months: 1, chartMonths: 12 },
  { id: "1y", label: "1年", months: 12, chartMonths: 12 },
  { id: "3y", label: "3年", months: 36, chartMonths: 36 },
];
export const SIM_PERIOD_KEY = "gurupo_sim_period_v1";

export function periodOf(id: unknown): (typeof SIM_PERIODS)[number] {
  return SIM_PERIODS.find((p) => p.id === id) ?? SIM_PERIODS[2];
}

/** 差（今 − 商材。プラスなら安くなる）を月数ぶん。1円未満は出さない */
export function periodAmount(diff: number, months: number): number {
  return Math.round(Math.abs(diff) * months);
}

/** 目盛りの間（1・2・5 の10のべき乗倍。2〜3本になるように） */
export function niceStep(max: number): number {
  if (!(max > 0)) return 1;
  const raw = max / 2;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}

/** 目盛りの数字（1万以上は「1万」「1.5万」） */
export function tickLabel(v: number): string {
  if (v === 0) return "0";
  if (v >= 10_000) {
    const man = v / 10_000;
    return `${Number.isInteger(man) ? man : man.toFixed(1).replace(/\.0$/, "")}万`;
  }
  return v.toLocaleString("ja-JP");
}

/** 横の目盛り（月） */
export function monthTicks(chartMonths: number): { m: number; label: string }[] {
  return chartMonths >= 36
    ? [
        { m: 6, label: "半年" },
        { m: 12, label: "1年" },
        { m: 24, label: "2年" },
        { m: 36, label: "3年" },
      ]
    : [
        { m: 3, label: "3か月" },
        { m: 6, label: "半年" },
        { m: 9, label: "9か月" },
        { m: 12, label: "1年" },
      ];
}

/** 月ごとの階段の線（0か月目から chartMonths か月目まで）。x・y は画面の座標 */
export function stairPath(monthly: number, chartMonths: number, w: number, h: number, top: number, maxY: number): { line: string; area: string; end: { x: number; y: number } } {
  const x = (m: number) => (m / chartMonths) * w;
  const y = (v: number) => top + h - (maxY > 0 ? (v / maxY) * h : 0);
  let d = `M0,${y(0)}`;
  for (let m = 1; m <= chartMonths; m += 1) d += ` H${x(m).toFixed(2)} V${y(monthly * m).toFixed(2)}`;
  const end = { x: x(chartMonths), y: y(monthly * chartMonths) };
  return { line: d, area: `${d} V${y(0)} H0 Z`, end };
}

/** ドーナツの帯（プラスの項目だけ）。fraction は0〜1、start は始まりの割合 */
export function donutSegments<T extends { yen: number }>(rows: T[]): { row: T; start: number; fraction: number }[] {
  const plus = rows.filter((r) => r.yen > 0);
  const total = plus.reduce((s, r) => s + r.yen, 0);
  if (total <= 0) return [];
  let acc = 0;
  return plus.map((row) => {
    const fraction = row.yen / total;
    const seg = { row, start: acc, fraction };
    acc += fraction;
    return seg;
  });
}

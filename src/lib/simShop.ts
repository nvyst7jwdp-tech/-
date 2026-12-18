// 「お店に見せる」画面のための並べ方（金額は今の計算の結果だけを使い、ここでは新しい数字を作らない）
import { periodAmount } from "./simChart.ts";

export interface BreakRow {
  label: string;
  yen: number;
}

export interface CompareRow {
  label: string;
  /** 今の契約の額（その項目がなければ null） */
  now: number | null;
  /** 変えたあとの額（その項目がなければ null） */
  next: number | null;
  /** 変えたあと − 今（マイナスなら安くなる）。片方にしかない項目は null */
  diff: number | null;
}

/** 内訳をくらべる表。今の契約と商材の両方に内訳があるときだけ作る（片方でもなければ空＝表ごと出さない） */
export function compareRows(now?: BreakRow[], next?: BreakRow[]): CompareRow[] {
  if (!now?.length || !next?.length) return [];
  const labels = [...now.map((r) => r.label), ...next.map((r) => r.label).filter((l) => !now.some((r) => r.label === l))];
  return labels.map((label) => {
    const a = now.find((r) => r.label === label);
    const b = next.find((r) => r.label === label);
    const n = a ? Math.round(a.yen) : null;
    const x = b ? Math.round(b.yen) : null;
    return { label, now: n, next: x, diff: n !== null && x !== null ? x - n : null };
  });
}

/** 表のマスの数字（マイナスは「−」、項目がなければ「—」） */
export function cellYen(v: number | null): string {
  if (v === null) return "—";
  return `${v < 0 ? "−" : ""}${Math.abs(v).toLocaleString("ja-JP")}`;
}

/** 差のマス（安くなる＝マイナスは down、高くなる＝プラスは up、同じは ±0） */
export function cellDiff(v: number | null): { text: string; tone: "down" | "up" | "same" } {
  if (v === null) return { text: "—", tone: "same" };
  if (v === 0) return { text: "±0", tone: "same" };
  return { text: `${v < 0 ? "−" : "＋"}${Math.abs(v).toLocaleString("ja-JP")}`, tone: v < 0 ? "down" : "up" };
}

/** 見出し（今 − 商材。プラスなら安くなる） */
export function shopHeadline(diff: number): { amount: number; post: string; tone: "down" | "up" | "same" } {
  const d = Math.round(diff);
  if (d > 0) return { amount: d, post: "安くなる見込み", tone: "down" };
  if (d < 0) return { amount: -d, post: "上がる見込み", tone: "up" };
  return { amount: 0, post: "今とほぼ同じ", tone: "same" };
}

/** 1か月・1年・3年の差の札 */
export function periodTiles(diff: number): { label: string; yen: number; note?: string }[] {
  return [
    { label: "1か月", yen: periodAmount(diff, 1) },
    { label: "1年", yen: periodAmount(diff, 12), note: "この月×12の目安" },
    { label: "3年", yen: periodAmount(diff, 36), note: "この月×36の目安" },
  ];
}

/** 始めるときの費用・とり戻すまで */
export function startRows(initial: number | undefined, payback: number | null | undefined): [string, string][] {
  const yen = (n: number) => `${Math.round(n).toLocaleString("ja-JP")}円`;
  const rows: [string, string][] = [["始めるときの費用", initial ? yen(initial) : "0円"]];
  if (!initial) rows.push(["とり戻すまで", "かかりません"]);
  else if (payback) rows.push(["とり戻すまで", `約${payback}か月`]);
  return rows;
}

export const SHOP_NOTE = (asOf: string) =>
  `${asOf}時点の公式の料金（税込）をもとに、同じ条件で計算した目安です。実際の請求額は、使い方や毎月の調整額などで変わります。お申し込みの前に、最新の料金をご案内します。`;

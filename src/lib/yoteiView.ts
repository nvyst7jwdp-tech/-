/** 予定タブの見た目のための小さな計算（データは読むだけ） */

/** 予定の種類：取材・アポ（青）か、商談・そのほか（紫） */
export type YtKind = "int" | "oth";

export interface YtChip {
  key: string;
  label: string;
  kind: YtKind;
}

/** スマホのカレンダーのマスに出す小さな札。同じ種類は1つにまとめ、2件以上は数を付ける */
export function phoneChips(list: { interview: boolean; purpose: string }[]): YtChip[] {
  let int = 0;
  let deal = 0;
  let other = 0;
  for (const ev of list) {
    if (ev.interview) int += 1;
    else if (/商談/.test(ev.purpose)) deal += 1;
    else other += 1;
  }
  const n = (c: number) => (c >= 2 ? String(c) : "");
  const out: YtChip[] = [];
  if (int > 0) out.push({ key: "int", label: `取材${n(int)}`, kind: "int" });
  if (deal > 0) out.push({ key: "deal", label: `商談${n(deal)}`, kind: "oth" });
  if (other > 0) out.push({ key: "other", label: `ほか${n(other)}`, kind: "oth" });
  return out;
}

/** iPad のマスに出す行。max 件までならそのまま、こえたら max-1 件と「ほか◯件」 */
export function cellLines<T>(list: T[], max = 3): { shown: T[]; more: number } {
  if (list.length <= max) return { shown: list, more: 0 };
  const shown = list.slice(0, Math.max(1, max - 1));
  return { shown, more: list.length - shown.length };
}

/** 「2026年12月30日」 */
export function ymdJa(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return "日付を選ぶ";
  return `${y}年${m}月${d}日`;
}

/** 内容の札の言葉と、その色の種類（言葉を内容の欄に入れるだけ。保存の形は変えない） */
export const PURPOSE_WORDS: { word: string; kind: YtKind }[] = [
  { word: "取材", kind: "int" },
  { word: "アポ", kind: "int" },
  { word: "打ち合わせ", kind: "oth" },
  { word: "商談", kind: "oth" },
  { word: "そのほか", kind: "oth" },
];

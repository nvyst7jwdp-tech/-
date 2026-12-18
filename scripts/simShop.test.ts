// 「お店に見せる」の並べ方の確かめ
import { cellDiff, cellYen, compareRows, periodTiles, shopHeadline, startRows } from "../src/lib/simShop.ts";

let failed = 0;
const eq = (name: string, a: unknown, b: unknown) => {
  const ok = JSON.stringify(a) === JSON.stringify(b);
  if (!ok) failed += 1;
  console.log(`${ok ? "OK " : "失敗"} ${name}${ok ? "" : `\n   出た: ${JSON.stringify(a)}\n   期待: ${JSON.stringify(b)}`}`);
};

const now = [
  { label: "基本料金", yen: 9900 },
  { label: "電力量料金", yen: 21300 },
  { label: "燃料費調整額", yen: -1161 },
];
const next = [
  { label: "基本料金", yen: 9400 },
  { label: "電力量料金", yen: 20280 },
  { label: "燃料費調整額", yen: -1300 },
  { label: "その他調整額", yen: 120 },
];
const rows = compareRows(now, next);
eq("両方にある項目は差を出す", rows[0], { label: "基本料金", now: 9900, next: 9400, diff: -500 });
eq("マイナスの項目どうしも差を出す", rows[2].diff, -139);
eq("片方にしかない項目は作らず、差も出さない", rows[3], { label: "その他調整額", now: null, next: 120, diff: null });
eq("項目の差の合計は、ある項目だけ", rows.reduce((s, r) => s + (r.diff ?? 0), 0), -1659);
eq("今の内訳がなければ表を出さない", compareRows(undefined, next), []);
eq("商材の内訳がなければ表を出さない", compareRows(now, []), []);
eq("マス：マイナス", cellYen(-1161), "−1,161");
eq("マス：ない項目", cellYen(null), "—");
eq("差：安くなる", cellDiff(-500), { text: "−500", tone: "down" });
eq("差：高くなる", cellDiff(1856), { text: "＋1,856", tone: "up" });
eq("差：同じ", cellDiff(0), { text: "±0", tone: "same" });
eq("見出し：安くなる", shopHeadline(1659), { amount: 1659, post: "安くなる見込み", tone: "down" });
eq("見出し：上がる", shopHeadline(-1856), { amount: 1856, post: "上がる見込み", tone: "up" });
eq("見出し：同じ", shopHeadline(0).tone, "same");
eq("札：1か月・1年・3年", periodTiles(1659).map((t) => t.yen), [1659, 19908, 59724]);
eq("札：1年と3年は目安と書く", periodTiles(1659).map((t) => t.note), [undefined, "この月×12の目安", "この月×36の目安"]);
eq("始めるとき：費用なし", startRows(0, null), [["始めるときの費用", "0円"], ["とり戻すまで", "かかりません"]]);
eq("始めるとき：費用あり", startRows(3300, 2), [["始めるときの費用", "3,300円"], ["とり戻すまで", "約2か月"]]);
eq("始めるとき：とり戻せない差のときは月数を書かない", startRows(3300, null), [["始めるときの費用", "3,300円"]]);
if (failed) {
  console.log(`失敗 ${failed}件`);
  process.exit(1);
}

import { donutSegments, monthTicks, niceStep, periodAmount, periodOf, stairPath, tickLabel } from "../src/lib/simChart.ts";

let ok = 0;
let ng = 0;
function check(label: string, cond: boolean, info?: unknown) {
  if (cond) ok += 1;
  else {
    ng += 1;
    console.error("NG", label, info ?? "");
  }
}

check("3年は差×36", periodAmount(440, 36) === 15840);
check("高くなるときも額は正の数", periodAmount(-220, 12) === 2640);
check("1か月は差そのまま", periodAmount(440.4, 1) === 440);
check("知らない期間は3年", periodOf("x").id === "3y" && periodOf("1m").chartMonths === 12);
check("目盛りの間", niceStep(15840) === 10000 && niceStep(5280) === 5000 && niceStep(440) === 500, [niceStep(15840), niceStep(5280), niceStep(440)]);
check("目盛りの数字", tickLabel(10000) === "1万" && tickLabel(15000) === "1.5万" && tickLabel(5000) === "5,000" && tickLabel(0) === "0");
check("3年の横の目盛り", monthTicks(36).map((t) => t.label).join() === "半年,1年,2年,3年");
check("1年の横の目盛り", monthTicks(12).at(-1)!.label === "1年");
const p = stairPath(100, 12, 120, 100, 10, 1200);
check("線の終わりは右上", p.end.x === 120 && Math.abs(p.end.y - 10) < 1e-9, p.end);
check("階段は月ごとに12段", (p.line.match(/H/g) ?? []).length === 12);
check("塗りは下まで閉じる", p.area.endsWith("H0 Z"));
const segs = donutSegments([
  { label: "基本料金", yen: 1050 },
  { label: "電力量料金", yen: 5780 },
  { label: "再エネ賦課金", yen: 1410 },
  { label: "燃料費調整額", yen: -260 },
]);
check("マイナスの項目は輪に入れない", segs.length === 3 && !segs.some((s) => s.row.yen < 0));
check("帯の割合は合わせて1", Math.abs(segs.reduce((s, x) => s + x.fraction, 0) - 1) < 1e-9);
check("帯は続けて並ぶ", Math.abs(segs[2].start - (1050 + 5780) / 8240) < 1e-9);
check("プラスがなければ帯なし", donutSegments([{ yen: -1 }]).length === 0);

console.log(`simChart: ${ok} OK、${ng} NG`);
if (ng) process.exit(1);

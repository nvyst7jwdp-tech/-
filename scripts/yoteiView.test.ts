import { cellLines, phoneChips, PURPOSE_WORDS, ymdJa } from "../src/lib/yoteiView.ts";

let passed = 0;
let failed = 0;
function eq(name: string, a: unknown, b: unknown) {
  if (JSON.stringify(a) === JSON.stringify(b)) passed += 1;
  else {
    failed += 1;
    console.error(`失敗: ${name}\n  実際: ${JSON.stringify(a)}\n  期待: ${JSON.stringify(b)}`);
  }
}

const I = { interview: true, purpose: "取材" };
const D = { interview: false, purpose: "商談" };
const O = { interview: false, purpose: "打ち合わせ" };

eq("予定なしは札なし", phoneChips([]), []);
eq("取材1件は数なし", phoneChips([I]).map((c) => c.label), ["取材"]);
eq("取材2件は数つき", phoneChips([I, I]).map((c) => c.label), ["取材2"]);
eq("取材と商談", phoneChips([I, D]).map((c) => `${c.label}:${c.kind}`), ["取材:int", "商談:oth"]);
eq("そのほかは「ほか」", phoneChips([O, O, I]).map((c) => c.label), ["取材", "ほか2"]);
eq("3種類", phoneChips([D, O, I, I, I]).map((c) => c.label), ["取材3", "商談", "ほか"]);

eq("3件まではそのまま", cellLines([1, 2, 3]), { shown: [1, 2, 3], more: 0 });
eq("4件は2件とほか2件", cellLines([1, 2, 3, 4]), { shown: [1, 2], more: 2 });
eq("6件は2件とほか4件", cellLines([1, 2, 3, 4, 5, 6]), { shown: [1, 2], more: 4 });
eq("0件", cellLines([]), { shown: [], more: 0 });

eq("日付の書き方", ymdJa("2026-12-30"), "2026年12月30日");
eq("月日の0は付けない", ymdJa("2027-01-05"), "2027年1月5日");
eq("空の日付", ymdJa(""), "日付を選ぶ");

eq("内容の札は5つ", PURPOSE_WORDS.map((p) => p.word), ["取材", "アポ", "打ち合わせ", "商談", "そのほか"]);
eq("取材とアポは青", PURPOSE_WORDS.filter((p) => p.kind === "int").map((p) => p.word), ["取材", "アポ"]);

console.log(`yoteiView: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

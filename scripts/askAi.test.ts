import { ASK_CONTEXT_MAX, ASK_HISTORY_MAX, buildAskPrompt, materialContext, questionChips, tidyAnswer } from "../src/lib/askAi.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) passed++;
  else {
    failed++;
    console.error("NG:", label, info ?? "");
  }
}

const ctx = materialContext({
  productName: "出前館",
  checkedDate: "2026-11-01",
  overview: "デリバリーの注文をまとめて受けられる。",
  strengths: ["利用者が多い"],
  faqCounters: [{ question: "手数料が高いのでは？", counterTalk: "新しいお客さんに届く分と比べて考えましょう。" }],
  cautions: ["タブレットが必要"],
  needsConfirmation: ["キャンペーンの終わり"],
});
ok("資料に商材名と確認日", ctx.startsWith("商材：出前館") && ctx.includes("2026-11-01"));
ok("資料によくある質問と返し方", ctx.includes("手数料が高いのでは？ → 新しいお客さん"));
ok("資料に要確認", ctx.includes("要確認") && ctx.includes("キャンペーンの終わり"));
ok("空の項目は出さない", !ctx.includes("【強み】\n【") && !ctx.includes("向いていないお店"));
ok("長い資料は切る", materialContext({ productName: "x", overview: "あ".repeat(9000) }).length <= ASK_CONTEXT_MAX);

ok("商材の札は商材名入り", questionChips("出前館").every((c) => c.includes("出前館")) && questionChips("出前館").length >= 5);
ok("しぼらない札もある", questionChips(null).length >= 4);

const p1 = buildAskPrompt({ question: "向いているお店は？", context: ctx });
ok("指示に資料と質問", p1.includes("【研修の資料】") && p1.includes("出前館") && p1.includes("向いているお店は？"));
ok("資料にないことは作らない", p1.includes("資料にないことは作らず"));
ok("数字は資料のものだけ・公式で確認", p1.includes("資料に書いてあるものだけ") && p1.includes("公式ページで最新を確認"));
ok("根拠のない言い切りはしない", p1.includes("一番安い"));
const p2 = buildAskPrompt({ question: "コツは？" });
ok("商材なしは一般的なコツ", p2.includes("研修の資料】なし"));
const long = Array.from({ length: 20 }, (_, i) => ({ role: (i % 2 ? "ai" : "user") as "ai" | "user", text: `発言${i}` }));
const p3 = buildAskPrompt({ question: "次は？", history: long });
ok("会話は新しいものだけ", p3.includes("発言19") && !p3.includes("発言0\n") && (p3.match(/発言/g) ?? []).length === ASK_HISTORY_MAX);

ok("太字と見出しを外す", tidyAnswer("## 結論\n**大事**です\n- 一つ目") === "結論\n大事です\n・一つ目");
ok("長すぎる返事は切る", tidyAnswer("あ".repeat(1000)).length <= 600);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

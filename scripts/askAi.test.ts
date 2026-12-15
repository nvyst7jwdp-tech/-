import { ASK_CONTEXT_MAX, ASK_DECK_MAX, ASK_HISTORY_MAX, buildAskPrompt, deckContext, materialContext, questionChips, tidyAnswer } from "../src/lib/askAi.ts";
import { ALL_TRAINING_DECKS } from "../src/data/trainingDeckList.ts";
import { DEMAECAN_DECK } from "../src/data/trainingDeckDemaecan.ts";
import { lessonContext } from "../src/lib/askAiLesson.ts";
import { buildWebAskPrompt } from "../src/lib/askAi.ts";
import { SERVICE_NAMES } from "../src/data/serviceNames.ts";
import { SERVICE_TOPICS } from "../src/data/trainingServices.ts";
import { SERVICE_ITEMS } from "../src/data/trainingServiceItems.ts";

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
ok("数字は資料のものだけ・公式で確認", p1.includes("に書いてあるものだけ") && p1.includes("公式ページで最新を確認"));
ok("根拠のない言い切りはしない", p1.includes("一番安い"));
const p2 = buildAskPrompt({ question: "コツは？" });
ok("商材なしは一般的なコツ", p2.includes("研修の資料】なし"));
const long = Array.from({ length: 20 }, (_, i) => ({ role: (i % 2 ? "ai" : "user") as "ai" | "user", text: `発言${i}` }));
const p3 = buildAskPrompt({ question: "次は？", history: long });
ok("会話は新しいものだけ", p3.includes("発言19") && !p3.includes("発言0\n") && (p3.match(/発言/g) ?? []).length === ASK_HISTORY_MAX);

ok("太字と見出しを外す", tidyAnswer("## 結論\n**大事**です\n- 一つ目") === "結論\n大事です\n・一つ目");
ok("長すぎる返事は切る", tidyAnswer("あ".repeat(1000)).length <= 600);

// くわしい研修資料（資料型）をAIに渡す文章
{
  const d = deckContext(DEMAECAN_DECK);
  ok("資料型：章の結論が入る", d.includes("結論："));
  ok("資料型：表の確認日が入る", d.includes("確認日：出前館 2026-12-13"));
  ok("資料型：手数料の表の中身が入る", d.includes("25%"));
  ok("資料型：要確認が入る", d.includes("【要確認"));
  ok("資料型：強調の印を外す", !d.includes("=="));
  for (const deck of ALL_TRAINING_DECKS) {
    const c = deckContext(deck);
    ok(`資料型 ${deck.productId}：上限以内`, c.length <= ASK_DECK_MAX);
    ok(`資料型 ${deck.productId}：中身がある`, c.length > 5000);
  }
  ok("短い上限で切る", deckContext(DEMAECAN_DECK, 500).length <= 500);
  ok("食い違いは新しいほうの指示", buildAskPrompt({ question: "q", context: "x" }).includes("確認日の新しいほう"));
}

// 研修スライド（光回線の料金表など）をAIに渡す文章
{
  const money = { amountYen: 5720, tax: "税込" as const, unit: "月" as const, status: "confirmed" as const, sourceIds: ["s"], checkedDate: "2026-12-05" };
  const lesson = {
    productId: "p",
    practice: { checklist: [] },
    sources: [],
    chapters: [
      {
        id: "c1",
        kind: "plans" as const,
        title: "基本料金",
        shortLabel: "料金",
        conclusion: "料金を伝える",
        blocks: [
          { type: "planTable" as const, table: { columns: [{ key: "fee", label: "月額" }], groups: [{ label: "ホーム", rows: [{ cells: { fee: money } }] }] } },
          { type: "talk" as const, body: "「工事の前から使えます」" },
          { type: "overview" as const },
        ],
      },
      { id: "c2", kind: "flow" as const, title: "流れ", shortLabel: "流れ", blocks: [{ type: "faq" as const }] },
    ],
  };
  const c = lessonContext(lesson);
  ok("研修スライド：金額と確認日が入る", c.includes("5,720円/月（税込）（確認日 2026-12-05）"));
  ok("研修スライド：言い方のかっこを重ねない", c.includes("言い方の例：「工事の前から使えます」") && !c.includes("「「"));
  ok("研修スライド：中身のない章は入れない", !c.includes("【流れ】"));
  ok("研修スライド：確かめていない金額は「公式で確認」", lessonContext({ ...lesson, chapters: [{ ...lesson.chapters[0], blocks: [{ type: "planTable" as const, table: { columns: [{ key: "fee", label: "月額" }], groups: [{ label: "x", rows: [{ cells: { fee: { ...money, amountYen: null, status: "official_check" as const } } }] }] } }] }] }).includes("公式で確認"));
}


// その他サービスの名前の一覧が中身と同じか
{
  const want = [
    ...SERVICE_TOPICS.map((t) => ({ id: t.id, name: t.title, category: t.category, kind: "basic" })),
    ...SERVICE_ITEMS.map((s) => ({ id: s.id, name: s.name, category: s.category, kind: "item" })),
  ];
  ok("サービスの名前の一覧の数", SERVICE_NAMES.length === want.length, [SERVICE_NAMES.length, want.length]);
  for (const w of want) {
    const got = SERVICE_NAMES.find((x) => x.id === w.id);
    ok(`サービスの名前の一覧：${w.id}`, !!got && got.name === w.name && got.category === w.category && got.kind === w.kind, got);
  }
  ok("サービスと商材の id が重ならない", SERVICE_NAMES.every((x) => !x.id.startsWith("prod-")));
}

// ネットで調べるときの指示
{
  const w = buildWebAskPrompt({ question: "評判は？", subject: "Airペイ" });
  ok("ネット：質問と商材", w.includes("評判は？") && w.includes("Airペイ"));
  ok("ネット：公式以外は言い切らない", w.includes("という声があります"));
  ok("ネット：数字は公式で確認", w.includes("商談前に公式ページで最新を確認"));
  ok("ネット：作らない", w.includes("作らない"));
  ok("ネット：根拠のない言い切りはしない", w.includes("一番安い"));
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

import { RUBRIC_ITEMS, RUBRIC_MAX_TOTAL, RUBRIC_SCHEME, parseRubricScore, readRubricCard, rubricRank } from "../src/lib/interviewRubric.ts";

let passed = 0;
let failed = 0;
function test(name: string, fn: () => void) {
  try { fn(); passed += 1; console.log("ok ", name); } catch (e) { failed += 1; console.error("NG ", name, e instanceof Error ? e.message : e); }
}
function eq<T>(a: T, b: T, msg = "eq") {
  if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
}

test("満点の合計は100点", () => eq(RUBRIC_MAX_TOTAL, 100));
test("key は重ならない", () => eq(new Set(RUBRIC_ITEMS.map((i) => i.key)).size, RUBRIC_ITEMS.length));
test("ランクは厳しめ（90/75/60）", () => {
  eq([rubricRank(0.9), rubricRank(0.89), rubricRank(0.75), rubricRank(0.6), rubricRank(0.59)], ["S", "A", "A", "B", "C"]);
});
test("点数は0〜満点に収め、合計を計算し直す", () => {
  const card = parseRubricScore({
    items: [{ key: "opening", score: 99, reason: "a" }, { key: "fixedCost", score: -3, reason: "b" }, { key: "closing", score: 7.6, reason: "c" }],
    summaryComment: "ま",
    totalScore: 100,
  })!;
  eq(card.breakdown.find((b) => b.label.startsWith("あいさつ"))!.score, 4);
  eq(card.breakdown.find((b) => b.label.startsWith("固定費"))!.score, 0);
  eq(card.totalScore, 4 + 8);
  eq(card.maxScore, 100);
  eq(card.rank, "C");
  eq(card.scheme, RUBRIC_SCHEME);
  eq(card.breakdown.length, RUBRIC_ITEMS.length);
});
test("答えに無い項目は0点で理由を書く", () => {
  const card = parseRubricScore({ items: [{ key: "opening", score: 4 }] })!;
  eq(card.breakdown[1].comment, "採点がありませんでした（0点）");
});
test("項目が1つも読めなければ null", () => {
  eq(parseRubricScore({ items: [{ key: "xxx", score: 3 }] }), null);
  eq(parseRubricScore(undefined), null);
});
test("保存したカードを読み直すと満点は基準のまま", () => {
  const card = parseRubricScore({ items: RUBRIC_ITEMS.map((i) => ({ key: i.key, score: i.max })) })!;
  const stored = JSON.parse(JSON.stringify({ ...card, breakdown: card.breakdown.map((b) => ({ ...b, max: 999, score: b.score + 50 })) }));
  const back = readRubricCard(stored)!;
  eq(back.totalScore, 100);
  eq(back.maxScore, 100);
  eq(back.rank, "S");
});

console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

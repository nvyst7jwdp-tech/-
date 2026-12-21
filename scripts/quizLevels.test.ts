// クイズのレベルの分け方と、今までの進み具合からの引きつぎの確かめ
import { readdirSync, readFileSync } from "node:fs";
import {
  LEVEL_COUNT,
  LEVEL_RUN_SIZE,
  MIX_LEVEL,
  allLevelsCleared,
  clearedLevels,
  emptyLevelRecord,
  isLevelOpen,
  isSummaryLevel,
  legacyAllCorrect,
  legacyClearedLevels,
  levelPool,
  nextLevel,
  parseLevelMap,
  pickLevelRun,
  levelTopic,
  questionsByLevel,
  recordLevelRun,
  serviceLevelKey,
} from "../src/lib/quizLevels.ts";
import type { QuizProgress } from "../src/lib/quizProgress.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    if (fail <= 40) console.error("NG:", name);
  }
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const qid = (n: number) => `p-q${String(n).padStart(2, "0")}`;
const bank = Array.from({ length: 90 }, (_, i) => ({ id: qid(i + 1) }));
const progress = (correct: number[], wrong: number[] = []): QuizProgress => ({
  correctIds: correct.map(qid),
  wrongIds: wrong.map(qid),
  lastSet: 1,
  updatedAt: "",
});
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ── 分け方：今の90問は並びのままレベル1〜9。レベル10は空（総まとめ）
const by = questionsByLevel(bank);
ok(by.length === LEVEL_COUNT, "レベルは10");
ok(by.slice(0, 9).every((l) => l.length === 10) && by[9].length === 0, "90問はレベル1〜9に10問ずつ、レベル10は空");
ok(by[0][0].id === qid(1) && by[0][9].id === qid(10) && by[8][0].id === qid(81) && by[8][9].id === qid(90), "並びのまま（問1〜10がレベル1、問81〜90がレベル9）");
ok(isSummaryLevel(by), "レベル10の問題が無い間は総まとめ");
ok(levelPool(by, 10).length === 90 && levelPool(by, MIX_LEVEL).length === 90 && levelPool(by, 3).length === 10, "出せる問題：総まとめ・ごちゃまぜは全部、ほかはそのレベル");

// あとから足す：quizLevel の付いた問題はそのレベルへ。1レベルに10問より多くてもよい
const more = [...bank, { id: "x1", quizLevel: 10 }, { id: "x2", quizLevel: 10 }, { id: "x3", quizLevel: 2 }, { id: "bad", quizLevel: 99 }];
const by2 = questionsByLevel(more);
ok(by2[9].length === 2 && !isSummaryLevel(by2), "レベル10に本物の問題が入ると総まとめではなくなる");
ok(by2[1].length === 11 && by2[1].some((q) => q.id === "x3"), "1レベルに10問より多くてもよい");
ok(by2.flat().length === more.length, "問題は1つも捨てない（番号のおかしい問題はレベル9へ）");
ok(levelPool(by2, 10).length === 2 && levelPool(by2, MIX_LEVEL).length === more.length, "本物のレベル10はその問題だけ、ごちゃまぜはレベル1〜10の全部");

// 1回10問・そのレベルから・重なりなし
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
for (const lv of [1, 5, 9, 10, MIX_LEVEL]) {
  const run = pickLevelRun(by, lv, rand);
  ok(run.length === LEVEL_RUN_SIZE && new Set(run.map((q) => q.id)).size === LEVEL_RUN_SIZE, `レベル${lv}：10問・重なりなし`);
  const pool = new Set(levelPool(by, lv).map((q) => q.id));
  ok(run.every((q) => pool.has(q.id)), `レベル${lv}：そのレベルの問題だけ`);
}
ok(pickLevelRun(by2, 2, rand).length === 10 && pickLevelRun(by2, 10, rand).length === 2, "10問より多いレベルは10問、少ないレベルはあるだけ");
ok(!same(pickLevelRun(by, 1, rand).map((q) => q.id), by[0].map((q) => q.id)) || !same(pickLevelRun(by, 1, rand).map((q) => q.id), by[0].map((q) => q.id)), "毎回まぜる");

// ── 引きつぎ：全問正解したセットは同じ番号のレベル
ok(same(legacyClearedLevels(undefined, bank), []), "記録なしは引きつぎなし");
ok(same(legacyClearedLevels(progress(range(1, 20)), bank), [1, 2]), "セット1・2が全問正解 → レベル1・2");
ok(same(legacyClearedLevels(progress([...range(1, 9), ...range(21, 30)], [10]), bank), [3]), "9問正解のセットは引きつがない・とびとびも同じ番号へ");
ok(same(legacyClearedLevels(progress(range(1, 90)), bank), range(1, 9)) && legacyAllCorrect(progress(range(1, 90)), bank), "90問すべて正解 → レベル1〜9と、今までの「済」");
ok(!legacyAllCorrect(progress(range(1, 89)), bank), "89問では今までの「済」ではない");
ok(same(legacyClearedLevels({ correctIds: ["zzz", ...range(1, 10).map(qid)], wrongIds: [], lastSet: 99, updatedAt: "" }, bank), [1]), "今は無い問題の id があってもこわれない");

// クリアしたレベル：新しい記録と引きつぎを合わせる。「済」は「済」のまま（1〜10を全部クリア）
const rec = { ...emptyLevelRecord(), cleared: [3, 4] };
ok(same(clearedLevels(rec, [1, 2], false), [1, 2, 3, 4]), "新しい記録と引きつぎを合わせる");
ok(same(clearedLevels(undefined, [2], false), [2]) && same(clearedLevels(undefined, [], false), []), "記録なしでも動く");
ok(same(clearedLevels(undefined, [], true), range(1, 10)) && allLevelsCleared(clearedLevels(rec, [], true)), "すでに「済」のものは全部クリア");
ok(!allLevelsCleared(range(1, 9)) && allLevelsCleared(range(1, 10)), "「済」はレベル1〜10を全部クリア");

// つぎのレベル・開いているレベル
ok(nextLevel([]) === 1 && nextLevel([1, 2]) === 3 && nextLevel([3]) === 1 && nextLevel(range(1, 10)) === null, "つぎのレベル＝まだの一番小さいレベル");
ok(isLevelOpen(1, []) && !isLevelOpen(2, []) && isLevelOpen(2, [1]) && isLevelOpen(1, [1]), "レベル1はいつでも・前をクリアすると開く・クリアしたレベルは何度でも");
ok(isLevelOpen(4, [3]) && !isLevelOpen(5, [3]) && isLevelOpen(3, [3]), "とびとびの引きつぎでも、その次が開く");
ok(!isLevelOpen(MIX_LEVEL, range(1, 9)) && isLevelOpen(MIX_LEVEL, range(1, 10)), "ごちゃまぜはレベル10をクリアすると開く");
ok(!isLevelOpen(0, []) && !isLevelOpen(12, range(1, 10)), "おかしな番号は開かない");

// 記録：全問正解でクリア。ベストは多いほう。クリアは取り消さない
let r = recordLevelRun(undefined, 1, 8, 10, "t1");
ok(same(r.cleared, []) && r.best["1"] === 8, "8問正解はクリアではない（ベストは残る）");
r = recordLevelRun(r, 1, 10, 10, "t2");
ok(same(r.cleared, [1]) && r.best["1"] === 10 && r.updatedAt === "t2", "全問正解でクリア");
r = recordLevelRun(r, 1, 3, 10, "t3");
ok(same(r.cleared, [1]) && r.best["1"] === 10, "やり直してまちがえても、クリアとベストは残る");
r = recordLevelRun(r, MIX_LEVEL, 10, 10, "t4");
ok(r.mix && same(r.cleared, [1]) && r.best[String(MIX_LEVEL)] === 10, "ごちゃまぜは別に残す（レベルのクリアには入れない）");
ok(same(recordLevelRun(r, 0, 10, 10), r) && same(recordLevelRun(undefined, 2, 0, 0).cleared, []), "おかしな番号・0問は何も足さない");

// 保存の読み方：形がちがう所は捨てる
ok(same(parseLevelMap(null), {}) && same(parseLevelMap("こわれた"), {}) && same(parseLevelMap("[1]"), {}), "こわれた保存は空として読む");
const parsed = parseLevelMap(JSON.stringify({ a: { cleared: [2, 2, 1, 99, "x"], mix: true, best: { "1": 9, "77": 3, "2": "x" } }, b: 5 }));
ok(same(parsed.a.cleared, [1, 2]) && parsed.a.mix && same(parsed.a.best, { "1": 9 }) && parsed.b === undefined, "おかしな値は捨てる");
ok(serviceLevelKey("airpay") === "svc:airpay", "その他サービスの記録は商材と重ならない名前");

// ── 今の問題集：どれも90問で、レベル1〜9に10問ずつ（レベル10は総まとめ）。id は並びのとおり
// 出るところ：多い順に2つまで。総まとめ・ごちゃまぜは決まった言葉
{
  const lv = questionsByLevel(Array.from({ length: 90 }, (_, i) => ({ id: `t-q${i}`, aspect: i < 10 ? (i < 6 ? "料金" : i < 9 ? "初期費用" : "注意点") : "概要" })));
  ok(levelTopic(lv, 1) === "料金・初期費用", "出るところ：多い順に2つ");
  ok(levelTopic(lv, 2) === "概要", "出るところ：1つだけならそのまま");
  ok(levelTopic(lv, 10) === "総まとめ" && levelTopic(lv, 11) === "全部のレベルから", "出るところ：総まとめ・ごちゃまぜ");
  ok(levelTopic(questionsByLevel([{ id: "x" }]), 1) === "", "出るところ：印のない問題は空");
}

const check = (dir: string, idOf: (file: string) => string) => {
  const base = new URL(dir, import.meta.url);
  for (const f of readdirSync(base).filter((x) => x.endsWith(".json"))) {
    const list = JSON.parse(readFileSync(new URL(f, base), "utf8")) as { id: string; quizLevel?: number; aspect?: string }[];
    const lv = questionsByLevel(list);
    ok(lv.slice(0, 9).every((l) => l.length === 10), `${f}：レベル1〜9に10問ずつ`);
    ok(lv.flat().length === list.length, `${f}：問題が欠けない`);
    // どのレベルにも「どの部分の問題か」が出せる（行の下に出す）
    ok(Array.from({ length: 11 }, (_, i) => levelTopic(lv, i + 1)).every((t) => t.length > 0 && t.length <= 30), `${f}：どのレベルにも出るところの名前がある`);
    ok(lv[0][0]?.id === `${idOf(f)}-q01` && lv[8][9]?.id === `${idOf(f)}-q90`, `${f}：並びのまま`);
  }
};
check("../src/data/quizBank/", (f) => f.replace(".json", ""));
check("../src/data/serviceQuizBank/", (f) => f.replace(".json", ""));

console.log(`quizLevels: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

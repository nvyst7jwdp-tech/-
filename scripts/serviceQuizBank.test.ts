// 研修「その他サービス」の問題集（1つ90問）の確かめ。
// 使い方：node --experimental-strip-types scripts/serviceQuizBank.test.ts [id ...]（id を渡すとそれだけ確かめる）
import { existsSync, readFileSync } from "node:fs";
import { SERVICE_TOPICS } from "../src/data/trainingServices.ts";
import { SERVICE_DEEP } from "../src/data/trainingServiceDeep.ts";
import { SERVICE_ITEMS } from "../src/data/trainingServiceItems.ts";
import { LEVEL_COUNT, isSummaryLevel, questionsByLevel } from "../src/lib/quizLevels.ts";

const SIZE = 90;
const dir = new URL("../src/data/serviceQuizBank/", import.meta.url);
const all = [...SERVICE_TOPICS.filter((t) => (SERVICE_DEEP[t.id]?.quizzes.length ?? 0) > 0).map((t) => t.id), ...SERVICE_ITEMS.map((s) => s.id)];
const only = process.argv.slice(2);
const targets = only.length > 0 ? only : all;

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    if (fail <= 60) console.error("NG:", name);
  }
};

// 金額・率の数字は書かない決まり。根拠のない言い切りも書かない
const money = /[0-9０-９][0-9０-９,，.．]*\s*(円|％|%|割|パーセント|ポイント還元)/;
const boast = /(一番安い|いちばん安い|最安|業界(No|ナンバー|一位|1位|最大)|日本一|必ず安く|絶対に安く)/;

for (const id of targets) {
  ok(all.includes(id), `${id} はその他サービスの項目`);
  const file = new URL(`svc-${id}.json`, dir);
  if (!existsSync(file)) {
    ok(false, `${id} の問題集がある`);
    continue;
  }
  let list: unknown;
  try {
    list = JSON.parse(readFileSync(file, "utf8"));
  } catch {
    ok(false, `${id} の問題集が正しい形（JSON）`);
    continue;
  }
  ok(Array.isArray(list) && list.length >= SIZE, `${id} は${SIZE}問以上（${Array.isArray(list) ? list.length : "?"}問）`);
  if (!Array.isArray(list)) continue;
  // レベルの形：レベル1〜9に10問以上ずつ。レベル10の問題が無い間は総まとめ（レベル1〜9から出す）
  const levels = questionsByLevel(list as { id: string; quizLevel?: number }[]);
  ok(levels.length === LEVEL_COUNT && levels.slice(0, LEVEL_COUNT - 1).every((l) => l.length >= 10), `${id} はレベル1〜9に10問以上ずつ`);
  ok(isSummaryLevel(levels) || levels[LEVEL_COUNT - 1].length >= 10, `${id} のレベル10は、総まとめか10問以上`);
  // 今の90問（レベルの印のない問題）は、並びのままレベル1〜9に入る
  const plain = (list as { id: string; quizLevel?: number }[]).filter((q) => q.quizLevel === undefined);
  ok(plain.length === SIZE, `${id} の今の問題集は${SIZE}問（${plain.length}問）`);
  const seen = new Set<string>();
  const answers = [0, 0, 0, 0];
  list.forEach((q: Record<string, unknown>, i: number) => {
    const no = String(i + 1).padStart(2, "0");
    const tag = `${id} 問${no}`;
    ok(q.id === `svc-${id}-q${no}`, `${tag} の id が svc-${id}-q${no}`);
    ok(typeof q.aspect === "string" && q.aspect.length > 0, `${tag} に aspect がある`);
    ok(typeof q.question === "string" && q.question.length >= 8, `${tag} に問題文がある`);
    ok(typeof q.explanation === "string" && q.explanation.length >= 10, `${tag} に解説がある`);
    const ch = q.choices;
    ok(Array.isArray(ch) && ch.length === 4 && ch.every((c) => typeof c === "string" && c.length > 0), `${tag} は選択肢が4つ`);
    if (Array.isArray(ch)) ok(new Set(ch).size === ch.length, `${tag} の選択肢が重なっていない`);
    ok(q.answerIndex === 0 || q.answerIndex === 1 || q.answerIndex === 2 || q.answerIndex === 3, `${tag} の answerIndex が 0〜3`);
    if (typeof q.answerIndex === "number") answers[q.answerIndex] += 1;
    const text = JSON.stringify(q);
    ok(!money.test(text), `${tag} に金額・率の数字がない`);
    ok(!boast.test(text), `${tag} に根拠のない言い切りがない`);
    const qs = String(q.question);
    ok(!seen.has(qs), `${tag} の問題文が同じ問題集の中で重なっていない`);
    seen.add(qs);
  });
  // 正解だけが長くて見分けられる、にならない（勉強の問題集と同じくらいまで：一番長いのが正解は36問まで、ほかの1.5倍より長いのは8問まで）
  let longest = 0;
  let much = 0;
  for (const q of list as { choices?: unknown; answerIndex?: unknown }[]) {
    if (!Array.isArray(q.choices) || typeof q.answerIndex !== "number") continue;
    const a = String(q.choices[q.answerIndex]).length;
    const o = Math.max(...q.choices.filter((_, i) => i !== q.answerIndex).map((c) => String(c).length));
    if (a > o) longest += 1;
    if (a > o * 1.5) much += 1;
  }
  ok(longest <= 36, `${id} で「正解が一番長い」問題が36問まで（${longest}問）`);
  ok(much <= 8, `${id} で「正解がほかの1.5倍より長い」問題が8問まで（${much}問）`);
  // 正解の位置がかたよりすぎない（どの位置も10問以上）
  ok(answers.every((n) => n >= 10), `${id} の正解の位置がかたよっていない（${answers.join("/")}）`);
}

console.log(`serviceQuizBank: ${pass} ok, ${fail} ng（${targets.length}件）`);
if (fail > 0) process.exit(1);

// クイズのレベルのストック（src/data/quizStock/）の確かめ。
// 足した問題が、もとの90問をこわさず、どのレベルにも入り、形が正しいこと。
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { questionsByLevel, levelTopic, pickLevelRun } from "../src/lib/quizLevels.ts";

let pass = 0;
let fail = 0;
const ok = (c: boolean, m: string) => {
  if (c) pass += 1;
  else {
    fail += 1;
    console.error(`NG: ${m}`);
  }
};

type Q = { id: string; aspect?: string; question: string; choices: string[]; answerIndex: number; explanation: string; quizLevel?: number };
const read = (u: URL) => JSON.parse(readFileSync(u, "utf8")) as Q[];
const dir = new URL("../src/data/quizStock/", import.meta.url);
const norm = (s: string) => s.replace(/\s+/g, "");

for (const f of readdirSync(dir).filter((n) => n.endsWith(".json"))) {
  const key = f.replace(".json", "");
  const bankUrl = new URL(key.startsWith("svc-") ? `../src/data/serviceQuizBank/${f}` : `../src/data/quizBank/${f}`, import.meta.url);
  ok(existsSync(bankUrl), `${f}：もとの問題集がある`);
  if (!existsSync(bankUrl)) continue;
  const bank = read(bankUrl);
  const stock = read(new URL(f, dir));
  ok(stock.length > 0, `${f}：問題が入っている`);

  const ids = new Set<string>();
  const texts = new Set(bank.map((q) => norm(q.question)));
  // もとの問題の、レベルごとの「出るところ」
  const bankLevels = questionsByLevel(bank);
  const aspectsOf = bankLevels.map((l) => new Set(l.map((q) => q.aspect)));
  for (const q of stock) {
    const where = `${f} ${q.id}`;
    ok(new RegExp(`^${key}-s\\d{3}$`).test(q.id) && !ids.has(q.id), `${where}：ID の形・重なりなし`);
    ids.add(q.id);
    ok(Number.isInteger(q.quizLevel) && (q.quizLevel as number) >= 1 && (q.quizLevel as number) <= 9, `${where}：quizLevel は1〜9`);
    ok(typeof q.question === "string" && q.question.trim().length >= 8, `${where}：問題文がある`);
    ok(!texts.has(norm(q.question)), `${where}：同じ問題文が無い`);
    texts.add(norm(q.question));
    ok(Array.isArray(q.choices) && q.choices.length === 4 && q.choices.every((c) => typeof c === "string" && c.trim().length > 0), `${where}：選択肢4つ`);
    ok(new Set((q.choices ?? []).map(norm)).size === 4, `${where}：選択肢が重ならない`);
    ok(Number.isInteger(q.answerIndex) && q.answerIndex >= 0 && q.answerIndex <= 3, `${where}：正解の番号`);
    ok(typeof q.explanation === "string" && q.explanation.trim().length >= 8, `${where}：解説がある`);
    // その他サービスは、もとの問題集と同じく金額・率の数字と根拠のない言い切りを書かない
    if (key.startsWith("svc-")) {
      const text = JSON.stringify(q);
      ok(!/[0-9０-９][0-9０-９,，.．]*\s*(円|％|%|割|パーセント|ポイント還元)/.test(text), `${where}：金額・率の数字がない`);
      ok(!/(一番安い|いちばん安い|最安|業界(No|ナンバー|一位|1位|最大)|日本一|必ず安く|絶対に安く)/.test(text), `${where}：根拠のない言い切りがない`);
    }
    // 出るところの名前は、そのレベルのもとの問題と同じもの（行の下の「出るところ」が変わらないように）
    ok(!!q.aspect && (aspectsOf[(q.quizLevel ?? 1) - 1]?.has(q.aspect) ?? false), `${where}：aspect がそのレベルのもとの問題と同じ（${q.aspect}）`);
  }

  // つないでも、もとの並び・出るところは変わらず、どのレベルも手持ちが増え、1回は10問
  const all = questionsByLevel([...bank, ...stock]);
  for (let lv = 1; lv <= 9; lv += 1) {
    ok(all[lv - 1].slice(0, 10).every((q, i) => q.id === bankLevels[lv - 1][i].id), `${f} レベル${lv}：もとの10問はそのまま`);
    ok(all[lv - 1].length >= 20, `${f} レベル${lv}：手持ちが20問以上（${all[lv - 1].length}）`);
    ok(levelTopic(all, lv) === levelTopic(bankLevels, lv), `${f} レベル${lv}：出るところが変わらない`);
    ok(pickLevelRun(all, lv).length === 10, `${f} レベル${lv}：1回は10問`);
  }
  ok(all[9].length === 0, `${f}：レベル10は総まとめのまま`);
  // 正解の位置がかたよらない（どの位置も全体の1割以上）
  const pos = [0, 0, 0, 0];
  for (const q of stock) pos[q.answerIndex] += 1;
  ok(pos.every((n) => n >= stock.length * 0.1), `${f}：正解の位置がかたよらない（${pos.join("・")}）`);
}

console.log(`quizStock: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

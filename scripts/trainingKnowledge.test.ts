// 研修タブ「その他サービス」「ワード」の中身の確かめ：id の重なり・関係するワードのつながり・金額の書き込みがないこと
import { SERVICE_TOPICS, SERVICE_CATEGORIES } from "../src/data/trainingServices.ts";
import { SERVICE_DEEP, searchLinksFor } from "../src/data/trainingServiceDeep.ts";
import { SERVICE_ITEMS } from "../src/data/trainingServiceItems.ts";
import { readFileSync } from "node:fs";
import { WORDS, WORDS_BY_ID, WORD_CATEGORIES, searchWords, wordOfTheDay } from "../src/data/trainingWords.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    console.error("NG:", name);
  }
};

ok(new Set(WORDS.map((w) => w.id)).size === WORDS.length, "ワードの id が重なっていない");
ok(new Set(SERVICE_TOPICS.map((t) => t.id)).size === SERVICE_TOPICS.length, "サービスの id が重なっていない");
for (const t of SERVICE_TOPICS) {
  ok(SERVICE_CATEGORIES.includes(t.category), `サービスの分類がある：${t.id}`);
  for (const w of t.words ?? []) ok(Boolean(WORDS_BY_ID[w]), `サービス ${t.id} の関係ワード ${w} がある`);
}
for (const w of WORDS) {
  ok(WORD_CATEGORIES.includes(w.category), `ワードの分類がある：${w.id}`);
  for (const r of w.related ?? []) ok(Boolean(WORDS_BY_ID[r]), `ワード ${w.id} の関係ワード ${r} がある`);
}
// 金額は公式で確かめたものしか書かない決まり：円・％の数字を入れていないこと
const yen = /[0-9０-９][0-9０-９,，]*\s*(円|％|%)/;
for (const t of SERVICE_TOPICS) ok(!yen.test(JSON.stringify(t)), `サービス ${t.id} に金額・率の数字がない`);
for (const w of WORDS) ok(!yen.test(JSON.stringify(w)), `ワード ${w.id} に金額・率の数字がない`);
// 詳しい中身：全項目にあり、数がそろっていて、クイズの答えが選択肢の中にあり、金額・率の数字がない
const VERIFIED_HOSTS = /^https:\/\/[a-z0-9.-]+\//;
for (const t of SERVICE_TOPICS) {
  const d = SERVICE_DEEP[t.id];
  ok(Boolean(d), `詳しい中身がある：${t.id}`);
  if (!d) continue;
  ok(d.keyPoints.length === 3, `要点が3つ：${t.id}`);
  ok(d.faq.length === 3, `よくある質問が3つ：${t.id}`);
  ok(d.quizzes.length === 5, `クイズが5問：${t.id}`);
  ok(d.goals.length >= 2 && d.benefits.length >= 3 && d.cautions.length >= 2 && d.checkPoints.length >= 2, `ゴール・よいところ・注意点・確かめることがそろう：${t.id}`);
  for (const q of d.quizzes) {
    ok(q.answer >= 0 && q.answer <= 3 && q.choices.length === 4, `クイズの答えが選択肢の中：${t.id} ${q.q}`);
    ok(new Set(q.choices).size === 4, `選択肢が重ならない：${t.id} ${q.q}`);
  }
  for (const l of d.officialLinks) ok(VERIFIED_HOSTS.test(l.url), `公式サイトのURLの形：${t.id} ${l.url}`);
  ok(d.searchQuery.trim().length > 0, `検索の言葉がある：${t.id}`);
  ok(!yen.test(JSON.stringify(d)), `詳しい中身 ${t.id} に金額・率の数字がない`);
}
ok(Object.keys(SERVICE_DEEP).every((id) => SERVICE_TOPICS.some((t) => t.id === id)), "詳しい中身の id はすべて項目にある");
ok(searchLinksFor("光回線").length === 3 && searchLinksFor("光回線")[0].url.includes("%E5%85%89"), "検索のリンクを作れる");
// サービス1つずつ：id の重なり・数・クイズの答え・金額がないこと・勉強の商材を入れていないこと
const topicIds = new Set(SERVICE_TOPICS.map((t) => t.id));
ok(new Set(SERVICE_ITEMS.map((s) => s.id)).size === SERVICE_ITEMS.length, "サービス1つずつの id が重なっていない");
// 勉強の商材（読み込むと重いので、ファイルから id と名前だけ拾う）
const catalogText = ["trainingCatalogPart1.ts", "trainingCatalogPart2.ts", "trainingGenreOverviews.ts"]
  .map((f) => readFileSync(new URL(`../src/data/${f}`, import.meta.url), "utf8"))
  .join("\n");
const studyPairs = [...catalogText.matchAll(/productId:\s*"([^"]+)",\s*productName:\s*"([^"]+)"/g)];
const studyNames = studyPairs.map((m) => m[2]);
const studyIds = new Set(studyPairs.map((m) => m[1]));
ok(studyIds.size > 50, "勉強の商材を拾えた");
for (const s of SERVICE_ITEMS) {
  ok(!topicIds.has(s.id), `基礎の項目と id が重ならない：${s.id}`);
  ok(SERVICE_CATEGORIES.includes(s.category), `分類がある：${s.id}`);
  ok(s.mark.length >= 1 && s.mark.length <= 2, `タイルの文字は1〜2文字：${s.id}`);
  ok(s.faq.length === 3 && s.quizzes.length === 5, `質問3つ・クイズ5問：${s.id}`);
  ok(s.overview.length >= 2 && s.strengths.length >= 3 && s.fitFor.length >= 2 && s.notFor.length >= 1 && s.compare.length >= 2 && s.cautions.length >= 2, `中身がそろう：${s.id}`);
  for (const q of s.quizzes) {
    ok(q.answer >= 0 && q.answer <= 3 && new Set(q.choices).size === 4, `クイズの形：${s.id} ${q.q}`);
  }
  for (const w of s.words ?? []) ok(Boolean(WORDS_BY_ID[w]), `${s.id} の関係ワード ${w} がある`);
  for (const id of s.studyIds ?? []) ok(studyIds.has(id), `${s.id} の勉強のつながり ${id} がある`);
  ok(!studyNames.includes(s.name), `勉強に入っている商材ではない：${s.name}`);
  ok(!yen.test(JSON.stringify(s)), `サービス ${s.id} に金額・率の数字がない`);
}
ok(searchWords("コラボ").some((w) => w.id === "hikari-collabo"), "かたかなで探せる");
ok(searchWords("こらぼ").some((w) => w.id === "hikari-collabo"), "ひらがなで探せる");
ok(searchWords("").length === WORDS.length, "空なら全部");
ok(wordOfTheDay(new Date(2026, 11, 12)).id === wordOfTheDay(new Date(2026, 11, 12)).id, "今日のワードは同じ日なら同じ");

console.log(`trainingKnowledge: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

// 研修タブ「その他サービス」「ワード」の中身の確かめ：id の重なり・関係するワードのつながり・金額の書き込みがないこと
import { SERVICE_TOPICS, SERVICE_CATEGORIES } from "../src/data/trainingServices.ts";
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
ok(searchWords("コラボ").some((w) => w.id === "hikari-collabo"), "かたかなで探せる");
ok(searchWords("こらぼ").some((w) => w.id === "hikari-collabo"), "ひらがなで探せる");
ok(searchWords("").length === WORDS.length, "空なら全部");
ok(wordOfTheDay(new Date(2026, 11, 12)).id === wordOfTheDay(new Date(2026, 11, 12)).id, "今日のワードは同じ日なら同じ");

console.log(`trainingKnowledge: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

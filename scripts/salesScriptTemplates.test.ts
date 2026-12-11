import { buildSalesScripts, checkTrigger, limitSentences, EMAIL_SUBJECT } from "../src/lib/salesScriptTemplates.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const s = buildSalesScripts(
  { trigger: "Googleマップの口コミで炭火焼きが評判だと拝見し、", goodPoints: "店主さんの接客が温かいと書かれていました。お一人でも入りやすいそうです。三つ目の文です。", contactName: "店主の田中さん" },
  "山田",
  "炭火 たなか"
);
ok("名乗りはぐるポ編集部の営業担当名", s.dm.includes("ぐるポ」編集部の山田") && s.teleapo.includes("編集部の山田"), s.dm);
ok("きっかけの読点を外してつなぐ", s.dm.includes("評判だと拝見し、ご連絡しました"), s.dm);
ok("いいところは2文まで", !s.dm.includes("三つ目") && s.dm.includes("入りやすいそうです。"));
ok("担当者名の さん を外して 様", s.dm.startsWith("店主の田中様"), s.dm.slice(0, 20));
ok("メールの件名は固定", s.emailSubject === EMAIL_SUBJECT && EMAIL_SUBJECT === "【無料取材のご相談】グルメSNSぐるポ編集部より");
ok("メールはかしこまった文", s.emailBody.includes("申し上げます") && s.emailBody.includes("炭火 たなか"));
ok("テレアポは5点", ["①", "②", "③", "④", "⑤"].every((m) => s.teleapo.includes(m)) && !s.teleapo.includes("⑥"));
ok("担当者名が無ければご担当者", buildSalesScripts({ trigger: "x", goodPoints: "y。", contactName: "" }, "山田", "店").dm.startsWith("ご担当者様"));
ok("埋め忘れの {} が残らない", !/[{}]/.test(s.dm + s.emailBody + s.teleapo));
ok("limitSentences", limitSentences("あ。い！う？え。") === "あ。い！");

// きっかけ：データにない情報源は使わない
const withReviews = { name: "炭火 たなか", reviews: [{ text: "炭火焼きがおいしい" }], photoCount: 3 };
const photoOnly = { name: "炭火 たなか", reviews: [], photoCount: 5 };
const nothing = { name: "炭火 たなか", reviews: [], photoCount: 0 };
ok("口コミがあれば口コミのきっかけを使う", checkTrigger("Googleの口コミで炭火焼きが評判だと拝見し", "review", withReviews) === "Googleの口コミで炭火焼きが評判だと拝見し");
ok("投稿が無いのに Instagram は使わない", checkTrigger("Instagramの投稿を拝見し", "instagram", withReviews) === "Googleマップの口コミを拝見し");
ok("口コミが無いのに口コミは使わない（写真へ）", checkTrigger("口コミで評判と知り", "review", photoOnly) === "Googleマップでお店の写真を拝見し");
ok("情報源が何も無ければ店名", checkTrigger("写真を拝見し", "photo", nothing) === "炭火 たなかさんのことを知り");
ok("口コミのそのままの引用は使わない", checkTrigger("口コミの「炭火焼きが最高においしいお店です」を拝見し", "review", withReviews) === "Googleマップの口コミを拝見し");

console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

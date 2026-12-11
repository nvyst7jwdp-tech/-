import {
  areaFromAddress,
  buildSalesScripts,
  isIntroChosen,
  limitSentences,
  tidyHighlight,
  type IntroOptions,
} from "../src/lib/salesScriptTemplates.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const slots = {
  highlight: "炭火で焼くつくねと落ち着いたカウンター。",
  goodPoints: "店主さんの接客が温かいと書かれていました。お一人でも入りやすいそうです。三つ目の文です。",
  contactName: "店主の田中さん",
};
const base: IntroOptions = { choice: "sns", snsKind: "sns", wordFrom: "知人", highlight: "" };
const build = (intro: Partial<IntroOptions>, address = "日本、〒814-0000 福岡県福岡市城南区堤2丁目1-1") =>
  buildSalesScripts({ slots, intro: { ...base, ...intro }, salesRepName: "山田", storeName: "炭火 たなか", address });

// エリア
ok("エリア：政令市の区", areaFromAddress("日本、〒814-0000 福岡県福岡市城南区堤2丁目1-1") === "福岡市城南区");
ok("エリア：市", areaFromAddress("福岡県春日市春日公園3丁目") === "春日市");
ok("エリア：郡の町", areaFromAddress("福岡県糟屋郡粕屋町大字仲原") === "粕屋町");
ok("エリア：住所なし", areaFromAddress("") === "");

// A：SNS
const a = build({ choice: "sns" });
ok("名乗りはぐるポ編集部の営業担当名", a.dm.startsWith("はじめまして！グルメSNS「ぐるポ」編集部の山田です。"), a.dm.slice(0, 40));
ok("A：DMにこのお店を選んだ理由（終わりの。を外す）", a.dm.includes("貴店のアカウントで炭火で焼くつくねと落ち着いたカウンターを拝見し、ぜひ炭火 たなか様をご紹介したい"), a.dm);
ok("A：営業担当が直した理由を優先", build({ choice: "sns", highlight: "季節の土鍋ごはん" }).dm.includes("アカウントで季節の土鍋ごはんを拝見し"));
ok("A：メールは SNS／ホームページを選べる", a.emailBody.includes("貴店のSNSで炭火で焼くつくね") && build({ choice: "sns", snsKind: "website" }).emailBody.includes("貴店のホームページで"));
ok("A：テレアポにも理由", a.teleapo.includes("SNSで炭火 たなかさんの炭火で焼くつくねと落ち着いたカウンターを拝見して"), a.teleapo);

// B：口コミで聞いた
const b = build({ choice: "word", wordFrom: "地元の方" });
ok("B：聞いた相手と理由が入る", b.dm.includes("地元の方から炭火 たなかさんの炭火で焼くつくねと落ち着いたカウンターがとても良いと伺い") && b.emailBody.includes("地元の方から貴店の炭火で焼くつくね"), b.dm);

// C：ネットの評判
const c = build({ choice: "review" });
ok("C：口コミで理由が評判", c.dm.includes("口コミで炭火で焼くつくねと落ち着いたカウンターが評判なのを拝見し") && c.emailBody.includes("高く評価されているのを拝見し"));

// どのきっかけでも、どのお店にも言える決まり文句は使わない
ok("決まり文句を使わない", ![a, b, c].some((x) => /素敵なお店を探して|美味しいお店をリサーチ|お料理や空間づくりへのこだわり/.test(x.dm + x.emailBody + x.teleapo)));

// 選んでいないとき・理由が空のとき
const none = build({ choice: null });
ok("未選択は選んでくださいと出す", none.dm.includes("【きっかけを A〜C から選んでください】") && !isIntroChosen({ ...base, choice: null }, slots));
ok("選べばコピーできる", isIntroChosen(base, slots));
const noReason = buildSalesScripts({ slots: { ...slots, highlight: "" }, intro: base, salesRepName: "山田", storeName: "店" });
ok("理由が空なら入れてくださいと出し、コピーできない", noReason.dm.includes("【このお店を選んだ理由を入れてください】") && !isIntroChosen(base, { ...slots, highlight: "" }));

// 費用の説明は入れない
ok("費用の説明を入れない", ![a, b, c].some((x) => /初期費用|0円|固定費|費用などはかからず/.test(x.dm + x.emailSubject + x.emailBody + x.teleapo)));

// メール
ok("件名にエリア", a.emailSubject === "【福岡市城南区エリアの飲食店様へ】新規グルメSNS「ぐるポ」掲載のご案内", a.emailSubject);
ok("住所が無ければ件名からエリアを外す", build({}, "").emailSubject === "【飲食店様へ】新規グルメSNS「ぐるポ」掲載のご案内");
ok("メールの宛名・メリット・署名", a.emailBody.startsWith("炭火 たなか\n店長様・ご担当者様") && a.emailBody.includes("■ ぐるポ掲載のメリット\n・値引き") && a.emailBody.includes("担当：山田"));
ok("署名の URL・連絡先は未設定なら出さない", !a.emailBody.includes("URL：") && !a.emailBody.includes("連絡先："));

// テレアポ
ok("テレアポは5点", ["①", "②", "③", "④", "⑤"].every((m) => a.teleapo.includes(m)) && !a.teleapo.includes("⑥"));
ok("テレアポ：担当者名の さん を外して 様", a.teleapo.includes("店主の田中様はいらっしゃいますか"));
ok("いいところは2文まで", !a.teleapo.includes("三つ目") && a.teleapo.includes("入りやすいそうです。"));
ok("担当者名が無ければご担当者", buildSalesScripts({ slots: { ...slots, contactName: "" }, intro: base, salesRepName: "山田", storeName: "店" }).teleapo.includes("ご担当者様"));

const signed = buildSalesScripts({ slots, intro: base, salesRepName: "山田", storeName: "店", signature: { url: " https://example.com ", contact: "" } });
ok("登録した署名の URL だけ出す", signed.emailBody.includes("URL：https://example.com\n――") && !signed.emailBody.includes("連絡先："), signed.emailBody.slice(-80));
ok("埋め忘れの {} が残らない", !/[{}]/.test(a.dm + a.emailBody + a.teleapo));
ok("limitSentences", limitSentences("あ。い！う？え。") === "あ。い！");
ok("tidyHighlight", tidyHighlight("「炭火のつくね」がとても魅力的です。") === "炭火のつくね" && tidyHighlight("つくねが魅力") === "つくね");

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

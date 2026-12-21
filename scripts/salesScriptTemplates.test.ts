import {
  areaFromAddress,
  buildSalesScripts,
  tidyAngle,
  POINTS_MAX,
  POINTS_MIN,
  formatPoints,
  parsePoints,
  tidyPoints,
  isIntroChosen,
  limitSentences,
  tidyHighlight,
  aiHighlight,
  parseAiJson,
  isNotAReason,
  vagueWordsIn,
  tidyPointsText,
  aiPointsText,
  pointsProseOf,
  dmSnsName,
  readInsightFields,
  hasInsightContent,
  buildClaudeResearchPrompt,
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
const base: IntroOptions = { choice: "sns", snsKind: "sns", wordFrom: "知人", highlight: "", angle: "", points: "" };
const build = (intro: Partial<IntroOptions>, address = "日本、〒814-0000 福岡県福岡市城南区堤2丁目1-1") =>
  buildSalesScripts({ slots, intro: { ...base, ...intro }, salesRepName: "山田", storeName: "炭火 たなか", address });

// エリア
ok("エリア：政令市の区", areaFromAddress("日本、〒814-0000 福岡県福岡市城南区堤2丁目1-1") === "福岡市城南区");
ok("エリア：市", areaFromAddress("福岡県春日市春日公園3丁目") === "春日市");
ok("エリア：郡の町", areaFromAddress("福岡県糟屋郡粕屋町大字仲原") === "粕屋町");
ok("エリア：住所なし", areaFromAddress("") === "");

// A：SNS
const a = build({ choice: "sns" });
const dmA = "はじめまして。グルメSNS「ぐるポ」編集部の山田と申します。\n\nSNSで炭火 たなか様の炭火で焼くつくねと落ち着いたカウンターを拝見し、ぜひ取材させていただきたくご連絡しました。\n\nぐるポでは、地域のお店の魅力をより多くの方に届けるため、無料で取材・掲載をさせていただいています。\n\nまだ成長中のサービスですが、お店の皆さまと一緒に良い場所にしていきたいと考えています。\n\n少しでも気になりましたら、このメッセージに一言お返事いただけるとうれしいです。";
ok("DM：決まった文の形（名乗り→きっかけの1文→無料の取材・掲載→成長中→一言お返事）", a.dm === dmA, a.dm);
ok("DM：きっかけの SNS の名前を入れる", buildSalesScripts({ slots, intro: base, salesRepName: "山田", storeName: "炭火 たなか", snsName: "Instagram" }).dm.split("\n\n")[1].startsWith("Instagramで炭火 たなか様の"));
ok("DM：ホームページを見た", build({ choice: "sns", snsKind: "website" }).dm.split("\n\n")[1].startsWith("ホームページで炭火 たなか様の"));
ok("DM：営業担当が直した理由を優先", build({ choice: "sns", highlight: "季節の土鍋ごはん" }).dm.includes("炭火 たなか様の季節の土鍋ごはんを拝見し、"));
ok("DM：こだわり・取材したいことは入れない（理由1つだけで短く）", !buildSalesScripts({ slots: { ...slots, points: [{ source: "公式サイト", text: "朝びき鶏" }], pointsText: "公式サイトでは朝びき鶏を拝見しました。", angle: "炭の火入れ" }, intro: { ...base, angle: "火入れ", points: "朝びき鶏" }, salesRepName: "山田", storeName: "炭火 たなか" }).dm.match(/朝びき鶏|火入れ/));
ok("DM：店名はきっかけの1か所だけ", (a.dm.match(/炭火 たなか/g) ?? []).length === 1);
ok("dmSnsName", dmSnsName(["Instagram https://instagram.com/x", "TikTok https://tiktok.com/@x"]) === "Instagram" && dmSnsName(["TikTok"]) === "TikTok" && dmSnsName([]) === "SNS");
const pts = [
  { source: "公式サイト", text: "備長炭で一本ずつ焼き上げる朝びき鶏の串" },
  { source: "Googleの口コミ", text: "焼き加減とタレの香ばしさ" },
  { source: "食べログ", text: "店主と話せるカウンター席の落ち着いた空間" },
];
ok("tidyPointsText：締めの「印象的でした」は外す", tidyPointsText("炭火の串を拝見しました。とても印象的でした。") === "炭火の串を拝見しました。");
ok("aiPointsText：新しい文が無ければ前の形から作る", aiPointsText({ points: [pts[0]] }) === "公式サイトでは、備長炭で一本ずつ焼き上げる朝びき鶏の串を拝見しました。" && aiPointsText(undefined) === "" && pointsProseOf("") === "");
ok("formatPoints／parsePoints／tidyPoints", formatPoints(pts) === "公式サイト：備長炭で一本ずつ焼き上げる朝びき鶏の串\nGoogleの口コミ：焼き加減とタレの香ばしさ\n食べログ：店主と話せるカウンター席の落ち着いた空間" && parsePoints(formatPoints(pts)).length === 3 && tidyPoints([{ source: "公式サイトでは", text: "炭火の串が魅力。" }, { source: "", text: "x" }, 5])[0].text === "炭火の串" && tidyPoints("x").length === 0 && tidyPoints(Array.from({ length: 9 }, (_, i) => ({ source: "s", text: `t${i}` }))).length === POINTS_MAX && POINTS_MIN === 3);
ok("tidyAngle", tidyAngle("「お茶と器の組み合わせ方」を取材したく。") === "お茶と器の組み合わせ方" && tidyAngle("火入れのこだわり") === "火入れのこだわり");
ok("A：メールは SNS／ホームページを選べる", a.emailBody.includes("\n\nSNSで炭火 たなか様の炭火で焼くつくね") && build({ choice: "sns", snsKind: "website" }).emailBody.includes("\n\nホームページで炭火 たなか様の"));
ok("A：テレアポにも理由", a.teleapo.includes("SNSで炭火 たなかさんの炭火で焼くつくねと落ち着いたカウンターを拝見して"), a.teleapo);

// B：口コミで聞いた
const b = build({ choice: "word", wordFrom: "地元の方" });
ok("B：聞いた相手が入る", b.dm.split("\n\n")[1] === "地元の方から炭火 たなか様の炭火で焼くつくねと落ち着いたカウンターのお話を伺い、ぜひ取材させていただきたくご連絡しました。" && b.emailBody.includes(b.dm.split("\n\n")[1]), b.dm);
ok("B：フォロワーさんから聞いた（私のフォロワーさん）", build({ choice: "word", wordFrom: "フォロワーさん" }).dm.includes("\n\n私のフォロワーさんから炭火 たなか様の"));

// C：ネットの評判
const c = build({ choice: "review" });
ok("C：口コミで評判を拝見", c.dm.split("\n\n")[1] === "口コミで炭火 たなか様の炭火で焼くつくねと落ち着いたカウンターが評判なのを拝見し、ぜひ取材させていただきたくご連絡しました。" && c.emailBody.includes(c.dm.split("\n\n")[1]), c.dm);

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
ok("メール：DM と同じ短い決まった文に宛名と署名", a.emailBody.startsWith("炭火 たなか\n店長様・ご担当者様\n\nはじめまして。グルメSNS「ぐるポ」編集部の山田と申します。\n\n" + a.dm.split("\n\n")[1] + "\n\nぐるポでは、地域のお店の魅力をより多くの方に届けるため、無料で取材・掲載をさせていただいています。\n\nまだ成長中のサービスですが、お店の皆さまと一緒に良い場所にしていきたいと考えています。\n\n少しでも気になりましたら、このメールに一言ご返信いただけるとうれしいです。\n\n――") && a.emailBody.includes("担当：山田"), a.emailBody);
ok("メール：前の長い説明は入れない", !/メリット|広告費|新しくスタート/.test(a.emailBody));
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

// どのお店にも言える言葉を見つける
ok("あいまいな言葉を見つける", vagueWordsIn("ケーキ屋さん並みに美味しいケーキと、種類豊富で満足感のある食事").join(",") === "美味しい,種類豊富,満足感,並み");
ok("魅力になっていない案を見分ける（利用者の画面で出た文）", isNotAReason("ハローデイ井尻店店内で営業するInstagramアカウントが見つかること"));
ok("アカウント・情報が「ある」だけの文も見分ける", isNotAReason("公式サイトがあること") && isNotAReason("口コミが少ない") && isNotAReason("営業時間が不明"));
ok("お店の魅力の文ははじかない", !isNotAReason("朝びき鶏を備長炭で焼く串と、カウンター8席だけの店内") && !isNotAReason("ハローデイ井尻店の中で毎朝焼くドイツパンと、石窯のバゲット") && !isNotAReason(""));
ok("AI の案は、魅力になっていなければ空にする", aiHighlight("ハローデイ井尻店店内で営業するInstagramアカウントが見つかること") === "" && aiHighlight("「炭火のつくね」がとても魅力的です。") === "炭火のつくね");
ok("AI の答えは、前後に文や ``` が付いていても読む", parseAiJson('```json\n{"highlight":"a"}\n```')?.highlight === "a" && parseAiJson('はい、こちらです。\n{"highlight":"b"}\n以上です')?.highlight === "b" && parseAiJson('{"highlight":"c"}')?.highlight === "c");
ok("読めない答えは null", parseAiJson("すみません") === null && parseAiJson('{"highlight":"途中で') === null && parseAiJson("[1,2]") === null);
ok("具体的な文には何も出さない", vagueWordsIn("朝びき鶏を備長炭で焼く串と、カウンター8席だけの店内").length === 0);

// claude.ai で調べて取り込む
const claudeAnswer = 'ウェブで調べました。\n```json\n{"highlight":"国産牛の小腸をつぎ足しのスープで炊く牛もつ鍋と、座敷のある店内","angle":"","pointsText":"","goodPoints":"創業からの製法を守っています。","contactName":" 店主の田中 ","strengths":["国産のもつ"," ",3],"challenges":[],"reasons":[{"text":"つぎ足しのスープ","source":"公式サイト"},{"text":"","source":"x"},{"text":"a"},{"text":"b"},{"text":"c"}]}\n```\n以上です。';
const cf = readInsightFields(claudeAnswer);
ok("Claude の答えから中身を読み取る（前後の文・``` つき）", !!cf && cf.slots.highlight.startsWith("国産牛の小腸") && cf.slots.contactName === "店主の田中" && cf.strengths.length === 2 && cf.strengths[1] === "3", cf);
ok("理由の根拠は中身のあるものを3件まで", !!cf && cf.reasons.length === 3 && cf.reasons[0].source === "公式サイト" && cf.reasons[1].source === "");
ok("中身があれば取り込める", !!cf && hasInsightContent(cf));
const emptyF = readInsightFields('{"highlight":"Instagramアカウントが見つかること","strengths":[],"reasons":[]}');
ok("理由にならない案だけの答えは、空として取り込まない", !!emptyF && emptyF.slots.highlight === "" && !hasInsightContent(emptyF));
ok("JSON の無い答えは null", readInsightFields("調べましたが分かりませんでした") === null);
const cp = buildClaudeResearchPrompt({ name: "牛もつ鍋 たま木", address: "福岡県大野城市上大利4丁目5-17", links: ["https://motsunabe-tamaki.com/", " ", "https://www.instagram.com/motsunabe.tamaki/"] });
ok("依頼文に店名・住所・リンクと返す形が入る", cp.includes("店名: 牛もつ鍋 たま木") && cp.includes("住所: 福岡県大野城市上大利4丁目5-17") && cp.includes("  - https://motsunabe-tamaki.com/") && cp.includes("  - https://www.instagram.com/motsunabe.tamaki/") && cp.includes('"highlight"') && cp.includes('"reasons"') && cp.includes("ウェブ検索"), cp);
ok("リンクが無いときは手がかりの行を出さない・住所が無ければ不明", (() => { const x = buildClaudeResearchPrompt({ name: "A店" }); return !x.includes("手がかりのリンク") && x.includes("住所: 不明"); })());
ok("依頼文の返す形は、そのまま読み取れる形", (() => { const m = cp.slice(cp.lastIndexOf("{\n  \"highlight\"")); return readInsightFields(m) !== null; })());

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

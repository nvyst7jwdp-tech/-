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
  vagueWordsIn,
  tidyPointsText,
  aiPointsText,
  pointsProseOf,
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
ok("名乗りはぐるポ編集部の営業担当名", a.dm.startsWith("はじめまして！突然のご連絡失礼いたします。\nグルメ専用SNS「ぐるポ」編集部の山田と申します！"), a.dm.slice(0, 60));
ok("A：DMはきっかけの1行のあとに、お店の魅力が入る（魅力が空なら理由1つだけの短い文）", a.dm.includes("貴店のアカウントを拝見し、ご連絡しました！\n炭火で焼くつくねと落ち着いたカウンターを拝見し、炭火 たなか様のこだわりがとても印象的でした。\nぜひ取材させていただきたく、ご連絡いたしました。"), a.dm);
ok("A：営業担当が直した理由を優先", build({ choice: "sns", highlight: "季節の土鍋ごはん" }).dm.includes("季節の土鍋ごはんを拝見し、"));

// DM は取材のお願いの形（手本の文の流れ）
ok("DM：取材したいことが入る（営業担当が直したものを優先）", build({ choice: "sns", angle: "炭の火入れ" }).dm.includes("炭の火入れを取材したく、ご連絡いたしました。") && buildSalesScripts({ slots: { ...slots, angle: "備長炭の火入れ。" }, intro: base, salesRepName: "山田", storeName: "店" }).dm.includes("備長炭の火入れを取材したく、ご連絡いたしました。"));
ok("DM：取材したいことが空なら「ぜひ取材させていただきたく」", a.dm.includes("ぜひ取材させていただきたく、ご連絡いたしました。") && !a.dm.includes("を取材したく"));
ok("DM：地域密着・無料取材・撮影", a.dm.includes("現在、地域に根ざした飲食店様の魅力を発掘し、より多くの方に届けることを目指す地域密着型のグルメサービスとして、無料取材・撮影活動を行っております。"), a.dm);
ok("DM：写真・動画の提供と個人のグルメSNS", a.dm.includes("また、撮影した写真・動画素材は店舗様にもご提供しており、個人のグルメSNSでのご紹介も可能です。"));
ok("DM：成長途中・一緒に作る・結び", a.dm.includes("「ぐるポ」はまだ成長途中のサービスですが、飲食店様と一緒に、より良いグルメサービスを作っていきたいと考えています！") && a.dm.endsWith("もしよろしければ、詳しい取材内容をお送りしてもよろしいでしょうか？"), a.dm);
ok("DM：エリアや担当者のアカウントには触れない（住所が無くても同じ文）", build({}, "").dm.includes("地域に根ざした飲食店様") && !a.dm.includes("ストーリーズ") && !a.dm.includes("私のアカウント"));
ok("DM：段落の順（名乗り→理由→取材の理由→無料→結び）", ["突然のご連絡失礼", "拝見し", "無料取材・撮影", "個人のグルメSNS", "成長途中", "お送りしてもよろしい"].map((k) => a.dm.indexOf(k)).every((v, i, arr) => v >= 0 && (i === 0 || v > arr[i - 1])));
const pts = [
  { source: "公式サイト", text: "備長炭で一本ずつ焼き上げる朝びき鶏の串" },
  { source: "Googleの口コミ", text: "焼き加減とタレの香ばしさ" },
  { source: "食べログ", text: "店主と話せるカウンター席の落ち着いた空間" },
];
const rich = buildSalesScripts({ slots: { ...slots, points: pts, angle: "備長炭の火入れ" }, intro: { ...base, choice: "review" }, salesRepName: "山田", storeName: "炭火 たなか", address: "福岡県福岡市城南区堤2丁目1-1" });
const paras = rich.dm.split("\n\n");
ok("DM：前の形のこだわりは、情報源ごとにまとめた文に組み直す（情報源の名前は1回ずつ）", paras[1].includes("公式サイトでは、備長炭で一本ずつ焼き上げる朝びき鶏の串を拝見しました。また、Googleの口コミでも、焼き加減とタレの香ばしさが紹介されていました。さらに、食べログでも、店主と話せるカウンター席の落ち着いた空間が紹介されていました。\nどれも炭火 たなか様ならではのこだわりが感じられ、とても印象的でした。"), paras[1]);
ok("DM：2段落目の形（きっかけ→こだわり→取材したいこと）", paras[1].startsWith("口コミでお店の評判を拝見し、ご連絡しました！\n") && paras[1].endsWith("\n備長炭の火入れを取材したく、ご連絡いたしました。"), paras[1]);
ok("DM：2段落目がDMでいちばん長い", paras[1].length === Math.max(...paras.map((x) => x.length)), paras.map((x) => x.length));
const same = buildSalesScripts({ slots: { ...slots, points: [{ source: "公式サイト", text: "A" }, { source: "公式サイト", text: "B" }, { source: "公式サイト", text: "C" }] }, intro: base, salesRepName: "山田", storeName: "店" }).dm;
ok("DM：同じ情報源は1回にまとめる", same.includes("公式サイトでは、A、B、そしてCを拝見しました。\nどれも店様ならではの") && (same.match(/公式サイト/g) ?? []).length === 1, same);
const proseText = "公式サイトでは、朝びき鶏を備長炭で焼いていることを拝見しました。また、口コミでもカウンター席が喜ばれていました。";
const withProse = buildSalesScripts({ slots: { ...slots, points: pts, pointsText: proseText }, intro: base, salesRepName: "山田", storeName: "店" }).dm;
ok("DM：AI のこだわりの文をそのまま入れる（前の形より優先）", withProse.includes(`${proseText}\nどれも店様ならではのこだわりが感じられ、とても印象的でした。`) && !withProse.includes("備長炭で一本ずつ"), withProse);
const edited = buildSalesScripts({ slots: { ...slots, pointsText: proseText }, intro: { ...base, points: "・季節の土鍋ごはんが看板です\n・ひとり席もあります。" }, salesRepName: "山田", storeName: "店" }).dm;
ok("DM：営業担当が直した文を優先（箇条書きの印と改行は外して1つの段落に）", edited.includes("季節の土鍋ごはんが看板です。ひとり席もあります。\nどれも") && !edited.includes("朝びき鶏"), edited);
const editedOld = buildSalesScripts({ slots, intro: { ...base, points: "公式サイト：季節の土鍋ごはん\n食べログ：ひとり席" }, salesRepName: "山田", storeName: "店" }).dm;
ok("DM：前の形で直した欄も文に組み直す", editedOld.includes("公式サイトでは、季節の土鍋ごはんを拝見しました。また、食べログでも、ひとり席が紹介されていました。"), editedOld);
ok("tidyPointsText：締めの「印象的でした」は外す", tidyPointsText("炭火の串を拝見しました。とても印象的でした。") === "炭火の串を拝見しました。");
ok("aiPointsText：新しい文が無ければ前の形から作る", aiPointsText({ points: [pts[0]] }) === "公式サイトでは、備長炭で一本ずつ焼き上げる朝びき鶏の串を拝見しました。" && aiPointsText(undefined) === "" && pointsProseOf("") === "");
ok("formatPoints／parsePoints／tidyPoints", formatPoints(pts) === "公式サイト：備長炭で一本ずつ焼き上げる朝びき鶏の串\nGoogleの口コミ：焼き加減とタレの香ばしさ\n食べログ：店主と話せるカウンター席の落ち着いた空間" && parsePoints(formatPoints(pts)).length === 3 && tidyPoints([{ source: "公式サイトでは", text: "炭火の串が魅力。" }, { source: "", text: "x" }, 5])[0].text === "炭火の串" && tidyPoints("x").length === 0 && tidyPoints(Array.from({ length: 9 }, (_, i) => ({ source: "s", text: `t${i}` }))).length === POINTS_MAX && POINTS_MIN === 3);
ok("DM：固定の文（3・4・5・6）は、魅力の文が変わっても同じ", paras.slice(2).join("\n\n") === a.dm.split("\n\n").slice(2).join("\n\n"));
ok("DM：店名は2段落目の「◯◯様のこだわり」の1か所だけ", (a.dm.match(/炭火 たなか/g) ?? []).length === 1 && a.dm.split("\n\n")[1].includes("炭火 たなか様のこだわり"), a.dm);
ok("tidyAngle", tidyAngle("「お茶と器の組み合わせ方」を取材したく。") === "お茶と器の組み合わせ方" && tidyAngle("火入れのこだわり") === "火入れのこだわり");
ok("A：メールは SNS／ホームページを選べる", a.emailBody.includes("貴店のSNSで炭火で焼くつくね") && build({ choice: "sns", snsKind: "website" }).emailBody.includes("貴店のホームページで"));
ok("A：テレアポにも理由", a.teleapo.includes("SNSで炭火 たなかさんの炭火で焼くつくねと落ち着いたカウンターを拝見して"), a.teleapo);

// B：口コミで聞いた
const b = build({ choice: "word", wordFrom: "地元の方" });
ok("B：聞いた相手が入る", b.dm.includes("地元の方からお店のことを教えていただき、ご連絡しました！\n炭火で焼くつくねと落ち着いたカウンターを拝見し、炭火 たなか様のこだわりがとても印象的でした。\nぜひ取材させていただきたく、ご連絡いたしました。") && b.emailBody.includes("地元の方から貴店の炭火で焼くつくね"), b.dm);
ok("B：フォロワーさんから聞いた（私のフォロワーさん）", build({ choice: "word", wordFrom: "フォロワーさん", angle: "炭の火入れ" }).dm.includes("私のフォロワーさんからお店のことを教えていただき、ご連絡しました！") && build({ choice: "word", wordFrom: "フォロワーさん" }).dm.includes("私のフォロワーさんから"));

// C：ネットの評判
const c = build({ choice: "review" });
ok("C：口コミで評判を拝見", c.dm.includes("口コミでお店の評判を拝見し、ご連絡しました！\n炭火で焼くつくねと落ち着いたカウンターを拝見し、") && c.emailBody.includes("高く評価されているのを拝見し"));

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

// どのお店にも言える言葉を見つける
ok("あいまいな言葉を見つける", vagueWordsIn("ケーキ屋さん並みに美味しいケーキと、種類豊富で満足感のある食事").join(",") === "美味しい,種類豊富,満足感,並み");
ok("具体的な文には何も出さない", vagueWordsIn("朝びき鶏を備長炭で焼く串と、カウンター8席だけの店内").length === 0);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

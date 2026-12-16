import { asciiTokens, instagramHandlesFromGrounding, parseAnswer, pickStoreHandle, tiktokHandlesFromGrounding } from "../api/_lib/groundedInstagram.js";
import { judgeInstagramPage, judgeTiktokPage } from "../api/_lib/profileCheck.js";
import { buildContactLinks } from "../src/lib/storeContactLinks.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

ok("店名の英数字", JSON.stringify(asciiTokens("VISAVIS ヴィザヴィ 春日店")) === '["visavis"]');
ok("店名の英数字が入ったアカウントを選ぶ", pickStoreHandle(["fukuoka_sweets", "visavis_kasuga"], "VISAVIS ヴィザヴィ 春日店") === "visavis_kasuga");
ok("1つだけならそれを選ぶ", pickStoreHandle(["sumibi_tanaka", "sumibi_tanaka"], "炭火 たなか") === "sumibi_tanaka");
ok("複数あってどれか分からなければ選ばない", pickStoreHandle(["gourmet_fukuoka", "sumibi_tanaka"], "炭火 たなか") === "");
ok("無ければ空", pickStoreHandle([], "店") === "");

const data = {
  candidates: [{
    groundingMetadata: {
      groundingChunks: [
        { web: { uri: "https://www.instagram.com/visavis_kasuga/", title: "instagram.com" } },
        { web: { uri: "https://tabelog.com/fukuoka/A4004/", title: "tabelog.com" } },
        { web: { uri: "https://www.instagram.com/p/Cxyz/", title: "VISAVIS (@visavis_cake) • Instagram" } },
        { web: { uri: "https://www.instagram.com/explore/tags/cake/", title: "instagram.com" } },
      ],
    },
  }],
};
const handles = await instagramHandlesFromGrounding(data);
ok("検索結果に出た Instagram だけ拾う（URL・題名から）", JSON.stringify(handles) === '["visavis_kasuga","visavis_cake"]', handles);
ok("検索結果が無ければ空", (await instagramHandlesFromGrounding({})).length === 0);

const links = buildContactLinks({ name: "店", snsLinks: [{ label: "Instagram", url: "https://www.instagram.com/visavis_kasuga/", via: "search" }] });
const ig = links.find((l) => l.kind === "instagram");
ok("検索で見つけたものはそう出す", ig?.note === "検索で見つけたアカウント" && ig?.href === "https://www.instagram.com/visavis_kasuga/");
const siteIg = buildContactLinks({ name: "店", snsLinks: [{ label: "Instagram", url: "https://www.instagram.com/visavis_kasuga/", via: "site" }] }).find((l) => l.kind === "instagram");
ok("公式サイトのものは候補と出さない", siteIg !== undefined && !siteIg.note);

ok("何度も出てくるアカウントが1つだけなら選ぶ", pickStoreHandle(["tenpai_no_sato", "gourmet_fk", "tenpai_no_sato"], "天拝の郷 空と月") === "tenpai_no_sato");
ok("同じ回数なら選ばない", pickStoreHandle(["a_shop", "b_shop", "a_shop", "b_shop"], "店") === "");

const tt = await tiktokHandlesFromGrounding({ candidates: [{ groundingMetadata: { groundingChunks: [
  { web: { uri: "https://www.tiktok.com/@sora_to_tsuki", title: "tiktok.com" } },
  { web: { uri: "https://example.com/x", title: "空と月 (@soratsuki_cafe) | TikTok" } },
] } }] });
ok("検索結果に出た TikTok を拾う（URL・題名から）", JSON.stringify(tt) === '["sora_to_tsuki","soratsuki_cafe"]', tt);

const ans = parseAnswer("Instagram: https://www.instagram.com/tenpai_no_sato/\nTikTok: なし");
ok("AI の答えの2行を読む", ans.instagram === "tenpai_no_sato" && ans.tiktok === "", ans);
ok("TikTok の行も読む", parseAnswer("Instagram: なし\nTikTok: https://www.tiktok.com/@sora.tsuki").tiktok === "sora.tsuki");

ok("Instagram：og:title にアカウント名があれば「ある」", judgeInstagramPage(200, '<meta property="og:title" content="空と月 (&#064;sora_tsuki) &#x2022; Instagram photos and videos" />', "sora_tsuki") === "yes");
ok("Instagram：ログインを求められたら「分からない」", judgeInstagramPage(302, "", "x") === "unknown");
ok("Instagram：中身のない画面なら「ない」", judgeInstagramPage(200, "<title>Instagram</title>", "x") === "no");
ok("TikTok：uniqueId が同じなら「ある」", judgeTiktokPage(200, '"uniqueId":"sora_tsuki"', "Sora_Tsuki") === "yes");
ok("TikTok：見つからない印なら「ない」", judgeTiktokPage(200, '"statusCode":10221', "x") === "no");

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

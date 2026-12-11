import { asciiTokens, instagramHandlesFromGrounding, pickStoreHandle } from "../api/_lib/groundedInstagram.js";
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
ok("検索で見つけたものは候補と出す", ig?.note === "検索で見つけた候補" && ig?.href === "https://www.instagram.com/visavis_kasuga/");
const siteIg = buildContactLinks({ name: "店", snsLinks: [{ label: "Instagram", url: "https://www.instagram.com/visavis_kasuga/", via: "site" }] }).find((l) => l.kind === "instagram");
ok("公式サイトのものは候補と出さない", siteIg !== undefined && !siteIg.note);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

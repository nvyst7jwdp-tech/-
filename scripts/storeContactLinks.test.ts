import { buildContactLinks, instagramHandle, isValidEmail } from "../src/lib/storeContactLinks.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, JSON.stringify(info ?? "")); }
}

const full = buildContactLinks({
  name: "炭火 たなか",
  phone: "092-123-4567",
  email: "info@tanaka.jp",
  websiteUrl: "https://tanaka.jp/",
  snsLinks: [
    { label: "Instagram", url: "https://www.instagram.com/sumibi_tanaka/" },
    { label: "TikTok", url: "https://www.tiktok.com/@sumibi_tanaka" },
    { label: "X", url: "https://x.com/tanaka" },
  ],
  gourmetLinks: [
    { label: "食べログ", url: "https://tabelog.com/fukuoka/A4001/1/" },
    { label: "ホットペッパー", url: "https://www.hotpepper.jp/strJ001/" },
  ],
});
const kinds = full.map((l) => l.kind).join(",");
ok("並び順", kinds === "phone,email,instagram,tiktok,website,sns,gourmet,gourmet", kinds);
ok("電話は tel:", full[0].href === "tel:0921234567" && full[0].detail === "092-123-4567");
ok("メールは mailto:", full[1].href === "mailto:info@tanaka.jp");
ok("Instagram はアカウントへ直接", full[2].href === "https://www.instagram.com/sumibi_tanaka/" && full[2].detail === "@sumibi_tanaka" && !full[2].isSearch);
ok("TikTok", full[3].label === "TikTok" && full[3].detail === "@sumibi_tanaka");
ok("グルメサイトの名前", full.filter((l) => l.kind === "gourmet").map((l) => l.label).join(",") === "食べログ,ホットペッパー");

const none = buildContactLinks({ name: "炭火 たなか" });
ok("アカウントが無ければ Instagram の中で探す", none.length === 1 && none[0].isSearch === true && none[0].href.startsWith("https://www.instagram.com/explore/search/keyword/?q="), none);

const post = buildContactLinks({ name: "店", snsLinks: [{ label: "Instagram", url: "https://www.instagram.com/p/ABC123/" }] });
ok("投稿の URL はアカウント扱いしない", post[0].isSearch === true);
ok("instagramHandle", instagramHandle("https://instagram.com/abc_123?igsh=x") === "abc_123" && instagramHandle("https://www.instagram.com/explore/") === "");

const siteIsTabelog = buildContactLinks({ name: "店", websiteUrl: "https://tabelog.com/x/" });
ok("公式サイト欄が食べログなら食べログとして出す", siteIsTabelog.some((l) => l.kind === "gourmet" && l.label === "食べログ") && !siteIsTabelog.some((l) => l.kind === "website"));
ok("メールの形を確かめる", isValidEmail("a@b.jp") && !isValidEmail("info@example.com") && !isValidEmail("なし"));
ok("短すぎる電話番号は出さない", !buildContactLinks({ name: "店", phone: "123" }).some((l) => l.kind === "phone"));

console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

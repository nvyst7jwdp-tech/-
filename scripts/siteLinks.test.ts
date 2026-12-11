import { findEmail, findInstagramHandle, findSiteImages, findTiktokHandle, isFetchableUrl } from "../api/_lib/siteLinks.js";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const html = `
<a href="https://www.instagram.com/visavis_kasuga/">Instagram</a>
<a href="https://instagram.com/visavis_kasuga?igsh=abc">IG</a>
<a href="https://www.instagram.com/p/Cxyz123/">投稿</a>
<a href="https://www.instagram.com/explore/tags/cake/">tag</a>
<a href="https://www.tiktok.com/@visavis.cake">TikTok</a>
<img src="/img/logo@2x.png">
<a href="mailto:info@visavis-cake.jp?subject=問い合わせ">メール</a>
<script>var s="x@sentry.io"</script>`;

ok("Instagram のアカウント名を拾う（投稿やタグは除く）", findInstagramHandle(html) === "visavis_kasuga", findInstagramHandle(html));
ok("投稿の URL だけならアカウントなし", findInstagramHandle(`<a href="https://www.instagram.com/p/abc/">`) === "");
ok("TikTok のアカウント名", findTiktokHandle(html) === "visavis.cake");
ok("mailto を優先してメール", findEmail(html) === "info@visavis-cake.jp", findEmail(html));
ok("画像名や埋め込みの宛先は拾わない", findEmail(`<img src="a@2x.png"><script>"b@sentry.io"</script>`) === "");
ok("本文のメール", findEmail("<p>お問い合わせ：shop@example-cafe.jp</p>") === "shop@example-cafe.jp");
ok("https の公開サイトは取りに行く", isFetchableUrl("https://visavis-cake.jp/"));
ok("社内向け・IP直書き・http以外は取りに行かない", !isFetchableUrl("http://localhost:3000") && !isFetchableUrl("http://169.254.169.254/") && !isFetchableUrl("file:///etc/passwd") && !isFetchableUrl("http://[::1]/"));

const page = `
<meta property="og:image" content="https://shop.jp/img/top.jpg">
<img src="/img/logo@2x.png" alt="ロゴ">
<img src="/img/course.jpg?v=2" alt="季節の会席" width="800" height="600">
<img data-src="photos/room.webp" src="data:image/gif;base64,AAA" alt="個室">
<img src="/img/thumb.jpg" width="40" height="40">
<img src="/img/icon_tel.png">
<img src="https://shop.jp/img/top.jpg">
<img src="/img/deco.svg">`;
const imgs = findSiteImages(page, "https://shop.jp/menu/");
ok("og:image を先に拾う", imgs[0]?.url === "https://shop.jp/img/top.jpg", imgs);
ok("相対の場所を広げて、alt も添える", imgs.some((i) => i.url === "https://shop.jp/img/course.jpg?v=2" && i.alt === "季節の会席"), imgs);
ok("遅れて読み込む画像（data-src）も拾う", imgs.some((i) => i.url === "https://shop.jp/menu/photos/room.webp"), imgs);
ok("ロゴ・アイコン・小さい画像・svg・同じ画像は拾わない", imgs.length === 3, imgs);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

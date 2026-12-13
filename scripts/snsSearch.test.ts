import {
  areaWords,
  collectFromResults,
  igHandleOfUrl,
  igHandlesInHtml,
  normalizeJa,
  parseSnsLinksWithContext,
  unwrapSearchLink,
  parseYahooResults,
  rankCandidates,
  siteSubpageUrls,
  snsQueries,
  splitStoreName,
  ttHandleOfUrl,
  ttHandlesInHtml,
} from "../api/_lib/snsSearch.js";
import { buildContactLinks } from "../src/lib/storeContactLinks.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

// 店名・地域
ok("支店名を分ける", JSON.stringify(splitStoreName("パティスリー ジャック 大濠店")) === '{"core":"パティスリー ジャック","branch":"大濠"}');
ok("かっこの支店名", JSON.stringify(splitStoreName("麺屋たろう（本店）")) === '{"core":"麺屋たろう","branch":"本"}');
ok("支店が無い店名はそのまま", splitStoreName("元祖長浜屋").core === "元祖長浜屋" && splitStoreName("元祖長浜屋").branch === "");
ok("住所から地域", JSON.stringify(areaWords("日本、〒810-0072 福岡県福岡市中央区長浜2丁目5-25")) === '["福岡市","中央区"]', areaWords("日本、〒810-0072 福岡県福岡市中央区長浜2丁目5-25"));
ok("くらべる形", normalizeJa("Ｃａｆｅ　ＡＢＣ・天神") === "cafeabc天神");

// 検索の言葉
const store = { name: "パティスリー ジャック 大濠店", address: "福岡県福岡市中央区荒戸3丁目2-1", phone: "092-762-7700" };
const qs = snsQueries(store);
ok("検索の言葉は何通りも（電話番号・site: も）", qs.length >= 6 && qs.some((q) => q.includes('"092-762-7700"')) && qs.some((q) => q.startsWith("site:instagram.com")) && qs.some((q) => q.includes("福岡市")), qs);

// URL からアカウント
ok("アカウントのページ", igHandleOfUrl("https://www.instagram.com/Jacques.Fukuoka/?hl=ja") === "jacques.fukuoka" && igHandleOfUrl("https://www.instagram.com/abc/reels/") === "abc");
ok("人の投稿やほかのページは使わない", igHandleOfUrl("https://www.instagram.com/p/xyz/") === "" && igHandleOfUrl("https://www.instagram.com/someone/p/xyz/") === "" && igHandleOfUrl("https://www.instagram.com/explore/tags/a/") === "");
ok("TikTok はアカウントのページだけ", ttHandleOfUrl("https://www.tiktok.com/@shop_a") === "shop_a" && ttHandleOfUrl("https://www.tiktok.com/@user/video/123") === "");

// Yahoo! の結果
const yahoo = `<div class="sw-Card Algo"><section><a href="https://www.instagram.com/jacques.fukuoka/" class="sw-Card__titleInner">パティスリー ジャック (@<b>jacques.fukuoka</b>) • Instagram</a><p>福岡市中央区 大濠のケーキ屋</p></section></div>
<div class="sw-Card Algo"><section><a href="https://www.instagram.com/sweets_lover/" class="sw-Card__titleInner">スイーツ好き (@sweets_lover)</a><p>ジャックのケーキを食べました</p></section></div>
<div class="sw-Card Algo"><section><a href="https://tabelog.com/fukuoka/A/" class="sw-Card__titleInner">パティスリー ジャック - 食べログ</a></section></div>`;
const results = parseYahooResults(yahoo);
ok("結果を1件ずつ取り出す", results.length === 3 && results[0].url === "https://www.instagram.com/jacques.fukuoka/" && results[0].text.includes("(@jacques.fukuoka)"), results);
const { ig } = collectFromResults(results);
const ranked = rankCandidates(ig, store);
ok("店名・支店名・地域が出ているアカウントを選ぶ", ranked.best === "jacques.fukuoka", ranked);
ok("店名が出ていない人のアカウントは選ばない", !ranked.candidates.includes("sweets_lover") || ranked.ranked.find((r) => r.handle === "sweets_lover")!.score < 5, ranked);
ok("近い点数が2つなら、選ばずに候補にする", rankCandidates([{ handle: "aaa", texts: ["パティスリー ジャック"], hits: 1 }, { handle: "bbb", texts: ["パティスリー ジャック"], hits: 1 }], store).best === "");
ok("グルメサイトのアカウントは選ばない", rankCandidates([{ handle: "tabelog_official", texts: ["パティスリー ジャック 大濠"], hits: 3 }], store).best === "");
ok("電話番号が出ていれば強い手がかり", rankCandidates([{ handle: "x_y", texts: ["お店の電話 092-762-7700"], hits: 1 }], store).best === "x_y");

// Google・Bing・DuckDuckGo の結果
const ig1 = "https://www.instagram.com/jacques.fukuoka/";
ok("Google の転送リンクをほどく", unwrapSearchLink(`/url?q=${encodeURIComponent(ig1)}&amp;sa=U`) === ig1);
ok("DuckDuckGo の転送リンクをほどく", unwrapSearchLink(`//duckduckgo.com/l/?uddg=${encodeURIComponent(ig1)}&rut=x`) === ig1);
const b64 = Buffer.from(ig1).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
ok("Bing の転送リンクをほどく", unwrapSearchLink(`https://www.bing.com/ck/a?!&&p=x&u=a1${b64}&ntb=1`) === ig1);
ok("ふつうのリンクはそのまま", unwrapSearchLink("https://www.instagram.com/abc/") === "https://www.instagram.com/abc/");
const googleHtml = `<div><a href="/url?q=${encodeURIComponent(ig1)}&amp;sa=U"><h3>パティスリー ジャック (@jacques.fukuoka) • Instagram</h3></a><div>福岡市中央区大濠のケーキ屋さん</div></div><a href="/url?q=https://tabelog.com/x/">食べログ</a><a href="https://www.tiktok.com/@jacques_tt">TikTok</a>`;
const gr = parseSnsLinksWithContext(googleHtml);
ok("どの検索サイトでも、SNS のリンクとまわりの文を拾う", gr.length === 2 && gr[0].url === ig1 && gr[0].text.includes("パティスリー ジャック") && gr[0].text.includes("福岡市") && gr[1].url.includes("tiktok"), gr);
ok("拾った結果で選べる", rankCandidates(collectFromResults(gr).ig, store).best === "jacques.fukuoka");

// ページの中のアカウント
const gourmetHtml = `<a href="https://www.instagram.com/tabelog_official/">食べログ公式</a><a href="https://www.instagram.com/jacques.fukuoka/">お店のInstagram</a><a href="https://www.tiktok.com/@jacques_tt">TikTok</a>`;
ok("グルメサイトのページから、お店のアカウントだけ", igHandlesInHtml(gourmetHtml)[0] === "jacques.fukuoka" && !igHandlesInHtml(gourmetHtml).includes("tabelog_official"));
ok("文字だけで書かれたアカウントも拾う", igHandlesInHtml("<p>Instagram：@shop.abc</p>")[0] === "shop.abc" && igHandlesInHtml("<p>インスタはこちら @cafe_x</p>")[0] === "cafe_x");
ok("TikTok も拾う", ttHandlesInHtml(gourmetHtml)[0] === "jacques_tt");

// 公式サイトの別のページ
const sub = siteSubpageUrls(`<a href="/about/">お店について</a><a href="/menu/">メニュー</a><a href="https://other.com/access">x</a><a href="access.html">アクセス</a><a href="/img/a.jpg">店舗</a>`, "https://shop.example.jp/");
ok("SNS が載っていそうなページだけ（同じサイトの中）", JSON.stringify(sub) === '["https://shop.example.jp/about/","https://shop.example.jp/access.html"]', sub);

// 画面のリンク：確かなもの → 候補
const links = buildContactLinks({
  name: "店",
  snsLinks: [
    { label: "Instagram候補", url: "https://www.instagram.com/cand_a/", via: "candidate" },
    { label: "Instagram候補", url: "https://www.instagram.com/cand_b/", via: "candidate" },
  ],
});
const igLinks = links.filter((l) => l.kind === "instagram");
ok("確かなものが無ければ、候補を1番目に（確かめての注意つき）", igLinks.length === 2 && igLinks[0].label === "Instagram" && igLinks[0].detail === "@cand_a" && igLinks[0].note === "候補・開いて確かめてください" && igLinks[1].label === "Instagram候補", igLinks);
ok("何も無いときだけ Instagram で探す", buildContactLinks({ name: "店" }).find((l) => l.kind === "instagram")?.isSearch === true);
const sure = buildContactLinks({ name: "店", snsLinks: [{ label: "Instagram候補", url: "https://www.instagram.com/cand_a/", via: "candidate" }, { label: "Instagram", url: "https://www.instagram.com/real_shop/", via: "site" }] }).filter((l) => l.kind === "instagram");
ok("確かなものがあれば1番目、候補はその後", sure[0].detail === "@real_shop" && !sure[0].note && sure[1].detail === "@cand_a", sure);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

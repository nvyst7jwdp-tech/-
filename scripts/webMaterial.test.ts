import { buildMaterialText, cleanSnippet, mentionsStore, pickFromResults } from "../api/_lib/webMaterial.js";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const store = { name: "牛もつ鍋 たま木", address: "福岡県福岡市南区井尻1丁目2-3" };
ok("店名そのまま", mentionsStore("牛もつ鍋たま木 (井尻/もつ鍋) - 食べログ", store.name));
ok("空白で分けた言葉が全部あれば合う", mentionsStore("たま木｜福岡の牛もつ鍋のお店", store.name));
ok("片方だけでは合わない", !mentionsStore("福岡の牛もつ鍋ランキング10選", store.name));
ok("支店名は除いて見る", mentionsStore("BakerWeizen｜パンのお店", "BakerWeizen 井尻店"));

const results = [
  { url: "https://tabelog.com/fukuoka/A4001/A400104/40012345/", text: "牛もつ鍋 たま木 (井尻/もつ鍋) - 食べログ 福岡市南区 国産牛の小腸だけを使ったしょうゆ味のもつ鍋" },
  { url: "https://tabelog.com/fukuoka/A4001/A400104/40099999/", text: "牛もつ鍋 たま木 別のページ 福岡市南区 もつ鍋の締めはちゃんぽん麺" },
  { url: "https://tabelog.com/fukuoka/A4001/rank/", text: "福岡の牛もつ鍋ランキング" },
  { url: "https://www.hotpepper.jp/strJ001234567/", text: "牛もつ鍋 たま木 ホットペッパーグルメ カウンター8席と座敷" },
  { url: "https://www.instagram.com/motsunabe.tamaki/", text: "牛もつ鍋 たま木 (@motsunabe.tamaki) Instagram 写真と動画" },
  { url: "https://tamaki-motsu.example.jp/", text: "牛もつ鍋 たま木 公式サイト 福岡市南区井尻 創業からつぎ足しのスープ" },
  { url: "https://other-shop.example.com/", text: "もつ鍋 よその店 福岡市南区 公式" },
];
const p = pickFromResults(results, store);
ok("グルメサイトはお店のページだけ・サイトごとに1つ", p.gourmetLinks.length === 2 && p.gourmetLinks[0].label === "食べログ" && p.gourmetLinks[0].url.endsWith("40012345/") && p.gourmetLinks[1].label === "ホットペッパー", p.gourmetLinks);
ok("公式サイトは SNS・グルメサイト・別のお店を選ばない", p.websiteUrl === "https://tamaki-motsu.example.jp/", p.websiteUrl);
ok("説明の文は店名が出ているものだけ", p.snippets.length === 5 && p.snippets.every((s) => !s.text.includes("よその店") && !s.text.includes("ランキング")), p.snippets);
ok("店名が1件も出ていなければ何も選ばない", (() => { const e = pickFromResults(results, { name: "まったく別の店", address: "" }); return !e.websiteUrl && e.gourmetLinks.length === 0 && e.snippets.length === 0; })());
ok("地域の言葉が出ている公式サイトを先に", pickFromResults([
  { url: "https://a.example.jp/", text: "牛もつ鍋 たま木 東京都港区のお店の紹介です。" },
  { url: "https://b.example.jp/", text: "牛もつ鍋 たま木 福岡市南区のお店の紹介です。" },
], store).websiteUrl === "https://b.example.jp/");
ok("結果が配列でなくても落ちない", pickFromResults(null as unknown as [], store).gourmetLinks.length === 0);

ok("太字の印と、検索サイトが足した文を取りのぞく", cleanSnippet("<b>牛もつ鍋</b>専門店<b>たま木</b>の画像 牛もつ鍋 専門店 たま木 定休日：水曜日 他の人はこちらも質問 博多で安いもつ鍋は？ AIによる回答 1,500円前後") === "牛もつ鍋 専門店 たま木 定休日：水曜日");
ok("検索の言葉だけが合った別のお店は使わない", pickFromResults([
  { url: "https://www.instagram.com/p/abc/", text: "明日のご案内です よそのパン屋 福岡市南区井尻1-40-3 11:00-16:00 「 BakerWeizen 井尻店 福岡市 南区 」 について AI回答を見る" },
], { name: "BakerWeizen 井尻店", address: "福岡県福岡市南区" }).snippets.length === 0);

const text = buildMaterialText([{ source: "食べログ", text: "国産牛の小腸" }, { source: "Retty", text: "" }], [{ source: "example.jp", text: "つぎ足しのスープ" }]);
ok("出どころの名前つきでまとめる・空のページは入れない", text === "[食べログのお店のページ] 国産牛の小腸\n[検索に出た説明・example.jp] つぎ足しのスープ", text);
ok("長さの上限", buildMaterialText([{ source: "食べログ", text: "あ".repeat(5000) }], [], 100).length === 100);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

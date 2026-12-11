import { register } from "node:module";
register("./tsResolveHook.mjs", import.meta.url);
const { genreFromPlaceType } = await import("../src/lib/placeTypeGenre.ts");
let passed = 0, failed = 0;
function check(label: string, got: string, want: string) {
  if (got === want) { passed += 1; console.log("ok ", label, "→", got); } else { failed += 1; console.error("NG ", label, "→", got, "期待", want); }
}
check("ラーメン店", genreFromPlaceType({ primaryType: "ramen_restaurant", name: "たま木" }), "ラーメン");
check("焼肉店", genreFromPlaceType({ primaryType: "yakiniku_restaurant", name: "ゆず" }), "焼肉");
check("居酒屋", genreFromPlaceType({ primaryType: "japanese_izakaya_restaurant", name: "まる" }), "居酒屋");
check("表に無い種類は日本語の種類名から", genreFromPlaceType({ primaryType: "shabu_shabu_restaurant", primaryTypeDisplayName: "しゃぶしゃぶ店", name: "たま木" }), "鍋");
check("焼き鳥店", genreFromPlaceType({ primaryType: "restaurant", primaryTypeDisplayName: "焼き鳥店", name: "とり" }), "居酒屋");
check("種類が restaurant だけなら店名から", genreFromPlaceType({ primaryType: "restaurant", primaryTypeDisplayName: "レストラン", name: "もつ鍋 たま木" }), "鍋");
check("ほかの種類から", genreFromPlaceType({ primaryType: "restaurant", types: ["restaurant", "sushi_restaurant"], name: "まる" }), "寿司");
check("手がかりが無ければその他", genreFromPlaceType({ primaryType: "restaurant", name: "たま木" }), "その他");
console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

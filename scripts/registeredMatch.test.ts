import { matchRegisteredStores } from "../src/lib/registeredMatch.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const stores = [
  { id: "s1", placeId: "P1", name: "炭火 たなか", address: "福岡県春日市1-1", lat: 33.5, lng: 130.4 },
  { id: "s2", name: "VISAVIS ヴィザヴィ 春日店", address: "福岡県春日市塚原台1丁目1-6", lat: 33.52, lng: 130.47 },
  { id: "s3", name: "カフェ あおば", address: "福岡県福岡市中央区天神2-3-4", lat: null, lng: null },
];
const m = matchRegisteredStores([
  { placeId: "P1", name: "別の名前", lat: 1, lng: 1 },
  { placeId: "P2", name: "VISAVIS  ヴィザヴィ　春日店", lat: 33.5201, lng: 130.4701 },
  { placeId: "P3", name: "VISAVIS ヴィザヴィ 春日店", lat: 33.6, lng: 130.47 },
  { placeId: "P4", name: "カフェ・あおば", address: "日本、〒810-0001 福岡県福岡市中央区天神2-3-4" },
  { placeId: "P5", name: "まったく別の店", lat: 33.5, lng: 130.4 },
], stores);

ok("placeId が同じなら登録済み", m.get("P1")?.id === "s1");
ok("店名が同じで200m以内なら登録済み（空白の違いは無視）", m.get("P2")?.id === "s2");
ok("店名が同じでも遠ければ別のお店（チェーンの別店舗）", !m.has("P3"));
ok("場所が無ければ住所で見分ける", m.get("P4")?.id === "s3");
ok("店名が違えば登録済みにしない", !m.has("P5"));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

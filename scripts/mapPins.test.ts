import { spreadOverlapping, spotOf, spreadRadiusMeters } from "../src/lib/pinSpread.ts";
import { applyGeoCache, geoSig, GEO_MISS_RETRY_MS, GEO_MISS_VERSION, isDefinitiveMiss, loadGeoCache, readStoreCoords, sameStoreName, saveGeoCache, STORE_GEO_KEY } from "../src/lib/storeGeo.ts";

let ng = 0;
let ok = 0;
function check(label: string, cond: boolean, info?: unknown) {
  if (cond) ok += 1;
  else {
    ng += 1;
    console.error("NG", label, info ?? "");
  }
}
const meters = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const dy = (a.lat - b.lat) * 111_320;
  const dx = (a.lng - b.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(dx, dy);
};

// 重なったピンをずらす
const one = spreadOverlapping([{ key: "a", lat: 33.5, lng: 130.4 }]);
check("1つだけなら動かさない", one.get("a")!.lat === 33.5 && one.get("a")!.lng === 130.4);
const same = spreadOverlapping([
  { key: "a", lat: 33.59001, lng: 130.40001 },
  { key: "b", lat: 33.59001, lng: 130.40001 },
  { key: "c", lat: 33.59002, lng: 130.40002 },
  { key: "far", lat: 33.6, lng: 130.5 },
]);
const pa = same.get("a")!, pb = same.get("b")!, pc = same.get("c")!;
check("同じ場所のピンは全部ちがう位置になる", new Set([pa, pb, pc].map((p) => `${p.lat},${p.lng}`)).size === 3);
check("ずらしたピンどうしは8m以上はなれる", meters(pa, pb) > 8 && meters(pb, pc) > 8 && meters(pa, pc) > 8, [meters(pa, pb), meters(pb, pc)]);
check("もとの場所から50m以内", [pa, pb, pc].every((p) => meters(p, { lat: 33.59001, lng: 130.40001 }) < 50));
check("はなれたピンは動かさない", same.get("far")!.lat === 33.6 && same.get("far")!.lng === 130.5);
check("毎回同じ位置", JSON.stringify([...spreadOverlapping([{ key: "a", lat: 1, lng: 1 }, { key: "b", lat: 1, lng: 1 }])]) === JSON.stringify([...spreadOverlapping([{ key: "a", lat: 1, lng: 1 }, { key: "b", lat: 1, lng: 1 }])]));
check("約11m以内を同じ場所とみなす", spotOf(33.59001, 130.40001) === spotOf(33.59004, 130.40004) && spotOf(33.59, 130.4) !== spotOf(33.5902, 130.4));
check("半径は重なりが多いほど広く、40mまで", spreadRadiusMeters(2) === 12 && spreadRadiusMeters(5) > 12 && spreadRadiusMeters(100) === 40);
const many = spreadOverlapping(Array.from({ length: 12 }, (_, i) => ({ key: `k${i}`, lat: 35, lng: 139 })));
check("12件重なっても全部ちがう位置", new Set([...many.values()].map((p) => `${p.lat.toFixed(7)},${p.lng.toFixed(7)}`)).size === 12);

// 位置のない顧客
const now = 1_000_000_000_000;
const stores = [
  { id: "has", lat: 33.5, lng: 130.4, address: "福岡市", placeId: "" },
  { id: "cached", lat: null, lng: null, address: "福岡市中央区天神1-1", placeId: "" },
  { id: "changed", lat: null, lng: null, address: "福岡市博多区2-2", placeId: "" },
  { id: "new", lat: null, lng: null, address: "春日市", placeId: "P1" },
  { id: "miss", lat: null, lng: null, address: "どこか", placeId: "" },
  { id: "missOld", lat: null, lng: null, address: "むかし", placeId: "" },
  { id: "nothing", lat: null, lng: null, address: " ", placeId: "" },
];
const cache = {
  cached: { sig: geoSig(stores[1]), lat: 33.59, lng: 130.4, at: now },
  changed: { sig: "|前の住所", lat: 1, lng: 1, at: now },
  miss: { sig: geoSig(stores[4]), lat: 0, lng: 0, miss: true, v: GEO_MISS_VERSION, at: now - 1000 },
  missOld: { sig: geoSig(stores[5]), lat: 0, lng: 0, miss: true, v: GEO_MISS_VERSION, at: now - GEO_MISS_RETRY_MS - 1 },
};
const r = applyGeoCache(stores, cache, now);
const byId = new Map(r.stores.map((s) => [s.id, s]));
check("位置のある顧客はそのまま", byId.get("has")!.lat === 33.5 && !("geoFromDevice" in byId.get("has")!));
check("覚えた位置で埋める", byId.get("cached")!.lat === 33.59 && byId.get("cached")!.geoFromDevice === true);
check("住所が変わったら覚えた位置は使わず調べ直す", byId.get("changed")!.lat === null && r.todo.some((s) => s.id === "changed"));
check("まだ調べていないものは調べる", r.todo.some((s) => s.id === "new"));
check("見つからなかったものは7日は調べ直さない", !r.todo.some((s) => s.id === "miss") && r.todo.some((s) => s.id === "missOld"));
check("住所もお店のIDもないものは調べない", !r.todo.some((s) => s.id === "nothing"));
check("元の配列は書きかえない", stores[1].lat === null);

// 前の版の「見つからなかった」（地図のキーが使えなかっただけのものも混ざる）は使わず調べ直す
const r2 = applyGeoCache([{ id: "m", lat: null, lng: null, address: "春日市", placeId: "" }], { m: { sig: "|春日市", lat: 0, lng: 0, miss: true, at: now } }, now);
check("前の版の見つからなかった記録は調べ直す", r2.todo.length === 1);
// 住所もお店のIDもないが店名はあるお店は、店名で調べる
const r3 = applyGeoCache([{ id: "n", lat: null, lng: null, address: "", placeId: "", name: "炭火焼鳥 たなか" }], {}, now);
check("店名だけでも調べる", r3.todo.length === 1 && geoSig({ name: "炭火焼鳥 たなか" }) === "||炭火焼鳥たなか");
check("覚えた位置が日本の外なら使わない", applyGeoCache([{ id: "x", lat: null, lng: null, address: "a" }], { x: { sig: "|a", lat: 0, lng: 0, at: now } }, now).todo.length === 1);

// 記録の緯度経度の読み方
check("数はそのまま", JSON.stringify(readStoreCoords(33.59, 130.4)) === '{"lat":33.59,"lng":130.4}');
check("文字の数も読む", readStoreCoords("33.59", " 130.4 ").lat === 33.59);
check("緯度と経度が逆なら直して読む", readStoreCoords(130.4, 33.59).lat === 33.59);
check("0,0 は位置なし", readStoreCoords(0, 0).lat === null);
check("空や文字は位置なし", readStoreCoords("", null).lat === null && readStoreCoords("abc", 1).lat === null);

// 店名だけで探したときの見分け
check("同じ店名", sameStoreName("炭火焼鳥 たなか", "炭火焼鳥たなか 春日店"));
check("全角半角のちがいはならす", sameStoreName("ＣＡＦＥ ＡＢＣ", "cafe abc"));
check("支店名を外して比べる", sameStoreName("麺屋たろう 博多店", "麺屋たろう"));
check("ちがう店は使わない", !sameStoreName("麺屋たろう", "焼肉じろう"));
check("短すぎる名前は使わない", !sameStoreName("A", "A"));
check("見つからないの答え", isDefinitiveMiss("ZERO_RESULTS") && isDefinitiveMiss("NOT_FOUND") && !isDefinitiveMiss("REQUEST_DENIED") && !isDefinitiveMiss("OVER_QUERY_LIMIT"));

const mem = new Map<string, string>();
const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
saveGeoCache(storage, { a: { sig: "s", lat: 1, lng: 2, at: 3 } });
check("端末に覚えて読み戻せる", loadGeoCache(storage).a.lng === 2 && mem.has(STORE_GEO_KEY));
mem.set(STORE_GEO_KEY, "こわれた");
check("こわれていても空として読む", Object.keys(loadGeoCache(storage)).length === 0 && Object.keys(loadGeoCache(null)).length === 0);

console.log(`mapPins: ${ok} OK、${ng} NG`);
if (ng) process.exit(1);

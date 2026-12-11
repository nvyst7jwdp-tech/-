const store = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
const { loadLastLocation, saveLastLocation, metersBetween } = await import("../src/lib/geoLocation.ts");

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

ok("覚えていなければ無し", loadLastLocation() === null);
saveLastLocation({ lat: 33.52, lng: 130.47 });
const got = loadLastLocation();
ok("覚えた場所を読み出せる", got?.lat === 33.52 && got?.lng === 130.47);
store.set("gurupo_last_location_v1", JSON.stringify({ lat: 1, lng: 2, at: Date.now() - 31 * 24 * 3600 * 1000 }));
ok("30日より古い場所は使わない", loadLastLocation() === null);
store.set("gurupo_last_location_v1", "壊れた値");
ok("壊れた値でも落ちない", loadLastLocation() === null);
const d = metersBetween({ lat: 33.52, lng: 130.47 }, { lat: 33.523, lng: 130.47 });
ok("距離（約333m）", d > 320 && d < 345, d);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

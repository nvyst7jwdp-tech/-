import assert from "node:assert/strict";
import { distanceMeters, estimateMove, estimateMoveByMode, googleMapsLegUrl, googleMapsRouteUrls, orderRoute, routeLegs, routeTotals } from "../src/lib/routeOrder.ts";

let ok = 0;
const t = (name: string, fn: () => void) => {
  fn();
  ok += 1;
  void name;
};

// 大阪・梅田のあたりに東西一列のお店（緯度は同じ、経度だけずらす）
const base = { lat: 34.7, lng: 135.5 };
const at = (id: string, dx: number) => ({ id, lat: base.lat, lng: base.lng + dx * 0.001 });

t("距離：経度0.001度はおよそ91m", () => {
  const d = distanceMeters(base, { lat: base.lat, lng: base.lng + 0.001 });
  assert.ok(d > 85 && d < 97, String(d));
});

t("移動時間：近いと徒歩、遠いと時速20km", () => {
  assert.deepEqual(estimateMove(0), { minutes: 0, walk: true });
  assert.deepEqual(estimateMove(450), { minutes: 6, walk: true });
  const far = estimateMove(5000);
  assert.equal(far.walk, false);
  assert.equal(far.minutes, 27);
  // 遠いほど短くならない
  let prev = 0;
  for (let m = 0; m <= 20000; m += 50) {
    const v = estimateMove(m).minutes;
    assert.ok(v >= prev, `${m}m`);
    prev = v;
  }
});

t("出発点から近い順に一列に並ぶ", () => {
  const stops = [at("c", 3), at("a", 1), at("d", 4), at("b", 2)];
  assert.deepEqual(orderRoute(base, stops).map((s) => s.id), ["a", "b", "c", "d"]);
});

t("出発点がないときは最初に選んだお店から", () => {
  const stops = [at("c", 3), at("a", 1), at("d", 4), at("b", 2)];
  const order = orderRoute(null, stops).map((s) => s.id);
  assert.equal(order[0], "c");
  assert.equal(order.length, 4);
  assert.deepEqual(new Set(order), new Set(["a", "b", "c", "d"]));
});

t("交差をほどいて、近い順だけより短くなる（悪くはならない）", () => {
  const pts = [
    { id: "1", lat: 34.70, lng: 135.51 },
    { id: "2", lat: 34.71, lng: 135.50 },
    { id: "3", lat: 34.70, lng: 135.49 },
    { id: "4", lat: 34.69, lng: 135.50 },
    { id: "5", lat: 34.705, lng: 135.505 },
    { id: "6", lat: 34.695, lng: 135.495 },
  ];
  const order = orderRoute(base, pts);
  const len = (o: typeof pts) => routeTotals(routeLegs(base, o)).meters;
  // すべての並びの中で一番短いものと比べる（6つなら全部試せる）
  const perms = (a: typeof pts): (typeof pts)[] =>
    a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
  const best = Math.min(...perms(pts).map(len));
  assert.ok(len(order) <= best * 1.15, `${len(order)} / ${best}`);
});

t("同じ入力なら同じ並び", () => {
  const stops = [at("c", 3), at("a", -1), at("d", 4), at("b", 2)];
  assert.deepEqual(orderRoute(base, stops), orderRoute(base, stops));
});

t("0件・1件", () => {
  assert.deepEqual(orderRoute(base, []), []);
  assert.deepEqual(orderRoute(base, [at("a", 1)]).map((s) => s.id), ["a"]);
});

t("区間：出発点がないと最初は0分", () => {
  const legs = routeLegs(null, [at("a", 1), at("b", 6)]);
  assert.equal(legs[0].minutes, 0);
  assert.ok(legs[1].minutes > 0);
  const legs2 = routeLegs(base, [at("a", 1)]);
  assert.ok(legs2[0].meters > 0);
});

t("Google マップのリンク：9か所までは1本、超えると続きから分ける", () => {
  const stops = Array.from({ length: 12 }, (_, i) => at(String(i), i + 1));
  const one = googleMapsRouteUrls(base, stops.slice(0, 10));
  assert.equal(one.length, 1);
  assert.ok(one[0].startsWith("https://www.google.com/maps/dir/?"));
  const u = new URL(one[0]);
  assert.equal(u.searchParams.get("waypoints")?.split("|").length, 9);
  const two = googleMapsRouteUrls(base, stops);
  assert.equal(two.length, 2);
  const u2 = new URL(two[1]);
  assert.equal(u2.searchParams.get("origin"), new URL(two[0]).searchParams.get("destination"));
  assert.ok(!two[0].includes("key="));
});

t("Google マップのリンク：出発点なし・1件", () => {
  const urls = googleMapsRouteUrls(null, [at("a", 1), at("b", 2), at("c", 3)]);
  assert.equal(urls.length, 1);
  const u = new URL(urls[0]);
  assert.equal(u.searchParams.get("waypoints")?.split("|").length, 1);
  assert.equal(googleMapsRouteUrls(null, [at("a", 1)]).length, 1);
  assert.equal(googleMapsRouteUrls(base, []).length, 0);
});

t("手段ごと：徒歩・車・電車", () => {
  assert.deepEqual(estimateMoveByMode(900, "walk"), { minutes: 12, walk: true, kind: "walk" });
  assert.equal(estimateMoveByMode(900, "train").kind, "walk");
  const tr = estimateMoveByMode(6000, "train");
  assert.equal(tr.kind, "train");
  assert.equal(tr.minutes, 15 + 14);
  const car = estimateMoveByMode(6000, "car");
  assert.equal(car.kind, "car");
  assert.equal(car.minutes, 23 + 3);
  assert.equal(estimateMoveByMode(6000, "auto").kind, "move");
  for (const mode of ["walk", "car", "train", "auto"] as const) {
    let prev = 0;
    for (let m = 0; m <= 20000; m += 50) {
      const v = estimateMoveByMode(m, mode).minutes;
      assert.ok(v >= prev, `${mode} ${m}m`);
      prev = v;
    }
  }
  const legs = routeLegs(base, [at("a", 60)], "car");
  assert.equal(legs[0].kind, "car");
});

t("手段ごとの Google マップのリンク", () => {
  const stops = [at("a", 1), at("b", 2)];
  assert.equal(googleMapsRouteUrls(base, stops, 9, "train").length, 0);
  assert.equal(new URL(googleMapsRouteUrls(base, stops, 9, "walk")[0]).searchParams.get("travelmode"), "walking");
  assert.equal(new URL(googleMapsRouteUrls(base, stops)[0]).searchParams.get("travelmode"), "driving");
  const leg = new URL(googleMapsLegUrl(stops[0], stops[1], "train"));
  assert.equal(leg.searchParams.get("travelmode"), "transit");
  assert.ok(leg.searchParams.get("origin"));
  assert.equal(new URL(googleMapsLegUrl(null, stops[1])).searchParams.get("origin"), null);
});

console.log(`routeOrder: ${ok} OK`);

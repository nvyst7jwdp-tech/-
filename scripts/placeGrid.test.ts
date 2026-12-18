import { cellQuery, distanceMeters, initialCells, rectAround, searchAdaptive, splitRect, type CellQuery, type Rect } from "../src/lib/placeGrid.ts";

let passed = 0;
let failed = 0;
async function test(name: string, fn: () => void | Promise<void>) {
  try { await fn(); passed += 1; console.log("ok ", name); } catch (e) { failed += 1; console.error("NG ", name, e instanceof Error ? e.message : e); }
}
function assert(c: unknown, m = "assert"): asserts c { if (!c) throw new Error(m); }

// 決まった並びの乱数（毎回同じ結果にする）
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// 太宰府あたりの約2km四方に、駅前に集まる形で600店を置く
const area: Rect = rectAround(33.52, 130.53, 1000);
type Shop = { id: number; lat: number; lng: number; prominence: number };
const shops: Shop[] = [];
for (let i = 0; i < 600; i++) {
  const dense = i < 360; // 6割は駅前（中心から300m以内）
  const r = dense ? 300 * Math.sqrt(rnd()) : 1000 * Math.sqrt(rnd());
  const t = rnd() * Math.PI * 2;
  const lat = 33.52 + (r * Math.sin(t)) / 111320;
  const lng = 130.53 + (r * Math.cos(t)) / (111320 * Math.cos((33.52 * Math.PI) / 180));
  shops.push({ id: i, lat, lng, prominence: rnd() });
}
const inside = (s: Shop, r: Rect) => s.lat <= r.north && s.lat >= r.south && s.lng <= r.east && s.lng >= r.west;
const target = shops.filter((s) => inside(s, area));

// Google の周辺検索のまね：半径内の店を目立つ順に20件まで返す
function fakeNearby(q: CellQuery): { items: Shop[]; full: boolean } {
  const hit = shops
    .filter((s) => distanceMeters(q.center.lat, q.center.lng, s.lat, s.lng) <= q.radius)
    .sort((a, b) => b.prominence - a.prominence);
  return { items: hit.slice(0, 20), full: hit.length >= 20 };
}

// 前の探し方：中心と斜め4点、半径は半対角線の0.45倍、1回ずつ
function oldSearch(b: Rect): Set<number> {
  const cLat = (b.north + b.south) / 2;
  const cLng = (b.east + b.west) / 2;
  const latSpan = b.north - b.south;
  const lngSpan = b.east - b.west;
  const pts = [{ lat: cLat, lng: cLng }];
  for (const a of [-0.28, 0.28]) for (const c of [-0.28, 0.28]) pts.push({ lat: cLat + latSpan * a, lng: cLng + lngSpan * c });
  const radius = Math.max(250, Math.min(2500, Math.round(distanceMeters(cLat, cLng, b.north, b.east) * 0.45)));
  const found = new Set<number>();
  for (const p of pts) for (const s of fakeNearby({ center: p, radius }).items) if (inside(s, b)) found.add(s.id);
  return found;
}

await test("区画の半径は四すみまで届く", () => {
  const q = cellQuery(area);
  assert(distanceMeters(q.center.lat, q.center.lng, area.north, area.west) <= q.radius);
  assert(distanceMeters(q.center.lat, q.center.lng, area.south, area.east) <= q.radius);
});
await test("最初の区画と4分割は、すき間なく範囲を覆う", () => {
  const cells = initialCells(area);
  assert(cells.length >= 1 && cells.length <= 9, `cells=${cells.length}`);
  for (const s of target) assert(cells.some((c) => inside(s, c)), "最初の区画から外れた店がある");
  const parts = splitRect(cells[0]);
  for (const s of target.filter((x) => inside(x, cells[0]))) assert(parts.some((c) => inside(s, c)), "分けた区画から外れた店がある");
});
await test("回数の上限を超えない", async () => {
  const { requests } = await searchAdaptive(initialCells(area), async (q) => fakeNearby(q), { budget: 30 });
  assert(requests <= 30, `requests=${requests}`);
});
await test("お店の多い場所で、前の探し方より多く見つかる", async () => {
  const oldFound = oldSearch(area);
  const { items, requests } = await searchAdaptive(initialCells(area), async (q) => fakeNearby(q), { budget: 30 });
  const newFound = new Set(items.filter((s) => inside(s, area)).map((s) => s.id));
  console.log(`   範囲内 ${target.length}店：前 ${oldFound.size}店（5回）→ 今回 ${newFound.size}店（${requests}回）`);
  assert(newFound.size >= oldFound.size * 2, "2倍以上見つかっていない");
});
await test("お店の少ない場所は、分けずに少ない回数で終わる", async () => {
  const small = rectAround(33.6, 130.6, 300);
  const { requests } = await searchAdaptive(initialCells(small), async (q) => fakeNearby(q), { budget: 30 });
  assert(requests === 1, `requests=${requests}`);
});
await test("検索に失敗した区画があっても止まらない", async () => {
  let n = 0;
  const { items } = await searchAdaptive(initialCells(area), async (q) => {
    n += 1;
    if (n === 1) throw new Error("通信エラー");
    return fakeNearby(q);
  }, { budget: 30 });
  assert(items.length > 0);
});

// 今の店舗検索の設定（範囲全体を1回、20件いっぱいのときだけ4つに分ける）：1回の「探す」で多くても5回
await test("今の検索の設定では、お店の多い場所でも5回までしか聞かない", async () => {
  const { requests, saturatedLeft } = await searchAdaptive([area], async (q) => fakeNearby(q), { budget: 5, maxDepth: 1, concurrency: 4 });
  assert(requests <= 5, `requests=${requests}`);
  assert(saturatedLeft >= 0);
});
await test("今の検索の設定では、お店の少ない場所は1回で終わる", async () => {
  const { requests } = await searchAdaptive([rectAround(33.6, 130.6, 300)], async (q) => fakeNearby(q), { budget: 5, maxDepth: 1, concurrency: 4 });
  assert(requests === 1, `requests=${requests}`);
});

console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

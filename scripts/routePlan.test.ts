import assert from "node:assert/strict";
import { etaChain, formatClock, normalizeStoreName, orderRouteWithAnchors, plannedStopsForToday, toMinutes } from "../src/lib/routePlan.ts";
import { distanceMeters } from "../src/lib/routeOrder.ts";

let ok = 0;
const t = (_n: string, fn: () => void) => {
  fn();
  ok += 1;
};

const today = "2026-12-16";
const stores = [
  { id: "a", name: "焼肉 たけ", status: "アポ獲得", ownerUid: "me", interviewerUid: "", appointmentDate: "2026/12/16", appointmentTime: "14時00分" },
  { id: "b", name: "居酒屋まる", status: "アポ獲得", ownerUid: "other", interviewerUid: "me", appointmentDate: "2026-12-16", appointmentTime: "10:30" },
  { id: "c", name: "カフェ ひなた", status: "アポ獲得", ownerUid: "me", interviewerUid: "other", appointmentDate: "2026-12-16", appointmentTime: "11:00" },
  { id: "d", name: "ラーメン一心", status: "キック", ownerUid: "me", appointmentDate: "2026-12-16" },
  { id: "e", name: "寿司 さかえ", status: "アポ獲得", ownerUid: "me", appointmentDate: "2026-12-17", appointmentTime: "09:00" },
  { id: "f", name: "ＢＡＲ　エル", status: "対応中", ownerUid: "me" },
];

t("店名をならす", () => {
  assert.equal(normalizeStoreName("ＢＡＲ　エル"), normalizeStoreName("bar エル"));
  assert.equal(normalizeStoreName("焼肉・たけ（梅田店）"), normalizeStoreName("焼肉たけ梅田店"));
});

t("今日のアポ：自分が取材担当（空なら登録者）・アポ獲得・今日だけ", () => {
  const { planned } = plannedStopsForToday({ stores, schedules: [], uid: "me", today });
  assert.deepEqual(planned.map((p) => [p.storeId, p.time]), [["b", "10:30"], ["a", "14:00"]]);
});

t("予定タブの予定：店名で顧客につなぐ・つながらないものは別に・今日だけ", () => {
  const { planned, unmatched } = plannedStopsForToday({
    stores,
    schedules: [
      { storeName: "bar エル", date: "2026-12-16", time: "9:15", purpose: "訪問" },
      { storeName: "知らないお店", date: "2026年12月16日", time: "16:00", purpose: "商談" },
      { storeName: "ラーメン一心", date: "2026-12-15", time: "12:00" },
      { storeName: "居酒屋 まる", date: "2026-12-16", time: "08:00", purpose: "下見" },
    ],
    uid: "me",
    today,
  });
  assert.deepEqual(planned.map((p) => [p.storeId, p.time]), [["b", "08:00"], ["f", "09:15"], ["a", "14:00"]]);
  assert.deepEqual(unmatched, [{ name: "知らないお店", time: "16:00", purpose: "商談" }]);
});

const P = (id: string, lat: number, lng: number) => ({ id, lat, lng });
t("予定の順は変えず、ほかのお店を間に入れる", () => {
  const start = { lat: 34.7, lng: 135.5 };
  const a1 = P("a1", 34.7, 135.52);
  const a2 = P("a2", 34.7, 135.56);
  const near1 = P("n1", 34.7, 135.51);
  const mid = P("m", 34.7, 135.54);
  const order = orderRouteWithAnchors(start, [a1, a2], [mid, near1]);
  assert.deepEqual(order.map((p) => p.id), ["n1", "a1", "m", "a2"]);
  // 予定のお店が逆の順（遠い方が先の時間）でも、その順は守る
  const order2 = orderRouteWithAnchors(start, [a2, a1], [near1]);
  const ia2 = order2.findIndex((p) => p.id === "a2");
  const ia1 = order2.findIndex((p) => p.id === "a1");
  assert.ok(ia2 < ia1);
  assert.equal(order2.length, 3);
  assert.ok(distanceMeters(start, near1) > 0);
});

t("予定がなければ近い順と同じ", () => {
  const start = { lat: 34.7, lng: 135.5 };
  const order = orderRouteWithAnchors(start, [], [P("b", 34.7, 135.52), P("a", 34.7, 135.51)]);
  assert.deepEqual(order.map((p) => p.id), ["a", "b"]);
});

t("時刻の読み書き", () => {
  assert.equal(toMinutes("09:05"), 545);
  assert.equal(toMinutes(""), null);
  assert.equal(formatClock(545), "09:05");
  assert.equal(formatClock(1445), "00:05");
});

t("着く時刻：移動＋いる時間、予定より早ければ待つ、遅れは分で", () => {
  // 10:00 に出る。1軒目まで15分・予定10:30（待つ）、2軒目まで20分・予定11:00（遅れる）、3軒目は予定なし
  const rows = etaChain(600, [15, 20, 10], 30, ["10:30", "11:00", null]);
  assert.deepEqual(rows[0], { arrive: 615, leave: 660, late: -15 });
  assert.deepEqual(rows[1], { arrive: 680, leave: 710, late: 20 });
  assert.deepEqual(rows[2], { arrive: 720, leave: 750, late: null });
});

console.log(`routePlan: ${ok} OK`);

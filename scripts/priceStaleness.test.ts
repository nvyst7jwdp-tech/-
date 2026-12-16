// 金額の確認日の古さの確かめ（ちょうど90日・91日・日付なし・先の日付・並び順）
import {
  PRICE_STALE_DAYS,
  daysAgoText,
  daysSince,
  deckTableRows,
  electricRows,
  isPriceStale,
  oldestDate,
  simModelRow,
  sortByOldest,
} from "../src/lib/priceStaleness.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

const today = new Date(2026, 11, 16, 9, 30); // 2026-12-16 朝（端末の時刻）

check(PRICE_STALE_DAYS === 90, "基準は90日");
// ちょうど90日：2026-09-17 → 12-16
check(daysSince("2026-09-17", today) === 90, "90日の数え方");
check(!isPriceStale("2026-09-17", today), "ちょうど90日はまだ古くない");
check(daysAgoText("2026-09-17", today) === "90日前", "90日前と出す");
// 91日
check(daysSince("2026-09-16", today) === 91 && isPriceStale("2026-09-16", today), "91日は古い");
// 日付なし・読めない日付
check(daysSince("", today) === null && isPriceStale("", today) && daysAgoText("", today) === "確認日なし", "空の日付は確認日なし（要確認）");
check(isPriceStale(undefined, today) && isPriceStale("2026-02-30", today) && isPriceStale("要確認", today), "読めない日付も要確認");
// 先の日付
check(daysSince("2026-12-20", today) === -4 && !isPriceStale("2026-12-20", today), "先の日付は古くない");
check(daysAgoText("2026-12-20", today) === "今日より先の日付", "先の日付の言葉");
check(daysAgoText("2026-12-16", today) === "今日" && !isPriceStale("2026-12-16", today), "今日");
// 夜遅くでも暦の日で数える
check(daysSince("2026-09-17", new Date(2026, 11, 16, 23, 59)) === 90, "時刻に左右されない");

check(oldestDate(["2026-10-01", "", "2026-08-05", "2026-12-01"]) === "2026-08-05", "いちばん古い日");
check(oldestDate(["", undefined]) === "", "読める日がない");

const sim = simModelRow({ productId: "prod-4-1", sources: [{ id: "a", checkedDate: "2026-11-01" }, { id: "b", checkedDate: "2026-07-01" }] }, "光");
check(sim.date === "2026-07-01" && sim.kind === "sim" && sim.productId === "prod-4-1", "試算の行は出典のいちばん古い日");

const elec = electricRows({
  sources: [
    { id: "s1", checkedDate: "2026-09-01" },
    { id: "s2", checkedDate: "2026-12-01" },
  ],
  offerings: [
    { id: "kyuden", name: "九州電力", utility: true, productIds: [], areas: { kyushu: { sourceIds: ["s2"], low: { x: { sourceIds: ["s1"] } } } } } as never,
    { id: "up", name: "U-POWER", productIds: ["prod-3-1"], areas: { kyushu: { sourceIds: ["s2"] } } } as never,
  ],
});
check(elec.length === 2 && elec[0].date === "2026-09-01" && elec[0].productId === "prod-3-1", "電気の大手電力は入れ子の出典を見て、電気の商材で開く");
check(elec[1].date === "2026-12-01" && elec[1].productId === "prod-3-1", "電気の商材");

const deck = deckTableRows(
  {
    productId: "prod-1-1",
    chapters: [
      { id: "c1", blocks: [{ type: "text" }, { type: "table", title: "手数料", checked: [{ date: "2026-10-01" }, { date: "2026-06-01" }] }] },
      { id: "c2", blocks: [{ type: "table", title: "空", checked: [] }] },
    ],
  },
  "出前館",
);
check(deck.length === 2 && deck[0].chapterId === "c1" && deck[0].date === "2026-06-01" && deck[0].name === "出前館・手数料", "研修の表の行");
check(deck[1].chapterId === "c2" && deck[1].date === "" && isPriceStale(deck[1].date, new Date(2026, 11, 16)), "確認日のない表も出し、要確認にする");
const deckNoChecked = deckTableRows({ productId: "prod-1-2", chapters: [{ id: "c1", blocks: [{ type: "table", title: "料金" }] }] }, "X");
check(deckNoChecked.length === 1 && deckNoChecked[0].date === "", "確認日の欄そのものがない表も出す");

const elecNoDate = electricRows({
  sources: [{ id: "s1", checkedDate: "" }],
  offerings: [{ id: "z", name: "Z電力", productIds: ["prod-3-1"], areas: { kyushu: { sourceIds: ["s1"] } } } as never],
});
check(elecNoDate.length === 1 && elecNoDate[0].date === "" && isPriceStale(elecNoDate[0].date), "電気の確認日のない会社も出して要確認");

const sorted = sortByOldest([sim, ...elec, ...deck, { ...sim, key: "x", date: "" }]);
check(sorted[0].date === "" && sorted[1].date === "" && sorted[2].date === "2026-06-01" && sorted[sorted.length - 1].date === "2026-12-01", "古い順（日付なしが先頭）");

console.log(`金額の確認日: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

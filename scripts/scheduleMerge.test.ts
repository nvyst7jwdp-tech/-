// 予定のまとめ方と時刻の出し方の確かめ
import { mergeSameSlotEvents, storeKey, timeLabel } from "../src/lib/scheduleMerge.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

const evs = [
  { id: "sch-1", source: "schedule", storeName: "焼肉たろう", date: "2026-12-18", time: "15:00" },
  { id: "store-s1", source: "store_appt", storeId: "s1", storeName: "焼肉 たろう", date: "2026-12-18", time: "15:00" },
  { id: "sch-2", source: "schedule", storeName: "焼肉たろう", date: "2026-12-18", time: "16:00" },
  { id: "sch-3", source: "schedule", storeName: "ｿﾊﾞ処", date: "2026-12-19", time: "10:00" },
  { id: "sch-4", source: "schedule", storeName: "ソバ処", date: "2026-12-19", time: "10:00" },
  { id: "sch-5", source: "schedule", storeName: "", date: "2026-12-19", time: "10:00" },
  { id: "sch-6", source: "schedule", storeName: " ", date: "2026-12-19", time: "10:00" },
];
const m = mergeSameSlotEvents(evs);
check(m.length === 5, "同じ店・日・時刻の予定は1つになる");
check(m[0].id === "store-s1" && m[0].duplicates.map((d) => d.id).join() === "sch-1", "店舗のアポを表に出し、予定はまとめた側に持つ");
check(m[1].id === "sch-2", "時刻がちがえば別の予定");
check(m[2].id === "sch-3" && m[2].duplicates.length === 1, "全角・半角のちがいはまとめる");
check(m[3].id === "sch-5" && m[4].id === "sch-6", "店名がない予定はまとめない");
check(storeKey(" 焼肉 たろう ") === "焼肉たろう", "空白をならす");
check(timeLabel("15:00") === "15:00" && timeLabel("9:30") === "9:30", "時刻はそのまま");
check(timeLabel("") === "時刻未定" && timeLabel(undefined) === "時刻未定" && timeLabel("午後") === "時刻未定", "時刻がなければ時刻未定");

console.log(`予定のまとめ: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

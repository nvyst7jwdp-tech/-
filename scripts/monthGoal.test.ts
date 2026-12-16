// 月の目標の確かめ（形をそろえる・進み具合・言葉）
import { daysInMonth, goalPace, normalizeGoals, paceText } from "../src/lib/monthGoal.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

const g = normalizeGoals({ "2026-12": { contract: 5, listingOnly: 0, appointment: 2.5 }, "2026-13": { contract: 1 }, "2026-11": { contract: 100 }, x: 1 });
check(JSON.stringify(g) === '{"2026-12":{"contract":5}}', "0・小数・100以上・へんな月は外す");
check(Object.keys(normalizeGoals(null)).length === 0, "ないときは空");

check(daysInMonth("2026-12") === 31 && daysInMonth("2028-02") === 29 && daysInMonth("2027-02") === 28, "月の日数");

// 今月：12月16日に目標10件で5件 → 今日までに来ていたいのは 10×16/31≒5
const p = goalPace(10, 5, "2026-12", "2026-12-16");
check(p.remain === 5 && p.daysLeft === 16 && p.lead === 0 && !p.done, "今月の進み具合");
check(paceText(p) === "残り16日であと5件・予定どおり", `言葉 ${paceText(p)}`);
check(paceText(goalPace(10, 2, "2026-12", "2026-12-16")) === "残り16日であと8件・予定より3件おくれ", "おくれ");
check(paceText(goalPace(10, 8, "2026-12", "2026-12-16")) === "残り16日であと2件・予定より3件先", "先");
check(paceText(goalPace(3, 4, "2026-12", "2026-12-16")) === "達成" && goalPace(3, 4, "2026-12", "2026-12-16").ratio === 1, "達成");
check(goalPace(10, 0, "2026-12", "2026-12-31").daysLeft === 1, "最後の日は残り1日");
// 過ぎた月・先の月
check(paceText(goalPace(5, 3, "2026-11", "2026-12-16")) === "あと2件で届かず", "過ぎた月");
const f = goalPace(5, 0, "2027-01", "2026-12-16");
check(f.lead === null && f.daysLeft === 31 && paceText(f) === "あと5件", "先の月");

console.log(`月の目標: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

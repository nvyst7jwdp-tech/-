// 訪問の結果と「次の連絡」の計算の確かめ
import { DECLINE_REASONS, NEXT_OPTIONS, VISIT_RESULTS, addDays, daysBetween, daysLeftText, defaultNextDays, followUpsFrom, type VisitLog } from "../src/lib/visitLog.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};
const log = (p: Partial<VisitLog>): VisitLog => ({
  id: p.id ?? Math.random().toString(36),
  ownerUid: "u",
  ownerName: "名",
  storeId: p.storeId ?? "s1",
  storeName: p.storeName ?? "店",
  date: p.date ?? "2026-12-10",
  month: (p.date ?? "2026-12-10").slice(0, 7),
  result: p.result ?? "不在",
  nextDate: p.nextDate,
  createdAt: p.createdAt ?? "2026-12-10T10:00:00Z",
  ...p,
});

check(VISIT_RESULTS.length === 4, "結果は4つ");
check(DECLINE_REASONS.length >= 4, "断られた理由がある");
check(NEXT_OPTIONS.some((o) => o.days === 0), "決めないを選べる");
for (const r of VISIT_RESULTS) check(defaultNextDays(r) > 0, `${r} の最初の次の連絡は決まっている`);
check(addDays("2026-12-30", 3) === "2027-01-02", "年をまたぐ日の足し算");
check(daysBetween("2026-12-16", "2026-12-15") === -1, "日数の差（過ぎた）");
check(daysLeftText(-2) === "2日過ぎ" && daysLeftText(0) === "今日" && daysLeftText(1) === "明日", "残りの日の書き方");

const today = "2026-12-16";
const logs = [
  log({ id: "a", storeId: "s1", date: "2026-12-10", nextDate: "2026-12-13" }),
  log({ id: "b", storeId: "s1", date: "2026-12-14", nextDate: "2026-12-21", createdAt: "2026-12-14T09:00:00Z" }),
  log({ id: "c", storeId: "s2", date: "2026-12-12", nextDate: "2026-12-15" }),
  log({ id: "d", storeId: "s3", date: "2026-12-12" }),
  log({ id: "e", storeId: "s4", date: "2026-12-01", nextDate: "2027-01-31" }),
];
const f = followUpsFrom(logs, today, new Set());
check(f.map((x) => x.log.id).join() === "c,b", "お店ごとに新しい記録だけ・近い順・7日先まで");
check(f[0].daysLeft === -1, "過ぎたものも出す");
check(followUpsFrom(logs, today, new Set(["c"])).map((x) => x.log.id).join() === "b", "済にしたものは出さない");
console.log(`OK ${ok} / NG ${ng}`);
if (ng) process.exit(1);

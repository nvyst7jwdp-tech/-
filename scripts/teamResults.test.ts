import { aggregateTeamResults } from "../src/lib/teamResults.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const rows = [
  { uid: "a", name: "佐藤", status: "契約済み", kpiDate: "2026-12-03" },
  { uid: "a", name: "佐藤", status: "キック", kpiDate: "2026-12-04" },
  { uid: "b", name: "山田", status: "アポ獲得", kpiDate: "2026-12-05" },
  { uid: "b", name: "山田", status: "掲載のみ", kpiDate: "2026-12-05" },
  { uid: "c", name: "田中", status: "契約済み", kpiDate: "2026-11-30" },
  { uid: "d", name: "鈴木", status: "取材済み", kpiDate: "2026-12-05" },
  { uid: "", name: "不明", status: "契約済み", kpiDate: "2026-12-05" },
];
const dec = aggregateTeamResults(rows, (d) => d.startsWith("2026-12"));
ok("期間外・数えないステータス・担当なしは入れない", dec.length === 2, dec);
ok("契約の多い人が1位", dec[0].uid === "a" && dec[0].rank === 1);
ok("件数を数える", dec[0].contract === 1 && dec[0].kick === 1 && dec[0].total === 2);
ok("2位は掲載・アポ", dec[1].uid === "b" && dec[1].rank === 2 && dec[1].listingOnly === 1 && dec[1].appointment === 1);

const tie = aggregateTeamResults(
  [
    { uid: "x", name: "A", status: "アポ獲得", kpiDate: "2026-12-01" },
    { uid: "y", name: "B", status: "アポ獲得", kpiDate: "2026-12-01" },
    { uid: "z", name: "C", status: "キック", kpiDate: "2026-12-01" },
  ],
  () => true
);
ok("同じ成績は同じ順位", tie[0].rank === 1 && tie[1].rank === 1 && tie[2].rank === 3, tie);
ok("何もなければ空", aggregateTeamResults([], () => true).length === 0);

console.log(`${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

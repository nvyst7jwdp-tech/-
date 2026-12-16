// 断られた理由のまとめの確かめ（数え方・並び・自分とチーム・次の一手）
import { REASON_HINT, prevMonth, summarizeDeclines } from "../src/lib/declineReasons.ts";
import { DECLINE_REASONS, type VisitLog } from "../src/lib/visitLog.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};
let n = 0;
const log = (p: Partial<VisitLog>): VisitLog => ({
  id: `v${n++}`,
  ownerUid: "u",
  ownerName: "名",
  storeId: "s",
  storeName: "店",
  date: "2026-12-10",
  month: "2026-12",
  result: "断られた",
  createdAt: "2026-12-10T10:00:00Z",
  ...p,
});

const logs = [
  log({ reason: "費用が気になる", date: "2026-12-01" }),
  log({ reason: "費用が気になる", date: "2026-12-09" }),
  log({ reason: "決める人がいない" }),
  log({ reason: "今の契約で満足", ownerUid: "x" }),
  log({ reason: "今の契約で満足", ownerUid: "x" }),
  log({ reason: "今の契約で満足", ownerUid: "x" }),
  log({ reason: "知らない理由" }),
  log({ result: "会えた" }),
  log({ result: "不在" }),
];

const me = summarizeDeclines(logs, "u");
check(me.visits === 6 && me.declined === 4, `自分の件数 ${me.visits}/${me.declined}`);
check(me.rows.map((r) => `${r.reason}${r.count}`).join() === "費用が気になる2,決める人がいない1,そのほか1", "多い順・同じ数は選ぶ画面の順・知らない理由はそのほか");
check(me.rows[0].logs[0].date === "2026-12-09", "お店は新しい順");

const team = summarizeDeclines(logs, null);
check(team.visits === 9 && team.declined === 7, "チームの件数");
check(team.rows[0].reason === "今の契約で満足" && team.rows[0].count === 3, "チームはいちばん多いのが先");

check(summarizeDeclines([], "u").rows.length === 0, "記録がないときは空");
check(prevMonth("2026-01") === "2025-12" && prevMonth("2026-12") === "2026-11", "前の月");

for (const r of DECLINE_REASONS) {
  check(Boolean(REASON_HINT[r]?.text), `${r} に次の一手がある`);
  check(!/[0-9０-９]/.test(REASON_HINT[r].text), `${r} の次の一手に数字がない`);
}

console.log(`断られた理由: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

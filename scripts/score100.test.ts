// 点数を 100 点満点にそろえることと、再対応の期限切れの確かめ
import { isFollowUpOverdue, to100 } from "../src/lib/score100.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(to100(72, 90) === 80, "72/90 は 80/100");
check(to100(45, 50) === 90, "45/50 は 90/100");
check(to100(100, 100) === 100, "100 点満点はそのまま");
check(to100(5, 0) === 0 && to100(Number.NaN, 90) === 0, "満点がない・数でないときは 0");
check(to100(120, 100) === 100 && to100(-3, 100) === 0, "0〜100 におさめる");
check(isFollowUpOverdue({ outcome: "再対応", followUpDate: "2026-12-01" }, "2026-12-16"), "日を過ぎた再対応は期限切れ");
check(!isFollowUpOverdue({ outcome: "再対応", followUpDate: "2026-12-16" }, "2026-12-16"), "今日はまだ期限切れでない");
check(!isFollowUpOverdue({ outcome: "再対応", followUpDate: "2026-12-20" }, "2026-12-16"), "先の日は期限切れでない");
check(!isFollowUpOverdue({ outcome: "掲載のみ", followUpDate: "2026-12-01" }, "2026-12-16"), "再対応でなければ出さない");
check(!isFollowUpOverdue({ outcome: "再対応", followUpDate: "" }, "2026-12-16") && !isFollowUpOverdue({ outcome: "再対応", followUpDate: "12/1" }, "2026-12-16"), "日がない・形がちがうときは出さない");

console.log(`点数と期限切れ: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

// 取材を保存してよいかの確かめ（店と結果を選ばないと保存しない）
import { finishBlockReason } from "../src/lib/interviewFinish.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(finishBlockReason({ sessionStore: null, outcome: "掲載のみ" }).includes("店舗"), "店を選んでいないと保存しない");
check(finishBlockReason({ sessionStore: { id: "" }, outcome: "掲載のみ" }).includes("店舗"), "店の id が空でも保存しない");
check(finishBlockReason({ sessionStore: { id: "s1" }, outcome: "" }).includes("結果"), "結果を選んでいないと保存しない");
check(finishBlockReason({ sessionStore: null, outcome: "" }).includes("店舗"), "両方ないときは店から知らせる");
check(finishBlockReason({ sessionStore: { id: "s1" }, outcome: "再対応" }) === "", "両方あれば保存できる");

console.log(`取材の保存の決まり: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

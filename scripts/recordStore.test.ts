// 店のない取材の記録の見分け方と、店を選んだときの名前の直し方の確かめ
import { canFixRecordStore, isStoreMissing, retitleForStore } from "../src/lib/recordStore.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(isStoreMissing({ storeName: "" }) && isStoreMissing({ storeName: "  " }) && isStoreMissing({}), "店名が空・空白・ないときは店舗未設定");
check(!isStoreMissing({ storeName: "焼肉たろう" }), "店名があれば店舗未設定ではない");
check(retitleForStore("取材記録 2026-12-14", "焼肉たろう") === "焼肉たろう 取材", "決まった形の名前は店名に直す");
check(retitleForStore("取材録音", "そば処はな") === "そば処はな 取材", "以前の決まった名前も直す");
check(retitleForStore("", " 焼肉たろう ") === "焼肉たろう 取材", "名前がなければ店名から作る");
check(retitleForStore("駅前の店の2回目", "焼肉たろう") === null, "人が付けた名前は残す");
check(retitleForStore("取材記録 2026-12-14", "  ") === null, "店名が空なら直さない");
check(canFixRecordStore({ ownerUid: "u1" }, { uid: "u1", role: "member" }), "本人は直せる");
check(!canFixRecordStore({ ownerUid: "u2" }, { uid: "u1", role: "member" }), "ほかの人の記録は直せない");
check(canFixRecordStore({ ownerUid: "u2" }, { uid: "u1", role: "manager" }) && canFixRecordStore({ ownerUid: "u2" }, { uid: "u1", role: "admin" }), "リーダー・管理者は直せる");

console.log(`店舗未設定の記録: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

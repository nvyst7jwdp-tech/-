// テスト店（動作確認用）を集計・書き出しから外す見分け方の確かめ
import {
  TEST_CUSTOMER_MARKER,
  TEST_CUSTOMER_NAME,
  isTestStore,
  isTestStoreRecord,
  testStoreIdsOf,
  withoutTestStores,
} from "../src/lib/testStore.ts";
import { customerCsv, visitCsv } from "../src/lib/csvExport.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(isTestStore({ isTest: true, name: "ふつうの名前" }), "isTest の店");
check(isTestStore({ placeId: TEST_CUSTOMER_MARKER }), "作ったときの印の店（前に作ったもの）");
check(isTestStore({ name: ` ${TEST_CUSTOMER_NAME} ` }), "決まった店名の店");
check(!isTestStore({ name: "焼肉たろう", placeId: "ChIJxxx" }), "ふつうの店は外さない");
check(!isTestStore(null), "空は外さない");
check(!isTestStore({ name: "【テスト】ではない店" }), "似た名前は外さない");

const stores = [
  { id: "a", name: "焼肉たろう" },
  { id: "t", name: "店名を変えたテスト店", isTest: true },
];
const ids = testStoreIdsOf(stores);
check(ids.size === 1 && ids.has("t"), "テスト店の id");
check(withoutTestStores(stores).map((s) => s.id).join() === "a", "テスト店を外す");
check(isTestStoreRecord({ storeId: "t", storeName: "店名を変えたテスト店" }, ids), "記録は店の id で見分ける");
check(isTestStoreRecord({ storeId: "", storeName: TEST_CUSTOMER_NAME }, new Set()), "記録は店名でも見分ける");
check(!isTestStoreRecord({ storeId: "a", storeName: "焼肉たろう" }, ids), "ふつうの記録は外さない");

// 書き出し
const csvStores = [
  { id: "a", name: "焼肉たろう", address: "大阪", status: "キック", ownerName: "山田" },
  { id: "t", name: TEST_CUSTOMER_NAME, address: "大阪", status: "キック", ownerName: "管理者", isTest: true },
];
const logs = [
  { storeId: "a", storeName: "焼肉たろう", ownerName: "山田", date: "2026-12-01", result: "会えた", createdAt: "1" },
  { storeId: "t", storeName: TEST_CUSTOMER_NAME, ownerName: "管理者", date: "2026-12-02", result: "会えた", createdAt: "2" },
];
const c = customerCsv(csvStores, logs, (id) => id);
check(c.includes("焼肉たろう") && !c.includes(TEST_CUSTOMER_NAME), "顧客の書き出しにテスト店を入れない");
const v = visitCsv(logs, csvStores);
check(v.includes("焼肉たろう") && !v.includes(TEST_CUSTOMER_NAME), "訪問の結果の書き出しにテスト店を入れない");

console.log(`テスト店: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

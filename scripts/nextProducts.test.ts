// 「このお店に次に勧める商材」の選び方の確かめ
import { BASE_ORDER, FIELD_LINKS, coveredFields, nextFields, productIdsFromNames } from "../src/lib/nextProducts.ts";
import { FIELD_PRODUCTS, STUDY_FIELDS } from "../src/data/studyFields.ts";
import { PRODUCT_MASTER } from "../src/data/productMaster.ts";

let ok = 0;
let ng = 0;
const check = (cond: boolean, msg: string) => {
  if (cond) ok++;
  else {
    ng++;
    console.error("NG", msg);
  }
};

check(BASE_ORDER.length === 8 && STUDY_FIELDS.every((f) => BASE_ORDER.includes(f)), "BASE_ORDER は8分野ちょうど");
for (const [from, links] of Object.entries(FIELD_LINKS)) for (const l of links ?? []) {
  check(l.to !== from, `${from} が自分につながっていない`);
  check(!/[0-9０-９]|一番|最安|必ず|No\.1/.test(l.why), `${from}→${l.to} の理由に数字や言い切りがない`);
}
// 契約がないとき：BASE_ORDER の先頭3つ
const none = nextFields([]);
check(none.map((n) => n.field).join() === BASE_ORDER.slice(0, 3).join(), "契約なしは集客・予約→デリバリー→お金・決済");
check(none.every((n) => n.productIds.length > 0), "どの分野にも商材がある");
// デリバリーを契約：つながりのある分野が先、契約済みの分野と商材は出さない
const demae = productIdsFromNames(["出前館"]);
check(demae.length === 1, "出前館の id が見つかる");
const d = nextFields(demae);
check(d[0].field === "集客・予約" && d[1].field === "お金・決済", "デリバリーのあとは集客・予約と決済");
check(!d.some((n) => n.field === "デリバリー"), "契約済みの分野は出さない");
check(coveredFields(demae).join() === "デリバリー", "埋まった分野はデリバリーだけ");
// 全分野に1つずつ契約したら何も出さない
const all = STUDY_FIELDS.map((f) => FIELD_PRODUCTS[f][0]);
check(nextFields(all).length === 0, "全部の分野が埋まれば出さない");
// 商材マスタの名前はすべて分野に入っている
for (const p of PRODUCT_MASTER) check(STUDY_FIELDS.some((f) => FIELD_PRODUCTS[f].includes(p.id)), `${p.name} がどこかの分野に入っている`);

console.log(`OK ${ok} / NG ${ng}`);
if (ng) process.exit(1);

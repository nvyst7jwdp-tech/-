// 契約の日の確認リストの確かめ（全資料から集められるか・並び・数え方）
import { ALL_TRAINING_DECKS } from "../src/data/trainingDeckList.ts";
import { COMMON_GROUP, checkKey, checklistFromDeck, contractChecklist, progressOf } from "../src/lib/contractChecklist.ts";
import { FIBER_CONTRACT_CHECKLISTS } from "../src/data/fiberContractChecklists.ts";
import { PRODUCT_MASTER } from "../src/data/productMaster.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(ALL_TRAINING_DECKS.length >= 34, "資料が34以上ある");
for (const d of ALL_TRAINING_DECKS) {
  const groups = checklistFromDeck(d);
  const items = groups.reduce((n, g) => n + g.items.length, 0);
  check(items >= 8, `${d.productId} の確認リストが8項目以上ある（${items}）`);
  const firstOther = groups.findIndex((g) => !g.bring);
  check(firstOther === -1 || groups.slice(firstOther).every((g) => !g.bring), `${d.productId} は書類の見出しが先`);
  const all = contractChecklist(d);
  check(all.at(-1) === COMMON_GROUP, `${d.productId} の最後はどの商材でも確かめること`);
  const keys = all.flatMap((g) => g.items.map((t) => checkKey(g.title, t)));
  check(new Set(keys).size === keys.length, `${d.productId} の印が重ならない`);
}

// 資料のない商材は共通だけ
const none = contractChecklist(undefined);
check(none.length === 1 && none[0].common === true, "資料がないときは共通だけ");
check(COMMON_GROUP.items.every((t) => !/[0-9０-９]+\s*(円|%|％)/.test(t)), "共通の項目に金額や率を書かない");

// 書類の見出しは先に出る（出前館は「必要書類」が最初）
const demae = ALL_TRAINING_DECKS.find((d) => d.productId === "prod-1-1");
check(checklistFromDeck(demae)[0]?.title === "必要書類", "出前館は必要書類が最初");
const enepal = ALL_TRAINING_DECKS.find((d) => d.productId === "prod-7-1");
check(checklistFromDeck(enepal)[0]?.title === "検針票で確かめる", "電気は検針票が最初");

// 数え方：いまの一覧にない印は数えない
const g = contractChecklist(demae);
const first = checkKey(g[0].title, g[0].items[0]);
const p = progressOf(g, [first, "消えた見出し::消えた項目"]);
check(p.done === 1, "ない印は数えない");
check(p.total === g.reduce((n, x) => n + x.items.length, 0), "全部の数");


// 光回線：資料型のない商材ぜんぶに確認リストがある
const fiberIds = PRODUCT_MASTER.filter((p) => p.id.startsWith("prod-4-")).map((p) => p.id);
check(fiberIds.length === 19, `光回線は19商材（${fiberIds.length}）`);
for (const id of fiberIds) {
  const f = FIBER_CONTRACT_CHECKLISTS[id];
  check(Boolean(f), `${id} の光回線の確認リストがある`);
  if (!f) continue;
  const all = contractChecklist(undefined, f.groups);
  const items = all.reduce((n, g) => n + g.items.length, 0) - COMMON_GROUP.items.length;
  check(items >= 4, `${id} の確認リストが4項目以上（${items}）`);
  const firstOther = all.findIndex((g) => !g.bring);
  check(all.slice(firstOther).every((g) => !g.bring), `${id} は用意するものが先`);
  check(all.at(-1) === COMMON_GROUP, `${id} の最後はどの商材でも確かめること`);
  const keys = all.flatMap((g) => g.items.map((t) => checkKey(g.title, t)));
  check(new Set(keys).size === keys.length, `${id} の印が重ならない`);
  check(all.every((g) => g.items.every((t) => !/円|％|%/.test(t))), `${id} に金額や率を書かない`);
  check(f.sources.length > 0 && f.sources.every((s) => /^https?:\/\//.test(s.url) && /^\d{4}-\d{2}-\d{2}$/.test(s.checkedDate)), `${id} の出典に URL と確認日がある`);
}
check(Object.keys(FIBER_CONTRACT_CHECKLISTS).every((id) => fiberIds.includes(id)), "光回線の確認リストは光回線の商材だけ");

console.log(`契約の日の確認リスト: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

// ワードの「まず押さえる◯語」の選び方の確かめ
import { ESSENTIAL_MAX, ESSENTIAL_MIN, essentialWords, fieldProductCount } from "../src/lib/wordEssentials.ts";
import { WORDS } from "../src/data/trainingWords.ts";
import { FIELD_PRODUCTS, STUDY_FIELDS } from "../src/data/studyFields.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    console.error("NG:", name);
  }
};
const w = (id: string, products?: string[]) => ({ id, products });
const ids = (list: { id: string }[]) => list.map((x) => x.id).join(",");

// 数え方：そのジャンルの商材だけを数える。同じ商材が2回書いてあっても1つ
const F = ["a", "b", "c", "d"];
ok(fieldProductCount(w("x", ["a", "b", "z"]), new Set(F)) === 2, "ほかのジャンルの商材は数えない");
ok(fieldProductCount(w("x", ["a", "a"]), new Set(F)) === 1, "同じ商材は1つと数える");
ok(fieldProductCount(w("x"), new Set(F)) === 0, "商材のない言葉は0");

// 多い順。同じ数は今の並びのまま
const list = [w("w1", ["a"]), w("w2", ["a", "b", "c"]), w("w3", ["a", "b"]), w("w4", ["b", "c"]), w("w5", ["z"]), w("w6", ["a", "b", "c", "d"])];
ok(ids(essentialWords(list, F)) === "w6,w2,w3,w4,w1", "多い順・同じ数は今の並び・ジャンルに出てこない言葉は選ばない");

// 2つ以上の商材に出てくる言葉が多いときは 10 語まで
const many = Array.from({ length: 15 }, (_, i) => w(`m${i}`, ["a", "b"]));
ok(essentialWords(many, F).length === ESSENTIAL_MAX && essentialWords(many, F)[0].id === "m0", "多くても10語（先頭から）");
// 1つの商材にしか出てこない言葉は、6語に届くまでだけ入れる
const few = [w("t1", ["a", "b"]), w("t2", ["a", "b"]), ...Array.from({ length: 12 }, (_, i) => w(`s${i}`, ["a"]))];
ok(ids(essentialWords(few, F)) === "t1,t2,s0,s1,s2,s3", "2つ以上の言葉が少ないときは6語まで足す");
const eight = [...Array.from({ length: 8 }, (_, i) => w(`t${i}`, ["a", "c"])), ...Array.from({ length: 5 }, (_, i) => w(`s${i}`, ["a"]))];
ok(essentialWords(eight, F).length === 8, "2つ以上の言葉が8語なら8語（1つだけの言葉は足さない）");
// 言葉が少ないジャンルは、あるだけ
ok(ids(essentialWords([w("o1", ["a"]), w("o2", ["z"])], F)) === "o1" && essentialWords([], F).length === 0, "言葉が少ないときはあるだけ");

// 今のデータ：どのジャンルも 6〜10 語、重なりなし、そのジャンルの商材に出てくる言葉だけ、多い順
for (const f of STUDY_FIELDS) {
  const set = new Set(FIELD_PRODUCTS[f]);
  const e = essentialWords(WORDS, FIELD_PRODUCTS[f]);
  ok(e.length >= ESSENTIAL_MIN && e.length <= ESSENTIAL_MAX, `${f}：6〜10語（${e.length}語）`);
  ok(new Set(e.map((x) => x.id)).size === e.length, `${f}：同じ言葉を2回出さない`);
  ok(e.every((x) => fieldProductCount(x, set) > 0), `${f}：そのジャンルの商材に出てくる言葉だけ`);
  const counts = e.map((x) => fieldProductCount(x, set));
  ok(counts.every((n, i) => i === 0 || counts[i - 1] >= n), `${f}：多い順`);
  // 選ばれなかった言葉に、選ばれた最後の言葉より多く出てくるものはない
  const last = counts[counts.length - 1] ?? 0;
  const picked = new Set(e.map((x) => x.id));
  ok(WORDS.every((x) => picked.has(x.id) || fieldProductCount(x, set) <= last), `${f}：選ばれなかった言葉のほうが多いことはない`);
}

console.log(`wordEssentials: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

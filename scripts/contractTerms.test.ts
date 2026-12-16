// 更新・縛りの終わりの確かめ（形をそろえる・月の数え方・ホームに出すもの）
import { monthLabel, monthsLeftText, monthsUntil, normalizeTerms, renewalAlerts, renewalHint, termTitle, type ContractTerm } from "../src/lib/contractTerms.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

const t = (p: Partial<ContractTerm>): ContractTerm => ({
  id: p.id ?? "t1",
  kind: p.kind ?? "ours",
  product: p.product ?? "出前館",
  endMonth: p.endMonth ?? "2027-01",
  byUid: "u",
  byName: "名",
  createdAt: "2026-12-01T00:00:00Z",
  ...p,
});

// 形をそろえる
const n = normalizeTerms([
  { id: "a", kind: "theirs", product: "回線・ネット", company: " NTT ", endMonth: "2027-03", note: "" },
  { id: "b", endMonth: "2027-13" },
  { id: "c", endMonth: "2026-12", kind: "へん" },
  null,
  "x",
]);
check(n.length === 2, "壊れたものは外す");
check(n[0].id === "c" && n[0].kind === "ours", "近い順・知らない種類はうちの契約に");
check(n[1].company === "NTT" && n[1].note === undefined, "空白を落とす");
check(normalizeTerms(undefined).length === 0, "ないときは空");

// 月の数え方
check(monthsUntil("2026-12", "2026-12-16") === 0, "今月は0");
check(monthsUntil("2027-02", "2026-12-16") === 2, "年をまたぐ");
check(monthsUntil("2026-11", "2026-12-01") === -1, "先月は-1");
check(monthsLeftText(0) === "今月" && monthsLeftText(2) === "あと2か月" && monthsLeftText(-1) === "1か月過ぎた", "見せ方");
check(monthLabel("2027-03") === "2027年3月", "月の名前");
check(termTitle(t({ kind: "theirs", product: "電気・ガス", company: "九州電力" })) === "九州電力（電気・ガス）", "よその契約の名前");
check(termTitle(t({ kind: "theirs", product: "電気・ガス" })) === "電気・ガス", "会社名がないとき");

// ホームに出すもの
const stores = [
  { id: "s1", name: "寿司 さかえ", phone: "0921234567", ownerUid: "u", contractTerms: [t({ id: "a", endMonth: "2027-03" }), t({ id: "b", endMonth: "2027-04" })] },
  { id: "s2", name: "カフェ", ownerUid: "x", interviewerUid: "u", contractTerms: [t({ id: "c", kind: "theirs", endMonth: "2026-11" })] },
  { id: "s3", name: "焼肉", ownerUid: "x", contractTerms: [t({ id: "d", endMonth: "2026-12" })] },
  { id: "s4", name: "うどん", ownerUid: "u", contractTerms: [t({ id: "e", endMonth: "2026-10" }), t({ id: "f", endMonth: "2026-12" })] },
];
const a = renewalAlerts(stores, "u", "2026-12-16", new Set());
check(a.map((x) => x.key).join() === "s2:c,s4:f,s1:a", "自分のお店だけ・3か月先まで・1か月前に過ぎたものまで・近い順");
check(a[2].storePhone === "0921234567" && a[0].storePhone === undefined, "電話番号");
check(renewalAlerts(stores, "u", "2026-12-16", new Set(["s4:f"])).length === 2, "済は出さない");
check(renewalAlerts(stores, "u", "2027-01-05", new Set()).some((x) => x.key === "s1:b"), "4か月先は月が進むと出る");

// 話のきっかけに数字を書かない
for (const kind of ["ours", "theirs"] as const)
  for (const m of [-1, 0, 2]) check(!/[0-9０-９]/.test(renewalHint(t({ kind }), m)), `きっかけに数字がない ${kind} ${m}`);

console.log(`更新・縛りの終わり: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

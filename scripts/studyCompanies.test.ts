// 勉強の一覧の「会社ごとの並び」の確かめ
import { STUDY_COMPANIES, groupByCompany, orderByCompany, studyCompanyOf } from "../src/data/studyCompanies.ts";
import { FIELD_PRODUCTS } from "../src/data/studyFields.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    console.error("NG:", name);
  }
};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// 分け方：1つの商材は1つの会社だけ。どの id も研修の分野のどれかにある
const all = Object.values(STUDY_COMPANIES).flat();
ok(new Set(all).size === all.length, "同じ商材を2つの会社に入れない");
const known = new Set(Object.values(FIELD_PRODUCTS).flat());
ok(all.every((id) => known.has(id)), "会社の分け方の id は、どれも研修の商材");
ok(studyCompanyOf("prod-4-5") === "ドコモ" && studyCompanyOf("prod-4-1") === undefined, "会社の名前を引ける（無い商材は undefined）");

// 回線・ネット：同じ会社が続く。会社の順は最初に出てくる順、会社の中は今の並びのまま
const fiber = groupByCompany(FIELD_PRODUCTS["回線・ネット"]);
ok(
  same(fiber, [
    { company: "USEN", ids: ["prod-3-2", "prod-3-3"] },
    { company: null, ids: ["prod-4-1"] },
    { company: "TCOM光・TNC光", ids: ["prod-4-2", "prod-4-3", "prod-4-8", "prod-4-12"] },
    { company: "BBIQ", ids: ["prod-4-4", "prod-4-6"] },
    { company: "ドコモ", ids: ["prod-4-5", "prod-4-7", "prod-4-10", "prod-4-14"] },
    { company: "フレッツ光（NTT）", ids: ["prod-4-9", "prod-4-16"] },
    { company: "eo光", ids: ["prod-4-11", "prod-4-18"] },
    { company: null, ids: ["prod-4-13"] },
    { company: "ソフトバンク", ids: ["prod-4-15", "prod-4-17"] },
    { company: null, ids: ["prod-4-19"] },
  ]),
  "回線・ネットの並び",
);

// どのジャンルでも：商材は1つも欠けず・増えず、見出しのある会社は2つ以上
for (const [field, ids] of Object.entries(FIELD_PRODUCTS)) {
  const groups = groupByCompany(ids);
  const flat = groups.flatMap((g) => g.ids);
  ok(same([...flat].sort(), [...ids].sort()), `${field}：商材が欠けない・増えない`);
  ok(groups.every((g) => g.company === null || g.ids.length >= 2), `${field}：見出しは2つ以上ある会社だけ`);
  ok(groups.every((g, i) => i === 0 || g.company !== null || groups[i - 1].company !== null), `${field}：見出しなしのまとまりは続けて1つにする`);
  // 会社の中の並びは今のまま
  ok(
    groups.every((g) => g.company === null || same(g.ids, ids.filter((id) => studyCompanyOf(id) === g.company))),
    `${field}：会社の中の並びは今のまま`,
  );
  ok(same(orderByCompany(ids), flat), `${field}：見出しなしの並びも同じ順`);
}

// そのジャンルに1つしかない会社の商材は見出しなし（電気・ガスの U-POWER、ドコモ電気）
const elec = groupByCompany(FIELD_PRODUCTS["電気・ガス"]);
ok(same(elec[0], { company: null, ids: ["prod-3-1"] }) && elec[1].company === "エネパル", "電気・ガス：1つだけの会社は見出しなし");
ok(same(elec[2], { company: null, ids: ["prod-7-5", "prod-7-6"] }), "電気・ガス：1つだけの商材は続けて1つのまとまり");

ok(same(groupByCompany([]), []), "空のときは空");

console.log(`studyCompanies: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

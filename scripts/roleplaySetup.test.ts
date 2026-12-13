import { AUTO, allAutoPicks } from "../src/lib/roleplay.ts";
import {
  defaultRoleplaySetup,
  ownerPicksSummary,
  parseRoleplaySetup,
  roleplaySetupKey,
  roleplaySetupSummary,
  sceneSummary,
} from "../src/lib/roleplaySetup.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) passed++;
  else {
    failed++;
    console.error("NG:", label, info ?? "");
  }
}

ok("キーはユーザーごと", roleplaySetupKey("u1") === "gurupo_roleplay_setup_v1:u1");
ok("保存がなければ既定", JSON.stringify(parseRoleplaySetup(null, true)) === JSON.stringify(defaultRoleplaySetup(true)));
ok("壊れた値は既定", parseRoleplaySetup("{oops", true).scene === "interview");
const saved = parseRoleplaySetup(
  JSON.stringify({ scene: "phone", mode: "part", partStep: "explain", picks: { gender: "male", genre: "nope" }, voiceOn: false }),
  true
);
ok("場面を読む", saved.scene === "phone");
ok("段階を読む", saved.mode === "part" && saved.partStep === "explain");
ok("知っている選び方だけ読む", saved.picks.gender === "male" && saved.picks.genre === AUTO);
ok("読み上げオフを覚える", saved.voiceOn === false);
ok("読めない端末では読み上げオン を戻さない", parseRoleplaySetup(JSON.stringify({ voiceOn: true }), false).voiceOn === false);
ok("知らない場面は取材", parseRoleplaySetup(JSON.stringify({ scene: "x" }), true).scene === "interview");

ok("通しの要約", sceneSummary({ scene: "interview", mode: "full", partStep: "intro" }) === "取材・通し");
ok("部分の要約", sceneSummary({ scene: "interview", mode: "part", partStep: "interview" }).startsWith("取材・3"));
ok("場面だけの要約", sceneSummary({ scene: "cold", mode: "full", partStep: "intro" }) === "飛び込み");
ok("全部おまかせ", ownerPicksSummary(allAutoPicks()) === "全部おまかせ");
ok("一部だけ選ぶ", ownerPicksSummary({ ...allAutoPicks(), gender: "male" }).endsWith("ほかおまかせ"));
const sum = roleplaySetupSummary(defaultRoleplaySetup(true));
ok("要約は3つ", sum.map((x) => `${x.label}＝${x.value}`).join("／") === "場面＝取材・通し／お店の人＝全部おまかせ／読み上げ＝オン", sum);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

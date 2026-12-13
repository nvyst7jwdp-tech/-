import {
  MAX_REP_TURNS,
  ROLEPLAY_PERSONAS,
  buildFeedbackPrompt,
  buildOwnerPrompt,
  getPersona,
  parseFeedback,
  repTurnsLeft,
  speechTextOf,
  tidyOwnerReply,
  type RoleplayMessage,
} from "../src/lib/roleplay.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const product = { name: "出前館", summary: "デリバリー", targetFit: "配達を始めたいお店" };
const persona = getPersona("careful");
const hist: RoleplayMessage[] = [
  { role: "owner", text: persona.opening },
  { role: "rep", text: "出前館の掲載のご案内です" },
];

// 返事の整え方
ok("前置きの名前を外す", tidyOwnerReply("店長：はい、どうぞ。") === "はい、どうぞ。");
ok("かぎかっこを外す", tidyOwnerReply("「それは助かります。」") === "それは助かります。");
ok("記号を外す", !/[*#`]/.test(tidyOwnerReply("**はい**、`お願いします`。")));
ok("3文までに切る", tidyOwnerReply("一つ。二つ。三つ。四つ。五つ。") === "一つ。二つ。三つ。");
ok("長い返事は110字以内", tidyOwnerReply("あ".repeat(300)).length <= 110);
ok("空は空", tidyOwnerReply("  ") === "");

// 指示文
const op = buildOwnerPrompt({ product, persona, history: hist });
ok("相手役の指示に商材名", op.includes("出前館"));
ok("相手役の指示に会話", op.includes("営業：出前館の掲載のご案内です"));
ok("数字を言わせない決まり", op.includes("数字は自分から言わない"));
const fp = buildFeedbackPrompt({ product, persona, history: hist });
ok("フィードバックはJSON指定", fp.includes('"good"') && fp.includes('"nextLine"'));

// フィードバックの読み取り
const fb = parseFeedback('```json\n{"good":["結論から話せた"],"improve":["費用の聞き返しに答える","a","b","c"],"nextLine":"月額はお店ごとに違うので、資料でお見せします。"}\n```');
ok("フィードバックを読める", fb !== null && fb.good.length === 1);
ok("改善は3つまで", fb !== null && fb.improve.length === 3);
ok("壊れた JSON は null", parseFeedback("すみません、できません") === null);
ok("中身が空は null", parseFeedback('{"good":[],"improve":[],"nextLine":""}') === null);

// 回数・読み上げ
ok("最初は上限どおり", repTurnsLeft([{ role: "owner", text: "x" }]) === MAX_REP_TURNS);
ok("営業の発言ぶんだけ減る", repTurnsLeft(hist) === MAX_REP_TURNS - 1);
ok("0より下にならない", repTurnsLeft(Array.from({ length: 20 }, () => ({ role: "rep" as const, text: "a" }))) === 0);
ok("読み上げ用に記号を外す", speechTextOf("「はい…」（笑）") === "はい、 笑");
ok("タイプは3つ", ROLEPLAY_PERSONAS.length === 3);
ok("最初の一言に数字がない", ROLEPLAY_PERSONAS.every((p) => !/\d/.test(p.opening)));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

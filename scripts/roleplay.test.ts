import {
  AUTO,
  FULL_STEP_TURNS,
  OWNER_ISSUES,
  PART_STEP_TURNS,
  PROFILE_FIELDS,
  ROLEPLAY_STEPS,
  allAutoPicks,
  buildFeedbackPrompt,
  buildOwnerPrompt,
  checksIssue,
  parseFeedback,
  profileSummary,
  randomPicks,
  resolveProfile,
  speechTextOf,
  stepOpening,
  stepTurnsLeft,
  stepsOf,
  tidyOwnerReply,
  isOwnerSpeaker,
  maskPersonal,
  maskWordsOf,
  pickOwnerSamples,
  type OwnerProfile,
  type TalkSource,
  type RoleplayMessage,
} from "../src/lib/roleplay.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

// 返事の整え方
ok("前置きの名前を外す", tidyOwnerReply("店長：はい、どうぞ。") === "はい、どうぞ。");
ok("かぎかっこを外す", tidyOwnerReply("「それは助かります。」") === "それは助かります。");
ok("記号を外す", !/[*#`]/.test(tidyOwnerReply("**はい**、`お願いします`。")));
ok("3文までに切る", tidyOwnerReply("一つ。二つ。三つ。四つ。五つ。") === "一つ。二つ。三つ。");
ok("長い返事は110字以内", tidyOwnerReply("あ".repeat(300)).length <= 110);
ok("空は空", tidyOwnerReply("  ") === "");

// ステップ（撮影は抜く）
ok("ステップは4つ", ROLEPLAY_STEPS.length === 4);
ok("撮影（2）は入らない", ROLEPLAY_STEPS.every((s) => s.no !== 2 && !s.label.includes("撮影")));
ok("番号は1・3・4・5", ROLEPLAY_STEPS.map((s) => s.no).join() === "1,3,4,5");
ok("通しは全部", stepsOf("full", "explain").length === 4);
ok("部分は1つ", stepsOf("part", "explain").join() === "explain");

// オーナーの設定とランダム
let seed = 7;
const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
const r = randomPicks(rand);
ok("全部ランダムで全項目が決まる", PROFILE_FIELDS.every((f) => f.options.some((o) => o.id === r[f.key])));
const p0 = resolveProfile(allAutoPicks(), rand);
ok("おまかせは始めるときに決まる", PROFILE_FIELDS.every((f) => f.options.some((o) => o.id === p0[f.key])));
ok("お店の名前が付く", p0.storeName.length > 0);
const fixed = resolveProfile({ ...allAutoPicks(), age: "20s", thinking: "logic" }, rand);
ok("選んだ項目はそのまま", fixed.age === "20s" && fixed.thinking === "logic");
ok("AUTO は選択肢にない", PROFILE_FIELDS.every((f) => f.options.every((o) => o.id !== AUTO)));
ok("困りごとに合う商材のジャンルがある", OWNER_ISSUES.every((i) => i.productGenres.length > 0));
ok("いろいろ回してもこわれない", Array.from({ length: 200 }, () => resolveProfile(allAutoPicks())).every((p) => p.storeName && p.issue));

const profile: OwnerProfile = {
  storeName: "麺屋 こはく", genre: "ramen", age: "20s", career: "y1",
  tension: "quiet", thinking: "logic", temper: "careful", issue: "staff",
};
ok("人物の説明に困りごとを出さない", !profileSummary(profile).includes("人手"));
ok("人物の説明に年代と考え方", profileSummary(profile).includes("20代") && profileSummary(profile).includes("理系"));
ok("最初の一言はぐるポの人を迎える", stepOpening("intro", profile).includes("ぐるポ"));
ok("最初の一言に数字がない", ROLEPLAY_STEPS.every((s) => ["bright", "normal", "quiet"].every((t) => !/\d/.test(stepOpening(s.id, { ...profile, tension: t })))));

// 回数
const hist: RoleplayMessage[] = [
  { role: "owner", text: stepOpening("intro", profile), step: "intro" },
  { role: "rep", text: "本日はお時間いただきありがとうございます。ぐるポ担当の山田です。", step: "intro" },
];
ok("通しは1ステップ4回", stepTurnsLeft(hist, "intro", "full") === FULL_STEP_TURNS - 1);
ok("部分は6回", stepTurnsLeft(hist, "intro", "part") === PART_STEP_TURNS - 1);
ok("ほかのステップは減らない", stepTurnsLeft(hist, "interview", "full") === FULL_STEP_TURNS);

// 指示文
const op = buildOwnerPrompt({ profile, step: "interview", history: hist });
ok("相手役の指示に前提（取材を受ける）", op.includes("取材を受けると決めて"));
ok("相手役の指示に人物像", op.includes("20代") && op.includes("理系") && op.includes("麺屋 こはく"));
ok("相手役の指示に困りごと", op.includes("アルバイトが集まらず"));
ok("困りごとは自分から言わない", op.includes("自分から言わない"));
ok("相手役の指示にいまの場面", op.includes("3. インタビュー"));
ok("相手役の指示に会話とステップ", op.includes("（1. ぐるポについて）") && op.includes("営業：本日は"));
ok("金額を言わせない決まり", op.includes("金額・料金・割合などの数字は自分から言わない"));
const fp = buildFeedbackPrompt({ profile, steps: ["intro", "interview"], history: hist, fitProducts: ["ぐるポ"] });
ok("フィードバックはJSON指定", fp.includes('"good"') && fp.includes('"issueNote"'));
ok("フィードバックにゴールと困りごと", fp.includes("今日の流れ") && fp.includes("人手が足りない") && fp.includes("ぐるポ"));
ok("あいさつだけは困りごとを見ない", !checksIssue(["intro"]) && checksIssue(["future"]));

// フィードバックの読み取り
const fb = parseFeedback('```json\n{"good":["自己紹介ができた"],"improve":["困りごとを聞く","a","b","c"],"nextLine":"いまお店で困っていることはありますか？","issueNote":"人手の話を聞き出せた"}\n```');
ok("フィードバックを読める", fb !== null && fb.good.length === 1 && fb.issueNote === "人手の話を聞き出せた");
ok("改善は3つまで", fb !== null && fb.improve.length === 3);
ok("issueNote がなくても読める", parseFeedback('{"good":["a"],"improve":[],"nextLine":""}')?.issueNote === undefined);
ok("壊れた JSON は null", parseFeedback("すみません、できません") === null);
ok("中身が空は null", parseFeedback('{"good":[],"improve":[],"nextLine":""}') === null);
ok("読み上げ用に記号を外す", speechTextOf("「はい…」（笑）") === "はい、 笑");

// 本物の取材の話し方（伏せ字）
ok("お店の発言を見分ける", isOwnerSpeaker("お店") && isOwnerSpeaker("オーナー") && !isOwnerSpeaker("営業") && !isOwnerSpeaker("取材担当"));
const srcs: TalkSource[] = [
  { storeName: "炭火焼鳥 とりまる", names: ["山田太郎"], turns: [
    { speaker: "営業", text: "本日はありがとうございます。ぐるポの山田です。" },
    { speaker: "お店", text: "とりまるは親父の代からやってて、もう三十年くらいですわ。" },
    { speaker: "お店", text: "電話は 092-123-4567 で、福岡市中央区大名2丁目です。" },
    { speaker: "お店", text: "はい。" },
  ] },
  { storeName: "カフェ ソラノ", turns: [
    { speaker: "オーナー", text: "田中さんに紹介してもらって、お客さんも増えたんですよ、ほんまに。" },
    { speaker: "オーナー", text: "インスタは @sorano_cafe でやってます、たまにですけど。" },
  ] },
];
const words = maskWordsOf(srcs);
ok("店名の一部も伏せる", words.includes("とりまる") && words.includes("ソラノ"));
const m1 = maskPersonal("とりまるは親父の代から", words);
ok("店名を伏せる", !m1.includes("とりまる") && m1.includes("◯◯"));
ok("電話番号を伏せる", !/\d{3}-\d{3}/.test(maskPersonal("電話は 092-123-4567 です")));
ok("住所を伏せる", !maskPersonal("福岡市中央区大名2丁目です").includes("中央区"));
ok("アカウントを伏せる", !maskPersonal("インスタは @sorano_cafe で").includes("sorano"));
ok("人の名前（さん）を伏せる", maskPersonal("田中さんに紹介").startsWith("◯◯さん"));
ok("お客さんは伏せない", maskPersonal("お客さんも増えた").includes("お客さん"));
ok("営業の名前を伏せる", !maskPersonal("山田太郎です", words).includes("山田太郎"));
let sd = 3;
const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
const smp = pickOwnerSamples(srcs, 6, rnd);
ok("お店の発言だけを選ぶ", smp.length > 0 && smp.every((x) => !x.includes("ぐるポの")));
ok("短すぎる発言は使わない", !smp.includes("はい。"));
ok("選んだ文に店名・番号・アカウントがない", smp.every((x) => !/とりまる|ソラノ|092|sorano|田中/.test(x)), smp);
ok("上限を守る", pickOwnerSamples(srcs, 1, rnd).length === 1);
ok("文字起こしがなければ空", pickOwnerSamples([]).length === 0);
const op2 = buildOwnerPrompt({ profile, step: "intro", history: hist, samples: ["親父の代からやってて、もう長いですわ。"] });
ok("指示に参考の話し方", op2.includes("本物の取材") && op2.includes("親父の代から") && op2.includes("中身（料理・出来事・人）はまねせず"));
ok("参考がないときは出さない", !buildOwnerPrompt({ profile, step: "intro", history: hist }).includes("本物の取材"));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

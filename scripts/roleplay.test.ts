import {
  AUTO,
  OWNER_ISSUES,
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
  stepsOf,
  tidyOwnerReply,
  isOwnerSpeaker,
  maskPersonal,
  maskWordsOf,
  pickOwnerSamples,
  pickTalkExchanges,
  dropRepeatedGreeting,
  type OwnerProfile,
  type TalkSource,
  type RoleplayMessage,
  ROLEPLAY_CHECKS,
  DEFAULT_DONTS,
  checksYes,
  evidenceInTalk,
  getStep,
  parseChecks,
  stepLabel,
  OWNER_PROMPT_HISTORY,
  splitSpeakable,
  stepTurnsUsed,
  voiceStyleOf,
  trainingPackLines,
} from "../src/lib/roleplay.ts";
import { stripNumbers, trainingPackOf } from "../src/lib/roleplayTraining.ts";
import {
  ROLEPLAY_HISTORY_MAX,
  addRoleplayRecord,
  loadRoleplayHistory,
  roleplayHistoryKey,
  summarizeRoleplayHistory,
  type KeyValueStore,
} from "../src/lib/roleplayHistory.ts";
import { DEMAECAN_DECK } from "../src/data/trainingDeckDemaecan.ts";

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
  storeName: "麺屋 こはく", genre: "ramen", gender: "male", age: "20s", career: "y1",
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
ok("そのステップで話した回数", stepTurnsUsed(hist, "intro") === 1 && stepTurnsUsed(hist, "interview") === 0);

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

// 本物の取材のやり取り（営業→お店）
const exSrc: TalkSource[] = [
  { storeName: "麺屋 とりまる", turns: [
    { speaker: "営業", text: "本日はお時間ありがとうございます、ぐるポの山田です。" },
    { speaker: "お店", text: "ああ、どうもどうも。とりまるの店主です、狭いとこですけど。" },
    { speaker: "営業", text: "お店を始めたきっかけを教えてください。" },
    { speaker: "お店", text: "親父がラーメン好きでね、それで自分もって感じですわ。" },
    { speaker: "営業", text: "掲載の流れをご説明しますね。" },
    { speaker: "お店", text: "うん、写真はこっちで選べるんですか？" },
    { speaker: "営業", text: "最後に今後のご提案です。" },
    { speaker: "お店", text: "平日の夜がほんま空いてるんで、そこはなんとかしたいね。" },
  ] },
];
const exIntro = pickTalkExchanges(exSrc, "intro", 1, rnd);
ok("やり取りは営業→店の形", exIntro.length === 1 && exIntro[0].startsWith("営業「") && exIntro[0].includes("→ 店の人「"), exIntro);
ok("あいさつはあいさつの所から", exIntro[0].includes("狭いとこ"), exIntro);
ok("今後は後ろの所から", pickTalkExchanges(exSrc, "future", 1, rnd)[0].includes("平日の夜"));
ok("やり取りも伏せ字", pickTalkExchanges(exSrc, "interview", 6, rnd).every((x) => !/とりまる|山田/.test(x)));
ok("足りなければほかの所から足す", pickTalkExchanges(exSrc, "intro", 4, rnd).length === 4);
ok("お店の発言が続くだけでは使わない", pickTalkExchanges([srcs[1]], "intro", 6, rnd).length === 0);
const greetHist: RoleplayMessage[] = [{ role: "owner", text: "今日はよろしくお願いします。" }];
ok("2回目のよろしくを外す", dropRepeatedGreeting("あ、はい、どうぞ中へ。よろしくお願いします。", greetHist) === "あ、はい、どうぞ中へ。");
ok("最初のあいさつは残す", dropRepeatedGreeting("よろしくお願いします。", []) === "よろしくお願いします。");
ok("よろしくだけなら残す", dropRepeatedGreeting("よろしくお願いします。", greetHist) === "よろしくお願いします。");
ok("文の途中のよろしくは残す", dropRepeatedGreeting("写真はよろしくお願いしますね、自信あるんで。", greetHist).includes("自信"));
const op3 = buildOwnerPrompt({ profile, step: "intro", history: hist });
ok("指示：緊張しない", op3.includes("おどおどする") && op3.includes("最初の1回だけ"));

// 研修の中身の取り出し
ok("数字を伏せる", !/[0-9０-９]/.test(stripNumbers("月2,000円（税抜）と10%＋25%、1年の自動更新")));
ok("かぎかっこを外す", stripNumbers("「注文が入らなかったら赤字？」") === "注文が入らなかったら赤字？");
const deckPack = trainingPackOf({
  productName: "出前館",
  faqCounters: [{ question: "「途中で辞めたくなったら違約金はかかりますか？」" }, { question: "タブレットは何台いりますか？" }],
  cautions: ["専用LTEタブレット必須（スマホ不可）", "ピークの調理遅延は低評価につながる"],
  deckBlocks: DEMAECAN_DECK.chapters.flatMap((c) => c.blocks),
});
ok("資料型から断り文句が取れる", deckPack !== null && deckPack.objections.some((x) => x.includes("赤字")));
ok("資料型から言ってはいけないことが取れる", deckPack !== null && deckPack.donts.some((x) => x.includes("一番安い")));
ok("各5件まで", deckPack !== null && [deckPack.objections, deckPack.concerns, deckPack.faqs, deckPack.donts].every((l) => l.length <= 5));
ok("取り出した中身に数字がない", deckPack !== null && [...deckPack.objections, ...deckPack.concerns, ...deckPack.faqs, ...deckPack.donts].every((x) => !/[0-9０-９]/.test(x)));
const oldPack = trainingPackOf({
  productName: "テスト光",
  faqCounters: [{ question: "「工事は面倒じゃないですか？」" }, { question: "「いまの回線と何が違うの？」" }],
  cautions: ["建物によって引けないことがある"],
});
ok("資料型がなくても今までのデータから取れる", oldPack !== null && oldPack.objections.length === 1 && oldPack.faqs.length === 1 && oldPack.concerns.length === 1);
ok("資料型がなければ言ってはいけないことは空", oldPack !== null && oldPack.donts.length === 0);
ok("何もない商材は null", trainingPackOf({ productName: "なし" }) === null);
const opT = buildOwnerPrompt({ profile, step: "future", history: hist, training: deckPack });
ok("相手役の指示に研修の断り文句", opT.includes("言いそうな断り文句") && opT.includes("赤字"));
ok("相手役の研修の行に数字がない", !/[0-9０-９]/.test(trainingPackLines(deckPack).join("")));
ok("研修の中身がなければ今までどおり", !buildOwnerPrompt({ profile, step: "future", history: hist }).includes("言いそうな断り文句"));

// 採点の基準
ok("基準は4つ", ROLEPLAY_CHECKS.length === 4);
const fpT = buildFeedbackPrompt({ profile, steps: ["future"], history: hist, fitProducts: ["出前館"], training: deckPack });
ok("フィードバックに基準と研修の言ってはいけないこと", fpT.includes('"checks"') && fpT.includes("一番安い") && fpT.includes("concern"));
ok("研修になければ共通の言ってはいけないこと", fp.includes(DEFAULT_DONTS[0]));
const reps = ["本日はお時間いただきありがとうございます。ぐるポ担当の山田です。", "では来週の火曜に資料を持ってうかがってもいいですか？"];
ok("根拠が会話にある", evidenceInTalk("ぐるポ担当の山田です", reps));
ok("言いかえた根拠は会話にない", !evidenceInTalk("費用は一切かかりません", reps));
const checks = parseChecks(
  [
    { id: "purpose", ok: true, evidence: "ぐるポ担当の山田です" },
    { id: "concern", ok: true, evidence: "費用は一切かかりません" },
    { id: "dont", ok: true, evidence: "" },
    { id: "next", ok: true, evidence: "来週の火曜に資料を持ってうかがってもいいですか" },
  ],
  reps
);
ok("基準を読める", checks !== undefined && checks.length === 4);
ok("会話にない根拠の『はい』は『いいえ』にする", checks?.find((c) => c.id === "concern")?.ok === false && checks?.find((c) => c.id === "concern")?.evidence === "");
ok("言ってはいけないことは、言っていなければ はい", checks?.find((c) => c.id === "dont")?.ok === true);
ok("はいの数", checksYes(checks) === 3);
ok("基準が欠けたら読まない", parseChecks([{ id: "purpose", ok: true, evidence: "" }]) === undefined);
const fbC = parseFeedback(JSON.stringify({ checks: [
  { id: "purpose", ok: true, evidence: "ぐるポ担当の山田です" }, { id: "concern", ok: false, evidence: "" },
  { id: "dont", ok: true, evidence: "" }, { id: "next", ok: true, evidence: "資料を持ってうかがってもいいですか" },
], good: ["名乗れた"], improve: ["気にすることに答える"], nextLine: "ご心配の点からお答えしますね。" }), reps);
ok("フィードバックに基準が入る", fbC?.checks?.length === 4 && checksYes(fbC?.checks) === 3);
ok("基準がない古い形も読める", parseFeedback('{"good":["a"],"improve":["b"],"nextLine":"c"}')?.checks === undefined);

// 場面
ok("場面ごとの最初の一言（電話は店名を名乗る）", stepOpening("phone", profile).includes("麺屋 こはく"));
ok("場面の最初の一言に数字がない", (["cold", "phone", "revisit"] as const).every((sc) => ["bright", "normal", "quiet"].every((t) => !/\d/.test(stepOpening(sc, { ...profile, tension: t })))));
ok("取材以外の場面は1つ", stepsOf("full", "intro", "cold").join() === "cold");
ok("場面の名前に番号を付けない", stepLabel("revisit") === "アポのあとの再訪問" && stepLabel("explain") === "4. ぐるポの説明");
const opC = buildOwnerPrompt({ profile, step: "cold", history: [{ role: "owner", text: stepOpening("cold", profile), step: "cold" }] });
ok("飛び込みの指示に状況の一文", opC.includes(getStep("cold").scene) && !opC.includes("取材を受けること自体は断らない"));
ok("場面の状況の一文に数字がない", (["cold", "phone", "revisit"] as const).every((sc) => !/\d/.test(getStep(sc).scene)));

// 練習の記録
const mem = new Map<string, string>();
const store: KeyValueStore = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
ok("記録が0件のとき", loadRoleplayHistory("u1", store).length === 0 && summarizeRoleplayHistory([]).count === 0);
for (let i = 0; i < 35; i++) {
  addRoleplayRecord("u1", {
    at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(), product: "出前館", type: "飛び込み・ラーメン",
    yes: i % 5, checks: { purpose: true, concern: i % 2 === 0, dont: true, next: false }, improve: `改善 ${i}`,
  }, store);
}
const list = loadRoleplayHistory("u1", store);
ok("直近30件だけ残す", list.length === ROLEPLAY_HISTORY_MAX);
ok("新しい順", list[0].improve === "改善 34");
ok("ユーザーごとのキー", roleplayHistoryKey("u1") === "gurupo_roleplay_history_v1:u1" && mem.has("gurupo_roleplay_history_v1:u1") && loadRoleplayHistory("u2", store).length === 0);
ok("会話の本文は保存しない", !mem.get("gurupo_roleplay_history_v1:u1")!.includes("営業："));
const sum = summarizeRoleplayHistory(list);
ok("直近5回のはいの数", sum.recentYes.join() === "4,3,2,1,0");
ok("基準ごとの達成率", sum.rates.purpose === 100 && sum.rates.next === 0 && sum.rates.concern === 50);
mem.set("gurupo_roleplay_history_v1:u3", "こわれた");
ok("壊れた記録は空", loadRoleplayHistory("u3", store).length === 0);

// 回数の上限なし・長い会話でも指示は短く
const longHist: RoleplayMessage[] = Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? "rep" as const : "owner" as const, text: `発言${i}です`, step: "interview" as const }));
const opL = buildOwnerPrompt({ profile, step: "interview", history: longHist });
ok("相手役には新しい会話だけ渡す", opL.includes("発言39です") && !opL.includes("発言3です") && opL.includes("新しいところだけ"));
ok("渡す数", OWNER_PROMPT_HISTORY === 16);
ok("テンポよく・相づち", opL.includes("テンポよく") && opL.includes("相づち"));

// 性別と声
ok("性別を選べる", PROFILE_FIELDS.some((f) => f.key === "gender") && allAutoPicks().gender === AUTO);
ok("人物像に性別", op.includes("性別：男性"));
const vMaleQuiet = voiceStyleOf({ ...profile, gender: "male", tension: "quiet", age: "60s", temper: "careful" });
const vFemaleBright = voiceStyleOf({ ...profile, gender: "female", tension: "bright", age: "20s", temper: "hasty" });
ok("男性・口数少なめ・60代はゆっくり低め", vMaleQuiet.gender === "male" && vMaleQuiet.rate < 1 && vMaleQuiet.pitch < 0.9);
ok("女性・明るい・20代・せっかちは速く高め", vFemaleBright.gender === "female" && vFemaleBright.rate > 1.2 && vFemaleBright.pitch > 1.2);
ok("速さと高さは決まった範囲", [vMaleQuiet, vFemaleBright].every((v) => v.rate >= 0.8 && v.rate <= 1.35 && v.pitch >= 0.6 && v.pitch <= 1.5));
const sp = splitSpeakable("はい、どうぞ。いやぁ、こういうの初め");
ok("届いた文から読む", sp.done.join("|") === "はい、どうぞ。" && sp.rest === "いやぁ、こういうの初め");
ok("文がまだなければ読まない", splitSpeakable("えーと").done.length === 0);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

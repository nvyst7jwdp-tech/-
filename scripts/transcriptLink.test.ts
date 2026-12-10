import {
  parseSourceLinkData,
  readSourceRefs,
  buildDisplaySegments,
  findSourceSegments,
  guessSourceSegments,
  normalizeSpeaker,
} from "../src/lib/transcriptLink.ts";

let passed = 0;
let failed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log("ok ", name);
  } catch (e) {
    failed += 1;
    console.error("NG ", name, e instanceof Error ? e.message : e);
  }
}
function eq<T>(a: T, b: T, msg?: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(`${msg ?? "eq"}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
  }
}

const transcript =
  "今日はよろしくお願いします。お店を始めたきっかけを教えてください。スパイスカレーにはまって、毎月の給料をほとんど食べ歩きに使っていました。それで自分で作り始めたんです。";

test("話し手の名前を営業・お店にそろえる", () => {
  eq(normalizeSpeaker("取材担当"), "営業");
  eq(normalizeSpeaker("オーナー"), "お店");
  eq(normalizeSpeaker("お店"), "お店");
  eq(normalizeSpeaker("話者1"), "話者1");
});

test("Claude の答えから会話と結びつきを読む（no は1から）", () => {
  const link = parseSourceLinkData(
    {
      transcriptTurns: [
        { no: 1, speaker: "営業", text: "今日はよろしくお願いします。お店を始めたきっかけを教えてください。" },
        { no: 2, speaker: "お店", text: "スパイスカレーにはまって、毎月の給料をほとんど食べ歩きに使っていました。それで自分で作り始めたんです。" },
      ],
      sources: { summaryPoints: [[2], [1, 2]], outPoints: [[]], tasks: [[], [9]] },
    },
    transcript
  );
  if (!link) throw new Error("null");
  eq(link.turns.length, 2);
  eq(link.turns[1].speaker, "お店");
  eq(link.refs, [
    { section: "summary", index: 0, turns: [1] },
    { section: "summary", index: 1, turns: [0, 1] },
  ]);
});

test("会話が大きく省かれていたら使わない", () => {
  const link = parseSourceLinkData(
    { transcriptTurns: [{ no: 1, speaker: "お店", text: "スパイスカレーにはまった" }], sources: {} },
    transcript
  );
  eq(link, null);
});

test("transcriptTurns が無ければ null", () => {
  eq(parseSourceLinkData({ summaryPoints: [] }, transcript), null);
});

test("保存した結びつきの形が違うものは捨てる", () => {
  eq(readSourceRefs([{ section: "summary", index: 0, turns: [1] }, { section: "x", index: 0, turns: [1] }, { section: "out", index: 1, turns: [] }]), [
    { section: "summary", index: 0, turns: [1] },
  ]);
  eq(readSourceRefs(undefined), undefined);
});

test("行の頭に話し手がある文字起こしを分ける", () => {
  const r = buildDisplaySegments({
    turns: [],
    transcript: "営業：こんにちは\nお店：どうも\n続きの話\n営業：ありがとうございます",
  });
  eq(r.hasSpeakers, true);
  eq(r.segments.map((x) => x.speaker), ["営業", "お店", "営業"]);
  eq(r.segments[1].text, "どうも\n続きの話");
});

test("話し手が無い文字起こしは文のまとまりにする", () => {
  const r = buildDisplaySegments({ turns: [], transcript: transcript.repeat(3) });
  eq(r.hasSpeakers, false);
  if (r.segments.length < 2) throw new Error("まとまりが少なすぎる");
  eq(r.segments.map((x) => x.text).join(""), transcript.repeat(3));
});

test("保存した結びつきがあればそれを使い、無い項目は空", () => {
  const segments = buildDisplaySegments({ turns: [{ speaker: "営業", text: "a" }, { speaker: "お店", text: "b" }], transcript: "" }).segments;
  const refs = [{ section: "summary" as const, index: 0, turns: [1] }];
  eq(findSourceSegments({ section: "summary", index: 0, itemText: "x", refs, segments }), { turns: [1], guessed: false });
  eq(findSourceSegments({ section: "out", index: 0, itemText: "x", refs, segments }), { turns: [], guessed: false });
});

test("結びつきが無い記録は似ている会話を推し量る", () => {
  const segments = buildDisplaySegments({ turns: [], transcript: transcript.repeat(1) + "\nお米は独自にブレンドしてもらっています。牛すじは国産です。" }).segments;
  const r = findSourceSegments({
    section: "summary",
    index: 0,
    itemText: "素材へのこだわり：牛すじは国産、お米は独自にブレンドしてもらっている",
    refs: undefined,
    segments,
  });
  eq(r.guessed, true);
  eq(r.turns, [segments.length - 1]);
});

test("似ていなければ何も出さない", () => {
  eq(guessSourceSegments("まったく関係のない内容の項目です", [{ speaker: "", text: transcript }]), []);
});

console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed > 0) process.exit(1);

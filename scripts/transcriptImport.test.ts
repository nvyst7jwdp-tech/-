/**
 * 文字起こし取り込み（gurupo-transcript）のテスト。
 * Gemini と Firestore は呼ばず、fetch を差し替えて「テキストで解析する経路」を確かめる。
 */
import {
  TRANSCRIPT_MAX_CHARS,
  TRANSCRIPT_MIN_CHARS,
  checkTranscriptText,
  countTranscriptChars,
  isTranscriptTextFile,
} from "../src/lib/transcriptImport.ts";
import { analyzeDirectlyWithGeminiClient } from "../src/services/recordingService.ts";

let passed = 0;
let failed = 0;
function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log("ok ", name);
    })
    .catch((e) => {
      failed += 1;
      console.error("NG ", name, e instanceof Error ? e.message : e);
    });
}
function assert(cond: unknown, msg = "assert"): asserts cond {
  if (!cond) throw new Error(msg);
}

const sample = [
  "【取材担当】本日はお時間をいただきありがとうございます。まず、お店のこれまでの歩みを教えていただけますか？",
  "【オーナー】十年前に夫婦で始めました。地元の野菜を使ったランチが人気です。",
  "【取材担当】集客で困っていることはありますか？",
  "【オーナー】夜のお客さんが少なくて、SNSでの発信も手が回っていません。",
  "【取材担当】ぐるポに掲載すると、記事と写真でお店のこだわりを届けられます。",
].join("\n");

await test("空・短すぎる文字起こしは断る", () => {
  const empty = checkTranscriptText("   \n\n ");
  assert(!empty.ok && empty.message.includes("空"), "空を断る");
  const short = checkTranscriptText("【オーナー】はい。");
  assert(!short.ok && short.message.includes("短すぎ"), "短すぎを断る");
});

await test("十分な長さなら受け付け、改行とBOMをそろえる", () => {
  const r = checkTranscriptText("\uFEFF" + sample.replace(/\n/g, "\r\n") + "\n\n");
  assert(r.ok, "受け付ける");
  if (r.ok) {
    assert(!r.text.includes("\r"), "CRLFをLFに");
    assert(!r.text.startsWith("\uFEFF"), "BOMを除く");
    assert(r.charCount >= TRANSCRIPT_MIN_CHARS, "文字数");
  }
});

await test("長すぎる文字起こしは断る", () => {
  const r = checkTranscriptText("あ".repeat(TRANSCRIPT_MAX_CHARS + 1));
  assert(!r.ok && r.message.includes("長すぎ"), "長すぎを断る");
});

await test("テキストファイルの判定", () => {
  assert(isTranscriptTextFile({ name: "取材.txt", type: "" }), "txt");
  assert(isTranscriptTextFile({ name: "memo.MD", type: "" }), "md");
  assert(isTranscriptTextFile({ name: "noext", type: "text/plain" }), "拡張子なし text/plain");
  assert(!isTranscriptTextFile({ name: "voice.m4a", type: "audio/mp4" }), "音声は断る");
  assert(!isTranscriptTextFile({ name: "doc.pdf", type: "application/pdf" }), "PDFは断る");
  assert(countTranscriptChars("あ い\nう") === 3, "空白を除いて数える");
});

type Call = { url: string; body: { contents?: { parts?: Record<string, unknown>[] }[] } };

function installFetchMock(responseJson: unknown) {
  const calls: Call[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    let body: Call["body"] = {};
    try {
      body = init?.body ? JSON.parse(String(init.body)) : {};
    } catch {
      body = {};
    }
    calls.push({ url, body });
    return new Response(JSON.stringify(responseJson), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }) as typeof fetch;
  return {
    calls,
    restore: () => {
      globalThis.fetch = original;
    },
  };
}

const geminiOk = {
  candidates: [
    {
      finishReason: "STOP",
      content: {
        parts: [
          {
            text: JSON.stringify({
              transcriptTurns: [
                { speaker: "取材担当", text: "集客で困っていることはありますか？", tags: [] },
                { speaker: "オーナー", text: "夜のお客さんが少なくて。", tags: ["要点"] },
              ],
              summaryPoints: ["夜の集客が課題"],
              productProposals: [],
              tasks: [],
              outPoints: [],
              feedback: { goodPoints: [], improvements: [], nextAdvice: "" },
            }),
          },
        ],
      },
    },
  ],
};

await test("文字起こしは音声を送らず、テキストとして1回だけ解析する", async () => {
  const mock = installFetchMock(geminiOk);
  try {
    const result = await analyzeDirectlyWithGeminiClient({
      audioParts: [],
      transcriptText: sample,
      title: "テスト店 取材（全体）",
      storeName: "テスト店",
      speakerName: "担当",
      recordingType: "full",
      mimeType: "",
    });
    const gen = mock.calls.filter((c) => c.url.includes(":generateContent"));
    assert(gen.length === 1, `generateContent は1回（実際 ${gen.length}）`);
    assert(!mock.calls.some((c) => c.url.includes("/upload/")), "Files API へ音声を上げない");
    const parts = gen[0].body.contents?.[0]?.parts ?? [];
    assert(parts.length === 2, `parts は文字起こし＋プロンプトの2つ（実際 ${parts.length}）`);
    assert(!parts.some((p) => "inlineData" in p || "fileData" in p), "音声データは含めない");
    const texts = parts.map((p) => String(p.text ?? ""));
    assert(texts[0].includes("【取材の文字起こし（テキスト）】"), "先頭が文字起こし");
    assert(texts[0].includes("夜のお客さんが少なくて"), "文字起こし本文が入る");
    assert(texts[1].includes("以下の取材の文字起こし"), "プロンプトは文字起こし向け");
    assert(!texts[1].includes("添付の音声"), "音声向けの文言は出さない");
    assert(texts[1].includes("【商材マスタ（ぐるポ掲載除く）】"), "同じ出力ルール・商材マスタを使う");
    assert(Array.isArray(result.summaryPoints) && result.summaryPoints[0] === "夜の集客が課題", "結果を読む");
  } finally {
    mock.restore();
  }
});

await test("音声の解析はこれまでどおり音声向けの文言のまま", async () => {
  const mock = installFetchMock(geminiOk);
  try {
    await analyzeDirectlyWithGeminiClient({
      audioParts: [{ base64Audio: "AAAA", mimeType: "audio/webm" }],
      title: "テスト店 取材（全体）",
      speakerName: "担当",
      recordingType: "full",
      mimeType: "audio/webm",
    });
    const gen = mock.calls.filter((c) => c.url.includes(":generateContent"));
    assert(gen.length === 1, "1回");
    const parts = gen[0].body.contents?.[0]?.parts ?? [];
    assert(parts.some((p) => "inlineData" in p), "音声を inlineData で送る");
    const promptText = parts.map((p) => String(p.text ?? "")).join("\n");
    assert(promptText.includes("添付の音声"), "音声向けの文言");
    assert(!promptText.includes("以下の取材の文字起こし"), "文字起こし向けの文言は出さない");
  } finally {
    mock.restore();
  }
});

console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

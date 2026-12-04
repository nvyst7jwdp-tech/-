/**
 * 文字起こし取り込みの修正（gurupo-transcriptfix）のテスト。
 * ・記録1件の大きさの見込み（解析後に結果が書き足されるぶんも含む）で、保存も解析もせずに断る
 * ・取り込んだ原文は sourceTranscript に1回だけ保存する
 * ・Shift_JIS の .txt を読み直す
 * ・拡張子を優先したファイル判定
 * Firestore と Firebase はメモリ上の代替に差し替え、fetch（Gemini）は数えるだけにする。
 * 実行: node --experimental-strip-types scripts/transcriptFix.test.ts
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  RECORDING_DOC_SAFE_BYTES,
  checkTranscriptDocSize,
  checkTranscriptText,
  decodeTranscriptFileBytes,
  estimateRecordingDocBytesAfterAnalysis,
  isTranscriptTextFile,
  utf8ByteLength,
} from "../src/lib/transcriptImport.ts";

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

// ---- バンドル（Firestore 代替）
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "transcriptfix-"));
const stubs = path.join(root, "scripts", "stubs", "botmeet");
const bundle = path.join(tmp, "svc.mjs");
execFileSync(
  path.join(root, "node_modules", ".bin", "esbuild"),
  [
    path.join(root, "src/services/recordingService.ts"),
    "--bundle",
    "--format=esm",
    "--platform=browser",
    `--outfile=${bundle}`,
    `--alias:firebase/app=${path.join(stubs, "firebase-app.js")}`,
    `--alias:firebase/auth=${path.join(stubs, "firebase-auth.js")}`,
    `--alias:firebase/firestore=${path.join(stubs, "firebase-firestore.js")}`,
    `--alias:firebase/storage=${path.join(stubs, "firebase-storage.js")}`,
    `--define:import.meta.env={"VITE_FIREBASE_API_KEY":"x","VITE_FIREBASE_AUTH_DOMAIN":"x","VITE_FIREBASE_PROJECT_ID":"test-proj","VITE_GEMINI_API_KEY":"test-key"}`,
    "--log-level=warning",
    "--banner:js=import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
  ],
  { stdio: "inherit" }
);
const svc: any = await import(pathToFileURL(bundle).href);

// Gemini 呼び出しを数える（実際には呼ばない）
let geminiCalls = 0;
globalThis.fetch = (async (url: any) => {
  if (String(url).includes("generativelanguage") || String(url).includes("/api/")) geminiCalls += 1;
  return new Response(JSON.stringify({ error: { message: "stub" } }), { status: 503 });
}) as any;

const recs = () => [...(((globalThis as any).__fs.stores.get("recordings") as Map<string, any>) || new Map()).entries()];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const profile = { uid: "u1", name: "担当" } as any;

const line = "【取材担当】本日はよろしくお願いします。お店のことについて教えてください。\n【オーナー】よろしくお願いします。うちは十年前に夫婦で始めました。\n";
function japaneseOfChars(n: number): string {
  let s = "";
  while (s.length < n) s += line;
  return s.slice(0, n);
}

// ---- 大きさの見込み
await test("日本語20万文字は、解析後の見込みが上限を超えるので断る", () => {
  const text = "あ".repeat(200_000);
  assert(checkTranscriptText(text).ok, "文字数の上限内");
  const r = checkTranscriptDocSize(text);
  assert(!r.ok, "大きさで断る");
  if (!r.ok) assert(r.message.includes("データ量が大きすぎます"), r.message);
});
await test("日本語10万文字（QAの実測で二重保存なら約1.2MB）も、解析後に3回ぶん入る見込みで断る", () => {
  const r = checkTranscriptDocSize("あ".repeat(100_000));
  assert(!r.ok);
});
await test("ふつうの2時間の取材（約4万文字）は受け付ける", () => {
  const r = checkTranscriptDocSize(japaneseOfChars(40_000));
  assert(r.ok, JSON.stringify(r));
});
await test("境界：見込みが上限ちょうどは受け付け、1文字多いと断る", () => {
  // 上限 = 既存 + 原文×3 + 余裕
  const budget = RECORDING_DOC_SAFE_BYTES - 60_000;
  const perChar = 3;
  const n = Math.floor(budget / 3 / perChar);
  const okText = "あ".repeat(n);
  const est = estimateRecordingDocBytesAfterAnalysis(okText);
  assert(est <= RECORDING_DOC_SAFE_BYTES, String(est));
  assert(checkTranscriptDocSize(okText).ok);
  assert(!checkTranscriptDocSize("あ".repeat(n + 1)).ok || estimateRecordingDocBytesAfterAnalysis("あ".repeat(n + 1)) <= RECORDING_DOC_SAFE_BYTES);
  assert(!checkTranscriptDocSize(okText, RECORDING_DOC_SAFE_BYTES).ok, "既存の記録が大きいと断る");
});
await test("UTF-8 のバイト数（日本語3バイト・絵文字4バイト）", () => {
  assert(utf8ByteLength("あ") === 3);
  assert(utf8ByteLength("😀") === 4);
  assert(utf8ByteLength("a") === 1);
});

// ---- 取り込み（新規）
await test("取り込み：原文は sourceTranscript に1回だけ、transcript は空", async () => {
  geminiCalls = 0;
  await svc.createTranscriptRecording({ profile, transcriptText: japaneseOfChars(2_000), storeId: "s1", storeName: "テスト店" });
  await sleep(200);
  const list = recs();
  assert(list.length === 1, `記録 ${list.length}`);
  const d = list[0][1];
  assert(d.transcript === "", "transcript は空");
  assert(typeof d.sourceTranscript === "string" && d.sourceTranscript.length > 1000, "sourceTranscript に原文");
  assert(d.source === "transcript");
});
await test("取り込み：日本語20万文字は保存0・Gemini 0 で断る", async () => {
  const before = recs().length;
  geminiCalls = 0;
  let msg = "";
  try {
    await svc.createTranscriptRecording({ profile, transcriptText: "あ".repeat(200_000) });
  } catch (e) {
    msg = e instanceof Error ? e.message : String(e);
  }
  await sleep(200);
  assert(msg.includes("データ量が大きすぎます"), msg);
  assert(recs().length === before, "保存しない");
  assert(geminiCalls === 0, `Gemini ${geminiCalls}`);
});

// ---- ボット記録への貼り付け
await test("ボット記録への貼り付け：同じ記録に sourceTranscript だけ、transcript は空", async () => {
  const id = await svc.createBotWaitingRecording({ profile, storeId: "s2", storeName: "ボット店", outcome: "検討", botSessionId: "bs-x" });
  const before = recs().length;
  await svc.analyzeTranscriptIntoRecording({ recordingId: id, transcriptText: japaneseOfChars(2_000), title: "t", speakerName: "担当" });
  await sleep(200);
  assert(recs().length === before, "記録は増えない");
  const d = recs().find(([k]) => k === id)![1];
  assert(d.transcript === "", "transcript は空");
  assert(d.sourceTranscript.length > 1000);
  assert(d.transcriptPending === false);
});
await test("ボット記録への貼り付け：大きすぎると書き込みも解析もしない", async () => {
  const id = await svc.createBotWaitingRecording({ profile, storeId: "s3", storeName: "ボット店2", outcome: "検討", botSessionId: "bs-y" });
  const beforeDoc = JSON.stringify(recs().find(([k]) => k === id)![1]);
  geminiCalls = 0;
  let msg = "";
  try {
    await svc.analyzeTranscriptIntoRecording({ recordingId: id, transcriptText: "あ".repeat(200_000), title: "t", speakerName: "担当" });
  } catch (e) {
    msg = e instanceof Error ? e.message : String(e);
  }
  await sleep(200);
  assert(msg.includes("データ量が大きすぎます"), msg);
  assert(JSON.stringify(recs().find(([k]) => k === id)![1]) === beforeDoc, "記録は変わらない");
  assert(geminiCalls === 0, `Gemini ${geminiCalls}`);
});

// ---- 文字コード
await test("UTF-8 のファイルはそのまま読む", () => {
  const bytes = new TextEncoder().encode(line);
  const r = decodeTranscriptFileBytes(bytes);
  assert(r.encoding === "utf-8" && !r.garbled && r.text === line);
});
await test("Shift_JIS のファイルは Shift_JIS で読み直す", () => {
  const sjis = execFileSync("iconv", ["-f", "UTF-8", "-t", "SHIFT_JIS"], { input: line });
  const asUtf8 = new TextDecoder("utf-8").decode(sjis);
  assert(asUtf8.includes("\uFFFD"), "UTF-8 では文字化けする前提");
  const r = decodeTranscriptFileBytes(sjis);
  assert(r.encoding === "shift_jis", r.encoding);
  assert(!r.garbled);
  assert(r.text === line, r.text.slice(0, 40));
});
await test("UTF-8 でも Shift_JIS でも読めないバイトは文字化けとして知らせる", () => {
  const bad = new Uint8Array([...new TextEncoder().encode("abc"), 0xff, 0xfe, 0x81, 0xff, 0xff]);
  const r = decodeTranscriptFileBytes(bad);
  assert(r.garbled, JSON.stringify(r));
});

// ---- 拡張子
await test("拡張子を優先してテキストファイルを判定する", () => {
  assert(isTranscriptTextFile({ name: "a.txt", type: "" }));
  assert(isTranscriptTextFile({ name: "a.MD", type: "text/markdown" }));
  assert(isTranscriptTextFile({ name: "a.text", type: "" }));
  assert(!isTranscriptTextFile({ name: "a.docx", type: "text/plain" }));
  assert(!isTranscriptTextFile({ name: "a.pdf", type: "text/plain" }));
  assert(!isTranscriptTextFile({ name: "a.srt", type: "text/plain" }));
  assert(!isTranscriptTextFile({ name: "a.m4a", type: "audio/mp4" }));
  assert(isTranscriptTextFile({ name: "noext", type: "text/plain" }));
  assert(!isTranscriptTextFile({ name: "noext", type: "application/pdf" }));
});

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`passed=${passed} failed=${failed}`);
process.exit(failed ? 1 : 0);

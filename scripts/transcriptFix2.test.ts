/**
 * 文字起こし取り込みの追加修正（gurupo-transcriptfix2）のテスト。
 * ・UTF-16 LE／BE（BOM 付き）の .txt を正しく読む
 * ・再解析のロックは記録ごと
 * ・解析結果の書き込み直前に実測し、大きすぎれば補足→発言一覧→全文の順に減らす
 * 実行: node --experimental-strip-types scripts/transcriptFix2.test.ts
 */
import { execFileSync } from "node:child_process";
import {
  ANALYSIS_TRIM_EXTRAS_MESSAGE,
  ANALYSIS_TRIM_TRANSCRIPT_MESSAGE,
  ANALYSIS_TRIM_TURNS_MESSAGE,
  FIRESTORE_WRITE_SAFE_BYTES,
  checkTranscriptDocSize,
  decodeTranscriptFileBytes,
  endReanalyze,
  fitAnalysisWriteToDocLimit,
  serializedDocBytes,
  tryBeginReanalyze,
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

const line =
  "【取材担当】本日はよろしくお願いします。お店のことについて教えてください。\n【オーナー】よろしくお願いします。うちは十年前に夫婦で始めました。\n";

function utf16Bytes(text: string, endian: "le" | "be"): Uint8Array {
  const iconvTo = endian === "le" ? "UTF-16LE" : "UTF-16BE";
  const raw = execFileSync("iconv", ["-f", "UTF-8", "-t", iconvTo], { input: text });
  const bom = endian === "le" ? Buffer.from([0xff, 0xfe]) : Buffer.from([0xfe, 0xff]);
  // iconv が BOM を付ける環境と付けない環境の両方に対応する
  if (raw.length >= 2) {
    const b0 = raw[0], b1 = raw[1];
    if ((endian === "le" && b0 === 0xff && b1 === 0xfe) || (endian === "be" && b0 === 0xfe && b1 === 0xff)) {
      return new Uint8Array(raw);
    }
  }
  return new Uint8Array(Buffer.concat([bom, raw]));
}

await test("UTF-16 LE（BOM FF FE）を正しく読む", () => {
  const bytes = utf16Bytes(line, "le");
  assert(bytes[0] === 0xff && bytes[1] === 0xfe, "LE BOM");
  const r = decodeTranscriptFileBytes(bytes);
  assert(r.encoding === "utf-16le", r.encoding);
  assert(!r.garbled, "文字化けなし");
  assert(r.text.replace(/^\uFEFF/, "") === line, r.text.slice(0, 40));
});

await test("UTF-16 BE（BOM FE FF）を正しく読む", () => {
  const bytes = utf16Bytes(line, "be");
  assert(bytes[0] === 0xfe && bytes[1] === 0xff, "BE BOM");
  const r = decodeTranscriptFileBytes(bytes);
  assert(r.encoding === "utf-16be", r.encoding);
  assert(!r.garbled, "文字化けなし");
  assert(r.text.replace(/^\uFEFF/, "") === line, r.text.slice(0, 40));
});

await test("再解析のロックは記録ごと（同じ記録は1回、別の記録は始められる）", () => {
  const locks = new Set<string>();
  assert(tryBeginReanalyze(locks, "a") === true);
  assert(tryBeginReanalyze(locks, "a") === false, "同じ記録の2回目は拒否");
  assert(tryBeginReanalyze(locks, "b") === true, "別の記録は始められる");
  endReanalyze(locks, "a");
  assert(tryBeginReanalyze(locks, "a") === true, "終わったら同じ記録も再開できる");
});

await test("拒否メッセージは2回に分けて取り込むよう案内する", () => {
  const r = checkTranscriptDocSize("あ".repeat(200_000));
  assert(!r.ok);
  if (!r.ok) {
    assert(r.message.includes("2回に分けて"), r.message);
  }
});

await test("書き込み直前：収まっていれば減らさない", () => {
  const existing = { sourceTranscript: "あ".repeat(100), title: "店 取材（全体）" };
  const payload = {
    status: "completed",
    transcript: "短い全文",
    transcriptTurns: [
      { speaker: "担当", text: "こんにちは", highlightReason: "挨拶", evidenceQuote: "こんにちは" },
    ],
    analysisError: "",
  };
  const fitted = fitAnalysisWriteToDocLimit(existing, payload);
  assert(!fitted.trimmedExtras && !fitted.droppedTurns && !fitted.droppedTranscript);
  assert(fitted.payload.transcriptTurns?.[0].highlightReason === "挨拶");
  assert(fitted.bytes <= FIRESTORE_WRITE_SAFE_BYTES);
});

await test("書き込み直前：大きければまず発言ごとの補足を外す", () => {
  const source = "あ".repeat(80_000);
  const existing = { sourceTranscript: source, title: "店" };
  const longExtra = "い".repeat(80_000);
  const turns = Array.from({ length: 8 }, (_, i) => ({
    speaker: "担当",
    text: `発言${i}`,
    highlightReason: longExtra,
    evidenceQuote: longExtra,
  }));
  const fitted = fitAnalysisWriteToDocLimit(existing, {
    transcript: source,
    transcriptTurns: turns,
    analysisError: "",
  });
  assert(fitted.bytes <= FIRESTORE_WRITE_SAFE_BYTES, String(fitted.bytes));
  if (fitted.trimmedExtras && !fitted.droppedTurns) {
    assert(!fitted.payload.transcriptTurns?.[0].highlightReason);
    assert(!fitted.payload.transcriptTurns?.[0].evidenceQuote);
    assert(fitted.warning === ANALYSIS_TRIM_EXTRAS_MESSAGE);
  } else {
    // 補足を外してもまだ大きい場合は一覧を落とす。それでも失敗しない
    assert(fitted.droppedTurns || fitted.droppedTranscript);
    assert(fitted.payload.transcriptTurns?.length === 0 || fitted.droppedTranscript);
  }
  assert(fitted.warning.length > 0, "黙って減らさない");
});

await test("書き込み直前：補足を外しても大きければ発言一覧を外す", () => {
  const source = "あ".repeat(90_000);
  const existing = { sourceTranscript: source };
  const turns = Array.from({ length: 40 }, () => ({
    speaker: "オーナー",
    text: source.slice(0, 8_000),
  }));
  const before = serializedDocBytes({
    ...existing,
    transcript: source,
    transcriptTurns: turns,
  });
  assert(before > FIRESTORE_WRITE_SAFE_BYTES, `前提 ${before}`);
  const fitted = fitAnalysisWriteToDocLimit(existing, {
    transcript: source,
    transcriptTurns: turns,
    analysisError: "",
  });
  assert(fitted.droppedTurns, "一覧を外す");
  assert(fitted.payload.transcriptTurns?.length === 0);
  assert(fitted.payload.transcript === source, "全文は残す");
  assert(fitted.warning === ANALYSIS_TRIM_TURNS_MESSAGE || fitted.droppedTranscript);
  assert(fitted.bytes <= FIRESTORE_WRITE_SAFE_BYTES, String(fitted.bytes));
});

await test("書き込み直前：それでも大きければ解析後の全文も外し、原文は残す", () => {
  const source = "あ".repeat(200_000);
  const existing = { sourceTranscript: source, other: "う".repeat(50_000) };
  const fitted = fitAnalysisWriteToDocLimit(existing, {
    transcript: source,
    transcriptTurns: [{ speaker: "担当", text: source, highlightReason: source, evidenceQuote: source }],
    analysisError: "",
  });
  assert(fitted.droppedTranscript, "全文を外す");
  assert((fitted.payload.transcript ?? "").length < 200, fitted.payload.transcript);
  assert(fitted.warning === ANALYSIS_TRIM_TRANSCRIPT_MESSAGE);
  // 原文（existing の sourceTranscript）は payload では触らない
  assert(existing.sourceTranscript.length === 200_000);
  assert(fitted.bytes <= FIRESTORE_WRITE_SAFE_BYTES, String(fitted.bytes));
});

console.log(`passed=${passed} failed=${failed}`);
process.exit(failed ? 1 : 0);

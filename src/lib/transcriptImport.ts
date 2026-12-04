/**
 * 文字起こしテキストの取り込み（gurupo-transcript）。
 * ボットが Zoom／Google Meet で取材を聞いて作った文字起こしを、
 * ぐるポの取材記録として解析するための前処理。音声分割（最大3パート）には触れない。
 */

/** 本番JSで確認するための目印 */
export const GURUPO_TRANSCRIPT = "gurupo-transcript";
/** 文字起こし取り込みの修正（サイズ上限・文字コード・拡張子判定・再解析の二重押し）（gurupo-transcriptfix） */
export const GURUPO_TRANSCRIPTFIX = "gurupo-transcriptfix";
/** 文字起こし取り込みの追加修正（UTF-16、再解析の記録ごとロック、保存直前の縮小）（gurupo-transcriptfix2） */
export const GURUPO_TRANSCRIPTFIX2 = "gurupo-transcriptfix2";
/** 文字起こし取り込み・ボット録音の追加の軽微修正（gurupo-transcriptfix3） */
export const GURUPO_TRANSCRIPTFIX3 = "gurupo-transcriptfix3";

/** これより短い文字起こしは、取材の記録として解析しない */
export const TRANSCRIPT_MIN_CHARS = 80;
/** Firestore の1ドキュメント上限（約1MB）に収めるための上限（日本語でも約60万バイト） */
export const TRANSCRIPT_MAX_CHARS = 200_000;

export type TranscriptCheck =
  | { ok: true; text: string; charCount: number }
  | { ok: false; message: string };

/** 改行コードと先頭の BOM をそろえ、前後の空白を落とす */
export function normalizeTranscriptText(raw: string): string {
  return String(raw ?? "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

/** 空白・改行を除いた文字数 */
export function countTranscriptChars(text: string): number {
  return text.replace(/\s/g, "").length;
}

export function checkTranscriptText(raw: string): TranscriptCheck {
  const text = normalizeTranscriptText(raw);
  const charCount = countTranscriptChars(text);
  if (charCount === 0) {
    return {
      ok: false,
      message: "文字起こしが空です。文章を貼り付けるか、テキストファイルを選んでください。",
    };
  }
  if (charCount < TRANSCRIPT_MIN_CHARS) {
    return {
      ok: false,
      message: `文字起こしが短すぎます（空白を除いて${TRANSCRIPT_MIN_CHARS}文字以上必要です。いまは${charCount}文字）。`,
    };
  }
  if (text.length > TRANSCRIPT_MAX_CHARS) {
    return {
      ok: false,
      message: `文字起こしが長すぎます（${TRANSCRIPT_MAX_CHARS.toLocaleString("ja-JP")}文字まで）。前後の雑談などを削ってください。`,
    };
  }
  return { ok: true, text, charCount };
}

/** 受け付けるテキストの拡張子。拡張子があれば、これで決める（.docx／.pdf／.srt などは種類が text/plain でも断る） */
const TRANSCRIPT_TEXT_EXTENSIONS = new Set(["txt", "md", "markdown", "text"]);

/** テキストファイルとして読めるか（拡張子を優先。拡張子が無いときだけ種類 text/* で判断） */
export function isTranscriptTextFile(file: { name: string; type: string }): boolean {
  const name = (file.name || "").toLowerCase().trim();
  const type = (file.type || "").toLowerCase().trim();
  const base = name.slice(name.lastIndexOf("/") + 1);
  const dot = base.lastIndexOf(".");
  if (dot > 0 && dot < base.length - 1) {
    return TRANSCRIPT_TEXT_EXTENSIONS.has(base.slice(dot + 1));
  }
  // 拡張子なし（dot <= 0 は「.txt」のような名前も含めて拡張子なし扱い）
  if (dot === 0) return TRANSCRIPT_TEXT_EXTENSIONS.has(base.slice(1));
  return type.startsWith("text/");
}

export const TRANSCRIPT_FILE_REJECT_MESSAGE =
  "テキストファイル（.txt）を選んでください。音声ファイルは「録音を取り込む」から取り込んでください。";

/**
 * Firestore の1ドキュメント上限は 1,048,576 バイト。
 * 解析が終わると、同じ記録に解析結果の文字起こし（transcript）と発言ごとの一覧（transcriptTurns）が
 * 書き足されるので、取り込んだ原文は1回ぶんだけ保存し、解析後に原文が合計3回ぶん入っても
 * 上限に収まるようにする（gurupo-transcriptfix）。
 */
export const FIRESTORE_DOC_LIMIT_BYTES = 1_048_576;
/** 記録1件の安全な上限（約900KB）。これを超える見込みなら、保存も解析もしない */
export const RECORDING_DOC_SAFE_BYTES = 900_000;
/** 解析後に書き足される結果（文字起こし＋発言一覧）を、原文の何倍ぶんと見込むか */
export const ANALYSIS_RESULT_COPIES = 2;
/** 解析結果の項目（要点・提案・採点など）や項目名のぶんの余裕 */
export const RECORDING_DOC_OVERHEAD_BYTES = 60_000;

const utf8Encoder = new TextEncoder();

/** UTF-8 にしたときのバイト数 */
export function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(String(text ?? "")).length;
}

/**
 * 取り込んだ原文を1回だけ保存したとき、解析後の記録がおよそ何バイトになるかの見込み。
 * @param sourceText 取り込む原文
 * @param existingBytes 既存の記録の大きさ（新しく作るときは 0）
 */
export function estimateRecordingDocBytesAfterAnalysis(sourceText: string, existingBytes = 0): number {
  const sourceBytes = utf8ByteLength(sourceText);
  return existingBytes + sourceBytes * (1 + ANALYSIS_RESULT_COPIES) + RECORDING_DOC_OVERHEAD_BYTES;
}

export type TranscriptSizeCheck = { ok: true } | { ok: false; message: string; estimatedBytes: number };

/** 記録1件の大きさの見込みが安全な上限に収まるか */
export function checkTranscriptDocSize(sourceText: string, existingBytes = 0): TranscriptSizeCheck {
  const estimatedBytes = estimateRecordingDocBytesAfterAnalysis(sourceText, existingBytes);
  if (estimatedBytes <= RECORDING_DOC_SAFE_BYTES) return { ok: true };
  const kb = (n: number) => Math.ceil(n / 1000).toLocaleString("ja-JP");
  return {
    ok: false,
    estimatedBytes,
    message: `文字起こしのデータ量が大きすぎます（解析後の記録がおよそ${kb(estimatedBytes)}KBになり、上限の${kb(RECORDING_DOC_SAFE_BYTES)}KBを超えます）。前後の雑談などを削るか、文字起こしを前半と後半の2回に分けて取り込んでください。`,
  };
}


/** 保存済みの値のおおよそのバイト数（Firestore の数え方に近い見積もり） */
export function estimateStoredValueBytes(value: unknown, depth = 0): number {
  if (value === null || value === undefined) return 1;
  if (typeof value === "string") return utf8ByteLength(value) + 1;
  if (typeof value === "number") return 8;
  if (typeof value === "boolean") return 1;
  if (depth > 20) return 0;
  if (Array.isArray(value)) {
    return value.reduce<number>((sum, v) => sum + estimateStoredValueBytes(v, depth + 1), 0);
  }
  if (typeof value === "object") {
    let sum = 0;
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      sum += utf8ByteLength(k) + 1 + estimateStoredValueBytes(v, depth + 1);
    }
    return sum;
  }
  return 8;
}

/** 文書名などの余裕を足した、記録1件の実測サイズ（JSON と Firestore 見積もりの大きいほう） */
export function serializedDocBytes(value: unknown): number {
  const firestoreish = estimateStoredValueBytes(value) + 32;
  try {
    return Math.max(firestoreish, utf8ByteLength(JSON.stringify(value)));
  } catch {
    return firestoreish;
  }
}

/** 解析結果を書き込む直前の安全上限（1MiB より少し下。gurupo-transcriptfix2） */
export const FIRESTORE_WRITE_SAFE_BYTES = 1_000_000;

export const ANALYSIS_TRIM_EXTRAS_MESSAGE =
  "解析結果が大きかったため、発言ごとの補足（根拠の引用など）は省いて保存しました。";
export const ANALYSIS_TRIM_TURNS_MESSAGE =
  "解析結果が大きかったため、発言ごとの一覧は省いて保存しました。全文の文字起こしは残しています。";
export const ANALYSIS_TRIM_TRANSCRIPT_MESSAGE =
  "解析結果が大きかったため、解析後の文字起こし全文は省いて保存しました。取り込んだ原文は残っています。";

export type AnalysisTurnLike = {
  speaker?: string;
  text?: string;
  tags?: string[];
  highlightReason?: string;
  evidenceQuote?: string;
  summaryIndex?: number;
};

export type AnalysisWritePayload = {
  transcript?: string;
  transcriptTurns?: AnalysisTurnLike[];
  analysisError?: string;
};

export type FitAnalysisWriteResult<T> = {
  payload: T;
  bytes: number;
  trimmedExtras: boolean;
  droppedTurns: boolean;
  droppedTranscript: boolean;
  warning: string;
};

function stripTurnExtras<T extends AnalysisTurnLike>(turns: T[]): T[] {
  return turns.map((t) => {
    const next = { ...t };
    delete next.highlightReason;
    delete next.evidenceQuote;
    return next;
  });
}

/**
 * 解析結果の書き込みが 1 件の上限に収まるよう、必要なときだけ中身を減らす（gurupo-transcriptfix2）。
 * 順に、発言ごとの補足 → 発言一覧 → 解析後の全文、を外す。黙って失敗させない。
 */
export function fitAnalysisWriteToDocLimit<T extends AnalysisWritePayload>(
  existingData: Record<string, unknown> | null | undefined,
  payload: T,
  limitBytes = FIRESTORE_WRITE_SAFE_BYTES
): FitAnalysisWriteResult<T> {
  const existing = existingData && typeof existingData === "object" ? { ...existingData } : {};
  const next = {
    ...payload,
    transcriptTurns: Array.isArray(payload.transcriptTurns)
      ? payload.transcriptTurns.map((t) => ({ ...t }))
      : payload.transcriptTurns,
  } as T;
  const measure = () => serializedDocBytes({ ...existing, ...next });
  let bytes = measure();
  let trimmedExtras = false;
  let droppedTurns = false;
  let droppedTranscript = false;
  if (bytes > limitBytes && Array.isArray(next.transcriptTurns) && next.transcriptTurns.length > 0) {
    const hasExtras = next.transcriptTurns.some((t) => Boolean(t.highlightReason || t.evidenceQuote));
    if (hasExtras) {
      next.transcriptTurns = stripTurnExtras(next.transcriptTurns);
      trimmedExtras = true;
      bytes = measure();
    }
  }
  if (bytes > limitBytes && Array.isArray(next.transcriptTurns) && next.transcriptTurns.length > 0) {
    next.transcriptTurns = [];
    droppedTurns = true;
    bytes = measure();
  }
  if (bytes > limitBytes && String(next.transcript ?? "").length > 80) {
    next.transcript = "解析結果が大きかったため、解析後の文字起こし全文は省きました。取り込んだ原文は残っています。";
    droppedTranscript = true;
    bytes = measure();
  }
  const warning = droppedTranscript
    ? ANALYSIS_TRIM_TRANSCRIPT_MESSAGE
    : droppedTurns
      ? ANALYSIS_TRIM_TURNS_MESSAGE
      : trimmedExtras
        ? ANALYSIS_TRIM_EXTRAS_MESSAGE
        : "";
  if (warning) {
    const prev = String(next.analysisError ?? "").trim();
    next.analysisError = prev && !prev.includes(warning) ? `${prev}\n${warning}` : prev || warning;
  }
  return { payload: next, bytes, trimmedExtras, droppedTurns, droppedTranscript, warning };
}

export type DecodedTranscriptFile = {
  text: string;
  encoding: "utf-8" | "utf-16le" | "utf-16be" | "shift_jis";
  /** どちらの文字コードで読んでも文字化け（置換文字）が残った */
  garbled: boolean;
};

function countReplacementChars(text: string): number {
  let n = 0;
  for (const ch of text) if (ch === "\uFFFD") n += 1;
  return n;
}

function stripBom(text: string): string {
  return text.replace(/^\uFEFF/, "");
}

/**
 * テキストファイルの中身を読む（gurupo-transcriptfix / gurupo-transcriptfix2）。
 * 先頭が UTF-16 の BOM（FF FE／FE FF）なら、UTF-8 より先に UTF-16 で読む。
 * それ以外は UTF-8 で読み、文字化け（置換文字 U+FFFD）が出たら Shift_JIS で読み直す。
 * Shift_JIS のほうが文字化けが少なければそちらを使い、それでも残れば garbled = true。
 */
export function decodeTranscriptFileBytes(buffer: ArrayBuffer | Uint8Array): DecodedTranscriptFile {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    const text = stripBom(new TextDecoder("utf-16le").decode(bytes));
    return { text, encoding: "utf-16le", garbled: countReplacementChars(text) > 0 };
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    const text = stripBom(new TextDecoder("utf-16be").decode(bytes));
    return { text, encoding: "utf-16be", garbled: countReplacementChars(text) > 0 };
  }
  const utf8 = new TextDecoder("utf-8").decode(bytes);
  const utf8Bad = countReplacementChars(utf8);
  if (utf8Bad === 0) return { text: utf8, encoding: "utf-8", garbled: false };
  let sjis: string | null = null;
  try {
    sjis = new TextDecoder("shift_jis").decode(bytes);
  } catch {
    sjis = null;
  }
  if (sjis !== null) {
    const sjisBad = countReplacementChars(sjis);
    if (sjisBad < utf8Bad) return { text: sjis, encoding: "shift_jis", garbled: sjisBad > 0 };
  }
  return { text: utf8, encoding: "utf-8", garbled: true };
}

export const TRANSCRIPT_FILE_GARBLED_MESSAGE =
  "ファイルの文字が一部うまく読めませんでした（文字化け）。メモ帳などでUTF-8のテキストとして保存し直すか、中身をコピーして貼り付けてください。";

/**
 * 再解析の記録ごとの実行中ロック（gurupo-transcriptfix2）。
 * 同じ記録の2回目は無視し、別の記録は始められる。
 */
export function tryBeginReanalyze(locks: Set<string>, recordingId: string): boolean {
  const id = String(recordingId ?? "");
  if (!id || locks.has(id)) return false;
  locks.add(id);
  return true;
}

export function endReanalyze(locks: Set<string>, recordingId: string): void {
  locks.delete(String(recordingId ?? ""));
}

/**
 * 同じボット記録への取り込みを二重にしない（gurupo-transcriptfix3）。
 * 成功した記録IDを覚え、もう一度送っても新しい記録は作らない。
 */
export function isTranscriptAttachAlreadyDone(doneIds: Set<string>, attachId: string | null | undefined): boolean {
  return Boolean(attachId && doneIds.has(attachId));
}

export function markTranscriptAttachDone(doneIds: Set<string>, attachId: string): void {
  if (attachId) doneIds.add(attachId);
}

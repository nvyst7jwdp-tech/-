/**
 * 文字起こしテキストの取り込み（gurupo-transcript）。
 * ボットが Zoom／Google Meet で取材を聞いて作った文字起こしを、
 * ぐるポの取材記録として解析するための前処理。音声分割（最大3パート）には触れない。
 */

/** 本番JSで確認するための目印 */
export const GURUPO_TRANSCRIPT = "gurupo-transcript";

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

/** テキストファイルとして読めるか（.txt／.md、または種類が text/*） */
export function isTranscriptTextFile(file: { name: string; type: string }): boolean {
  const name = (file.name || "").toLowerCase();
  const type = (file.type || "").toLowerCase();
  if (/\.(txt|md|text)$/.test(name)) return true;
  if (!name.includes(".") && type.startsWith("text/")) return true;
  return type === "text/plain" || type === "text/markdown";
}

export const TRANSCRIPT_FILE_REJECT_MESSAGE =
  "テキストファイル（.txt）を選んでください。音声ファイルは「録音を取り込む」から取り込んでください。";

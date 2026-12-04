/** 取材の外部録音導線（目印: gurupo-extrec）。ボイスメモ公式の開始リンクは無いため、ショートカットを開く。 */
export const EXTREC_MARKER = "gurupo-extrec";
/** 取り込みの二重防止・形式判定・完了順の修正（目印: gurupo-extrec2）。 */
export const EXTREC2_MARKER = "gurupo-extrec2";
// 本番の index JS で目印を確認できるよう、消えない形で残す
if (typeof globalThis !== "undefined") {
  (globalThis as unknown as Record<string, unknown>).__gurupoExtrec2 = EXTREC2_MARKER;
}

/** 配布・起動するショートカットの固定名。変えるとボタンから呼べない。 */
export const GURUPO_RECORD_SHORTCUT_NAME = "ぐるポ取材録音";

/** 取り込みで受け付ける拡張子（解析できる音声だけ）。caf・3gp・画像・動画は受け付けない。 */
export const IMPORTABLE_AUDIO_EXTENSIONS = ["m4a", "mp3", "wav", "aac", "webm", "ogg", "oga", "opus", "mp4", "m4b", "flac"] as const;

// 端末の選択画面では音声全般を出す（iOS でボイスメモが出ないのを防ぐ）。取り込むかどうかは isImportableAudioFile で判定する。
export const EXTERNAL_AUDIO_ACCEPT = "audio/*," + IMPORTABLE_AUDIO_EXTENSIONS.map((e) => `.${e}`).join(",");

export function isAppleMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  const platform = navigator.platform || "";
  return platform === "MacIntel" && navigator.maxTouchPoints > 1;
}

export function openGurupoRecordShortcut(): boolean {
  if (typeof window === "undefined") return false;
  if (!isAppleMobileDevice()) return false;
  const url = `shortcuts://run-shortcut?name=${encodeURIComponent(GURUPO_RECORD_SHORTCUT_NAME)}`;
  window.location.assign(url);
  return true;
}

type AudioLikeFile = { type?: string; name?: string };

function fileExtension(name: string | undefined): string {
  const n = (name || "").toLowerCase();
  const dot = n.lastIndexOf(".");
  return dot >= 0 ? n.slice(dot + 1) : "";
}

/** 拡張子から決める標準の音声MIME。対象外の拡張子は空文字。 */
function mimeFromExtension(ext: string): string {
  switch (ext) {
    case "m4a":
    case "m4b":
    case "mp4":
    case "aac":
      return "audio/mp4";
    case "mp3":
      return "audio/mpeg";
    case "wav":
      return "audio/wav";
    case "webm":
      return "audio/webm";
    case "ogg":
    case "oga":
    case "opus":
      return "audio/ogg";
    case "flac":
      return "audio/flac";
    default:
      return "";
  }
}

/**
 * 取り込んだ音声のMIMEを、保存と解析で同じ値にそろえる。
 * - m4a 系（audio/x-m4a, audio/m4a, audio/aac）は audio/mp4 にそろえる
 * - 種類が空、または音声以外（application/octet-stream など）のときは拡張子で決める
 * - 種類も拡張子もないものは audio/mp4（ボイスメモの m4a 想定）
 */
export function normalizeImportedAudioMime(file: AudioLikeFile): string {
  const raw = (file.type || "").split(";")[0].trim().toLowerCase();
  if (
    raw === "audio/mp4" ||
    raw === "audio/m4a" ||
    raw === "audio/x-m4a" ||
    raw === "audio/aac" ||
    raw === "audio/aacp"
  ) {
    return "audio/mp4";
  }
  if (raw === "audio/mp3" || raw === "audio/mpeg") return "audio/mpeg";
  if (raw === "audio/wav" || raw === "audio/x-wav" || raw === "audio/wave" || raw === "audio/vnd.wave") {
    return "audio/wav";
  }
  if (raw.startsWith("audio/")) return raw;
  const byExt = mimeFromExtension(fileExtension(file.name));
  if (byExt) return byExt;
  return "audio/mp4";
}

/**
 * 取り込んでよい音声ファイルかどうか。
 * - 拡張子があれば、受け付ける拡張子（m4a/mp3/wav/aac/webm/ogg/mp4/flac など）だけ許可
 * - 拡張子がなければ audio/* のときだけ許可
 * - caf・3gp・HEIC などの画像・動画は断る
 */
export function isImportableAudioFile(file: AudioLikeFile): boolean {
  const raw = (file.type || "").split(";")[0].trim().toLowerCase();
  const ext = fileExtension(file.name);
  if (ext) {
    return (IMPORTABLE_AUDIO_EXTENSIONS as readonly string[]).includes(ext);
  }
  return raw.startsWith("audio/") && !raw.includes("caf") && !raw.includes("3gp");
}

export const UNSUPPORTED_IMPORT_MESSAGE =
  "このファイルは音声として取り込めません。ボイスメモなどの音声ファイル（m4a・mp3・wavなど）を選んでください。";

/**
 * 解析に渡すMIMEを、保存時（recordings.mimeType）と同じ値にする。
 * - 取り込んだ File（ファイル名あり）は、保存時と同じ normalizeImportedAudioMime でそろえる
 * - アプリ内録音（webm など）は Blob の種類をそのまま
 * - 分割・結合で作り直したWAV（名前なし・audio/wav）は audio/wav のまま
 * - 種類も名前もない Blob は保存時の値を使う
 */
export function resolveAnalysisAudioMime(blob: AudioLikeFile | undefined, storedMime: string): string {
  const stored = (storedMime || "").split(";")[0].trim().toLowerCase();
  if (!blob) return stored || "audio/webm";
  if (fileExtension(blob.name)) return normalizeImportedAudioMime(blob);
  const blobType = (blob.type || "").split(";")[0].trim().toLowerCase();
  if (!blobType) return stored || "audio/webm";
  return normalizeImportedAudioMime({ type: blobType, name: "" });
}

export function getImportedAudioDurationSec(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = document.createElement("audio");
    let settled = false;
    const finish = (sec: number) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(sec);
    };
    const timer = window.setTimeout(() => finish(0), 4000);
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      const d = audio.duration;
      finish(Number.isFinite(d) && d > 0 ? Math.round(d) : 0);
    };
    audio.onerror = () => finish(0);
    audio.src = url;
  });
}

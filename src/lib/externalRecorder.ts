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

/** 録音ショートカットの作り方案内（目印: gurupo-scguide）。 */
export const SCGUIDE_MARKER = "gurupo-scguide";
if (typeof globalThis !== "undefined") {
  (globalThis as unknown as Record<string, unknown>).__gurupoScguide = SCGUIDE_MARKER;
}

/** ショートカットを一度作ったことを覚えるキー。 */
export const SHORTCUT_SETUP_STORAGE_KEY = "gurupo_record_shortcut_ready";

export function isRecordShortcutSetupDone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SHORTCUT_SETUP_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markRecordShortcutSetupDone(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SHORTCUT_SETUP_STORAGE_KEY, "1");
  } catch {
    // 保存できなくても案内は閉じられる
  }
}

let shortcutGuideForcedOpen = false;
const shortcutGuideListeners = new Set<() => void>();

export function isShortcutGuideForcedOpen(): boolean {
  return shortcutGuideForcedOpen;
}

export function subscribeShortcutGuide(fn: () => void): () => void {
  shortcutGuideListeners.add(fn);
  return () => {
    shortcutGuideListeners.delete(fn);
  };
}

function notifyShortcutGuideListeners(): void {
  shortcutGuideListeners.forEach((fn) => fn());
}

/** 開けなかったときや、作り方を見せたいときに案内を開く。 */
export function requestShortcutGuideOpen(): void {
  shortcutGuideForcedOpen = true;
  notifyShortcutGuideListeners();
}

export function dismissShortcutGuideForce(): void {
  shortcutGuideForcedOpen = false;
  notifyShortcutGuideListeners();
}

/**
 * ショートカット名をクリップボードへコピーする。
 * navigator.clipboard が使えないときは、入力欄を使った方法に切り替える。
 */
export async function copyRecordShortcutName(): Promise<boolean> {
  const text = GURUPO_RECORD_SHORTCUT_NAME;
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 下の方法へ
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.setAttribute("aria-hidden", "true");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.width = "1px";
    ta.style.height = "1px";
    ta.style.opacity = "0";
    ta.style.border = "0";
    ta.style.padding = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** ショートカットアプリそのものを開く（iPhone / iPad のみ）。名前付きの実行はしない。 */
export function openShortcutsApp(): boolean {
  if (typeof window === "undefined") return false;
  if (!isAppleMobileDevice()) return false;
  window.location.assign("shortcuts://");
  return true;
}

const SHORTCUT_OPEN_FAIL_MS = 1500;
let shortcutOpenAttemptId = 0;
let shortcutOpenTimer: number | null = null;
let shortcutOpenUnsub: (() => void) | null = null;

function clearShortcutOpenWatch(): void {
  if (shortcutOpenTimer !== null) {
    window.clearTimeout(shortcutOpenTimer);
    shortcutOpenTimer = null;
  }
  if (shortcutOpenUnsub) {
    shortcutOpenUnsub();
    shortcutOpenUnsub = null;
  }
}

/**
 * ショートカットを開いたあと、画面が隠れるかを見る。
 * 約1.5秒たってもこの画面のままなら、ショートカットが無いと判断して作り方を開く。
 */
function watchShortcutOpenFailure(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  clearShortcutOpenWatch();
  shortcutOpenAttemptId += 1;
  const id = shortcutOpenAttemptId;
  let left = false;
  const markLeft = () => {
    left = true;
  };
  const onVis = () => {
    if (document.visibilityState === "hidden") markLeft();
  };
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", markLeft);
  shortcutOpenUnsub = () => {
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", markLeft);
  };
  shortcutOpenTimer = window.setTimeout(() => {
    if (id !== shortcutOpenAttemptId) return;
    shortcutOpenTimer = null;
    if (shortcutOpenUnsub) {
      shortcutOpenUnsub();
      shortcutOpenUnsub = null;
    }
    if (!left && document.visibilityState === "visible") {
      requestShortcutGuideOpen();
    }
  }, SHORTCUT_OPEN_FAIL_MS);
}

export function openGurupoRecordShortcut(): boolean {
  if (typeof window === "undefined") return false;
  if (!isAppleMobileDevice()) return false;
  const url = `shortcuts://run-shortcut?name=${encodeURIComponent(GURUPO_RECORD_SHORTCUT_NAME)}`;
  watchShortcutOpenFailure();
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

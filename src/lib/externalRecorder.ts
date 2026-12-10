/** ボイスメモの録音ショートカットを開く導線。ボイスメモ公式の開始リンクは無いため、ショートカットを開く。 */

/** 配布・起動するショートカットの固定名。変えるとボタンから呼べない。 */
export const GURUPO_RECORD_SHORTCUT_NAME = "ぐるポ取材録音";
/** 取材を終えたあとにボイスメモを開くショートカットの固定名（アクション：「App を開く」でボイスメモ）。
 *  以前は「録音を停止」だった。利用者が作成済みの名前をそのまま使う。 */
export const GURUPO_STOP_SHORTCUT_NAME = "ぐるポ取材停止";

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
 * ショートカットを開いたあと、この画面から離れたかを見る。
 * 約1.5秒たっても離れていなければ、ショートカットが無いと判断して作り方を開く。
 * 「離れた」とみなすもの：画面が隠れた（visibilitychange hidden）、pagehide、blur（別アプリ・ホーム・確認ダイアログ）。
 * 離れた時点でタイマーを止めるので、1.5秒以内にホームへ移って戻ってきても案内は出ない。
 */
function watchShortcutOpenFailure(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  clearShortcutOpenWatch();
  shortcutOpenAttemptId += 1;
  const id = shortcutOpenAttemptId;
  const markLeft = () => {
    if (id !== shortcutOpenAttemptId) return;
    clearShortcutOpenWatch();
  };
  const onVis = () => {
    if (document.visibilityState === "hidden") markLeft();
  };
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("pagehide", markLeft);
  window.addEventListener("blur", markLeft);
  shortcutOpenUnsub = () => {
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", markLeft);
    window.removeEventListener("blur", markLeft);
  };
  shortcutOpenTimer = window.setTimeout(() => {
    if (id !== shortcutOpenAttemptId) return;
    shortcutOpenTimer = null;
    if (shortcutOpenUnsub) {
      shortcutOpenUnsub();
      shortcutOpenUnsub = null;
    }
    if (document.visibilityState === "visible" && (typeof document.hasFocus !== "function" || document.hasFocus())) {
      requestShortcutGuideOpen();
    }
  }, SHORTCUT_OPEN_FAIL_MS);
}

/** アプリ内のタブ切り替えや画面の破棄で、ショートカットの確認タイマーを止める（gurupo-inapprec）。 */
export function cancelShortcutOpenWatch(): void {
  if (typeof window === "undefined") return;
  shortcutOpenAttemptId += 1;
  clearShortcutOpenWatch();
}

/** 名前のショートカットを実行する（iPhone / iPad のみ）。押した流れの中で同期に呼ぶこと。 */
function runShortcutByName(name: string): void {
  window.location.assign(`shortcuts://run-shortcut?name=${encodeURIComponent(name)}`);
}

export function openGurupoRecordShortcut(): boolean {
  if (typeof window === "undefined") return false;
  if (!isAppleMobileDevice()) return false;
  watchShortcutOpenFailure();
  runShortcutByName(GURUPO_RECORD_SHORTCUT_NAME);
  return true;
}

/**
 * ボイスメモを開くショートカット「ぐるポ取材停止」を実行する（iPhone / iPad のみ）。
 * 録音はショートカットでは止めず、開いたボイスメモで利用者が止めて文字起こしをコピーする。
 * 開始のときと違い、開けたかどうかの自動判定はしない。
 */
export function openGurupoStopShortcut(): boolean {
  if (typeof window === "undefined") return false;
  if (!isAppleMobileDevice()) return false;
  runShortcutByName(GURUPO_STOP_SHORTCUT_NAME);
  return true;
}

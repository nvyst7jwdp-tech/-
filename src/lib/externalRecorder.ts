/** 取材の外部録音導線（目印: gurupo-extrec）。ボイスメモ公式の開始リンクは無いため、ショートカットを開く。 */
export const EXTREC_MARKER = "gurupo-extrec";

/** 配布・起動するショートカットの固定名。変えるとボタンから呼べない。 */
export const GURUPO_RECORD_SHORTCUT_NAME = "ぐるポ取材録音";

export const EXTERNAL_AUDIO_ACCEPT =
  "audio/*,.m4a,.mp3,.wav,.aac,.caf,.webm,.m4b,audio/mp4,audio/x-m4a,audio/mpeg";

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

export function normalizeImportedAudioMime(file: File): string {
  const raw = (file.type || "").split(";")[0].trim().toLowerCase();
  if (
    raw === "audio/mp4" ||
    raw === "audio/m4a" ||
    raw === "audio/x-m4a" ||
    raw === "audio/aac"
  ) {
    return "audio/mp4";
  }
  if (raw) return raw;
  const name = file.name.toLowerCase();
  if (name.endsWith(".m4a") || name.endsWith(".aac") || name.endsWith(".mp4") || name.endsWith(".m4b")) {
    return "audio/mp4";
  }
  if (name.endsWith(".mp3")) return "audio/mpeg";
  if (name.endsWith(".wav")) return "audio/wav";
  if (name.endsWith(".webm")) return "audio/webm";
  if (name.endsWith(".caf")) return "audio/x-caf";
  return "audio/mp4";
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

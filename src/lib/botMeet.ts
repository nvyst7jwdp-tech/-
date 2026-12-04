/**
 * ボット録音（Google Meet）モード（gurupo-botmeet）。
 * 設定はこの端末の localStorage だけに保存する（Firestore には保存しない＝ルール変更なし）。
 */

/** 本番JSで確認するための目印 */
export const GURUPO_BOTMEET = "gurupo-botmeet";

const ENABLED_KEY = "gurupo_bot_meet_enabled_v1";
const LINK_KEY = "gurupo_bot_meet_link_v1";

/** https://meet.google.com/xxx-xxxx-xxx の形だけ受け付ける */
const MEET_LINK_RE = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}\/?$/;

export const MEET_LINK_INVALID_MESSAGE =
  "Meetのリンクは「https://meet.google.com/abc-defg-hij」の形で入力してください。";

export function normalizeMeetLink(raw: string): string {
  return String(raw ?? "").trim().replace(/\/+$/, "");
}

export function isValidMeetLink(raw: string): boolean {
  const link = String(raw ?? "").trim();
  return MEET_LINK_RE.test(link);
}

export interface BotMeetSettings {
  enabled: boolean;
  meetLink: string;
}

export function readBotMeetSettings(): BotMeetSettings {
  if (typeof window === "undefined") return { enabled: false, meetLink: "" };
  try {
    return {
      enabled: window.localStorage.getItem(ENABLED_KEY) === "1",
      meetLink: window.localStorage.getItem(LINK_KEY) ?? "",
    };
  } catch {
    return { enabled: false, meetLink: "" };
  }
}

export function saveBotMeetSettings(next: BotMeetSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ENABLED_KEY, next.enabled ? "1" : "0");
    window.localStorage.setItem(LINK_KEY, normalizeMeetLink(next.meetLink));
  } catch {
    // ignore
  }
}

/** ボット録音で取材を始められるか（オンで、リンクの形が正しい） */
export function isBotMeetReady(s: BotMeetSettings = readBotMeetSettings()): boolean {
  return s.enabled && isValidMeetLink(s.meetLink);
}

/**
 * Meet のリンクを、ボタンを押した流れの中で同期的に開く（await をはさまない）。
 * 別タブで開くので、ぐるポの画面はそのまま残る。
 * @returns 開けたら true
 */
export function openMeetLinkSync(link: string): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  const url = normalizeMeetLink(link);
  if (!isValidMeetLink(url)) return false;
  try {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  }
}

export function newBotSessionId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // fallthrough
  }
  return `bot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export type BotNotifyEvent = "interview_started" | "interview_finished";

export interface BotNotifyPayload {
  event: BotNotifyEvent;
  sessionId: string;
  storeName: string;
  /** 予定日時（例 2026-12-04 13:00）。無ければ空 */
  appointmentAt: string;
  interviewer: string;
  meetLink: string;
  outcome?: string;
}

export const BOT_NOTIFY_FAILED_MESSAGE = "ボットへの通知に失敗しました。Meetには入れています";

/**
 * ぐるポの中継（/api/bot-interview-notify）へ合図を送る。失敗しても取材は止めない。
 * @returns 送れたら true
 */
export async function notifyBotInterview(
  payload: BotNotifyPayload,
  getIdToken: () => Promise<string | null>
): Promise<boolean> {
  try {
    const token = await getIdToken();
    if (!token) return false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15_000);
    try {
      const res = await fetch("/api/bot-interview-notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...payload, sentAt: new Date().toISOString() }),
        signal: ctrl.signal,
        keepalive: true,
      });
      return res.ok;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return false;
  }
}

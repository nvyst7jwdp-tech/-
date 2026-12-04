/**
 * ボット録音（Google Meet）モード（gurupo-botmeet）。
 * 設定はこの端末の localStorage だけに保存する（Firestore には保存しない＝ルール変更なし）。
 */

/** 本番JSで確認するための目印 */
export const GURUPO_BOTMEET = "gurupo-botmeet";

const ENABLED_KEY_PREFIX = "gurupo_bot_meet_enabled_v1";
const LINK_KEY_PREFIX = "gurupo_bot_meet_link_v1";
/** 以前の端末共通キー（移行用） */
const LEGACY_ENABLED_KEY = "gurupo_bot_meet_enabled_v1";
const LEGACY_LINK_KEY = "gurupo_bot_meet_link_v1";

function storageUid(uid?: string): string {
  return (uid || "anon").trim() || "anon";
}
export function botMeetEnabledStorageKey(uid?: string): string {
  return `${ENABLED_KEY_PREFIX}:${storageUid(uid)}`;
}
export function botMeetLinkStorageKey(uid?: string): string {
  return `${LINK_KEY_PREFIX}:${storageUid(uid)}`;
}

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

export function readBotMeetSettings(uid?: string): BotMeetSettings {
  if (typeof window === "undefined") return { enabled: false, meetLink: "" };
  try {
    const enabledKey = botMeetEnabledStorageKey(uid);
    const linkKey = botMeetLinkStorageKey(uid);
    let enabledRaw = window.localStorage.getItem(enabledKey);
    let linkRaw = window.localStorage.getItem(linkKey);
    // 以前の端末共通キーから、このアカウント用へ一度だけ移す
    if (enabledRaw === null && linkRaw === null && storageUid(uid) !== "anon") {
      enabledRaw = window.localStorage.getItem(LEGACY_ENABLED_KEY);
      linkRaw = window.localStorage.getItem(LEGACY_LINK_KEY);
      if (enabledRaw !== null || linkRaw !== null) {
        const migrated = {
          enabled: enabledRaw === "1",
          meetLink: normalizeMeetLink(linkRaw ?? ""),
        };
        // 端末共通キーは残す。他のアカウントも、自分のキーが無ければ同じ設定を一度引き継げる（gurupo-transcriptfix3）
        saveBotMeetSettings(migrated, uid);
        return migrated;
      }
    }
    return {
      enabled: enabledRaw === "1",
      meetLink: linkRaw ?? "",
    };
  } catch {
    return { enabled: false, meetLink: "" };
  }
}

export function saveBotMeetSettings(next: BotMeetSettings, uid?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(botMeetEnabledStorageKey(uid), next.enabled ? "1" : "0");
    window.localStorage.setItem(botMeetLinkStorageKey(uid), normalizeMeetLink(next.meetLink));
  } catch {
    // ignore
  }
}

/** ボット録音で取材を始められるか（オンで、リンクの形が正しい） */
export function isBotMeetReady(s: BotMeetSettings): boolean {
  return s.enabled && isValidMeetLink(s.meetLink);
}

/**
 * Meet のリンクを、ボタンを押した流れの中で同期的に開く（await をはさまない）。
 * 別タブで開くので、ぐるポの画面はそのまま残る。
 * @returns 開けたら true
 */
export function openMeetLinkSync(link: string): boolean {
  if (typeof window === "undefined" || typeof window.open !== "function") return false;
  const url = normalizeMeetLink(link);
  if (!isValidMeetLink(url)) return false;
  try {
    // タップの流れの中で同期に開く。戻り値が null ならポップアップがブロックされた。
    // window.open の第3引数 "noopener" は、環境によって成功しても null を返すことがあるので使わない。
    // 開けたあとに opener を切って、開いたタブからぐるポを参照できないようにする（gurupo-transcriptfix3）
    const opened = window.open(url, "_blank");
    if (opened == null) return false;
    try {
      opened.opener = null;
    } catch {
      // ignore
    }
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
  /** 取材を完了せず中断したとき（gurupo-transcriptfix2） */
  aborted?: boolean;
}

export const BOT_NOTIFY_FAILED_MESSAGE =
  "ボットへの通知に失敗しました。Meetはバナーの「Google Meetを開く」から開けます。";
export const MEET_OPEN_FAILED_MESSAGE =
  "Meetを自動では開けませんでした。下の「Google Meetを開く」を押してください。";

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

const abortedNotifiedIds = new Set<string>();

/** 中断の合図を、同じセッションについて一度だけ送る（gurupo-transcriptfix2） */
export function notifyBotInterviewAbortedOnce(
  payload: Omit<BotNotifyPayload, "event" | "aborted">,
  getIdToken: () => Promise<string | null>
): Promise<boolean> {
  const id = String(payload.sessionId ?? "");
  if (!id) return Promise.resolve(false);
  if (abortedNotifiedIds.has(id)) return Promise.resolve(true);
  abortedNotifiedIds.add(id);
  return notifyBotInterview({ ...payload, event: "interview_finished", aborted: true }, getIdToken);
}

export function clearAbortedNotifyForTest(): void {
  abortedNotifiedIds.clear();
}

export type DiscardedBotInterview = {
  sessionId: string;
  storeName: string;
  appointmentAt: string;
  meetLink: string;
};

/** 再開待ちの下書きがボット録音なら、中断の合図に使う内容を取り出す（gurupo-transcriptfix3） */
export function discardedBotInterviewFromDraft(
  draft:
    | {
        recordingMode?: string;
        botSessionId?: string;
        botMeetLink?: string;
        sessionStore?: {
          name?: string;
          appointmentDate?: string;
          appointmentTime?: string;
        } | null;
      }
    | null
    | undefined
): DiscardedBotInterview | null {
  if (!draft || draft.recordingMode !== "bot") return null;
  const sessionId = String(draft.botSessionId ?? "");
  if (!sessionId) return null;
  const store = draft.sessionStore;
  const appointmentAt = store
    ? `${store.appointmentDate || ""} ${store.appointmentTime || ""}`.trim()
    : "";
  return {
    sessionId,
    storeName: store?.name ?? "",
    appointmentAt,
    meetLink: draft.botMeetLink ?? "",
  };
}

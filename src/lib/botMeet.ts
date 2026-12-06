/**
 * ボット録音（Google Meet）モード（gurupo-botmeet）。
 * 設定の正は users/{uid}（botMeetEnabled / botMeetLink）。localStorage はキャッシュと退避先。
 */

/** 本番JSで確認するための目印 */
export const GURUPO_BOTMEET = "gurupo-botmeet";

const ENABLED_KEY_PREFIX = "gurupo_bot_meet_enabled_v1";
const LINK_KEY_PREFIX = "gurupo_bot_meet_link_v1";
/** 以前の端末共通キー（移行用） */
const LEGACY_ENABLED_KEY = "gurupo_bot_meet_enabled_v1";
const LEGACY_LINK_KEY = "gurupo_bot_meet_link_v1";
/**
 * 端末共通キーを一度引き継いだ印。"1" なら以後だれも引き継がない（共通キー自体は消さずに残す）。
 * 共有端末で、別の人が古いオンの設定を引き継いでしまうのを防ぐ。
 */
export const LEGACY_MIGRATED_KEY = "gurupo_bot_meet_legacy_migrated_v1";

function isLegacyMigrated(): boolean {
  return window.localStorage.getItem(LEGACY_MIGRATED_KEY) === "1";
}
function markLegacyMigrated(): void {
  window.localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
}
/**
 * この修正より前に、だれかがすでに引き継いでいるか（アカウント別のキーが端末にあるか）。
 * 印が無い端末でも、すでに引き継ぎ済みなら別の人には引き継がせない。
 */
function hasAnyAccountKey(): boolean {
  const ls = window.localStorage;
  if (typeof ls.length !== "number" || typeof ls.key !== "function") return false;
  for (let i = 0; i < ls.length; i += 1) {
    const k = ls.key(i);
    if (!k) continue;
    if (k.startsWith(`${ENABLED_KEY_PREFIX}:`) || k.startsWith(`${LINK_KEY_PREFIX}:`)) {
      if (!k.endsWith(":anon")) return true;
    }
  }
  return false;
}
function hasUnmigratedLegacy(): boolean {
  if (isLegacyMigrated()) return false;
  return (
    window.localStorage.getItem(LEGACY_ENABLED_KEY) !== null ||
    window.localStorage.getItem(LEGACY_LINK_KEY) !== null
  );
}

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
    const enabledRaw = window.localStorage.getItem(enabledKey);
    const linkRaw = window.localStorage.getItem(linkKey);
    // 以前の端末共通キーから、この端末で最初の1人のアカウント用へ一度だけ移す。
    // 引き継いだら印を付け、以後はだれも引き継がない（共通キーは消さずに残す）。
    if (storageUid(uid) !== "anon" && hasUnmigratedLegacy()) {
      if (enabledRaw !== null || linkRaw !== null || hasAnyAccountKey()) {
        // 自分の設定がある・すでにだれかが引き継いでいる → 引き継がずに印だけ付ける
        markLegacyMigrated();
      } else {
        const legacyEnabled = window.localStorage.getItem(LEGACY_ENABLED_KEY);
        const legacyLink = window.localStorage.getItem(LEGACY_LINK_KEY);
        const migrated = {
          enabled: legacyEnabled === "1",
          meetLink: normalizeMeetLink(legacyLink ?? ""),
        };
        saveBotMeetSettings(migrated, uid);
        markLegacyMigrated();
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

// ---- アカウント保存（users/{uid} の botMeetEnabled / botMeetLink） ----
// localStorage は同期読み取り用のキャッシュ兼、保存失敗時の退避先。
// 書き込みは追加フィールドだけの updateDoc（role / active / approved は含めない）なので firestore.rules の変更は不要。

const PENDING_KEY_PREFIX = "gurupo_bot_meet_pending_v1";

function pendingKey(uid: string): string {
  return `${PENDING_KEY_PREFIX}:${storageUid(uid)}`;
}
function setPending(uid: string, on: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (on) window.localStorage.setItem(pendingKey(uid), "1");
    else window.localStorage.removeItem(pendingKey(uid));
  } catch {
    // ignore
  }
}
function hasPending(uid: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(pendingKey(uid)) === "1";
  } catch {
    return false;
  }
}
function hasAnyLocal(uid: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.localStorage.getItem(botMeetEnabledStorageKey(uid)) !== null ||
      window.localStorage.getItem(botMeetLinkStorageKey(uid)) !== null ||
      // 引き継ぎ済みの共通キーは、この人の設定とはみなさない
      hasUnmigratedLegacy()
    );
  } catch {
    return false;
  }
}

/** アカウントへ保存する。成功なら true。失敗時は localStorage に退避済みで、次回の読み込み時に再試行する */
export async function saveBotMeetSettingsToAccount(next: BotMeetSettings, uid: string): Promise<boolean> {
  const normalized = { enabled: next.enabled, meetLink: normalizeMeetLink(next.meetLink) };
  saveBotMeetSettings(normalized, uid);
  if (!uid) return false;
  setPending(uid, true);
  try {
    const [{ doc, updateDoc }, { db }] = await Promise.all([
      import("firebase/firestore"),
      import("./firebase"),
    ]);
    if (!db) throw new Error("db unavailable");
    await updateDoc(doc(db, "users", uid), {
      botMeetEnabled: normalized.enabled,
      botMeetLink: normalized.meetLink,
    });
    setPending(uid, false);
    return true;
  } catch {
    return false;
  }
}

/**
 * アカウントの設定を読み込む。
 * (a) アカウントに設定あり → それを使い、localStorage キャッシュも更新
 * (b) 無い → uid 付き localStorage → 旧共通キー（readBotMeetSettings）。値があれば初回移行としてアカウントへ書く
 * 保存失敗の退避が残っている場合は、端末の値をアカウントへ再送する。
 * 読み取り失敗時は端末キャッシュ（無ければオフ）を返す。
 */
export async function loadBotMeetSettingsFromAccount(uid: string): Promise<BotMeetSettings> {
  const local = readBotMeetSettings(uid);
  if (!uid) return local;
  try {
    const [{ doc, getDoc }, { db }] = await Promise.all([
      import("firebase/firestore"),
      import("./firebase"),
    ]);
    if (!db) return local;
    const snap = await getDoc(doc(db, "users", uid));
    const data = snap.exists() ? snap.data() : undefined;
    const hasAccount =
      !!data && (typeof data.botMeetEnabled === "boolean" || typeof data.botMeetLink === "string");
    if (hasAccount && !hasPending(uid)) {
      const fromAccount: BotMeetSettings = {
        enabled: data!.botMeetEnabled === true,
        meetLink: typeof data!.botMeetLink === "string" ? normalizeMeetLink(data!.botMeetLink) : "",
      };
      saveBotMeetSettings(fromAccount, uid);
      return fromAccount;
    }
    if (snap.exists() && (hasPending(uid) || hasAnyLocal(uid))) {
      await saveBotMeetSettingsToAccount(local, uid);
    }
    return local;
  } catch {
    return local;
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

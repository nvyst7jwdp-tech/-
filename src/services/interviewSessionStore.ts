import { mergeAudioBlobsToWav } from "../lib/audioMerge";
import {
  getImportedAudioDurationSec,
  isImportableAudioFileAsync,
  resolveImportedAudioMimeAsync,
  UNSUPPORTED_IMPORT_MESSAGE,
} from "../lib/externalRecorder";
import {
  appendActiveChunk,
  clearActiveChunks,
  getActiveSegmentBlob,
} from "../lib/localAudioCache";
import type { UserProfile } from "../types/gurupo";
import {
  discardedBotInterviewFromDraft,
  type DiscardedBotInterview,
} from "../lib/botMeet";
import { normalizeProductNameList } from "../data/productMaster";
import {
  completeInterviewOutcome,
  getLocalTodayYmd,
  syncStoreOutcome,
  uploadRecordingOnly,
  createBotWaitingRecording,
  type InterviewOutcome,
  type RecordingRecord,
  type ScheduledInterviewStore,
} from "./recordingService";

export type InterviewStep = 1 | 2 | 3 | 4 | 5;
export type RecordingSegment = "interview" | "closing";
export type RecordingMode = "external" | "inapp" | "bot";

export interface PendingUploadItem {
  tempId: string;
  title: string;
  storeId?: string;
  storeName?: string;
  ownerName: string;
  recordedAt: string;
  interviewDate: string;
  durationSec: number;
  outcome?: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
}

export interface ResumableInterviewDraft {
  activeStep: InterviewStep;
  sessionStore: ScheduledInterviewStore | null;
  checkedPhotos: Record<number, boolean>;
  checkedQuestions: Record<number, boolean>;
  outcome: InterviewOutcome;
  followUpDate: string;
  followUpTime: string;
  proposedProducts: string[];
  contractProducts: string[];
  activeRecordingId: string | null;
  recordingSegment: RecordingSegment;
  interviewDurationSec: number;
  closingDurationSec: number;
  wasInterrupted: boolean;
  savedAt: string;
  recordingMode?: RecordingMode;
  importedFileName?: string;
  /** ボット録音の取材セッションID（gurupo-botmeet） */
  botSessionId?: string;
  /** Meet のリンク（再開後も「開く」導線を出す。gurupo-transcriptfix2） */
  botMeetLink?: string;
  botMeetOpenFailed?: boolean;
}

export interface InterviewSessionState {
  isSessionActive: boolean;
  pendingResume: ResumableInterviewDraft | null;
  activeStep: InterviewStep;
  sessionStore: ScheduledInterviewStore | null;
  checkedPhotos: Record<number, boolean>;
  checkedQuestions: Record<number, boolean>;
  outcome: InterviewOutcome;
  followUpDate: string;
  followUpTime: string;
  proposedProducts: string[];
  contractProducts: string[];
  isRecording: boolean;
  recordingSegment: RecordingSegment;
  elapsedSec: number;
  wasInterrupted: boolean;
  closingStopped: boolean;
  uploadingAudio: boolean;
  /** 完了処理の最中（二重タップ防止。gurupo-inapprec2） */
  finishInProgress: boolean;
  errorMsg: string;
  statusMsg: string;
  toastMsg: string;
  activeRecordingId: string | null;
  pendingUploads: PendingUploadItem[];
  recordingMode: RecordingMode;
  importedFileName: string;
  /** ボット録音の取材セッションID（gurupo-botmeet） */
  botSessionId: string;
  /** ボットへの通知に失敗したときの小さな案内（取材は止めない。gurupo-botmeet） */
  botNotice: string;
  /** ボット録音で使う Meet のリンク（バナーの「開く」用。gurupo-transcriptfix2） */
  botMeetLink: string;
  /** window.open が null を返した（ポップアップが開けなかった） */
  botMeetOpenFailed: boolean;
}

const STORAGE_KEY = "gurupo_active_interview_v1";

function loadPersistedDraft(): ResumableInterviewDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ResumableInterviewDraft> & {
      isSessionActive?: boolean;
    };
    if (!parsed || !parsed.isSessionActive) return null;
    return {
      activeStep: (parsed.activeStep as InterviewStep) ?? 1,
      sessionStore: parsed.sessionStore ?? null,
      checkedPhotos: parsed.checkedPhotos ?? {},
      checkedQuestions: parsed.checkedQuestions ?? {},
      outcome: parsed.outcome ?? "掲載のみ",
      proposedProducts: Array.isArray(parsed.proposedProducts)
        ? normalizeProductNameList(parsed.proposedProducts.map(String))
        : [],
      contractProducts: Array.isArray(parsed.contractProducts)
        ? normalizeProductNameList(parsed.contractProducts.map(String))
        : [],
      followUpDate: parsed.followUpDate ?? getLocalTodayYmd(),
      followUpTime: parsed.followUpTime ?? "",
      activeRecordingId: parsed.activeRecordingId ?? null,
      recordingSegment: parsed.recordingSegment === "closing" ? "closing" : "interview",
      interviewDurationSec:
        typeof parsed.interviewDurationSec === "number" ? parsed.interviewDurationSec : 0,
      closingDurationSec:
        typeof parsed.closingDurationSec === "number" ? parsed.closingDurationSec : 0,
      wasInterrupted: Boolean(parsed.wasInterrupted),
      savedAt: parsed.savedAt ?? new Date().toISOString(),
      recordingMode:
        parsed.recordingMode === "external" ||
          parsed.recordingMode === "inapp" ||
          parsed.recordingMode === "bot"
          ? parsed.recordingMode
          : parsed.wasInterrupted ||
            (typeof parsed.interviewDurationSec === "number" && parsed.interviewDurationSec > 0)
          ? "inapp"
          : "external",
      importedFileName: typeof parsed.importedFileName === "string" ? parsed.importedFileName : "",
      botSessionId: typeof parsed.botSessionId === "string" ? parsed.botSessionId : "",
      botMeetLink: typeof parsed.botMeetLink === "string" ? parsed.botMeetLink : "",
      botMeetOpenFailed: Boolean(parsed.botMeetOpenFailed),
    };
  } catch {
    return null;
  }
}

const initialDraft = loadPersistedDraft();

let state: InterviewSessionState = {
  isSessionActive: false,
  pendingResume: initialDraft,
  activeStep: initialDraft?.activeStep ?? 1,
  sessionStore: initialDraft?.sessionStore ?? null,
  checkedPhotos: initialDraft?.checkedPhotos ?? {},
  checkedQuestions: initialDraft?.checkedQuestions ?? {},
  outcome: initialDraft?.outcome ?? "掲載のみ",
  followUpDate: initialDraft?.followUpDate ?? getLocalTodayYmd(),
  followUpTime: initialDraft?.followUpTime ?? "",
  proposedProducts: initialDraft?.proposedProducts ?? [],
  contractProducts: initialDraft?.contractProducts ?? [],
  isRecording: false,
  recordingSegment: initialDraft?.recordingSegment ?? "interview",
  elapsedSec: 0,
  wasInterrupted: Boolean(initialDraft?.wasInterrupted),
  closingStopped: initialDraft?.activeStep === 5,
  uploadingAudio: false,
  finishInProgress: false,
  errorMsg: "",
  statusMsg: "",
  toastMsg: "",
  activeRecordingId: initialDraft?.activeRecordingId ?? null,
  pendingUploads: [],
  recordingMode: initialDraft?.recordingMode ?? "external",
  importedFileName: initialDraft?.importedFileName ?? "",
  botSessionId: initialDraft?.botSessionId ?? "",
  botNotice: "",
  botMeetLink: initialDraft?.botMeetLink ?? "",
  botMeetOpenFailed: Boolean(initialDraft?.botMeetOpenFailed),
};

const listeners = new Set<() => void>();

let mediaRecorder: MediaRecorder | null = null;
let mediaStream: MediaStream | null = null;
let chunks: Blob[] = [];
let timerId: number | null = null;
let toastTimerId: number | null = null;
let currentProfile: UserProfile | null = null;
let stopResolver: ((res: { blob: Blob; durationSec: number } | null) => void) | null = null;
let wakeLockSentinel: WakeLockSentinelLike | null = null;
let lifecycleBound = false;
/** マイク許可の待ち中に二重に録音を始めないためのフラグ */
let startingRecording = false;
let segmentStartedAtMs = 0;
let baseElapsedSec = 0;
let keepaliveAudioEl: HTMLAudioElement | null = null;
let keepaliveAudioUrl: string | null = null;

// 前半（インタビュー）と後半（ぐるポの説明〜今後について手前）の音声を配列で累積保持（ロック中断時も上書きしない）
let interviewAudioBlobs: Blob[] = [];
let interviewDurationSec = initialDraft?.interviewDurationSec ?? 0;
let closingAudioBlobs: Blob[] = [];
let closingDurationSec = initialDraft?.closingDurationSec ?? 0;

function createSilentWavUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i += 1) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

function startSilentAudioKeepalive(storeName?: string): void {
  if (typeof window === "undefined" || typeof Audio === "undefined") return;
  try {
    if (!keepaliveAudioEl) {
      keepaliveAudioUrl = createSilentWavUrl();
      const audio = new Audio(keepaliveAudioUrl);
      audio.loop = true;
      audio.volume = 0.01;
      audio.setAttribute("playsinline", "true");
      keepaliveAudioEl = audio;
    }
    void keepaliveAudioEl.play().catch(() => {});

    if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
      const ms = navigator.mediaSession;
      if (typeof MediaMetadata !== "undefined") {
        ms.metadata = new MediaMetadata({
          title: storeName ? `${storeName} 取材録音中` : "ぐるポ 取材録音中",
          artist: "ぐるポ 営業ポータル",
        });
      }
      ms.playbackState = "playing";
    }
  } catch {
    // ignore keepalive errors on unsupported browsers
  }
}

function stopSilentAudioKeepalive(): void {
  if (keepaliveAudioEl) {
    try {
      keepaliveAudioEl.pause();
      keepaliveAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof navigator !== "undefined" && "mediaSession" in navigator) {
    try {
      navigator.mediaSession.playbackState = "none";
    } catch {
      // ignore
    }
  }
}

function persistSessionToStorage() {
  if (typeof window === "undefined") return;
  try {
    if (!state.isSessionActive && !state.pendingResume) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    if (state.isSessionActive) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isSessionActive: true,
          activeStep: state.activeStep,
          sessionStore: state.sessionStore,
          checkedPhotos: state.checkedPhotos,
          checkedQuestions: state.checkedQuestions,
          outcome: state.outcome,
          followUpDate: state.followUpDate,
          followUpTime: state.followUpTime,
          proposedProducts: state.proposedProducts,
          contractProducts: state.contractProducts,
          activeRecordingId: state.activeRecordingId,
          recordingSegment: state.recordingSegment,
          interviewDurationSec,
          closingDurationSec,
          wasInterrupted: state.wasInterrupted,
          savedAt: new Date().toISOString(),
          recordingMode: state.recordingMode,
          importedFileName: state.importedFileName,
          botSessionId: state.botSessionId,
          botMeetLink: state.botMeetLink,
          botMeetOpenFailed: state.botMeetOpenFailed,
        })
      );
    }
  } catch {
    // ignore storage quota errors
  }
}

function setState(patch: Partial<InterviewSessionState>) {
  state = { ...state, ...patch };
  persistSessionToStorage();
  listeners.forEach((fn) => fn());
}

/** 完了の二重タップ防止・録音中の別店舗開始の防止（目印: gurupo-inapprec2）。 */
export const INAPPREC2_MARKER = "gurupo-inapprec2";
if (typeof globalThis !== "undefined") {
  (globalThis as unknown as Record<string, unknown>).__gurupoInapprec2 = INAPPREC2_MARKER;
}

/** アプリ内録音を標準にする変更（目印: gurupo-inapprec）。取材開始でショートカットへ飛ばない。 */
export const INAPPREC_MARKER = "gurupo-inapprec";
if (typeof globalThis !== "undefined") {
  (globalThis as unknown as Record<string, unknown>).__gurupoInapprec = INAPPREC_MARKER;
}

type WakeLockSentinelLike = {
  release: () => Promise<void>;
  addEventListener?: (type: "release", listener: () => void) => void;
};

async function acquireWakeLock(): Promise<void> {
  if (typeof navigator === "undefined") return;
  const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> } }).wakeLock;
  if (!wl || typeof wl.request !== "function") return;
  try {
    if (wakeLockSentinel) return;
    const sentinel = await wl.request("screen");
    wakeLockSentinel = sentinel;
    // 画面が一度隠れるとロックは外れる。戻ったときに取り直せるよう参照を捨てる
    sentinel.addEventListener?.("release", () => {
      if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
    });
  } catch {
    wakeLockSentinel = null;
  }
}

function releaseWakeLock(): void {
  if (!wakeLockSentinel) return;
  const target = wakeLockSentinel;
  wakeLockSentinel = null;
  void target.release().catch(() => {});
}

function ensureLifecycleListeners(): void {
  if (lifecycleBound || typeof document === "undefined" || typeof window === "undefined") return;
  lifecycleBound = true;

  const flushRecorder = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      try {
        mediaRecorder.requestData();
      } catch {
        // ignore if unsupported
      }
    }
    persistSessionToStorage();
  };

  const tryResumeOnReturn = () => {
    if (state.isRecording) {
      const tracks = mediaStream?.getAudioTracks() ?? [];
      // muted は一時的なことがあり、録音が続いているのに止めてしまうので ended だけを見る
      const dead = tracks.length > 0 && tracks.every((t) => t.readyState === "ended");
      const recorderStopped = !mediaRecorder || mediaRecorder.state === "inactive";
      if (dead || recorderStopped) {
        if (mediaRecorder && mediaRecorder.state !== "inactive") {
          try {
            mediaRecorder.stop();
          } catch {
            // ignore
          }
        } else {
          setState({
            isRecording: false,
            wasInterrupted: true,
            statusMsg: "録音が止まりました。それまでの音声は保存されています。「続きを録音」を押すと続きから録音します。",
          });
        }
        return;
      }
      void acquireWakeLock();
      startSilentAudioKeepalive(state.sessionStore?.name);
      if (segmentStartedAtMs > 0) {
        const nowElapsed = baseElapsedSec + Math.max(0, Math.floor((Date.now() - segmentStartedAtMs) / 1000));
        if (nowElapsed !== state.elapsedSec) {
          setState({ elapsedSec: nowElapsed });
        }
      }
      return;
    }
    // 戻ってきたときに自動で録音を再開しない。iOS は操作なしのマイク再開を断ることがあり、
    // 再開できたかどうかも分からないため、「続きを録音」ボタンで本人に押してもらう（gurupo-inapprec）。
    void currentProfile;
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushRecorder();
    } else if (document.visibilityState === "visible") {
      tryResumeOnReturn();
    }
  });
  window.addEventListener("focus", tryResumeOnReturn);
  window.addEventListener("pagehide", flushRecorder);
  window.addEventListener("beforeunload", flushRecorder);
}

export function showAppToast(msg: string): void {
  if (toastTimerId !== null) {
    window.clearTimeout(toastTimerId);
    toastTimerId = null;
  }
  setState({ toastMsg: msg });
  toastTimerId = window.setTimeout(() => {
    setState({ toastMsg: "" });
    toastTimerId = null;
  }, 3500);
}

export function getInterviewSessionState(): InterviewSessionState {
  return state;
}

export function subscribeInterviewSession(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function confirmResumeInterview(profile: UserProfile): void {
  currentProfile = profile;
  const draft = state.pendingResume;
  if (!draft) return;
  interviewDurationSec = draft.interviewDurationSec ?? 0;
  closingDurationSec = draft.closingDurationSec ?? 0;

  setState({
    isSessionActive: true,
    pendingResume: null,
    activeStep: draft.activeStep,
    sessionStore: draft.sessionStore,
    checkedPhotos: draft.checkedPhotos,
    checkedQuestions: draft.checkedQuestions,
    outcome: draft.outcome,
    followUpDate: draft.followUpDate,
    followUpTime: draft.followUpTime,
    proposedProducts: draft.proposedProducts,
    contractProducts: draft.contractProducts,
    activeRecordingId: draft.activeRecordingId,
    recordingSegment: draft.recordingSegment ?? "interview",
    wasInterrupted: draft.wasInterrupted,
    closingStopped: draft.activeStep === 5,
    errorMsg: "",
    recordingMode: draft.recordingMode ?? "external",
    importedFileName: draft.importedFileName ?? "",
    botSessionId: draft.botSessionId ?? "",
    botMeetLink: draft.botMeetLink ?? "",
    botMeetOpenFailed: Boolean(draft.botMeetOpenFailed),
  });

  // IndexedDBから中断前の録音チャンクを復旧
  const restored = (async () => {
    const [recInterview, recClosing] = await Promise.all([
      getActiveSegmentBlob("interview"),
      getActiveSegmentBlob("closing"),
    ]);
    if (recInterview && interviewAudioBlobs.length === 0) {
      interviewAudioBlobs = [recInterview.blob];
    }
    if (recClosing && closingAudioBlobs.length === 0) {
      closingAudioBlobs = [recClosing.blob];
    }
  })();
  // 「再開する」を押した操作の流れの中でマイクを取りに行く（あとで await すると iOS が許可を出さないことがある）。
  // 録音の開始自体は、前回のチャンクを読み終えてから（gurupo-inapprec）。
  // 取り込んだ録音があるときは、二重にしないためアプリ内録音を始めない。
  if (state.recordingMode === "inapp" && !draft.importedFileName && !state.isRecording) {
    // 続きは、止まっていたときの区分（前半 interview／後半 closing）に入れる。ステップ番号では決めない（gurupo-inapprec2）
    void startSessionRecording(draft.recordingSegment === "closing" ? "closing" : "interview", true, restored);
  } else {
    void restored;
  }
}

/** @returns 破棄した下書きがボット録音なら、中断の合図に使う内容。それ以外は null */
export function discardResumeInterview(): DiscardedBotInterview | null {
  const aborted = discardedBotInterviewFromDraft(state.pendingResume);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  interviewAudioBlobs = [];
  interviewDurationSec = 0;
  closingAudioBlobs = [];
  closingDurationSec = 0;
  void clearActiveChunks();
  setState({
    pendingResume: null,
    isSessionActive: false,
    activeStep: 1,
    sessionStore: null,
    activeRecordingId: null,
    wasInterrupted: false,
    closingStopped: false,
  });
  return aborted;
}

function pickSupportedMimeType(): string {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return "";
  }
  const candidates = [
    "audio/mp4",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
}

export async function startSessionRecording(
  segment: RecordingSegment = "interview",
  isResume = false,
  /** 録音開始前に終わらせておく処理（前回チャンクの削除など） */
  beforeStart?: Promise<unknown>
): Promise<void> {
  if (state.isRecording || startingRecording) return;
  startingRecording = true;
  ensureLifecycleListeners();
  const initialElapsed = isResume ? state.elapsedSec : 0;
  setState({
    errorMsg: "",
    recordingSegment: segment,
    wasInterrupted: false,
    ...(isResume ? { statusMsg: "録音を再開しました。" } : {}),
  });

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    startingRecording = false;
    setState({
      errorMsg: "このブラウザはマイク録音に対応していません。SafariまたはChromeで開いてください。",
    });
    return;
  }
  if (typeof MediaRecorder === "undefined") {
    startingRecording = false;
    setState({ errorMsg: "MediaRecorder APIが利用できません。" });
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaStream = stream;
    const preferredMime = pickSupportedMimeType();

    let recorder: MediaRecorder;
    try {
      recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime, audioBitsPerSecond: 32000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
    } catch {
      recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
    }

    const actualMime = recorder.mimeType || preferredMime || "audio/webm";
    chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
        // 1秒ごとにIndexedDBへ逐次保存（アプリ終了・ロック耐性）
        void appendActiveChunk(segment, e.data, actualMime);
      }
    };

    stream.getAudioTracks().forEach((track) => {
      track.onended = () => {
        if (mediaRecorder && mediaRecorder.state === "recording") {
          try {
            mediaRecorder.stop();
          } catch {
            // ignore
          }
        }
      };
      // iOS は画面ロックや他アプリへの切り替えでマイクを止める（track が ended になることがある）。
      // ended にならずに無音だけになる場合もあるので、戻ったときに確かめる。
    });

    recorder.onstop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      releaseWakeLock();
      stopSilentAudioKeepalive();
      stream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
      const elapsedForRun =
        segmentStartedAtMs > 0
          ? Math.max(1, Math.floor((Date.now() - segmentStartedAtMs) / 1000))
          : Math.max(1, state.elapsedSec - baseElapsedSec);
      const totalSegmentDur = Math.max(1, baseElapsedSec + elapsedForRun);
      const currentBlob = new Blob(chunks, { type: actualMime });
      const resolve = stopResolver;
      stopResolver = null;

      if (resolve) {
        setState({ isRecording: false, wasInterrupted: false });
        resolve(currentBlob.size > 0 ? { blob: currentBlob, durationSec: totalSegmentDur } : null);
      } else {
        // 端末ロックやOS制御などによる予期せぬ中断：これまでの音声に累積追加し、「続きを録音」で続きから録音する
        if (currentBlob.size > 0) {
          if (segment === "interview") {
            interviewAudioBlobs.push(currentBlob);
            interviewDurationSec += elapsedForRun;
          } else {
            closingAudioBlobs.push(currentBlob);
            closingDurationSec += elapsedForRun;
          }
        }
        setState({
          isRecording: false,
          wasInterrupted: true,
          statusMsg: "録音が止まりました。それまでの音声は保存されています。「続きを録音」を押すと続きから録音します。",
        });
      }
    };

    if (beforeStart) {
      try {
        await beforeStart;
      } catch {
        // 削除に失敗しても録音は始める
      }
    }
    mediaRecorder = recorder;
    baseElapsedSec = initialElapsed;
    segmentStartedAtMs = Date.now();
    recorder.start(1000);
    void acquireWakeLock();
    startSilentAudioKeepalive(state.sessionStore?.name);
    setState({
      isRecording: true,
      elapsedSec: initialElapsed,
      recordingSegment: segment,
      closingStopped: segment === "closing" ? false : state.closingStopped,
    });
    timerId = window.setInterval(() => {
      const elapsed = baseElapsedSec + Math.max(0, Math.floor((Date.now() - segmentStartedAtMs) / 1000));
      setState({ elapsedSec: elapsed });
    }, 1000);
    startingRecording = false;
  } catch (err) {
    startingRecording = false;
    setState({
      errorMsg:
        err instanceof Error && err.name === "NotAllowedError"
          ? "マイクへのアクセスが許可されていません。端末・ブラウザの設定でマイクを許可してください。ボイスメモで録音して、あとから取り込むこともできます。"
          : "録音を開始できませんでした。ボイスメモで録音して、あとから取り込むこともできます。",
    });
  }
}

function stopRecordingAsync(): Promise<{ blob: Blob; durationSec: number } | null> {
  if (!mediaRecorder || mediaRecorder.state === "inactive") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    stopResolver = resolve;
    try {
      mediaRecorder?.stop();
    } catch {
      stopResolver = null;
      resolve(null);
    }
  });
}

export function stopSessionRecording(): void {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    try {
      mediaRecorder.stop();
    } catch {
      // ignore
    }
  }
}

function saveSegmentInBackground(params: {
  profile: UserProfile;
  blob: Blob;
  analysisBlobs?: Blob[];
  mergePromise?: Promise<{ blob: Blob; mimeType: string }>;
  mimeType: string;
  durationSec: number;
  recordingType: "interview" | "full";
  store: ScheduledInterviewStore | null;
  outcome?: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
  selectedProducts?: string[];
  contractProducts?: string[];
}) {
  const {
    profile,
    blob,
    analysisBlobs,
    mergePromise,
    mimeType,
    durationSec,
    recordingType,
    store,
    outcome,
    followUpDate,
    followUpTime,
    selectedProducts,
    contractProducts,
  } = params;
  const tempId = `temp-${recordingType}-${Date.now()}`;
  const suffix = recordingType === "interview" ? "インタビュー" : "取材（全体）";
  const title = store ? `${store.name} ${suffix}` : suffix;

  const pendingItem: PendingUploadItem = {
    tempId,
    title,
    storeId: store?.id,
    storeName: store?.name,
    ownerName: profile.name,
    recordedAt: new Date().toISOString(),
    interviewDate: getLocalTodayYmd(),
    durationSec,
    outcome,
    followUpDate,
    followUpTime,
  };

  setState({
    uploadingAudio: true,
    pendingUploads: [pendingItem, ...state.pendingUploads],
  });

  void uploadRecordingOnly({
    profile,
    audioBlob: blob,
    analysisBlobs,
    mergePromise,
    mimeType,
    durationSec,
    title,
    recordingType,
    storeId: store?.id,
    storeName: store?.name,
  })
    .then(async (saved: RecordingRecord) => {
      if (recordingType === "full") {
        setState({ activeRecordingId: saved.id });
        if (outcome) {
          await completeInterviewOutcome({
            profile,
            recordingId: saved.id,
            storeId: store?.id,
            storeName: store?.name,
            outcome,
            followUpDate,
            followUpTime,
            selectedProducts,
            contractProducts,
          });
        }
      }
      setState({
        statusMsg: `${suffix}を保存し、文字起こし・分析を作成中です。`,
      });
    })
    .catch((err) => {
      setState({
        errorMsg: err instanceof Error ? err.message : `${suffix}の保存に失敗しました。`,
      });
    })
    .finally(() => {
      setState({
        uploadingAudio: false,
        pendingUploads: state.pendingUploads.filter((p) => p.tempId !== tempId),
      });
    });
}

export const BLOCKED_START_ACTIVE_MESSAGE =
  "いま進行中の取材があります。先に今の取材を完了するか、中断してください。音声は消していません。";
export const BLOCKED_START_RESUME_MESSAGE =
  "途中の取材が残っています。先に「再開する」か「破棄する」を選んでください。音声は消していません。";

/** 進行中の取材、または途中の取材（再開待ち）があるか。あるときは新しい取材を始めない。 */
export function hasUnfinishedInterview(): boolean {
  return Boolean(
    state.isSessionActive ||
      state.pendingResume ||
      state.isRecording ||
      startingRecording ||
      interviewAudioBlobs.length > 0 ||
      closingAudioBlobs.length > 0
  );
}

/** @returns 取材を始めたら true。進行中・再開待ちの取材があるときは何も消さずに false */
export function beginInterviewSessionState(
  profile: UserProfile,
  store: ScheduledInterviewStore | null,
  options?: {
    /** ボット録音（Google Meet）で始める。ぐるポの中の録音・マイクは使わない（gurupo-botmeet） */
    bot?: boolean;
    botSessionId?: string;
    meetLink?: string;
    meetOpenFailed?: boolean;
  }
): boolean {
  currentProfile = profile;
  if (hasUnfinishedInterview()) {
    setState({
      errorMsg: state.isSessionActive || state.isRecording ? BLOCKED_START_ACTIVE_MESSAGE : BLOCKED_START_RESUME_MESSAGE,
    });
    return false;
  }
  const botMode = Boolean(options?.bot);
  interviewAudioBlobs = [];
  interviewDurationSec = 0;
  closingAudioBlobs = [];
  closingDurationSec = 0;
  // 前回のチャンクを消してから録音を始める（新しい録音の先頭を消さないよう順番を守る）
  // ボット録音では、ぐるポの中の録音もそのチャンクも使わないので触らない
  const clearedChunks = botMode ? Promise.resolve() : clearActiveChunks();
  setState({
    isSessionActive: true,
    pendingResume: null,
    activeStep: 1,
    sessionStore: store,
    checkedPhotos: {},
    checkedQuestions: {},
    outcome: "掲載のみ",
    followUpDate: getLocalTodayYmd(),
    followUpTime: "",
    proposedProducts: [],
    contractProducts: [],
    recordingSegment: "interview",
    elapsedSec: 0,
    wasInterrupted: false,
    closingStopped: false,
    errorMsg: "",
    statusMsg: "",
    activeRecordingId: null,
    // 取材開始でアプリの外（ボイスメモ）へ飛ばないよう、標準はアプリ内録音（gurupo-inapprec）
    // ボット録音がオンのときだけ "bot"（ぐるポの中の録音は始めない。gurupo-botmeet）
    recordingMode: botMode ? "bot" : "inapp",
    importedFileName: "",
    botSessionId: botMode ? options?.botSessionId ?? "" : "",
    botNotice: "",
    botMeetLink: botMode ? options?.meetLink ?? "" : "",
    botMeetOpenFailed: botMode ? Boolean(options?.meetOpenFailed) : false,
  });
  if (botMode) return true;
  // ボタンを押した操作の流れの中でマイクを取りに行く（iOS は操作から離れると許可を出さないことがある）
  void startSessionRecording("interview", false, clearedChunks);
  return true;
}

export function setBotNotice(msg: string): void {
  setState({ botNotice: msg });
}

export function goToInterviewStep(profile: UserProfile, nextStep: InterviewStep): void {
  currentProfile = profile;
  const prevStep = state.activeStep;

  // ステップ3（インタビュー）開始で前半録音を自動開始（アプリ内録音のときだけ）
  if (
    state.recordingMode === "inapp" &&
    nextStep === 3 &&
    prevStep < 3 &&
    !state.isRecording &&
    interviewAudioBlobs.length === 0
  ) {
    setState({ activeStep: nextStep });
    void startSessionRecording("interview");
    return;
  }

  // ステップ3（インタビュー）終了 → ステップ4（ぐるポの説明）→ ステップ5（今後について）：
  // アプリ内録音のときは止めず、ステップ5完了（取材終了）まで1本の音声として継続する
  if (nextStep === 4 || nextStep === 5) {
    setState({ activeStep: nextStep, closingStopped: false });
    if (
      state.recordingMode === "inapp" &&
      !state.isRecording &&
      interviewAudioBlobs.length === 0 &&
      closingAudioBlobs.length === 0
    ) {
      void startSessionRecording("interview");
    }
    return;
  }

  setState({ activeStep: nextStep });
}

export function updateSessionFields(patch: Partial<InterviewSessionState>): void {
  setState(patch);
}

export function cancelInterviewSessionState(): void {
  if (state.isRecording) {
    stopSessionRecording();
  }
  releaseWakeLock();
  stopSilentAudioKeepalive();
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  interviewAudioBlobs = [];
  interviewDurationSec = 0;
  closingAudioBlobs = [];
  closingDurationSec = 0;
  void clearActiveChunks();
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    wasInterrupted: false,
    closingStopped: false,
    recordingMode: "external",
    importedFileName: "",
    botSessionId: "",
    botNotice: "",
    botMeetLink: "",
    botMeetOpenFailed: false,
  });
}

/** 完了処理の最中フラグ（同期で立てる）。二重タップで録音が2件できるのを防ぐ（gurupo-inapprec2） */
let finishInProgress = false;

/** @returns 完了処理を始めたら true。すでに完了中、または進行中の取材がなければ false */
export function finishInterviewNonBlocking(profile: UserProfile): boolean {
  currentProfile = profile;
  if (finishInProgress || !state.isSessionActive) return false;
  finishInProgress = true;
  setState({ finishInProgress: true });
  const st = state.sessionStore;
  const chosenOutcome = state.outcome;
  const chosenProposed = state.proposedProducts;
  const chosenContract = state.contractProducts;
  const chosenFollowUpDate = chosenOutcome === "再対応" ? state.followUpDate : undefined;
  const chosenFollowUpTime = chosenOutcome === "再対応" ? state.followUpTime : undefined;
  const prevInterviewBlobs = [...interviewAudioBlobs];
  const prevInterviewDur = interviewDurationSec;
  const prevClosingBlobs = [...closingAudioBlobs];
  const prevClosingDur = closingDurationSec;

  const importedRecordingId = state.activeRecordingId;
  const botMode = state.recordingMode === "bot";
  const botSessionId = state.botSessionId;
  const stopPromise = state.isRecording ? stopRecordingAsync() : Promise.resolve(null);

  const toastText = st
    ? `「${st.name}」の取材結果（${chosenOutcome}）を店舗タブに反映しました`
    : `取材結果（${chosenOutcome}）を保存しました`;

  // 即座に画面を解放
  interviewAudioBlobs = [];
  interviewDurationSec = 0;
  closingAudioBlobs = [];
  closingDurationSec = 0;
  releaseWakeLock();
  stopSilentAudioKeepalive();
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    wasInterrupted: false,
    closingStopped: false,
    recordingMode: "external",
    importedFileName: "",
    statusMsg: botMode
      ? `「${st ? st.name : "取材"}」を保存しています。ボットの文字起こしを待っています。`
      : `「${st ? st.name : "取材"}」を保存中（バックグラウンド）です。そのまま他の操作ができます。`,
  });
  showAppToast(toastText);

  // 店舗ステータスを即時同期
  if (st?.id) {
    void syncStoreOutcome({
      profile,
      storeId: st.id,
      outcome: chosenOutcome,
      followUpDate: chosenFollowUpDate,
      followUpTime: chosenFollowUpTime,
      contractProducts: chosenContract,
    }).catch((err) => {
      setState({
        errorMsg: err instanceof Error ? err.message : "店舗ステータス更新に失敗しました。",
      });
    });
  }

  // ボット録音：音声はないので、文字起こし待ちの記録を1件だけ作る（gurupo-botmeet）
  if (botMode) {
    void (async () => {
      try {
        await createBotWaitingRecording({
          profile,
          storeId: st?.id,
          storeName: st?.name,
          outcome: chosenOutcome,
          followUpDate: chosenFollowUpDate,
          followUpTime: chosenFollowUpTime,
          selectedProducts: chosenProposed,
          contractProducts: chosenContract,
          botSessionId,
        });
        setState({
          statusMsg: `「${st ? st.name : "取材"}」を保存しました。ボットの文字起こしを待っています。`,
        });
      } catch (err) {
        setState({
          errorMsg: err instanceof Error ? err.message : "取材記録の保存に失敗しました。",
        });
      } finally {
        finishInProgress = false;
        setState({ finishInProgress: false });
      }
    })();
    return true;
  }

  // バックグラウンドで前半＋後半を結合して「全体」音声＆文字起こしを保存
  void stopPromise.then(async (activeRes) => {
   try {
    const [recInterview, recClosing] = await Promise.all([
      getActiveSegmentBlob("interview"),
      getActiveSegmentBlob("closing"),
    ]);

    const blobs: Blob[] = [...prevInterviewBlobs, ...prevClosingBlobs];
    if (activeRes?.blob) {
      blobs.push(activeRes.blob);
    }
    if (blobs.length === 0) {
      if (recInterview?.blob) blobs.push(recInterview.blob);
      if (recClosing?.blob) blobs.push(recClosing.blob);
    }

    void clearActiveChunks();

    if (blobs.length === 0) {
      await completeInterviewOutcome({
        profile,
        recordingId: importedRecordingId,
        storeId: st?.id,
        storeName: st?.name,
        outcome: chosenOutcome,
        followUpDate: chosenFollowUpDate,
        followUpTime: chosenFollowUpTime,
        selectedProducts: chosenProposed,
        contractProducts: chosenContract,
      });
      return;
    }

    const totalSec = prevInterviewDur + prevClosingDur + (activeRes?.durationSec ?? 0);
    const mergePromise = blobs.length > 1 ? mergeAudioBlobsToWav(blobs) : undefined;
    saveSegmentInBackground({
      profile,
      blob: blobs[0],
      analysisBlobs: blobs,
      mergePromise,
      mimeType: blobs[0].type || "audio/webm",
      durationSec: Math.max(1, totalSec),
      recordingType: "full",
      store: st,
      outcome: chosenOutcome,
      followUpDate: chosenFollowUpDate,
      followUpTime: chosenFollowUpTime,
      selectedProducts: chosenProposed,
      contractProducts: chosenContract,
    });
   } finally {
     finishInProgress = false;
     setState({ finishInProgress: false });
   }
  }).catch(() => {
    finishInProgress = false;
    setState({ finishInProgress: false });
  });
  return true;
}

export function switchToInAppRecording(profile: UserProfile, segment: RecordingSegment = "interview"): void {
  currentProfile = profile;
  setState({ recordingMode: "inapp" });
  if (!state.isRecording) {
    void startSessionRecording(segment);
  }
}

/**
 * 外部録音の取り込み中フラグ（gurupo-extrec2）。
 * 録音の長さを取る処理（最大4秒）より前に、同期的に立てる。
 * 続けて選んだとき・change が同時に2回起きたときも、2件目はここで止める。
 */
let externalImportInFlight = false;

const IMPORT_IN_FLIGHT_MESSAGE = "録音を取り込んでいます。終わるまでお待ちください。";
const ALREADY_IMPORTED_MESSAGE =
  "この取材には、すでに録音が取り込まれています。ステップ5で結果を選んで「取材を完了して保存」を押すと、その録音に結果がひも付きます。";

function checkImportedFileBasics(file: File): boolean {
  if (!file || file.size <= 0) {
    setState({ errorMsg: "音声ファイルを選べませんでした。" });
    return false;
  }
  return true;
}

/** 先頭バイトも見て、音声として取り込めるか確かめる（動画だけの mp4 は断る） */
async function checkImportedFileContent(file: File): Promise<boolean> {
  const ok = await isImportableAudioFileAsync(file);
  if (!ok) {
    setState({ errorMsg: UNSUPPORTED_IMPORT_MESSAGE });
  }
  return ok;
}

export async function importExternalSessionAudio(profile: UserProfile, file: File): Promise<void> {
  currentProfile = profile;
  if (externalImportInFlight) {
    setState({ errorMsg: IMPORT_IN_FLIGHT_MESSAGE });
    return;
  }
  if (state.activeRecordingId) {
    setState({ errorMsg: ALREADY_IMPORTED_MESSAGE });
    return;
  }
  if (!checkImportedFileBasics(file)) return;
  // await の前に同期でロックする
  externalImportInFlight = true;
  setState({ uploadingAudio: true, errorMsg: "" });
  try {
    if (!(await checkImportedFileContent(file))) return;
    await importExternalSessionAudioLocked(profile, file);
  } finally {
    externalImportInFlight = false;
    setState({ uploadingAudio: false });
  }
}

/**
 * 取り込んだ録音を使うとき、アプリ内録音を止めて、その音声を捨てる（gurupo-inapprec）。
 * 取材開始でアプリ内録音が自動で始まるため、取り込みと合わせて完了すると録音が2件できてしまうのを防ぐ。
 * stopRecordingAsync は onstop で音声を積み上げないので、止めた分も捨てられる。
 */
async function discardInAppAudioForImport(): Promise<void> {
  if (state.isRecording || (mediaRecorder && mediaRecorder.state !== "inactive")) {
    try {
      await stopRecordingAsync();
    } catch {
      // ignore
    }
  }
  interviewAudioBlobs = [];
  interviewDurationSec = 0;
  closingAudioBlobs = [];
  closingDurationSec = 0;
  await clearActiveChunks().catch(() => {});
  setState({ isRecording: false, wasInterrupted: false });
}

async function importExternalSessionAudioLocked(profile: UserProfile, file: File): Promise<void> {
  const mimeType = await resolveImportedAudioMimeAsync(file);
  let durationSec = 0;
  try {
    durationSec = await getImportedAudioDurationSec(file);
  } catch {
    durationSec = 0;
  }

  const store = state.sessionStore;
  const suffix = "取材（全体）";
  const title = store ? `${store.name} ${suffix}` : suffix;

  try {
    const saved = await uploadRecordingOnly({
      profile,
      audioBlob: file,
      analysisBlobs: [file],
      mimeType,
      durationSec: Math.max(1, durationSec),
      title,
      recordingType: "full",
      storeId: store?.id,
      storeName: store?.name,
    });
    await discardInAppAudioForImport();
    setState({
      activeRecordingId: saved.id,
      importedFileName: file.name,
      statusMsg: "録音を取り込みました。ぐるポの中の録音は止めて、取り込んだ録音を使います。",
    });
    showAppToast("録音を取り込みました。解析を開始しています。");
  } catch (err) {
    setState({
      errorMsg: err instanceof Error ? err.message : "録音の取り込みに失敗しました。",
      importedFileName: "",
    });
  }
}

/** @returns 取材を完了できたとき（録音の保存に成功したとき）true */
export async function finishInterviewWithImportedFile(
  profile: UserProfile,
  file: File
): Promise<boolean> {
  currentProfile = profile;
  if (externalImportInFlight) {
    setState({ errorMsg: IMPORT_IN_FLIGHT_MESSAGE });
    return false;
  }
  if (!checkImportedFileBasics(file)) return false;
  // await の前に同期でロックする（gurupo-extrec2）
  externalImportInFlight = true;
  setState({ uploadingAudio: true, errorMsg: "" });
  try {
    if (!(await checkImportedFileContent(file))) return false;
    return await finishInterviewWithImportedFileLocked(profile, file);
  } finally {
    externalImportInFlight = false;
    setState({ uploadingAudio: false });
  }
}

async function finishInterviewWithImportedFileLocked(
  profile: UserProfile,
  file: File
): Promise<boolean> {
  const st = state.sessionStore;
  const chosenOutcome = state.outcome;
  const chosenProposed = state.proposedProducts;
  const chosenContract = state.contractProducts;
  const chosenFollowUpDate = chosenOutcome === "再対応" ? state.followUpDate : undefined;
  const chosenFollowUpTime = chosenOutcome === "再対応" ? state.followUpTime : undefined;
  const mimeType = await resolveImportedAudioMimeAsync(file);
  let durationSec = 0;
  try {
    durationSec = await getImportedAudioDurationSec(file);
  } catch {
    durationSec = 0;
  }

  // 進行中に取り込んだ録音がすでにあれば、その録音に結果をひも付ける（二重に作らない）
  let recordingIdForOutcome: string | null = state.importedFileName ? state.activeRecordingId : null;
  if (!recordingIdForOutcome) {
    const suffix = "取材（全体）";
    const title = st ? `${st.name} ${suffix}` : suffix;
    try {
      const saved = await uploadRecordingOnly({
        profile,
        audioBlob: file,
        analysisBlobs: [file],
        mimeType,
        durationSec: Math.max(1, durationSec),
        title,
        recordingType: "full",
        storeId: st?.id,
        storeName: st?.name,
      });
      recordingIdForOutcome = saved.id;
    } catch (err) {
      // 保存できなかったときは取材を閉じない。再開できる状態のまま残す（gurupo-extrec2）
      setState({
        errorMsg:
          (err instanceof Error ? err.message : "録音の取り込みに失敗しました。") +
          " 取材はそのまま残っています。もう一度お試しください。",
      });
      return false;
    }
  }

  if (state.isRecording) {
    stopSessionRecording();
  }

  const toastText = st
    ? `「${st.name}」の取材結果（${chosenOutcome}）を店舗タブに反映しました`
    : `取材結果（${chosenOutcome}）を保存しました`;

  interviewAudioBlobs = [];
  interviewDurationSec = 0;
  closingAudioBlobs = [];
  closingDurationSec = 0;
  releaseWakeLock();
  stopSilentAudioKeepalive();
  void clearActiveChunks();

  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    wasInterrupted: false,
    closingStopped: false,
    recordingMode: "external",
    importedFileName: file.name,
    errorMsg: "",
    statusMsg: `「${st ? st.name : "取材"}」の録音を取り込み、保存しています。`,
  });
  showAppToast(toastText);

  if (st?.id) {
    void syncStoreOutcome({
      profile,
      storeId: st.id,
      outcome: chosenOutcome,
      followUpDate: chosenFollowUpDate,
      followUpTime: chosenFollowUpTime,
      contractProducts: chosenContract,
    }).catch((err) => {
      setState({
        errorMsg: err instanceof Error ? err.message : "店舗ステータス更新に失敗しました。",
      });
    });
  }

  try {
    await completeInterviewOutcome({
      profile,
      recordingId: recordingIdForOutcome,
      storeId: st?.id,
      storeName: st?.name,
      outcome: chosenOutcome,
      followUpDate: chosenFollowUpDate,
      followUpTime: chosenFollowUpTime,
      selectedProducts: chosenProposed,
      contractProducts: chosenContract,
    });
    setState({
      statusMsg: "録音を取り込みました。文字起こし・分析を作成中です。",
      importedFileName: "",
    });
  } catch (err) {
    setState({
      errorMsg: err instanceof Error ? err.message : "取材結果の保存に失敗しました。",
    });
  }
  return true;
}

import { mergeAudioBlobsToWav } from "../lib/audioMerge";
import {
  appendActiveChunk,
  clearActiveChunks,
  getActiveSegmentBlob,
} from "../lib/localAudioCache";
import type { UserProfile } from "../types/gurupo";
import {
  completeInterviewOutcome,
  getLocalTodayYmd,
  syncStoreOutcome,
  uploadRecordingOnly,
  type InterviewOutcome,
  type RecordingRecord,
  type ScheduledInterviewStore,
} from "./recordingService";

export type InterviewStep = 1 | 2 | 3 | 4 | 5;
export type RecordingSegment = "interview" | "closing";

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
  errorMsg: string;
  statusMsg: string;
  toastMsg: string;
  activeRecordingId: string | null;
  pendingUploads: PendingUploadItem[];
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
      proposedProducts: Array.isArray(parsed.proposedProducts) ? parsed.proposedProducts : [],
      contractProducts: Array.isArray(parsed.contractProducts) ? parsed.contractProducts : [],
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
  errorMsg: "",
  statusMsg: "",
  toastMsg: "",
  activeRecordingId: initialDraft?.activeRecordingId ?? null,
  pendingUploads: [],
};

const listeners = new Set<() => void>();

let mediaRecorder: MediaRecorder | null = null;
let mediaStream: MediaStream | null = null;
let chunks: Blob[] = [];
let timerId: number | null = null;
let toastTimerId: number | null = null;
let currentProfile: UserProfile | null = null;
let stopResolver: ((res: { blob: Blob; durationSec: number } | null) => void) | null = null;
let wakeLockSentinel: { release: () => Promise<void> } | null = null;
let lifecycleBound = false;

// 前半（インタビュー）と後半（ぐるポの説明〜今後について手前）の音声を保持
let interviewAudioBlob: Blob | null = null;
let interviewDurationSec = initialDraft?.interviewDurationSec ?? 0;
let closingAudioBlob: Blob | null = null;
let closingDurationSec = initialDraft?.closingDurationSec ?? 0;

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

async function acquireWakeLock(): Promise<void> {
  if (typeof navigator === "undefined") return;
  const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock;
  if (!wl || typeof wl.request !== "function") return;
  try {
    if (wakeLockSentinel) return;
    wakeLockSentinel = await wl.request("screen");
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

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      flushRecorder();
    } else if (document.visibilityState === "visible" && state.isRecording) {
      void acquireWakeLock();
    }
  });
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
  const draft = state.pendingResume;
  if (!draft) return;
  currentProfile = profile;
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
  });

  // IndexedDBから中断前の録音チャンクを復旧
  void (async () => {
    const [recInterview, recClosing] = await Promise.all([
      getActiveSegmentBlob("interview"),
      getActiveSegmentBlob("closing"),
    ]);
    if (recInterview && !interviewAudioBlob) {
      interviewAudioBlob = recInterview.blob;
    }
    if (recClosing && !closingAudioBlob) {
      closingAudioBlob = recClosing.blob;
    }
    if (draft.activeStep === 3 && !state.isRecording) {
      await startSessionRecording(profile, "interview");
    } else if (draft.activeStep === 4 && !state.isRecording) {
      await startSessionRecording(profile, "closing");
    }
  })();
}

export function discardResumeInterview(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  interviewAudioBlob = null;
  interviewDurationSec = 0;
  closingAudioBlob = null;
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
  profile: UserProfile,
  segment: RecordingSegment = "interview"
): Promise<void> {
  currentProfile = profile;
  if (state.isRecording) return;
  ensureLifecycleListeners();
  setState({ errorMsg: "", recordingSegment: segment, wasInterrupted: false });

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    setState({
      errorMsg: "このブラウザはマイク録音に対応していません。SafariまたはChromeで開いてください。",
    });
    return;
  }
  if (typeof MediaRecorder === "undefined") {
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
        // 3秒ごとにIndexedDBへ逐次保存（アプリ終了・ロック耐性）
        void appendActiveChunk(segment, e.data, actualMime);
      }
    };

    recorder.onstop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      releaseWakeLock();
      stream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
      const recordedDuration = Math.max(1, state.elapsedSec);
      const currentBlob = new Blob(chunks, { type: actualMime });
      const resolve = stopResolver;
      stopResolver = null;

      if (resolve) {
        setState({ isRecording: false, wasInterrupted: false });
        resolve(currentBlob.size > 0 ? { blob: currentBlob, durationSec: recordedDuration } : null);
      } else {
        // 端末ロックやOS制御などによる予期せぬ中断：これまで録音した音声を保持する
        if (currentBlob.size > 0) {
          if (segment === "interview") {
            interviewAudioBlob = currentBlob;
            interviewDurationSec += recordedDuration;
          } else {
            closingAudioBlob = currentBlob;
            closingDurationSec += recordedDuration;
          }
        }
        setState({
          isRecording: false,
          wasInterrupted: true,
          statusMsg: "画面ロック等により録音が中断されましたが、それまでの音声は端末に保護されています。",
        });
      }
    };

    mediaRecorder = recorder;
    recorder.start(3000);
    void acquireWakeLock();
    setState({
      isRecording: true,
      elapsedSec: 0,
      recordingSegment: segment,
      closingStopped: segment === "closing" ? false : state.closingStopped,
    });
    timerId = window.setInterval(() => {
      setState({ elapsedSec: state.elapsedSec + 1 });
    }, 1000);
  } catch (err) {
    setState({
      errorMsg:
        err instanceof Error && err.name === "NotAllowedError"
          ? "マイクへのアクセスが許可されていません。端末・ブラウザの設定でマイクを許可してください。"
          : "録音を開始できませんでした。",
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

export function beginInterviewSessionState(
  profile: UserProfile,
  store: ScheduledInterviewStore | null
): void {
  currentProfile = profile;
  interviewAudioBlob = null;
  interviewDurationSec = 0;
  closingAudioBlob = null;
  closingDurationSec = 0;
  void clearActiveChunks();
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
  });
}

export function goToInterviewStep(profile: UserProfile, nextStep: InterviewStep): void {
  currentProfile = profile;
  const prevStep = state.activeStep;
  const st = state.sessionStore;

  // ステップ3（インタビュー）開始で前半録音を自動開始
  if (nextStep === 3 && prevStep < 3 && !state.isRecording && !interviewAudioBlob) {
    setState({ activeStep: nextStep });
    void startSessionRecording(profile, "interview");
    return;
  }

  // ステップ3（インタビュー）終了 → ステップ4（ぐるポの説明）開始：
  // 1) 前半録音を停止して「インタビュー」として即保存
  // 2) 後半の新規録音を自動開始
  if (prevStep === 3 && nextStep === 4) {
    setState({ activeStep: nextStep });
    if (state.isRecording && state.recordingSegment === "interview") {
      void stopRecordingAsync().then(async (res) => {
        const recovered = await getActiveSegmentBlob("interview");
        const finalBlob = recovered?.blob ?? res?.blob ?? interviewAudioBlob;
        const dur = Math.max(1, interviewDurationSec + (res?.durationSec ?? 0));
        if (finalBlob) {
          interviewAudioBlob = finalBlob;
          interviewDurationSec = dur;
          saveSegmentInBackground({
            profile,
            blob: finalBlob,
            mimeType: finalBlob.type || "audio/webm",
            durationSec: dur,
            recordingType: "interview",
            store: st,
          });
        }
        void startSessionRecording(profile, "closing");
      });
    } else if (!state.isRecording) {
      if (interviewAudioBlob) {
        saveSegmentInBackground({
          profile,
          blob: interviewAudioBlob,
          mimeType: interviewAudioBlob.type || "audio/webm",
          durationSec: Math.max(1, interviewDurationSec),
          recordingType: "interview",
          store: st,
        });
      }
      void startSessionRecording(profile, "closing");
    }
    return;
  }

  // ステップ5（今後について）に入ったタイミングで、「ぐるポの説明」からの録音を停止する
  if (nextStep === 5) {
    setState({ activeStep: nextStep, closingStopped: true });
    if (state.isRecording && state.recordingSegment === "closing") {
      void stopRecordingAsync().then(async (res) => {
        const recovered = await getActiveSegmentBlob("closing");
        const finalClosing = recovered?.blob ?? res?.blob ?? closingAudioBlob;
        if (finalClosing) {
          closingAudioBlob = finalClosing;
          closingDurationSec += res?.durationSec ?? 0;
        }
        setState({
          closingStopped: true,
          statusMsg: "「今後について」開始時に説明音声の録音を停止しました。",
        });
      });
    } else if (state.isRecording && state.recordingSegment === "interview") {
      // 万一ステップ3から直接5へ飛んだ場合もインタビュー録音を停止・保存
      void stopRecordingAsync().then(async (res) => {
        const recovered = await getActiveSegmentBlob("interview");
        const finalInt = recovered?.blob ?? res?.blob ?? interviewAudioBlob;
        const dur = Math.max(1, interviewDurationSec + (res?.durationSec ?? 0));
        if (finalInt) {
          interviewAudioBlob = finalInt;
          interviewDurationSec = dur;
          saveSegmentInBackground({
            profile,
            blob: finalInt,
            mimeType: finalInt.type || "audio/webm",
            durationSec: dur,
            recordingType: "interview",
            store: st,
          });
        }
      });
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
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  interviewAudioBlob = null;
  interviewDurationSec = 0;
  closingAudioBlob = null;
  closingDurationSec = 0;
  void clearActiveChunks();
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    wasInterrupted: false,
    closingStopped: false,
  });
}

export function finishInterviewNonBlocking(profile: UserProfile): void {
  currentProfile = profile;
  const st = state.sessionStore;
  const chosenOutcome = state.outcome;
  const chosenProposed = state.proposedProducts;
  const chosenContract = state.contractProducts;
  const chosenFollowUpDate = chosenOutcome === "再対応" ? state.followUpDate : undefined;
  const chosenFollowUpTime = chosenOutcome === "再対応" ? state.followUpTime : undefined;
  const prevInterviewBlob = interviewAudioBlob;
  const prevInterviewDur = interviewDurationSec;
  const prevClosingBlob = closingAudioBlob;
  const prevClosingDur = closingDurationSec;

  const stopPromise = state.isRecording ? stopRecordingAsync() : Promise.resolve(null);

  const toastText = st
    ? `「${st.name}」の取材結果（${chosenOutcome}）を店舗タブに反映しました`
    : `取材結果（${chosenOutcome}）を保存しました`;

  // 即座に画面を解放
  interviewAudioBlob = null;
  interviewDurationSec = 0;
  closingAudioBlob = null;
  closingDurationSec = 0;
  releaseWakeLock();
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    wasInterrupted: false,
    closingStopped: false,
    statusMsg: `「${st ? st.name : "取材"}」を保存中（バックグラウンド）です。そのまま他の操作ができます。`,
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

  // バックグラウンドで前半＋後半を結合して「全体」音声＆文字起こしを保存
  void stopPromise.then(async (activeRes) => {
    const [recInterview, recClosing] = await Promise.all([
      getActiveSegmentBlob("interview"),
      getActiveSegmentBlob("closing"),
    ]);

    const finalInterview = prevInterviewBlob ?? recInterview?.blob ?? null;
    const finalClosing = activeRes?.blob ?? prevClosingBlob ?? recClosing?.blob ?? null;

    const blobs: Blob[] = [];
    if (finalInterview) blobs.push(finalInterview);
    if (finalClosing) blobs.push(finalClosing);

    void clearActiveChunks();

    if (blobs.length === 0) {
      await completeInterviewOutcome({
        profile,
        recordingId: null,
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
  });
}

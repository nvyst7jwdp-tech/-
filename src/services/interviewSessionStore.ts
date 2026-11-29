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
  activeRecordingId: string | null;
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
  isRecording: boolean;
  elapsedSec: number;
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
      followUpDate: parsed.followUpDate ?? getLocalTodayYmd(),
      followUpTime: parsed.followUpTime ?? "",
      activeRecordingId: parsed.activeRecordingId ?? null,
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
  isRecording: false,
  elapsedSec: 0,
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
let pendingOutcomeAfterUpload: {
  profile: UserProfile;
  outcome: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
} | null = null;
let activeUploadTempId: string | null = null;
let isUploadingNow = false;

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
          activeRecordingId: state.activeRecordingId,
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
    activeRecordingId: draft.activeRecordingId,
    errorMsg: "",
  });
  if (draft.activeStep === 3 && !draft.activeRecordingId && !state.isRecording) {
    void startSessionRecording(profile);
  }
}

export function discardResumeInterview(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  setState({
    pendingResume: null,
    isSessionActive: false,
    activeStep: 1,
    sessionStore: null,
    activeRecordingId: null,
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

export async function startSessionRecording(profile: UserProfile): Promise<void> {
  currentProfile = profile;
  if (state.isRecording) return;
  setState({ errorMsg: "" });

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
        ? new MediaRecorder(stream, { mimeType: preferredMime, audioBitsPerSecond: 48000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 48000 });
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
      }
    };

    recorder.onstop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      stream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
      const recordedDuration = Math.max(1, state.elapsedSec);
      setState({ isRecording: false });

      const blob = new Blob(chunks, { type: actualMime });
      if (blob.size === 0) {
        setState({ errorMsg: "録音データが空でした。" });
        return;
      }

      const st = state.sessionStore;
      const prof = currentProfile ?? profile;
      const tempId = `temp-${Date.now()}`;
      activeUploadTempId = tempId;
      isUploadingNow = true;

      const pendingItem: PendingUploadItem = {
        tempId,
        title: st ? `${st.name} 取材` : `取材録音`,
        storeId: st?.id,
        storeName: st?.name,
        ownerName: prof.name,
        recordedAt: new Date().toISOString(),
        interviewDate: getLocalTodayYmd(),
        durationSec: recordedDuration,
      };

      setState({
        uploadingAudio: true,
        pendingUploads: [pendingItem, ...state.pendingUploads],
      });

      void uploadRecordingOnly({
        profile: prof,
        audioBlob: blob,
        mimeType: actualMime,
        durationSec: recordedDuration,
        title: st ? `${st.name} 取材` : "",
        storeId: st?.id,
        storeName: st?.name,
      })
        .then(async (saved: RecordingRecord) => {
          setState({ activeRecordingId: saved.id });
          if (pendingOutcomeAfterUpload) {
            const po = pendingOutcomeAfterUpload;
            pendingOutcomeAfterUpload = null;
            await completeInterviewOutcome({
              profile: po.profile,
              recordingId: saved.id,
              storeId: st?.id,
              storeName: st?.name,
              outcome: po.outcome,
              followUpDate: po.followUpDate,
              followUpTime: po.followUpTime,
            });
          }
          setState({
            statusMsg: "音声保存が完了し、AI要約を作成中です。",
          });
        })
        .catch((err) => {
          setState({
            errorMsg: err instanceof Error ? err.message : "音声の保存に失敗しました。",
          });
        })
        .finally(() => {
          isUploadingNow = false;
          activeUploadTempId = null;
          setState({
            uploadingAudio: false,
            pendingUploads: state.pendingUploads.filter((p) => p.tempId !== tempId),
          });
        });
    };

    mediaRecorder = recorder;
    recorder.start(1000);
    setState({ isRecording: true, elapsedSec: 0 });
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

export function stopSessionRecording(): void {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
  }
}

export function beginInterviewSessionState(
  profile: UserProfile,
  store: ScheduledInterviewStore | null
): void {
  currentProfile = profile;
  pendingOutcomeAfterUpload = null;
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
    elapsedSec: 0,
    errorMsg: "",
    statusMsg: "",
    activeRecordingId: null,
  });
}

export function goToInterviewStep(profile: UserProfile, nextStep: InterviewStep): void {
  currentProfile = profile;
  const prevStep = state.activeStep;
  if (nextStep === 3 && prevStep < 3 && !state.isRecording && !state.activeRecordingId) {
    void startSessionRecording(profile);
  }
  if (prevStep === 4 && nextStep === 5 && state.isRecording) {
    stopSessionRecording();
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
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
  });
}

export function finishInterviewNonBlocking(profile: UserProfile): void {
  currentProfile = profile;
  const st = state.sessionStore;
  const chosenOutcome = state.outcome;
  const chosenFollowUpDate = chosenOutcome === "再対応" ? state.followUpDate : undefined;
  const chosenFollowUpTime = chosenOutcome === "再対応" ? state.followUpTime : undefined;
  const existingRecId = state.activeRecordingId;

  if (state.isRecording) {
    stopSessionRecording();
  }

  if (activeUploadTempId) {
    const tid = activeUploadTempId;
    setState({
      pendingUploads: state.pendingUploads.map((p) =>
        p.tempId === tid
          ? {
              ...p,
              outcome: chosenOutcome,
              followUpDate: chosenFollowUpDate,
              followUpTime: chosenFollowUpTime,
            }
          : p
      ),
    });
  }

  const toastText = st
    ? `「${st.name}」の取材結果（${chosenOutcome}）を店舗タブに反映しました`
    : `取材結果（${chosenOutcome}）を保存しました`;

  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    statusMsg: isUploadingNow
      ? `「${st ? st.name : "取材"}」を保存中（バックグラウンド）です。そのまま他の操作ができます。`
      : toastText,
  });
  showAppToast(toastText);

  if (isUploadingNow && !existingRecId) {
    pendingOutcomeAfterUpload = {
      profile,
      outcome: chosenOutcome,
      followUpDate: chosenFollowUpDate,
      followUpTime: chosenFollowUpTime,
    };
    if (st?.id) {
      void syncStoreOutcome({
        profile,
        storeId: st.id,
        outcome: chosenOutcome,
        followUpDate: chosenFollowUpDate,
        followUpTime: chosenFollowUpTime,
      }).catch((err) => {
        setState({
          errorMsg: err instanceof Error ? err.message : "店舗ステータス更新に失敗しました。",
        });
      });
    }
    return;
  }

  void completeInterviewOutcome({
    profile,
    recordingId: existingRecId,
    storeId: st?.id,
    storeName: st?.name,
    outcome: chosenOutcome,
    followUpDate: chosenFollowUpDate,
    followUpTime: chosenFollowUpTime,
  }).catch((err) => {
    setState({
      errorMsg: err instanceof Error ? err.message : "取材結果の保存に失敗しました。",
    });
  });
}

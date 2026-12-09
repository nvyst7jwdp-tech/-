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
  createBotWaitingRecording,
  type InterviewOutcome,
  type ScheduledInterviewStore,
} from "./recordingService";

/**
 * 取材の進行（5ステップ）だけを持つ。録音はボイスメモで行い、ぐるポの中では録音しない（gurupo-voicememo）。
 * 解析は、取材のあとにボイスメモの文字起こしを「Claudeで解析して取り込む」で入れる。
 */
export const VOICEMEMO_MARKER = "gurupo-voicememo";

export type InterviewStep = 1 | 2 | 3 | 4 | 5;
/** voicememo: ボイスメモで録音（標準）。bot: Google Meet のボットが録音（gurupo-botmeet） */
export type RecordingMode = "voicememo" | "bot";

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
  savedAt: string;
  recordingMode?: RecordingMode;
  /** ボット録音の取材セッションID（gurupo-botmeet） */
  botSessionId?: string;
  /** Meet のリンク（再開後も「開く」導線を出す。gurupo-transcriptfix2） */
  botMeetLink?: string;
  botMeetOpenFailed?: boolean;
}

/** 取材を終えて保存した記録。画面はこれを見て、Claude の取り込み画面を開く */
export interface FinishedInterviewRecord {
  recordId: string;
  storeId: string;
  storeName: string;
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
  /** 完了処理の最中（二重タップ防止。gurupo-inapprec2） */
  finishInProgress: boolean;
  errorMsg: string;
  statusMsg: string;
  toastMsg: string;
  recordingMode: RecordingMode;
  /** ボット録音の取材セッションID（gurupo-botmeet） */
  botSessionId: string;
  /** ボットへの通知に失敗したときの小さな案内（取材は止めない。gurupo-botmeet） */
  botNotice: string;
  /** ボット録音で使う Meet のリンク（バナーの「開く」用。gurupo-transcriptfix2） */
  botMeetLink: string;
  /** window.open が null を返した（ポップアップが開けなかった） */
  botMeetOpenFailed: boolean;
  /** ボイスメモの取材を保存し終えた記録（Claude の取り込みへ進む用）。画面が受け取ったら消す */
  finishedRecord: FinishedInterviewRecord | null;
}

const STORAGE_KEY = "gurupo_active_interview_v1";

function loadPersistedDraft(): ResumableInterviewDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ResumableInterviewDraft> & {
      isSessionActive?: boolean;
      recordingMode?: string;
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
      savedAt: parsed.savedAt ?? new Date().toISOString(),
      // 以前の下書き（inapp / external）は、ボイスメモの取材として再開する
      recordingMode: parsed.recordingMode === "bot" ? "bot" : "voicememo",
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
  finishInProgress: false,
  errorMsg: "",
  statusMsg: "",
  toastMsg: "",
  recordingMode: initialDraft?.recordingMode ?? "voicememo",
  botSessionId: initialDraft?.botSessionId ?? "",
  botNotice: "",
  botMeetLink: initialDraft?.botMeetLink ?? "",
  botMeetOpenFailed: Boolean(initialDraft?.botMeetOpenFailed),
  finishedRecord: null,
};

const listeners = new Set<() => void>();
let toastTimerId: number | null = null;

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
          savedAt: new Date().toISOString(),
          recordingMode: state.recordingMode,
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

export function confirmResumeInterview(): void {
  const draft = state.pendingResume;
  if (!draft) return;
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
    errorMsg: "",
    recordingMode: draft.recordingMode ?? "voicememo",
    botSessionId: draft.botSessionId ?? "",
    botMeetLink: draft.botMeetLink ?? "",
    botMeetOpenFailed: Boolean(draft.botMeetOpenFailed),
  });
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
  setState({
    pendingResume: null,
    isSessionActive: false,
    activeStep: 1,
    sessionStore: null,
  });
  return aborted;
}

export const BLOCKED_START_ACTIVE_MESSAGE =
  "いま進行中の取材があります。先に今の取材を完了するか、中断してください。";
export const BLOCKED_START_RESUME_MESSAGE =
  "途中の取材が残っています。先に「再開する」か「破棄する」を選んでください。";

/** 進行中の取材、または途中の取材（再開待ち）があるか。あるときは新しい取材を始めない。 */
export function hasUnfinishedInterview(): boolean {
  return Boolean(state.isSessionActive || state.pendingResume);
}

/** @returns 取材を始めたら true。進行中・再開待ちの取材があるときは何も消さずに false */
export function beginInterviewSessionState(
  store: ScheduledInterviewStore | null,
  options?: {
    /** ボット録音（Google Meet）で始める（gurupo-botmeet） */
    bot?: boolean;
    botSessionId?: string;
    meetLink?: string;
    meetOpenFailed?: boolean;
  }
): boolean {
  if (hasUnfinishedInterview()) {
    setState({
      errorMsg: state.isSessionActive ? BLOCKED_START_ACTIVE_MESSAGE : BLOCKED_START_RESUME_MESSAGE,
    });
    return false;
  }
  const botMode = Boolean(options?.bot);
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
    errorMsg: "",
    statusMsg: "",
    recordingMode: botMode ? "bot" : "voicememo",
    botSessionId: botMode ? options?.botSessionId ?? "" : "",
    botNotice: "",
    botMeetLink: botMode ? options?.meetLink ?? "" : "",
    botMeetOpenFailed: botMode ? Boolean(options?.meetOpenFailed) : false,
    finishedRecord: null,
  });
  return true;
}

export function setBotNotice(msg: string): void {
  setState({ botNotice: msg });
}

export function goToInterviewStep(nextStep: InterviewStep): void {
  setState({ activeStep: nextStep });
}

export function updateSessionFields(patch: Partial<InterviewSessionState>): void {
  setState(patch);
}

/** 画面が Claude の取り込みを開いたら呼ぶ（同じ記録で二度開かない） */
export function clearFinishedRecord(): void {
  if (state.finishedRecord) setState({ finishedRecord: null });
}

export function cancelInterviewSessionState(): void {
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    recordingMode: "voicememo",
    botSessionId: "",
    botNotice: "",
    botMeetLink: "",
    botMeetOpenFailed: false,
  });
}

/** 完了処理の最中フラグ（同期で立てる）。二重タップで記録が2件できるのを防ぐ（gurupo-inapprec2） */
let finishInProgress = false;

/**
 * 取材を終える。結果と商材を記録に保存し、店舗タブに反映する（音声はない）。
 * ボイスメモの取材は、保存できたら finishedRecord を立てて Claude の取り込みへ進める。
 * @returns 完了処理を始めたら true。すでに完了中、または進行中の取材がなければ false
 */
export function finishInterviewNonBlocking(profile: UserProfile): boolean {
  if (finishInProgress || !state.isSessionActive) return false;
  finishInProgress = true;
  setState({ finishInProgress: true });
  const st = state.sessionStore;
  const chosenOutcome = state.outcome;
  const chosenProposed = state.proposedProducts;
  const chosenContract = state.contractProducts;
  const chosenFollowUpDate = chosenOutcome === "再対応" ? state.followUpDate : undefined;
  const chosenFollowUpTime = chosenOutcome === "再対応" ? state.followUpTime : undefined;
  const botMode = state.recordingMode === "bot";
  const botSessionId = state.botSessionId;

  const toastText = st
    ? `「${st.name}」の取材結果（${chosenOutcome}）を店舗タブに反映しました`
    : `取材結果（${chosenOutcome}）を保存しました`;

  // 即座に画面を解放
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    recordingMode: "voicememo",
    statusMsg: `「${st ? st.name : "取材"}」を保存しています。`,
  });
  showAppToast(toastText);

  void (async () => {
    try {
      if (botMode) {
        // ボット録音：文字起こし待ちの記録を1件だけ作る（gurupo-botmeet）
        if (st?.id) {
          await syncStoreOutcome({
            profile,
            storeId: st.id,
            outcome: chosenOutcome,
            followUpDate: chosenFollowUpDate,
            followUpTime: chosenFollowUpTime,
            contractProducts: chosenContract,
          });
        }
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
        return;
      }
      // completeInterviewOutcome が店舗タブへの反映まで行う
      const recordId = await completeInterviewOutcome({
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
      setState({
        statusMsg: `「${st ? st.name : "取材"}」を保存しました。ボイスメモの文字起こしを貼って解析してください。`,
        finishedRecord: recordId && st?.name
          ? { recordId, storeId: st.id ?? "", storeName: st.name }
          : null,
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

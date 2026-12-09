import type { UserProfile } from "../types/gurupo";
import { normalizeProductNameList } from "../data/productMaster";
import {
  completeInterviewOutcome,
  getLocalTodayYmd,
  type InterviewOutcome,
  type ScheduledInterviewStore,
} from "./recordingService";

/**
 * 取材の進行（5ステップ）だけを持つ。録音はボイスメモで行い、ぐるポの中では録音しない（gurupo-voicememo）。
 * 解析は、取材のあとにボイスメモの文字起こしを「Claudeで解析して取り込む」で入れる。
 */
export const VOICEMEMO_MARKER = "gurupo-voicememo";

export type InterviewStep = 1 | 2 | 3 | 4 | 5;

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
  /** 取材を始めた時刻（経過時間の表示用） */
  startedAt?: string;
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
  /** 取材を始めた時刻（ISO）。経過時間の表示に使う。進行中でなければ空 */
  startedAt: string;
  /** 取材を保存し終えた記録（Claude の取り込みへ進む用）。画面が受け取ったら消す */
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
      // 以前の下書き（アプリ内録音・外部録音・Meet のボット録音）も、ボイスメモの取材として再開する
      savedAt: parsed.savedAt ?? new Date().toISOString(),
      startedAt: typeof parsed.startedAt === "string" ? parsed.startedAt : undefined,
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
  startedAt: initialDraft?.startedAt ?? "",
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
          startedAt: state.startedAt,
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
    // 以前の下書きに開始時刻が無ければ、再開した時刻から数える
    startedAt: draft.startedAt || new Date().toISOString(),
  });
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
  });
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
export function beginInterviewSessionState(store: ScheduledInterviewStore | null): boolean {
  if (hasUnfinishedInterview()) {
    setState({
      errorMsg: state.isSessionActive ? BLOCKED_START_ACTIVE_MESSAGE : BLOCKED_START_RESUME_MESSAGE,
    });
    return false;
  }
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
    startedAt: new Date().toISOString(),
    finishedRecord: null,
  });
  return true;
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
  });
}

/** 完了処理の最中フラグ（同期で立てる）。二重タップで記録が2件できるのを防ぐ（gurupo-inapprec2） */
let finishInProgress = false;

/**
 * 取材を終える。結果と商材を記録に保存し、店舗タブに反映する（音声はない）。
 * 保存できたら finishedRecord を立てて Claude の取り込みへ進める。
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

  const toastText = st
    ? `「${st.name}」の取材結果（${chosenOutcome}）を店舗タブに反映しました`
    : `取材結果（${chosenOutcome}）を保存しました`;

  // 即座に画面を解放
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    statusMsg: `「${st ? st.name : "取材"}」を保存しています。`,
  });
  showAppToast(toastText);

  void (async () => {
    try {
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

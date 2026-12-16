import type { UserProfile } from "../types/gurupo";
import { normalizeProductNameList } from "../data/productMaster";
import { isOffline, OfflineError } from "../lib/network";
import { finishBlockReason } from "../lib/interviewFinish";
export { finishBlockReason } from "../lib/interviewFinish";
import {
  addOutboxJob,
  outboxJobsFor,
  removeOutboxJob,
  withTimeout,
  type OutboxStorage,
} from "../lib/interviewOutbox";
import {
  completeInterviewOutcome,
  createRecordingDocId,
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
  /** 取材の結果。最初は選んでいない（空）。選ばないと保存できない */
  outcome: InterviewOutcome | "";
  followUpDate: string;
  followUpTime: string;
  proposedProducts: string[];
  contractProducts: string[];
  savedAt: string;
  /** 取材を始めた時刻（経過時間の表示用） */
  startedAt?: string;
  /** 保存に使う記録の id（一度保存を試したら決まる。送り直しても同じ記録に書く） */
  saveRecordId?: string;
}

/** 取材を終えて保存した記録。画面はこれを見て、Claude の取り込み画面を開く */
export interface FinishedInterviewRecord {
  recordId: string;
  storeId: string;
  storeName: string;
  /** 電波がなく、端末に送信待ちとして残しただけ（まだ保存されていない） */
  queued?: boolean;
}

export interface InterviewSessionState {
  isSessionActive: boolean;
  pendingResume: ResumableInterviewDraft | null;
  activeStep: InterviewStep;
  sessionStore: ScheduledInterviewStore | null;
  checkedPhotos: Record<number, boolean>;
  checkedQuestions: Record<number, boolean>;
  /** 取材の結果。最初は選んでいない（空）。選ばないと保存できない */
  outcome: InterviewOutcome | "";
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
  /** 保存に失敗した（入力は残したまま「もう一度保存」を出す） */
  saveFailed: boolean;
  /** 保存に使う記録の id（一度保存を試したら決まる。空ならまだ） */
  saveRecordId: string;
  /** 端末に残っている送信待ちの件数（自分の分） */
  outboxCount: number;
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
      outcome: parsed.outcome ?? "",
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
      saveRecordId: typeof parsed.saveRecordId === "string" ? parsed.saveRecordId : undefined,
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
  outcome: initialDraft?.outcome ?? "",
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
  saveFailed: false,
  saveRecordId: initialDraft?.saveRecordId ?? "",
  outboxCount: 0,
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
          saveRecordId: state.saveRecordId,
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
    saveFailed: false,
    saveRecordId: draft.saveRecordId ?? "",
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
    saveFailed: false,
    saveRecordId: "",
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
    outcome: "",
    followUpDate: getLocalTodayYmd(),
    followUpTime: "",
    proposedProducts: [],
    contractProducts: [],
    errorMsg: "",
    statusMsg: "",
    startedAt: new Date().toISOString(),
    finishedRecord: null,
    saveFailed: false,
    saveRecordId: "",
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
  // 保存中は中断しない（保険。画面側でも押せなくしている）
  if (finishInProgress || state.finishInProgress) return;
  setState({
    isSessionActive: false,
    pendingResume: null,
    activeStep: 1,
    sessionStore: null,
    saveFailed: false,
    saveRecordId: "",
    errorMsg: "",
  });
}

/** 完了処理の最中フラグ（同期で立てる）。二重タップで記録が2件できるのを防ぐ（gurupo-inapprec2） */
let finishInProgress = false;

/** 保存を待つ長さ。これを過ぎたら失敗として「もう一度保存」を出す（同じ記録の id に送り直すので二重にならない） */
const SAVE_TIMEOUT_MS = 20000;
const SAVE_TIMEOUT_MESSAGE =
  "保存に時間がかかっています。電波のよい所で「もう一度保存」を押してください。入力はそのまま残っています。";

function outboxStorage(): OutboxStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** 送信待ちの件数を数え直す（画面の帯に出す） */
export function refreshInterviewOutboxCount(uid: string): number {
  const count = uid ? outboxJobsFor(outboxStorage(), uid).length : 0;
  if (count !== state.outboxCount) setState({ outboxCount: count });
  return count;
}

let flushing = false;

/**
 * 端末に残した送信待ちを送る（電波が戻ったとき・アプリを開いたとき・「今送る」）。
 * 送れたものは消す。送れなかったものは残して次に送る。
 * @returns 送れた件数
 */
export async function flushInterviewOutbox(profile: UserProfile): Promise<number> {
  if (flushing || isOffline()) return 0;
  const storage = outboxStorage();
  const jobs = outboxJobsFor(storage, profile.uid);
  if (jobs.length === 0) {
    refreshInterviewOutboxCount(profile.uid);
    return 0;
  }
  flushing = true;
  let sent = 0;
  try {
    for (const job of jobs) {
      try {
        await withTimeout(
          completeInterviewOutcome({
            profile,
            recordingId: null,
            newRecordId: job.recordId,
            interviewDate: job.interviewDate,
            storeId: job.storeId || undefined,
            storeName: job.storeName || undefined,
            outcome: job.outcome as InterviewOutcome,
            followUpDate: job.followUpDate || undefined,
            followUpTime: job.followUpTime || undefined,
            selectedProducts: job.selectedProducts,
            contractProducts: job.contractProducts,
          }),
          SAVE_TIMEOUT_MS,
          SAVE_TIMEOUT_MESSAGE
        );
        removeOutboxJob(storage, job.recordId);
        sent += 1;
      } catch {
        // 送れなかったものは残す（次に電波が戻ったときに送る）
        break;
      }
    }
  } finally {
    flushing = false;
    refreshInterviewOutboxCount(profile.uid);
  }
  if (sent > 0) showAppToast(`送信待ちの取材${sent}件を保存しました`);
  return sent;
}

/**
 * 取材を終える。結果と商材を記録に保存し、店舗タブに反映する（音声はない）。
 * 保存が終わるまで取材は閉じない。保存できたら「保存しました」を出し、finishedRecord を立てて Claude の取り込みへ進める。
 * 失敗したら入力を残したまま saveFailed を立てる（画面は「もう一度保存」を出す）。
 * 電波がないときは、端末に送信待ちとして残して取材を閉じる（電波が戻ったら送る）。
 * 記録の id は最初に決めておき、送り直しても同じ記録に書く。
 * @returns 完了処理を始めたら true。すでに完了中、または進行中の取材がなければ false
 */
export function finishInterviewNonBlocking(profile: UserProfile): boolean {
  if (finishInProgress || !state.isSessionActive) return false;
  const st = state.sessionStore;
  // 店と結果を選んでいないときは保存しない（初期値の「掲載のみ」で保存されてしまうのを防ぐ）
  const missing = finishBlockReason(state);
  if (missing) {
    setState({ errorMsg: missing });
    return false;
  }
  const chosenOutcome = state.outcome as InterviewOutcome;
  const chosenProposed = state.proposedProducts;
  const chosenContract = state.contractProducts;
  const chosenFollowUpDate = chosenOutcome === "再対応" ? state.followUpDate : undefined;
  const chosenFollowUpTime = chosenOutcome === "再対応" ? state.followUpTime : undefined;
  const storeLabel = st ? st.name : "取材";

  let recordId = state.saveRecordId;
  if (!recordId) {
    try {
      recordId = createRecordingDocId();
    } catch (err) {
      const reason = err instanceof Error && err.message ? `（${err.message}）` : "";
      setState({
        saveFailed: true,
        errorMsg: `保存できませんでした${reason}。入力はそのまま残っています。「もう一度保存」を押してください。`,
      });
      return false;
    }
  }
  finishInProgress = true;

  const closeSession = (patch: Partial<InterviewSessionState>) =>
    setState({
      isSessionActive: false,
      pendingResume: null,
      activeStep: 1,
      sessionStore: null,
      saveFailed: false,
      saveRecordId: "",
      errorMsg: "",
      finishInProgress: false,
      ...patch,
    });

  // 電波がないときは、端末に送信待ちとして残す（取材の入力は失わない）
  if (isOffline()) {
    const queued = addOutboxJob(outboxStorage(), {
      recordId,
      ownerUid: profile.uid,
      ownerName: profile.name,
      storeId: st?.id ?? "",
      storeName: st?.name ?? "",
      outcome: chosenOutcome,
      followUpDate: chosenFollowUpDate ?? "",
      followUpTime: chosenFollowUpTime ?? "",
      selectedProducts: chosenProposed,
      contractProducts: chosenContract,
      interviewDate: getLocalTodayYmd(),
      queuedAt: new Date().toISOString(),
    });
    finishInProgress = false;
    if (!queued.ok) {
      // 端末に書けなかった。取材は閉じず、入力を残す
      setState({
        saveFailed: true,
        saveRecordId: recordId,
        errorMsg: "端末に保存できませんでした。電波のある所で保存してください",
      });
      return false;
    }
    closeSession({
      statusMsg: `電波がないため「${storeLabel}」の取材を送信待ちにしました。電波が戻ると自動で保存します。`,
      finishedRecord: { recordId, storeId: st?.id ?? "", storeName: st?.name ?? "", queued: true },
      outboxCount: outboxJobsFor(outboxStorage(), profile.uid).length,
    });
    showAppToast("送信待ちにしました（電波が戻ると自動で保存します）");
    return true;
  }

  // 保存が終わるまで取材は閉じない（失敗しても入力が残る）
  setState({
    finishInProgress: true,
    saveFailed: false,
    saveRecordId: recordId,
    errorMsg: "",
    statusMsg: `「${storeLabel}」を保存しています…`,
  });

  void (async () => {
    try {
      // completeInterviewOutcome が店舗タブへの反映まで行う
      const savedId = await withTimeout(
        completeInterviewOutcome({
          profile,
          recordingId: null,
          newRecordId: recordId,
          storeId: st?.id,
          storeName: st?.name,
          outcome: chosenOutcome,
          followUpDate: chosenFollowUpDate,
          followUpTime: chosenFollowUpTime,
          selectedProducts: chosenProposed,
          contractProducts: chosenContract,
        }),
        SAVE_TIMEOUT_MS,
        SAVE_TIMEOUT_MESSAGE
      );
      closeSession({
        statusMsg: `「${storeLabel}」を保存しました。ボイスメモの文字起こしを貼って解析してください。`,
        finishedRecord: savedId
          ? { recordId: savedId, storeId: st?.id ?? "", storeName: st?.name ?? "" }
          : null,
      });
      showAppToast(
        st
          ? `「${st.name}」の取材結果（${chosenOutcome}）を保存し、店舗タブに反映しました`
          : `取材結果（${chosenOutcome}）を保存しました`
      );
    } catch (err) {
      const keep = "入力はそのまま残っています。「もう一度保存」を押してください。";
      let message = `保存できませんでした。${keep}`;
      if (err instanceof OfflineError) {
        message = `電波がないため保存できませんでした。電波のある所で${keep}`;
      } else if (err instanceof Error && err.message === SAVE_TIMEOUT_MESSAGE) {
        message = SAVE_TIMEOUT_MESSAGE;
      } else if (err instanceof Error && err.message) {
        message = `保存できませんでした（${err.message}）。${keep}`;
      }
      setState({ saveFailed: true, errorMsg: message, statusMsg: "" });
    } finally {
      finishInProgress = false;
      if (state.finishInProgress) setState({ finishInProgress: false });
    }
  })();
  return true;
}

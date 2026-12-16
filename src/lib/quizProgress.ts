import type { TrainingQuizQuestion } from "../data/trainingTypes";

/** 進捗の判定に要るのは問題 ID だけ（問題集を読み込む前でも「済」を判定できるように） */
export type QuizIdLike = Pick<TrainingQuizQuestion, "id">;

/**
 * 研修クイズの進捗（セット分割・正解済み／未正解の判定・「済」の条件）。画面に依存しない関数だけを置く。
 * 保存は端末の localStorage だけ（サーバー保存はしない）。他の端末とは同期されない。
 */

/** 1セットの問題数。問題データの並びのとおり 10 問ずつ区切る（問1〜10がセット1） */
export const QUIZ_SET_SIZE = 10;

export const QUIZ_PROGRESS_KEY = "gurupo_training_quiz_progress_v1";
export const quizProgressKey = (uid: string) => `${QUIZ_PROGRESS_KEY}:${uid}`;

/** 商材ごとの進捗。最後に答えた結果で「正解済み（correctIds）」「未正解（wrongIds）」を決める */
export interface QuizProgress {
  correctIds: string[];
  wrongIds: string[];
  /** 最後に答えたセット（1 始まり。まだ答えていなければ 0） */
  lastSet: number;
  updatedAt: string;
}
export type QuizProgressMap = Record<string, QuizProgress>;

export const emptyProgress = (): QuizProgress => ({ correctIds: [], wrongIds: [], lastSet: 0, updatedAt: "" });

/** 問題が 11 問以上の商材だけ、セット方式にする。10 問以下は今までの動き（全問正解で「済」） */
export const usesQuizSets = (questionCount: number) => questionCount > QUIZ_SET_SIZE;

export const quizSetCount = (questionCount: number) => Math.ceil(questionCount / QUIZ_SET_SIZE);

/** セット番号（1 始まり）の問題。範囲外は空 */
export function questionsOfSet<T extends QuizIdLike>(questions: T[], setNo: number): T[] {
  if (!Number.isInteger(setNo) || setNo < 1) return [];
  return questions.slice((setNo - 1) * QUIZ_SET_SIZE, setNo * QUIZ_SET_SIZE);
}

/** 問題の並び順（0 始まり）から、その問題が入るセット番号 */
export const setNoOfIndex = (index: number) => Math.floor(index / QUIZ_SET_SIZE) + 1;

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

/** 保存された1商材ぶんを安全に読む。形が違えば捨てる（例外は投げない） */
function readProgress(raw: unknown): QuizProgress | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  return {
    correctIds: strings(r.correctIds),
    wrongIds: strings(r.wrongIds),
    lastSet: typeof r.lastSet === "number" && Number.isFinite(r.lastSet) && r.lastSet >= 0 ? Math.floor(r.lastSet) : 0,
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : "",
  };
}

/** その他サービスの問題集（90問）の進み具合。勉強の商材とは別の場所に保存する */
export const SERVICE_QUIZ_PROGRESS_KEY = "gurupo_service_quiz_progress_v1";

export function loadQuizProgress(uid: string, base: string = QUIZ_PROGRESS_KEY): QuizProgressMap {
  try {
    const raw = localStorage.getItem(`${base}:${uid}`);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const out: QuizProgressMap = {};
    for (const [productId, v] of Object.entries(parsed as Record<string, unknown>)) {
      const p = readProgress(v);
      if (p) out[productId] = p;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveQuizProgress(uid: string, map: QuizProgressMap, base: string = QUIZ_PROGRESS_KEY): void {
  try {
    localStorage.setItem(`${base}:${uid}`, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

/**
 * 今の問題データに合わせて整える。データから消えた問題 ID は無視する（エラーにしない）。
 * 重複は除く。正解済みと未正解の両方にある ID は、正解済みを優先する。
 */
export function cleanProgress(p: QuizProgress | undefined, questions: QuizIdLike[]): QuizProgress {
  if (!p) return emptyProgress();
  const valid = new Set(questions.map((q) => q.id));
  const correct = Array.from(new Set(p.correctIds.filter((id) => valid.has(id))));
  const correctSet = new Set(correct);
  const wrong = Array.from(new Set(p.wrongIds.filter((id) => valid.has(id) && !correctSet.has(id))));
  const maxSet = quizSetCount(questions.length);
  return {
    correctIds: correct,
    wrongIds: wrong,
    lastSet: p.lastSet >= 1 && p.lastSet <= maxSet ? p.lastSet : 0,
    updatedAt: p.updatedAt,
  };
}

/** 1問に答えた結果を反映する。最後に答えた結果が残る（正解 → 不正解、不正解 → 正解のどちらも入れ替わる） */
export function recordAnswer(
  p: QuizProgress,
  questionId: string,
  setNo: number,
  correct: boolean,
  now: string = new Date().toISOString()
): QuizProgress {
  const correctIds = p.correctIds.filter((id) => id !== questionId);
  const wrongIds = p.wrongIds.filter((id) => id !== questionId);
  (correct ? correctIds : wrongIds).push(questionId);
  return { correctIds, wrongIds, lastSet: setNo, updatedAt: now };
}

export const isCorrectId = (p: QuizProgress, id: string) => p.correctIds.includes(id);
export const isWrongId = (p: QuizProgress, id: string) => p.wrongIds.includes(id);
export const isAnsweredId = (p: QuizProgress, id: string) => isCorrectId(p, id) || isWrongId(p, id);

export const correctCountOf = (p: QuizProgress, questions: QuizIdLike[]) =>
  questions.filter((q) => isCorrectId(p, q.id)).length;

/** 全問が「正解済み」か（問題が 0 件なら false） */
export const allCorrect = (p: QuizProgress, questions: QuizIdLike[]) =>
  questions.length > 0 && questions.every((q) => isCorrectId(p, q.id));

/** 間違えた（最後に答えた結果が不正解の）問題。問題データの並びのまま */
export const wrongQuestions = <T extends QuizIdLike>(p: QuizProgress, questions: T[]): T[] =>
  questions.filter((q) => isWrongId(p, q.id));

export type SetStatus = "idle" | "active" | "done";

/** セットの状態：未挑戦（1問も答えていない）／挑戦中／10問すべて正解済み */
export function setStatus(p: QuizProgress, setQuestions: QuizIdLike[]): SetStatus {
  if (setQuestions.length > 0 && setQuestions.every((q) => isCorrectId(p, q.id))) return "done";
  return setQuestions.some((q) => isAnsweredId(p, q.id)) ? "active" : "idle";
}

/**
 * 「前回の続きから」の位置：最後に答えたセットの、次の未回答の問題。
 * そのセットに未回答が無ければ、次のセット以降（最後まで行ったら先頭に戻って）最初の未回答の問題。
 * まだ何も答えていない、または未回答が無いときは null。
 */
export function resumePoint(
  p: QuizProgress,
  questions: QuizIdLike[]
): { setNo: number; indexInSet: number } | null {
  if (p.correctIds.length + p.wrongIds.length === 0) return null;
  const total = quizSetCount(questions.length);
  if (total === 0) return null;
  const start = p.lastSet >= 1 && p.lastSet <= total ? p.lastSet : 1;
  for (let step = 0; step < total; step += 1) {
    const setNo = ((start - 1 + step) % total) + 1;
    const qs = questionsOfSet(questions, setNo);
    const at = qs.findIndex((q) => !isAnsweredId(p, q.id));
    if (at >= 0) return { setNo, indexInSet: at };
  }
  return null;
}

/**
 * 商材が「済」か。
 * - 10 問以下：今までどおり、「済」の記録（passedIds）があれば済。
 * - 11 問以上：「済」の記録があり、かつ今の進捗で全問が正解済みのとき。
 *   問題が増える前の古い「済」は記録に残したまま（消さない）、新しい条件を満たすまでは済として数えない。
 */
export function isQuizPassed(
  passedIds: string[],
  productId: string,
  questions: QuizIdLike[],
  progress: QuizProgress | undefined
): boolean {
  if (!passedIds.includes(productId)) return false;
  if (!usesQuizSets(questions.length)) return true;
  return allCorrect(cleanProgress(progress, questions), questions);
}

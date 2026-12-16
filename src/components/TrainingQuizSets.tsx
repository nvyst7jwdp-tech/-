import { useCallback, useMemo, useState } from "react";
import { Award, CheckCircle2, ChevronRight, RotateCcw } from "lucide-react";
import type { ChapterKind } from "../data/trainingLessonTypes";
import type { TrainingQuizQuestion } from "../data/trainingTypes";
import {
  QUIZ_SET_SIZE,
  allCorrect,
  cleanProgress,
  correctCountOf,
  isCorrectId,
  questionsOfSet,
  quizSetCount,
  recordAnswer,
  resumePoint,
  setNoOfIndex,
  setStatus,
  wrongQuestions,
  type QuizProgress,
  type SetStatus,
} from "../lib/quizProgress";
import { renderEmphasis } from "./TrainingEmphasis";
import { AnswerFlash, Burst, DoneStamp, StreakBadge, trailingStreak } from "./TrainingFun";

/** 出題中の1回ぶん。set＝セットを最初から（または続きから）、retry-set＝そのセットの間違えた問題だけ、retry-all＝全体の間違えた問題を10問ずつ */
type QuizSession = {
  kind: "set" | "retry-set" | "retry-all";
  setNo: number | null;
  queue: string[];
  pos: number;
  chosen: Record<string, number>;
  revealed: Record<string, boolean>;
  /** この回で答えた結果（問題 ID → 正解したか） */
  results: Record<string, boolean>;
};

/**
 * セット方式のクイズの状態。実践チェック欄は「右の欄」と「スマホの引き出し」の2か所に同時にあるので、
 * 状態は親（レッスン画面）で1つだけ持ち、2か所は同じものを表示する。
 */
export function useQuizSets(
  questions: TrainingQuizQuestion[],
  sets: { progress: QuizProgress | undefined; save: (next: QuizProgress) => void } | undefined
) {
  const [session, setSession] = useState<QuizSession | null>(null);
  const rawProgress = sets?.progress;
  const save = sets?.save;
  const progress = useMemo(() => cleanProgress(rawProgress, questions), [rawProgress, questions]);
  const indexById = useMemo(() => new Map(questions.map((q, i) => [q.id, i])), [questions]);

  const begin = useCallback((kind: QuizSession["kind"], setNo: number | null, ids: string[]) => {
    if (ids.length === 0) return;
    setSession({ kind, setNo, queue: ids, pos: 0, chosen: {}, revealed: {}, results: {} });
  }, []);

  /** セットを最初から（from を指定すると、そのセットの途中から） */
  const startSet = useCallback(
    (setNo: number, from = 0) => begin("set", setNo, questionsOfSet(questions, setNo).slice(from).map((q) => q.id)),
    [begin, questions]
  );
  const retrySet = useCallback(
    (setNo: number) =>
      begin("retry-set", setNo, wrongQuestions(progress, questionsOfSet(questions, setNo)).map((q) => q.id)),
    [begin, progress, questions]
  );
  /** セットをまたいで、間違えた問題だけを10問ずつ */
  const retryAll = useCallback(
    () => begin("retry-all", null, wrongQuestions(progress, questions).slice(0, QUIZ_SET_SIZE).map((q) => q.id)),
    [begin, progress, questions]
  );
  const resume = useCallback(() => {
    const at = resumePoint(progress, questions);
    if (at) startSet(at.setNo, at.indexInSet);
  }, [progress, questions, startSet]);

  const select = useCallback((questionId: string, choiceIndex: number) => {
    setSession((s) => (s && !s.revealed[questionId] ? { ...s, chosen: { ...s.chosen, [questionId]: choiceIndex } } : s));
  }, []);

  /** 「回答する」：その場で正解・解説を見せ、結果を進捗に保存する（途中でやめても残る） */
  const reveal = useCallback(() => {
    if (!session || !save) return;
    const qid = session.queue[session.pos];
    const at = indexById.get(qid);
    const chosen = session.chosen[qid];
    if (at === undefined || chosen === undefined || session.revealed[qid]) return;
    const correct = chosen === questions[at].answerIndex;
    save(recordAnswer(progress, qid, setNoOfIndex(at), correct));
    setSession({
      ...session,
      revealed: { ...session.revealed, [qid]: true },
      results: { ...session.results, [qid]: correct },
    });
  }, [session, save, indexById, questions, progress]);

  const next = useCallback(() => setSession((s) => (s ? { ...s, pos: s.pos + 1 } : s)), []);
  const quit = useCallback(() => setSession(null), []);

  return { questions, progress, session, startSet, retrySet, retryAll, resume, select, reveal, next, quit };
}
export type QuizSetsApi = ReturnType<typeof useQuizSets>;

export interface ChapterLink {
  id: string;
  no: number;
  label: string;
}

const STATUS_LABEL: Record<SetStatus, string> = {
  idle: "未挑戦",
  active: "挑戦中",
  done: "10問すべて正解済み",
};

const btnBase =
  "flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const btnMain = `${btnBase} bg-main text-on-main hover:bg-main-text`;
const btnSub = `${btnBase} border border-line bg-surface text-ink hover:bg-surface-2`;

/** クイズタブの上部：正解済み N / 全体 と、細い進捗バー（幅だけで描く。transform は使わない） */
function ProgressHeader({ correct, total }: { correct: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-ink">
          正解済み {correct} / {total}
        </span>
        <span className="text-xs font-semibold text-sub">{percent}%</span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={correct}
        aria-label="正解済みの問題数"
      >
        <div className="tr-bar h-full rounded-full bg-main" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

/** セット一覧の1つ。番号だけの小さなボタン（高さ 44px 以上）。状態は色だけでなく記号でも分かる */
function SetButton({
  no,
  status,
  correct,
  size,
  onStart,
}: {
  no: number;
  status: SetStatus;
  correct: number;
  size: number;
  onStart: () => void;
}) {
  const style =
    status === "done"
      ? "border-success bg-success-soft text-success-text"
      : status === "active"
        ? "border-main bg-main-soft text-main-text"
        : "border-line bg-surface text-ink hover:bg-surface-2";
  const mark = status === "done" ? "✓" : status === "active" ? "●" : "";
  return (
    <button
      type="button"
      onClick={onStart}
      aria-label={`セット${no}、${STATUS_LABEL[status]}（${size}問中${correct}問が正解済み）`}
      className={`flex min-h-[44px] items-center justify-center gap-1 rounded-control border text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${style}`}
    >
      <span>{no}</span>
      {mark && (
        <span aria-hidden="true" className="text-xs">
          {mark}
        </span>
      )}
    </button>
  );
}

export function QuizSetsPanel({
  quizSets,
  chapterByKind,
  onGoChapter,
}: {
  quizSets: QuizSetsApi;
  chapterByKind: (kind: ChapterKind) => ChapterLink | undefined;
  onGoChapter: (chapterId: string) => void;
}) {
  const { questions, progress, session } = quizSets;
  const total = questions.length;
  const correct = correctCountOf(progress, questions);
  const header = <ProgressHeader correct={correct} total={total} />;
  const complete = allCorrect(progress, questions);

  // ===== 出題中 =====
  if (session && session.pos < session.queue.length) {
    const qid = session.queue[session.pos];
    const q = questions.find((x) => x.id === qid);
    if (q) {
      const selected = session.chosen[qid];
      const shown = !!session.revealed[qid];
      const isCorrect = selected === q.answerIndex;
      const last = session.pos === session.queue.length - 1;
      const runProgress = Math.round(((session.pos + (shown ? 1 : 0)) / session.queue.length) * 100);
      const title =
        session.kind === "set"
          ? `セット${session.setNo}`
          : session.kind === "retry-set"
            ? `セット${session.setNo}の解き直し`
            : "間違えた問題の解き直し";
      const link = q.chapterKind ? chapterByKind(q.chapterKind) : undefined;
      const streak = trailingStreak(
        session.queue
          .slice(0, session.pos + 1)
          .map((id) => session.results[id])
          .filter((v): v is boolean => v !== undefined)
      );
      return (
        <div className="space-y-3">
          {header}
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-sm font-bold text-ink">
              {title}　問{session.pos + 1}/{session.queue.length}
            </span>
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={session.queue.length}
              aria-valuenow={session.pos + (shown ? 1 : 0)}
              aria-label="この回の進み具合"
            >
              <div className="tr-bar h-full rounded-full bg-accent" style={{ width: `${runProgress}%` }} />
            </div>
          </div>
          {streak >= 2 && (
            <div className="flex justify-end">
              <StreakBadge streak={streak} />
            </div>
          )}
          <div className="rounded-card border border-line bg-surface-2/50 p-4">
            <span className="rounded-badge bg-line px-2 py-0.5 text-xs font-semibold text-sub">{q.aspect}</span>
            <p className="mb-3 mt-2 text-sm font-semibold text-ink">{renderEmphasis(q.question)}</p>
            <div key={`${q.id}-${shown ? "a" : "q"}`} className={`space-y-2 ${shown && !isCorrect ? "gurupo-shake" : ""}`}>
              {q.choices.map((choice, cIdx) => {
                const chosen = selected === cIdx;
                let style = "border-line bg-surface text-ink hover:border-main/40";
                let mark = "";
                if (shown) {
                  if (cIdx === q.answerIndex) {
                    style = "gurupo-toast-pop border-success bg-success-soft text-success-text font-semibold";
                    mark = "◎ ";
                  } else if (chosen) {
                    style = "border-error bg-error-soft text-error-text";
                    mark = "× ";
                  }
                } else if (chosen) {
                  style = "border-main bg-main-soft text-main-text font-semibold";
                  mark = "✓ ";
                }
                return (
                  <button
                    key={cIdx}
                    type="button"
                    disabled={shown}
                    aria-pressed={chosen}
                    onClick={() => quizSets.select(q.id, cIdx)}
                    className={`flex min-h-[48px] w-full items-center gap-2 rounded-control border px-3 py-2 text-left text-sm ${style}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
                      {cIdx + 1}
                    </span>
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {mark}
                      {choice}
                    </span>
                  </button>
                );
              })}
            </div>
            {shown && <AnswerFlash key={q.id} correct={isCorrect} />}
            {shown && (
              <div
                className={`gurupo-drop-reveal mt-1 rounded-control p-3 text-sm ${
                  isCorrect
                    ? "border border-success/40 bg-success-soft text-success-text"
                    : "border border-warning/40 bg-warning-soft text-warning-text"
                }`}
              >
                <span className="font-semibold">{isCorrect ? "◎ 正解！" : "△ 不正解："}</span>{" "}
                {renderEmphasis(q.explanation)}
                {link && (
                  <button
                    type="button"
                    onClick={() => onGoChapter(link.id)}
                    className="mt-1 flex min-h-[44px] items-center text-xs font-semibold text-main-text underline"
                  >
                    章{link.no} {link.label}より
                  </button>
                )}
              </div>
            )}
          </div>
          {/* 操作ボタンは欄の下端に固定（長い問題でもスクロールせずに押せる） */}
          <div className="sticky bottom-0 z-10 -mx-1 bg-surface px-1 pb-1 pt-2">
          {!shown ? (
            <button
              type="button"
              disabled={selected === undefined}
              onClick={quizSets.reveal}
              className="min-h-[48px] w-full rounded-control bg-main text-sm font-semibold text-on-main hover:bg-main-text disabled:cursor-not-allowed disabled:bg-line disabled:text-sub"
            >
              回答する
            </button>
          ) : (
            <button type="button" onClick={quizSets.next} className={btnMain}>
              {last ? "結果を見る" : `次の問題へ（問${session.pos + 2}/${session.queue.length}）`}
            </button>
          )}
          </div>
          <button type="button" onClick={quizSets.quit} className={btnSub}>
            ここまでで一覧に戻る（答えた分は保存されます）
          </button>
        </div>
      );
    }
  }

  // ===== 結果 =====
  if (session) {
    const setQs = session.setNo !== null ? questionsOfSet(questions, session.setNo) : [];
    const wrongInSet = wrongQuestions(progress, setQs);
    const wrongAll = wrongQuestions(progress, questions);
    let heading: string;
    let score: string;
    if (session.kind === "set") {
      const n = setQs.filter((x) => isCorrectId(progress, x.id)).length;
      heading = `セット${session.setNo}の結果`;
      score = `${n} / ${setQs.length} 問正解`;
    } else {
      const n = Object.values(session.results).filter(Boolean).length;
      heading = session.kind === "retry-set" ? `セット${session.setNo}の解き直しの結果` : "解き直しの結果";
      score = `${n} / ${session.queue.length} 問正解`;
    }
    const nextSet = session.kind === "set" && session.setNo !== null && session.setNo < quizSetCount(total) ? session.setNo + 1 : null;
    const answered = Object.values(session.results);
    const perfect = answered.length > 0 && answered.every(Boolean);
    return (
      <div className="space-y-3">
        {header}
        <div className="relative overflow-hidden rounded-card border border-line bg-surface-2/50 p-4">
          {(complete || perfect) && (
            <div className="relative mb-2 flex h-24 items-center justify-center">
              <Burst big />
              <DoneStamp label={complete ? "合格" : "満点"} size={80} />
            </div>
          )}
          <p className="text-xs font-semibold text-sub">{heading}</p>
          <p className="tr-pop mt-1 text-base font-bold text-ink">{score}</p>
          {complete && (
            <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-success-text">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              全{total}問が正解済みです。この項目に「済」が付きました。
            </p>
          )}
        </div>
        {session.setNo !== null && wrongInSet.length > 0 && (
          <button type="button" onClick={() => quizSets.retrySet(session.setNo as number)} className={btnMain}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            間違えた問題だけ解き直す（{wrongInSet.length}問）
          </button>
        )}
        {session.kind === "retry-all" && wrongAll.length > 0 && (
          <button type="button" onClick={quizSets.retryAll} className={btnMain}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            つづけて解き直す（残り{wrongAll.length}問）
          </button>
        )}
        {nextSet !== null && (
          <button type="button" onClick={() => quizSets.startSet(nextSet)} className={btnSub}>
            次のセットへ（セット{nextSet}）
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button type="button" onClick={quizSets.quit} className={btnSub}>
          セット一覧へ戻る
        </button>
      </div>
    );
  }

  // ===== 入口（進捗・続きから・解き直し・セット一覧） =====
  const resumeAt = resumePoint(progress, questions);
  const wrongAll = wrongQuestions(progress, questions);
  const setNos = Array.from({ length: quizSetCount(total) }, (_, i) => i + 1);
  return (
    <div className="space-y-3">
      {header}
      {complete ? (
        <p className="flex items-start gap-1.5 rounded-control border border-success/40 bg-success-soft p-3 text-xs font-semibold text-success-text">
          <Award className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          全{total}問が正解済みです。この項目に「済」が付いています。何度でもやり直せます。
        </p>
      ) : (
        <p className="text-xs text-sub">
          全{total}問を{QUIZ_SET_SIZE}問ずつのセットで挑戦します。全問が「正解済み」になると、この項目に「済」が付きます。
        </p>
      )}
      {resumeAt && (
        <button type="button" onClick={quizSets.resume} className={btnMain}>
          前回の続きから（セット{resumeAt.setNo}　問{resumeAt.indexInSet + 1}）
        </button>
      )}
      {wrongAll.length > 0 && (
        <button type="button" onClick={quizSets.retryAll} className={btnSub}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          間違えた問題を解き直す（全体で{wrongAll.length}問）
        </button>
      )}
      <div>
        <h5 className="mb-1.5 text-xs font-semibold text-ink">セット一覧（押したセットから始まります）</h5>
        <div role="group" aria-label="セット一覧" className="grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-1.5">
          {setNos.map((no) => {
            const qs = questionsOfSet(questions, no);
            return (
              <SetButton
                key={no}
                no={no}
                status={setStatus(progress, qs)}
                correct={correctCountOf(progress, qs)}
                size={qs.length}
                onStart={() => quizSets.startSet(no)}
              />
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-sub">✓ すべて正解済み　● 挑戦中　無印 未挑戦</p>
      </div>
      <p className="text-xs text-sub">進捗はこの端末だけに保存され、他の端末とは同期されません。</p>
    </div>
  );
}

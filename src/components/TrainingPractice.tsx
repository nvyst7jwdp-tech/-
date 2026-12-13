import { useContext, useId, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import type { ProductTrainingMaterial, ReferencePlatform } from "../data/trainingMaterials";
import { getFiberFaqs, getFiberFit, type FiberTalkFaq } from "../data/trainingLessonContentFiber";
import { usesQuizSets, type QuizProgress } from "../lib/quizProgress";
import type { ChapterKind } from "../data/trainingLessonTypes";
import { renderEmphasis } from "./TrainingEmphasis";
import { ExpandableList, ShowAllContext } from "./TrainingExpandable";
import { QuizSetsPanel, type ChapterLink, type QuizSetsApi } from "./TrainingQuizSets";
import { AnswerFlash, Burst, DoneStamp, StreakBadge, trailingStreak } from "./TrainingFun";

// 媒体の種類は色ではなく文字（バッジ内の媒体名）で分ける。公式サイトだけ主色、ほかは同じ中立色。
const PLATFORM_NEUTRAL = "bg-surface-2 text-ink border-line-strong";
const PLATFORM_STYLE: Record<ReferencePlatform, string> = {
  公式サイト: "bg-main-soft text-main-text border-main/40",
  YouTube: PLATFORM_NEUTRAL,
  Google: PLATFORM_NEUTRAL,
  "Yahoo!": PLATFORM_NEUTRAL,
  Instagram: PLATFORM_NEUTRAL,
  TikTok: PLATFORM_NEUTRAL,
  "比較・解説": PLATFORM_NEUTRAL,
};

/** 理解度クイズの状態（親が持つ。まとめ・振り返りの章と実践チェック欄の両方が同じ状態を表示する） */
export interface QuizState {
  answers: Record<string, number>;
  submitted: boolean;
  correctCount: number;
  onSelect: (questionId: string, choiceIndex: number) => void;
  onSubmit: () => void;
  onReset: () => void;
  /**
   * 問題が 11 問以上の商材のセット方式の進捗（端末だけに保存）。10 問以下の商材では使わない。
   * save すると保存され、全問が正解済みになった時点で「済」が付く（親が行う）。
   */
  sets?: {
    progress: QuizProgress | undefined;
    save: (next: QuizProgress) => void;
  };
}

export function FitLists({ material }: { material: ProductTrainingMaterial }) {
  const fiberFit = getFiberFit(material.productId);
  const recommendedFor = fiberFit ? fiberFit.recommendedFor : material.recommendedFor;
  const notRecommendedFor = fiberFit ? fiberFit.notRecommendedFor : material.notRecommendedFor;
  const empty = (
    <p className="text-xs text-sub">準備中</p>
  );
  return (
  // 2列にするかは画面幅ではなく、章の中身の幅（@container）で決める。実践チェック欄の中では1列のまま
  <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">
    <div className="rounded-card border border-success/40 bg-success-soft/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-badge bg-success text-white">
          <ThumbsUp className="h-4 w-4" />
        </div>
        <div>
          <h5 className="text-sm font-semibold text-success-text">
            おすすめする人（◎ 提案対象） {recommendedFor.length > 0 && `${recommendedFor.length}件`}
          </h5>
          <p className="text-xs text-success-text">
            以下の条件に当てはまる場合は積極提案
          </p>
        </div>
      </div>
      {recommendedFor.length === 0 ? empty : (
      <ExpandableList
        items={recommendedFor}
        previewCount={3}
        idPrefix="fit-recommended"
        listClassName="space-y-2"
        renderItem={(item) => (
          <div className="flex items-start gap-2 rounded-control border border-success-soft bg-surface p-3 text-xs font-semibold text-ink">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <span>{renderEmphasis(item)}</span>
          </div>
        )}
      />
      )}
    </div>

    <div className="rounded-card border border-error/40 bg-error-soft/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-badge bg-error text-white">
          <ThumbsDown className="h-4 w-4" />
        </div>
        <div>
          <h5 className="text-sm font-semibold text-error-text">
            おすすめしない人（△ 提案を控える条件） {notRecommendedFor.length > 0 && `${notRecommendedFor.length}件`}
          </h5>
          <p className="text-xs text-error-text">
            クレーム・ミスマッチ防止のため要注意
          </p>
        </div>
      </div>
      {notRecommendedFor.length === 0 ? empty : (
      <ExpandableList
        items={notRecommendedFor}
        previewCount={3}
        idPrefix="fit-not-recommended"
        listClassName="space-y-2"
        renderItem={(item) => (
          <div className="flex items-start gap-2 rounded-control border border-error-soft bg-surface p-3 text-xs font-semibold text-ink">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" />
            <span>{renderEmphasis(item)}</span>
          </div>
        )}
      />
      )}
    </div>
  </div>
  );
}

type FaqView = { question: string; counterTalk: string; checkPoint?: string; category?: string };

/** 断り文句（spec §10）。Q を見出しボタン（56px）にして、押すと返しの例・確認ポイントが開く。最初の1件だけ開いておく */
export function FaqList({ material }: { material: ProductTrainingMaterial }) {
  const fiberFaqs = getFiberFaqs(material.productId) as
    | (FiberTalkFaq & { checkPoint?: string; category?: string })[]
    | undefined;
  const source: { question: string; counterTalk: string; checkPoint?: string; category?: string }[] =
    fiberFaqs ?? material.faqCounters;
  const faqs: FaqView[] = source.map((f) => ({
    question: f.question,
    counterTalk: f.counterTalk,
    checkPoint: f.checkPoint || undefined,
    category: f.category?.trim() || undefined,
  }));
  const baseId = useId().replace(/:/g, "");
  // 資料型の研修スライドの中では、全部の返し方を最初から開いておく（奥に隠さない）
  const showAll = useContext(ShowAllContext);
  const [openSet, setOpenSet] = useState<Set<number>>(() => (showAll ? new Set(source.map((_, i) => i)) : new Set([0])));
  const [filter, setFilter] = useState<string | null>(null);
  if (faqs.length === 0) {
    return <p className="text-sm text-sub">準備中</p>;
  }
  // 10件以上で、カテゴリが1つでもあれば絞り込みのチップを出す
  const categories = Array.from(new Set(faqs.map((f) => f.category).filter((c): c is string => !!c)));
  const showChips = faqs.length >= 10 && categories.length > 0;
  const toggle = (idx: number) =>
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  const chip = (label: string, value: string | null) => {
    const on = filter === value;
    return (
      <button
        key={label}
        type="button"
        aria-pressed={on}
        onClick={() => setFilter(value)}
        className={`min-h-[48px] shrink-0 rounded-badge border px-3 text-sm font-semibold ${
          on ? "border-main bg-main-soft text-main-text" : "border-line bg-surface text-ink hover:bg-surface-2"
        }`}
      >
        {on ? "✓ " : ""}
        {label}
      </button>
    );
  };
  return (
    <div className="space-y-2">
      {showChips && (
        <div role="group" aria-label="断り文句の絞り込み" className="flex flex-wrap gap-2 pb-1">
          {chip("すべて", null)}
          {categories.map((c) => chip(c, c))}
        </div>
      )}
      {faqs.map((faq, idx) => {
        if (filter !== null && faq.category !== filter) return null;
        const open = openSet.has(idx);
        const panelId = `${baseId}-faq-${idx}`;
        return (
          <div key={idx} className="rounded-card border border-line bg-surface-2/60">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => toggle(idx)}
              className="flex min-h-[56px] w-full items-center gap-2 rounded-card px-3 py-2 text-left hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="shrink-0 rounded-badge bg-error px-2 py-0.5 text-xs font-semibold text-white">
                Q{idx + 1}
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold text-ink">{renderEmphasis(faq.question)}</span>
              {faq.category && (
                <span className="shrink-0 rounded-badge border border-line px-1.5 py-0.5 text-xs text-sub">
                  {faq.category}
                </span>
              )}
              {open ? (
                <ChevronUp className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
              )}
            </button>
            <div id={panelId} hidden={!open} className="px-3 pb-3">
              <div className="space-y-2">
                <div className="rounded-control border border-main-soft bg-surface p-3">
                  <div className="mb-1 text-xs font-semibold text-main-text">返しの例</div>
                  <p className="text-sm leading-relaxed text-ink">{renderEmphasis(faq.counterTalk)}</p>
                </div>
                {faq.checkPoint && (
                  <div className="flex items-start gap-1.5 text-xs font-semibold text-success-text">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>確認ポイント：{renderEmphasis(faq.checkPoint)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * 理解度クイズ。問題が 11 問以上の商材は10問ずつのセット方式（QuizSetsPanel）、
 * 10問以下の商材は今までの動き（1問ずつ、全問正解で「済」）。
 */
export function QuizPanel({
  material,
  quiz,
  questions,
  quizSets,
  chapterByKind,
  onGoChapter,
}: {
  material: ProductTrainingMaterial;
  quiz: QuizState;
  questions?: ProductTrainingMaterial["quizzes"];
  /** セット方式の状態（レッスン画面が1つだけ持つ） */
  quizSets?: QuizSetsApi;
  chapterByKind?: (kind: ChapterKind) => ChapterLink | undefined;
  onGoChapter?: (chapterId: string) => void;
}) {
  const count = (questions && questions.length > 0 ? questions : material.quizzes).length;
  if (usesQuizSets(count) && quizSets) {
    return (
      <QuizSetsPanel
        quizSets={quizSets}
        chapterByKind={chapterByKind ?? (() => undefined)}
        onGoChapter={onGoChapter ?? (() => undefined)}
      />
    );
  }
  return <SimpleQuizPanel material={material} quiz={quiz} questions={questions} />;
}

/**
 * 理解度クイズ（spec §11 案A）。実践チェック欄のクイズタブだけで、1問ずつ出す。
 * 「済」の記録の仕組み（親の onSubmit → gurupo_training_passed_ids_v1）は変えない。最後の問題で onSubmit を呼ぶ。
 */
function SimpleQuizPanel({
  material,
  quiz,
  questions,
}: {
  material: ProductTrainingMaterial;
  quiz: QuizState;
  questions?: ProductTrainingMaterial["quizzes"];
}) {
  const quizzes = questions && questions.length > 0 ? questions : material.quizzes;
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  if (quizzes.length === 0) return <p className="text-sm text-sub">準備中</p>;
  const total = quizzes.length;

  const reset = () => {
    quiz.onReset();
    setRevealed({});
    setIndex(0);
  };

  if (quiz.submitted) {
    const allCorrect = quiz.correctCount === total;
    return (
      <div className="space-y-3">
        <div
          className={`relative overflow-hidden rounded-card border p-4 ${
            allCorrect ? "border-success/40 bg-success-soft text-success-text" : "border-warning/40 bg-warning-soft text-warning-text"
          }`}
        >
          {allCorrect && (
            <div className="relative mb-2 flex h-24 items-center justify-center">
              <Burst big />
              <DoneStamp label="合格" size={80} />
            </div>
          )}
          <p className="tr-pop text-base font-bold">
            {allCorrect ? "◎ 全問正解" : "△ もう一度"}：{quiz.correctCount} / {total} 問正解
          </p>
          <p className="mt-1 text-xs">
            {allCorrect
              ? "この項目に「済」が付きました。記録はこの端末に保存されます。"
              : "1問でも間違えると「済」は付きません。「やり直す」で再挑戦できます。"}
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control border border-line bg-surface text-sm font-semibold text-ink hover:bg-surface-2"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          やり直す
        </button>
      </div>
    );
  }

  const i = Math.min(index, total - 1);
  const q = quizzes[i];
  const selected = quiz.answers[q.id];
  const shown = !!revealed[q.id];
  const isCorrect = selected === q.answerIndex;
  const last = i === total - 1;
  const progress = Math.round(((i + (shown ? 1 : 0)) / total) * 100);
  const streak = trailingStreak(
    quizzes.slice(0, i + 1).filter((x) => revealed[x.id]).map((x) => quiz.answers[x.id] === x.answerIndex)
  );

  return (
    <div className="space-y-3">
      <p className="text-xs text-sub">全{total}問すべて正解すると、この項目に「済」が付きます。</p>
      {/* 進み具合のバー（幅だけで描く。transform は使わない） */}
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-sm font-bold text-ink">
          問{i + 1}/{total}
        </span>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={i + (shown ? 1 : 0)}
          aria-label="クイズの進み具合"
        >
          <div className="tr-bar h-full rounded-full bg-main" style={{ width: `${progress}%` }} />
        </div>
      </div>
      {streak >= 2 && (
        <div className="flex justify-end">
          <StreakBadge streak={streak} />
        </div>
      )}
      <div className="rounded-card border border-line bg-surface-2/50 p-4">
        <span className="rounded-badge bg-line px-2 py-0.5 text-xs font-semibold text-sub">{q.aspect}</span>
        <p className="mb-3 mt-2 text-sm font-semibold text-ink">{q.question}</p>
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
                onClick={() => quiz.onSelect(q.id, cIdx)}
                className={`flex min-h-[48px] w-full items-center gap-2 rounded-control border px-3 py-2 text-left text-sm ${style}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
                  {cIdx + 1}
                </span>
                <span>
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
            <span className="font-semibold">{isCorrect ? "◎ 正解！" : "△ 不正解："}</span> {q.explanation}
          </div>
        )}
      </div>
      {/* 操作ボタンは欄の下端に固定（長い問題でもスクロールせずに押せる） */}
      <div className="sticky bottom-0 z-10 -mx-1 bg-surface px-1 pb-1 pt-2">
      {!shown ? (
        <button
          type="button"
          disabled={selected === undefined}
          onClick={() => setRevealed((r) => ({ ...r, [q.id]: true }))}
          className="min-h-[48px] w-full rounded-control bg-main text-sm font-semibold text-on-main hover:bg-main-text disabled:cursor-not-allowed disabled:bg-line disabled:text-sub"
        >
          回答する
        </button>
      ) : last ? (
        <button
          type="button"
          onClick={quiz.onSubmit}
          className="min-h-[48px] w-full rounded-control bg-main text-sm font-semibold text-on-main hover:bg-main-text"
        >
          結果を見る
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIndex(i + 1)}
          className="min-h-[48px] w-full rounded-control bg-main text-sm font-semibold text-on-main hover:bg-main-text"
        >
          次の問題へ（問{i + 2}/{total}）
        </button>
      )}
      </div>
    </div>
  );
}

export function ReferenceList({ material, sources }: { material: ProductTrainingMaterial; sources?: { id: string; label: string; url: string; checkedDate: string }[] }) {
  return (
  <div className="space-y-3">
    <div className="flex items-center justify-between text-xs text-sub">
      <span>タップすると公式・Web・SNS情報へ移動します</span>
      <span className="font-semibold">確認日：{material.checkedDate}</span>
    </div>
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {sources && sources.length > 0
        ? sources.map((ref) => (
        <a
          key={ref.id}
          href={ref.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col justify-between rounded-card border border-line bg-surface-2/70 p-3.5 transition hover:border-main hover:bg-surface hover:shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-badge border border-main/40 bg-main-soft px-2 py-0.5 text-xs font-semibold text-main-text">
                出典
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-sub group-hover:text-main" />
            </div>
            <p className="mt-2 text-xs font-semibold text-ink group-hover:text-main-text">{ref.label}</p>
            <p className="mt-1 text-xs leading-snug text-sub">確認日：{ref.checkedDate}</p>
          </div>
          <div className="mt-2 truncate text-xs text-main underline">タップして開く</div>
        </a>
          ))
        : material.references.map((ref, idx) => (
        <a
          key={idx}
          href={ref.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col justify-between rounded-card border border-line bg-surface-2/70 p-3.5 transition hover:border-main hover:bg-surface hover:shadow-xs"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-badge border px-2 py-0.5 text-xs font-semibold ${
                  PLATFORM_STYLE[ref.platform]
                }`}
              >
                {ref.platform}
              </span>
              <ExternalLink className="h-3.5 w-3.5 text-sub group-hover:text-main" />
            </div>
            <p className="mt-2 text-xs font-semibold text-ink group-hover:text-main-text">
              {ref.title}
            </p>
            <p className="mt-1 text-xs leading-snug text-sub">
              {ref.summary}
            </p>
          </div>
          <div className="mt-2 truncate text-xs text-main underline">
            タップして開く
          </div>
        </a>
      ))}
    </div>
  </div>
  );
}

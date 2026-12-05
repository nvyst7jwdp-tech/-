import {
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import type { ProductTrainingMaterial, ReferencePlatform } from "../data/trainingMaterials";
import { getFiberFaqs, getFiberFit } from "../data/trainingLessonContentFiber";
import { ExpandableList } from "./TrainingExpandable";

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

/** 理解度クイズの状態（親が持つ。章9と実践チェック欄の両方が同じ状態を表示する） */
export interface QuizState {
  answers: Record<string, number>;
  submitted: boolean;
  correctCount: number;
  onSelect: (questionId: string, choiceIndex: number) => void;
  onSubmit: () => void;
  onReset: () => void;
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
            おすすめする人（◎ 提案対象）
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
            <span>{item}</span>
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
            おすすめしない人（△ 提案を控える条件）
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
            <span>{item}</span>
          </div>
        )}
      />
      )}
    </div>
  </div>
  );
}

export function FaqList({ material }: { material: ProductTrainingMaterial }) {
  const fiberFaqs = getFiberFaqs(material.productId);
  const faqs: { question: string; counterTalk: string; checkPoint?: string }[] = fiberFaqs
    ?? material.faqCounters.map((faq) => ({
        question: faq.question,
        counterTalk: faq.counterTalk,
        checkPoint: faq.checkPoint,
      }));
  if (faqs.length === 0) {
    return <p className="text-sm text-sub">準備中</p>;
  }
  return (
  <div className="space-y-3">
    {faqs.map((faq, idx) => (
      <div
        key={idx}
        className="space-y-2 rounded-card border border-line bg-surface-2/60 p-4"
      >
        <div className="flex items-start gap-2">
          <span className="rounded-badge bg-error px-2 py-0.5 text-xs font-semibold text-white">
            Q{idx + 1}
          </span>
          <p className="text-sm font-semibold text-ink">{faq.question}</p>
        </div>
        <div className="rounded-control border border-main-soft bg-surface p-3">
          <div className="mb-1 text-xs font-medium text-main-text">
            アウト返しトーク例
          </div>
          <p className="text-xs leading-relaxed text-sub">
            {faq.counterTalk}
          </p>
        </div>
        {faq.checkPoint ? (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-success-text">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>確認ポイント：{faq.checkPoint}</span>
        </div>
        ) : null}
      </div>
    ))}
  </div>
  );
}

export function QuizPanel({
  material,
  quiz,
  questions,
}: {
  material: ProductTrainingMaterial;
  quiz: QuizState;
  questions?: ProductTrainingMaterial["quizzes"];
}) {
  const quizzes = questions && questions.length > 0 ? questions : material.quizzes;
  const quizAnswers = quiz.answers;
  const quizSubmitted = quiz.submitted;
  const quizCorrectCount = quiz.correctCount;
  const handleResetQuiz = quiz.onReset;
  const handleSelectChoice = quiz.onSelect;
  const handleSubmitQuiz = quiz.onSubmit;
  return (
  <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-sub">
        全{quizzes.length}問すべて正解すると、この項目に「済」が付きます（1問でも間違えたら「やり直す」で再挑戦）。記録はこの端末に保存されます。
      </p>
      {quizSubmitted && (
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              quizCorrectCount === quizzes.length
                ? "bg-success-soft text-success-text"
                : "bg-warning-soft text-warning-text"
            }`}
          >
            結果：{quizCorrectCount} / {quizzes.length} 問正解
          </span>
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-1 rounded-badge border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-sub hover:bg-surface-2"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            やり直す
          </button>
        </div>
      )}
    </div>

    <div className="space-y-3">
      {quizzes.map((q, qIdx) => {
        const selected = quizAnswers[q.id];
        const isCorrect = selected === q.answerIndex;
        return (
          <div
            key={q.id}
            className="rounded-card border border-line bg-surface-2/50 p-4"
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded bg-main px-2 py-0.5 text-xs font-semibold text-white">
                問{qIdx + 1}
              </span>
              <span className="rounded bg-line px-2 py-0.5 text-xs font-semibold text-sub">
                {q.aspect}
              </span>
            </div>
            <p className="mb-3 text-sm font-semibold text-ink">{q.question}</p>
            <div className="space-y-1.5">
              {q.choices.map((choice, cIdx) => {
                const chosen = selected === cIdx;
                let style =
                  "border-line bg-surface text-ink hover:border-main/40";
                if (quizSubmitted) {
                  if (cIdx === q.answerIndex) {
                    style =
                      "border-success bg-success-soft text-success-text font-semibold";
                  } else if (chosen && cIdx !== q.answerIndex) {
                    style = "border-error bg-error-soft text-error-text";
                  }
                } else if (chosen) {
                  style =
                    "border-main bg-main-soft text-main-text font-semibold";
                }
                return (
                  <button
                    key={cIdx}
                    type="button"
                    onClick={() => handleSelectChoice(q.id, cIdx)}
                    className={`flex w-full items-center gap-2 rounded-control border px-3 py-2 text-left text-xs transition ${style}`}
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
                      {cIdx + 1}
                    </span>
                    <span>{choice}</span>
                  </button>
                );
              })}
            </div>
            {quizSubmitted && (
              <div
                className={`mt-3 rounded-control p-3 text-xs ${
                  isCorrect
                    ? "border border-success/40 bg-success-soft text-success-text"
                    : "border border-warning/40 bg-warning-soft text-warning-text"
                }`}
              >
                <span className="font-semibold">
                  {isCorrect ? "◎ 正解！" : "△ 不正解："}
                </span>{" "}
                {q.explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>

    {!quizSubmitted && (
      <button
        type="button"
        onClick={handleSubmitQuiz}
        disabled={Object.keys(quizAnswers).length < quizzes.length}
        className="w-full rounded-control bg-main py-3 text-sm font-semibold text-white shadow-card transition hover:bg-main disabled:cursor-not-allowed disabled:bg-line"
      >
        回答を採点する（{Object.keys(quizAnswers).length}/
        {quizzes.length}問回答済み）
      </button>
    )}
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

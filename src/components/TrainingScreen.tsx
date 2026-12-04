import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  HelpCircle,
  Layers,
  Lightbulb,
  MessageSquareQuote,
  Presentation,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import {
  PRODUCT_GENRES,
  type ProductGenre,
} from "../data/productMaster";
import {
  TRAINING_GENRE_OVERVIEWS,
  TRAINING_MATERIALS,
  TRAINING_MATERIALS_BY_ID,
  type ProductTrainingMaterial,
  type ReferencePlatform,
} from "../data/trainingMaterials";
import {
  BeforeAfterVisual,
  DifferentiationChart,
  FlowDiagram,
  GenreVisualIllustration,
  MetricsBarChart,
  ReadinessGauge,
} from "./TrainingCharts";
import { TrainingVisualSlide, useTrainingVisualSlides } from "./TrainingVisualSlide";

const OVERVIEW_SLIDES = [
  { index: 0, label: "1. 全体像・課題", icon: Presentation },
  { index: 1, label: "2. 差別化・強み・グラフ", icon: TrendingUp },
  { index: 2, label: "3. 必要物・導入フロー", icon: ClipboardList },
  { index: 3, label: "4. 事例・注意点", icon: Lightbulb },
  { index: 4, label: "5. まとめ・実践・参照", icon: ExternalLink },
] as const;

type PracticeSection = "fit" | "faq" | "quiz" | "refs";

const PRACTICE_TABS: {
  id: PracticeSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "fit", label: "おすすめする人 / しない人", icon: ThumbsUp },
  { id: "faq", label: "よく出る質問とアウト返し", icon: MessageSquareQuote },
  { id: "quiz", label: "理解度クイズ", icon: HelpCircle },
  { id: "refs", label: "参照情報・出典リンク", icon: ExternalLink },
];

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

// 旧版は端末に1つだけ保存していた（共用端末で他の人の記録が混ざる）。
// 今はユーザーごとのキーに保存し、旧記録は最初にログインした人に引き継ぐ。
const LEGACY_PASSED_STORAGE_KEY = "gurupo_training_passed_ids_v1";
const passedStorageKey = (uid: string) => `${LEGACY_PASSED_STORAGE_KEY}:${uid}`;

function loadPassedIds(uid: string): string[] {
  try {
    const own = localStorage.getItem(passedStorageKey(uid));
    if (own) return JSON.parse(own) as string[];
    const legacy = localStorage.getItem(LEGACY_PASSED_STORAGE_KEY);
    if (legacy) {
      const ids = JSON.parse(legacy) as string[];
      localStorage.setItem(passedStorageKey(uid), JSON.stringify(ids));
      localStorage.removeItem(LEGACY_PASSED_STORAGE_KEY);
      return ids;
    }
  } catch {
    // ignore storage/parse errors
  }
  return [];
}
// 件数表記は実データから数える（表記と一覧の件数がずれないように）
const GENRE_OVERVIEW_COUNT = TRAINING_MATERIALS.filter((m) => m.isGenreOverview).length;
const PRODUCT_ITEM_COUNT = TRAINING_MATERIALS.length - GENRE_OVERVIEW_COUNT;

export function TrainingScreen({ uid }: { uid: string }) {
  const [selectedGenre, setSelectedGenre] = useState<ProductGenre | "すべて">("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    TRAINING_GENRE_OVERVIEWS[0]?.productId ?? "overview-delivery"
  );
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [practiceTab, setPracticeTab] = useState<PracticeSection>("fit");
  const [slide5PracticeTab, setSlide5PracticeTab] = useState<PracticeSection>("fit");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [passedIds, setPassedIds] = useState<string[]>(() => loadPassedIds(uid));

  useEffect(() => {
    try {
      localStorage.setItem(passedStorageKey(uid), JSON.stringify(passedIds));
    } catch {
      // ignore storage errors
    }
  }, [passedIds, uid]);

  const passedCount = useMemo(
    () => passedIds.filter((id) => Boolean(TRAINING_MATERIALS_BY_ID[id])).length,
    [passedIds]
  );

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRAINING_MATERIALS.filter((mat) => {
      if (selectedGenre !== "すべて" && mat.genre !== selectedGenre) return false;
      if (!q) return true;
      return (
        mat.productName.toLowerCase().includes(q) ||
        mat.genre.toLowerCase().includes(q) ||
        mat.tagline.toLowerCase().includes(q) ||
        mat.overview.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      if (a.genre === b.genre) {
        if (a.isGenreOverview && !b.isGenreOverview) return -1;
        if (!a.isGenreOverview && b.isGenreOverview) return 1;
      }
      return 0;
    });
  }, [selectedGenre, searchQuery]);

  const material: ProductTrainingMaterial | undefined = useMemo(
    () =>
      TRAINING_MATERIALS_BY_ID[selectedMaterialId] ??
      filteredMaterials[0] ??
      TRAINING_MATERIALS[0],
    [selectedMaterialId, filteredMaterials]
  );

  const visualSlides = useTrainingVisualSlides(material?.productId ?? "");

  const handleSelectMaterial = (id: string) => {
    setSelectedMaterialId(id);
    setSlideIndex(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleSelectChoice = (questionId: string, choiceIndex: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: choiceIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!material) return;
    setQuizSubmitted(true);
    const correctCount = material.quizzes.filter(
      (q) => quizAnswers[q.id] === q.answerIndex
    ).length;
    if (correctCount === material.quizzes.length) {
      setPassedIds((prev) =>
        prev.includes(material.productId) ? prev : [...prev, material.productId]
      );
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const quizCorrectCount = useMemo(() => {
    if (!material) return 0;
    return material.quizzes.filter((q) => quizAnswers[q.id] === q.answerIndex).length;
  }, [material, quizAnswers]);

  const renderPracticeContent = (tab: PracticeSection) => {
    if (!material) return null;

    if (tab === "fit") {
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            <ul className="space-y-2">
              {material.recommendedFor.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-control border border-success-soft bg-surface p-3 text-xs font-semibold text-ink"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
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
            <ul className="space-y-2">
              {material.notRecommendedFor.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-control border border-error-soft bg-surface p-3 text-xs font-semibold text-ink"
                >
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    if (tab === "faq") {
      return (
        <div className="space-y-3">
          {material.faqCounters.map((faq, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-card border border-line bg-surface-2/60 p-4"
            >
              <div className="flex items-start gap-2">
                <span className="rounded-badge bg-error px-2 py-0.5 text-[11px] font-semibold text-white">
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
              <div className="flex items-center gap-1.5 text-xs font-semibold text-success-text">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>確認ポイント：{faq.checkPoint}</span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (tab === "quiz") {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-sub">
              全{material.quizzes.length}問すべて正解すると、この項目に「済」が付きます（1問でも間違えたら「やり直す」で再挑戦）。記録はこの端末に保存されます。
            </p>
            {quizSubmitted && (
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    quizCorrectCount === material.quizzes.length
                      ? "bg-success-soft text-success-text"
                      : "bg-warning-soft text-warning-text"
                  }`}
                >
                  結果：{quizCorrectCount} / {material.quizzes.length} 問正解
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
            {material.quizzes.map((q, qIdx) => {
              const selected = quizAnswers[q.id];
              const isCorrect = selected === q.answerIndex;
              return (
                <div
                  key={q.id}
                  className="rounded-card border border-line bg-surface-2/50 p-4"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded bg-main px-2 py-0.5 text-[11px] font-semibold text-white">
                      問{qIdx + 1}
                    </span>
                    <span className="rounded bg-line px-2 py-0.5 text-[11px] font-semibold text-sub">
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
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-semibold">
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
              disabled={Object.keys(quizAnswers).length < material.quizzes.length}
              className="w-full rounded-control bg-main py-3 text-sm font-semibold text-white shadow-card transition hover:bg-main disabled:cursor-not-allowed disabled:bg-line"
            >
              回答を採点する（{Object.keys(quizAnswers).length}/
              {material.quizzes.length}問回答済み）
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-sub">
          <span>タップすると公式・Web・SNS情報へ移動します</span>
          <span className="font-semibold">確認日：{material.checkedDate}</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {material.references.map((ref, idx) => (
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
                    className={`rounded-badge border px-2 py-0.5 text-[11px] font-semibold ${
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
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-20">
      {/* ヘッダー＆進捗 */}
      <div className="rounded-card border border-line bg-surface p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-main text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink">
                商材別 営業研修（全{TRAINING_MATERIALS.length}項目＝ジャンルまとめ{GENRE_OVERVIEW_COUNT}＋商材{PRODUCT_ITEM_COUNT}）
              </h2>
              <p className="text-xs text-sub">
                図解・グラフ・競合比較つきの5枚<span className="gurupo-nowrap">スライド</span>と、下段の「実践チェック項目（別項目）」で学習
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-control border border-success/40 bg-success-soft px-3 py-1.5 text-xs font-semibold text-success-text">
            <Award className="h-4 w-4 text-success" />
            <span>
              クイズ全問正解：{passedCount} / {TRAINING_MATERIALS.length} 項目
            </span>
          </div>
        </div>

        {/* 検索＆ジャンル絞り込み */}
        <div className="mt-3 space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-sub" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="商材名・全般・キーワードで検索（例：ぐるポ、ドコモSMTB、デリバリー全般）"
              className="w-full rounded-control border border-line bg-surface-2 py-2 pr-3 pl-9 text-sm text-ink focus:border-main focus:bg-surface focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
            <button
              type="button"
              onClick={() => setSelectedGenre("すべて")}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selectedGenre === "すべて"
                  ? "bg-main text-white"
                  : "bg-surface-2 text-sub hover:bg-line"
              }`}
            >
              すべて ({TRAINING_MATERIALS.length})
            </button>
            {PRODUCT_GENRES.map((genre) => {
              const count = TRAINING_MATERIALS.filter((p) => p.genre === genre).length;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    selectedGenre === genre
                      ? "bg-main text-white"
                      : "bg-surface-2 text-sub hover:bg-line"
                  }`}
                >
                  {genre} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* メイン2カラム */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 左側：商材＆全般リスト */}
        <div className="lg:col-span-4">
          <div className="rounded-card border border-line bg-surface p-3 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-medium text-sub">
                研修項目を選択（{filteredMaterials.length}件）
              </span>
              <Layers className="h-4 w-4 text-sub" />
            </div>
            <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1 lg:max-h-[920px]">
              {filteredMaterials.map((item) => {
                const isActive = material?.productId === item.productId;
                const isPassed = passedIds.includes(item.productId);
                return (
                  <button
                    key={item.productId}
                    type="button"
                    onClick={() => handleSelectMaterial(item.productId)}
                    className={`flex w-full items-center justify-between gap-2 rounded-control border p-2.5 text-left transition ${
                      isActive
                        ? "border-main bg-main-soft/70 shadow-xs"
                        : item.isGenreOverview
                        ? "border-warning/40 bg-warning-soft/60 hover:border-warning"
                        : "border-line bg-surface-2/60 hover:border-line hover:bg-surface"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        {item.isGenreOverview && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-warning px-1.5 py-0.5 text-[11px] font-semibold text-white">
                            <Sparkles className="h-2.5 w-2.5" />
                            ジャンルまとめ
                          </span>
                        )}
                        <span className="rounded border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-sub">
                          {item.genre}
                        </span>
                        {isPassed && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-success-soft px-1.5 py-0.5 text-[11px] font-semibold text-success-text">
                            <CheckCircle2 className="h-3 w-3" />
                            済
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 truncate text-sm font-semibold ${
                          isActive ? "text-main-text" : "text-ink"
                        }`}
                      >
                        {item.productName}
                      </p>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-main" : "text-surface-2"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右側：上段【研修スライド（概要・図解5枚）】＋ 下段【別項目（対象/FAQ/クイズ/出典）】 */}
        <div className="space-y-4 lg:col-span-8">
          {material && (
            <>
              {/* ===== パートA：概要・図解スライド（5枚） ===== */}
              <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
                <div className="border-b border-line bg-accent p-4 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {material.isGenreOverview && (
                          <span className="rounded-full bg-warning px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            ジャンル全般まとめ
                          </span>
                        )}
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-main-soft">
                          {material.genre}
                        </span>
                        <span className="gurupo-nowrap text-xs text-main-soft">
                          スライド {slideIndex + 1} / {OVERVIEW_SLIDES.length}
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg font-bold tracking-tight">
                        {material.productName}
                      </h3>
                      <p className="mt-0.5 text-xs text-main-soft/90">{material.tagline}</p>
                    </div>
                  </div>

                  {/* スライドタブ（5枚） */}
                  <div className="mt-3 flex gap-1.5 overflow-x-auto gurupo-hscroll pb-0.5">
                    {OVERVIEW_SLIDES.map((tab) => {
                      const Icon = tab.icon;
                      const active = slideIndex === tab.index;
                      return (
                        <button
                          key={tab.index}
                          type="button"
                          onClick={() => setSlideIndex(tab.index)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-badge px-2.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "bg-surface text-main-text shadow-xs"
                              : "bg-white/10 text-main-soft hover:bg-white/20"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* スライド本文 */}
                <div className="min-h-[400px] p-4 sm:p-5">
                  {/* 公式ビジュアル素材（public/training-visuals）がある項目だけ、画像＋本文＋出典を先頭に表示 */}
                  <TrainingVisualSlide slides={visualSlides} slideNo={slideIndex + 1} />
                  {slideIndex === 0 && (
                    <div className="space-y-4">
                      <GenreVisualIllustration genre={material.genre} />

                      <div className="rounded-card border border-main-soft bg-main-soft/50 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-main-text">
                          サービス概要・全体像
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink">
                          {material.overview}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-card border border-success/40 bg-success-soft/50 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-success-text">
                            <CheckCircle2 className="h-4 w-4 text-success" />
                            <span>導入で解決できる課題</span>
                          </div>
                          <ul className="space-y-1.5 text-xs font-medium text-sub">
                            {material.solvedIssues.map((issue, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                                <span>{issue}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-card border border-line bg-surface-2 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                            <Users className="h-4 w-4 text-sub" />
                            <span>利用者数・市場規模・実績感</span>
                          </div>
                          <p className="text-xs leading-relaxed text-sub">
                            {material.scaleAndStats}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {slideIndex === 1 && (
                    <div className="space-y-4">
                      <DifferentiationChart
                        productName={material.productName}
                        items={material.differentiation}
                      />

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-card border border-main/40 bg-main-soft/40 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-main-text">
                            <Sparkles className="h-4 w-4 text-main" />
                            <span>商材の強み</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-sub">
                            {material.strengths.map((s, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-main" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-card border border-line bg-surface-2 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                            <Briefcase className="h-4 w-4 text-sub" />
                            <span>利便性・運用メリット</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-sub">
                            {material.convenience.map((c, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sub" />
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="rounded-card border border-warning/40 bg-warning-soft/60 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-warning-text">
                          <Tag className="h-4 w-4 text-warning" />
                          <span>料金体系・キャンペーン・特典詳細</span>
                        </div>
                        <ul className="space-y-1.5 text-xs font-semibold text-ink">
                          {material.pricingAndCampaigns.map((p, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <MetricsBarChart metrics={material.metrics} />
                    </div>
                  )}

                  {slideIndex === 2 && (
                    <div className="space-y-4">
                      <ReadinessGauge
                        metrics={material.metrics}
                        reqCount={material.requirements.length}
                        stepCount={material.flowSteps.length}
                      />

                      <div className="rounded-card border border-line bg-surface-2/70 p-4">
                        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
                          <ClipboardList className="h-4 w-4 text-main" />
                          <span>導入に必要なもの・事前確認事項</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {material.requirements.map((req, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 rounded-control border border-line bg-surface p-3 text-xs font-semibold text-ink"
                            >
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-badge bg-main-soft text-[11px] font-semibold text-main-text">
                                {idx + 1}
                              </span>
                              <span>{req}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <FlowDiagram steps={material.flowSteps} />
                    </div>
                  )}

                  {slideIndex === 3 && (
                    <div className="space-y-4">
                      <BeforeAfterVisual
                        solvedIssues={material.solvedIssues}
                        caseStudies={material.caseStudies}
                      />

                      <div className="rounded-card border border-success/40 bg-success-soft/50 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-success-text">
                          <Lightbulb className="h-4 w-4 text-success" />
                          <span>導入事例・活用イメージ</span>
                        </div>
                        <ul className="space-y-2 text-xs text-ink">
                          {material.caseStudies.map((cs, idx) => (
                            <li
                              key={idx}
                              className="rounded-control border border-success-soft bg-surface p-3 font-medium"
                            >
                              {cs}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-card border border-error/40 bg-error-soft/60 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-error-text">
                          <AlertTriangle className="h-4 w-4 text-error" />
                          <span>提案・運用時の注意点（リスク回避）</span>
                        </div>
                        <ul className="space-y-1.5 text-xs font-semibold text-error-text">
                          {material.cautions.map((ca, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-error" />
                              <span>{ca}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {slideIndex === 4 && (
                    <div className="space-y-4">
                      <div className="rounded-card border border-main/40 bg-main-soft/50 p-4">
                        <h4 className="text-xs font-semibold text-main-text">
                          商談前の要点まとめ（これだけは押さえる3点）
                        </h4>
                        <ul className="mt-2 space-y-2">
                          {material.keyPoints.map((kp, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 rounded-control border border-main-soft bg-surface p-3 text-xs font-semibold text-ink"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-main" />
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* スライド5内 実践チェック項目 */}
                      <div className="rounded-card border border-main/40 bg-surface p-4">
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-semibold text-ink">
                              実践チェック項目（まとめスライド内クイック確認）
                            </h4>
                            <p className="text-xs text-sub">
                              対象条件・FAQ・クイズ・参照リンクをこのスライド内でもそのまま確認できます
                            </p>
                          </div>
                        </div>
                        <div className="mb-3 flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
                          {PRACTICE_TABS.map((tab) => {
                            const Icon = tab.icon;
                            const active = slide5PracticeTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setSlide5PracticeTab(tab.id)}
                                className={`inline-flex shrink-0 items-center gap-1 rounded-badge px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                  active
                                    ? "bg-main text-white"
                                    : "bg-surface-2 text-sub hover:bg-line"
                                }`}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                <span>{tab.label}</span>
                              </button>
                            );
                          })}
                        </div>
                        {renderPracticeContent(slide5PracticeTab)}
                      </div>

                      {material.needsConfirmation.length > 0 && (
                        <div className="rounded-control border border-warning/40 bg-warning-soft p-3 text-xs text-warning-text">
                          <span className="font-semibold">要確認事項：</span>
                          {material.needsConfirmation.join(" ／ ")}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* スライド送りフッター：幅360未満は余白を詰め、ラベルを「前へ」「次へ」に短くする。360以上も余白は px-2（390以上で px-3）にし、長いラベルではみ出さない */}
                <div className="gurupo-slide-nav flex items-center justify-between border-t border-line bg-surface-2 px-2 py-3 min-[390px]:px-3">
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                    disabled={slideIndex === 0}
                    aria-label="前のスライド"
                    className="inline-flex shrink-0 items-center gap-1 rounded-control border border-line bg-surface px-2 py-2 text-xs font-semibold text-sub hover:bg-surface-2 disabled:opacity-40 min-[390px]:px-3"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="gurupo-nowrap min-[360px]:hidden">前へ</span>
                    <span className="gurupo-nowrap hidden min-[360px]:inline">前のスライド</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {OVERVIEW_SLIDES.map((t) => (
                      <button
                        key={t.index}
                        type="button"
                        aria-label={t.label}
                        onClick={() => setSlideIndex(t.index)}
                        className={`h-2.5 rounded-full transition-all ${
                          slideIndex === t.index
                            ? "w-6 bg-main"
                            : "w-2.5 bg-line hover:bg-line-strong"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSlideIndex((i) => Math.min(OVERVIEW_SLIDES.length - 1, i + 1))
                    }
                    disabled={slideIndex === OVERVIEW_SLIDES.length - 1}
                    aria-label="次のスライド"
                    className="inline-flex shrink-0 items-center gap-1 rounded-control bg-main px-2 py-2 text-xs font-semibold text-white hover:bg-main disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none min-[390px]:px-3"
                  >
                    <span className="gurupo-nowrap min-[360px]:hidden">次へ</span>
                    <span className="gurupo-nowrap hidden min-[360px]:inline">次のスライド</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* ===== パートB：スライドとは別項目（対象条件・FAQ・クイズ・出典） ===== */}
              <div className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div>
                    <h4 className="text-sm font-semibold text-ink">
                      実践チェック項目（スライド外・別項目）
                    </h4>
                    <p className="text-xs text-sub">
                      対象条件の見極め・よく出る質問とアウト返し・理解度クイズ・参照出典を独立して確認
                    </p>
                  </div>
                </div>

                <div className="mb-4 flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
                  {PRACTICE_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = practiceTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPracticeTab(tab.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-control px-3 py-2 text-xs font-semibold transition ${
                          active
                            ? "bg-ink text-white shadow-xs"
                            : "bg-surface-2 text-sub hover:bg-line"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {renderPracticeContent(practiceTab)}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

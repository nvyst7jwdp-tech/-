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

const PLATFORM_STYLE: Record<ReferencePlatform, string> = {
  公式サイト: "bg-indigo-100 text-indigo-800 border-indigo-200",
  YouTube: "bg-rose-100 text-rose-800 border-rose-200",
  Google: "bg-sky-100 text-sky-800 border-sky-200",
  "Yahoo!": "bg-red-100 text-red-800 border-red-200",
  Instagram: "bg-pink-100 text-pink-800 border-pink-200",
  TikTok: "bg-slate-900 text-white border-slate-800",
  "比較・解説": "bg-emerald-100 text-emerald-800 border-emerald-200",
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
          <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <ThumbsUp className="h-4 w-4" />
              </div>
              <div>
                <h5 className="text-sm font-extrabold text-emerald-950">
                  おすすめする人（◎ 提案対象）
                </h5>
                <p className="text-[11px] text-emerald-700">
                  以下の条件に当てはまる場合は積極提案
                </p>
              </div>
            </div>
            <ul className="space-y-2">
              {material.recommendedFor.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-white p-3 text-xs font-semibold text-slate-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/60 p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                <ThumbsDown className="h-4 w-4" />
              </div>
              <div>
                <h5 className="text-sm font-extrabold text-rose-950">
                  おすすめしない人（△ 提案を控える条件）
                </h5>
                <p className="text-[11px] text-rose-700">
                  クレーム・ミスマッチ防止のため要注意
                </p>
              </div>
            </div>
            <ul className="space-y-2">
              {material.notRecommendedFor.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-rose-100 bg-white p-3 text-xs font-semibold text-slate-800"
                >
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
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
              className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="flex items-start gap-2">
                <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                  Q{idx + 1}
                </span>
                <p className="text-sm font-bold text-slate-900">{faq.question}</p>
              </div>
              <div className="rounded-xl border border-indigo-100 bg-white p-3">
                <div className="mb-1 text-[11px] font-extrabold text-indigo-700">
                  アウト返しトーク例
                </div>
                <p className="text-xs leading-relaxed text-slate-700">
                  {faq.counterTalk}
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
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
            <p className="text-xs text-slate-600">
              全{material.quizzes.length}問すべて正解すると、この項目に「済」が付きます（1問でも間違えたら「やり直す」で再挑戦）。記録はこの端末に保存されます。
            </p>
            {quizSubmitted && (
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    quizCorrectCount === material.quizzes.length
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  結果：{quizCorrectCount} / {material.quizzes.length} 問正解
                </span>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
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
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      問{qIdx + 1}
                    </span>
                    <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {q.aspect}
                    </span>
                  </div>
                  <p className="mb-3 text-sm font-bold text-slate-900">{q.question}</p>
                  <div className="space-y-1.5">
                    {q.choices.map((choice, cIdx) => {
                      const chosen = selected === cIdx;
                      let style =
                        "border-slate-200 bg-white text-slate-800 hover:border-indigo-300";
                      if (quizSubmitted) {
                        if (cIdx === q.answerIndex) {
                          style =
                            "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold";
                        } else if (chosen && cIdx !== q.answerIndex) {
                          style = "border-rose-400 bg-rose-50 text-rose-900";
                        }
                      } else if (chosen) {
                        style =
                          "border-indigo-600 bg-indigo-50 text-indigo-950 font-bold";
                      }
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() => handleSelectChoice(q.id, cIdx)}
                          className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${style}`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                            {cIdx + 1}
                          </span>
                          <span>{choice}</span>
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div
                      className={`mt-3 rounded-xl p-3 text-xs ${
                        isCorrect
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                          : "border border-amber-200 bg-amber-50 text-amber-900"
                      }`}
                    >
                      <span className="font-extrabold">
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
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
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
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>タップすると公式・Web・SNS情報へ移動します</span>
          <span className="font-bold">確認日：{material.checkedDate}</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {material.references.map((ref, idx) => (
            <a
              key={idx}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-indigo-400 hover:bg-white hover:shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-extrabold ${
                      PLATFORM_STYLE[ref.platform]
                    }`}
                  >
                    {ref.platform}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600" />
                </div>
                <p className="mt-2 text-xs font-bold text-slate-900 group-hover:text-indigo-700">
                  {ref.title}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">
                  {ref.summary}
                </p>
              </div>
              <div className="mt-2 truncate text-[10px] text-indigo-600 underline">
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
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                商材別 営業研修（全{TRAINING_MATERIALS.length}項目＝ジャンルまとめ{GENRE_OVERVIEW_COUNT}＋商材{PRODUCT_ITEM_COUNT}）
              </h2>
              <p className="text-xs text-slate-500">
                図解・グラフ・競合比較つきの5枚スライドと、下段の「実践チェック項目（別項目）」で学習
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
            <Award className="h-4 w-4 text-emerald-600" />
            <span>
              クイズ全問正解：{passedCount} / {TRAINING_MATERIALS.length} 項目
            </span>
          </div>
        </div>

        {/* 検索＆ジャンル絞り込み */}
        <div className="mt-3 space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="商材名・全般・キーワードで検索（例：ぐるポ、ドコモSMTB、デリバリー全般）"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
            <button
              type="button"
              onClick={() => setSelectedGenre("すべて")}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                selectedGenre === "すべて"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    selectedGenre === genre
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-500">
                研修項目を選択（{filteredMaterials.length}件）
              </span>
              <Layers className="h-4 w-4 text-slate-400" />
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
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                      isActive
                        ? "border-indigo-500 bg-indigo-50/70 shadow-xs"
                        : item.isGenreOverview
                        ? "border-amber-200 bg-amber-50/60 hover:border-amber-400"
                        : "border-slate-100 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        {item.isGenreOverview && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            <Sparkles className="h-2.5 w-2.5" />
                            ジャンルまとめ
                          </span>
                        )}
                        <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                          {item.genre}
                        </span>
                        {isPassed && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            済
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 truncate text-sm font-bold ${
                          isActive ? "text-indigo-950" : "text-slate-800"
                        }`}
                      >
                        {item.productName}
                      </p>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-indigo-600" : "text-slate-300"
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
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 bg-gradient-to-r from-slate-900 to-indigo-950 p-4 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {material.isGenreOverview && (
                          <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                            ジャンル全般まとめ
                          </span>
                        )}
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-100">
                          {material.genre}
                        </span>
                        <span className="text-[11px] text-indigo-200">
                          スライド {slideIndex + 1} / {OVERVIEW_SLIDES.length}
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold tracking-tight">
                        {material.productName}
                      </h3>
                      <p className="mt-0.5 text-xs text-indigo-100/90">{material.tagline}</p>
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
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? "bg-white text-indigo-950 shadow-xs"
                              : "bg-white/10 text-indigo-100 hover:bg-white/20"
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

                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                          サービス概要・全体像
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                          {material.overview}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span>導入で解決できる課題</span>
                          </div>
                          <ul className="space-y-1.5 text-xs font-medium text-slate-700">
                            {material.solvedIssues.map((issue, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                                <span>{issue}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-sky-900">
                            <Users className="h-4 w-4 text-sky-600" />
                            <span>利用者数・市場規模・実績感</span>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700">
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
                        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-indigo-900">
                            <Sparkles className="h-4 w-4 text-indigo-600" />
                            <span>商材の強み</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-700">
                            {material.strengths.map((s, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4">
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-teal-900">
                            <Briefcase className="h-4 w-4 text-teal-600" />
                            <span>利便性・運用メリット</span>
                          </div>
                          <ul className="space-y-1.5 text-xs text-slate-700">
                            {material.convenience.map((c, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                          <Tag className="h-4 w-4 text-amber-600" />
                          <span>料金体系・キャンペーン・特典詳細</span>
                        </div>
                        <ul className="space-y-1.5 text-xs font-semibold text-slate-800">
                          {material.pricingAndCampaigns.map((p, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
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

                      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                          <ClipboardList className="h-4 w-4 text-indigo-600" />
                          <span>導入に必要なもの・事前確認事項</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {material.requirements.map((req, idx) => (
                            <div
                              key={idx}
                              className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs font-semibold text-slate-800"
                            >
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-indigo-100 text-[10px] font-extrabold text-indigo-700">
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

                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                          <Lightbulb className="h-4 w-4 text-emerald-600" />
                          <span>導入事例・活用イメージ</span>
                        </div>
                        <ul className="space-y-2 text-xs text-slate-800">
                          {material.caseStudies.map((cs, idx) => (
                            <li
                              key={idx}
                              className="rounded-xl border border-emerald-100 bg-white p-3 font-medium"
                            >
                              {cs}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-rose-900">
                          <AlertTriangle className="h-4 w-4 text-rose-600" />
                          <span>提案・運用時の注意点（リスク回避）</span>
                        </div>
                        <ul className="space-y-1.5 text-xs font-semibold text-rose-950">
                          {material.cautions.map((ca, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                              <span>{ca}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {slideIndex === 4 && (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4">
                        <h4 className="text-xs font-extrabold text-indigo-900">
                          商談前の要点まとめ（これだけは押さえる3点）
                        </h4>
                        <ul className="mt-2 space-y-2">
                          {material.keyPoints.map((kp, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-white p-3 text-xs font-bold text-slate-800"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* スライド5内 実践チェック項目 */}
                      <div className="rounded-2xl border-2 border-indigo-200 bg-white p-4">
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-900">
                              実践チェック項目（まとめスライド内クイック確認）
                            </h4>
                            <p className="text-[11px] text-slate-500">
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
                                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                                  active
                                    ? "bg-indigo-600 text-white"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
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
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                          <span className="font-extrabold">要確認事項：</span>
                          {material.needsConfirmation.join(" ／ ")}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* スライド送りフッター */}
                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                    disabled={slideIndex === 0}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    前のスライド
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
                            ? "w-6 bg-indigo-600"
                            : "w-2.5 bg-slate-300 hover:bg-slate-400"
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
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
                  >
                    次のスライド
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* ===== パートB：スライドとは別項目（対象条件・FAQ・クイズ・出典） ===== */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      実践チェック項目（スライド外・別項目）
                    </h4>
                    <p className="text-xs text-slate-500">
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
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                          active
                            ? "bg-slate-900 text-white shadow-xs"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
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

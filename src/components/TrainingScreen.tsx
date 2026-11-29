import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Layers,
  MessageSquareQuote,
  Presentation,
  RotateCcw,
  Search,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from "lucide-react";
import {
  PRODUCT_GENRES,
  PRODUCT_MASTER,
  type ProductGenre,
} from "../data/productMaster";
import {
  TRAINING_MATERIALS_BY_ID,
  type ProductTrainingMaterial,
  type ReferencePlatform,
} from "../data/trainingMaterials";
import {
  FlowDiagram,
  GenreVisualIllustration,
  MetricsBarChart,
} from "./TrainingCharts";

const SLIDE_TABS = [
  { index: 0, label: "1. 概要・図解", shortLabel: "概要", icon: Presentation },
  { index: 1, label: "2. 向く人/向かない人", shortLabel: "対象条件", icon: ThumbsUp },
  { index: 2, label: "3. FAQ・アウト返し", shortLabel: "FAQ", icon: MessageSquareQuote },
  { index: 3, label: "4. 理解度クイズ", shortLabel: "クイズ", icon: HelpCircle },
  { index: 4, label: "5. 参照情報・出典", shortLabel: "出典", icon: ExternalLink },
] as const;

const PLATFORM_STYLE: Record<ReferencePlatform, string> = {
  公式サイト: "bg-indigo-100 text-indigo-800 border-indigo-200",
  YouTube: "bg-rose-100 text-rose-800 border-rose-200",
  Google: "bg-sky-100 text-sky-800 border-sky-200",
  "Yahoo!": "bg-red-100 text-red-800 border-red-200",
  Instagram: "bg-pink-100 text-pink-800 border-pink-200",
  TikTok: "bg-slate-900 text-white border-slate-800",
  "比較・解説": "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const PASSED_STORAGE_KEY = "gurupo_training_passed_ids_v1";

export function TrainingScreen() {
  const [selectedGenre, setSelectedGenre] = useState<ProductGenre | "すべて">("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string>(
    PRODUCT_MASTER[0]?.id ?? "prod-1-1"
  );
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [passedIds, setPassedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PASSED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(PASSED_STORAGE_KEY, JSON.stringify(passedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [passedIds]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCT_MASTER.filter((item) => {
      if (selectedGenre !== "すべて" && item.genre !== selectedGenre) return false;
      if (!q) return true;
      const mat = TRAINING_MATERIALS_BY_ID[item.id];
      return (
        item.name.toLowerCase().includes(q) ||
        item.genre.toLowerCase().includes(q) ||
        (mat?.tagline.toLowerCase().includes(q) ?? false)
      );
    });
  }, [selectedGenre, searchQuery]);

  const selectedProduct = useMemo(
    () =>
      PRODUCT_MASTER.find((p) => p.id === selectedProductId) ??
      filteredProducts[0] ??
      PRODUCT_MASTER[0],
    [selectedProductId, filteredProducts]
  );

  const material: ProductTrainingMaterial | undefined = selectedProduct
    ? TRAINING_MATERIALS_BY_ID[selectedProduct.id]
    : undefined;

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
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

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-20">
      {/* ヘッダー＆進捗サマリー */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                商材別 営業研修スライド（全{PRODUCT_MASTER.length}商材）
              </h2>
              <p className="text-xs text-slate-500">
                概要・向く人/向かない人・FAQ・クイズ・公式/SNS出典をスライド形式で学習
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 border border-emerald-200">
            <Award className="h-4 w-4 text-emerald-600" />
            <span>
              クイズ満点クリア：{passedIds.length} / {PRODUCT_MASTER.length} 商材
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
              placeholder="商材名・ジャンル・キーワードで検索（例：出前館、USEN、ドコモ光、エアコン）"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedGenre("すべて")}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                selectedGenre === "すべて"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              すべて ({PRODUCT_MASTER.length})
            </button>
            {PRODUCT_GENRES.map((genre) => {
              const count = PRODUCT_MASTER.filter((p) => p.genre === genre).length;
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

      {/* メイン2カラム（PC/iPad横は左リスト＋右スライド、スマホは上セレクト＋下スライド） */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 商材リスト */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-bold text-slate-500">
                商材を選択（{filteredProducts.length}件）
              </span>
              <Layers className="h-4 w-4 text-slate-400" />
            </div>
            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1 lg:max-h-[680px]">
              {filteredProducts.map((item) => {
                const isActive = selectedProduct?.id === item.id;
                const isPassed = passedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectProduct(item.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                      isActive
                        ? "border-indigo-500 bg-indigo-50/70 shadow-xs"
                        : "border-slate-100 bg-slate-50/60 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500 border border-slate-200">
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
                        {item.name}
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
              {filteredProducts.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-400">
                  該当する商材が見つかりませんでした
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 右側：スライドビューア */}
        <div className="lg:col-span-8">
          {material ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* スライドタイトルバー */}
              <div className="border-b border-slate-200 bg-gradient-to-r from-slate-900 to-indigo-950 p-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-100">
                        {material.genre}
                      </span>
                      <span className="text-[11px] text-indigo-200">
                        スライド {slideIndex + 1} / {SLIDE_TABS.length}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-extrabold tracking-tight">
                      {material.productName}
                    </h3>
                    <p className="mt-0.5 text-xs text-indigo-100/90">{material.tagline}</p>
                  </div>
                </div>

                {/* スライドタブ切り替え */}
                <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
                  {SLIDE_TABS.map((tab) => {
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
              <div className="min-h-[420px] p-4 sm:p-5">
                {slideIndex === 0 && (
                  <div className="space-y-4">
                    <GenreVisualIllustration genre={material.genre} />

                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                        商材概要
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                        {material.overview}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {material.keyPoints.map((pt, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-700">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <MetricsBarChart metrics={material.metrics} />
                    <FlowDiagram steps={material.flowSteps} />
                  </div>
                )}

                {slideIndex === 1 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* おすすめする人 */}
                      <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
                        <div className="mb-3 flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                            <ThumbsUp className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="text-sm font-extrabold text-emerald-950">
                              おすすめする人（◎ 提案対象）
                            </h4>
                            <p className="text-[11px] text-emerald-700">
                              以下の条件に当てはまる場合は積極提案
                            </p>
                          </div>
                        </div>
                        <ul className="space-y-2.5">
                          {material.recommendedFor.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 rounded-xl bg-white p-3 text-xs font-semibold leading-relaxed text-slate-800 shadow-2xs border border-emerald-100"
                            >
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* おすすめしない人 */}
                      <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/60 p-4">
                        <div className="mb-3 flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                            <ThumbsDown className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="text-sm font-extrabold text-rose-950">
                              おすすめしない人（△ 要注意・対象外）
                            </h4>
                            <p className="text-[11px] text-rose-700">
                              クレーム・失注を防ぐため提案を控える条件
                            </p>
                          </div>
                        </div>
                        <ul className="space-y-2.5">
                          {material.notRecommendedFor.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 rounded-xl bg-white p-3 text-xs font-semibold leading-relaxed text-slate-800 shadow-2xs border border-rose-100"
                            >
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {slideIndex === 2 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-extrabold text-slate-900">
                        よく出る質問とアウト返し（切り返しトーク例）
                      </h4>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        全{material.faqCounters.length}パターン
                      </span>
                    </div>
                    {material.faqCounters.map((faq, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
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
                )}

                {slideIndex === 3 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          理解度チェッククイズ（全{material.quizzes.length}問）
                        </h4>
                        <p className="text-xs text-slate-500">
                          提案対象・注意点・公式条件を正しく説明できるか確認しましょう
                        </p>
                      </div>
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
                                    style =
                                      "border-rose-400 bg-rose-50 text-rose-900";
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
                                    ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                                    : "bg-amber-50 text-amber-900 border border-amber-200"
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
                        回答を採点する（{Object.keys(quizAnswers).length}/{material.quizzes.length}問回答済み）
                      </button>
                    )}
                  </div>
                )}

                {slideIndex === 4 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          参照情報・公式 / Web / SNS 出典リンク
                        </h4>
                        <p className="text-xs text-slate-500">
                          タップすると公式サイトやGoogle・Yahoo!・YouTube・Instagram・TikTokを別タブで確認できます
                        </p>
                      </div>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                        確認日：{material.checkedDate}
                      </span>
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

                    {material.needsConfirmation.length > 0 && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <span>提案前・自社条件の要確認事項</span>
                        </div>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-900">
                          {material.needsConfirmation.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* フッターナビゲーション */}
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
                  {SLIDE_TABS.map((t) => (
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
                    setSlideIndex((i) => Math.min(SLIDE_TABS.length - 1, i + 1))
                  }
                  disabled={slideIndex === SLIDE_TABS.length - 1}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-40"
                >
                  次のスライド
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              左のリストから商材を選択してください。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

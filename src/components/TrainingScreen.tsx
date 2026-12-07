import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import {
  PRODUCT_GENRES,
  type ProductGenre,
} from "../data/productMaster";
import {
  TRAINING_MATERIALS,
  TRAINING_MATERIALS_BY_ID,
  type ProductTrainingMaterial,
} from "../data/trainingMaterials";
import { quizzesFor } from "../data/trainingLessons";
import {
  allCorrect,
  cleanProgress,
  isQuizPassed,
  loadQuizProgress,
  saveQuizProgress,
  usesQuizSets,
  type QuizProgress,
} from "../lib/quizProgress";
import type { QuizState } from "./TrainingPractice";
import { TrainingLessonView } from "./TrainingLessonView";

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
  // null のときは一覧（項目の選択）。選ぶとレッスン画面になり、「＜ 研修一覧」で戻る
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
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

  // 問題が 11 問以上の商材のクイズ進捗（端末だけに保存。ユーザーごと）。uid が変わったら、その人の分を読み直す
  const [progressState, setProgressState] = useState(() => ({ uid, map: loadQuizProgress(uid) }));
  let progressMap = progressState.map;
  if (progressState.uid !== uid) {
    progressMap = loadQuizProgress(uid);
    setProgressState({ uid, map: progressMap });
  }

  const saveProgress = (productId: string, next: QuizProgress) => {
    const mat = TRAINING_MATERIALS_BY_ID[productId];
    if (!mat) return;
    const map = { ...progressMap, [productId]: next };
    setProgressState({ uid, map });
    saveQuizProgress(uid, map);
    // 全問が正解済みになったら「済」（記録は今までと同じ passedIds）
    const qs = quizzesFor(mat);
    if (usesQuizSets(qs.length) && allCorrect(cleanProgress(next, qs), qs)) {
      setPassedIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    }
  };

  // 「済」か。11 問以上の商材は、古い「済」の記録を消さずに、今の進捗で全問が正解済みのときだけ済として数える
  const isPassedMaterial = (m: ProductTrainingMaterial) =>
    isQuizPassed(passedIds, m.productId, quizzesFor(m), progressMap[m.productId]);

  const passedCount = TRAINING_MATERIALS.filter(isPassedMaterial).length;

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

  const material: ProductTrainingMaterial | undefined = selectedMaterialId
    ? TRAINING_MATERIALS_BY_ID[selectedMaterialId]
    : undefined;

  const handleSelectMaterial = (id: string) => {
    setSelectedMaterialId(id);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const quizCorrectCount = useMemo(() => {
    if (!material) return 0;
    return quizzesFor(material).filter((q) => quizAnswers[q.id] === q.answerIndex).length;
  }, [material, quizAnswers]);

  const quiz: QuizState = {
    answers: quizAnswers,
    submitted: quizSubmitted,
    correctCount: quizCorrectCount,
    onSelect: (questionId, choiceIndex) => {
      if (quizSubmitted) return;
      setQuizAnswers((prev) => ({ ...prev, [questionId]: choiceIndex }));
    },
    // 全問正解で「済」（端末の localStorage にユーザーごとに保存）
    onSubmit: () => {
      if (!material) return;
      setQuizSubmitted(true);
      if (quizCorrectCount === quizzesFor(material).length) {
        setPassedIds((prev) =>
          prev.includes(material.productId) ? prev : [...prev, material.productId]
        );
      }
    },
    onReset: () => {
      setQuizAnswers({});
      setQuizSubmitted(false);
    },
    sets: material
      ? {
          progress: progressMap[material.productId],
          save: (next) => saveProgress(material.productId, next),
        }
      : undefined,
  };

  if (material) {
    return (
      <TrainingLessonView
        key={material.productId}
        uid={uid}
        material={material}
        quiz={quiz}
        onBack={() => setSelectedMaterialId(null)}
      />
    );
  }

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
                項目を選ぶと、章ごとに「↓」で読み進められます。実践チェックは横の欄で確認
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

      {/* 一覧（レッスンは選ぶと別画面） */}
          <div className="rounded-card border border-line bg-surface p-3 shadow-xs">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-medium text-sub">
                研修項目を選択（{filteredMaterials.length}件）
              </span>
              <Layers className="h-4 w-4 text-sub" />
            </div>
            <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
              {filteredMaterials.map((item) => {
                const isPassed = isPassedMaterial(item);
                return (
                  <button
                    key={item.productId}
                    type="button"
                    onClick={() => handleSelectMaterial(item.productId)}
                    className={`flex w-full items-center justify-between gap-2 rounded-control border p-2.5 text-left transition ${
                      item.isGenreOverview
                        ? "border-warning/40 bg-warning-soft/60 hover:border-warning"
                        : "border-line bg-surface-2/60 hover:border-line hover:bg-surface"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        {item.isGenreOverview && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-warning px-1.5 py-0.5 text-xs font-semibold text-white">
                            <Sparkles className="h-2.5 w-2.5" />
                            ジャンルまとめ
                          </span>
                        )}
                        <span className="rounded border border-line bg-surface px-1.5 py-0.5 text-xs font-semibold text-sub">
                          {item.genre}
                        </span>
                        {isPassed && (
                          <span className="inline-flex items-center gap-0.5 rounded bg-success-soft px-1.5 py-0.5 text-xs font-semibold text-success-text">
                            <CheckCircle2 className="h-3 w-3" />
                            済
                          </span>
                        )}
                      </div>
                      <p
                        className="mt-1 truncate text-sm font-semibold text-ink"
                      >
                        {item.productName}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
                  </button>
                );
              })}
            </div>
          </div>
    </div>
  );
}

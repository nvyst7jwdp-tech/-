import { useEffect, useMemo, useRef, useState } from "react";
import { Award, BookOpen, ChevronDown, ChevronRight, Dices, Layers, Lightbulb, Search, Shuffle, Sparkles } from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";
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
import { hasQuizBank, quizBankIds } from "../data/quizBank";

/** 「済」の判定に使う問題 ID。問題集（90問）がある商材は、読み込まずに ID だけで判定する */
const quizIdsFor = (m: ProductTrainingMaterial) => (hasQuizBank(m.productId) ? quizBankIds(m.productId) : quizzesFor(m));
import {
  allCorrect,
  cleanProgress,
  isAnsweredId,
  isQuizPassed,
  questionsOfSet,
  setStatus,
  loadQuizProgress,
  saveQuizProgress,
  usesQuizSets,
  type QuizProgress,
} from "../lib/quizProgress";
import type { QuizState } from "./TrainingPractice";
import { TrainingLessonView } from "./TrainingLessonView";
import { Toast, useToast } from "./Toast";
import { BasicsPanel, TrainingServices } from "./TrainingServices";
import { BrandIcon } from "./BrandIcon";
import { materialDomain } from "../data/brandIcons";
import { SERVICE_TOPICS, loadPassedServices, type ServiceCategory } from "../data/trainingServices";

/** 商材ごとのワードの数（レッスンの下の「この商材のワード」に出す） */
const WORD_COUNT: Record<string, number> = {};
for (const w of WORDS) for (const p of w.products ?? []) WORD_COUNT[p] = (WORD_COUNT[p] ?? 0) + 1;

/** 勉強のジャンル → その他サービスの分野（「まず基礎」を勉強側にも出すため） */
const GENRE_BASICS: Record<ProductGenre, ServiceCategory[]> = {
  デリバリー: ["デリバリー"],
  ぐるポ: ["集客・予約"],
  USEN関連: ["回線・ネット", "お金・決済", "お店の設備"],
  "光回線・インターネット": ["回線・ネット"],
  エアコン: ["お店の設備"],
  クレジットカード: ["お金・決済"],
  電気: ["電気・ガス"],
  "不動産・売却関連": ["人・運営"],
  法人携帯: ["電話・携帯"],
  その他: ["人・運営", "集客・予約"],
};
import { TrainingWords } from "./TrainingWords";
import { WORDS } from "../data/trainingWords";
import { loadTrainingMode, saveTrainingMode, type TrainingMode } from "../data/trainingField";
import { Burst, CountUp, DoneStamp, GENRE_ICON, ProgressRing, prefersReducedMotion, rankOf } from "./TrainingFun";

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


/** 勉強側（今までの研修タブ）。openRequest が変わると、その商材のレッスンを開く */
function TrainingStudy({
  uid,
  openRequest,
  onOpenBasics,
  onOpenProductWords,
}: {
  uid: string;
  openRequest?: { id: string; n: number } | null;
  onOpenBasics: (topicId: string) => void;
  onOpenProductWords: (productId: string) => void;
}) {
  const [selectedGenre, setSelectedGenre] = useState<ProductGenre | "すべて">("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  // null のときは一覧（項目の選択）。選ぶとレッスン画面になり、「＜ 研修一覧」で戻る
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [passedIds, setPassedIds] = useState<string[]>(() => loadPassedIds(uid));
  // 「おまかせで選ぶ」のルーレット。id が null のあいだは「今日のおすすめ」を表示
  const [spin, setSpin] = useState<{ spinning: boolean; id: string | null; tick: number; landed: boolean }>({
    spinning: false,
    id: null,
    tick: 0,
    landed: false,
  });
  const spinTimers = useRef<number[]>([]);
  // 一覧と商材の画面切り替えの向き（開く＝右から、戻る＝左から）
  const [viewDir, setViewDir] = useState<"in" | "back" | null>(null);
  const openMaterial = (id: string) => {
    setViewDir("in");
    setSelectedMaterialId(id);
  };
  const backToList = () => {
    setViewDir("back");
    setSelectedMaterialId(null);
  };
  // 現場のカンペや店舗の「詳しく学ぶ」から来たとき、その商材を開く
  const handledRequest = useRef(0);
  useEffect(() => {
    if (!openRequest || openRequest.n === handledRequest.current) return;
    handledRequest.current = openRequest.n;
    if (!TRAINING_MATERIALS_BY_ID[openRequest.id]) return;
    setViewDir("in");
    setSelectedMaterialId(openRequest.id);
    setQuizAnswers({});
    setQuizSubmitted(false);
  }, [openRequest]);
  // 区切りの保存だけを知らせる通知（1問ごとには出さない）
  const [toast, notify] = useToast(2600);
  useEffect(() => () => spinTimers.current.forEach((t) => window.clearTimeout(t)), []);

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
    const qs = quizIdsFor(mat);
    const before = cleanProgress(progressMap[productId], qs);
    const after = cleanProgress(next, qs);
    if (usesQuizSets(qs.length) && allCorrect(after, qs)) {
      setPassedIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    }
    // 通知：全問正解 ＞ セットを全問正解 ＞ セットを最後まで解いた、の順に1つだけ
    if (usesQuizSets(qs.length) && next.lastSet > 0) {
      const setQs = questionsOfSet(qs, next.lastSet);
      const answeredAll = (p: QuizProgress) => setQs.length > 0 && setQs.every((q) => isAnsweredId(p, q.id));
      if (allCorrect(after, qs) && !allCorrect(before, qs)) {
        notify(`${qs.length}問すべて正解！「済」が付きました`);
      } else if (setStatus(after, setQs) === "done" && setStatus(before, setQs) !== "done") {
        notify(`セット${next.lastSet}を全問正解しました（保存済み）`);
      } else if (answeredAll(after) && !answeredAll(before)) {
        const ok = setQs.filter((q) => after.correctIds.includes(q.id)).length;
        notify(`セット${next.lastSet}の結果を保存しました（${setQs.length}問中${ok}問正解）`);
      }
    }
  };

  // 「済」か。11 問以上の商材は、古い「済」の記録を消さずに、今の進捗で全問が正解済みのときだけ済として数える
  const isPassedMaterial = (m: ProductTrainingMaterial) =>
    isQuizPassed(passedIds, m.productId, quizIdsFor(m), progressMap[m.productId]);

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
    openMaterial(id);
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
      <div key={material.productId} className={`tr-scope ${viewDir ? "tr-view-in" : ""}`}>
        <TrainingLessonView
          uid={uid}
          material={material}
          quiz={quiz}
          onBack={backToList}
          onNotify={notify}
        />
        {(WORD_COUNT[material.productId] ?? 0) > 0 && (
          <div className="mx-auto mt-4 max-w-6xl">
            <button
              type="button"
              onClick={() => onOpenProductWords(material.productId)}
              className="flex min-h-[60px] w-full items-center gap-3 rounded-card bg-surface px-4 py-3 text-left shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-main-soft text-main-text">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">この商材のワード（{WORD_COUNT[material.productId]}語）</span>
                <span className="block truncate text-[11px] text-sub">{material.productName}を話すときに出てくる言葉を、ワードでまとめて見る</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
            </button>
          </div>
        )}
        <Toast message={toast} />
      </div>
    );
  }

  const rank = rankOf(passedCount, TRAINING_MATERIALS.length);
  // おまかせの候補：まだ「済」になっていない商材（ジャンルまとめは除く）
  const pool = TRAINING_MATERIALS.filter((m) => !m.isGenreOverview && !isPassedMaterial(m));
  const todayPick = pool.length > 0 ? pool[dayHash() % pool.length] : undefined;
  const pick = (spin.id ? TRAINING_MATERIALS_BY_ID[spin.id] : undefined) ?? todayPick;

  const startSpin = () => {
    if (pool.length === 0 || spin.spinning) return;
    const randomId = (avoid?: string) => {
      const c = pool.length > 1 ? pool.filter((m) => m.productId !== avoid) : pool;
      return c[Math.floor(Math.random() * c.length)].productId;
    };
    if (prefersReducedMotion()) {
      setSpin((s) => ({ spinning: false, id: randomId(s.id ?? todayPick?.productId), tick: s.tick + 1, landed: true }));
      return;
    }
    // だんだん遅くなって止まる（名前が切り替わるたびに色が光る）
    const delays = [60, 60, 70, 70, 80, 90, 105, 125, 150, 185, 230, 290, 370];
    let at = 0;
    let prev = spin.id ?? todayPick?.productId;
    setSpin((s) => ({ ...s, spinning: true, landed: false }));
    delays.forEach((d, k) => {
      at += d;
      const t = window.setTimeout(() => {
        const id = randomId(prev);
        prev = id;
        const last = k === delays.length - 1;
        setSpin((s) => ({ spinning: !last, id, tick: s.tick + 1, landed: last }));
      }, at);
      spinTimers.current.push(t);
    });
  };

  return (
    <div key="list" className={`tr-scope mx-auto max-w-6xl space-y-4 pb-20 ${viewDir === "back" ? "tr-view-back" : ""}`}>
      <Toast message={toast} />
      {/* ヘッダー：達成リング・称号・次の称号まで */}
      <div className="relative overflow-hidden rounded-card bg-accent p-4 text-white shadow-card md:p-6">
        <div aria-hidden="true" className="sd-breathe pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-main/45" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-main/25" />
        <div className="relative flex items-center gap-4 md:gap-6">
          <div className="relative">
            <ProgressRing value={passedCount} total={TRAINING_MATERIALS.length} size={104} stroke={10} />
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <span className="text-2xl font-bold">
                <CountUp value={passedCount} />
              </span>
              <span className="mt-1 text-xs text-white/75">/ {TRAINING_MATERIALS.length} 済</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              あなたの称号
            </p>
            <p key={rank.name} className="tr-pop text-2xl font-bold leading-tight md:text-3xl">
              {rank.name}
            </p>
            {rank.next ? (
              <>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
                  <div
                    className="tr-bar h-full rounded-full bg-white"
                    style={{
                      width: `${Math.max(4, Math.round(((passedCount - rank.next.from) / Math.max(1, rank.next.to - rank.next.from)) * 100))}%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-white/85">
                  あと <span className="text-sm font-bold text-white">{rank.next.need}</span> 項目で「{rank.next.name}」
                </p>
              </>
            ) : (
              <p className="mt-1 text-xs text-white/85">全項目のクイズに全問正解しました。おみごと！</p>
            )}
          </div>
        </div>
        <p className="relative mt-3 text-xs text-white/75">
          商材別 営業研修：全{TRAINING_MATERIALS.length}項目（ジャンルまとめ{GENRE_OVERVIEW_COUNT}＋商材{PRODUCT_ITEM_COUNT}）。クイズに全問正解すると「済」のはんこが押されます。
        </p>
      </div>

      {/* 今日のおすすめ・おまかせで選ぶ */}
      <div className={`${Q_CARD} p-4`}>
        <QDecor tone="main" icon={Dices} />
        <div className="flex items-center justify-between gap-2">
          <p className={qPill("main")}>
            <Dices className="h-3.5 w-3.5" aria-hidden="true" />
            {spin.spinning ? "えらんでいます…" : spin.landed ? "これに決まり！" : "今日のおすすめ"}
          </p>
          {pool.length > 0 && <span className="text-xs text-sub">まだ済んでいない商材 {pool.length}件から</span>}
        </div>
        {pick ? (
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div
              key={spin.tick}
              className={`relative flex min-h-[64px] min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-control border border-line px-3 py-2 ${
                spin.tick > 0 ? "tr-tick" : ""
              } ${spin.landed ? "bg-main-soft" : "bg-surface-2/60"}`}
              aria-live={spin.spinning ? "off" : "polite"}
            >
              {spin.landed && <Burst className="-left-6 top-1/2 -mt-[72px]" />}
              <BrandIcon domain={materialDomain(pick)} size={40} fallback={<GenreBubble genre={pick.genre} />} />
              <div className="min-w-0">
                <p className="truncate text-xs text-sub">{pick.genre}</p>
                <p className="truncate text-base font-bold text-ink md:text-lg">{pick.productName}</p>
              </div>
            </div>
            <div className="flex gap-2 sm:w-64 sm:flex-col">
              <button
                type="button"
                disabled={spin.spinning}
                onClick={() => handleSelectMaterial(pick.productId)}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-1 rounded-control bg-main px-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                これを学ぶ
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={spin.spinning || pool.length < 2}
                onClick={startSpin}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-control border border-accent/30 bg-surface px-3 text-sm font-semibold text-accent hover:bg-surface-2 disabled:opacity-50"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                おまかせで選ぶ
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm font-semibold text-success-text">全部の商材が「済」です。気になる商材をおさらいしましょう。</p>
        )}
      </div>

      {/* 検索＆ジャンル絞り込み */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-sub" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="商材名・キーワードで検索（例：ぐるポ、ドコモ光）"
            className="w-full rounded-control border border-line bg-surface py-2.5 pr-3 pl-9 text-sm text-ink focus:border-main focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
          {(["すべて", ...PRODUCT_GENRES] as const).map((genre) => {
            const items = genre === "すべて" ? TRAINING_MATERIALS : TRAINING_MATERIALS.filter((p) => p.genre === genre);
            const done = items.filter(isPassedMaterial).length;
            const on = selectedGenre === genre;
            const Icon = genre === "すべて" ? Layers : GENRE_ICON[genre];
            return (
              <button
                key={genre}
                type="button"
                aria-pressed={on}
                onClick={() => setSelectedGenre(genre)}
                className={`relative flex min-h-[44px] shrink-0 items-center gap-1.5 overflow-hidden rounded-full border px-3 text-xs font-semibold transition ${
                  on ? "border-accent bg-accent text-white" : "border-line bg-surface text-ink hover:bg-surface-2"
                }`}
              >
                <Icon className={`h-4 w-4 ${on ? "text-white" : "text-main"}`} aria-hidden="true" />
                {genre}
                <span className={on ? "text-white/80" : "text-sub"}>
                  {done}/{items.length}
                </span>
                {/* 下端の細いバー：そのジャンルの済の割合 */}
                <span
                  aria-hidden="true"
                  className={`tr-bar absolute bottom-0 left-0 h-[3px] ${on ? "bg-white/70" : "bg-main/60"}`}
                  style={{ width: `${items.length ? Math.round((done / items.length) * 100) : 0}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* まず基礎（その他サービスの分野の基礎。押すとその他サービスで開く） */}
      <StudyBasics key={selectedGenre} uid={uid} genre={selectedGenre} onOpen={onOpenBasics} />

      {/* 一覧（レッスンは選ぶと別画面） */}
      <div>
        <p className="mb-2 px-1 text-xs font-medium text-sub">研修項目を選択（{filteredMaterials.length}件）</p>
        {/* まず基礎と同じ横型：白いパネルの中を細い区切り線で並べる（iPad・PC は2列） */}
        <ul
          key={`${selectedGenre}|${searchQuery}`}
          className="gurupo-drop-reveal grid divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card md:grid-cols-2 md:divide-y-0"
        >
          {filteredMaterials.map((item) => {
            const isPassed = isPassedMaterial(item);
            return (
              <li key={item.productId} className="min-w-0 md:border-b md:border-line md:odd:border-r">
                <button
                  type="button"
                  onClick={() => handleSelectMaterial(item.productId)}
                  className="flex min-h-[64px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                >
                  {item.isGenreOverview ? (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-warning-soft text-warning" aria-hidden="true">
                      <Sparkles className="h-5 w-5" />
                    </span>
                  ) : (
                    <BrandIcon domain={materialDomain(item)} size={40} fallback={<GenreBubble genre={item.genre} />} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] text-sub">
                      {item.isGenreOverview ? `ジャンルまとめ・${item.genre}` : item.genre}
                    </span>
                    <span className="block truncate text-[13px] font-semibold text-ink">{item.productName}</span>
                    {item.tagline && <span className="block truncate text-[11px] text-sub">{item.tagline}</span>}
                  </span>
                  {isPassed ? <DoneStamp size={28} /> : <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
        {filteredMaterials.length === 0 && (
          <p className="rounded-card border border-line bg-surface p-6 text-center text-sm text-sub">
            当てはまる研修項目がありません。キーワードを変えてみてください。
          </p>
        )}
      </div>
    </div>
  );
}

/** 勉強タブの「まず基礎」。ジャンルを選んでいるときは開いた状態、「すべて」のときはたたんだ状態で出す */
function StudyBasics({ uid, genre, onOpen }: { uid: string; genre: ProductGenre | "すべて"; onOpen: (id: string) => void }) {
  const [open, setOpen] = useState(genre !== "すべて");
  const passed = useMemo(() => loadPassedServices(uid), [uid]);
  const cats = genre === "すべて" ? null : GENRE_BASICS[genre];
  const topics = cats ? SERVICE_TOPICS.filter((t) => cats.includes(t.category)) : SERVICE_TOPICS;
  if (topics.length === 0) return null;
  const done = topics.filter((t) => passed.includes(t.id)).length;
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="mb-2 flex min-h-[44px] w-full items-center gap-1.5 px-1 text-left text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent]"
      >
        <Lightbulb className="h-3.5 w-3.5 text-main" aria-hidden="true" />
        まず基礎（{genre === "すべて" ? "全分野" : cats?.join("・")}／{topics.length}項目・済 {done}）
        <ChevronDown className={`ml-auto h-4 w-4 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      <div className="gurupo-accordion-body" data-open={open}>
        <div className="gurupo-accordion-inner">
          <BasicsPanel topics={topics} passed={passed} onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/** ジャンルのアイコンを丸に入れたもの */
function GenreBubble({ genre }: { genre: string }) {
  const Icon = GENRE_ICON[genre as ProductGenre] ?? Sparkles;
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-main/10 text-main" aria-hidden="true">
      <Icon className="h-5 w-5" strokeWidth={1.9} />
    </span>
  );
}

/** 日付から決まる数（「今日のおすすめ」が1日の中では変わらないように） */
function dayHash(): number {
  const d = new Date();
  const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * 研修タブ：「勉強」（商材をじっくり）・「その他サービス」（回線・電気など業界の知識）・「ワード」（専門用語）の切り替え。
 * 以前の「現場」は利用者の判断で外した。前回開いていた方を人ごとに端末に保存し、次もそちらで開く。
 * openRequest（店舗タブなどからの「詳しく学ぶ」）が来たら、勉強側でその商材を開く。
 */
export function TrainingScreen({ uid, openRequest }: { uid: string; openRequest?: { id: string; n: number } | null }) {
  const [mode, setMode] = useState<TrainingMode>(() => loadTrainingMode(uid));
  const [studyRequest, setStudyRequest] = useState<{ id: string; n: number } | null>(null);
  const [wordRequest, setWordRequest] = useState<{ id: string; n: number } | null>(null);
  const [productWordsRequest, setProductWordsRequest] = useState<{ id: string; n: number } | null>(null);
  const [serviceRequest, setServiceRequest] = useState<{ kind: "topic" | "item"; id: string; n: number } | null>(null);
  const changeMode = (next: TrainingMode) => {
    setMode(next);
    saveTrainingMode(uid, next);
  };
  const learnMore = (id: string) => {
    changeMode("study");
    setStudyRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1 }));
  };
  const openProductWords = (id: string) => {
    changeMode("words");
    setProductWordsRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1 }));
  };
  const openServiceTopic = (id: string) => {
    changeMode("services");
    setServiceRequest((prev) => ({ kind: "topic", id, n: (prev?.n ?? 0) + 1 }));
  };
  const openWord = (id: string) => {
    changeMode("words");
    setWordRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1 }));
  };
  // 外から来た「詳しく学ぶ」
  const handledOuter = useRef(0);
  useEffect(() => {
    if (!openRequest || openRequest.n === handledOuter.current) return;
    handledOuter.current = openRequest.n;
    learnMore(openRequest.id);
  }, [openRequest]);

  return (
    <div>
      <div className="mx-auto mb-4 max-w-6xl">
        <div role="tablist" aria-label="研修の中身" className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-2 p-1">
          {(
            [
              ["study", "勉強", "商材をじっくり"],
              ["services", "その他サービス", "回線・電気など"],
              ["words", "ワード", "専門用語の辞典"],
            ] as const
          ).map(([key, label, sub]) => {
            const on = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => changeMode(key)}
                className={`flex min-h-[52px] flex-col items-center justify-center rounded-xl px-1.5 leading-tight transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  on ? "bg-linear-to-br from-main to-main-glow text-white shadow-card" : "text-sub"
                }`}
              >
                <span className="text-[14px] font-bold sm:text-[15px]">{label}</span>
                <span className={`text-[10px] sm:text-[11px] ${on ? "text-white/85" : "text-sub"}`}>{sub}</span>
              </button>
            );
          })}
        </div>
      </div>
      {mode === "services" ? (
        <TrainingServices uid={uid} onOpenWord={openWord} onOpenStudy={learnMore} openRequest={serviceRequest} />
      ) : mode === "words" ? (
        <TrainingWords uid={uid} focusRequest={wordRequest} productRequest={productWordsRequest} />
      ) : (
        <TrainingStudy uid={uid} openRequest={studyRequest} onOpenBasics={openServiceTopic} onOpenProductWords={openProductWords} />
      )}
    </div>
  );
}

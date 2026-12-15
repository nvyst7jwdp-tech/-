import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronLeft, ChevronRight, HelpCircle, Layers, Play, RotateCcw, Shuffle, Sparkles, Trophy, X } from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { PRODUCT_GENRES, type ProductGenre } from "../data/productMaster";
import { TRAINING_MATERIALS, TRAINING_MATERIALS_BY_ID, type ProductTrainingMaterial } from "../data/trainingMaterials";
import { buildTrainingLesson, quizzesFor } from "../data/trainingLessons";
import type { ChapterKind } from "../data/trainingLessonTypes";
import { useQuizBank } from "../data/quizBank";
import { useTrainingDeck } from "../data/trainingDecks";
import { SERVICE_BANK_SIZE, hasServiceBank, serviceBankIds, useServiceBank } from "../data/serviceQuizBank";
import {
  allCorrect,
  cleanProgress,
  correctCountOf,
  isAnsweredId,
  isQuizPassed,
  loadQuizProgress,
  questionsOfSet,
  saveQuizProgress,
  SERVICE_QUIZ_PROGRESS_KEY,
  setStatus,
  usesQuizSets,
  type QuizProgress,
  type QuizProgressMap,
} from "../lib/quizProgress";
import { loadPassedIds, quizIdsFor, savePassedIds } from "../lib/trainingPassed";
import { QuizPanel, type QuizState } from "./TrainingPractice";
import { QuizSetsPanel, useQuizSets, type ChapterLink } from "./TrainingQuizSets";
import { BrandIcon } from "./BrandIcon";
import { materialDomain } from "../data/brandIcons";
import { DoneStamp, GENRE_ICON } from "./TrainingFun";
import { Toast, useToast } from "./Toast";
import {
  SERVICE_CATEGORIES,
  SERVICE_TOPICS,
  SERVICE_TOPICS_BY_ID,
  loadPassedServices,
  savePassedServices,
  type ServiceCategory,
} from "../data/trainingServices";
import { SERVICE_DEEP } from "../data/trainingServiceDeep";
import { SERVICE_ITEMS, SERVICE_ITEMS_BY_ID } from "../data/trainingServiceItems";
import { CategoryTile, MarkTile, ServiceQuizBox } from "./TrainingServices";
import { WORDS, WORDS_BY_ID, WORD_CATEGORIES, type Word, type WordCategory } from "../data/trainingWords";
import { WordQuizRun, loadStreakBest, loadWeak } from "./WordQuizRun";
import { WordQuiz } from "./TrainingWords";
import { MIX_LENGTHS, MixQuizRun, genreQuestionCount, loadMixBest, loadMixLen, saveMixLen, type MixLen } from "./MixQuizRun";

/**
 * 研修タブの「クイズ」。資料（勉強・その他サービス・ワード）の中にあったクイズをここにまとめた（利用者の依頼）。
 * 記録（「済」・90問の進み具合・苦手・自己ベスト）は今までと同じ端末の保存場所をそのまま使う（消さない・書きかえない）。
 */

type Section = "product" | "service" | "words";
/** 資料の入口から開くクイズ（n は同じ依頼を2回受けないための番号） */
export type QuizTarget =
  | { kind: "product"; id: string }
  | { kind: "service"; serviceKind: "topic" | "item"; id: string }
  | { kind: "words"; product?: string; category?: WordCategory; weak?: boolean };
export type QuizRequest = QuizTarget & { n: number };

const chip = (on: boolean) =>
  `inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
    on ? "bg-main-soft font-semibold text-main-text" : "border border-line bg-surface text-ink active:bg-surface-2"
  }`;

const ROW_BTN =
  "flex min-h-[60px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";
const PANEL = "grid divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card md:grid-cols-2 md:divide-y-0";
const PANEL_LI = "min-w-0 md:border-b md:border-line md:odd:border-r";

const BACK_BTN =
  "inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

/** その他サービスでクイズのある項目（まず基礎はくわしい中身のあるものだけ） */
const QUIZ_TOPICS = SERVICE_TOPICS.filter((t) => (SERVICE_DEEP[t.id]?.quizzes.length ?? 0) > 0);
const SERVICE_QUIZ_TOTAL = QUIZ_TOPICS.length + SERVICE_ITEMS.length;

function GenreBubble({ genre }: { genre: string }) {
  const Icon = GENRE_ICON[genre as ProductGenre] ?? Sparkles;
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-main/10 text-main" aria-hidden="true">
      <Icon className="h-5 w-5" strokeWidth={1.9} />
    </span>
  );
}

export function TrainingQuiz({
  uid,
  request,
  onOpenStudy,
  onOpenService,
  onOpenWord,
}: {
  uid: string;
  request?: QuizRequest | null;
  /** 「資料で読み直す」：勉強でその商材を開く */
  onOpenStudy: (productId: string) => void;
  onOpenService: (kind: "topic" | "item", id: string) => void;
  onOpenWord: (wordId: string) => void;
}) {
  const [section, setSection] = useState<Section>("product");
  const [openProduct, setOpenProduct] = useState<string | null>(null);
  const [openService, setOpenService] = useState<{ kind: "topic" | "item"; id: string } | null>(null);
  const [wordRun, setWordRun] = useState<{ pool: Word[]; key: string; label: string; weak?: boolean } | null>(null);
  // ごちゃまぜなんでもクイズ（勉強・その他サービス・ワードから10問まぜて出す）
  const [mixOpen, setMixOpen] = useState(false);
  const [toast, notify] = useToast(2600);

  // 記録（端末にユーザーごと）
  const [passedIds, setPassedIds] = useState<string[]>(() => loadPassedIds(uid));
  const [progressMap, setProgressMap] = useState<QuizProgressMap>(() => loadQuizProgress(uid));
  const [passedServices, setPassedServices] = useState<string[]>(() => loadPassedServices(uid));
  // その他サービスの問題集（90問）の進み具合（勉強の商材とは別の保存場所）
  const [svcProgressMap, setSvcProgressMap] = useState<QuizProgressMap>(() => loadQuizProgress(uid, SERVICE_QUIZ_PROGRESS_KEY));
  const [wordTick, setWordTick] = useState(0);

  const markProductPassed = (productId: string) =>
    setPassedIds((prev) => {
      if (prev.includes(productId)) return prev;
      const next = [...prev, productId];
      savePassedIds(uid, next);
      return next;
    });

  const saveProgress = (productId: string, next: QuizProgress) => {
    const mat = TRAINING_MATERIALS_BY_ID[productId];
    if (!mat) return;
    const map = { ...progressMap, [productId]: next };
    setProgressMap(map);
    saveQuizProgress(uid, map);
    const qs = quizIdsFor(mat);
    const before = cleanProgress(progressMap[productId], qs);
    const after = cleanProgress(next, qs);
    // 全問が正解済みになったら「済」（記録は今までと同じ）
    if (usesQuizSets(qs.length) && allCorrect(after, qs)) markProductPassed(productId);
    notifySets(qs, before, after, next);
  };

  // その他サービスの90問：保存と「済」（全問正解で、今までと同じ「済」の記録に足す）
  const saveServiceProgress = (id: string, next: QuizProgress) => {
    const map = { ...svcProgressMap, [id]: next };
    setSvcProgressMap(map);
    saveQuizProgress(uid, map, SERVICE_QUIZ_PROGRESS_KEY);
    const qs = serviceBankIds(id);
    const before = cleanProgress(svcProgressMap[id], qs);
    const after = cleanProgress(next, qs);
    if (allCorrect(after, qs)) markServicePassed(id);
    notifySets(qs, before, after, next);
  };

  const notifySets = (qs: { id: string }[], before: QuizProgress, after: QuizProgress, next: QuizProgress) => {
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

  const markServicePassed = (id: string) =>
    setPassedServices((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      savePassedServices(uid, next);
      return next;
    });

  const isPassedMaterial = (m: ProductTrainingMaterial) => isQuizPassed(passedIds, m.productId, quizIdsFor(m), progressMap[m.productId]);
  const productTotal = TRAINING_MATERIALS.length;
  const productDone = TRAINING_MATERIALS.filter(isPassedMaterial).length;
  const serviceDone = [...QUIZ_TOPICS.map((t) => t.id), ...SERVICE_ITEMS.map((s) => s.id)].filter((id) => passedServices.includes(id)).length;
  const weakCount = useMemo(() => loadWeak(uid).filter((id) => WORDS_BY_ID[id]).length, [uid, wordTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mixLen, setMixLen] = useState<MixLen>(() => loadMixLen(uid));
  const pickMixLen = (n: MixLen) => {
    setMixLen(n);
    saveMixLen(uid, n);
  };
  const mixBest = useMemo(() => loadMixBest(uid, mixLen), [uid, mixLen, mixOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const startWords = (range: { product?: string; category?: WordCategory; weak?: boolean }) => {
    if (range.weak) {
      const pool = loadWeak(uid).map((id) => WORDS_BY_ID[id]).filter((w): w is Word => Boolean(w));
      if (pool.length > 0) setWordRun({ pool, key: "weak", label: "苦手のワード", weak: true });
      return;
    }
    const pool = WORDS.filter(
      (w) => (!range.category || w.category === range.category) && (!range.product || (w.products ?? []).includes(range.product)),
    );
    const name = range.product ? TRAINING_MATERIALS_BY_ID[range.product]?.productName ?? "" : "";
    setWordRun({
      pool: pool.length >= 4 ? pool : WORDS,
      key: range.product ? `p:${range.product}` : range.category ? `c:${range.category}` : "all",
      label: range.product ? name : range.category ? range.category : "すべてのワード",
    });
  };

  // 資料の入口から来たとき：その商材・サービス・ワードのクイズをすぐ開く
  const handled = useRef(0);
  useEffect(() => {
    if (!request || request.n === handled.current) return;
    handled.current = request.n;
    setMixOpen(false);
    if (request.kind === "product") {
      setSection("product");
      setOpenService(null);
      setWordRun(null);
      setOpenProduct(TRAINING_MATERIALS_BY_ID[request.id] ? request.id : null);
    } else if (request.kind === "service") {
      setSection("service");
      setOpenProduct(null);
      setWordRun(null);
      setOpenService({ kind: request.serviceKind, id: request.id });
    } else {
      setSection("words");
      setOpenProduct(null);
      setOpenService(null);
      startWords(request);
    }
  }, [request]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.getElementById("quiz-top")?.scrollIntoView({ block: "start" });
  }, [openProduct, openService, wordRun, mixOpen]);

  if (mixOpen) {
    return (
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-3">
        <MixQuizRun
          uid={uid}
          len={mixLen}
          onBack={() => setMixOpen(false)}
          onOpenStudy={onOpenStudy}
          onOpenService={onOpenService}
          onOpenWord={onOpenWord}
        />
      </div>
    );
  }

  if (openProduct && TRAINING_MATERIALS_BY_ID[openProduct]?.isGenreOverview) {
    const m = TRAINING_MATERIALS_BY_ID[openProduct];
    return (
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-3">
        <GenreQuizView
          key={m.productId}
          uid={uid}
          material={m}
          passed={isPassedMaterial(m)}
          onPerfect={() => markProductPassed(m.productId)}
          onBack={() => setOpenProduct(null)}
          onOpenStudy={onOpenStudy}
          onOpenService={onOpenService}
          onOpenWord={onOpenWord}
        />
      </div>
    );
  }

  if (openProduct && TRAINING_MATERIALS_BY_ID[openProduct]) {
    const m = TRAINING_MATERIALS_BY_ID[openProduct];
    return (
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-3">
        <ProductQuizView
          key={m.productId}
          material={m}
          passed={isPassedMaterial(m)}
          progress={progressMap[m.productId]}
          onSave={(next) => saveProgress(m.productId, next)}
          onAllCorrect={() => markProductPassed(m.productId)}
          onBack={() => setOpenProduct(null)}
          onOpenStudy={() => onOpenStudy(m.productId)}
        />
        <Toast message={toast} />
      </div>
    );
  }

  if (openService) {
    const topic = openService.kind === "topic" ? SERVICE_TOPICS_BY_ID[openService.id] : undefined;
    const item = openService.kind === "item" ? SERVICE_ITEMS_BY_ID[openService.id] : undefined;
    const quizzes = topic ? SERVICE_DEEP[topic.id]?.quizzes ?? [] : item?.quizzes ?? [];
    if ((topic || item) && quizzes.length > 0) {
      const id = (topic?.id ?? item?.id) as string;
      return (
        <div id="quiz-top" className="tr-scope tr-view-in mx-auto max-w-6xl scroll-mt-3 space-y-4 pb-24">
          <button type="button" onClick={() => setOpenService(null)} className={BACK_BTN}>
            <ChevronLeft className="h-4 w-4" />
            クイズの一覧
          </button>
          <header className={`${Q_CARD} p-4 md:p-6`}>
            <QDecor tone="appo" icon={HelpCircle} />
            <div className="flex items-start gap-3">
              {item ? <MarkTile item={item} big /> : topic ? <CategoryTile category={topic.category} /> : null}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-sub">{item ? `${item.category} ・ ${item.group}` : topic ? `まず基礎 ・ ${topic.category}` : ""}</p>
                <h2 className="text-xl leading-snug font-bold text-ink md:text-2xl">{item?.name ?? topic?.title}</h2>
                <p className="mt-0.5 text-[13px] text-sub">
                  {hasServiceBank(id) ? `${SERVICE_BANK_SIZE}問（10問ずつ）` : `${quizzes.length}問`}・全問正解で「済」
                </p>
              </div>
              {passedServices.includes(id) && <DoneStamp size={48} />}
            </div>
            <ReadAgain onClick={() => onOpenService(openService.kind, id)} />
          </header>
          <section className="rounded-[22px] bg-surface px-5 py-6 shadow-card sm:px-8 md:px-11 md:py-8">
            {hasServiceBank(id) ? (
              <ServiceBankQuiz key={id} id={id} progress={svcProgressMap[id]} onSave={(next) => saveServiceProgress(id, next)} />
            ) : (
              <ServiceQuizBox key={id} quizzes={quizzes} passed={passedServices.includes(id)} onPassed={() => markServicePassed(id)} />
            )}
            <Toast message={toast} />
          </section>
        </div>
      );
    }
  }

  if (wordRun) {
    return (
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-3">
        <WordQuizRun
          uid={uid}
          pool={wordRun.pool}
          rangeKey={wordRun.key}
          rangeLabel={wordRun.label}
          weakMode={wordRun.weak}
          backLabel="クイズの一覧"
          onBack={() => {
            setWordRun(null);
            setWordTick((n) => n + 1);
          }}
          onOpenWord={onOpenWord}
        />
      </div>
    );
  }

  return (
    <div id="quiz-top" className="tr-scope mx-auto max-w-6xl scroll-mt-3 space-y-4 pb-24">
      {/* 上：3つの記録と、どのクイズを解くかの切り替え */}
      <section className={`${Q_CARD} p-4 md:p-6`}>
        <QDecor tone="main" icon={Trophy} />
        <p className={qPill("main")}>
          <Trophy className="h-3.5 w-3.5" />
          クイズ
        </p>
        <p className="mt-2 text-xs leading-relaxed text-sub">資料で読んだあとに、覚えたかをここで確かめます。全問正解で「済」が付きます。</p>
        <div className="mt-3 grid grid-cols-3 divide-x divide-line">
          <Stat label="勉強の商材" value={`${productDone}`} unit={`/ ${productTotal} 済`} />
          <Stat label="その他サービス" value={`${serviceDone}`} unit={`/ ${SERVICE_QUIZ_TOTAL} 済`} />
          <Stat label="ワードの苦手" value={`${weakCount}`} unit="語" />
        </div>
      </section>

      {/* ごちゃまぜなんでもクイズ：いちばん上に大きく */}
      <section className={`${Q_CARD} p-4 md:p-5`}>
        <QDecor tone="accent" icon={Shuffle} />
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
            <Shuffle className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-ink">ごちゃまぜなんでもクイズ</p>
            <p className="text-xs leading-relaxed text-sub">
              勉強の商材・その他サービス・ワードから{mixLen}問をまぜて出します
              {mixBest !== undefined ? `・自己ベスト ${mixBest}/${mixLen}` : ""}
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2.5 md:flex-nowrap">
          <span className="shrink-0 text-xs text-sub">問題数</span>
          <LenPicker value={mixLen} onPick={pickMixLen} />
          <button
            type="button"
            onClick={() => setMixOpen(true)}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control bg-main-soft px-5 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] md:w-auto"
          >
            <Play className="h-4 w-4" />
            {mixLen}問に挑戦する
          </button>
        </div>
      </section>

      <div role="tablist" aria-label="クイズの種類" className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            ["product", "勉強の商材", BookOpen],
            ["service", "その他サービス", Layers],
            ["words", "ワード", Sparkles],
          ] as const
        ).map(([key, label, Icon]) => (
          <button key={key} type="button" role="tab" aria-selected={section === key} onClick={() => setSection(key)} className={chip(section === key)}>
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {section === "product" && (
        <ProductList passedOf={isPassedMaterial} progressMap={progressMap} onOpen={setOpenProduct} />
      )}
      {section === "service" && (
        <ServiceList passed={passedServices} progress={svcProgressMap} onOpen={(kind, id) => setOpenService({ kind, id })} />
      )}
      {section === "words" && <WordsSection uid={uid} weakCount={weakCount} tick={wordTick} onStart={startWords} />}
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="min-w-0 px-2 first:pl-0 sm:px-4">
      <p className="truncate text-[11px] text-sub">{label}</p>
      <p className="mt-0.5 flex items-baseline gap-1">
        <span className="text-[28px] leading-none font-light text-ink tabular-nums md:text-[34px]">{value}</span>
        <span className="truncate text-[11px] text-sub">{unit}</span>
      </p>
    </div>
  );
}

function ReadAgain({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
    >
      <BookOpen className="h-4 w-4 text-main" />
      資料で読み直す
      <ChevronRight className="h-3.5 w-3.5 text-sub" />
    </button>
  );
}

/* ───────── 勉強の商材 ───────── */

function ProductList({
  passedOf,
  progressMap,
  onOpen,
}: {
  passedOf: (m: ProductTrainingMaterial) => boolean;
  progressMap: QuizProgressMap;
  onOpen: (id: string) => void;
}) {
  const [genre, setGenre] = useState<ProductGenre | "すべて">("すべて");
  const genres = PRODUCT_GENRES.filter((g) => TRAINING_MATERIALS.some((m) => m.genre === g));
  const shown = genre === "すべて" ? genres : [genre];
  return (
    <div className="space-y-4">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button type="button" onClick={() => setGenre("すべて")} className={chip(genre === "すべて")}>
          すべて
        </button>
        {genres.map((g) => (
          <button key={g} type="button" onClick={() => setGenre(g)} className={chip(genre === g)}>
            {g}
          </button>
        ))}
      </div>
      {shown.map((g) => {
        const items = TRAINING_MATERIALS.filter((m) => m.genre === g).sort((a, b) => Number(!!b.isGenreOverview) - Number(!!a.isGenreOverview));
        return (
          <section key={g} className="space-y-2">
            <h3 className="px-1 text-xs tracking-[0.14em] text-sub">{g}</h3>
            <ul className={PANEL}>
              {items.map((m) => {
                const ids = quizIdsFor(m);
                const passed = passedOf(m);
                const sets = usesQuizSets(ids.length);
                const ok = sets ? correctCountOf(cleanProgress(progressMap[m.productId], ids), ids) : passed ? ids.length : 0;
                return (
                  <li key={m.productId} className={PANEL_LI}>
                    <button type="button" onClick={() => onOpen(m.productId)} className={ROW_BTN}>
                      <BrandIcon domain={materialDomain(m)} size={40} fallback={<GenreBubble genre={m.genre} />} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-ink">
                          {m.isGenreOverview ? `ジャンルまとめ・${m.genre}` : m.productName}
                        </span>
                        <span className="block truncate text-[11px] text-sub">
                          {m.isGenreOverview
                            ? `${MIX_LENGTHS.join("・")}問から選んでランダム`
                            : `${ids.length}問${sets ? `・正解 ${ok}/${ids.length}` : ""}`}
                        </span>
                      </span>
                      {passed ? <DoneStamp size={28} /> : <ChevronRight className="h-4 w-4 shrink-0 text-sub" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** 問題数の選択（20・50・100）。max より多い数は選べない */
function LenPicker({ value, onPick, max }: { value: MixLen; onPick: (n: MixLen) => void; max?: number }) {
  return (
    <div role="radiogroup" aria-label="問題数" className="grid min-w-0 flex-1 grid-cols-3 gap-1.5 md:flex md:flex-none">
      {MIX_LENGTHS.map((n) => {
        const off = max !== undefined && n > max;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            disabled={off}
            onClick={() => onPick(n)}
            className={`flex min-h-[44px] items-center justify-center rounded-full text-xs tabular-nums transition-none [-webkit-tap-highlight-color:transparent] disabled:opacity-40 md:min-w-[72px] ${
              value === n ? "bg-main-soft font-semibold text-main-text" : "border border-line bg-surface text-ink active:bg-surface-2"
            }`}
          >
            {n}問
          </button>
        );
      })}
    </div>
  );
}

/** ジャンルまとめのクイズ：そのジャンルの商材の問題集から、選んだ数だけ毎回ランダムに出す */
function GenreQuizView({
  uid,
  material,
  passed,
  onPerfect,
  onBack,
  onOpenStudy,
  onOpenService,
  onOpenWord,
}: {
  uid: string;
  material: ProductTrainingMaterial;
  passed: boolean;
  onPerfect: () => void;
  onBack: () => void;
  onOpenStudy: (productId: string) => void;
  onOpenService: (kind: "topic" | "item", id: string) => void;
  onOpenWord: (wordId: string) => void;
}) {
  const genre = material.genre;
  const total = genreQuestionCount(genre);
  const products = TRAINING_MATERIALS.filter((m) => m.genre === genre && !m.isGenreOverview);
  const fit = (n: MixLen): MixLen => (n <= total ? n : MIX_LENGTHS.filter((x) => x <= total).pop() ?? MIX_LENGTHS[0]);
  const [len, setLen] = useState<MixLen>(() => fit(loadMixLen(uid, "genre")));
  const [running, setRunning] = useState(false);
  const best = useMemo(() => loadMixBest(uid, len, genre), [uid, len, genre, running]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (n: MixLen) => {
    setLen(n);
    saveMixLen(uid, n, "genre");
  };

  if (running) {
    return (
      <MixQuizRun
        uid={uid}
        len={len}
        genre={genre}
        onPerfect={onPerfect}
        onBack={() => setRunning(false)}
        onOpenStudy={onOpenStudy}
        onOpenService={onOpenService}
        onOpenWord={onOpenWord}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      <button type="button" onClick={onBack} className={BACK_BTN}>
        <ChevronLeft className="h-4 w-4" />
        クイズの一覧
      </button>
      <header className={`${Q_CARD} p-4 md:p-6`}>
        <QDecor tone="main" icon={HelpCircle} />
        <div className="flex items-start gap-3">
          <GenreBubble genre={genre} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-sub">ジャンルまとめ</p>
            <h2 className="text-xl leading-snug font-bold text-ink md:text-2xl">{genre}</h2>
            <p className="mt-0.5 text-[13px] leading-relaxed text-sub">
              {genre}の商材{products.length}件の問題（{total}問）から、毎回ランダムに出します。全問正解で「済」。
            </p>
          </div>
          {passed && <DoneStamp size={48} />}
        </div>
        <ReadAgain onClick={() => onOpenStudy(material.productId)} />
      </header>
      <section className="rounded-card bg-surface p-4 shadow-card md:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5 md:flex-nowrap">
          <span className="shrink-0 text-xs text-sub">問題数</span>
          <LenPicker value={len} onPick={pick} max={total} />
          <button
            type="button"
            onClick={() => setRunning(true)}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control bg-main-soft px-5 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] md:w-auto"
          >
            <Play className="h-4 w-4" />
            {len}問に挑戦する
          </button>
        </div>
        <p className="mt-2 text-xs text-sub">{best !== undefined ? `${len}問の自己ベスト ${best}/${len}` : `${len}問はまだ挑戦していません`}</p>
        {products.length > 0 && (
          <p className="mt-3 border-t border-line pt-3 text-[11px] leading-relaxed text-sub">
            出る商材：{products.map((m) => m.productName).join("・")}
          </p>
        )}
      </section>
    </div>
  );
}

function ProductQuizView({
  material,
  passed,
  progress,
  onSave,
  onAllCorrect,
  onBack,
  onOpenStudy,
}: {
  material: ProductTrainingMaterial;
  passed: boolean;
  progress: QuizProgress | undefined;
  onSave: (next: QuizProgress) => void;
  onAllCorrect: () => void;
  onBack: () => void;
  onOpenStudy: () => void;
}) {
  // 問題集（90問）がある商材は開いたときに読み込む。ない商材は今までの問題
  const bank = useQuizBank(material.productId);
  const loading = bank === null;
  const questions = useMemo(() => bank ?? quizzesFor(material), [bank, material]);
  const quizSets = useQuizSets(questions, { progress, save: onSave });
  // 解説の下の「章3 基本料金より」：押すと資料（勉強）でこの商材を開く
  const deck = useTrainingDeck(material.productId);
  const lesson = useMemo(() => buildTrainingLesson(material, deck), [material, deck]);
  const chapterByKind = (kind: ChapterKind): ChapterLink | undefined => {
    const idx = lesson.chapters.findIndex((c) => c.kind === kind);
    return idx < 0 ? undefined : { id: lesson.chapters[idx].id, no: idx + 1, label: lesson.chapters[idx].shortLabel };
  };

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const correctCount = questions.filter((q) => answers[q.id] === q.answerIndex).length;
  const quiz: QuizState = {
    answers,
    submitted,
    correctCount,
    onSelect: (questionId, choiceIndex) => {
      if (submitted) return;
      setAnswers((prev) => ({ ...prev, [questionId]: choiceIndex }));
    },
    // 全問正解で「済」（端末にユーザーごとに保存。今までと同じ記録）
    onSubmit: () => {
      setSubmitted(true);
      if (questions.length > 0 && correctCount === questions.length) onAllCorrect();
    },
    onReset: () => {
      setAnswers({});
      setSubmitted(false);
    },
    sets: { progress, save: onSave },
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 pb-24">
      <button type="button" onClick={onBack} className={BACK_BTN}>
        <ChevronLeft className="h-4 w-4" />
        クイズの一覧
      </button>
      <header className={`${Q_CARD} p-4 md:p-6`}>
        <QDecor tone="main" icon={HelpCircle} />
        <div className="flex items-start gap-3">
          <BrandIcon domain={materialDomain(material)} size={48} fallback={<GenreBubble genre={material.genre} />} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-sub">{material.isGenreOverview ? `ジャンルまとめ・${material.genre}` : material.genre}</p>
            <h2 className="text-xl leading-snug font-bold text-ink md:text-2xl">{material.productName}</h2>
            <p className="mt-0.5 text-[13px] text-sub">
              理解度クイズ{loading ? "" : `（${questions.length}問）`}・全問正解で「済」
            </p>
          </div>
          {passed && <DoneStamp size={48} />}
        </div>
        <ReadAgain onClick={onOpenStudy} />
      </header>
      <section className="rounded-[22px] bg-surface px-5 py-6 shadow-card sm:px-8 md:px-11 md:py-8">
        {loading ? (
          <p role="status" className="py-6 text-center text-sm text-sub">
            クイズを読み込んでいます
          </p>
        ) : (
          <QuizPanel
            material={material}
            quiz={quiz}
            questions={questions}
            quizSets={quizSets}
            chapterByKind={chapterByKind}
            onGoChapter={() => onOpenStudy()}
          />
        )}
      </section>
    </div>
  );
}

/* ───────── その他サービス ───────── */

/** その他サービスの90問（10問ずつのセット）。問題集は開いたときに読み込む */
function ServiceBankQuiz({ id, progress, onSave }: { id: string; progress: QuizProgress | undefined; onSave: (next: QuizProgress) => void }) {
  const bank = useServiceBank(id);
  const questions = useMemo(() => bank ?? [], [bank]);
  const quizSets = useQuizSets(questions, { progress, save: onSave });
  if (bank === null) {
    return (
      <p role="status" className="py-6 text-center text-sm text-sub">
        クイズを読み込んでいます
      </p>
    );
  }
  if (questions.length === 0) {
    return (
      <p role="status" className="py-6 text-center text-sm text-sub">
        クイズを読み込めませんでした。通信のよい所でもう一度開いてください。
      </p>
    );
  }
  return <QuizSetsPanel quizSets={quizSets} chapterByKind={() => undefined} onGoChapter={() => undefined} />;
}

/** 一覧に出す「◯問・正解 x/90」 */
function serviceCountLabel(id: string, fallback: number, progress: QuizProgressMap): string {
  if (!hasServiceBank(id)) return `${fallback}問`;
  const ids = serviceBankIds(id);
  return `${ids.length}問・正解 ${correctCountOf(cleanProgress(progress[id], ids), ids)}/${ids.length}`;
}

function ServiceList({
  passed,
  progress,
  onOpen,
}: {
  passed: string[];
  progress: QuizProgressMap;
  onOpen: (kind: "topic" | "item", id: string) => void;
}) {
  const [cat, setCat] = useState<ServiceCategory | "すべて">("すべて");
  const cats = SERVICE_CATEGORIES.filter(
    (c) => QUIZ_TOPICS.some((t) => t.category === c) || SERVICE_ITEMS.some((s) => s.category === c),
  );
  const shown = cat === "すべて" ? cats : [cat];
  return (
    <div className="space-y-4">
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        <button type="button" onClick={() => setCat("すべて")} className={chip(cat === "すべて")}>
          すべて
        </button>
        {cats.map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} className={chip(cat === c)}>
            {c}
          </button>
        ))}
      </div>
      {shown.map((c) => {
        const topics = QUIZ_TOPICS.filter((t) => t.category === c);
        const items = SERVICE_ITEMS.filter((s) => s.category === c);
        return (
          <section key={c} className="space-y-2">
            <h3 className="px-1 text-xs tracking-[0.14em] text-sub">{c}</h3>
            <ul className={PANEL}>
              {topics.map((t) => (
                <li key={t.id} className={PANEL_LI}>
                  <button type="button" onClick={() => onOpen("topic", t.id)} className={ROW_BTN}>
                    <CategoryTile category={t.category} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{t.title}</span>
                      <span className="block truncate text-[11px] text-sub">まず基礎・{serviceCountLabel(t.id, SERVICE_DEEP[t.id]?.quizzes.length ?? 0, progress)}</span>
                    </span>
                    {passed.includes(t.id) ? <DoneStamp size={28} /> : <ChevronRight className="h-4 w-4 shrink-0 text-sub" />}
                  </button>
                </li>
              ))}
              {items.map((s) => (
                <li key={s.id} className={PANEL_LI}>
                  <button type="button" onClick={() => onOpen("item", s.id)} className={ROW_BTN}>
                    <MarkTile item={s} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{s.name}</span>
                      <span className="block truncate text-[11px] text-sub">
                        {s.group}・{serviceCountLabel(s.id, s.quizzes.length, progress)}
                      </span>
                    </span>
                    {passed.includes(s.id) ? <DoneStamp size={28} /> : <ChevronRight className="h-4 w-4 shrink-0 text-sub" />}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ───────── ワード ───────── */

function WordsSection({
  uid,
  weakCount,
  tick,
  onStart,
}: {
  uid: string;
  weakCount: number;
  tick: number;
  onStart: (range: { product?: string; category?: WordCategory; weak?: boolean }) => void;
}) {
  const [product, setProduct] = useState("");
  const [category, setCategory] = useState<WordCategory | null>(null);
  const best = useMemo(() => loadStreakBest(uid), [uid, tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const pool = WORDS.filter((w) => (!category || w.category === category) && (!product || (w.products ?? []).includes(product)));
  const key = product ? `p:${product}` : category ? `c:${category}` : "all";
  const label = product ? TRAINING_MATERIALS_BY_ID[product]?.productName ?? "" : category ? category : "すべてのワード";
  const wordCount = (id: string) => WORDS.filter((w) => (w.products ?? []).includes(id)).length;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className={`${Q_CARD} p-4 md:p-5`}>
        <QDecor tone="main" icon={Trophy} />
        <p className={qPill("main")}>
          <Trophy className="h-3.5 w-3.5" />
          ワードのクイズ
        </p>
        <p className="mt-2 text-xs leading-relaxed text-sub">
          {label}（{pool.length}語から）ランダムに出します。正解すると次の問題へ進み、好きなだけ続けられます
          {best[key] !== undefined ? `・自己ベスト ${best[key]}問連続` : ""}
        </p>
        <div className="mt-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" onClick={() => setCategory(null)} className={chip(category === null)}>
            すべての分類
          </button>
          {WORD_CATEGORIES.map((c) => (
            <button key={c} type="button" onClick={() => setCategory(category === c ? null : c)} className={chip(category === c)}>
              {c}
            </button>
          ))}
        </div>
        <label className="mt-2 flex min-h-[46px] items-center gap-2 rounded-control border border-line bg-surface px-3.5">
          <BookOpen className="h-4 w-4 shrink-0 text-main" />
          <span className="shrink-0 text-xs text-sub">商材から</span>
          <select
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none"
            aria-label="商材でしぼる"
          >
            <option value="">すべての商材</option>
            {PRODUCT_GENRES.map((g) => {
              const items = TRAINING_MATERIALS.filter((m) => m.genre === g && !m.isGenreOverview);
              if (items.length === 0) return null;
              return (
                <optgroup key={g} label={g}>
                  {items.map((m) => (
                    <option key={m.productId} value={m.productId}>
                      {m.productName}（{wordCount(m.productId)}語）
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
          {product && (
            <button type="button" aria-label="商材のしぼりこみを消す" onClick={() => setProduct("")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onStart({ product: product || undefined, category: category ?? undefined })}
            disabled={pool.length < 4}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control bg-main-soft px-4 text-sm font-semibold text-main-text disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Play className="h-4 w-4" />
            挑戦する
          </button>
          <button
            type="button"
            onClick={() => onStart({ weak: true })}
            disabled={weakCount === 0}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-4 text-sm font-semibold text-ink disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <RotateCcw className="h-4 w-4" />
            苦手のワード（{weakCount}語）
          </button>
        </div>
      </section>
      <WordQuiz />
    </div>
  );
}

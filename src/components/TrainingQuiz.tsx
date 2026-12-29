import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, HelpCircle, Play, Sparkles, Star, X } from "lucide-react";
import { QDecor, Q_CARD } from "./QDecor";
import type { LevelRecord } from "../lib/quizLevels";
import { STUDY_FIELDS } from "../data/studyFields";
import { TRAINING_MATERIALS, TRAINING_MATERIALS_BY_ID, type ProductTrainingMaterial } from "../data/trainingMaterials";
import { buildTrainingLesson, quizzesFor } from "../data/trainingLessons";
import type { ChapterKind } from "../data/trainingLessonTypes";
import { hasQuizBank, useQuizBank } from "../data/quizBank";
import { useQuizStock, withStock } from "../data/quizStock";
import { useTrainingDeck } from "../data/trainingDecks";
import { hasServiceBank, serviceBankIds, useServiceBank } from "../data/serviceQuizBank";
import {
  allCorrect,
  cleanProgress,
  isAnsweredId,
  loadQuizProgress,
  questionsOfSet,
  saveQuizProgress,
  SERVICE_QUIZ_PROGRESS_KEY,
  setStatus,
  usesQuizSets,
  type QuizProgress,
  type QuizProgressMap,
} from "../lib/quizProgress";
import { isMaterialPassed, loadPassedIds, materialClearedLevels, quizIdsFor, savePassedIds } from "../lib/trainingPassed";
import {
  LEVEL_COUNT,
  allLevelsCleared,
  clearedLevels,
  legacyClearedLevels,
  loadLevelMap,
  recordLevelRun,
  saveLevelMap,
  serviceLevelKey,
  type LevelMap,
} from "../lib/quizLevels";
import { LevelQuizView } from "./QuizLevels";
import { FIELD_PRODUCTS } from "../data/studyFields";
import { QuizPanel, type QuizState } from "./TrainingPractice";
import { useQuizSets, type ChapterLink } from "./TrainingQuizSets";
import { BrandIcon } from "./BrandIcon";
import { materialDomain } from "../data/brandIcons";
import { DoneStamp, GENRE_ICON } from "./TrainingFun";
import { Toast, useToast } from "./Toast";
import {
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
import { MIX_LENGTHS, MixQuizRun, genreQuestionCount, loadMixBest, loadMixLen, mixShares, saveMixLen, type MixLen } from "./MixQuizRun";
import { SERVICE_ITEM_DOMAINS } from "../data/brandIcons";
import {
  TR_GRID,
  TR_ITEM,
  TrDone,
  TrFieldTiles,
  TrHero,
  TrItemCard,
  TrMark,
  TrMarkBox,
  TrSection,
  TrViewMark,
  fieldIcon,
  initialOf,
  type TrField,
} from "./TrainingKit";

/**
 * 研修タブの「クイズ」。資料（勉強・その他サービス・ワード）の中にあったクイズをここにまとめた（利用者の依頼）。
 * 記録（「済」・90問の進み具合・苦手・自己ベスト）は今までと同じ端末の保存場所をそのまま使う（消さない・書きかえない）。
 */

/** 資料の入口から開くクイズ（n は同じ依頼を2回受けないための番号） */
export type QuizTarget =
  | { kind: "product"; id: string }
  | { kind: "service"; serviceKind: "topic" | "item"; id: string }
  | { kind: "words"; product?: string; category?: WordCategory; field?: ServiceCategory; weak?: boolean }
  /** 意味あてクイズ（クイズの一覧の「ワードのクイズ」の所へ） */
  | { kind: "meaning" };
export type QuizRequest = QuizTarget & { n: number };

const chip = (on: boolean) =>
  `inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] transition-none [-webkit-tap-highlight-color:transparent] ${
    on ? "border-2 border-sim-accent bg-sim-accent-soft font-bold text-sim-ink" : "border border-sim-line bg-sim-bg text-sim-ink active:bg-sim-seg"
  }`;

const BACK_BTN =
  "inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

/** その他サービスでクイズのある項目（まず基礎はくわしい中身のあるものだけ） */
const QUIZ_TOPICS = SERVICE_TOPICS.filter((t) => (SERVICE_DEEP[t.id]?.quizzes.length ?? 0) > 0);

function GenreBubble({ genre }: { genre: string }) {
  const Icon = GENRE_ICON[genre as keyof typeof GENRE_ICON] ?? Sparkles;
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
  tabs,
}: {
  uid: string;
  request?: QuizRequest | null;
  /** 「資料で読み直す」：勉強でその商材を開く */
  onOpenStudy: (productId: string) => void;
  onOpenService: (kind: "topic" | "item", id: string) => void;
  onOpenWord: (wordId: string) => void;
  /** スマホ横で右の列の上に出す切り替え */
  tabs?: ReactNode;
}) {
  const [field, setField] = useState<TrField>("すべて");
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
  const [svcProgressMap] = useState<QuizProgressMap>(() => loadQuizProgress(uid, SERVICE_QUIZ_PROGRESS_KEY));
  const [wordTick, setWordTick] = useState(0);
  // レベルの記録（新しい保存場所。今までの進み具合は読むだけ）
  const [levelMap, setLevelMap] = useState<LevelMap>(() => loadLevelMap(uid));
  // 「すべて」の下の小さな行で開くもの（ワードのクイズの範囲・意味あてクイズ）
  const [wordPanel, setWordPanel] = useState<"range" | "meaning" | null>(null);

  /** その他サービスでクリアしたレベル（新しい記録＋今までのセットからの引きつぎ。「済」は全部クリア） */
  const serviceCleared = (id: string) =>
    clearedLevels(levelMap[serviceLevelKey(id)], legacyClearedLevels(svcProgressMap[id], serviceBankIds(id)), passedServices.includes(id));

  /** レベル1回の結果を残す。レベル1〜10が全部そろったら「済」（今までと同じ「済」の記録にも足す） */
  const recordLevel = (key: string, level: number, right: number, total: number, before: number[], onAll: () => void) => {
    const next = recordLevelRun(levelMap[key], level, right, total);
    const map = { ...levelMap, [key]: next };
    setLevelMap(map);
    saveLevelMap(uid, map);
    const after = Array.from(new Set([...before, ...next.cleared]));
    if (!allLevelsCleared(before) && allLevelsCleared(after)) {
      onAll();
      notify(`レベル${LEVEL_COUNT}までクリア！「済」が付きました`);
    }
  };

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

  const isPassedMaterial = (m: ProductTrainingMaterial) => isMaterialPassed(m, passedIds, progressMap[m.productId], levelMap[m.productId]);
  const productCleared = (m: ProductTrainingMaterial) => materialClearedLevels(m, passedIds, progressMap[m.productId], levelMap[m.productId]);
  const weakCount = useMemo(() => loadWeak(uid).filter((id) => WORDS_BY_ID[id]).length, [uid, wordTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const [mixLen, setMixLen] = useState<MixLen>(() => loadMixLen(uid));
  const pickMixLen = (n: MixLen) => {
    setMixLen(n);
    saveMixLen(uid, n);
  };
  const mixBest = useMemo(() => loadMixBest(uid, mixLen), [uid, mixLen, mixOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const startWords = (range: { product?: string; category?: WordCategory; field?: ServiceCategory; weak?: boolean }) => {
    if (range.weak) {
      const pool = loadWeak(uid).map((id) => WORDS_BY_ID[id]).filter((w): w is Word => Boolean(w));
      if (pool.length > 0) setWordRun({ pool, key: "weak", label: "苦手のワード", weak: true });
      return;
    }
    // ワードの画面で選んだジャンル：そのジャンルの商材に出てくる言葉
    const inField = range.field && !range.product ? new Set(FIELD_PRODUCTS[range.field]) : null;
    const pool = WORDS.filter(
      (w) =>
        (!range.category || w.category === range.category) &&
        (!range.product || (w.products ?? []).includes(range.product)) &&
        (!inField || (w.products ?? []).some((id) => inField.has(id))),
    );
    const name = range.product ? TRAINING_MATERIALS_BY_ID[range.product]?.productName ?? "" : "";
    const usePool = pool.length >= 4;
    setWordRun({
      pool: usePool ? pool : WORDS,
      key: !usePool ? "all" : range.product ? `p:${range.product}` : inField && range.field ? `f:${range.field}` : range.category ? `c:${range.category}` : "all",
      label: !usePool ? "すべてのワード" : range.product ? name : inField && range.field ? `${range.field}の言葉` : range.category ? range.category : "すべてのワード",
    });
  };

  // 資料の入口から来たとき：その商材・サービス・ワードのクイズをすぐ開く
  const handled = useRef(0);
  useEffect(() => {
    if (!request || request.n === handled.current) return;
    handled.current = request.n;
    setMixOpen(false);
    if (request.kind === "meaning") {
      setOpenProduct(null);
      setOpenService(null);
      setWordRun(null);
      setField("すべて");
      setWordPanel("meaning");
      window.setTimeout(() => document.getElementById("tr-meaning-quiz")?.scrollIntoView({ block: "center" }), 80);
      return;
    }
    if (request.kind === "product") {
      setOpenService(null);
      setWordRun(null);
      setOpenProduct(TRAINING_MATERIALS_BY_ID[request.id] ? request.id : null);
    } else if (request.kind === "service") {
      setOpenProduct(null);
      setWordRun(null);
      setOpenService({ kind: request.serviceKind, id: request.id });
    } else {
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
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-28 pt-3">
        <TrViewMark kind="detail" />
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
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-28 pt-3">
        <TrViewMark kind="detail" />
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

  if (openProduct && TRAINING_MATERIALS_BY_ID[openProduct] && hasQuizBank(openProduct)) {
    const m = TRAINING_MATERIALS_BY_ID[openProduct];
    const cleared = productCleared(m);
    return (
      <div id="quiz-top" className="tr-scope tr-view-in flex flex-1 scroll-mt-28 flex-col">
        <ProductLevelView
          key={m.productId}
          material={m}
          cleared={cleared}
          record={levelMap[m.productId]}
          onRecord={(level, right, total) => recordLevel(m.productId, level, right, total, cleared, () => markProductPassed(m.productId))}
          onBack={() => setOpenProduct(null)}
          onOpenStudy={() => onOpenStudy(m.productId)}
        />
        <Toast message={toast} />
      </div>
    );
  }

  if (openProduct && TRAINING_MATERIALS_BY_ID[openProduct]) {
    const m = TRAINING_MATERIALS_BY_ID[openProduct];
    return (
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-28 pt-3">
        <TrViewMark kind="detail" />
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
    if ((topic || item) && hasServiceBank((topic?.id ?? item?.id) as string)) {
      const id = (topic?.id ?? item?.id) as string;
      const cleared = serviceCleared(id);
      return (
        <div id="quiz-top" className="tr-scope tr-view-in flex flex-1 scroll-mt-28 flex-col">
          <ServiceLevelView
            key={id}
            id={id}
            name={(item?.name ?? topic?.title) as string}
            fieldName={item ? item.category : topic ? `まず基礎 ・ ${topic.category}` : ""}
            cleared={cleared}
            record={levelMap[serviceLevelKey(id)]}
            onRecord={(level, right, total) => recordLevel(serviceLevelKey(id), level, right, total, cleared, () => markServicePassed(id))}
            onBack={() => setOpenService(null)}
            onReadAgain={() => onOpenService(openService.kind, id)}
          />
          <Toast message={toast} />
        </div>
      );
    }
    if ((topic || item) && quizzes.length > 0) {
      const id = (topic?.id ?? item?.id) as string;
      return (
        <div id="quiz-top" className="tr-scope tr-view-in mx-auto max-w-6xl scroll-mt-28 space-y-4 pt-3 pb-24">
          <TrViewMark kind="detail" />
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
                <p className="mt-0.5 text-[13px] text-sub">{quizzes.length}問・全問正解で「済」</p>
              </div>
              {passedServices.includes(id) && <DoneStamp size={48} />}
            </div>
            <ReadAgain onClick={() => onOpenService(openService.kind, id)} />
          </header>
          <section className="rounded-[22px] bg-surface px-5 py-6 shadow-card sm:px-8 md:px-11 md:py-8">
            <ServiceQuizBox key={id} quizzes={quizzes} passed={passedServices.includes(id)} onPassed={() => markServicePassed(id)} />
            <Toast message={toast} />
          </section>
        </div>
      );
    }
  }

  if (wordRun) {
    return (
      <div id="quiz-top" className="tr-scope tr-view-in scroll-mt-28 pt-3">
        <TrViewMark kind="detail" />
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

  const share = mixShares(mixLen);
  const startButton = (
    <div className="text-center">
      <button
        type="button"
        onClick={() => setMixOpen(true)}
        className="flex min-h-[64px] w-full items-center justify-center rounded-full bg-sim-accent px-6 text-[17px] font-bold text-sim-bg shadow-[0_12px_24px_-12px_var(--color-sim-accent)] motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
      >
        ごちゃまぜクイズをはじめる
      </button>
      <p className="mt-2.5 text-[13px] text-sim-sub">
        自己ベスト（{mixLen}問）：{mixBest !== undefined ? `${mixBest}/${mixLen}` : "まだありません"}
      </p>
    </div>
  );

  const smallRow = "flex min-h-[52px] w-full items-center gap-3 px-4 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg/60 disabled:opacity-50";
  return (
    <div id="quiz-top" className="tr-scope flex flex-1 scroll-mt-28 flex-col">
      <div className="mx-auto w-full max-w-[1600px] space-y-5 pt-3 trl:pt-2 md:px-2 lg:pt-4">
        {tabs && <div className="hidden border-b border-sim-line trl:block">{tabs}</div>}
        <TrFieldTiles value={field} onChange={setField} />
        {field === "すべて" ? (
          /* 「すべて」は、ごちゃまぜなんでもクイズと「はじめる」だけ（商材の一覧は出さない。iPad・PC は中央に） */
          <div key="all" className="gurupo-drop-reveal mx-auto w-full max-w-[520px] space-y-5 pb-6">
            <TrHero
              label="クイズ"
              title="ごちゃまぜ"
              titleSub="なんでもクイズ"
              big={mixLen}
              unit="問"
              lines={["勉強・その他サービス・ワードからまぜて出します。"]}
              extra={
                <div className="mt-3 flex justify-center">
                  <LenPicker value={mixLen} onPick={pickMixLen} />
                </div>
              }
              stats={[
                { label: "勉強", value: share.product, unit: "問" },
                { label: "その他サービス", value: share.service, unit: "問" },
                { label: "ワード", value: share.word, unit: "問" },
              ]}
            />
            {startButton}
            <ul className="divide-y divide-sim-line overflow-hidden rounded-[18px] border border-sim-line bg-sim-bg">
              <li>
                <button type="button" aria-expanded={wordPanel === "range"} onClick={() => setWordPanel(wordPanel === "range" ? null : "range")} className={smallRow}>
                  <span className="min-w-0 flex-1 text-[15px] text-sim-ink">ワードのクイズ</span>
                  <span className="shrink-0 text-[13px] text-sim-sub">範囲を選ぶ</span>
                  <ChevronRight className={`h-5 w-5 shrink-0 text-sim-sub ${wordPanel === "range" ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>
              </li>
              <li>
                <button type="button" aria-expanded={wordPanel === "meaning"} onClick={() => setWordPanel(wordPanel === "meaning" ? null : "meaning")} className={smallRow}>
                  <span className="min-w-0 flex-1 text-[15px] text-sim-ink">意味あてクイズ</span>
                  <span className="shrink-0 text-[13px] text-sim-sub">4つから選ぶ</span>
                  <ChevronRight className={`h-5 w-5 shrink-0 text-sim-sub ${wordPanel === "meaning" ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>
              </li>
              <li>
                <button type="button" onClick={() => startWords({ weak: true })} disabled={weakCount === 0} className={smallRow}>
                  <span className="min-w-0 flex-1 text-[15px] text-sim-ink">苦手</span>
                  <span className="shrink-0 text-[13px] text-sim-sub tabular-nums">{weakCount}語</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-sim-sub" aria-hidden="true" />
                </button>
              </li>
            </ul>
            {wordPanel === "range" && <WordsSection uid={uid} tick={wordTick} onStart={startWords} />}
            {wordPanel === "meaning" && (
              <div id="tr-meaning-quiz" className="scroll-mt-28">
                <WordQuiz />
              </div>
            )}
          </div>
        ) : (
          <div key={field} className="gurupo-drop-reveal space-y-7 pb-6">
            <FieldQuizzes
              uid={uid}
              field={field}
              passedOf={isPassedMaterial}
              clearedOf={productCleared}
              passedServices={passedServices}
              serviceCleared={serviceCleared}
              onOpenProduct={setOpenProduct}
              onOpenService={(kind, id) => setOpenService({ kind, id })}
            />
          </div>
        )}
      </div>
      <Toast message={toast} />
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

/* ───────── 分野ごとのクイズの一覧（勉強の商材・その他サービス） ───────── */

function FieldQuizzes({
  uid,
  field,
  passedOf,
  clearedOf,
  passedServices,
  serviceCleared,
  onOpenProduct,
  onOpenService,
}: {
  uid: string;
  field: ServiceCategory;
  passedOf: (m: ProductTrainingMaterial) => boolean;
  /** 勉強の商材でクリアしたレベル */
  clearedOf: (m: ProductTrainingMaterial) => number[];
  passedServices: string[];
  /** その他サービスでクリアしたレベル */
  serviceCleared: (id: string) => number[];
  onOpenProduct: (id: string) => void;
  onOpenService: (kind: "topic" | "item", id: string) => void;
}) {
  const materials = TRAINING_MATERIALS.filter((m) => m.genre === field).sort((a, b) => Number(!!b.isGenreOverview) - Number(!!a.isGenreOverview));
  const topics = QUIZ_TOPICS.filter((t) => t.category === field);
  const items = SERVICE_ITEMS.filter((x) => x.category === field);
  if (materials.length + topics.length + items.length === 0) return null;
  const genreLen = loadMixLen(uid, "genre");

  // 右の数字は「◯ / 10 レベル」（クリアしたレベルの数）
  const levelRow = (cleared: number[]) => ({
    sub: "1回10問 ・ 全10レベル",
    progress: { pct: (cleared.length / LEVEL_COUNT) * 100, label: `${cleared.length} / ${LEVEL_COUNT} レベル` },
  });
  const plainRow = (count: number, passed: boolean) => ({ sub: `${count}問`, progress: { pct: passed ? 100 : 0, label: passed ? "全問正解" : "まだ" } });

  return (
    <TrSection
      title={`${field}のクイズ`}
      sub={`${materials.length > 0 ? "商材の理解度クイズ" : "その他サービスのクイズ"} ・ 全問正解で「済」`}
      icon={fieldIcon(field)}
    >
      <ul className={TR_GRID}>
        {materials.map((m) => {
          const passed = passedOf(m);
          if (m.isGenreOverview) {
            const best = loadMixBest(uid, genreLen, m.genre);
            return (
              <li key={m.productId} className="min-w-0">
                <TrItemCard
                  mark={
                    <TrMarkBox>
                      <Star className="h-6 w-6 fill-current" strokeWidth={0} />
                    </TrMarkBox>
                  }
                  title="ジャンルまとめクイズ"
                  sub={`${MIX_LENGTHS.join("・")}問から選ぶ`}
                  progress={{
                    pct: best !== undefined ? (best / genreLen) * 100 : 0,
                    label: best !== undefined ? `自己ベスト ${best}/${genreLen}` : "自己ベストなし",
                  }}
                  right={passed ? <TrDone /> : undefined}
                  onClick={() => onOpenProduct(m.productId)}
                />
              </li>
            );
          }
          const count = quizIdsFor(m).length;
          const row = hasQuizBank(m.productId) ? levelRow(clearedOf(m)) : plainRow(count, passed);
          return (
            <li key={m.productId} className="min-w-0">
              <TrItemCard
                mark={<TrMark domain={materialDomain(m)} fallback={initialOf(m.productName)} />}
                title={m.productName}
                sub={row.sub}
                progress={row.progress}
                right={passed ? <TrDone /> : undefined}
                onClick={() => onOpenProduct(m.productId)}
              />
            </li>
          );
        })}
        {topics.length + items.length > 0 && materials.length > 0 && (
          <li className="col-span-full px-1 pt-1 text-[13px] text-sim-sub">その他サービス（まず基礎とサービス1つずつ）</li>
        )}
        {topics.map((t) => {
          const passed = passedServices.includes(t.id);
          const row = hasServiceBank(t.id) ? levelRow(serviceCleared(t.id)) : plainRow(SERVICE_DEEP[t.id]?.quizzes.length ?? 0, passed);
          return (
            <li key={t.id} className="min-w-0">
              <TrItemCard
                mark={
                  <TrMarkBox>
                    <Star className="h-6 w-6 fill-current" strokeWidth={0} />
                  </TrMarkBox>
                }
                title={t.title}
                sub={`まず基礎 ・ ${row.sub}`}
                progress={row.progress}
                right={passed ? <TrDone /> : undefined}
                onClick={() => onOpenService("topic", t.id)}
              />
            </li>
          );
        })}
        {items.map((x) => {
          const passed = passedServices.includes(x.id);
          const row = hasServiceBank(x.id) ? levelRow(serviceCleared(x.id)) : plainRow(x.quizzes.length, passed);
          return (
            <li key={x.id} className="min-w-0">
              <TrItemCard
                mark={<TrMark domain={SERVICE_ITEM_DOMAINS[x.id]} fallback={x.mark} />}
                title={x.name}
                sub={row.sub}
                progress={row.progress}
                right={passed ? <TrDone /> : undefined}
                onClick={() => onOpenService("item", x.id)}
              />
            </li>
          );
        })}
      </ul>
    </TrSection>
  );
}

/** 問題数の選択（20・50・100）。max より多い数は選べない */
function LenPicker({ value, onPick, max }: { value: MixLen; onPick: (n: MixLen) => void; max?: number }) {
  return (
    <div role="radiogroup" aria-label="問題数" className="inline-grid grid-cols-3 gap-1 rounded-full bg-sim-seg p-1">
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
            className={`flex min-h-[44px] min-w-[76px] items-center justify-center rounded-full px-3 text-[15px] tabular-nums transition-none [-webkit-tap-highlight-color:transparent] disabled:opacity-40 ${
              value === n ? "bg-sim-bg font-bold text-sim-ink" : "text-sim-ink"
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

type LevelViewProps = {
  cleared: number[];
  record: LevelRecord | undefined;
  onRecord: (level: number, right: number, total: number) => void;
  onBack: () => void;
};

/** 勉強の商材のレベルのクイズ。問題集は開いたときに読み込む（読めなかったときは問題なしで道だけ出す） */
function ProductLevelView({ material, onOpenStudy, ...rest }: LevelViewProps & { material: ProductTrainingMaterial; onOpenStudy: () => void }) {
  const bank = useQuizBank(material.productId);
  const stock = useQuizStock(material.productId);
  const questions = useMemo(() => withStock(bank === undefined ? [] : bank, stock), [bank, stock]);
  return <LevelQuizView name={material.productName} fieldName={material.genre} questions={questions} onReadAgain={onOpenStudy} {...rest} />;
}

/** その他サービス（まず基礎・サービス1つずつ）のレベルのクイズ */
function ServiceLevelView({
  id,
  name,
  fieldName,
  onReadAgain,
  ...rest
}: LevelViewProps & { id: string; name: string; fieldName: string; onReadAgain: () => void }) {
  const bank = useServiceBank(id);
  const stock = useQuizStock(`svc-${id}`);
  const questions = useMemo(() => withStock(bank === undefined ? [] : bank, stock), [bank, stock]);
  return <LevelQuizView name={name} fieldName={fieldName} questions={questions} onReadAgain={onReadAgain} {...rest} />;
}

/** 一覧に出す「◯問・正解 x/90」 */
/* ───────── ワード ───────── */

function WordsSection({
  uid,
  tick,
  onStart,
}: {
  uid: string;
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
    <>
      <section className={`${TR_ITEM} p-4 md:p-5`}>
        <p className="text-[13px] leading-relaxed text-sim-sub">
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
            {STUDY_FIELDS.map((g) => {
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
        <div className="mt-3">
          <button
            type="button"
            onClick={() => onStart({ product: product || undefined, category: category ?? undefined })}
            disabled={pool.length < 4}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-full bg-sim-accent px-4 text-[15px] font-bold text-sim-bg disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Play className="h-4 w-4" />
            挑戦する
          </button>
        </div>
      </section>
    </>
  );
}

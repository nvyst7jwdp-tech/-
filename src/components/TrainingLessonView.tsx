import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, Calculator, Check, ChevronLeft, ChevronRight, ClipboardList, HelpCircle, Lightbulb, ListChecks, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TrainingCheatSheet } from "./TrainingCheatSheet";
import { formatCheckedDate, getFieldSheet } from "../data/trainingField";
import { ModalPortal } from "./ModalPortal";
import { Burst, DoneStamp } from "./TrainingFun";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import { buildTrainingLesson } from "../data/trainingLessons";
import { useTrainingDeck } from "../data/trainingDecks";
import type { TrainingDeck } from "../data/trainingDeckTypes";
import type { Chapter, TrainingLesson } from "../data/trainingLessonTypes";
import { ChapterDocCards, DOC_CARD } from "./TrainingChapterDoc";
import { QUIZ_BANK_SIZE, hasQuizBank } from "../data/quizBank";
import { useTrainingVisualSlides } from "./TrainingVisualSlide";
import { usesQuizSets } from "../lib/quizProgress";
import { TrBar, TrBottomBar, TrTabs, fieldIcon } from "./TrainingKit";
import { CHAPTER_ART_SIZE, chapterArtSrc } from "../data/trainingChapterArt";
import { studyFieldOf } from "../data/studyFields";
import { addReadChapter, loadReadChapters, nextUnreadIndex, saveReadChapters } from "../lib/trainingRead";
import { canSimulate } from "../data/simCategories";
import { requestSim } from "../lib/simRequest";
import { ServiceLesson } from "./TrainingServices";
import type { ServiceTopic } from "../data/trainingServices";

// チェックリストの記録は端末の localStorage にユーザーごとに保存する（サーバー保存はしない）
const CHECKS_STORAGE_KEY = "gurupo_training_checks_v1";
const checksKey = (uid: string) => `${CHECKS_STORAGE_KEY}:${uid}`;

function loadChecks(uid: string): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(checksKey(uid));
    if (raw) return JSON.parse(raw) as Record<string, string[]>;
  } catch {
    // ignore storage/parse errors
  }
  return {};
}

// 実践チェック欄はチェックリストだけ。クイズは研修タブの「クイズ」に移した（利用者の依頼）
/** 章の一覧と資料を切り替えたら、いちばん上から見せる（スクロールするのは AppShell の内側の容器） */
function scrollTop() {
  document.querySelector<HTMLElement>(".gurupo-app-scroll")?.scrollTo({ top: 0 });
}
const pad2 = (n: number) => String(n).padStart(2, "0");
const AUDIENCE_NAME = { store: "お店に見せる", sales: "営業用", both: "お店・営業" } as const;

interface PanelProps {
  lesson: TrainingLesson;
  checked: string[];
  onToggle: (itemId: string) => void;
  activeChapterId: string;
  chapterNo: (id: string) => number;
  onGoChapter: (id: string) => void;
}

/** 実践チェック欄の中身（PCの右の欄とスマホの引き出しで共通） */
function PracticeBody(p: PanelProps) {
  return (
    <div className="space-y-3">
        <div key="checklist" className="tr-pane space-y-3">
          {/* できた数は上に固定（下の項目をチェックしても見える） */}
          <div className="sticky top-0 z-10 -mx-1 bg-surface px-1 pb-1">
            <ChecklistHeader done={p.lesson.practice.checklist.filter((it) => p.checked.includes(it.id)).length} total={p.lesson.practice.checklist.length} />
          </div>
          <ul className="space-y-2">
            {p.lesson.practice.checklist.map((item, idx) => {
              const on = p.checked.includes(item.id);
              const related = item.relatedChapterId === p.activeChapterId;
              return (
                <li
                  key={item.id}
                  data-related={related ? "true" : undefined}
                  style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
                  className={`sd-item rounded-card border-2 transition-colors ${
                    on
                      ? "border-success/50 bg-success-soft"
                      : related
                        ? "border-main/50 bg-main-soft"
                        : "border-line bg-surface"
                  }`}
                >
                  <div className="flex items-center">
                  <label className="flex min-h-[60px] min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 pl-3 pr-2">
                    <input type="checkbox" checked={on} onChange={() => p.onToggle(item.id)} className="peer sr-only" />
                    {/* 丸いチェック。押すと線を描くように ✓ が出る（SVG の線。transform は使わない） */}
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${
                        on ? "border-success bg-success text-white" : "border-line-strong bg-surface text-sub"
                      }`}
                    >
                      {on ? (
                        <svg key="on" viewBox="0 0 24 24" className="gurupo-check h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      ) : (
                        <span className="text-xs font-bold">{idx + 1}</span>
                      )}
                    </span>
                    <span className={`min-w-0 flex-1 text-[15px] leading-snug ${on ? "font-semibold text-success-text" : "text-ink"}`}>
                      {item.label}
                    </span>
                  </label>
                  {item.relatedChapterId && (
                    <button
                      type="button"
                      onClick={() => p.onGoChapter(item.relatedChapterId as string)}
                      aria-label={`章${p.chapterNo(item.relatedChapterId)}を読む`}
                      className="mr-2 inline-flex min-h-[44px] shrink-0 items-center gap-0.5 rounded-full border border-main/30 bg-surface px-2.5 text-xs font-semibold text-main-text hover:bg-main-soft"
                    >
                      章{p.chapterNo(item.relatedChapterId)}
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
    </div>
  );
}

/** チェックリストの上：できた数・バー・全部できたら花火と「完了」スタンプ */
function ChecklistHeader({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const all = total > 0 && done === total;
  return (
    <div className={`relative overflow-hidden rounded-card p-3.5 ${all ? "bg-success-soft" : "bg-accent text-white"}`}>
      <div className="flex items-center gap-3">
        {all ? (
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            <Burst />
            <DoneStamp label="完了" size={56} />
          </div>
        ) : (
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full bg-white/15 leading-none">
            <span key={done} className="tr-pop text-xl font-bold">{done}</span>
            <span className="mt-0.5 text-[10px] text-white/75">/ {total}</span>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold ${all ? "text-success-text" : ""}`}>
            {all ? "全部できました！おつかれさまです" : done === 0 ? "商談の前に、できたことにチェック" : `あと ${total - done} つで完了`}
          </p>
          <div className={`mt-2 h-2.5 overflow-hidden rounded-full ${all ? "bg-success/20" : "bg-white/20"}`} aria-hidden="true">
            <div className={`tr-bar h-full rounded-full ${all ? "bg-success" : "bg-white"}`} style={{ width: `${Math.max(pct, 3)}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

type AudienceFilter = "all" | "store" | "sales";
const AUDIENCE_OPTIONS: { id: AudienceFilter; label: string }[] = [
  { id: "all", label: "すべて" },
  { id: "store", label: "お店に見せる" },
  { id: "sales", label: "営業用" },
];

const AUDIENCE_TABS = AUDIENCE_OPTIONS.map((o) => ({ key: o.id, label: o.label }));

type LessonViewProps = {
  uid: string;
  material: ProductTrainingMaterial;
  onBack: () => void;
  /** まとめの章の「理解度クイズ」から、研修タブの「クイズ」でこの商材のクイズを開く */
  onOpenQuiz?: () => void;
  /** 区切りの保存（実践チェックをすべて完了など）を知らせる */
  onNotify?: (message: string) => void;
  /** 開いたらこの章へ（メニューの「金額の確認日」から） */
  jumpTo?: { chapterId: string; n: number } | null;
  /** 章のあとに出すもの（この商材のワードへの入口） */
  footer?: ReactNode;
  /** ジャンルまとめだけ：そのジャンルの「まず基礎」。章の一覧の先頭に章として並べる（中身はその他サービスのまま） */
  basics?: { topics: ServiceTopic[]; passed: string[]; onQuiz: (topicId: string) => void; onOpenWord: (wordId: string) => void };
};

/** 「まず基礎」を章として並べるときの章の id（読んだ章の記録にもこの id で残す） */
const BASICS_PREFIX = "basics:";
const isBasicsChapter = (c: { id: string }) => c.id.startsWith(BASICS_PREFIX);

/** 資料型の研修スライドがある商材は、その資料を読み込んでから開く（読み込み中は短い案内だけ出す） */
export function TrainingLessonView(props: LessonViewProps) {
  const deck = useTrainingDeck(props.material.productId);
  if (deck === null) {
    return (
      <div role="status" className="flex min-h-[40vh] items-center justify-center text-sm text-sub">
        資料を読み込んでいます…
      </div>
    );
  }
  return <LessonBody key={props.material.productId} {...props} deck={deck} />;
}

function LessonBody({
  uid,
  material,
  onBack,
  onNotify,
  onOpenQuiz,
  jumpTo,
  footer,
  deck,
  basics,
}: LessonViewProps & { deck: TrainingDeck | undefined }) {
  const lesson = useMemo(() => buildTrainingLesson(material, deck), [material, deck]);
  const visualSlides = useTrainingVisualSlides(material.productId);
  // 資料型の研修スライドは「お店に見せる／営業用」で章をしぼれる（だれにでも出す章は両方に出る）
  const hasAudience = lesson.chapters.some((c) => c.audience === "store" || c.audience === "sales");
  const [audience, setAudience] = useState<AudienceFilter>("all");
  // ジャンルまとめ：「まず基礎」を先に、そのあと今までの章（しぼりこみに関係なく出す）
  const basicsChapters = useMemo<Chapter[]>(
    () =>
      (basics?.topics ?? []).map((t) => ({
        id: `${BASICS_PREFIX}${t.id}`,
        kind: "overview" as const,
        title: t.title,
        shortLabel: "まず基礎",
        conclusion: t.summary,
        blocks: [],
      })),
    [basics?.topics],
  );
  const allChapters = useMemo(() => [...basicsChapters, ...lesson.chapters], [basicsChapters, lesson.chapters]);
  const chapters = useMemo(
    () =>
      audience === "all"
        ? allChapters
        : allChapters.filter((c) => isBasicsChapter(c) || !c.audience || c.audience === "both" || c.audience === audience),
    [allChapters, audience],
  );
  const total = chapters.length;

  // 開いている章（null＝章の一覧）
  const [openId, setOpenId] = useState<string | null>(null);
  const openIdx = openId ? chapters.findIndex((c) => c.id === openId) : -1;
  const open = openIdx >= 0 ? chapters[openIdx] : null;
  useLayoutEffect(() => {
    scrollTop();
  }, [openId]);

  // 読んだ章（端末にユーザーごとに保存）
  const [readMap, setReadMap] = useState(() => loadReadChapters(uid));
  const read = useMemo(() => readMap[material.productId] ?? [], [readMap, material.productId]);
  const markRead = useCallback(
    (chapterId: string) => {
      setReadMap((prev) => {
        const next = addReadChapter(prev, material.productId, chapterId);
        if (next !== prev) saveReadChapters(uid, next);
        return next;
      });
    },
    [uid, material.productId],
  );
  const readCount = chapters.filter((c) => read.includes(c.id)).length;
  const nextIdx = nextUnreadIndex(
    chapters.map((c) => c.id),
    read,
  );

  const [practiceOpen, setPracticeOpen] = useState(false);
  const [allChecks, setAllChecks] = useState<Record<string, string[]>>(() => loadChecks(uid));
  const checked = allChecks[material.productId] ?? [];
  const checkTotal = lesson.practice.checklist.length;
  const checkDone = lesson.practice.checklist.filter((i) => checked.includes(i.id)).length;

  const toggleCheck = (itemId: string) => {
    // 最後の1つにチェックを付けたときだけ知らせる（外したときは出さない）
    if (checkTotal > 0 && !checked.includes(itemId) && checkDone === checkTotal - 1) {
      onNotify?.("実践チェックをすべて完了しました（保存済み）");
    }
    setAllChecks((prev) => {
      const cur = prev[material.productId] ?? [];
      const next = cur.includes(itemId) ? cur.filter((x) => x !== itemId) : [...cur, itemId];
      const all = { ...prev, [material.productId]: next };
      try {
        localStorage.setItem(checksKey(uid), JSON.stringify(all));
      } catch {
        // ignore storage errors
      }
      return all;
    });
  };

  // 実践チェックの「章N」は、しぼりこみに関係なく資料の中の番号で出す
  const chapterNo = (id: string) => allChapters.findIndex((c) => c.id === id) + 1;
  // クイズは研修タブの「クイズ」で解く。ここでは入口に出す問題の数だけ使う
  const quizCount = hasQuizBank(material.productId) ? QUIZ_BANK_SIZE : (lesson.quizzes?.length ?? 0) || material.quizzes.length;

  /** その章を開く（しぼりこみで隠れている章なら「すべて」に戻す） */
  const openChapter = useCallback(
    (id: string) => {
      if (!allChapters.some((c) => c.id === id)) return;
      if (!chapters.some((c) => c.id === id)) setAudience("all");
      setOpenId(id);
    },
    [allChapters, chapters],
  );

  // メニューの「金額の確認日」から来たとき、その表のある章を開く
  const jumpedRef = useRef(0);
  useEffect(() => {
    if (!jumpTo || jumpTo.n === jumpedRef.current) return;
    jumpedRef.current = jumpTo.n;
    openChapter(jumpTo.chapterId);
  }, [jumpTo, openChapter]);

  // 実践チェックが開いている間は Esc で閉じる
  useEffect(() => {
    if (!practiceOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPracticeOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [practiceOpen]);

  const panelProps: PanelProps = {
    lesson,
    checked,
    onToggle: toggleCheck,
    activeChapterId: openId ?? "",
    chapterNo,
    onGoChapter: (id) => {
      setPracticeOpen(false);
      openChapter(id);
    },
  };

  // 1枚カンペ（現場用）。ジャンルのまとめにはカンペが無いので、入口も確認日も出さない
  const [sheetOpen, setSheetOpen] = useState(false);
  const fieldSheet = useMemo(() => getFieldSheet(material.productId), [material.productId]);
  // 資料型があるときは、その出典を公式で確かめた日のうち新しいほう（料金表の日付が無い商材でも「未確認」にしない）
  const deckDate = deck?.sources.reduce<string | null>((max, s) => (!max || s.checkedDate > max ? s.checkedDate : max), null) ?? null;
  const priceDate = fieldSheet?.priceCheckedDate ?? deckDate;
  const sheetButton = fieldSheet && (
    <button
      type="button"
      onClick={() => setSheetOpen(true)}
      className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-3 text-[14px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
    >
      <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
      カンペ
    </button>
  );

  const audienceTabs = hasAudience ? (
    <TrTabs items={AUDIENCE_TABS} value={audience} onChange={setAudience} label="見せる相手で章をしぼる" />
  ) : null;

  const quizSub = material.isGenreOverview
    ? "20・50・100問から選ぶ"
    : usesQuizSets(quizCount)
      ? `${quizCount}問 ・ 1回10問のレベル`
      : `${quizCount}問`;
  const quizLabel = material.isGenreOverview ? "ジャンルまとめクイズ" : "この商材のクイズ";
  const field = studyFieldOf(material.productId);
  const FallbackIcon: LucideIcon = (field ? fieldIcon(field) : BookOpen) as LucideIcon;
  const canSim = canSimulate(material.productId);

  /** 「読んだ・つぎへ」：今の章を読んだにして次の章へ。最後の章は章の一覧へ戻る */
  const readAndNext = () => {
    if (!open) return;
    markRead(open.id);
    const next = chapters[openIdx + 1];
    setOpenId(next ? next.id : null);
  };

  const overlays = (
    <>
      {sheetOpen && (
        <TrainingCheatSheet
          productId={material.productId}
          uid={uid}
          onClose={() => setSheetOpen(false)}
          onLearnMore={() => setSheetOpen(false)}
          inTraining
        />
      )}
      {/* 実践チェック：下からの画面。body 直下に出す（下部ナビより前に出すため）。動きは opacity と位置だけ（index.css に transform を足さない） */}
      {practiceOpen && (
        <ModalPortal>
          <div>
            <button
              type="button"
              aria-label="実践チェックを閉じる"
              onClick={() => setPracticeOpen(false)}
              className="tr-backdrop fixed inset-0 z-40 bg-[rgba(42,31,23,0.42)]"
            />
            <section
              id="practice-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="実践チェック"
              className="tr-sheet tr-scope tr-theme fixed inset-x-0 top-[max(env(safe-area-inset-top),6px)] bottom-0 z-50 mx-auto flex w-full max-w-md flex-col overflow-hidden rounded-t-[22px] border border-line bg-surface shadow-[0_-8px_24px_rgba(42,31,23,0.25)] pb-[max(env(safe-area-inset-bottom),12px)]"
            >
              <div className="mx-auto mt-1.5 h-[5px] w-11 shrink-0 rounded-[3px] bg-line-strong opacity-60" />
              <div className="flex shrink-0 items-center justify-between px-4 pb-1.5 pt-0.5">
                <h4 className="text-[18px] font-bold text-ink">
                  実践チェック <span className="ml-1 text-xs font-semibold text-sub">{checkDone} / {checkTotal}</span>
                </h4>
                <button
                  type="button"
                  aria-label="閉じる"
                  onClick={() => setPracticeOpen(false)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
                <PracticeBody {...panelProps} />
              </div>
            </section>
          </div>
        </ModalPortal>
      )}
    </>
  );

  // ───────── 章を開いた資料 ─────────
  if (open) {
    const next = chapters[openIdx + 1];
    // 「前の章」は読んだ印を変えない（開くだけ）。最初の章では出さない
    const prev = openIdx > 0 ? chapters[openIdx - 1] : null;
    const openTopic = isBasicsChapter(open) ? basics?.topics.find((t) => `${BASICS_PREFIX}${t.id}` === open.id) : undefined;
    return (
      <div className="gurupo-lesson-wide flex flex-1 flex-col">
        {overlays}
        <header className="sticky -top-2 z-20 -mx-3 -mt-2 border-b border-sim-line bg-sim-bg trl:static">
          <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-1 px-1 pt-1.5 md:px-3">
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="flex min-h-[44px] items-center justify-self-start rounded-full pr-3 text-[15px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
            >
              <ChevronLeft className="h-6 w-6 shrink-0" strokeWidth={2.2} aria-hidden="true" />
              章の一覧
            </button>
            <h2 className="truncate text-center text-[16px] font-bold text-sim-ink">{material.productName}</h2>
            <div className="flex justify-end">{sheetButton}</div>
          </div>
          <div
            className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 pb-2.5 md:px-5"
            role="progressbar"
            aria-label="章の進み具合"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={openIdx + 1}
          >
            <p className="shrink-0 text-[13px] text-sim-sub tabular-nums">
              章 <span className="font-bold text-sim-ink">{openIdx + 1}</span> / {total}
            </p>
            <TrBar pct={((openIdx + 1) / total) * 100} />
          </div>
        </header>

        {openTopic && basics ? (
          <div className="pt-4">
            <ServiceLesson
              embedded
              topic={openTopic}
              passed={basics.passed.includes(openTopic.id)}
              onQuiz={() => basics.onQuiz(openTopic.id)}
              onBack={() => setOpenId(null)}
              onOpen={() => undefined}
              onOpenWord={basics.onOpenWord}
            />
          </div>
        ) : (
          <article className="mx-auto w-full max-w-[1280px] pt-5 pb-6">
            <div className="px-1 pb-5 md:px-2">
              <p className="inline-flex min-h-[28px] items-center rounded-full bg-sim-seg px-3 py-1 text-[13px] text-sim-ink">
                <span className="sr-only">第{openIdx + 1}章　</span>
                <span aria-hidden="true" className="tabular-nums">{pad2(openIdx + 1)}</span>
                <span aria-hidden="true">・</span>
                {open.shortLabel}
                {open.audience ? `　／　${AUDIENCE_NAME[open.audience]}` : ""}
              </p>
              <h3 className="mt-3 text-[24px] font-bold leading-snug text-sim-ink md:text-[30px]">{open.title}</h3>
              {open.conclusion ? (
                <p className="mt-2 max-w-[44em] text-[15px] leading-[1.85] text-sim-sub">
                  <span className="sr-only">この章の結論：</span>
                  {open.conclusion}
                </p>
              ) : (
                open.lead && <p className="mt-2 max-w-[44em] text-[15px] leading-[1.85] text-sim-sub">{open.lead}</p>
              )}
              {open.kind === "plans" && fieldSheet && (
                <p className="mt-2 text-[12px] text-sim-sub">料金確認日：{formatCheckedDate(priceDate)}</p>
              )}
            </div>
            <ChapterDocCards chapter={open} material={material} visualSlides={visualSlides} sources={lesson.sources}>
              {/* まとめ：クイズと実践チェックの入口（クイズは研修タブの「クイズ」で解く） */}
              {open.kind === "summary" && ((quizCount > 0 && onOpenQuiz) || checkTotal > 0) && (
                <section className={`${DOC_CARD} trl:col-span-2 trp:col-span-2 lg:col-span-2`}>
                  <ul className="divide-y divide-sim-line">
                    {quizCount > 0 && onOpenQuiz && (
                      <li>
                        <EntryRow icon={HelpCircle} label={`${quizLabel}　クイズタブで挑戦`} sub={quizSub} onClick={onOpenQuiz} />
                      </li>
                    )}
                    {checkTotal > 0 && (
                      <li>
                        <EntryRow
                          icon={ListChecks}
                          label="実践チェック　できるようになったかを確かめる"
                          sub={`${checkDone} / ${checkTotal}`}
                          onClick={() => setPracticeOpen(true)}
                        />
                      </li>
                    )}
                  </ul>
                </section>
              )}
            </ChapterDocCards>
          </article>

        )}

        <TrBottomBar
          label={next ? "つぎの章" : "さいごの章"}
          sub={next ? `${pad2(openIdx + 2)} ${next.title}` : "読んだら章の一覧へ戻ります"}
          action={{ label: next ? "読んだ・つぎへ" : "読んだ・一覧へ", onClick: readAndNext }}
          back={prev ? { label: "前の章", onClick: () => setOpenId(prev.id) } : undefined}
        />
      </div>
    );
  }

  // ───────── 章の一覧（商材を開いた最初の画面） ─────────
  const nextChapter = nextIdx >= 0 ? chapters[nextIdx] : null;
  return (
    <div className="gurupo-lesson-wide -mx-3 -mt-2 -mb-4 flex flex-1 flex-col bg-sim-bg px-3 pt-2 pb-4">
      {overlays}
      <header className="sticky -top-2 z-20 -mx-3 -mt-2 border-b border-sim-line bg-sim-bg trl:static">
        <div className="mx-auto flex max-w-[1600px] items-center gap-1 px-1 pt-1.5 md:px-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="研修一覧へ戻る"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
          >
            <ChevronLeft className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
          </button>
          <h2 className="min-w-0 flex-1 truncate text-[17px] font-bold text-sim-ink">{material.productName} ガイド</h2>
        </div>
        {audienceTabs && <div className="mx-auto max-w-[1600px] px-3 md:px-5">{audienceTabs}</div>}
      </header>

      <div className="mx-auto w-full max-w-[1600px] px-1 md:px-2">
        <div className="flex items-center gap-3 pt-4 pb-2">
          <p className="shrink-0 text-[14px] text-sim-sub tabular-nums" aria-label={`読んだ章 ${readCount}、全部で ${total} 章`}>
            <span className="text-[20px] font-bold text-sim-ink">{readCount}</span> / {total} 章
          </p>
          <TrBar pct={total > 0 ? (readCount / total) * 100 : 0} />
          <p className="shrink-0 text-[12px] text-sim-sub">図と文で読む</p>
        </div>

        <ol className="grid grid-cols-1 gap-x-8 trl:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((c, i) => {
            const done = read.includes(c.id);
            const isNext = i === nextIdx;
            return (
              <li key={c.id} className="min-w-0 border-b border-sim-line">
                <button
                  type="button"
                  onClick={() => setOpenId(c.id)}
                  aria-current={isNext ? "step" : undefined}
                  className="flex min-h-[76px] w-full items-center gap-3 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg/60 trp:min-h-[94px] lg:min-h-[88px]"
                >
                  <ChapterArtTile chapter={c} Fallback={FallbackIcon} />
                  <span className="min-w-0 flex-1">
                    <span
                      className={`line-clamp-2 break-words text-[16px] leading-snug ${
                        done ? "text-sim-sub" : isNext ? "font-semibold text-sim-ink" : "text-sim-ink"
                      }`}
                    >
                      <span className="tabular-nums">{i + 1}. </span>
                      {c.title}
                    </span>
                    {isBasicsChapter(c) && !isNext && <span className="mt-0.5 block text-[12px] text-sim-sub">まず基礎</span>}
                    {isNext && <span className="mt-0.5 block text-[12px] text-sim-down">{isBasicsChapter(c) ? "まず基礎 ・ つぎはここ" : "つぎはここ"}</span>}
                    {done && <span className="sr-only">（読んだ）</span>}
                  </span>
                  {done ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sim-accent text-sim-bg" aria-hidden="true">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  ) : (
                    <ChevronRight className="h-5 w-5 shrink-0 text-sim-sub/70" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* 章のあと：クイズ・実践チェック・カンペ・試算（章と同じ形の行） */}
        <ul className="mt-6 grid grid-cols-1 gap-x-8 trl:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
          {quizCount > 0 && onOpenQuiz && (
            <li className="min-w-0 border-b border-sim-line">
              <EntryRow icon={HelpCircle} label={quizLabel} sub={`${quizSub} ・ クイズタブで挑戦`} onClick={onOpenQuiz} tile />
            </li>
          )}
          {checkTotal > 0 && (
            <li className="min-w-0 border-b border-sim-line">
              <EntryRow icon={ListChecks} label="実践チェック" sub={`${checkDone} / ${checkTotal}`} onClick={() => setPracticeOpen(true)} tile />
            </li>
          )}
          {fieldSheet && (
            <li className="min-w-0 border-b border-sim-line">
              <EntryRow
                icon={ClipboardList}
                label="カンペ"
                sub={`料金確認日：${formatCheckedDate(priceDate)}`}
                onClick={() => setSheetOpen(true)}
                tile
              />
            </li>
          )}
          {canSim && (
            <li className="min-w-0 border-b border-sim-line">
              <EntryRow icon={Calculator} label="試算する" sub="今の料金と比べる" onClick={() => requestSim(material.productId)} tile />
            </li>
          )}
        </ul>
        {footer && <div className="mt-6">{footer}</div>}
        <div className="h-6" />
      </div>

      {nextChapter ? (
        <TrBottomBar
          label="つぎはここ"
          sub={`${nextIdx + 1}. ${nextChapter.title}`}
          action={{ label: "読む", onClick: () => setOpenId(nextChapter.id) }}
        />
      ) : (
        total > 0 && (
          <TrBottomBar
            label="全部読みました"
            sub={quizCount > 0 && onOpenQuiz ? `${quizLabel} ・ ${quizSub}` : undefined}
            action={quizCount > 0 && onOpenQuiz ? { label: "クイズタブで挑戦", onClick: onOpenQuiz } : undefined}
          />
        )
      )}
    </div>
  );
}

/** 章の絵（左の角丸の四角）。絵のない章は生成りの面と分野のアイコン */
function ChapterArtTile({ chapter, Fallback }: { chapter: Chapter; Fallback: LucideIcon }) {
  // 「まず基礎」の章は絵を決めていないので、生成りの面と電球の印
  const basicsRow = isBasicsChapter(chapter);
  const src = basicsRow ? null : chapterArtSrc(chapter);
  const [failed, setFailed] = useState(false);
  return (
    <span
      className="flex h-[60px] w-[80px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-sim-seg text-sim-sub trp:h-[78px] trp:w-[104px] lg:h-[72px] lg:w-[96px]"
      aria-hidden="true"
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          width={CHAPTER_ART_SIZE.width}
          height={CHAPTER_ART_SIZE.height}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        basicsRow ? <Lightbulb className="h-6 w-6" strokeWidth={1.7} /> : <Fallback className="h-6 w-6" strokeWidth={1.7} />
      )}
    </span>
  );
}

/** クイズ・実践チェック・カンペ・試算の入口の行。tile＝章の一覧の行と同じ形（左に四角） */
function EntryRow({
  icon: I,
  label,
  sub,
  onClick,
  tile = false,
}: {
  icon: LucideIcon;
  label: string;
  sub?: ReactNode;
  onClick: () => void;
  tile?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg/60 ${
        tile ? "min-h-[76px] trp:min-h-[94px] lg:min-h-[88px]" : "min-h-[56px]"
      }`}
    >
      {tile ? (
        <span
          className="flex h-[60px] w-[80px] shrink-0 items-center justify-center rounded-[10px] bg-sim-seg text-sim-ink trp:h-[78px] trp:w-[104px] lg:h-[72px] lg:w-[96px]"
          aria-hidden="true"
        >
          <I className="h-6 w-6" strokeWidth={1.7} />
        </span>
      ) : (
        <I className="h-5 w-5 shrink-0 text-sim-ink" aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block break-words text-[16px] leading-snug text-sim-ink">{label}</span>
        {sub && <span className="mt-0.5 block text-[12px] text-sim-sub">{sub}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-sim-sub/70" aria-hidden="true" />
    </button>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  HelpCircle,
  ListChecks,
  MessageSquareQuote,
  ThumbsUp,
  X,
} from "lucide-react";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import { buildTrainingLesson } from "../data/trainingLessons";
import type { TrainingLesson } from "../data/trainingLessonTypes";
import { ChapterBlock } from "./TrainingChapterBlocks";
import { FaqList, FitLists, QuizPanel, ReferenceList, type QuizState } from "./TrainingPractice";
import { useTrainingVisualSlides } from "./TrainingVisualSlide";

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

type PanelTab = "checklist" | "fit" | "faq" | "quiz" | "refs";
const PANEL_TABS: { id: PanelTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "checklist", label: "チェックリスト", icon: ListChecks },
  { id: "fit", label: "向いている人", icon: ThumbsUp },
  { id: "faq", label: "断り文句と返し", icon: MessageSquareQuote },
  { id: "quiz", label: "クイズ", icon: HelpCircle },
  { id: "refs", label: "出典", icon: ExternalLink },
];

const chapterElId = (id: string) => `training-${id}`;
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// 下部ナビ（60px）＋セーフエリアの上に置く（StoresScreen のボトムシートと同じ）
const ABOVE_NAV = "bottom-[calc(60px+max(env(safe-area-inset-bottom),8px))]";

function scrollToEl(el: HTMLElement | null) {
  el?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

interface PanelProps {
  lesson: TrainingLesson;
  material: ProductTrainingMaterial;
  quiz: QuizState;
  tab: PanelTab;
  onTab: (t: PanelTab) => void;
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
      <div role="tablist" className="flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
        {PANEL_TABS.map((t) => {
          const Icon = t.icon;
          const active = p.tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => p.onTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-badge px-2.5 py-2 text-xs font-semibold ${
                active ? "bg-accent text-white" : "bg-surface-2 text-sub hover:bg-line"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {p.tab === "checklist" && (
        <ul className="space-y-2">
          {p.lesson.practice.checklist.map((item) => {
            const on = p.checked.includes(item.id);
            const related = item.relatedChapterId === p.activeChapterId;
            return (
              <li
                key={item.id}
                className={`rounded-control border p-2.5 ${
                  related ? "border-main bg-main-soft" : "border-line bg-surface"
                }`}
              >
                <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => p.onToggle(item.id)}
                    className="mt-0.5 h-6 w-6 shrink-0 accent-[#B0431D]"
                  />
                  <span className={`text-sm leading-snug ${on ? "text-sub line-through" : "text-ink"}`}>
                    {item.label}
                  </span>
                </label>
                {item.relatedChapterId && (
                  <button
                    type="button"
                    onClick={() => p.onGoChapter(item.relatedChapterId as string)}
                    className="mt-1 ml-8 inline-flex min-h-[32px] items-center rounded-badge px-2 text-xs font-semibold text-main-text underline"
                  >
                    章{p.chapterNo(item.relatedChapterId)}へ
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {p.tab === "fit" && <FitLists material={p.material} />}
      {p.tab === "faq" && <FaqList material={p.material} />}
      {p.tab === "quiz" && <QuizPanel material={p.material} quiz={p.quiz} />}
      {p.tab === "refs" && <ReferenceList material={p.material} />}
    </div>
  );
}

export function TrainingLessonView({
  uid,
  material,
  quiz,
  onBack,
}: {
  uid: string;
  material: ProductTrainingMaterial;
  quiz: QuizState;
  onBack: () => void;
}) {
  const lesson = useMemo(() => buildTrainingLesson(material), [material]);
  const visualSlides = useTrainingVisualSlides(material.productId);
  const chapters = lesson.chapters;
  const total = chapters.length;

  const [activeIdx, setActiveIdx] = useState(0);
  const [endVisible, setEndVisible] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>("checklist");
  const [allChecks, setAllChecks] = useState<Record<string, string[]>>(() => loadChecks(uid));
  const bandRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);

  const checked = allChecks[material.productId] ?? [];
  const checkTotal = lesson.practice.checklist.length;
  const checkDone = lesson.practice.checklist.filter((i) => checked.includes(i.id)).length;

  const toggleCheck = (itemId: string) => {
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

  const chapterNo = (id: string) => chapters.findIndex((c) => c.id === id) + 1;

  const goChapter = useCallback(
    (idx: number) => {
      const c = chapters[idx];
      if (c) scrollToEl(document.getElementById(chapterElId(c.id)));
    },
    [chapters]
  );

  // スクロール位置で「今見ている章」と「章の最後まで来たか」を判定する
  useEffect(() => {
    const update = () => {
      let cur = 0;
      chapters.forEach((c, i) => {
        const el = document.getElementById(chapterElId(c.id));
        if (el && el.getBoundingClientRect().top <= 170) cur = i;
      });
      setActiveIdx(cur);
      const curEl = document.getElementById(chapterElId(chapters[cur].id));
      setEndVisible(
        curEl ? curEl.getBoundingClientRect().bottom <= window.innerHeight - 130 : false
      );
    };
    update();
    // スクロールするのは AppShell 内側の容器なので、capture で拾う
    document.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [chapters]);

  // 章の帯：今の章が見えるように横スクロール
  useEffect(() => {
    const band = bandRef.current;
    const btn = band?.querySelector<HTMLElement>(`[data-band="${activeIdx}"]`);
    if (band && btn) {
      band.scrollTo({
        left: btn.offsetLeft - band.clientWidth / 2 + btn.clientWidth / 2,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  }, [activeIdx]);

  const focusPractice = useCallback(() => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setTab("checklist");
      panelRef.current?.focus();
    } else {
      setDrawerOpen(true);
    }
  }, []);

  const goNext = useCallback(() => {
    if (activeIdx >= total - 1) {
      // 最後の章：章の最後（実践チェックへの↓）まで送る
      scrollToEl(document.getElementById("training-last-next"));
      return;
    }
    goChapter(activeIdx + 1);
  }, [activeIdx, total, goChapter]);

  // PC：キーボードの↓キーで次の章へ
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!window.matchMedia("(min-width: 1024px)").matches || drawerOpen) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      if (activeIdx >= total - 1) focusPractice();
      else goChapter(activeIdx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, total, drawerOpen, goChapter, focusPractice]);

  // 引き出しが開いている間は Esc で閉じる
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const panelProps: PanelProps = {
    lesson,
    material,
    quiz,
    tab,
    onTab: setTab,
    checked,
    onToggle: toggleCheck,
    activeChapterId: chapters[activeIdx]?.id ?? "",
    chapterNo,
    onGoChapter: (id) => {
      setDrawerOpen(false);
      goChapter(chapters.findIndex((c) => c.id === id));
    },
  };

  const backButton = (
    <button
      type="button"
      onClick={onBack}
      className="inline-flex min-h-[40px] items-center gap-0.5 rounded-control px-1 text-sm font-semibold text-main-text"
    >
      <ChevronLeft className="h-4 w-4" />
      研修一覧
    </button>
  );

  return (
    <div className="mx-auto max-w-6xl pb-24">
      {/* 上：見出しと章の帯（スマホ・タブレット。PCは左の目次） */}
      <div className="sticky top-0 z-20 -mx-3 border-b border-line bg-canvas px-3 pb-2 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          {backButton}
          <span className="gurupo-nowrap text-xs font-semibold text-sub">
            章 {activeIdx + 1} / {total}
          </span>
        </div>
        <p className="truncate text-xs text-sub">{material.genre}</p>
        <h3 className="truncate text-base font-bold text-ink">{material.productName}</h3>
        <div ref={bandRef} className="relative mt-1.5 flex gap-1.5 overflow-x-auto gurupo-hscroll pb-0.5">
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-band={i}
              aria-current={i === activeIdx ? "step" : undefined}
              onClick={() => goChapter(i)}
              className={`inline-flex min-h-[36px] shrink-0 items-center rounded-full px-3 text-xs font-semibold ${
                i === activeIdx ? "bg-accent text-white" : "bg-surface-2 text-sub"
              }`}
            >
              {i + 1} {c.shortLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[236px_minmax(0,1fr)_372px]">
        {/* 左：章の目次（PC） */}
        <nav aria-label="章の目次" className="hidden lg:block">
          <div className="sticky top-2 space-y-2">
            {backButton}
            <p className="px-1 text-xs text-sub">{material.genre}</p>
            <p className="px-1 text-sm font-bold text-ink">{material.productName}</p>
            <ol className="space-y-1">
              {chapters.map((c, i) => {
                const active = i === activeIdx;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      aria-current={active ? "step" : undefined}
                      onClick={() => goChapter(i)}
                      className={`flex w-full items-center gap-2 rounded-control px-2.5 py-2 text-left text-sm ${
                        active
                          ? "bg-main font-semibold text-white"
                          : "text-ink hover:bg-surface-2"
                      }`}
                    >
                      <span className="w-4 shrink-0 text-xs font-semibold">{i + 1}</span>
                      <span>{c.shortLabel}</span>
                      {i < activeIdx && <CheckCircle2 className="ml-auto h-3.5 w-3.5 shrink-0 text-success" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </nav>

        {/* 中：章を縦に積んだスライド */}
        <div className="min-w-0 space-y-2">
          <p className="hidden text-xs text-sub lg:block">
            章 {activeIdx + 1} / {total}　↓キー・スクロール・↓ボタンで次の章へ
          </p>
          {chapters.map((c, i) => {
            const next = chapters[i + 1];
            return (
              <div key={c.id}>
                <section
                  id={chapterElId(c.id)}
                  className="scroll-mt-36 rounded-card border border-line bg-surface p-4 shadow-xs md:scroll-mt-32 lg:scroll-mt-2 sm:p-5"
                >
                  <div className="text-xs font-semibold text-main-text">
                    {i + 1} {c.shortLabel}
                  </div>
                  <h4 className="mb-3 text-lg font-bold text-ink">{c.title}</h4>
                  <div className="space-y-3">
                    {c.blocks.map((b, bi) => (
                      <ChapterBlock
                        key={bi}
                        block={b}
                        material={material}
                        visualSlides={visualSlides}
                        quiz={quiz}
                      />
                    ))}
                  </div>
                </section>
                <div className="flex flex-col items-center gap-1 py-3" id={next ? undefined : "training-last-next"}>
                  <button
                    type="button"
                    onClick={() => (next ? goChapter(i + 1) : focusPractice())}
                    aria-label={next ? `次の章 ${i + 2} ${next.shortLabel}` : "実践チェックで確認する"}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-main text-white shadow-card"
                  >
                    <ArrowDown className="h-6 w-6" />
                  </button>
                  <span className="text-xs font-semibold text-sub">
                    {next ? `次の章　${i + 2} ${next.shortLabel}` : "実践チェックで確認する"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 右：実践チェック欄（タブレット・PC。スクロールしても固定） */}
        <aside
          ref={panelRef}
          tabIndex={-1}
          aria-label="実践チェック"
          className="hidden self-start rounded-card border border-line bg-surface p-3 shadow-card focus:outline-2 focus:outline-main md:sticky md:top-24 md:block md:max-h-[calc(100dvh-8rem)] md:overflow-y-auto lg:top-2 lg:max-h-[calc(100dvh-6rem)]"
        >
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-bold text-ink">実践チェック</h4>
            <span className="text-xs font-semibold text-sub">
              {checkDone} / {checkTotal}
            </span>
          </div>
          <PracticeBody {...panelProps} />
        </aside>
      </div>

      {/* スマホ：右下の固定「↓」（章の最後まで来たら消して、章の間の↓に任せる） */}
      {!drawerOpen && !endVisible && (
        <button
          type="button"
          onClick={goNext}
          aria-label="次へ進む"
          className={`fixed right-3 ${ABOVE_NAV} z-30 mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-main text-white shadow-raised md:hidden`}
        >
          <ArrowDown className="h-6 w-6" />
        </button>
      )}

      {/* スマホ：右端の縦「チェック」タブ */}
      {!drawerOpen && (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label={`実践チェックを開く（${checkDone}/${checkTotal}）`}
          style={{ writingMode: "vertical-rl" }}
          className="fixed top-[38%] right-0 z-30 flex w-[26px] items-center justify-center rounded-l-control bg-accent py-3 text-xs font-semibold text-white shadow-raised md:hidden"
        >
          チェック {checkDone}/{checkTotal}
        </button>
      )}

      {/* スマホ：下からの引き出し。位置は fixed + bottom、動きは opacity だけ（transform は使わない） */}
      {drawerOpen && (
        <div className="md:hidden">
          <button
            type="button"
            aria-label="実践チェックを閉じる"
            onClick={() => setDrawerOpen(false)}
            className="gurupo-screen-enter fixed inset-0 z-40 bg-black/50"
          />
          <section
            role="dialog"
            aria-label="実践チェック"
            className={`gurupo-screen-enter fixed inset-x-0 ${ABOVE_NAV} z-50 mx-auto flex h-[65dvh] max-w-md flex-col overflow-hidden rounded-t-sheet border border-line bg-surface shadow-raised`}
          >
            <div className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-line-strong" />
            <div className="flex shrink-0 items-center justify-between px-4 py-2">
              <h4 className="text-base font-bold text-ink">
                実践チェック <span className="ml-1 text-xs font-semibold text-sub">{checkDone} / {checkTotal}</span>
              </h4>
              <button
                type="button"
                aria-label="閉じる"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
              <PracticeBody {...panelProps} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  HelpCircle,
  List,
  ClipboardList,
  ListChecks,
  Presentation,
  X,
} from "lucide-react";
import { getSalesDeck } from "../data/salesDecks";
import { ChapterHero, DeckHero, Reveal } from "./TrainingReveal";
import { SalesDeckView } from "./SalesDeckView";
import { TrainingCheatSheet } from "./TrainingCheatSheet";
import { formatCheckedDate, getFieldSheet } from "../data/trainingField";
import { ModalPortal } from "./ModalPortal";
import { Burst, DoneStamp } from "./TrainingFun";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import { buildTrainingLesson } from "../data/trainingLessons";
import type { ChapterKind, TrainingLesson } from "../data/trainingLessonTypes";
import { ChapterBlock } from "./TrainingChapterBlocks";
import { ShowAllContext } from "./TrainingExpandable";
import { QuizPanel, type QuizState } from "./TrainingPractice";
import { useQuizSets, type ChapterLink, type QuizSetsApi } from "./TrainingQuizSets";
import { QUIZ_BANK_SIZE, useQuizBank } from "../data/quizBank";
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

// 実践チェック欄のタブは「チェックリスト」と「クイズ」だけ。
// 向いている人・断り文句と返し・出典は、研修本文（向いている人・断り文句・出典の章）にあるので、ここには出さない。
type PanelTab = "checklist" | "quiz";
const PANEL_TABS: { id: PanelTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "checklist", label: "チェックリスト", icon: ListChecks },
  { id: "quiz", label: "クイズ", icon: HelpCircle },
];

const chapterElId = (id: string) => `training-${id}`;
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function scrollToEl(el: HTMLElement | null) {
  el?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

interface PanelProps {
  lesson: TrainingLesson;
  /** クイズの問題（問題集を読み込んだらそれ） */
  questions: ProductTrainingMaterial["quizzes"];
  /** 問題集を読み込み中 */
  quizLoading: boolean;
  material: ProductTrainingMaterial;
  quiz: QuizState;
  tab: PanelTab;
  onTab: (t: PanelTab) => void;
  checked: string[];
  onToggle: (itemId: string) => void;
  activeChapterId: string;
  chapterNo: (id: string) => number;
  onGoChapter: (id: string) => void;
  /** 問題が 11 問以上の商材のセット方式の状態（無い商材では使われない） */
  quizSets: QuizSetsApi;
  chapterByKind: (kind: ChapterKind) => ChapterLink | undefined;
}

/** 実践チェック欄の中身（PCの右の欄とスマホの引き出しで共通） */
/** クイズの読み込み中：進み具合のバーとセットのボタンの形だけを薄く先に出す */
function QuizSkeleton() {
  return (
    <div className="tr-skeleton-wrap space-y-3 py-1" role="status" aria-busy="true">
      <span className="sr-only">クイズを読み込んでいます</span>
      <div aria-hidden="true" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="tr-skeleton h-4 w-28 rounded" />
          <div className="tr-skeleton h-4 w-8 rounded" />
        </div>
        <div className="tr-skeleton h-2 w-full rounded-full" />
        <div className="tr-skeleton h-3 w-11/12 rounded" />
        <div className="tr-skeleton h-3 w-2/3 rounded" />
        <div className="grid grid-cols-4 gap-2 pt-1">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="tr-skeleton h-11 rounded-control" />
          ))}
        </div>
      </div>
    </div>
  );
}

function PracticeBody(p: PanelProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  // 選ばれたタブが横にはみ出して見えないときは、そのタブまで横スクロールする
  useEffect(() => {
    const list = listRef.current;
    const btn = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: btn.offsetLeft - list.clientWidth / 2 + btn.clientWidth / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [p.tab]);
  return (
    <div className="space-y-3">
      <div ref={listRef} role="tablist" className="relative flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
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
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-badge px-2.5 py-2 text-xs font-semibold ${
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
      )}
      {p.tab === "quiz" && p.quizLoading && <QuizSkeleton />}
      {p.tab === "quiz" && !p.quizLoading && (
        <div key="quiz" className="tr-pane">
        <QuizPanel
          material={p.material}
          quiz={p.quiz}
          questions={p.questions}
          quizSets={p.quizSets}
          chapterByKind={p.chapterByKind}
          onGoChapter={p.onGoChapter}
        />
        </div>
      )}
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
const AUDIENCE_OPTIONS: { id: AudienceFilter; label: string; note: string }[] = [
  { id: "all", label: "すべて", note: "全部の章" },
  { id: "store", label: "お店に見せる", note: "費用・流れ・比較" },
  { id: "sales", label: "営業用", note: "商談の流れ・断り文句" },
];

/** 「お店に見せる／営業用」の切り替え。白地に細い線、選んでいるものだけ色を付ける */
function AudienceSwitch({ value, onChange }: { value: AudienceFilter; onChange: (v: AudienceFilter) => void }) {
  return (
    <div role="radiogroup" aria-label="見せる相手で章をしぼる" className="grid grid-cols-3 gap-1.5 rounded-card bg-surface p-1.5 shadow-card">
      {AUDIENCE_OPTIONS.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-control border px-1.5 py-1 text-center transition-none [-webkit-tap-highlight-color:transparent] ${
              on ? "border-main bg-main-soft text-main-text" : "border-line bg-surface text-ink"
            }`}
          >
            <span className={`text-sm ${on ? "font-bold" : ""}`}>{o.label}</span>
            <span className="hidden text-[11px] text-sub sm:block">{o.note}</span>
          </button>
        );
      })}
    </div>
  );
}

export function TrainingLessonView({
  uid,
  material,
  quiz,
  onBack,
  onNotify,
}: {
  uid: string;
  material: ProductTrainingMaterial;
  quiz: QuizState;
  onBack: () => void;
  /** 区切りの保存（実践チェックをすべて完了など）を知らせる */
  onNotify?: (message: string) => void;
}) {
  const lesson = useMemo(() => buildTrainingLesson(material), [material]);
  const visualSlides = useTrainingVisualSlides(material.productId);
  // 資料型の研修スライドは「お店に見せる／営業用」で章をしぼれる（だれにでも出す章は両方に出る）
  const hasAudience = lesson.chapters.some((c) => c.audience === "store" || c.audience === "sales");
  const [audience, setAudience] = useState<AudienceFilter>("all");
  const chapters = useMemo(
    () =>
      audience === "all"
        ? lesson.chapters
        : lesson.chapters.filter((c) => !c.audience || c.audience === "both" || c.audience === audience),
    [lesson, audience],
  );
  const total = chapters.length;

  const [activeIdx, setActiveIdx] = useState(0);
  const [endVisible, setEndVisible] = useState(false);
  // 実践チェック欄（PC・タブレットは右の欄、スマホは引き出し）と、PCの左の章メニュー。どちらも最初は閉じる
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  // 商談モード（全画面）を開いているあいだは、↓キーで章を送らない
  const [salesOpen, setSalesOpen] = useState(false);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const [tab, setTab] = useState<PanelTab>("checklist");
  const [allChecks, setAllChecks] = useState<Record<string, string[]>>(() => loadChecks(uid));
  const bandRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);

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

  const chapterNo = (id: string) => chapters.findIndex((c) => c.id === id) + 1;
  // クイズの解説の下に出す「章3 基本料金より」の行き先
  const chapterByKind = (kind: ChapterKind): ChapterLink | undefined => {
    const idx = chapters.findIndex((c) => c.kind === kind);
    return idx < 0 ? undefined : { id: chapters[idx].id, no: idx + 1, label: chapters[idx].shortLabel };
  };

  // セット方式のクイズ（問題が 11 問以上の商材だけ使う）。右の欄と引き出しで同じ状態を見せる
  // 問題集（90問）がある商材はそれを使う（開いたときに読み込む）。ない商材は今までの問題
  const bank = useQuizBank(material.productId);
  const quizLoading = bank === null;
  const quizQuestions = useMemo(
    () => bank ?? (lesson.quizzes && lesson.quizzes.length > 0 ? lesson.quizzes : material.quizzes),
    [bank, lesson, material]
  );
  const quizSets = useQuizSets(quizQuestions, quiz.sets);

  // 目次・↓で選んだ章。最後のほうの短い章は上端まで来ないことがあるので、下端に着いたときの判定に使う
  const targetIdxRef = useRef<number | null>(null);
  const [readPct, setReadPct] = useState(0);

  const goChapter = useCallback(
    (idx: number) => {
      const c = chapters[idx];
      if (!c) return;
      targetIdxRef.current = idx;
      scrollToEl(document.getElementById(chapterElId(c.id)));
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
      // 下端まで来た（それ以上スクロールできない）ときは、上端まで届かない後ろの章も「今見ている章」にできるようにする。
      // 選んだ章が画面に見えていればその章、そうでなければ画面に見えている最後の章。
      const scroller = document.querySelector<HTMLElement>(".gurupo-app-scroll");
      const atBottom = scroller
        ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
        : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        const visible = (i: number) => {
          const el = document.getElementById(chapterElId(chapters[i].id));
          return el ? el.getBoundingClientRect().top < window.innerHeight - 120 : false;
        };
        const target = targetIdxRef.current;
        if (target !== null && target > cur && target < chapters.length && visible(target)) {
          cur = target;
        } else {
          for (let i = chapters.length - 1; i > cur; i -= 1) {
            if (visible(i)) {
              cur = i;
              break;
            }
          }
        }
      } else if (targetIdxRef.current !== null && targetIdxRef.current === cur) {
        targetIdxRef.current = null;
      }
      setActiveIdx(cur);
      // 読んだ量（0〜100）：上の細いバーに使う
      const top = scroller ? scroller.scrollTop : window.scrollY;
      const room = scroller ? scroller.scrollHeight - scroller.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
      setReadPct(room > 0 ? Math.min(100, Math.max(0, Math.round((top / room) * 100))) : 100);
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

  // PCの実践チェック欄：今の章の行が強調されたら、欄の中だけをその行までスクロールする（ページは動かさない）
  const activeChapterId = chapters[activeIdx]?.id ?? "";
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !practiceOpen || tab !== "checklist" || panel.offsetParent === null) return;
    const row = panel.querySelector<HTMLElement>('[data-related="true"]');
    if (!row) return;
    const pr = panel.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    if (rr.top >= pr.top && rr.bottom <= pr.bottom) return;
    panel.scrollTo({
      top: panel.scrollTop + (rr.top - pr.top) - 48,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [activeChapterId, tab, practiceOpen]);

  // 開いたら欄へフォーカス（PC・タブレット。スマホは引き出しが出るので何もしない）。閉じたら開くボタンへ戻す
  useEffect(() => {
    if (practiceOpen) {
      wasOpenRef.current = true;
      panelRef.current?.focus({ preventScroll: true });
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      openerRef.current?.focus({ preventScroll: true });
    }
  }, [practiceOpen]);

  // 「まとめ・振り返り」の章の入口の行から、実践チェック欄（スマホは引き出し）のクイズタブを開く
  const quizCount = bank === null ? QUIZ_BANK_SIZE : quizQuestions.length;
  // 閉じていても欄を開き、クイズタブを選ぶ（タブの見た目は tab の値から決まる）。幅の判定は不要：
  // 右の欄は md 以上、引き出しは md 未満と、CSS が出し分ける
  const openQuiz = useCallback(() => {
    setTab("quiz");
    setPracticeOpen(true);
  }, []);

  const focusPractice = useCallback(() => {
    setTab("checklist");
    setPracticeOpen(true);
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
      if (salesOpen || e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      if (activeIdx >= total - 1) focusPractice();
      else goChapter(activeIdx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, total, goChapter, focusPractice, salesOpen]);

  // 実践チェック欄が開いている間は Esc で閉じる
  useEffect(() => {
    if (!practiceOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPracticeOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [practiceOpen]);

  const panelProps: PanelProps = {
    lesson,
    questions: quizQuestions,
    quizLoading,
    material,
    quiz,
    tab,
    onTab: setTab,
    checked,
    onToggle: toggleCheck,
    activeChapterId,
    chapterNo,
    quizSets,
    chapterByKind,
    onGoChapter: (id) => {
      // 右の欄（md 以上）は開いたまま。スマホの引き出しだけ閉じて本文を見せる
      if (!window.matchMedia("(min-width: 768px)").matches) setPracticeOpen(false);
      goChapter(chapters.findIndex((c) => c.id === id));
    },
  };

  // 章の目次の完了チェック：今見ている章より前の章。最後の章は、その章を見ているときに付ける
  const chapterDone = (i: number) => i < activeIdx || (i === total - 1 && activeIdx === total - 1);

  // 列の組み立て。左の章メニュー（PC）と右の実践チェック欄は、閉じているときは列ごと無くして本文を広げる
  const gridCols = [
    practiceOpen ? "md:grid-cols-[minmax(0,1fr)_320px]" : "md:grid-cols-1",
    navOpen
      ? practiceOpen
        ? "lg:grid-cols-[236px_minmax(0,1fr)_372px]"
        : "lg:grid-cols-[236px_minmax(0,1fr)]"
      : practiceOpen
        ? "lg:grid-cols-[56px_minmax(0,1fr)_372px]"
        : "lg:grid-cols-[56px_minmax(0,1fr)]",
  ].join(" ");

  // 商談モード（お店に見せる営業資料）。データがある商材だけボタンを出す
  const salesDeck = useMemo(() => getSalesDeck(material.productId), [material.productId]);
  // 1枚カンペ（現場用）を開くボタン。勉強側に足すのはこのボタンだけ
  const [sheetOpen, setSheetOpen] = useState(false);
  // 料金の最終確認日（料金表・出典の日付。無ければ「未確認」）。商材の頭に小さく出す
  const fieldSheet = useMemo(() => getFieldSheet(material.productId), [material.productId]);
  const priceDate = fieldSheet?.priceCheckedDate ?? null;
  // ジャンルのまとめにはカンペが無いので、ボタンも確認日も出さない
  const priceDateLabel = fieldSheet && (
    <span className={priceDate ? "text-sub" : "font-semibold text-main"}>
      料金確認日：{formatCheckedDate(priceDate)}
    </span>
  );
  const sheetButton = fieldSheet && (
    <button
      type="button"
      onClick={() => setSheetOpen(true)}
      aria-label="カンペ"
      className="inline-flex min-h-[36px] min-w-[36px] justify-center shrink-0 items-center gap-1 rounded-full border border-accent bg-surface px-3 text-xs font-semibold text-accent hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <ClipboardList className="h-4 w-4" aria-hidden="true" />
      {/* 幅の狭いスマホではアイコンだけ（見出しの行が折り返さないように） */}
      <span className="max-[389px]:sr-only">カンペ</span>
    </button>
  );
  const salesButton = salesDeck ? (
    <button
      type="button"
      onClick={() => setSalesOpen(true)}
      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full bg-main px-3 text-xs font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Presentation className="h-4 w-4" aria-hidden="true" />
      商談モード
    </button>
  ) : null;

  const backButton = (
    <button
      type="button"
      onClick={onBack}
      className="gurupo-nowrap inline-flex min-h-[40px] shrink-0 items-center gap-0.5 rounded-control px-1 text-sm font-semibold text-main-text"
    >
      <ChevronLeft className="h-4 w-4" />
      研修一覧
    </button>
  );

  return (
    <div className="gurupo-lesson-wide mx-auto max-w-6xl pb-24 lg:max-w-[1440px]">
      {salesOpen && salesDeck && <SalesDeckView deck={salesDeck} onClose={() => setSalesOpen(false)} />}
      {sheetOpen && (
        <TrainingCheatSheet
          productId={material.productId}
          uid={uid}
          onClose={() => setSheetOpen(false)}
          onLearnMore={() => setSheetOpen(false)}
        />
      )}
      {/* 上：見出しと章の帯（スマホ・タブレット。PCは左の目次） */}
      <div className="sticky top-0 z-20 -mx-3 border-b border-line bg-canvas px-3 pb-2 lg:hidden">
        <div className="flex items-center justify-between gap-2">
          {backButton}
          <div className="flex items-center gap-2">
            {sheetButton}
            {salesButton}
            <span className="gurupo-nowrap text-xs font-semibold text-sub">
              章 {activeIdx + 1} / {total}
            </span>
          </div>
        </div>
        <p className="truncate text-xs text-sub">
          {material.genre}　{priceDateLabel}
        </p>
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
                i === activeIdx
                  ? "bg-accent text-white"
                  : chapterDone(i)
                    ? "bg-main/10 text-main"
                    : "bg-surface-2 text-sub"
              }`}
            >
              {chapterDone(i) && i !== activeIdx ? "✓ " : `${i + 1} `}
              {c.shortLabel}
            </button>
          ))}
        </div>

        {/* 読んだ量のバー（幅だけで描く） */}
        <div
          className="absolute inset-x-0 bottom-0 h-[3px] bg-line"
          role="progressbar"
          aria-label="読んだ量"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={readPct}
        >
          <div className="h-full bg-main" style={{ width: `${readPct}%` }} />
        </div>
      </div>

      <div className={`mt-3 grid grid-cols-1 gap-4 ${gridCols}`}>
        {/* 左：章の目次（PC）。最初は閉じていて、章番号だけの細い帯。開くと章名と完了チェックが見える */}
        <nav aria-label="章の目次" className="hidden lg:block">
          <div className="sticky top-2 space-y-2">
            {navOpen ? (
              <>
                <div className="flex items-center justify-between gap-1">
                  {backButton}
                  <button
                    type="button"
                    aria-label="章の目次を閉じる"
                    aria-expanded={true}
                    onClick={() => setNavOpen(false)}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control text-sub hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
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
                          className={`flex min-h-[44px] w-full items-center gap-2 rounded-control px-2.5 py-2 text-left text-sm ${
                            active
                              ? "bg-main font-semibold text-white"
                              : "text-ink hover:bg-surface-2"
                          }`}
                        >
                          <span className="w-4 shrink-0 text-xs font-semibold">{i + 1}</span>
                          <span>{c.shortLabel}</span>
                          {chapterDone(i) && (
                            <CheckCircle2
                              data-done="true"
                              className={`ml-auto h-3.5 w-3.5 shrink-0 ${active ? "text-white" : "text-success"}`}
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  aria-label="研修一覧へ戻る"
                  onClick={onBack}
                  className="flex min-h-[48px] w-full flex-col items-center justify-center rounded-control text-main-text hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span className="text-xs font-semibold">一覧</span>
                </button>
                <button
                  type="button"
                  aria-label="章の目次を開く"
                  aria-expanded={false}
                  onClick={() => setNavOpen(true)}
                  className="flex min-h-[56px] w-full flex-col items-center justify-center rounded-control bg-surface-2 text-ink hover:bg-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <List className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold">目次</span>
                </button>
                <ol className="w-full space-y-1">
                  {chapters.map((c, i) => {
                    const active = i === activeIdx;
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          aria-label={`章${i + 1} ${c.shortLabel}`}
                          title={`${i + 1} ${c.shortLabel}`}
                          aria-current={active ? "step" : undefined}
                          onClick={() => goChapter(i)}
                          className={`flex min-h-[44px] w-full items-center justify-center gap-0.5 rounded-control text-sm font-semibold ${
                            active ? "bg-main text-white" : "text-ink hover:bg-surface-2"
                          }`}
                        >
                          <span>{i + 1}</span>
                          {chapterDone(i) && (
                            <CheckCircle2
                              data-done="true"
                              className={`h-3.5 w-3.5 shrink-0 ${active ? "text-white" : "text-success"}`}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        </nav>

        {/* 中：章を縦に積んだスライド */}
        <div className="min-w-0 space-y-2">
          <div className="hidden flex-wrap items-center justify-between gap-2 lg:flex">
            <p className="text-xs text-sub">
              {!navOpen && `${material.productName}　`}章 {activeIdx + 1} / {total}　↓キー・スクロール・↓ボタンで次の章へ　{priceDateLabel}
            </p>
            <div className="flex min-w-[160px] flex-1 items-center gap-2" aria-hidden="true">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-main" style={{ width: `${readPct}%` }} />
              </div>
              <span className="w-16 shrink-0 text-xs font-semibold text-sub">読了 {readPct}%</span>
            </div>
            {sheetButton}
            {salesButton}
          </div>
          {hasAudience && (
            <AudienceSwitch
              value={audience}
              onChange={(v) => {
                setAudience(v);
                setActiveIdx(0);
                // しぼったあとは最初の章へ戻す
                window.requestAnimationFrame(() => {
                  const first = lesson.chapters.find(
                    (c) => v === "all" || !c.audience || c.audience === "both" || c.audience === v,
                  );
                  if (first) scrollToEl(document.getElementById(chapterElId(first.id)));
                });
              }}
            />
          )}
          {chapters.map((c, i) => {
            const next = chapters[i + 1];
            return (
              <div key={c.id} className="mb-11">
                <section
                  id={chapterElId(c.id)}
                  className={
                    c.conclusion
                      ? "relative scroll-mt-36 rounded-[22px] bg-surface px-5 pt-7 pb-[64px] shadow-card sm:px-8 md:scroll-mt-32 md:px-11 md:pt-10 lg:scroll-mt-2"
                      : "relative scroll-mt-36 rounded-card border border-line bg-surface p-4 pb-[60px] shadow-xs md:scroll-mt-32 lg:scroll-mt-2 sm:p-5"
                  }
                >
                  {/* 章の頭：大きなアイコン・見出し・この章で伝えること（1章1メッセージ） */}
                  {c.conclusion ? (
                    // 資料型の研修スライド（レポート型）：大きな章番号・見出し・この章の結論
                    <DeckHero no={i + 1} shortLabel={c.shortLabel} title={c.title} conclusion={c.conclusion} audience={c.audience} />
                  ) : (
                    <ChapterHero kind={c.kind} no={i + 1} shortLabel={c.shortLabel} title={c.title} lead={c.lead} />
                  )}
                  {/* 章の中身の幅で並びを切り替えるための @container（section には付けない） */}
                  <div className={`@container ${c.conclusion ? "space-y-10 md:space-y-12" : "space-y-3"}`}>
                    {c.blocks.filter((b) => b.type !== "quiz").map((b, bi) => (
                      <Reveal
                        key={bi}
                        delayMs={Math.min(bi, 3) * 90}
                        className={c.conclusion && b.type !== "deck" ? "gurupo-report-legacy" : ""}
                      >
                        {/* 資料型の章では「もっと見る」を使わず全部出す（今までの中身を奥に隠さない） */}
                        <ShowAllContext.Provider value={!!c.conclusion}>
                          <ChapterBlock
                            block={b}
                            material={material}
                            visualSlides={visualSlides}
                            sources={lesson.sources}
                            report={!!c.conclusion}
                          />
                        </ShowAllContext.Provider>
                      </Reveal>
                    ))}
                    {/* まとめ・振り返り：要点のあとにクイズの入口（クイズは実践チェック欄のクイズタブだけ。spec §11 案A） */}
                    {c.kind === "summary" && quizCount > 0 && (
                      <button
                        type="button"
                        onClick={openQuiz}
                        className="flex min-h-[56px] w-full items-center gap-3 rounded-control border border-main/40 bg-main-soft/50 px-3 py-2 text-left hover:bg-main-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        <HelpCircle className="h-5 w-5 shrink-0 text-main-text" aria-hidden="true" />
                        <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
                          理解度クイズ（{quizCount}問）→ 実践チェック欄で挑戦
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-main-text" aria-hidden="true" />
                      </button>
                    )}
                    {/* まとめ・振り返り：実践チェック（研修後にできること）で振り返る */}
                    {c.kind === "summary" && lesson.practice.checklist.length > 0 && (
                      <button
                        type="button"
                        onClick={focusPractice}
                        className="flex min-h-[56px] w-full items-center gap-3 rounded-control border border-line bg-surface-2/60 px-3 py-2 text-left hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        <ListChecks className="h-5 w-5 shrink-0 text-main-text" aria-hidden="true" />
                        <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
                          実践チェック（{checkDone}/{checkTotal}）→ できるようになったかを確かめる
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-main-text" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {/* ↓はカード下端に半分重ねる。中央寄せは左右 inset + flex で行い、transform は使わない */}
                  <div
                    className="absolute inset-x-0 bottom-[-22px] flex flex-col items-center"
                    id={next ? undefined : "training-last-next"}
                  >
                    <button
                      type="button"
                      onClick={() => (next ? goChapter(i + 1) : focusPractice())}
                      aria-label={next ? `次の章 ${i + 2} ${next.shortLabel}` : "実践チェックで確認する"}
                      className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-canvas bg-main text-on-main shadow-[0_4px_10px_rgba(16,24,40,0.22)] hover:bg-main-text active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                      <ChevronDown className="h-6 w-6" strokeWidth={2.4} />
                    </button>
                    <span className="bg-canvas px-1.5 text-xs font-semibold leading-[1.3] text-sub">
                      {next ? `次の章　${i + 2} ${next.shortLabel}` : "実践チェックで確認する"}
                    </span>
                  </div>
                </section>
              </div>
            );
          })}
        </div>

        {/* 右：実践チェック欄（タブレット・PC。最初は閉じる。開くとスクロールしても固定）。閉じているときは列ごと出さない */}
        {practiceOpen && (
          <aside
            ref={panelRef}
            tabIndex={-1}
            aria-label="実践チェック"
            className="hidden self-start rounded-card border border-line bg-surface p-3 shadow-card focus:outline-2 focus:outline-main md:sticky md:top-24 md:block md:max-h-[calc(100dvh-8rem)] md:overflow-y-auto lg:top-2 lg:max-h-[calc(100dvh-6rem)]"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-ink">
                実践チェック{" "}
                <span className="ml-1 text-xs font-semibold text-sub">
                  {checkDone} / {checkTotal}
                </span>
              </h4>
              <button
                type="button"
                aria-label="実践チェックを閉じる"
                onClick={() => setPracticeOpen(false)}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink hover:bg-line focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <PracticeBody {...panelProps} />
          </aside>
        )}
      </div>

      {/* スマホ：右下の固定「↓」。表の右端の金額に重ならないよう、右端の余白（約29px）に収まる縦長のタブにする。
          見た目 26px（チェックタブと同じ幅）、当たり幅 44px、下部ナビの上。位置は fixed + bottom（transform は使わない） */}
      {!practiceOpen && !endVisible && (
        <button
          type="button"
          onClick={goNext}
          aria-label={chapters[activeIdx + 1] ? `次の章へ、${activeIdx + 2} ${chapters[activeIdx + 1].shortLabel}` : "次へ進む"}
          className="group fixed right-0 bottom-[calc(60px+max(env(safe-area-inset-bottom),8px)+16px)] z-30 flex h-12 w-11 items-center justify-end bg-transparent active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
        >
          <span className="flex h-12 w-[26px] items-center justify-center rounded-l-[12px] bg-main text-on-main shadow-[-2px_2px_8px_rgba(16,24,40,0.22)] group-hover:bg-main-text">
            <ChevronDown className="h-6 w-6 shrink-0" strokeWidth={2.4} />
          </span>
        </button>
      )}

      {/* 右端の縦「チェック」タブ（実践チェック欄を開く入口。スマホ・タブレット・PC 共通）。見た目 26px、当たり幅 48px、塗り ink */}
      {!practiceOpen && (
        <button
          ref={openerRef}
          type="button"
          onClick={() => setPracticeOpen(true)}
          aria-expanded={false}
          aria-label={`実践チェックを開く、${checkTotal}件中${checkDone}件済み`}
          className="fixed top-[38%] right-0 z-30 flex w-12 flex-col items-end bg-transparent active:opacity-80"
        >
          <span className="flex w-[26px] flex-col items-center gap-1.5 rounded-l-[12px] bg-ink py-2.5 text-white shadow-[-2px_2px_8px_rgba(42,31,23,0.25)]">
            <Clipboard className="h-4 w-4 shrink-0" />
            <span className="text-[12px] font-bold tracking-[0.12em]" style={{ writingMode: "vertical-rl" }}>
              チェック
            </span>
            <span className="rounded-full bg-white/[0.18] px-1 text-[10px] leading-none">
              {checkDone}/{checkTotal}
            </span>
          </span>
        </button>
      )}

      {/* スマホ：下からの引き出し。body 直下に出す（下部ナビより前に出すため）。上端（時計などの安全領域の下）まで使い、上に無駄な隙間を作らない。
          動きは opacity と left だけ（index.css に transform を足さない） */}
      {practiceOpen && (
        <ModalPortal>
        <div className="md:hidden">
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
            className="tr-sheet tr-scope fixed inset-x-0 top-[max(env(safe-area-inset-top),6px)] bottom-0 z-50 mx-auto flex w-full max-w-md flex-col overflow-hidden rounded-t-[22px] border border-line bg-surface shadow-[0_-8px_24px_rgba(42,31,23,0.25)] pb-[max(env(safe-area-inset-bottom),12px)]"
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
    </div>
  );
}

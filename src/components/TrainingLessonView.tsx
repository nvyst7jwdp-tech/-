import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  HelpCircle,
  ClipboardList,
  ListChecks,
  X,
} from "lucide-react";
import { ChapterHero, DeckHero, Reveal } from "./TrainingReveal";
import { TrainingCheatSheet } from "./TrainingCheatSheet";
import { formatCheckedDate, getFieldSheet } from "../data/trainingField";
import { ModalPortal } from "./ModalPortal";
import { Burst, DoneStamp } from "./TrainingFun";
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import { buildTrainingLesson } from "../data/trainingLessons";
import { useTrainingDeck } from "../data/trainingDecks";
import type { TrainingDeck } from "../data/trainingDeckTypes";
import type { TrainingLesson } from "../data/trainingLessonTypes";
import { ChapterBlock } from "./TrainingChapterBlocks";
import { ShowAllContext } from "./TrainingExpandable";
import { QUIZ_BANK_SIZE, hasQuizBank } from "../data/quizBank";
import { useTrainingVisualSlides } from "./TrainingVisualSlide";
import { cleanProgress, correctCountOf, loadQuizProgress, quizSetCount, usesQuizSets } from "../lib/quizProgress";
import { loadPassedIds, quizIdsFor } from "../lib/trainingPassed";
import { TR_HERO, TrBar, TrBottomBar, TrHeader, TrHero, TrLayout, TrTabs } from "./TrainingKit";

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
const chapterElId = (id: string) => `training-${id}`;
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function scrollToEl(el: HTMLElement | null) {
  el?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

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
};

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
}: LessonViewProps & { deck: TrainingDeck | undefined }) {
  const lesson = useMemo(() => buildTrainingLesson(material, deck), [material, deck]);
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
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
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
  // クイズは研修タブの「クイズ」で解く。ここでは入口に出す問題の数だけ使う
  const quizCount = hasQuizBank(material.productId) ? QUIZ_BANK_SIZE : (lesson.quizzes?.length ?? 0) || material.quizzes.length;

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

  // メニューの「金額の確認日」から来たとき、その表のある章へ（しぼりこみで隠れているときは「すべて」に戻す）
  const jumpedRef = useRef(0);
  useEffect(() => {
    if (!jumpTo || jumpTo.n === jumpedRef.current) return;
    const idx = chapters.findIndex((c) => c.id === jumpTo.chapterId);
    if (idx < 0) {
      if (audience !== "all" && lesson.chapters.some((c) => c.id === jumpTo.chapterId)) setAudience("all");
      return;
    }
    jumpedRef.current = jumpTo.n;
    window.setTimeout(() => goChapter(idx), 60);
  }, [jumpTo, chapters, audience, lesson.chapters, goChapter]);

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
    if (!panel || !practiceOpen || panel.offsetParent === null) return;
    const row = panel.querySelector<HTMLElement>('[data-related="true"]');
    if (!row) return;
    const pr = panel.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    if (rr.top >= pr.top && rr.bottom <= pr.bottom) return;
    panel.scrollTo({
      top: panel.scrollTop + (rr.top - pr.top) - 48,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [activeChapterId, practiceOpen]);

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

  const focusPractice = useCallback(() => {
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
      if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      if (activeIdx >= total - 1) focusPractice();
      else goChapter(activeIdx + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, total, goChapter, focusPractice]);

  // 実践チェック欄が開いている間は Esc で閉じる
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
    activeChapterId,
    chapterNo,
    onGoChapter: (id) => {
      // 右の欄（md 以上）は開いたまま。スマホの引き出しだけ閉じて本文を見せる
      if (!window.matchMedia("(min-width: 768px)").matches) setPracticeOpen(false);
      goChapter(chapters.findIndex((c) => c.id === id));
    },
  };

  // 章の目次の完了チェック：今見ている章より前の章。最後の章は、その章を見ているときに付ける
  const chapterDone = (i: number) => i < activeIdx || (i === total - 1 && activeIdx === total - 1);

  // 1枚カンペ（現場用）を開くボタン。勉強側に足すのはこのボタンだけ
  const [sheetOpen, setSheetOpen] = useState(false);
  // 料金の最終確認日（料金表・出典の日付。無ければ「未確認」）。商材の頭に小さく出す
  const fieldSheet = useMemo(() => getFieldSheet(material.productId), [material.productId]);
  // 資料型があるときは、その出典を公式で確かめた日のうち新しいほう（料金表の日付が無い商材でも「未確認」にしない）
  const deckDate = deck?.sources.reduce<string | null>((max, s) => (!max || s.checkedDate > max ? s.checkedDate : max), null) ?? null;
  const priceDate = fieldSheet?.priceCheckedDate ?? deckDate;
  // ジャンルのまとめにはカンペが無いので、ボタンも確認日も出さない
  const sheetButton = fieldSheet && (
    <button
      type="button"
      onClick={() => setSheetOpen(true)}
      aria-label="カンペ"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-none [-webkit-tap-highlight-color:transparent]"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-sim-sub/50 text-sim-ink">
        <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
    </button>
  );

  const pickAudience = (v: AudienceFilter) => {
    setAudience(v);
    setActiveIdx(0);
    // しぼったあとは最初の章へ戻す
    window.requestAnimationFrame(() => {
      const first = lesson.chapters.find((c) => v === "all" || !c.audience || c.audience === "both" || c.audience === v);
      if (first) scrollToEl(document.getElementById(chapterElId(first.id)));
    });
  };
  const audienceTabs = hasAudience ? (
    <TrTabs items={AUDIENCE_TABS} value={audience} onChange={pickAudience} label="見せる相手で章をしぼる" />
  ) : null;

  // 大きなカード：いま見ている章
  const cur = chapters[activeIdx];
  const pad2 = (n: number) => String(n).padStart(2, "0");
  const readCount = chapters.filter((_, i) => chapterDone(i)).length;
  const quizIds = useMemo(() => quizIdsFor(material), [material]);
  const quizDone = useMemo(() => {
    if (usesQuizSets(quizIds.length)) return correctCountOf(cleanProgress(loadQuizProgress(uid)[material.productId], quizIds), quizIds);
    return loadPassedIds(uid).includes(material.productId) ? quizCount : 0;
  }, [uid, material.productId, quizIds, quizCount]);
  const quizSub = material.isGenreOverview
    ? "20・50・100問から選ぶ"
    : usesQuizSets(quizCount)
      ? `${quizCount}問 ・ 10問ずつ${quizSetCount(quizCount)}セット`
      : `${quizCount}問`;

  const hero = (
    <TrHero
      label={`${material.productName} ・ ${material.genre}`}
      title={cur?.shortLabel}
      titleSub={cur && cur.title !== cur.shortLabel ? cur.title : undefined}
      big={pad2(activeIdx + 1)}
      unit={`/ ${pad2(total)}`}
      lines={
        cur?.conclusion
          ? [
              <>
                <span className="mr-2 font-bold text-sim-ink">この章の結論</span>
                {cur.conclusion}
              </>,
            ]
          : cur?.lead
            ? [cur.lead]
            : undefined
      }
      extra={
        <div className="mt-3 space-y-1">
          <div className="flex items-center gap-3" role="progressbar" aria-label="読んだ量" aria-valuemin={0} aria-valuemax={100} aria-valuenow={readPct}>
            <TrBar pct={readPct} />
            <span className="shrink-0 text-[12px] text-sim-sub tabular-nums">読了 {readPct}%</span>
          </div>
          {fieldSheet && <p className="text-left text-[12px] text-sim-sub">料金確認日：{formatCheckedDate(priceDate)}</p>}
        </div>
      }
      stats={[
        { label: "読んだ章", value: readCount, unit: `/ ${total}` },
        ...(quizCount > 0 ? [{ label: "クイズ", value: quizDone, unit: `/ ${quizCount}`, onClick: onOpenQuiz, ariaLabel: "クイズタブで挑戦" }] : []),
        ...(checkTotal > 0
          ? [{ label: "実践チェック", value: checkDone, unit: `/ ${checkTotal}`, onClick: () => setPracticeOpen(true), ariaLabel: "実践チェックを開く" }]
          : []),
      ].slice(0, 3)}
    />
  );

  // 章の一覧（iPad・PC）。今の章は番号に色、名前は太字
  const chapterList = (
    <nav aria-label="章の目次" className="hidden trw:block lg:sticky lg:top-[calc(var(--tr-head)+12px)]">
      <ol className="grid grid-cols-2 gap-x-7">
        {chapters.map((c, i) => {
          const active = i === activeIdx;
          return (
            <li key={c.id} className="min-w-0 border-b border-sim-line">
              <button
                type="button"
                aria-current={active ? "step" : undefined}
                onClick={() => goChapter(i)}
                className="flex min-h-[52px] w-full items-center gap-3 text-left transition-none [-webkit-tap-highlight-color:transparent]"
              >
                <span className={`w-6 shrink-0 text-[15px] font-bold tabular-nums ${active ? "text-sim-down" : "text-sim-sub/60"}`}>{pad2(i + 1)}</span>
                <span className={`min-w-0 flex-1 truncate text-[16px] ${active ? "font-bold text-sim-ink" : "text-sim-ink"}`}>{c.shortLabel}</span>
                {chapterDone(i) && <CheckCircle2 data-done="true" className="h-4 w-4 shrink-0 text-sim-sub/60" aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  return (
    <div
      className="gurupo-lesson-wide flex flex-1 flex-col"
      style={{ "--tr-head": hasAudience ? "100px" : "52px" } as CSSProperties}
    >
      {sheetOpen && (
        <TrainingCheatSheet
          productId={material.productId}
          uid={uid}
          onClose={() => setSheetOpen(false)}
          onLearnMore={() => setSheetOpen(false)}
          inTraining
        />
      )}
      <TrHeader title={material.productName} onBack={onBack} backLabel="研修一覧へ戻る" right={sheetButton} tabs={audienceTabs} hideOnTrl />
      <TrLayout
        hero={hero}
        side={chapterList}
        trlTabs={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onBack}
              aria-label="研修一覧へ戻る"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sim-ink transition-none active:bg-sim-seg"
            >
              <ChevronLeft className="h-6 w-6" strokeWidth={2.2} />
            </button>
            <div className="min-w-0 flex-1">{audienceTabs ?? <p className="truncate text-[16px] font-bold text-sim-ink">{material.productName}</p>}</div>
            {sheetButton}
          </div>
        }
      >
        {/* 章の帯（スマホ。iPad縦は下へ読み進めたあとだけ）。今の章が見えるように横へ動く */}
        <div
          ref={bandRef}
          data-past={readPct > 6 ? "true" : undefined}
          className="sticky top-[calc(var(--tr-head)-8px)] z-10 -mx-3 hidden gap-2 overflow-x-auto gurupo-hscroll bg-sim-canvas px-3 py-2 trs:flex trl:-top-2 trp:data-[past=true]:flex"
        >
          {chapters.map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-band={i}
              aria-current={i === activeIdx ? "step" : undefined}
              onClick={() => goChapter(i)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-4 text-[14px] transition-none [-webkit-tap-highlight-color:transparent] ${
                i === activeIdx ? "border-2 border-sim-accent bg-sim-accent-soft font-bold text-sim-ink" : "bg-sim-seg text-sim-ink"
              }`}
            >
              <span className="text-sim-sub tabular-nums">{pad2(i + 1)}</span>
              {c.shortLabel}
            </button>
          ))}
        </div>

      <div className={`grid grid-cols-1 gap-4 ${practiceOpen ? "xl:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
        {/* 中：章を縦に積んだスライド */}
        <div className="min-w-0 space-y-2">
          {chapters.map((c, i) => {
            const next = chapters[i + 1];
            return (
              <div key={c.id} className="mb-11">
                <section
                  id={chapterElId(c.id)}
                  className={
                    c.conclusion
                      ? `relative scroll-mt-40 ${TR_HERO} px-5 pt-7 pb-[64px] sm:px-8 trl:scroll-mt-16 md:px-11 md:pt-10 lg:scroll-mt-28`
                      : `relative scroll-mt-40 ${TR_HERO} p-4 pb-[60px] trl:scroll-mt-16 sm:p-5 lg:scroll-mt-28`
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
                    {/* まとめ・振り返り：要点のあとにクイズの入口（クイズは研修タブの「クイズ」で解く） */}
                    {c.kind === "summary" && quizCount > 0 && onOpenQuiz && (
                      <button
                        type="button"
                        onClick={onOpenQuiz}
                        className="flex min-h-[56px] w-full items-center gap-3 rounded-control border border-main/40 bg-main-soft/50 px-3 py-2 text-left hover:bg-main-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        <HelpCircle className="h-5 w-5 shrink-0 text-main-text" aria-hidden="true" />
                        <span className="min-w-0 flex-1 text-sm font-semibold text-ink">
                          {material.isGenreOverview ? "ジャンルまとめクイズ（20・50・100問）" : `理解度クイズ（${quizCount}問）`}→ クイズタブで挑戦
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

        {/* 右：実践チェック欄（広いパソコンだけ。ほかは下からの画面。最初は閉じる。開くとスクロールしても固定）。閉じているときは列ごと出さない */}
        {practiceOpen && (
          <aside
            ref={panelRef}
            tabIndex={-1}
            aria-label="実践チェック"
            className={`hidden self-start p-3 focus:outline-2 focus:outline-main xl:sticky xl:top-[calc(var(--tr-head)+12px)] xl:block xl:max-h-[calc(100dvh-16rem)] xl:overflow-y-auto ${TR_HERO}`}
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
        {footer}
        <div className="h-6" />
      </TrLayout>

      {/* スマホ：右下の固定「↓」。表の右端の金額に重ならないよう、右端の余白（約29px）に収まる縦長のタブにする。
          見た目 26px（チェックタブと同じ幅）、当たり幅 44px、下部ナビの上。位置は fixed + bottom（transform は使わない） */}
      {!practiceOpen && !endVisible && (
        <button
          type="button"
          onClick={goNext}
          aria-label={chapters[activeIdx + 1] ? `次の章へ、${activeIdx + 2} ${chapters[activeIdx + 1].shortLabel}` : "次へ進む"}
          className="group fixed right-0 bottom-[calc(124px+max(env(safe-area-inset-bottom),8px)+16px+var(--gurupo-update-h,0px))] z-30 flex h-12 w-11 items-center justify-end bg-transparent active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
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
          className="fixed top-[min(38%,calc(100%-124px-max(env(safe-area-inset-bottom),8px)-var(--gurupo-update-h,0px)-130px))] right-0 z-30 flex w-12 flex-col items-end bg-transparent active:opacity-80"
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
        <div className="xl:hidden">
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
      {quizCount > 0 && onOpenQuiz && (
        <TrBottomBar
          label={material.isGenreOverview ? "ジャンルまとめクイズ" : "この商材のクイズ"}
          sub={quizSub}
          action={{ label: "クイズタブで挑戦", onClick: onOpenQuiz }}
        />
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BookOpen, Check, ChevronLeft, ChevronRight, RotateCcw, Shuffle, X } from "lucide-react";
import type { TrainingQuizQuestion } from "../data/trainingTypes";
import {
  LEVEL_COUNT,
  LEVEL_RUN_SIZE,
  MIX_LEVEL,
  isLevelOpen,
  isSummaryLevel,
  nextLevel,
  pickLevelRun,
  questionsByLevel,
  type LevelRecord,
} from "../lib/quizLevels";
import { Burst } from "./TrainingFun";
import { TrBottomBar, TrViewMark } from "./TrainingKit";

/**
 * クイズの「レベルの道」（利用者の指摘で、20〜30代向けの落ち着いた形に直した）。
 * 1つの商材・サービスにレベル1〜10と「ごちゃまぜ」。1回10問で、全問正解するとクリア。クリアすると次のレベルが開く。
 * 上（iPad・PC は左）に進み具合（地に直接置く。白いカードや影は使わない）、下（右）に細い線でつないだ道。
 * スマホ縦は上から下への行の並び（行ぜんたいが押せる）、それ以外は横向き（左から右へ6つ、折り返して右から左へ5つ）で、
 * 画面の高さいっぱいに広げる。草や花の飾り・丸い書体・立体のふちは使わない。
 */

/** 数字は幅をそろえるだけ（丸い書体はやめた） */
const NUM_FONT: CSSProperties = { fontVariantNumeric: "tabular-nums" };

type NodeState = { level: number; mix: boolean; done: boolean; isCurrent: boolean; open: boolean; name: string; note: string };

function nodeStates(cleared: number[], mixCleared: boolean, current: number | null, summary: boolean, best: Record<string, number>): NodeState[] {
  return Array.from({ length: MIX_LEVEL }, (_, i) => {
    const level = i + 1;
    const mix = level === MIX_LEVEL;
    const done = mix ? mixCleared : cleared.includes(level);
    const isCurrent = level === current || (mix && current === null && !mixCleared);
    const open = isLevelOpen(level, cleared);
    const b = best[String(level)];
    const note = done
      ? "クリア"
      : isCurrent
        ? b !== undefined
          ? `つぎはここ ・ ベスト ${b} / ${LEVEL_RUN_SIZE}`
          : "つぎはここ"
        : !open
          ? mix
            ? `レベル${LEVEL_COUNT}のあとに開きます`
            : "前のレベルをクリアすると開きます"
          : "挑戦できます";
    const name = mix ? "ごちゃまぜ" : `レベル ${level}${level === LEVEL_COUNT && summary ? "（総まとめ）" : ""}`;
    return { level, mix, done, isCurrent, open, name, note };
  });
}

/** 丸の見た目：クリア＝ミントにチェック、つぎ＝黒地に白い数字、まだ＝白地に細い線 */
function nodeTone(n: NodeState): string {
  if (n.done) return "bg-sim-accent text-sim-bg";
  if (n.isCurrent) return "bg-sim-ink text-sim-bg";
  return n.open ? "border border-sim-sub/50 bg-sim-bg text-sim-ink" : "border border-sim-line bg-sim-bg text-sim-sub/70";
}

function NodeMark({ n }: { n: NodeState }) {
  if (n.done) return <Check className="h-[40%] w-[40%]" strokeWidth={2.6} aria-hidden="true" />;
  if (n.mix) return <Shuffle className="h-[40%] w-[40%]" strokeWidth={2} aria-hidden="true" />;
  return <>{n.level}</>;
}

/** スマホ縦：上から下へ。左に丸と線、右にレベルの名前と今の様子。行ぜんたいが押せる */
function RoadList({ nodes, onPick, className }: { nodes: NodeState[]; onPick: (level: number) => void; className: string }) {
  return (
    <ol className={className}>
      {nodes.map((n, i) => (
        <li key={n.level} className="relative">
          {i < nodes.length - 1 && (
            <span
              className={`absolute top-[50%] left-[21px] h-full w-[2px] ${n.done ? "bg-sim-accent" : "bg-sim-line"}`}
              aria-hidden="true"
            />
          )}
          <button
            type="button"
            onClick={() => onPick(n.level)}
            disabled={!n.open}
            aria-current={n.isCurrent ? "step" : undefined}
            className="relative flex min-h-[68px] w-full items-center gap-4 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] enabled:active:bg-sim-seg/60"
          >
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[16px] font-semibold ${nodeTone(n)}`} style={NUM_FONT}>
              <NodeMark n={n} />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[16px] ${n.isCurrent ? "font-bold text-sim-ink" : n.open ? "text-sim-ink" : "text-sim-sub"}`}>{n.name}</span>
              <span className="mt-0.5 block text-[13px] text-sim-sub">{n.note}</span>
            </span>
            {n.open && <ChevronRight className="h-5 w-5 shrink-0 text-sim-sub" aria-hidden="true" />}
          </button>
        </li>
      ))}
    </ol>
  );
}

/**
 * 半分の輪（利用者が選んだ形）：左下の「START」から弧を登って、右下の「ごちゃまぜ」まで。
 * 弧の上に丸を11個、真ん中に今のレベルを大きく出す。飾りは細い点線の弧と下の細い線だけ（動かさない）。
 * 置き場の幅と高さのどちらにも収まる大きさにする（決まった縦横の比のまま）。
 */
const ARC = { w: 1000, h: 580, cx: 500, cy: 470, r: 400 };
const arcPos = (i: number) => {
  const a = Math.PI + (i * Math.PI) / (MIX_LEVEL - 1);
  return { x: ARC.cx + ARC.r * Math.cos(a), y: ARC.cy + ARC.r * Math.sin(a) };
};
const arcPath = (r: number, upTo = MIX_LEVEL - 1) => {
  const a = Math.PI + (upTo * Math.PI) / (MIX_LEVEL - 1);
  return `M ${ARC.cx - r} ${ARC.cy} A ${r} ${r} 0 0 1 ${ARC.cx + r * Math.cos(a)} ${ARC.cy + r * Math.sin(a)}`;
};

function RoadArc({
  nodes,
  onPick,
  className,
  shown,
  clearedCount,
  note,
  compact = false,
}: {
  nodes: NodeState[];
  onPick: (level: number) => void;
  className: string;
  /** 真ん中に出す、今のレベルの数字 */
  shown: number;
  clearedCount: number;
  /** 真ん中の数字の下の1行 */
  note: string;
  /** スマホ縦：小さく出すだけ（押すのは下の行）。丸は小さな印にする */
  compact?: boolean;
}) {
  // ミントの弧は、クリアした所まで（つぎのレベルの丸まで）
  const reach = Math.min(clearedCount, MIX_LEVEL - 1);
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <div className={`flex w-full items-center justify-center [container-type:size] ${className}`}>
      <div
        className="relative [container-type:inline-size]"
        style={{ width: `min(100cqw, calc(100cqh * ${ARC.w} / ${ARC.h}))`, aspectRatio: `${ARC.w} / ${ARC.h}` }}
      >
        <svg viewBox={`0 0 ${ARC.w} ${ARC.h}`} className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
          {[ARC.r + 52, ARC.r - 56, ARC.r - 108].map((r) => (
            <path key={r} d={arcPath(r)} fill="none" stroke="var(--color-sim-line)" strokeWidth={1.5} strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={ARC.cx - ARC.r - 70} x2={ARC.cx + ARC.r + 70} y1={ARC.cy} y2={ARC.cy} stroke="var(--color-sim-line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          <path d={arcPath(ARC.r)} fill="none" stroke="var(--color-sim-line)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          {reach > 0 && <path d={arcPath(ARC.r, reach)} fill="none" stroke="var(--color-sim-accent)" strokeWidth={3} vectorEffect="non-scaling-stroke" />}
        </svg>

        {/* 真ん中：今のレベル */}
        <div className="pointer-events-none absolute inset-x-0 flex flex-col items-center" style={{ top: pct(ARC.cy - 285, ARC.h) }} aria-hidden="true">
          <span className="text-[max(12px,1.5cqw)] tracking-[0.4em] text-sim-sub">LEVEL</span>
          <span className="text-[19cqw] leading-[1.02] font-light text-sim-ink" style={NUM_FONT}>
            {String(shown).padStart(2, "0")}
          </span>
          <span className="mt-[0.4cqw] text-[max(12px,1.7cqw)] text-sim-sub">{note}</span>
        </div>

        {nodes.map((n, i) => {
          const p = arcPos(i);
          const style = { left: pct(p.x, ARC.w), top: pct(p.y, ARC.h) };
          if (compact) {
            return (
              <span
                key={n.level}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-semibold ${n.isCurrent ? "h-8 w-8 text-[13px]" : "h-6 w-6 text-[12px]"} ${nodeTone(n)}`}
                style={{ ...style, ...NUM_FONT }}
                aria-hidden="true"
              >
                {n.done ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /> : n.mix ? <Shuffle className="h-3 w-3" strokeWidth={2} aria-hidden="true" /> : n.isCurrent ? n.level : null}
              </span>
            );
          }
          const size = n.isCurrent ? "h-[60px] w-[60px] text-[21px] lg:h-[72px] lg:w-[72px] lg:text-[24px]" : "h-[46px] w-[46px] text-[16px] lg:h-[56px] lg:w-[56px] lg:text-[18px]";
          return (
            <button
              key={n.level}
              type="button"
              onClick={() => onPick(n.level)}
              disabled={!n.open}
              aria-label={`${n.name}（${n.note}）`}
              aria-current={n.isCurrent ? "step" : undefined}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${size} ${nodeTone(n)}`}
              style={{ ...style, ...NUM_FONT }}
            >
              <NodeMark n={n} />
            </button>
          );
        })}

        {/* 弧の両はしの名前 */}
        <span className="absolute -translate-x-1/2 text-[12px] tracking-[0.12em] text-sim-sub" style={{ left: pct(ARC.cx - ARC.r, ARC.w), top: pct(ARC.cy + (compact ? 34 : 62), ARC.h) }} aria-hidden="true">
          START
        </span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap text-[12px] text-sim-sub" style={{ left: pct(ARC.cx + ARC.r, ARC.w), top: pct(ARC.cy + (compact ? 34 : 62), ARC.h) }} aria-hidden="true">
          ごちゃまぜ
        </span>
      </div>
    </div>
  );
}

/** レベルの道の画面（進み具合・道・はじめるボタン） */
export function QuizLevelRoad({
  name,
  fieldName,
  cleared,
  mixCleared,
  best,
  summary,
  onStart,
  onBack,
  onReadAgain,
}: {
  name: string;
  fieldName: string;
  /** クリアしたレベル（1〜10） */
  cleared: number[];
  mixCleared: boolean;
  /** レベルごとの、1回でいちばん多く正解した数 */
  best: Record<string, number>;
  /** レベル10が総まとめ（レベル1〜9から出す）か */
  summary: boolean;
  onStart: (level: number) => void;
  onBack: () => void;
  onReadAgain: () => void;
}) {
  const next = nextLevel(cleared);
  const shown = next ?? LEVEL_COUNT;
  const target = next ?? MIX_LEVEL;
  const targetName = target === MIX_LEVEL ? "ごちゃまぜ" : `レベル ${target}`;
  const targetNote = target === LEVEL_COUNT && summary ? " ・ 総まとめ" : "";
  const bestNow = best[String(target)];
  const nodes = nodeStates(cleared, mixCleared, next, summary, best);
  const arcNote = `${cleared.length} / ${LEVEL_COUNT} クリア${bestNow !== undefined ? ` ・ ベスト ${bestNow} / ${LEVEL_RUN_SIZE}` : ""}`;
  const stat = (label: string, value: string, unit?: string) => (
    <div className="min-w-0 border-sim-line lg:flex lg:flex-1 lg:items-center lg:justify-between lg:border-b">
      <p className="text-[12px] text-sim-sub lg:text-[14px]">{label}</p>
      <p className="mt-1 text-[17px] leading-none font-semibold text-sim-ink lg:mt-0 lg:text-[22px]" style={NUM_FONT}>
        {value}
        {unit && <span className="ml-1 text-[12px] font-normal text-sim-sub">{unit}</span>}
      </p>
    </div>
  );
  return (
    <div className="flex flex-1 flex-col">
      <TrViewMark kind="lesson" />
      <header className="sticky -top-2 z-20 -mx-3 -mt-2 border-b border-sim-line bg-sim-bg trl:static">
        <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-1 px-1 py-1.5 md:px-3">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[44px] items-center justify-self-start rounded-full pr-3 text-[15px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
          >
            <ChevronLeft className="h-6 w-6 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            クイズ
          </button>
          <h2 className="truncate text-center text-[16px] font-bold text-sim-ink">{name}</h2>
          <span />
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-6 px-1 pt-5 pb-6 trl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] trl:gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10 lg:px-3 lg:pt-7">
        <div className="flex min-w-0 flex-col gap-5 trp:max-w-[560px]">
          {/* 進み具合：地に直接置く（白いカード・影はやめた）。iPad横・PC は下の帯まで縦に伸ばす */}
          <section className="flex flex-col lg:flex-1" aria-label="レベルの進み具合">
            <p className="flex items-center justify-between gap-3 text-[12px] text-sim-sub">
              <span className="min-w-0 truncate">{fieldName}</span>
              <span className="shrink-0">{next === null ? "ぜんぶクリア" : `つぎのレベル${targetNote}`}</span>
            </p>
            <p className="mt-2 flex items-baseline gap-2.5 lg:mt-5" aria-label={`レベル ${shown}、全部で ${LEVEL_COUNT}`}>
              <span className="text-[13px] tracking-[0.14em] text-sim-sub" aria-hidden="true">
                LEVEL
              </span>
              <span className="text-[34px] leading-none font-semibold text-sim-ink lg:text-[76px] lg:font-light" style={NUM_FONT} aria-hidden="true">
                {shown}
              </span>
              <span className="text-[15px] text-sim-sub lg:text-[18px]" style={NUM_FONT} aria-hidden="true">
                / {LEVEL_COUNT}
              </span>
            </p>
            <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-sim-seg lg:mt-5" aria-hidden="true">
              <div className="h-full rounded-full bg-sim-accent" style={{ width: `${(cleared.length / LEVEL_COUNT) * 100}%` }} />
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-sim-sub lg:mt-4">
              1回{LEVEL_RUN_SIZE}問。そのレベルの問題からまぜて出します。全問正解でクリアです。
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-sim-line pt-3.5 lg:mt-6 lg:flex lg:flex-1 lg:flex-col lg:gap-0 lg:pt-0">
              {stat("クリア", String(cleared.length), `/ ${LEVEL_COUNT}`)}
              {stat("1回", String(LEVEL_RUN_SIZE), "問")}
              {bestNow !== undefined ? stat("ベスト", String(bestNow), `/ ${LEVEL_RUN_SIZE}`) : stat("ベスト", "—")}
            </div>
          </section>
          {/* スマホ（縦・横）は下の帯のボタンで始める */}
          <div>
            <button
              type="button"
              onClick={() => onStart(target)}
              className="hidden min-h-[52px] w-full items-center justify-center rounded-full bg-sim-accent px-6 text-[15px] font-bold text-sim-bg motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] trw:flex"
            >
              {targetName} をはじめる
            </button>
            <button
              type="button"
              onClick={onReadAgain}
              className="-ml-2 flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-[13px] text-sim-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg lg:mx-auto lg:mt-2"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              資料で読み直す
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="min-w-0">
          {/* スマホ縦：上に小さな半分の輪、下に押せる行の並び */}
          <RoadArc nodes={nodes} onPick={onStart} shown={shown} clearedCount={cleared.length} note={arcNote} compact className="h-[210px] trl:hidden md:hidden" />
          <RoadList nodes={nodes} onPick={onStart} className="trl:hidden md:hidden" />
          <RoadArc
            nodes={nodes}
            onPick={onStart}
            shown={shown}
            clearedCount={cleared.length}
            note={arcNote}
            className="hidden h-[300px] trl:flex md:flex trp:h-[440px] lg:h-full lg:max-h-[720px] lg:min-h-[420px]"
          />
        </div>
      </div>

      <TrBottomBar label="つぎはここ" sub={`${targetName} ・ ${LEVEL_RUN_SIZE}問${targetNote}`} action={{ label: "はじめる", onClick: () => onStart(target) }} />
    </div>
  );
}

/* ───────── 1回10問の出題 ───────── */

const runTitle = (level: number, summary: boolean) =>
  level === MIX_LEVEL ? "ごちゃまぜ" : `レベル ${level}${level === LEVEL_COUNT && summary ? "（総まとめ）" : ""}`;

/** レベル1回ぶん（10問）。1問ずつ答えて、最後に結果。全問正解でクリア */
export function LevelQuizRun({
  name,
  level,
  summary,
  questions,
  nextOpens,
  onFinish,
  onBack,
  onAgain,
  onNext,
  onReadAgain,
}: {
  name: string;
  level: number;
  summary: boolean;
  questions: TrainingQuizQuestion[];
  /** 全問正解したとき、つぎに進めるレベル（無ければ null） */
  nextOpens: number | null;
  /** 最後まで解いたとき（1回だけ呼ぶ） */
  onFinish: (right: number, total: number) => void;
  onBack: () => void;
  onAgain: () => void;
  onNext: (level: number) => void;
  onReadAgain: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [results, setResults] = useState<{ q: TrainingQuizQuestion; ok: boolean }[]>([]);
  const [finished, setFinished] = useState(false);
  const total = questions.length;
  const right = results.filter((r) => r.ok).length;
  const reported = useRef(false);
  useEffect(() => {
    if (!finished || reported.current) return;
    reported.current = true;
    onFinish(right, total);
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    document.getElementById("level-run-top")?.scrollIntoView({ block: "start" });
  }, [idx, finished]);

  const title = runTitle(level, summary);
  const header = (
    <>
      <TrViewMark kind="lesson" />
      <header className="sticky -top-2 z-20 -mx-3 -mt-2 border-b border-sim-line bg-sim-bg trl:static">
        <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)_minmax(0,auto)_minmax(0,1fr)] items-center gap-1 px-1 py-1.5 md:px-3">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[44px] items-center justify-self-start rounded-full pr-3 text-[15px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
          >
            <ChevronLeft className="h-6 w-6 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            レベルの道
          </button>
          <h2 className="truncate text-center text-[16px] font-bold text-sim-ink">{name}</h2>
          <span className="justify-self-end pr-2 text-[13px] whitespace-nowrap text-sim-sub">{title}</span>
        </div>
      </header>
    </>
  );
  const mainBtn =
    "flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-full bg-sim-accent px-5 text-[16px] font-bold text-sim-bg motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]";
  const subBtn =
    "flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-full border border-sim-line bg-sim-bg px-5 text-[15px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg";

  if (total === 0) {
    return (
      <div className="flex flex-1 flex-col">
        {header}
        <p role="status" className="mx-auto mt-6 w-full max-w-[640px] rounded-[22px] bg-sim-bg px-5 py-10 text-center text-[14px] text-sim-sub">
          このレベルの問題を読み込めませんでした。通信のよい所でもう一度開いてください。
        </p>
      </div>
    );
  }

  if (finished) {
    const perfect = right === total;
    const wrong = results.filter((r) => !r.ok);
    return (
      <div id="level-run-top" className="flex flex-1 scroll-mt-28 flex-col">
        {header}
        <div className="mx-auto w-full max-w-[640px] space-y-4 pt-5 pb-8">
          <section className="rounded-[22px] bg-sim-bg px-5 py-7 text-center shadow-[0_12px_32px_-20px_var(--color-sim-sub)]" aria-live="polite">
            {perfect && (
              <div className="relative mx-auto h-0 w-0">
                <Burst big />
              </div>
            )}
            <p className="text-[13px] tracking-[0.12em] text-sim-sub">{title} の結果</p>
            <p className="mt-3 flex items-baseline justify-center gap-1.5">
              <span className="text-[64px] leading-none font-bold text-sim-ink tabular-nums" style={NUM_FONT}>
                {right}
              </span>
              <span className="text-[15px] text-sim-sub tabular-nums">/ {total}問 正解</span>
            </p>
            <p className="mt-3 text-[15px] font-bold text-sim-ink">
              {perfect ? (level === MIX_LEVEL ? "ごちゃまぜを全問正解！" : `${title} をクリアしました`) : "全問正解でクリアです。もう一度挑戦しましょう。"}
            </p>
          </section>
          {wrong.length > 0 && (
            <section className="rounded-[22px] bg-sim-bg px-5 py-3">
              <p className="py-2 text-[13px] text-sim-sub">まちがえた問題</p>
              <ul className="divide-y divide-sim-line border-t border-sim-line">
                {wrong.map(({ q }) => (
                  <li key={q.id} className="py-3">
                    <p className="text-[14px] leading-relaxed text-sim-ink">{q.question}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-sim-sub">正解：{q.choices[q.answerIndex]}</p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onReadAgain}
                className="flex min-h-[44px] items-center gap-1.5 text-[13px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                資料で読み直す
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </section>
          )}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {perfect && nextOpens !== null ? (
              <button type="button" onClick={() => onNext(nextOpens)} className={mainBtn}>
                {nextOpens === MIX_LEVEL ? "ごちゃまぜへ進む" : `レベル ${nextOpens} へ進む`}
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <button type="button" onClick={onAgain} className={mainBtn}>
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                もう一度
              </button>
            )}
            <button type="button" onClick={onBack} className={subBtn}>
              レベルの道へ戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const answered = chosen !== null;
  const ok = chosen === q.answerIndex;
  const choose = (i: number) => {
    if (answered) return;
    setChosen(i);
    setResults((prev) => [...prev, { q, ok: i === q.answerIndex }]);
  };
  const next = () => {
    if (idx + 1 >= total) {
      setFinished(true);
      return;
    }
    setIdx((n) => n + 1);
    setChosen(null);
  };

  return (
    <div id="level-run-top" className="flex flex-1 scroll-mt-28 flex-col">
      {header}
      <div className="mx-auto w-full max-w-[720px] space-y-4 pt-4 pb-8">
        <div className="flex items-center gap-3 px-1" role="progressbar" aria-label="問題の進み具合" aria-valuemin={1} aria-valuemax={total} aria-valuenow={idx + 1}>
          <span className="text-[13px] text-sim-sub tabular-nums">
            <span className="font-bold text-sim-ink">{idx + 1}</span> / {total}
          </span>
          <span className="relative block h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-sim-seg" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 rounded-full bg-sim-accent" style={{ width: `${((idx + (answered ? 1 : 0)) / total) * 100}%` }} />
          </span>
          <span className="text-[13px] text-sim-sub tabular-nums">正解 {right}</span>
        </div>

        <section key={q.id} className="gurupo-drop-reveal rounded-[22px] bg-sim-bg px-5 py-6 shadow-[0_12px_32px_-20px_var(--color-sim-sub)] sm:px-8 md:py-8">
          <p className="text-[16px] leading-relaxed font-bold text-sim-ink">{q.question}</p>
          <ul className="mt-4 space-y-2.5">
            {q.choices.map((c, i) => {
              const state = !answered
                ? "border border-sim-line bg-sim-bg text-sim-ink active:bg-sim-seg"
                : i === q.answerIndex
                  ? "border-2 border-sim-accent bg-sim-accent-soft text-sim-ink"
                  : i === chosen
                    ? "border border-error bg-error-soft text-error-text"
                    : "border border-sim-line bg-sim-bg text-sim-sub";
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    disabled={answered}
                    className={`flex min-h-[52px] w-full items-center gap-3 rounded-[14px] px-4 py-2.5 text-left text-[15px] leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] ${state}`}
                  >
                    <span className="w-5 shrink-0 text-[13px] text-sim-sub tabular-nums">{i + 1}</span>
                    <span className="min-w-0 flex-1">{c}</span>
                    {answered && i === q.answerIndex && <Check className="h-5 w-5 shrink-0 text-sim-down" aria-label="正解" />}
                    {answered && i === chosen && i !== q.answerIndex && <X className="h-5 w-5 shrink-0" aria-label="あなたの答え" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {answered && (
            <div className="gurupo-drop-reveal mt-4 border-t border-sim-line pt-4" aria-live="polite">
              <p className={`text-[15px] font-bold ${ok ? "text-sim-down" : "text-error-text"}`}>{ok ? "正解！" : "ざんねん"}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-sim-ink">{q.explanation}</p>
            </div>
          )}
        </section>

        {answered && (
          <button type="button" onClick={next} className={mainBtn}>
            {idx + 1 < total ? "次の問題" : "結果を見る"}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ───────── 道と出題をつなぐ ───────── */

/**
 * 1つの商材・サービスのレベルのクイズ。questions は問題集（読み込み中は null）。
 * cleared は、新しい記録と今までのセットからの引きつぎを合わせたもの（親が計算して渡す）。
 */
export function LevelQuizView({
  name,
  fieldName,
  questions,
  cleared,
  record,
  onRecord,
  onBack,
  onReadAgain,
}: {
  name: string;
  fieldName: string;
  questions: TrainingQuizQuestion[] | null;
  cleared: number[];
  record: LevelRecord | undefined;
  /** 1回の結果を残す */
  onRecord: (level: number, right: number, total: number) => void;
  onBack: () => void;
  onReadAgain: () => void;
}) {
  const byLevel = useMemo(() => questionsByLevel(questions ?? []), [questions]);
  const summary = isSummaryLevel(byLevel);
  const [run, setRun] = useState<{ level: number; n: number; list: TrainingQuizQuestion[] } | null>(null);
  const start = (level: number) => {
    if (!questions || !isLevelOpen(level, cleared)) return;
    setRun((prev) => ({ level, n: (prev?.n ?? 0) + 1, list: pickLevelRun(byLevel, level) }));
  };

  if (questions === null) {
    return (
      <p role="status" className="py-16 text-center text-[14px] text-sim-sub">
        クイズを読み込んでいます
      </p>
    );
  }
  if (run) {
    // 全問正解したら開くレベル：つぎのレベル（レベル10のあとはごちゃまぜ）。ごちゃまぜのあとは無し
    const after = run.level >= LEVEL_COUNT ? (run.level === LEVEL_COUNT ? MIX_LEVEL : null) : run.level + 1;
    return (
      <LevelQuizRun
        key={run.n}
        name={name}
        level={run.level}
        summary={summary}
        questions={run.list}
        nextOpens={after}
        onFinish={(right, total) => onRecord(run.level, right, total)}
        onBack={() => setRun(null)}
        onAgain={() => start(run.level)}
        onNext={(level) => setRun((prev) => ({ level, n: (prev?.n ?? 0) + 1, list: pickLevelRun(byLevel, level) }))}
        onReadAgain={onReadAgain}
      />
    );
  }
  return (
    <QuizLevelRoad
      name={name}
      fieldName={fieldName}
      cleared={cleared}
      mixCleared={record?.mix ?? false}
      best={record?.best ?? {}}
      summary={summary}
      onStart={start}
      onBack={onBack}
      onReadAgain={onReadAgain}
    />
  );
}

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
import { Burst, prefersReducedMotion } from "./TrainingFun";
import { TrBottomBar, TrViewMark } from "./TrainingKit";

/**
 * クイズの「レベルの道」（利用者が画像で決めた形）。
 * 1つの商材・サービスにレベル1〜10と「ごちゃまぜ」。1回10問で、全問正解するとクリア。クリアすると次のレベルが開く。
 * 上に大きなカード（LEVEL・10本の短い線・クリア／問題／ベスト）、下に点線でつないだ丸の道。
 * スマホ縦は上から下へ1本の道、それ以外は横向き（左から右へ6つ、折り返して右から左へ5つ）。
 * 草と小さな花はゆっくりゆれる（利用者の希望。SVG の中で動かし、動きを減らす設定では止める）。
 */

/** 丸とカードの数字だけ、端末の丸い書体にする（無ければ今の書体。書体のファイルは足さない） */
const NUM_FONT: CSSProperties = { fontFamily: "ui-rounded, var(--font-sans)" };
/** 丸の下のふち・点線・小石の色（生成りを少し濃くしたもの） */
const EDGE = "color-mix(in srgb, var(--color-sim-seg) 78%, var(--color-sim-sub))";
const ACCENT_EDGE = "color-mix(in srgb, var(--color-sim-accent) 82%, var(--color-sim-ink))";
const FLOWER_CORE = "color-mix(in srgb, var(--color-warning) 50%, var(--color-warning-soft))";

type Pt = { x: number; y: number };
type Decor = { kind: "grass" | "flower" | "pebble"; x: number; y: number; s?: number };
type RoadShape = { w: number; h: number; r: number; nodes: Pt[]; decor: Decor[] };

/** スマホ縦：上から下へ、左右にゆれながら1本の道 */
const TALL: RoadShape = {
  w: 360,
  h: 1240,
  r: 30,
  nodes: [
    { x: 180, y: 62 },
    { x: 252, y: 172 },
    { x: 274, y: 284 },
    { x: 234, y: 394 },
    { x: 157, y: 504 },
    { x: 96, y: 614 },
    { x: 93, y: 724 },
    { x: 150, y: 834 },
    { x: 228, y: 944 },
    { x: 274, y: 1054 },
    { x: 256, y: 1164 },
  ],
  decor: [
    { kind: "grass", x: 38, y: 170 },
    { kind: "grass", x: 318, y: 286, s: 0.85 },
    { kind: "flower", x: 68, y: 398 },
    { kind: "pebble", x: 276, y: 398 },
    { kind: "grass", x: 322, y: 512, s: 1.15 },
    { kind: "grass", x: 44, y: 638, s: 0.9 },
    { kind: "flower", x: 294, y: 752 },
    { kind: "grass", x: 54, y: 866 },
    { kind: "grass", x: 316, y: 978, s: 0.9 },
    { kind: "pebble", x: 86, y: 1092 },
    { kind: "flower", x: 46, y: 1180 },
    { kind: "grass", x: 304, y: 1156, s: 1.1 },
  ],
};

/** それ以外：左から右へ6つ、折り返して右から左へ5つ */
const WIDE: RoadShape = {
  w: 720,
  h: 430,
  r: 40,
  nodes: [
    { x: 54, y: 96 },
    { x: 176, y: 124 },
    { x: 296, y: 118 },
    { x: 417, y: 90 },
    { x: 538, y: 62 },
    { x: 660, y: 70 },
    { x: 660, y: 330 },
    { x: 523, y: 330 },
    { x: 386, y: 296 },
    { x: 249, y: 270 },
    { x: 112, y: 290 },
  ],
  decor: [
    { kind: "flower", x: 236, y: 26 },
    { kind: "grass", x: 474, y: 24, s: 1.05 },
    { kind: "grass", x: 112, y: 186 },
    { kind: "grass", x: 354, y: 186, s: 0.9 },
    { kind: "pebble", x: 284, y: 172 },
    { kind: "flower", x: 614, y: 184 },
    { kind: "grass", x: 36, y: 398, s: 0.9 },
    { kind: "grass", x: 178, y: 420, s: 0.9 },
    { kind: "flower", x: 320, y: 424 },
    { kind: "grass", x: 446, y: 420, s: 1.15 },
    { kind: "pebble", x: 680, y: 414 },
  ],
};

/** 丸の中心を、少しふくらませた線でつなぐ */
function roadPath(nodes: Pt[]): string {
  let d = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let i = 1; i < nodes.length; i += 1) {
    const a = nodes[i - 1];
    const b = nodes[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const bulge = (i % 2 === 0 ? 1 : -1) * 0.12;
    const nx = -dy * bulge;
    const ny = dx * bulge;
    d += ` C ${(a.x + dx / 3 + nx).toFixed(1)} ${(a.y + dy / 3 + ny).toFixed(1)} ${(a.x + (dx * 2) / 3 + nx).toFixed(1)} ${(a.y + (dy * 2) / 3 + ny).toFixed(1)} ${b.x} ${b.y}`;
  }
  return d;
}

/** ゆっくりゆれる動き（1回 3〜4 秒・小さなゆれ・ease-in-out）。根元を中心に少しだけ傾ける */
function Sway({ x, y, dur, deg }: { x: number; y: number; dur: number; deg: number }) {
  return (
    <animateTransform
      attributeName="transform"
      type="rotate"
      values={`${-deg} ${x} ${y}; ${deg} ${x} ${y}; ${-deg} ${x} ${y}`}
      keyTimes="0; 0.5; 1"
      calcMode="spline"
      keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
      dur={`${dur}s`}
      repeatCount="indefinite"
    />
  );
}

function DecorMark({ d, i, still }: { d: Decor; i: number; still: boolean }) {
  const s = d.s ?? 1;
  if (d.kind === "pebble") return <ellipse cx={d.x} cy={d.y} rx={7} ry={3.4} fill={EDGE} opacity={0.75} />;
  // ゆれの長さは 3〜4 秒の中で少しずつずらす（全部が同じ向きにそろって動かないように）
  const dur = 3 + ((i * 7) % 10) / 10;
  if (d.kind === "flower") {
    return (
      <g>
        {!still && <Sway x={d.x} y={d.y} dur={dur} deg={3.5} />}
        <path d={`M ${d.x} ${d.y} L ${d.x + 2} ${d.y - 17}`} stroke="var(--color-sim-accent)" strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <circle cx={d.x + 2.4} cy={d.y - 20} r={5.2} fill="var(--color-sim-bg)" stroke={FLOWER_CORE} strokeWidth={1.4} />
        <circle cx={d.x + 2.4} cy={d.y - 20} r={2.1} fill={FLOWER_CORE} />
      </g>
    );
  }
  const blade = (dx: number, tx: number, ty: number, o: number) => (
    <path
      d={`M ${d.x + dx * s} ${d.y} L ${d.x + tx * s} ${d.y - ty * s}`}
      stroke="var(--color-sim-accent)"
      strokeWidth={5 * s}
      strokeLinecap="round"
      opacity={o}
      fill="none"
    />
  );
  return (
    <g>
      {!still && <Sway x={d.x} y={d.y} dur={dur} deg={4} />}
      {blade(-8, -11, 19, 0.5)}
      {blade(0, 0, 28, 0.8)}
      {blade(8, 12, 21, 0.5)}
    </g>
  );
}

function Road({
  shape,
  cleared,
  mixCleared,
  current,
  onPick,
  className,
}: {
  shape: RoadShape;
  cleared: number[];
  mixCleared: boolean;
  /** つぎに進むレベル（全部クリアなら null） */
  current: number | null;
  onPick: (level: number) => void;
  className: string;
}) {
  const still = useMemo(() => prefersReducedMotion(), []);
  const { w, h, r, nodes, decor } = shape;
  const pct = (n: number, of: number) => `${(n / of) * 100}%`;
  return (
    <div className={`relative mx-auto w-full [container-type:inline-size] ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
        <path d={roadPath(nodes)} fill="none" stroke={EDGE} strokeWidth={5} strokeLinecap="round" strokeDasharray="0.1 13" opacity={0.7} />
        {decor.map((d, i) => (
          <DecorMark key={i} d={d} i={i} still={still} />
        ))}
      </svg>
      {nodes.map((p, i) => {
        const level = i + 1;
        const mix = level === MIX_LEVEL;
        const done = mix ? mixCleared : cleared.includes(level);
        const isCurrent = level === current;
        const open = isLevelOpen(level, cleared);
        const rr = isCurrent ? r * 1.2 : r;
        const tone = done
          ? "bg-sim-accent text-sim-bg"
          : isCurrent
            ? "border-[5px] border-sim-accent bg-sim-bg text-sim-ink"
            : "bg-sim-seg text-sim-sub";
        const edge = done
          ? `0 ${Math.round(r / 8)}px 0 ${ACCENT_EDGE}`
          : isCurrent
            ? "0 10px 22px -6px var(--color-sim-accent)"
            : `0 ${Math.round(r / 8)}px 0 ${EDGE}`;
        const name = mix ? "ごちゃまぜ" : `レベル${level}`;
        const state = done ? "クリア" : isCurrent ? "つぎはここ" : open ? "挑戦できます" : "前のレベルをクリアすると開きます";
        return (
          <div key={level}>
            {isCurrent && (
              <div
                className="pointer-events-none absolute flex justify-center"
                style={{ left: pct(p.x - rr * 2, w), width: pct(rr * 4, w), top: pct(p.y - rr, h), marginTop: -34 }}
                aria-hidden="true"
              >
                <span className="relative rounded-full bg-sim-ink px-3 py-1 text-[12px] font-bold tracking-[0.08em] text-sim-bg">
                  スタート
                  <span className="absolute -bottom-[3px] left-1/2 -ml-1 h-2 w-2 rotate-45 bg-sim-ink" />
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onPick(level)}
              disabled={!open}
              aria-label={`${name}（${state}）`}
              aria-current={isCurrent ? "step" : undefined}
              className={`absolute flex aspect-square items-center justify-center rounded-full font-bold tabular-nums transition-none [-webkit-tap-highlight-color:transparent] ${tone}`}
              style={{
                left: pct(p.x - rr, w),
                top: pct(p.y - rr, h),
                width: pct(rr * 2, w),
                minWidth: 44,
                boxShadow: edge,
                fontSize: `${((rr * 0.78) / w) * 100}cqw`,
                ...NUM_FONT,
              }}
            >
              {done ? (
                <Check className="h-[42%] w-[42%]" strokeWidth={3.2} aria-hidden="true" />
              ) : mix ? (
                <Shuffle className="h-[44%] w-[44%]" strokeWidth={2.4} aria-hidden="true" />
              ) : (
                level
              )}
            </button>
            {mix && (
              <div
                className="pointer-events-none absolute flex justify-center"
                style={{ left: pct(p.x - r * 2, w), width: pct(r * 4, w), top: pct(p.y + r, h), marginTop: 10 }}
                aria-hidden="true"
              >
                <span className="whitespace-nowrap text-[12px] text-sim-sub">ごちゃまぜ</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** レベルの道の画面（カード・道・はじめるボタン） */
export function QuizLevelRoad({
  name,
  fieldName,
  cleared,
  mixCleared,
  questionCount,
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
  /** この商材・サービスの問題の数（今のデータの数） */
  questionCount: number;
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
  const stat = (label: string, value: string, unit?: string) => (
    <div className="min-w-0 text-center">
      <p className="text-[12px] tracking-[0.1em] text-sim-sub">{label}</p>
      <p className="mt-1 text-[19px] leading-none font-bold text-sim-ink tabular-nums" style={NUM_FONT}>
        {value}
        {unit && <span className="ml-0.5 text-[12px] font-normal text-sim-sub">{unit}</span>}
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

      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-5 pt-4 pb-6 trl:grid-cols-[minmax(0,19.5rem)_minmax(0,1fr)] trl:items-start lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:px-2 lg:pt-5">
        <div className="min-w-0 space-y-4 trp:mx-auto trp:w-full trp:max-w-[520px]">
          <section className="rounded-[22px] bg-sim-bg px-5 pt-4 pb-5 shadow-[0_12px_32px_-20px_var(--color-sim-sub)]" aria-label="レベルの進み具合">
            <div className="flex items-center justify-between gap-3 text-[12px] tracking-[0.08em] text-sim-sub">
              <span className="min-w-0 truncate">{fieldName}</span>
              <span className="shrink-0">{next === null ? "ぜんぶクリア" : `つぎのレベル${targetNote}`}</span>
            </div>
            <p className="mt-2 flex items-baseline justify-center gap-3" aria-label={`レベル ${shown}、全部で ${LEVEL_COUNT}`}>
              <span className="text-[13px] font-bold tracking-[0.3em] text-sim-sub" aria-hidden="true">
                LEVEL
              </span>
              <span className="text-[64px] leading-none font-bold text-sim-ink tabular-nums lg:text-[84px]" style={NUM_FONT} aria-hidden="true">
                {shown}
              </span>
              <span className="text-[17px] text-sim-sub/70 tabular-nums" style={NUM_FONT} aria-hidden="true">
                / {LEVEL_COUNT}
              </span>
            </p>
            <div className="mt-3 flex justify-center gap-1.5" aria-hidden="true">
              {Array.from({ length: LEVEL_COUNT }, (_, i) => {
                const lv = i + 1;
                return (
                  <span
                    key={lv}
                    className={`h-[5px] w-[18px] rounded-full ${cleared.includes(lv) ? "bg-sim-accent" : lv === next ? "bg-sim-ink" : "bg-sim-seg"}`}
                  />
                );
              })}
            </div>
            <p className="mt-3 text-center text-[13px] text-sim-ink">1回{LEVEL_RUN_SIZE}問。全問正解でクリアです。</p>
            <div className="mt-4 grid grid-cols-3 border-t border-sim-line pt-4">
              {stat("クリア", String(cleared.length), `/ ${LEVEL_COUNT}`)}
              {stat("問題", String(questionCount), "問")}
              {bestNow !== undefined ? stat("ベスト", String(bestNow), `/ ${LEVEL_RUN_SIZE}`) : stat("ベスト", "—")}
            </div>
          </section>
          {/* スマホ（縦・横）は下の帯のボタンで始める */}
          <button
            type="button"
            onClick={() => onStart(target)}
            className="hidden min-h-[56px] w-full items-center justify-center rounded-full bg-sim-accent px-6 text-[16px] font-bold tracking-[0.08em] text-sim-bg shadow-[0_12px_24px_-12px_var(--color-sim-accent)] motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] md:flex trl:hidden"
          >
            {targetName} をはじめる
          </button>
          <button
            type="button"
            onClick={onReadAgain}
            className="mx-auto flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[13px] text-sim-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            資料で読み直す
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="min-w-0">
          <Road shape={TALL} cleared={cleared} mixCleared={mixCleared} current={next} onPick={onStart} className="max-w-[420px] trl:hidden md:hidden" />
          <Road shape={WIDE} cleared={cleared} mixCleared={mixCleared} current={next} onPick={onStart} className="hidden max-w-[860px] trl:block md:block" />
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
      questionCount={questions.length}
      best={record?.best ?? {}}
      summary={summary}
      onStart={start}
      onBack={onBack}
      onReadAgain={onReadAgain}
    />
  );
}

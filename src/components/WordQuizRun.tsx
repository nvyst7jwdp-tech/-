import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flame, RotateCcw, Trophy, X } from "lucide-react";
import { WORDS, type Word } from "../data/trainingWords";

/**
 * ワードのクイズ（利用者の依頼で、問題数を決めずに続ける形にした）。
 * 範囲（全部・分類・商材・苦手）のワードからランダムに出し、正解したら次の問題へ進む。好きなときに「終わる」。
 * 問題は3種類：言葉→意味、意味→言葉、使い方の例の穴うめ。
 * まちがえた言葉は「苦手」に入れ、正解したら外す（端末にユーザーごとに保存）。
 * 記録は範囲ごとの「連続正解」の自己ベスト（前の10問の自己ベストの保存場所は消さずに残す）。
 */

const weakKey = (uid: string) => `gurupo_word_quiz_weak_v1:${uid}`;
const streakKey = (uid: string) => `gurupo_word_quiz_streak_best_v1:${uid}`;
/** 正解のあと、次の問題へ自動で進むまで（ms） */
const AUTO_NEXT_MS = 900;

export function loadWeak(uid: string): string[] {
  try {
    const raw = localStorage.getItem(weakKey(uid));
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}
function saveWeak(uid: string, ids: string[]) {
  try {
    localStorage.setItem(weakKey(uid), JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}
/** 範囲ごとの連続正解の自己ベスト */
export function loadStreakBest(uid: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(streakKey(uid));
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}
function saveStreakBest(uid: string, rangeKey: string, streak: number) {
  const all = loadStreakBest(uid);
  if ((all[rangeKey] ?? 0) >= streak) return;
  all[rangeKey] = streak;
  try {
    localStorage.setItem(streakKey(uid), JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

type Kind = "meaning" | "term" | "blank";
type Question = { n: number; kind: Kind; answer: Word; options: Word[]; blankText?: string };

const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** 使い方の例から言葉を伏せた文（言葉が例の中にないときは undefined） */
function blankOf(w: Word): string | undefined {
  if (!w.example || w.term.length < 2 || !w.example.includes(w.term)) return undefined;
  return w.example.split(w.term).join("（　　）");
}

/** 1問つくる。最近出た言葉はなるべく避ける */
function makeQuestion(pool: Word[], recent: string[], n: number): Question | null {
  if (pool.length === 0) return null;
  const fresh = pool.filter((w) => !recent.includes(w.id));
  const from = fresh.length > 0 ? fresh : pool;
  const answer = from[Math.floor(Math.random() * from.length)];
  // まぎらわしい選択肢：同じ範囲で同じ分類 → 同じ分類 → ほか
  const near = shuffle(pool.filter((w) => w.id !== answer.id && w.category === answer.category));
  const same = shuffle(WORDS.filter((w) => w.id !== answer.id && w.category === answer.category && !near.includes(w)));
  const rest = shuffle(WORDS.filter((w) => w.id !== answer.id && w.category !== answer.category));
  const others: Word[] = [];
  for (const w of [...near, ...same, ...rest]) {
    if (others.length >= 3) break;
    if (others.some((o) => o.short === w.short || o.term === w.term) || w.short === answer.short) continue;
    others.push(w);
  }
  const blankText = blankOf(answer);
  const r = Math.random();
  const kind: Kind = blankText && r < 0.3 ? "blank" : r < 0.65 ? "meaning" : "term";
  return { n, kind, answer, options: shuffle([answer, ...others]), blankText };
}

export function WordQuizRun({
  uid,
  pool,
  rangeKey,
  rangeLabel,
  onBack,
  onOpenWord,
  backLabel = "ワードの一覧",
  weakMode = false,
}: {
  uid: string;
  backLabel?: string;
  pool: Word[];
  /** 自己ベストを分けて保存するための範囲の名前 */
  rangeKey: string;
  rangeLabel: string;
  /** 苦手のワード：正解した言葉はこの回では出さず、なくなったら終わり */
  weakMode?: boolean;
  onBack: () => void;
  onOpenWord: (id: string) => void;
}) {
  const [left, setLeft] = useState<Word[]>(pool);
  const [recent, setRecent] = useState<string[]>([]);
  const [q, setQ] = useState<Question | null>(() => makeQuestion(pool, [], 1));
  const [chosen, setChosen] = useState<string | null>(null);
  const [answered, setAnswered] = useState(0);
  const [right, setRight] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [ended, setEnded] = useState(false);
  const [best, setBest] = useState<number | undefined>(() => loadStreakBest(uid)[rangeKey]);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const recentSize = Math.min(20, Math.floor(pool.length / 2));
  const advance = (nextLeft: Word[] = left) => {
    window.clearTimeout(timer.current);
    if (!q) return;
    const nextRecent = [q.answer.id, ...recent].slice(0, recentSize);
    setRecent(nextRecent);
    const nq = makeQuestion(nextLeft, nextRecent, q.n + 1);
    setChosen(null);
    if (!nq) setEnded(true);
    else setQ(nq);
  };

  const choose = (id: string) => {
    if (chosen || !q) return;
    setChosen(id);
    const ok = id === q.answer.id;
    setAnswered((n) => n + 1);
    const weak = new Set(loadWeak(uid));
    if (ok) weak.delete(q.answer.id);
    else weak.add(q.answer.id);
    saveWeak(uid, [...weak]);
    if (ok) {
      setRight((n) => n + 1);
      const s = streak + 1;
      setStreak(s);
      setMaxStreak((m) => Math.max(m, s));
      if (!weakMode) {
        saveStreakBest(uid, rangeKey, s);
        setBest(loadStreakBest(uid)[rangeKey]);
      }
      // 正解したら少し見せて次の問題へ
      const nextLeft = weakMode ? left.filter((w) => w.id !== q.answer.id) : left;
      if (weakMode) setLeft(nextLeft);
      timer.current = window.setTimeout(() => advance(nextLeft), AUTO_NEXT_MS);
    } else {
      setStreak(0);
      setWrongIds((w) => (w.includes(q.answer.id) ? w : [...w, q.answer.id]));
    }
  };

  const restart = () => {
    window.clearTimeout(timer.current);
    const startPool = weakMode ? pool.filter((w) => loadWeak(uid).includes(w.id)) : pool;
    setLeft(startPool);
    setRecent([]);
    setQ(makeQuestion(startPool, [], 1));
    setChosen(null);
    setAnswered(0);
    setRight(0);
    setStreak(0);
    setMaxStreak(0);
    setWrongIds([]);
    setEnded(startPool.length === 0);
  };

  const header = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        <ChevronLeft className="h-4 w-4" />
        {backLabel}
      </button>
      <span className="min-w-0 truncate text-xs text-sub">{rangeLabel}</span>
    </div>
  );

  if (ended || !q) {
    const cleared = weakMode && left.length === 0;
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        {header}
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-4">
            <section className="gurupo-drop-reveal rounded-card bg-surface p-5 text-center shadow-card">
              <p className="flex items-center justify-center gap-1.5 text-base font-bold text-ink">
                {(cleared || (maxStreak > 0 && maxStreak === best)) && <Trophy className="h-5 w-5 text-warning" />}
                {cleared ? "苦手のワードを全部正解しました" : "おつかれさまでした"}
              </p>
              <div className="mt-4 grid grid-cols-3 divide-x divide-line">
                <Num label="答えた" value={answered} unit="問" />
                <Num label="正解" value={right} unit="問" />
                <Num label="最高の連続" value={maxStreak} unit="問" />
              </div>
              <p className="mt-3 text-xs text-sub">
                {!weakMode && best !== undefined ? `この範囲の自己ベストは ${best}問連続。` : ""}まちがえた言葉は「苦手」に入ります。正解すると外れます。
              </p>
            </section>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                onClick={restart}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control bg-main-soft px-4 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                <RotateCcw className="h-4 w-4" />
                もう一度はじめる
              </button>
              <button
                type="button"
                onClick={onBack}
                className="flex min-h-[48px] items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-semibold text-ink motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                {backLabel}へ
              </button>
            </div>
          </div>
          {wrongIds.length > 0 && (
            <section className="overflow-hidden rounded-card bg-surface shadow-card">
              <p className="px-4 pt-3.5 pb-2 text-xs font-semibold text-ink">まちがえた言葉（{wrongIds.length}）</p>
              <ul className="divide-y divide-line border-t border-line">
                {wrongIds.map((id) => {
                  const w = WORDS.find((x) => x.id === id);
                  if (!w) return null;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => onOpenWord(w.id)}
                        className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink">{w.term}</span>
                          <span className="block text-xs text-sub">{w.short}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    );
  }

  const prompt =
    q.kind === "meaning" ? (
      <>
        <p className="text-xs text-sub">この言葉の意味は？</p>
        <p className="text-2xl font-bold text-ink">{q.answer.term}</p>
        <p className="text-[11px] text-sub">{q.answer.reading}</p>
      </>
    ) : q.kind === "term" ? (
      <>
        <p className="text-xs text-sub">この説明に合う言葉は？</p>
        <p className="text-base leading-relaxed font-semibold text-ink">{q.answer.short}</p>
      </>
    ) : (
      <>
        <p className="text-xs text-sub">（　　）に入る言葉は？</p>
        <p className="text-base leading-relaxed font-semibold text-ink">{q.blankText}</p>
      </>
    );
  const ok = chosen === q.answer.id;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {header}
      {/* 今の記録：連続正解・正解・自己ベスト、いつでも「終わる」 */}
      <div className="flex items-center gap-2 rounded-card bg-surface px-4 py-2.5 shadow-card">
        <Flame className={`h-5 w-5 shrink-0 ${streak > 0 ? "text-main" : "text-sub"}`} />
        <p className="min-w-0 flex-1 text-xs text-sub">
          <span className="text-lg font-semibold text-ink tabular-nums">{streak}</span>問連続
          <span className="ml-2 tabular-nums">
            正解 {right}/{answered}
          </span>
          {weakMode ? <span className="ml-2 tabular-nums">のこり {left.length}語</span> : best !== undefined ? <span className="ml-2 tabular-nums">自己ベスト {best}</span> : null}
        </p>
        <button
          type="button"
          onClick={() => {
            window.clearTimeout(timer.current);
            setEnded(true);
          }}
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-line bg-surface px-4 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          終わる
        </button>
      </div>
      <section key={q.n} className="gurupo-drop-reveal rounded-card bg-surface p-5 shadow-card">
        <p className="mb-2 text-[11px] font-semibold text-main-text tabular-nums">{q.n}問目</p>
        {prompt}
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {q.options.map((o) => {
            const isAns = o.id === q.answer.id;
            const state = !chosen ? "" : isAns ? "bg-contract-soft text-contract-text" : o.id === chosen ? "bg-error-soft text-error-text" : "bg-surface text-sub";
            return (
              <li key={o.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => choose(o.id)}
                  disabled={Boolean(chosen)}
                  className={`flex min-h-[52px] w-full items-center gap-2 rounded-control px-3.5 py-2.5 text-left text-sm leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] ${
                    state || "border border-line bg-surface text-ink active:bg-surface-2"
                  }`}
                >
                  <span className="min-w-0 flex-1">{q.kind === "meaning" ? o.short : o.term}</span>
                  {chosen && isAns && <Check className="h-4 w-4 shrink-0" />}
                  {chosen && !isAns && o.id === chosen && <X className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
        {chosen && (
          <div className="gurupo-drop-reveal mt-4 space-y-3">
            <div className="rounded-control bg-surface-2/70 p-3">
              <p className={`text-sm font-bold ${ok ? "text-contract-text" : "text-error-text"}`}>{ok ? "正解！ 次の問題へ" : "ざんねん"}</p>
              <p className="mt-1 text-sm text-ink">
                <span className="font-semibold">{q.answer.term}</span>：{q.answer.short}
              </p>
              {!ok && <p className="mt-1 text-xs leading-relaxed text-sub">{q.answer.detail}</p>}
            </div>
            {!ok && (
              <button
                type="button"
                onClick={() => advance()}
                className="flex min-h-[48px] w-full items-center justify-center gap-1 rounded-control bg-main-soft text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                次の問題
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function Num({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="px-2">
      <p className="text-[11px] text-sub">{label}</p>
      <p className="mt-0.5">
        <span className="text-3xl leading-none font-light text-ink tabular-nums">{value}</span>
        <span className="ml-0.5 text-xs text-sub">{unit}</span>
      </p>
    </div>
  );
}

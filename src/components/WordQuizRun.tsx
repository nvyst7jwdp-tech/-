import { useMemo, useState } from "react";
import { Check, ChevronLeft, RotateCcw, Trophy, X } from "lucide-react";
import { WORDS, type Word } from "../data/trainingWords";
import { ProgressRing } from "./TrainingFun";

/**
 * ワードの10問クイズ。範囲（全部・分類・商材・苦手）のワードから出す。
 * 問題は3種類：言葉→意味、意味→言葉、使い方の例の穴うめ。
 * まちがえた言葉は「苦手」に入れ、正解したら外す（端末にユーザーごとに保存）。
 */

export const QUIZ_LEN = 10;

const weakKey = (uid: string) => `gurupo_word_quiz_weak_v1:${uid}`;
const bestKey = (uid: string) => `gurupo_word_quiz_best_v1:${uid}`;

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
export function loadBest(uid: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(bestKey(uid));
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}
function saveBest(uid: string, rangeKey: string, score: number) {
  const all = loadBest(uid);
  if ((all[rangeKey] ?? -1) >= score) return;
  all[rangeKey] = score;
  try {
    localStorage.setItem(bestKey(uid), JSON.stringify(all));
  } catch {
    // ignore storage errors
  }
}

type Kind = "meaning" | "term" | "blank";
type Question = { kind: Kind; answer: Word; options: Word[]; blankText?: string };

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

function buildQuestions(pool: Word[]): Question[] {
  const picked = shuffle(pool).slice(0, QUIZ_LEN);
  return picked.map((answer, i) => {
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
    const kind: Kind = blankText && i % 3 === 2 ? "blank" : i % 2 === 0 ? "meaning" : "term";
    return { kind, answer, options: shuffle([answer, ...others]), blankText };
  });
}

export function WordQuizRun({
  uid,
  pool,
  rangeKey,
  rangeLabel,
  onBack,
  onOpenWord,
  backLabel = "ワードの一覧",
}: {
  uid: string;
  backLabel?: string;
  pool: Word[];
  /** 自己ベストを分けて保存するための範囲の名前 */
  rangeKey: string;
  rangeLabel: string;
  onBack: () => void;
  onOpenWord: (id: string) => void;
}) {
  const [round, setRound] = useState(0);
  const [retryPool, setRetryPool] = useState<Word[] | null>(null);
  // round が変わったときだけ問題を作り直す（答えている途中で入れかわらないように）
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => buildQuestions(retryPool ?? pool), [round]);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [results, setResults] = useState<{ id: string; ok: boolean }[]>([]);
  const done = idx >= questions.length;
  const q = questions[idx];

  const choose = (id: string) => {
    if (chosen || !q) return;
    setChosen(id);
    const ok = id === q.answer.id;
    setResults((r) => [...r, { id: q.answer.id, ok }]);
    const weak = new Set(loadWeak(uid));
    if (ok) weak.delete(q.answer.id);
    else weak.add(q.answer.id);
    saveWeak(uid, [...weak]);
  };
  const next = () => {
    const nextIdx = idx + 1;
    if (nextIdx >= questions.length) {
      const right = results.filter((r) => r.ok).length;
      if (!retryPool) saveBest(uid, rangeKey, right);
    }
    setIdx(nextIdx);
    setChosen(null);
  };
  const restart = (onlyWrong: boolean) => {
    if (onlyWrong) {
      const wrong = results.filter((r) => !r.ok).map((r) => WORDS.find((w) => w.id === r.id)).filter((w): w is Word => Boolean(w));
      setRetryPool(wrong);
    } else setRetryPool(null);
    setRound((n) => n + 1);
    setIdx(0);
    setChosen(null);
    setResults([]);
  };

  const right = results.filter((r) => r.ok).length;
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
      <span className="min-w-0 truncate text-xs text-sub">{retryPool ? "まちがえた言葉だけ" : rangeLabel}</span>
    </div>
  );

  if (done) {
    const total = questions.length;
    const wrong = results.filter((r) => !r.ok);
    const perfect = wrong.length === 0;
    return (
      <div className="mx-auto max-w-6xl space-y-4">
        {header}
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-4">
        <section className="gurupo-drop-reveal rounded-card bg-surface p-5 text-center shadow-card">
          <div className="relative mx-auto h-[120px] w-[120px]">
            <ProgressRing value={right} total={total} size={120} stroke={10} trackClass="text-surface-2" barClass={perfect ? "text-success" : "text-main"} />
            <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-ink tabular-nums">
              {right}
              <span className="text-sm font-normal text-sub">/{total}</span>
            </span>
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-base font-bold text-ink">
            {perfect && <Trophy className="h-5 w-5 text-warning" />}
            {perfect ? "全問正解！" : right >= total * 0.7 ? "よくできました" : "もう少し！"}
          </p>
          <p className="mt-1 text-xs text-sub">まちがえた言葉は「苦手」に入ります。正解すると外れます。</p>
        </section>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {wrong.length > 0 && (
            <button
              type="button"
              onClick={() => restart(true)}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control bg-main-soft px-4 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              <RotateCcw className="h-4 w-4" />
              まちがえた言葉をもう一度
            </button>
          )}
          <button
            type="button"
            onClick={() => restart(false)}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-4 text-sm font-semibold text-ink motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <RotateCcw className="h-4 w-4" />
            別の{QUIZ_LEN}問に挑戦
          </button>
        </div>
        </div>
        {wrong.length > 0 && (
          <section className="overflow-hidden rounded-card bg-surface shadow-card">
            <p className="px-4 pt-3.5 pb-2 text-xs font-semibold text-ink">まちがえた言葉（{wrong.length}）</p>
            <ul className="divide-y divide-line border-t border-line">
              {wrong.map((r) => {
                const w = WORDS.find((x) => x.id === r.id);
                if (!w) return null;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => onOpenWord(w.id)}
                      className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ink">{w.term}</span>
                        <span className="block text-xs text-sub">{w.short}</span>
                      </span>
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

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {header}
      {/* 進み具合：10個の点 */}
      <div className="flex items-center gap-1.5" aria-label={`${idx + 1}問目／${questions.length}問`}>
        {questions.map((_, i) => {
          const r = results[i];
          return (
            <span
              key={i}
              className={`h-2 flex-1 rounded-full ${r ? (r.ok ? "bg-success" : "bg-error") : i === idx ? "bg-main" : "bg-surface-2"}`}
            />
          );
        })}
      </div>
      <section key={`${round}-${idx}`} className="gurupo-drop-reveal rounded-card bg-surface p-5 shadow-card">
        <p className="mb-2 text-[11px] font-semibold text-main-text tabular-nums">
          {idx + 1}問目／{questions.length}問
        </p>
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
              <p className={`text-sm font-bold ${chosen === q.answer.id ? "text-contract-text" : "text-error-text"}`}>
                {chosen === q.answer.id ? "正解！" : "ざんねん"}
              </p>
              <p className="mt-1 text-sm text-ink">
                <span className="font-semibold">{q.answer.term}</span>：{q.answer.short}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-sub">{q.answer.detail}</p>
            </div>
            <button
              type="button"
              onClick={next}
              className="flex min-h-[48px] w-full items-center justify-center rounded-control bg-main-soft text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              {idx + 1 >= questions.length ? "結果を見る" : "次の問題"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

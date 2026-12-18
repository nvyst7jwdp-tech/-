import { useEffect, useState } from "react";
import { hasServiceBank, loadServiceBank } from "../data/serviceQuizBank";
import { BookOpen, Check, ChevronLeft, ChevronRight, RotateCcw, Shuffle, X } from "lucide-react";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { Burst } from "./TrainingFun";
import { TRAINING_MATERIALS } from "../data/trainingMaterials";
import { quizzesFor } from "../data/trainingLessons";
import { hasQuizBank, loadQuizBank } from "../data/quizBank";
import { SERVICE_TOPICS } from "../data/trainingServices";
import { SERVICE_DEEP } from "../data/trainingServiceDeep";
import { SERVICE_ITEMS } from "../data/trainingServiceItems";
import { WORDS, type Word } from "../data/trainingWords";

/**
 * ごちゃまぜなんでもクイズ（利用者の依頼）：勉強の商材・その他サービス・ワードの問題をまぜて出す。
 * 問題数は 20・50・100 から選べる（選んだ数は端末に覚える）。
 * ジャンルまとめのクイズもこの画面を使う（genre を渡すと、そのジャンルの商材の問題集からだけランダムに出す）。
 * 問題は今ある問題集・クイズ・ワードの説明から選ぶだけ（新しい問題や数字は作らない）。
 * ごちゃまぜは「済」の記録には使わない（あくまで腕だめし）。ジャンルまとめは全問正解で「済」。
 * 自己ベストは端末にユーザーごとに、問題数ごと（ジャンルまとめはジャンルごとも）に保存する。
 */

export const MIX_LENGTHS = [20, 50, 100] as const;
export type MixLen = (typeof MIX_LENGTHS)[number];
const DEFAULT_LEN: MixLen = 20;
const bestKey = (uid: string, len: MixLen, genre?: string) =>
  genre ? `gurupo_genre_quiz_best_v1:${uid}:${genre}:${len}` : `gurupo_mix_quiz_best_v1:${uid}:${len}`;
const lenKey = (uid: string, genre?: string) => (genre ? `gurupo_genre_quiz_len_v1:${uid}` : `gurupo_mix_quiz_len_v1:${uid}`);

export function loadMixLen(uid: string, genre?: string): MixLen {
  try {
    const v = Number(localStorage.getItem(lenKey(uid, genre)));
    return (MIX_LENGTHS as readonly number[]).includes(v) ? (v as MixLen) : DEFAULT_LEN;
  } catch {
    return DEFAULT_LEN;
  }
}
export function saveMixLen(uid: string, len: MixLen, genre?: string) {
  try {
    localStorage.setItem(lenKey(uid, genre), String(len));
  } catch {
    // ignore storage errors
  }
}

export function loadMixBest(uid: string, len: MixLen, genre?: string): number | undefined {
  try {
    const v = localStorage.getItem(bestKey(uid, len, genre));
    return v === null ? undefined : Number(v);
  } catch {
    return undefined;
  }
}
function saveMixBest(uid: string, len: MixLen, score: number, genre?: string) {
  try {
    const prev = loadMixBest(uid, len, genre);
    if (prev === undefined || score > prev) localStorage.setItem(bestKey(uid, len, genre), String(score));
  } catch {
    // ignore storage errors
  }
}

type Origin =
  | { kind: "product"; id: string; label: string }
  | { kind: "service"; serviceKind: "topic" | "item"; id: string; label: string }
  | { kind: "word"; id: string; label: string };

interface MixQuestion {
  key: string;
  question: string;
  /** 問題の上に出す、言葉そのもの（ワードの問題だけ） */
  term?: string;
  choices: string[];
  answer: number;
  explanation: string;
  origin: Origin;
}

const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const pickOne = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

async function productQuestions(n: number): Promise<MixQuestion[]> {
  // 商材を先に選び、問題集はまとめて読みこむ（問題数が多くても待ち時間をのばさない）
  const mats = shuffle(TRAINING_MATERIALS.filter((m) => !m.isGenreOverview)).slice(0, n);
  const lists = await Promise.all(mats.map(questionsOf));
  const out: MixQuestion[] = [];
  for (const [i, m] of mats.entries()) {
    const list = lists[i];
    if (list.length === 0) continue;
    const q = pickOne(list);
    out.push({
      key: `p:${m.productId}:${q.id}`,
      question: q.question,
      choices: [...q.choices],
      answer: q.answerIndex,
      explanation: q.explanation,
      origin: { kind: "product", id: m.productId, label: m.productName },
    });
  }
  return out;
}

async function serviceQuestions(n: number): Promise<MixQuestion[]> {
  const pool = [
    ...SERVICE_TOPICS.filter((t) => (SERVICE_DEEP[t.id]?.quizzes.length ?? 0) > 0).map((t) => ({
      kind: "topic" as const,
      id: t.id,
      label: t.title,
      quizzes: SERVICE_DEEP[t.id]?.quizzes ?? [],
    })),
    ...SERVICE_ITEMS.filter((s) => s.quizzes.length > 0).map((s) => ({ kind: "item" as const, id: s.id, label: s.name, quizzes: s.quizzes })),
  ];
  const picked = shuffle(pool).slice(0, n);
  // 問題集（90問）がある項目はそこから、ないものは今までの5問から1問
  const banks = await Promise.all(picked.map((p) => (hasServiceBank(p.id) ? loadServiceBank(p.id).catch(() => undefined) : undefined)));
  return picked.map((p, k) => {
    const origin = { kind: "service" as const, serviceKind: p.kind, id: p.id, label: p.label };
    const bank = banks[k];
    if (bank && bank.length > 0) {
      const q = pickOne(bank);
      return { key: `s:${q.id}`, question: q.question, choices: [...q.choices], answer: q.answerIndex, explanation: q.explanation, origin };
    }
    const i = Math.floor(Math.random() * p.quizzes.length);
    const q = p.quizzes[i];
    return { key: `s:${p.id}:${i}`, question: q.q, choices: [...q.choices], answer: q.answer, explanation: q.explain, origin };
  });
}

function wordQuestions(n: number): MixQuestion[] {
  return shuffle(WORDS)
    .slice(0, n)
    .map((answer) => {
      // まぎらわしい選択肢：同じ分類 → ほか（同じ説明は入れない）
      const others: Word[] = [];
      for (const w of [...shuffle(WORDS.filter((x) => x.category === answer.category)), ...shuffle(WORDS)]) {
        if (others.length >= 3) break;
        if (w.id === answer.id || w.short === answer.short || others.some((o) => o.short === w.short)) continue;
        others.push(w);
      }
      const options = shuffle([answer, ...others]);
      return {
        key: `w:${answer.id}`,
        question: "このワードの意味は？",
        term: answer.term,
        choices: options.map((o) => o.short),
        answer: options.findIndex((o) => o.id === answer.id),
        explanation: answer.short,
        origin: { kind: "word" as const, id: answer.id, label: answer.term },
      };
    });
}

/** 商材の問題集（ないときは今までの問題）を読みこむ */
async function questionsOf(m: (typeof TRAINING_MATERIALS)[number]) {
  if (!hasQuizBank(m.productId)) return quizzesFor(m);
  try {
    return (await loadQuizBank(m.productId)) ?? quizzesFor(m);
  } catch {
    return quizzesFor(m);
  }
}

/** ジャンルまとめ：そのジャンルの商材の問題集を全部まぜ、毎回ランダムに len 問（同じ問題は出さない） */
async function buildGenre(genre: string, len: MixLen): Promise<MixQuestion[]> {
  const mats = TRAINING_MATERIALS.filter((m) => m.genre === genre);
  const lists = await Promise.all(mats.map(questionsOf));
  const all: MixQuestion[] = mats.flatMap((m, i) =>
    lists[i].map((q) => ({
      key: `g:${m.productId}:${q.id}`,
      question: q.question,
      choices: [...q.choices],
      answer: q.answerIndex,
      explanation: q.explanation,
      origin: { kind: "product" as const, id: m.productId, label: m.isGenreOverview ? `ジャンルまとめ・${genre}` : m.productName },
    })),
  );
  return shuffle(all).slice(0, len);
}

/** ジャンルまとめで出せる問題の数（問題集を読む前の目安：問題集のある商材は90問） */
export function genreQuestionCount(genre: string): number {
  return TRAINING_MATERIALS.filter((m) => m.genre === genre).reduce((n, m) => n + (hasQuizBank(m.productId) ? 90 : quizzesFor(m).length), 0);
}

/** ごちゃまぜの内わけの目安（割合は 勉強4：その他サービス3：ワード3） */
export function mixShares(len: MixLen): { product: number; service: number; word: number } {
  const product = Math.round(len * 0.4);
  const service = Math.round(len * 0.3);
  return { product, service, word: len - product - service };
}

async function buildMix(len: MixLen): Promise<MixQuestion[]> {
  // 割合は 勉強4：その他サービス3：ワード3（足りない分はワードで埋める）
  const share = mixShares(len);
  const products = await productQuestions(share.product);
  const services = await serviceQuestions(share.service);
  const words = wordQuestions(len - products.length - services.length);
  return shuffle([...products, ...services, ...words]);
}

const ORIGIN_NAME: Record<Origin["kind"], string> = { product: "勉強", service: "その他サービス", word: "ワード" };
const ORIGIN_TONE: Record<Origin["kind"], string> = {
  product: "bg-main-soft text-main-text",
  service: "bg-appo-soft text-appo-text",
  word: "bg-accent-soft text-accent",
};

export function MixQuizRun({
  uid,
  len,
  genre,
  onPerfect,
  onBack,
  onOpenStudy,
  onOpenService,
  onOpenWord,
}: {
  uid: string;
  len: MixLen;
  /** ジャンルまとめのとき：そのジャンルの名前 */
  genre?: string;
  /** 全問正解したとき（ジャンルまとめの「済」） */
  onPerfect?: () => void;
  onBack: () => void;
  onOpenStudy: (productId: string) => void;
  onOpenService: (kind: "topic" | "item", id: string) => void;
  onOpenWord: (wordId: string) => void;
}) {
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<MixQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [results, setResults] = useState<{ q: MixQuestion; ok: boolean }[]>([]);
  // 最後の問題の解説を読んでから「結果を見る」で結果へ
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState<number | undefined>(() => loadMixBest(uid, len, genre));

  useEffect(() => {
    let alive = true;
    setQuestions(null);
    (genre ? buildGenre(genre, len) : buildMix(len)).then((qs) => {
      if (!alive) return;
      setQuestions(qs);
      setIdx(0);
      setChosen(null);
      setResults([]);
      setFinished(false);
    });
    return () => {
      alive = false;
    };
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  const done = finished && questions !== null;
  const right = results.filter((r) => r.ok).length;
  useEffect(() => {
    if (!done) return;
    saveMixBest(uid, len, right, genre);
    setBest(loadMixBest(uid, len, genre));
    if (questions && questions.length > 0 && right === questions.length) onPerfect?.();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const openOrigin = (o: Origin) => {
    if (o.kind === "product") onOpenStudy(o.id);
    else if (o.kind === "service") onOpenService(o.serviceKind, o.id);
    else onOpenWord(o.id);
  };

  const header = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        <ChevronLeft className="h-4 w-4" />
        クイズの一覧
      </button>
      <span className="min-w-0 truncate text-xs text-sub">{genre ? `ジャンルまとめ・${genre}` : "ごちゃまぜなんでもクイズ"}・{len}問</span>
    </div>
  );

  if (questions === null) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 pb-24">
        {header}
        <p role="status" className="rounded-card bg-surface py-10 text-center text-sm text-sub shadow-card">
          問題をまぜています
        </p>
      </div>
    );
  }

  if (done) {
    const perfect = right === questions.length;
    return (
      <div className="mx-auto max-w-3xl space-y-4 pb-24">
        {header}
        <section className={`${Q_CARD} p-5 text-center md:p-7`}>
          <QDecor tone="main" icon={Shuffle} />
          {perfect && (
            <div className="relative mx-auto h-0 w-0">
              <Burst big />
            </div>
          )}
          <p className={qPill("main")}>結果</p>
          <p className="mt-3 flex items-baseline justify-center gap-1">
            <span className="text-[56px] leading-none font-light text-ink tabular-nums">{right}</span>
            <span className="text-sm text-sub">/ {questions.length}問 正解</span>
          </p>
          <p className="mt-2 text-xs text-sub">
            {perfect ? "全問正解！" : right >= questions.length * 0.7 ? "よくできました" : "まちがえた所を資料で読み直そう"}
            {best !== undefined ? `・自己ベスト ${best}/${len}` : ""}
          </p>
        </section>
        {results.some((r) => !r.ok) && (
          <section className="rounded-card bg-surface px-4 py-3 shadow-card md:px-6">
            <p className="py-2 text-xs tracking-[0.14em] text-sub">まちがえた問題</p>
            <ul className="divide-y divide-line border-t border-line">
              {results
                .filter((r) => !r.ok)
                .map(({ q }) => (
                  <li key={q.key}>
                    <button
                      type="button"
                      onClick={() => openOrigin(q.origin)}
                      className="flex min-h-[56px] w-full items-center gap-3 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      <span className={`w-[5.5rem] shrink-0 rounded-full px-1 py-0.5 text-center text-[10px] font-semibold ${ORIGIN_TONE[q.origin.kind]}`}>{ORIGIN_NAME[q.origin.kind]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] text-ink">{q.term ?? q.question}</span>
                        <span className="block truncate text-[11px] text-sub">
                          {q.origin.label}・正解：{q.choices[q.answer]}
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setRound((n) => n + 1)}
            className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-control bg-main-soft px-4 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <RotateCcw className="h-4 w-4" />
            新しい{len}問でもう一度
          </button>
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[52px] items-center justify-center rounded-control border border-line bg-surface px-4 text-sm font-semibold text-ink transition-none active:bg-surface-2"
          >
            クイズの一覧へ
          </button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const answered = chosen !== null;
  const ok = chosen === q.answer;
  const choose = (i: number) => {
    if (answered) return;
    setChosen(i);
    setResults((prev) => [...prev, { q, ok: i === q.answer }]);
  };
  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIdx((n) => n + 1);
    setChosen(null);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 pb-24">
      {header}
      {/* 進み具合 */}
      <div className="flex items-center gap-3 px-1">
        <span className="text-xs text-sub tabular-nums">
          {idx + 1} / {questions.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-main" style={{ width: `${((idx + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
        </div>
        <span className="text-xs text-sub tabular-nums">正解 {right}</span>
      </div>

      <section key={q.key} className="gurupo-drop-reveal rounded-[22px] bg-surface px-5 py-6 shadow-card sm:px-8 md:py-8">
        <p className="flex flex-wrap items-center gap-2 text-[11px] text-sub">
          <span className={`rounded-full px-2 py-0.5 font-semibold ${ORIGIN_TONE[q.origin.kind]}`}>{ORIGIN_NAME[q.origin.kind]}</span>
          {q.origin.kind !== "word" && <span className="truncate">{q.origin.label}</span>}
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink">{q.question}</p>
        {q.term && <p className="mt-1 text-2xl font-bold text-ink">{q.term}</p>}
        <ul className="mt-4 space-y-2">
          {q.choices.map((c, i) => {
            const state = !answered
              ? "border border-line bg-surface text-ink active:bg-surface-2"
              : i === q.answer
                ? "bg-contract-soft text-contract-text"
                : i === chosen
                  ? "bg-error-soft text-error-text"
                  : "border border-line bg-surface text-sub";
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => choose(i)}
                  disabled={answered}
                  className={`flex min-h-[52px] w-full items-center gap-2.5 rounded-control px-3.5 py-2.5 text-left text-[14px] leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] ${state}`}
                >
                  <span className="w-5 shrink-0 text-xs text-sub tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1">{c}</span>
                  {answered && i === q.answer && <Check className="h-4 w-4 shrink-0" />}
                  {answered && i === chosen && i !== q.answer && <X className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
        {answered && (
          <div className="gurupo-drop-reveal mt-4 border-t border-line pt-4">
            <p className={`text-sm font-semibold ${ok ? "text-contract-text" : "text-error-text"}`}>{ok ? "正解！" : "ざんねん"}</p>
            {q.origin.kind !== "word" && <p className="mt-1 text-[13px] leading-relaxed text-ink">{q.explanation}</p>}
            <button
              type="button"
              onClick={() => openOrigin(q.origin)}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent]"
            >
              <BookOpen className="h-4 w-4" />
              {q.origin.kind === "word" ? "ワードでくわしく見る" : `資料で読み直す（${q.origin.label}）`}
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {answered && (
        <button
          type="button"
          onClick={next}
          className="flex min-h-[52px] w-full items-center justify-center gap-1.5 rounded-control bg-main-soft px-4 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
        >
          {idx + 1 < questions.length ? "次の問題" : "結果を見る"}
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

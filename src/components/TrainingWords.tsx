import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import {
  Play,
  RotateCcw,
  Trophy,
  AirVent,
  Building2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  Handshake,
  Megaphone,
  Search,
  Shuffle,
  Sparkles,
  UtensilsCrossed,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { WORDS, WORD_CATEGORIES, WORDS_BY_ID, searchWords, wordOfTheDay, type Word, type WordCategory } from "../data/trainingWords";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { PRODUCT_GENRES } from "../data/productMaster";
import { QUIZ_LEN, WordQuizRun, loadBest, loadWeak } from "./WordQuizRun";
import { TRAINING_MATERIALS } from "../data/trainingMaterials";

/** 商材ごとのワードの数（選ぶ所に出す） */
const WORD_COUNT_BY_PRODUCT: Record<string, number> = {};
for (const w of WORDS) for (const p of w.products ?? []) WORD_COUNT_BY_PRODUCT[p] = (WORD_COUNT_BY_PRODUCT[p] ?? 0) + 1;

/**
 * 研修タブ「ワード」：営業でよく出てくる専門用語の辞典。
 * 上に「今日のワード」、ワードの意味あてクイズ、その下に探す・分類・一覧（押すと説明が開く）。
 * 「その他サービス」の関係するワードから来たときは、そのワードを開いて見える所までスクロールする。
 */

const WORD_CATEGORY_STYLE: Record<WordCategory, { icon: ComponentType<{ className?: string }>; tile: string }> = {
  営業: { icon: Handshake, tile: "bg-main-soft text-main-text" },
  "回線・ネット": { icon: Wifi, tile: "bg-appo-soft text-appo-text" },
  "電気・ガス": { icon: Zap, tile: "bg-warning-soft text-warning-text" },
  "お金・決済": { icon: CreditCard, tile: "bg-contract-soft text-contract-text" },
  "集客・ネット": { icon: Megaphone, tile: "bg-listing-soft text-listing-text" },
  飲食店の数字: { icon: UtensilsCrossed, tile: "bg-progress-soft text-progress-text" },
  "契約・お店": { icon: FileText, tile: "bg-kick-soft text-kick-text" },
  "設備・機器": { icon: AirVent, tile: "bg-appo-soft text-appo-text" },
  "保険・不動産": { icon: Building2, tile: "bg-listing-soft text-listing-text" },
};

const chip = (on: boolean) =>
  `inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
    on ? "bg-main-soft font-semibold text-main-text" : "border border-line bg-surface text-ink active:bg-surface-2"
  }`;

/** 1つの分類で、最初に見せる数（しぼっていないとき／しぼっているとき） */
const FIRST_SHOW = 12;
const FIRST_SHOW_NARROWED = 30;
/** 「もっと見る」1回で増やす数（一度に全部出すと長くなりすぎて重いため） */
const MORE_STEP = 30;

export function TrainingWords({
  uid,
  focusRequest,
  productRequest,
}: {
  uid: string;
  focusRequest?: { id: string; n: number } | null;
  /** 勉強の商材から来たとき、その商材のワードにしぼる */
  productRequest?: { id: string; n: number } | null;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<WordCategory | null>(null);
  const [product, setProduct] = useState<string>("");
  const [openId, setOpenId] = useState<string | null>(null);
  // 分類ごとに、いま何語まで見せているか（なければ最初の数）
  // しぼりこみ（探す・分類・商材）が変わったら、見せる数は最初にもどす
  type Shown = Partial<Record<WordCategory, number>>;
  const [shownState, setShownState] = useState<{ key: string; map: Shown }>({ key: "||", map: {} });
  const today = useMemo(() => wordOfTheDay(), []);

  const list = useMemo(
    () =>
      searchWords(query).filter(
        (w) => (!category || w.category === category) && (!product || (w.products ?? []).includes(product))
      ),
    [query, category, product]
  );
  // しぼりこんでいるとき（探す・分類・商材）は全部見せる
  const narrowed = Boolean(query.trim() || category || product);
  const firstShow = narrowed ? FIRST_SHOW_NARROWED : FIRST_SHOW;
  const filterKey = `${query.trim()}|${category ?? ""}|${product}`;
  const shown: Shown = shownState.key === filterKey ? shownState.map : {};
  const setShown = (fn: (prev: Shown) => Shown, key = filterKey) =>
    setShownState((prev) => ({ key, map: fn(prev.key === key ? prev.map : {}) }));
  const collapse = (c: WordCategory) => {
    setShown((prev) => ({ ...prev, [c]: undefined }));
    window.setTimeout(() => document.getElementById(`word-cat-${c}`)?.scrollIntoView({ block: "start" }), 30);
  };
  // 10問クイズ（いまのしぼりこみの言葉から出す）
  const [run, setRun] = useState<{ pool: Word[]; key: string; label: string } | null>(null);
  const [quizTick, setQuizTick] = useState(0);
  const weakCount = useMemo(() => loadWeak(uid).filter((id) => WORDS_BY_ID[id]).length, [uid, quizTick, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const best = useMemo(() => loadBest(uid), [uid, quizTick, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const productName = product ? TRAINING_MATERIALS.find((m) => m.productId === product)?.productName ?? "" : "";
  const rangeLabel = product ? productName : category ? category : query.trim() ? `「${query.trim()}」で見つかった言葉` : "すべてのワード";
  const rangeKey = product ? `p:${product}` : category ? `c:${category}` : query.trim() ? "" : "all";
  const startQuiz = () => setRun({ pool: narrowed ? list : WORDS, key: rangeKey, label: rangeLabel });
  const startWeak = () => {
    const pool = loadWeak(uid).map((id) => WORDS_BY_ID[id]).filter((w): w is Word => Boolean(w));
    setRun({ pool, key: "", label: "苦手のワード" });
  };

  const grouped = useMemo(
    () =>
      WORD_CATEGORIES.map((c) => ({ category: c, words: list.filter((w) => w.category === c) })).filter(
        (g) => g.words.length > 0
      ),
    [list]
  );

  // 外（その他サービス）や関係するワードから開く：絞り込みを外して、その行を開いて見える所へ
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const jumpTo = (id: string) => {
    setQuery("");
    setCategory(null);
    setProduct("");
    const c = WORDS_BY_ID[id]?.category;
    if (c) {
      const idx = WORDS.filter((w) => w.category === c).findIndex((w) => w.id === id);
      setShown((prev) => ({ ...prev, [c]: Math.max(prev[c] ?? FIRST_SHOW, idx + 6) }), "||");
    }
    setOpenId(id);
    window.setTimeout(() => rowRefs.current[id]?.scrollIntoView({ block: "center", behavior: "smooth" }), 60);
  };
  const handled = useRef(0);
  useEffect(() => {
    if (!focusRequest || focusRequest.n === handled.current) return;
    handled.current = focusRequest.n;
    jumpTo(focusRequest.id);
  }, [focusRequest]);
  const handledProduct = useRef(0);
  useEffect(() => {
    if (!productRequest || productRequest.n === handledProduct.current) return;
    handledProduct.current = productRequest.n;
    setQuery("");
    setCategory(null);
    setOpenId(null);
    setProduct(productRequest.id);
    window.setTimeout(() => document.getElementById("word-list-top")?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  }, [productRequest]);

  if (run) {
    return (
      <WordQuizRun
        uid={uid}
        pool={run.pool}
        rangeKey={run.key || "tmp"}
        rangeLabel={run.label}
        onBack={() => {
          setRun(null);
          setQuizTick((n) => n + 1);
        }}
        onOpenWord={(id) => {
          setRun(null);
          jumpTo(id);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {/* 今日のワード */}
        <section className="relative isolate overflow-hidden rounded-card bg-linear-to-br from-main to-main-glow p-4 text-white shadow-raised md:p-5">
          <span aria-hidden="true" className="pointer-events-none absolute -right-8 -bottom-10 h-40 w-40 rounded-full border-[22px] border-white/10" />
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
            <Sparkles className="h-3.5 w-3.5" />
            今日のワード
          </p>
          <p className="mt-2 text-2xl font-bold">{today.term}</p>
          <p className="text-[11px] text-white/80">{today.reading}・{today.category}</p>
          <p className="mt-2 text-sm leading-relaxed">{today.short}</p>
          <button
            type="button"
            onClick={() => jumpTo(today.id)}
            className="mt-3 inline-flex min-h-[40px] items-center gap-1 rounded-control bg-surface px-3.5 text-xs font-bold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            くわしく見る
          </button>
        </section>

        <WordQuiz />
      </div>

      {/* 探す・分類 */}
      <div className="space-y-2.5">
        <label className="flex min-h-[46px] items-center gap-2 rounded-control bg-surface px-3.5 shadow-card">
          <Search className="h-4 w-4 shrink-0 text-sub" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ワードを探す（例：転用、kWh、客単価）"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-sub"
          />
          {query && (
            <button type="button" aria-label="消す" onClick={() => setQuery("")} className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" onClick={() => setCategory(null)} className={chip(category === null)}>
            すべて <span className="text-[11px] text-sub">{WORDS.length}</span>
          </button>
          {WORD_CATEGORIES.map((c) => {
            const Icon = WORD_CATEGORY_STYLE[c].icon;
            return (
              <button key={c} type="button" onClick={() => setCategory(category === c ? null : c)} className={chip(category === c)}>
                <Icon className="h-3.5 w-3.5" />
                {c}
              </button>
            );
          })}
        </div>
        <label className="flex min-h-[46px] items-center gap-2 rounded-control border border-line bg-surface px-3.5">
          <BookOpen className="h-4 w-4 shrink-0 text-main" />
          <span className="shrink-0 text-xs text-sub">商材から</span>
          <select
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink outline-none"
            aria-label="商材でしぼる"
          >
            <option value="">すべての商材</option>
            {PRODUCT_GENRES.map((g) => {
              const items = TRAINING_MATERIALS.filter((m) => m.genre === g && !m.isGenreOverview);
              if (items.length === 0) return null;
              return (
                <optgroup key={g} label={g}>
                  {items.map((m) => (
                    <option key={m.productId} value={m.productId}>
                      {m.productName}（{WORD_COUNT_BY_PRODUCT[m.productId] ?? 0}語）
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
          {product && (
            <button type="button" aria-label="商材のしぼりこみを消す" onClick={() => setProduct("")} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-2">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
      </div>

      {/* 10問クイズ：いまのしぼりこみ（商材・分類・探す）の言葉から出す */}
      <section className={`${Q_CARD} p-4`}>
        <QDecor tone="main" icon={Trophy} />
        <div className="flex flex-wrap items-center gap-2">
          <p className={qPill("main")}>
            <Trophy className="h-3.5 w-3.5" />
            {QUIZ_LEN}問クイズ
          </p>
          <span className="min-w-0 truncate text-xs text-sub">
            {rangeLabel}（{(narrowed ? list : WORDS).length}語から）
            {rangeKey && best[rangeKey] !== undefined ? `・自己ベスト ${best[rangeKey]}/${QUIZ_LEN}` : ""}
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={startQuiz}
            disabled={(narrowed ? list : WORDS).length < 4}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control bg-main-soft px-4 text-sm font-semibold text-main-text disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Play className="h-4 w-4" />
            {product ? "この商材の言葉で挑戦" : category ? `「${category}」で挑戦` : "クイズに挑戦"}
          </button>
          <button
            type="button"
            onClick={startWeak}
            disabled={weakCount === 0}
            className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-4 text-sm font-semibold text-ink disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <RotateCcw className="h-4 w-4" />
            苦手のワード（{weakCount}語）
          </button>
        </div>
        {!narrowed && <p className="mt-2 text-[11px] text-sub">「商材から」や分類で選ぶと、その言葉だけで出題します。</p>}
      </section>

      <p id="word-list-top" className="scroll-mt-4 px-1 text-xs text-sub">
        {narrowed ? `${list.length}語が見つかりました` : `全部で ${WORDS.length}語`}
      </p>

      {/* 一覧（分類ごとの白いパネル。iPad・PC は2段） */}
      {grouped.length === 0 ? (
        <p className="rounded-card bg-surface p-6 text-center text-xs text-sub shadow-card">見つかりませんでした。ひらがなや別の言い方でも探せます。</p>
      ) : (
        <div className="gap-4 space-y-4 md:columns-2 md:space-y-0">
          {grouped.map((g) => {
            const st = WORD_CATEGORY_STYLE[g.category];
            const Icon = st.icon;
            return (
              <section key={g.category} id={`word-cat-${g.category}`} className="scroll-mt-4 mb-4 break-inside-avoid overflow-hidden rounded-card bg-surface shadow-card">
                <p className="flex items-center gap-2 px-4 pt-3.5 pb-2 text-xs font-semibold text-ink">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-badge ${st.tile}`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {g.category}
                  <span className="text-[11px] font-normal text-sub">{g.words.length}語</span>
                </p>
                <ul>
                  {g.words.slice(0, shown[g.category] ?? firstShow).map((w) => (
                    <WordRow
                      key={w.id}
                      word={w}
                      open={openId === w.id}
                      onToggle={() => setOpenId(openId === w.id ? null : w.id)}
                      onJump={jumpTo}
                      refFn={(el) => {
                        rowRefs.current[w.id] = el;
                      }}
                    />
                  ))}
                </ul>
                {(() => {
                  const now = Math.min(shown[g.category] ?? firstShow, g.words.length);
                  const rest = g.words.length - now;
                  if (rest <= 0 && now <= firstShow) return null;
                  return (
                    <div className="flex border-t border-line">
                      {rest > 0 && (
                        <button
                          type="button"
                          onClick={() => setShown((prev) => ({ ...prev, [g.category]: now + MORE_STEP }))}
                          className="flex min-h-[48px] flex-1 items-center justify-center gap-1 text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                        >
                          もっと見る（あと{rest}語）
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {now > firstShow && (
                        <button
                          type="button"
                          onClick={() => collapse(g.category)}
                          className={`flex min-h-[48px] flex-1 items-center justify-center gap-1 text-xs font-semibold text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 ${rest > 0 ? "border-l border-line" : ""}`}
                        >
                          たたむ
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })()}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function WordRow({
  word,
  open,
  onToggle,
  onJump,
  refFn,
}: {
  word: Word;
  open: boolean;
  onToggle: () => void;
  onJump: (id: string) => void;
  refFn: (el: HTMLLIElement | null) => void;
}) {
  return (
    <li ref={refFn} className={`border-t border-line ${open ? "bg-main-soft/35" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className={`text-sm ${open ? "font-bold text-main-text" : "font-semibold text-ink"}`}>{word.term}</span>
            <span className="text-[10px] text-sub">{word.reading}</span>
          </span>
          <span className="block text-xs leading-relaxed text-sub">{word.short}</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-sub ${open ? "rotate-180" : ""}`} />
      </button>
      <div className="gurupo-accordion-body" data-open={open ? "true" : "false"}>
        <div className="gurupo-accordion-inner">
          {open && (
          <div className="space-y-2.5 px-4 pb-4">
            <p className="text-[13px] leading-relaxed text-ink">{word.detail}</p>
            {word.example && (
              <p className="rounded-control bg-surface p-2.5 text-xs leading-relaxed text-ink">
                <span className="mr-1 text-[10px] font-semibold text-accent-text">使い方</span>
                {word.example}
              </p>
            )}
            {word.related && word.related.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-sub">関係する：</span>
                {word.related.map((id) =>
                  WORDS_BY_ID[id] ? (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onJump(id)}
                      className="inline-flex min-h-[32px] items-center rounded-full border border-line bg-surface px-2.5 text-[11px] text-ink transition-none active:bg-surface-2"
                    >
                      {WORDS_BY_ID[id].term}
                    </button>
                  ) : null
                )}
              </div>
            )}
          </div>
          )}
        </div>
      </div>
    </li>
  );
}

/** 意味あてクイズ：ワードを1つ出して、4つの説明から正しいものを選ぶ */
function WordQuiz() {
  const pick = () => {
    const pool = [...WORDS].sort(() => Math.random() - 0.5);
    const answer = pool[0];
    const others = pool.filter((w) => w.id !== answer.id && w.category === answer.category).slice(0, 3);
    const fill = pool.filter((w) => w.id !== answer.id && !others.includes(w)).slice(0, 3 - others.length);
    const options = [answer, ...others, ...fill].sort(() => Math.random() - 0.5);
    return { answer, options };
  };
  const [q, setQ] = useState(pick);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const choose = (id: string) => {
    if (chosen) return;
    setChosen(id);
    setScore((s) => ({ right: s.right + (id === q.answer.id ? 1 : 0), total: s.total + 1 }));
  };
  const next = () => {
    setQ(pick());
    setChosen(null);
  };
  return (
    <section className={`${Q_CARD} p-4 md:p-5`}>
      <QDecor tone="accent" icon={BookOpen} />
      <div className="flex items-center justify-between gap-2">
        <p className={qPill("accent")}>意味あてクイズ</p>
        <span className="text-[11px] text-sub">
          {score.total > 0 ? `${score.total}問中 ${score.right}問 正解` : "4つから選んでね"}
        </span>
      </div>
      <p className="mt-3 text-xs text-sub">このワードの意味は？</p>
      <p key={q.answer.id} className="gurupo-drop-reveal text-xl font-bold text-ink">{q.answer.term}</p>
      <ul className="mt-2.5 space-y-1.5">
        {q.options.map((o) => {
          const isAns = o.id === q.answer.id;
          const state = !chosen ? "" : isAns ? "bg-contract-soft text-contract-text" : o.id === chosen ? "bg-error-soft text-error-text" : "text-sub";
          return (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => choose(o.id)}
                disabled={Boolean(chosen)}
                className={`flex min-h-[44px] w-full items-center rounded-control px-3 py-2 text-left text-xs leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] ${
                  state || "border border-line bg-surface text-ink active:bg-surface-2"
                }`}
              >
                {o.short}
              </button>
            </li>
          );
        })}
      </ul>
      {chosen && (
        <div className="gurupo-drop-reveal mt-2.5 flex items-center gap-2">
          <p className={`flex-1 text-xs font-semibold ${chosen === q.answer.id ? "text-contract-text" : "text-error-text"}`}>
            {chosen === q.answer.id ? "正解！" : `ざんねん。正しくは「${q.answer.short}」`}
          </p>
          <button
            type="button"
            onClick={next}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-control border border-line bg-surface px-3 text-xs font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Shuffle className="h-3.5 w-3.5" />
            次の問題
          </button>
        </div>
      )}
    </section>
  );
}

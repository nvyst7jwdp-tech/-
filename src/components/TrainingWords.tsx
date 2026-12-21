import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronDown, ChevronUp, Search, Shuffle, Sparkles, X } from "lucide-react";
import { WORDS, WORD_CATEGORIES, WORDS_BY_ID, searchWords, type Word, type WordCategory } from "../data/trainingWords";
import { FIELD_PRODUCTS, PRODUCT_FIELD, STUDY_FIELDS } from "../data/studyFields";
import type { ServiceCategory } from "../data/trainingServices";
import { essentialWords } from "../lib/wordEssentials";
import { TR_FIELD, TR_ITEM, TR_PILL, TrFieldTiles, TrSection, fieldIcon } from "./TrainingKit";
import { TRAINING_MATERIALS, TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";

/** 商材ごとのワードの数（選ぶ所に出す） */
const WORD_COUNT_BY_PRODUCT: Record<string, number> = {};
for (const w of WORDS) for (const p of w.products ?? []) WORD_COUNT_BY_PRODUCT[p] = (WORD_COUNT_BY_PRODUCT[p] ?? 0) + 1;

/**
 * 研修タブ「ワード」：営業でよく出てくる専門用語の辞典（利用者の依頼で並びを直した）。
 * 上にジャンルの札（「すべて」は無い。選んだジャンルは端末に覚える）、その下に「言葉をさがす」と「ワードのクイズ」。
 * つぎに「◯◯で まず押さえる◯語」（そのジャンルの商材にいちばん多く出てくる言葉。選び方は src/lib/wordEssentials.ts）、
 * そのあと「◯◯のほかの言葉」を分類ごとに細い線の行で並べる（押すと説明が開く。「もっと見る」「たたむ」）。
 * さがすときは全部のジャンルから探す。意味あてクイズ・苦手の入口はクイズタブにある。
 */

/** 選んだジャンルの保存場所（端末にユーザーごと） */
const fieldKey = (uid: string) => `gurupo_word_field_v1:${uid}`;
function loadField(uid: string): ServiceCategory {
  try {
    const v = localStorage.getItem(fieldKey(uid));
    if (v && (STUDY_FIELDS as string[]).includes(v)) return v as ServiceCategory;
  } catch {
    // ignore storage errors
  }
  return STUDY_FIELDS[0];
}

/** その言葉が出てくるジャンル（商材の分野）。商材の付いていない言葉は空 */
const fieldsOfWord = (w: Word): ServiceCategory[] => [...new Set((w.products ?? []).map((id) => PRODUCT_FIELD[id]).filter(Boolean))];

/** 1つの分類で、最初に見せる数（ジャンルの一覧／さがしているとき） */
const FIRST_SHOW = 12;
const FIRST_SHOW_NARROWED = 30;
/** 「もっと見る」1回で増やす数（一度に全部出すと長くなりすぎて重いため） */
const MORE_STEP = 30;

export function TrainingWords({
  uid,
  focusRequest,
  productRequest,
  onOpenQuiz,
  tabs,
}: {
  uid: string;
  focusRequest?: { id: string; n: number } | null;
  /** 勉強の商材から来たとき、その商材のワードにしぼる */
  productRequest?: { id: string; n: number } | null;
  /** 研修タブの「クイズ」で、ワードのクイズを開く（いまのしぼりこみ＝商材、または選んでいるジャンル） */
  onOpenQuiz: (range: { product?: string; field?: ServiceCategory }) => void;
  /** スマホ横で右の列の上に出す切り替え */
  tabs?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [field, setFieldState] = useState<ServiceCategory>(() => loadField(uid));
  const setField = (f: ServiceCategory) => {
    setFieldState(f);
    try {
      localStorage.setItem(fieldKey(uid), f);
    } catch {
      // ignore storage errors
    }
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [product, setProduct] = useState<string>("");
  const [openId, setOpenId] = useState<string | null>(null);
  // 分類ごとに、いま何語まで見せているか（なければ最初の数）。しぼりこみが変わったら最初にもどす
  type Shown = Partial<Record<WordCategory, number>>;
  const [shownState, setShownState] = useState<{ key: string; map: Shown }>({ key: "", map: {} });

  // さがす・商材でしぼっているときは、全部のジャンルから
  const searching = query.trim().length > 0;
  const narrowed = searching || Boolean(product);
  // まず押さえる言葉（そのジャンルの商材にいちばん多く出てくる言葉）
  const essentials = useMemo(() => essentialWords(WORDS, FIELD_PRODUCTS[field]), [field]);
  const list = useMemo(() => {
    if (narrowed) return searchWords(query).filter((w) => !product || (w.products ?? []).includes(product));
    const top = new Set(essentials.map((w) => w.id));
    return WORDS.filter((w) => !top.has(w.id) && (w.products ?? []).some((id) => PRODUCT_FIELD[id] === field));
  }, [query, product, field, narrowed, essentials]);
  const firstShow = narrowed ? FIRST_SHOW_NARROWED : FIRST_SHOW;
  const filterKey = `${query.trim()}|${product}|${narrowed ? "" : field}`;
  const shown: Shown = shownState.key === filterKey ? shownState.map : {};
  const setShown = (fn: (prev: Shown) => Shown, key = filterKey) =>
    setShownState((prev) => ({ key, map: fn(prev.key === key ? prev.map : {}) }));
  const collapse = (c: WordCategory) => {
    setShown((prev) => ({ ...prev, [c]: undefined }));
    window.setTimeout(() => document.getElementById(`word-cat-${c}`)?.scrollIntoView({ block: "start" }), 30);
  };

  const grouped = useMemo(
    () =>
      WORD_CATEGORIES.map((c) => ({ category: c, words: list.filter((w) => w.category === c) })).filter(
        (g) => g.words.length > 0
      ),
    [list]
  );

  // 外（その他サービス・クイズ）や関係するワードから開く：その言葉のジャンルに切り替え、その行を開いて見える所へ。
  // 商材の付いていない言葉はどのジャンルにも出ないので、さがす欄にその言葉を入れて出す
  const rowRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const jumpTo = (id: string) => {
    const w = WORDS_BY_ID[id];
    if (!w) return;
    setProduct("");
    const fs = fieldsOfWord(w);
    if (fs.length === 0) {
      setQuery(w.term);
      setSearchOpen(true);
    } else {
      const f = fs.includes(field) ? field : fs[0];
      setQuery("");
      if (f !== field) setField(f);
      const top = essentialWords(WORDS, FIELD_PRODUCTS[f]);
      if (!top.some((x) => x.id === id)) {
        const topIds = new Set(top.map((x) => x.id));
        const idx = WORDS.filter(
          (x) => x.category === w.category && !topIds.has(x.id) && (x.products ?? []).some((p) => PRODUCT_FIELD[p] === f),
        ).findIndex((x) => x.id === id);
        setShown((prev) => ({ ...prev, [w.category]: Math.max(prev[w.category] ?? FIRST_SHOW, idx + 6) }), `||${f}`);
      }
    }
    setOpenId(id);
    window.setTimeout(() => rowRefs.current[id]?.scrollIntoView({ block: "center", behavior: "smooth" }), 60);
  };
  const handled = useRef(0);
  useEffect(() => {
    if (!focusRequest || focusRequest.n === handled.current) return;
    handled.current = focusRequest.n;
    jumpTo(focusRequest.id);
  }, [focusRequest]); // eslint-disable-line react-hooks/exhaustive-deps
  const handledProduct = useRef(0);
  useEffect(() => {
    if (!productRequest || productRequest.n === handledProduct.current) return;
    handledProduct.current = productRequest.n;
    setQuery("");
    setOpenId(null);
    setSearchOpen(true);
    setProduct(productRequest.id);
    const f = PRODUCT_FIELD[productRequest.id];
    if (f) setField(f);
    window.setTimeout(() => document.getElementById("word-list-top")?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  }, [productRequest]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id: string) => setOpenId(openId === id ? null : id);
  const productName = product ? TRAINING_MATERIALS_BY_ID[product]?.productName ?? "" : "";

  return (
    <div className="tr-scope flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-[1600px] space-y-5 pt-3 trl:pt-2 md:px-2 lg:pt-4">
        {tabs && <div className="hidden border-b border-sim-line trl:block">{tabs}</div>}
        <TrFieldTiles
          noAll
          value={field}
          onChange={(f) => {
            if (f === "すべて") return;
            setField(f);
            setQuery("");
            setProduct("");
            setOpenId(null);
          }}
        />

        {/* 言葉をさがす（白地に細い線）・ワードのクイズ（ミント） */}
        <div className="grid grid-cols-2 gap-2.5 md:max-w-[560px]">
          <button
            type="button"
            aria-expanded={searchOpen || narrowed}
            onClick={() => setSearchOpen((v) => !v)}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-sim-line bg-sim-bg px-4 text-[15px] text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
          >
            <Search className="h-5 w-5 shrink-0" aria-hidden="true" />
            言葉をさがす
          </button>
          <button
            type="button"
            onClick={() => onOpenQuiz(product ? { product } : { field })}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-sim-accent px-4 text-[15px] font-bold text-sim-bg motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
            ワードのクイズ
          </button>
        </div>

        {/* さがす：言葉（全部のジャンルから）・商材から */}
        {(searchOpen || narrowed) && (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <label className={TR_FIELD}>
              <Search className="h-5 w-5 shrink-0 text-sim-sub" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="全部のジャンルから探す（例：転用、kWh、客単価）"
                className="min-w-0 flex-1 self-stretch bg-transparent py-2 text-ink outline-none placeholder:text-sim-sub"
              />
              {query && (
                <button type="button" aria-label="消す" onClick={() => setQuery("")} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sim-sub">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <label className={TR_FIELD}>
              <BookOpen className="h-5 w-5 shrink-0 text-sim-sub" />
              <span className="shrink-0 text-[13px] text-sim-sub">商材から</span>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="min-w-0 flex-1 self-stretch bg-transparent py-2 text-ink outline-none"
                aria-label="商材でしぼる"
              >
                <option value="">すべての商材</option>
                {STUDY_FIELDS.map((g) => {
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
                <button type="button" aria-label="商材のしぼりこみを消す" onClick={() => setProduct("")} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sim-sub">
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
          </div>
        )}

        {/* まず押さえる言葉（さがしている間は出さない） */}
        {!narrowed && essentials.length > 0 && (
          <TrSection title={`${field}で まず押さえる${essentials.length}語`} sub="このジャンルの商材に、いちばん多く出てくる言葉" icon={fieldIcon(field)}>
            <ol className="grid grid-cols-1 gap-3 trl:grid-cols-2 md:grid-cols-2 lg:grid-cols-3">
              {essentials.map((w, i) => {
                const open = openId === w.id;
                return (
                  <li
                    key={w.id}
                    ref={(el) => {
                      rowRefs.current[w.id] = el;
                    }}
                    className={`min-w-0 overflow-hidden rounded-[16px] border-2 border-sim-ink bg-sim-bg ${open ? "col-span-full" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggle(w.id)}
                      aria-expanded={open}
                      className="flex min-h-[76px] w-full items-start gap-3 px-4 py-3.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg/60"
                    >
                      <span className="w-7 shrink-0 text-[20px] leading-tight font-bold text-sim-ink tabular-nums">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-[17px] leading-snug font-bold text-sim-ink">{w.term}</span>
                        <span className="mt-1 block text-[13px] leading-relaxed text-sim-sub">{w.short}</span>
                      </span>
                      <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-sim-sub ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                    {open && <WordDetail word={w} onJump={jumpTo} showShort={false} />}
                  </li>
                );
              })}
            </ol>
          </TrSection>
        )}

        <TrSection
          id="word-list-top"
          title={searching ? "さがした結果" : product ? `${productName}の言葉` : `${field}のほかの言葉`}
          sub={searching ? `全部のジャンルから ・ ${list.length}語` : `分類ごとに${firstShow}語ずつ ・ ${list.length}語`}
          icon={narrowed ? Search : undefined}
        >
          {grouped.length === 0 ? (
            <p className={`${TR_ITEM} p-6 text-center text-sm text-sim-sub`}>見つかりませんでした。ひらがなや別の言い方でも探せます。</p>
          ) : (
            <div className="space-y-6 pb-6">
              {grouped.map((g) => {
                const now = Math.min(shown[g.category] ?? firstShow, g.words.length);
                const rest = g.words.length - now;
                return (
                  <section key={g.category} id={`word-cat-${g.category}`} className="scroll-mt-28 space-y-1">
                    <p className="px-1 text-[13px] text-sim-sub">
                      <span className="font-semibold text-sim-ink">{g.category}</span> ・ {g.words.length}語
                    </p>
                    <ul className="grid grid-cols-1 gap-x-8 border-t border-sim-line trl:grid-cols-2 md:grid-cols-2">
                      {g.words.slice(0, now).map((w) => (
                        <WordRow
                          key={w.id}
                          word={w}
                          open={openId === w.id}
                          onToggle={() => toggle(w.id)}
                          onJump={jumpTo}
                          refFn={(el) => {
                            rowRefs.current[w.id] = el;
                          }}
                        />
                      ))}
                    </ul>
                    {(rest > 0 || now > firstShow) && (
                      <div className="flex gap-2.5 pt-2">
                        {rest > 0 && (
                          <button type="button" onClick={() => setShown((prev) => ({ ...prev, [g.category]: now + MORE_STEP }))} className={TR_PILL}>
                            もっと見る（あと{rest}語）
                            <ChevronDown className="h-4 w-4" />
                          </button>
                        )}
                        {now > firstShow && (
                          <button type="button" onClick={() => collapse(g.category)} className={TR_PILL}>
                            たたむ
                            <ChevronUp className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </TrSection>
      </div>
    </div>
  );
}

/** 言葉のくわしい説明（説明・使い方・関係する言葉） */
function WordDetail({ word, onJump, showShort = true }: { word: Word; onJump: (id: string) => void; showShort?: boolean }) {
  return (
    <div className="gurupo-sim-fade space-y-2.5 border-t border-sim-line px-4 py-4">
      <p className="text-[13px] text-sim-sub">{word.reading}</p>
      {showShort && <p className="text-[14px] font-semibold leading-relaxed text-sim-ink">{word.short}</p>}
      <p className="text-[14px] leading-relaxed text-sim-ink">{word.detail}</p>
      {word.example && (
        <p className="rounded-[12px] bg-sim-seg p-3 text-[13px] leading-relaxed text-sim-ink">
          <span className="mr-1.5 text-[12px] font-semibold text-sim-sub">使い方</span>
          {word.example}
        </p>
      )}
      {word.related && word.related.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] text-sim-sub">関係する：</span>
          {word.related.map((id) =>
            WORDS_BY_ID[id] ? (
              <button
                key={id}
                type="button"
                onClick={() => onJump(id)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-sim-line bg-sim-bg px-3.5 text-[13px] text-sim-ink transition-none active:bg-sim-seg"
              >
                {WORDS_BY_ID[id].term}
              </button>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}

/** 一覧の1行（細い線で区切る）：言葉・意味1行・右に開く印。押すと説明が開く */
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
    <li ref={refFn} className={`min-w-0 border-b border-sim-line ${open ? "col-span-full" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[60px] w-full items-center gap-3 px-1 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg/60"
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words text-[16px] leading-snug text-sim-ink">{word.term}</span>
          <span className="mt-0.5 block truncate text-[13px] text-sim-sub">{word.short}</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-sim-sub ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && <WordDetail word={word} onJump={onJump} />}
    </li>
  );
}

/** 意味あてクイズ：ワードを1つ出して、4つの説明から正しいものを選ぶ（研修タブの「クイズ」で使う） */
export function WordQuiz() {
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
    <section className={`${TR_ITEM} p-4 md:p-5`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[15px] font-bold text-sim-ink">意味あてクイズ</p>
        <span className="text-[12px] text-sim-sub">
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

import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  AirVent,
  Building2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Layers,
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
import { PRODUCT_FIELD, STUDY_FIELDS } from "../data/studyFields";
import {
  TR_FIELD,
  TR_GRID,
  TR_ITEM,
  TR_PILL,
  TrActions,
  TrBottomBar,
  TrFieldTiles,
  TrHero,
  TrItemCard,
  TrLayout,
  TrMarkBox,
  TrSection,
  fieldIcon,
  initialOf,
  type TrField,
} from "./TrainingKit";
import { loadStreakBest, loadWeak } from "./WordQuizRun";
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
  営業: { icon: Handshake, tile: "bg-sim-seg text-sim-ink" },
  "回線・ネット": { icon: Wifi, tile: "bg-sim-seg text-sim-ink" },
  "電気・ガス": { icon: Zap, tile: "bg-sim-seg text-sim-ink" },
  "お金・決済": { icon: CreditCard, tile: "bg-sim-seg text-sim-ink" },
  "集客・ネット": { icon: Megaphone, tile: "bg-sim-seg text-sim-ink" },
  飲食店の数字: { icon: UtensilsCrossed, tile: "bg-sim-seg text-sim-ink" },
  "契約・お店": { icon: FileText, tile: "bg-sim-seg text-sim-ink" },
  "設備・機器": { icon: AirVent, tile: "bg-sim-seg text-sim-ink" },
  "保険・不動産": { icon: Building2, tile: "bg-sim-seg text-sim-ink" },
};

const chip = (on: boolean) =>
  `inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] transition-none [-webkit-tap-highlight-color:transparent] ${
    on ? "border-2 border-sim-accent bg-sim-accent-soft font-bold text-sim-ink" : "border border-sim-line bg-sim-bg text-sim-ink active:bg-sim-seg"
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
  onOpenQuiz,
  onOpenMeaningQuiz,
  tabs,
}: {
  uid: string;
  focusRequest?: { id: string; n: number } | null;
  /** 勉強の商材から来たとき、その商材のワードにしぼる */
  productRequest?: { id: string; n: number } | null;
  /** 研修タブの「クイズ」で、ワードのクイズを開く（いまのしぼりこみ＝商材・分類、または苦手） */
  onOpenQuiz: (range: { product?: string; category?: WordCategory; weak?: boolean }) => void;
  /** 研修タブの「クイズ」で、意味あてクイズを開く */
  onOpenMeaningQuiz: () => void;
  /** スマホ横で右の列の上に出す切り替え */
  tabs?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  // 分野の札（8分野）。言葉が出てくる商材の分野でしぼる（商材の付いていない言葉は「すべて」だけに出る）
  const [field, setField] = useState<TrField>("すべて");
  const [panel, setPanel] = useState<"search" | "category" | null>(null);
  const [category, setCategory] = useState<WordCategory | null>(null);
  const [product, setProduct] = useState<string>("");
  const [openId, setOpenId] = useState<string | null>(null);
  // 分類ごとに、いま何語まで見せているか（なければ最初の数）
  // しぼりこみ（探す・分類・商材）が変わったら、見せる数は最初にもどす
  type Shown = Partial<Record<WordCategory, number>>;
  const [shownState, setShownState] = useState<{ key: string; map: Shown }>({ key: "|||すべて", map: {} });
  const today = useMemo(() => wordOfTheDay(), []);

  const list = useMemo(
    () =>
      searchWords(query).filter(
        (w) =>
          (!category || w.category === category) &&
          (!product || (w.products ?? []).includes(product)) &&
          (field === "すべて" || (w.products ?? []).some((id) => PRODUCT_FIELD[id] === field))
      ),
    [query, category, product, field]
  );
  // しぼりこんでいるとき（探す・分類・商材）は全部見せる
  const narrowed = Boolean(query.trim() || category || product);
  const firstShow = narrowed ? FIRST_SHOW_NARROWED : FIRST_SHOW;
  const filterKey = `${query.trim()}|${category ?? ""}|${product}|${field}`;
  const shown: Shown = shownState.key === filterKey ? shownState.map : {};
  const setShown = (fn: (prev: Shown) => Shown, key = filterKey) =>
    setShownState((prev) => ({ key, map: fn(prev.key === key ? prev.map : {}) }));
  const collapse = (c: WordCategory) => {
    setShown((prev) => ({ ...prev, [c]: undefined }));
    window.setTimeout(() => document.getElementById(`word-cat-${c}`)?.scrollIntoView({ block: "start" }), 30);
  };
  // クイズは研修タブの「クイズ」で解く。ここでは入口だけ（苦手の数と自己ベストを見せる）
  const weakCount = useMemo(() => loadWeak(uid).filter((id) => WORDS_BY_ID[id]).length, [uid]);
  const best = useMemo(() => loadStreakBest(uid), [uid]);
  const rangeKey = product ? `p:${product}` : category ? `c:${category}` : "all";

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
    setField("すべて");
    const c = WORDS_BY_ID[id]?.category;
    if (c) {
      const idx = WORDS.filter((w) => w.category === c).findIndex((w) => w.id === id);
      setShown((prev) => ({ ...prev, [c]: Math.max(prev[c] ?? FIRST_SHOW, idx + 6) }), "|||すべて");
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
    setField("すべて");
    setPanel("search");
    setProduct(productRequest.id);
    window.setTimeout(() => document.getElementById("word-list-top")?.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  }, [productRequest]);

  const quizLabel = product ? "この商材の言葉で挑戦" : category ? `「${category}」で挑戦` : "ワードのクイズ";
  return (
    <div className="tr-scope flex flex-1 flex-col">
      <TrLayout
        trlTabs={tabs}
        hero={
          <TrHero
            label={`今日のワード ・ ${today.category}`}
            title={today.reading}
            titleSub="読み方"
            big={today.term}
            bigSize="word"
            lines={[today.short]}
            onClick={() => jumpTo(today.id)}
            ariaLabel={`今日のワード「${today.term}」をくわしく見る`}
            stats={[
              { label: "辞典", value: `約${(Math.round(WORDS.length / 100) * 100).toLocaleString()}`, unit: "語" },
              { label: "苦手", value: weakCount, unit: "語", onClick: weakCount > 0 ? () => onOpenQuiz({ weak: true }) : undefined, ariaLabel: `苦手のワード ${weakCount}語のクイズ` },
              { label: "連続正解", value: best[rangeKey] ?? 0, unit: "回" },
            ]}
          />
        }
        side={
          <TrActions
            left={{ icon: Search, label: "探す", onClick: () => setPanel(panel === "search" ? null : "search"), pressed: panel === "search" || Boolean(query.trim() || product) }}
            center={{ icon: Sparkles, label: quizLabel, onClick: () => onOpenQuiz({ product: product || undefined, category: category ?? undefined }) }}
            right={{ icon: Layers, label: "分類", onClick: () => setPanel(panel === "category" ? null : "category"), pressed: panel === "category" || category !== null }}
          />
        }
      >
        {/* 探す：言葉・商材から */}
        {(panel === "search" || query.trim() || product) && (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <label className={TR_FIELD}>
              <Search className="h-5 w-5 shrink-0 text-sim-sub" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ワードを探す（例：転用、kWh、客単価）"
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
        {/* 分類（言葉の種類） */}
        {(panel === "category" || category !== null) && (
          <div className="-mx-3 flex gap-2 overflow-x-auto gurupo-hscroll px-3 pb-1 md:mx-0 md:flex-wrap md:px-0">
            <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={chip(category === null)}>
              すべての分類
            </button>
            {WORD_CATEGORIES.map((c) => {
              const Icon = WORD_CATEGORY_STYLE[c].icon;
              return (
                <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(category === c ? null : c)} className={chip(category === c)}>
                  <Icon className="h-4 w-4" />
                  {c}
                </button>
              );
            })}
          </div>
        )}
        <TrFieldTiles value={field} onChange={setField} />

        <TrSection
          id="word-list-top"
          title={field === "すべて" ? "すべての言葉" : `${field}の言葉`}
          sub={`商材からしぼる ・ 分類ごとに${firstShow}語ずつ ・ ${narrowed || field !== "すべて" ? `${list.length}語` : `全部で ${WORDS.length}語`}`}
          icon={fieldIcon(field)}
        >
          {grouped.length === 0 ? (
            <p className={`${TR_ITEM} p-6 text-center text-sm text-sim-sub`}>見つかりませんでした。ひらがなや別の言い方でも探せます。</p>
          ) : (
            <div className="space-y-6 pb-6">
              {grouped.map((g) => {
                const now = Math.min(shown[g.category] ?? firstShow, g.words.length);
                const rest = g.words.length - now;
                return (
                  <section key={g.category} id={`word-cat-${g.category}`} className="scroll-mt-28 space-y-3">
                    <p className="px-1 text-[13px] text-sim-sub">
                      <span className="font-semibold text-sim-ink">{g.category}</span> ・ {g.words.length}語
                    </p>
                    <ul className={TR_GRID}>
                      {g.words.slice(0, now).map((w) => (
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
                    {(rest > 0 || now > firstShow) && (
                      <div className="flex gap-2.5">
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
      </TrLayout>
      <TrBottomBar label="意味あてクイズ" sub="すべてのワードから ・ 4つから選ぶ" action={{ label: "挑戦する", onClick: onOpenMeaningQuiz }} />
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
    <li ref={refFn} className={`min-w-0 ${open ? "col-span-full" : ""}`}>
      <TrItemCard
        mark={<TrMarkBox>{initialOf(word.term)}</TrMarkBox>}
        title={word.term}
        sub={open ? word.reading : word.short}
        right={<ChevronDown className={`h-5 w-5 shrink-0 text-sim-sub ${open ? "rotate-180" : ""}`} />}
        onClick={onToggle}
        ariaExpanded={open}
        expanded={
          open ? (
            <div className="gurupo-sim-fade space-y-2.5 border-t border-sim-line px-4 py-4">
              <p className="text-[14px] font-semibold leading-relaxed text-sim-ink">{word.short}</p>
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
          ) : undefined
        }
      />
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

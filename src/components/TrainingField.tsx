import { useMemo, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Clock, Layers, Search, X } from "lucide-react";
import { PRODUCT_GENRES, type ProductGenre } from "../data/productMaster";
import { FIELD_MATERIALS, OBJECTION_CHIPS, loadRecent, searchObjections } from "../data/trainingField";
import { TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";
import { TrainingCheatSheet } from "./TrainingCheatSheet";
import { GENRE_ICON } from "./TrainingFun";

/**
 * 研修タブ「現場」：検索 → 断り文句で探す → ジャンルで絞る → 最近見た商材 → 商材一覧。選ぶと1枚カンペを開く。
 * 検索は商材名と、全商材の断り文句（返し方も）をまとめて探す。ジャンルで絞ると、一覧と検索結果の両方が絞られる。
 * 開く速さを優先し、演出は付けない。
 * 一覧はジャンルごとの白いパネルに区切り線で並べる。iPad・PC ではパネルを2〜3段に組む（スマホは1段）。
 * 押したときは背景色だけ変え、半透明化や色の移り変わりは付けない（スクロール中のチラつき防止）。
 */

/** ジャンルごとの色（見分けやすくするための目印。アイコンと左端の線に使う） */
const GENRE_COLOR: Record<ProductGenre, string> = {
  デリバリー: "#E8590C",
  ぐるポ: "#C2255C",
  USEN関連: "#7048E8",
  "光回線・インターネット": "#1C7ED6",
  エアコン: "#0C8599",
  クレジットカード: "#2B8A3E",
  電気: "#E67700",
  "不動産・売却関連": "#846358",
  法人携帯: "#3B5BDB",
  その他: "#868E96",
};

const genreOf = (productId: string): ProductGenre | undefined =>
  TRAINING_MATERIALS_BY_ID[productId]?.genre as ProductGenre | undefined;

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function TrainingField({ uid, onLearnMore }: { uid: string; onLearnMore: (productId: string) => void }) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState<ProductGenre | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  // カンペを閉じたときに読み直す（カンペを開くと先頭に入る）
  const [recentTick, setRecentTick] = useState(0);
  const recent = useMemo(() => loadRecent(uid), [uid, recentTick]);

  const inGenre = (productId: string) => !genre || genreOf(productId) === genre;

  const q = query.trim().toLowerCase();
  const hits = useMemo(
    () =>
      q
        ? FIELD_MATERIALS.filter(
            (m) =>
              (!genre || m.genre === genre) &&
              (m.productName.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q))
          )
        : [],
    [q, genre]
  );
  const faqHits = useMemo(
    () => searchObjections(query).filter((f) => !genre || genreOf(f.productId) === genre),
    [query, genre]
  );
  // 断り文句ボタンごとの件数（選んでいるジャンルの中で）
  const chipCounts = useMemo(
    () =>
      Object.fromEntries(
        OBJECTION_CHIPS.map((c) => [
          c.label,
          searchObjections(c.label).filter((f) => !genre || genreOf(f.productId) === genre).length,
        ])
      ) as Record<string, number>,
    [genre]
  );
  const genreCounts = useMemo(() => {
    const out = {} as Record<ProductGenre, number>;
    for (const g of PRODUCT_GENRES) out[g] = FIELD_MATERIALS.filter((m) => m.genre === g).length;
    return out;
  }, []);
  // 断り文句の結果で、返し方を開いている行
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const activeChip = OBJECTION_CHIPS.find((c) => c.label === query);

  // 押したときの反応は背景色だけ。全体の半透明化や色の移り変わりは付けない（スクロール中のチラつきを防ぐ）
  const tapRow = "transition-none [-webkit-tap-highlight-color:transparent] active:opacity-100 active:bg-surface-2";

  const genreBadge = (g: ProductGenre | undefined, size: "s" | "m" = "m") => {
    if (!g) return null;
    const Icon = GENRE_ICON[g];
    const color = GENRE_COLOR[g];
    return (
      <span
        className={`flex shrink-0 items-center justify-center rounded-lg ${size === "m" ? "h-8 w-8" : "h-6 w-6"}`}
        style={{ backgroundColor: `${color}14`, color }}
        aria-hidden="true"
      >
        <Icon className={size === "m" ? "h-[18px] w-[18px]" : "h-3.5 w-3.5"} />
      </span>
    );
  };

  /** 一覧の1行（パネルの中で区切り線で並べる） */
  const row = (productId: string, withGenre = false) => {
    const m = TRAINING_MATERIALS_BY_ID[productId];
    if (!m) return null;
    return (
      <li key={productId}>
        <button
          type="button"
          onClick={() => setOpenId(productId)}
          className={`flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left ${tapRow} ${focusRing}`}
        >
          {withGenre && genreBadge(m.genre as ProductGenre, "s")}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-medium text-ink">{m.productName}</span>
            {withGenre && <span className="block truncate text-[11px] text-sub">{m.genre}</span>}
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-sub/70" aria-hidden="true" />
        </button>
      </li>
    );
  };

  /** 白いパネル（見出し＋区切り線のリスト）。幅の広い画面では段組みで並べる */
  const panel = (key: string, head: ReactNode, ids: string[], withGenre = false) => (
    <section key={key} className="mb-3 break-inside-avoid overflow-hidden rounded-2xl border border-line/70 bg-surface shadow-[0_1px_2px_rgba(42,31,23,0.05)]">
      <div className="flex items-center gap-2.5 px-4 pb-1.5 pt-3">{head}</div>
      <ul className="divide-y divide-line/60">{ids.map((id) => row(id, withGenre))}</ul>
    </section>
  );

  const chipBase = `inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-none [-webkit-tap-highlight-color:transparent] active:opacity-100 ${focusRing}`;

  const genreChip = (g: ProductGenre | null) => {
    const on = genre === g;
    const Icon = g ? GENRE_ICON[g] : Layers;
    const count = g ? genreCounts[g] : FIELD_MATERIALS.length;
    return (
      <button
        key={g ?? "all"}
        type="button"
        aria-pressed={on}
        onClick={() => setGenre(g)}
        className={`${chipBase} ${on ? "border-[#5B3A29] bg-[#5B3A29] text-white" : "border-line bg-surface text-ink"}`}
      >
        <Icon className="h-4 w-4 shrink-0" style={on || !g ? undefined : { color: GENRE_COLOR[g] }} aria-hidden="true" />
        {g ?? "すべて"}
        <span className={`text-[11px] font-medium ${on ? "text-white/75" : "text-sub"}`}>{count}</span>
      </button>
    );
  };

  const condition = [genre, activeChip ? `「${activeChip.label}」` : q ? `「${query.trim()}」` : null]
    .filter(Boolean)
    .join(" × ");

  return (
    <div className="mx-auto max-w-2xl space-y-3 pb-20 md:max-w-none lg:max-w-6xl">
      <div className="relative md:max-w-2xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-sub" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="商材名・断り文句で探す（例：高い）"
          aria-label="商材を探す"
          className="h-12 w-full rounded-2xl border border-line/70 bg-surface pl-10 pr-11 text-[16px] text-ink shadow-[0_1px_2px_rgba(42,31,23,0.05)] placeholder:text-sub/80 focus:border-[#5B3A29] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="検索を消す"
            className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-full text-sub"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* 断り文句で探す（件数つき。選んでいるジャンルの中の件数） */}
      <div>
        <p className="mb-1.5 text-[12px] font-semibold tracking-wide text-sub">言われた断り文句で探す</p>
        <div className="-mx-1 flex gap-2 overflow-x-auto gurupo-hscroll px-1 pb-1 md:flex-wrap md:overflow-visible" aria-label="断り文句で探す">
          {OBJECTION_CHIPS.map((c) => {
            const on = query === c.label;
            const n = chipCounts[c.label] ?? 0;
            return (
              <button
                key={c.label}
                type="button"
                aria-pressed={on}
                disabled={n === 0 && !on}
                onClick={() => setQuery(on ? "" : c.label)}
                className={`${chipBase} disabled:opacity-40 ${
                  on ? "border-[#B0431D] bg-[#B0431D] text-white" : "border-line bg-surface text-ink"
                }`}
              >
                {c.label}
                <span className={`text-[11px] font-medium ${on ? "text-white/75" : "text-sub"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ジャンルで絞る（一覧と検索結果の両方に効く） */}
      <div>
        <p className="mb-1.5 text-[12px] font-semibold tracking-wide text-sub">ジャンルで絞る</p>
        <div className="-mx-1 flex gap-2 overflow-x-auto gurupo-hscroll px-1 pb-1 md:flex-wrap md:overflow-visible" aria-label="ジャンルで絞る">
          {genreChip(null)}
          {PRODUCT_GENRES.filter((g) => genreCounts[g] > 0).map((g) => genreChip(g))}
        </div>
      </div>

      {/* いまの条件（どちらかを選んでいるときだけ） */}
      {(genre || q) && (
        <div className="flex items-center gap-2 border-y border-line/70 py-0.5">
          <p className="min-w-0 flex-1 truncate text-[13px] text-sub">
            絞り込み：<span className="font-semibold text-ink">{condition}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setGenre(null);
            }}
            className={`min-h-[44px] shrink-0 rounded-control px-2 text-[13px] font-semibold text-[#B0431D] transition-none ${focusRing}`}
          >
            すべて解除
          </button>
        </div>
      )}

      {q ? (
        <>
          <section aria-label="断り文句の検索結果">
            <h3 className="mb-2 text-[13px] font-semibold text-sub">
              断り文句と返し方　<span className="text-ink">{genre ?? "全商材"}から{faqHits.length}件</span>
            </h3>
            {faqHits.length > 0 ? (
              <ul className="grid grid-cols-1 items-start gap-2 md:grid-cols-2 md:gap-3">
                {faqHits.map((f, i) => {
                  const key = `${f.productId}-${i}`;
                  const open = openFaq === key;
                  const g = genreOf(f.productId);
                  return (
                    <li
                      key={key}
                      className="overflow-hidden rounded-2xl border border-line/70 bg-surface shadow-[0_1px_2px_rgba(42,31,23,0.05)]"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : key)}
                        className={`flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left ${tapRow} ${focusRing}`}
                      >
                        {genreBadge(g, "s")}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] text-sub">{f.productName}</span>
                          <span className="block text-[15px] font-semibold leading-snug text-ink">{f.question}</span>
                        </span>
                        {open ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-sub/70" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-sub/70" aria-hidden="true" />
                        )}
                      </button>
                      {open && (
                        <div className="border-t border-line/60 px-4 pb-1 pt-3">
                          <p className="text-[14px] leading-relaxed text-ink">{f.answer}</p>
                          <button
                            type="button"
                            onClick={() => setOpenId(f.productId)}
                            className={`mt-1 inline-flex min-h-[44px] items-center gap-0.5 text-[13px] font-semibold text-[#B0431D] transition-none ${focusRing}`}
                          >
                            {f.productName}のカンペを開く
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-2xl border border-line/70 bg-surface px-4 py-3 text-sm text-sub">
                断り文句は見つかりませんでした{genre ? "（ジャンルを「すべて」にすると増えるかもしれません）" : ""}
              </p>
            )}
          </section>
          {hits.length > 0 &&
            panel(
              "hits",
              <h3 className="text-[13px] font-semibold text-sub">
                商材　<span className="text-ink">{hits.length}件</span>
              </h3>,
              hits.map((m) => m.productId),
              true
            )}
        </>
      ) : (
        <div className="md:columns-2 md:gap-3 lg:columns-3">
          {recent.filter(inGenre).length > 0 &&
            panel(
              "recent",
              <>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-sub" aria-hidden="true">
                  <Clock className="h-[18px] w-[18px]" />
                </span>
                <h3 className="text-[14px] font-semibold text-ink">最近見た商材</h3>
              </>,
              recent.filter(inGenre),
              true
            )}
          {PRODUCT_GENRES.filter((g) => !genre || g === genre).map((g) => {
            const items = FIELD_MATERIALS.filter((m) => m.genre === g);
            if (items.length === 0) return null;
            return panel(
              g,
              <>
                {genreBadge(g)}
                <h3 className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink">{g}</h3>
                <span className="text-xs text-sub">{items.length}</span>
              </>,
              items.map((m) => m.productId)
            );
          })}
        </div>
      )}

      {openId && (
        <TrainingCheatSheet
          productId={openId}
          uid={uid}
          onClose={() => {
            setOpenId(null);
            setRecentTick((t) => t + 1);
          }}
          onLearnMore={() => {
            const id = openId;
            setOpenId(null);
            onLearnMore(id);
          }}
        />
      )}
    </div>
  );
}

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Clock, Layers, MessageCircleQuestion, Search, X } from "lucide-react";
import { PRODUCT_GENRES, type ProductGenre } from "../data/productMaster";
import { FIELD_MATERIALS, OBJECTION_CHIPS, loadRecent, searchObjections } from "../data/trainingField";
import { TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";
import { TrainingCheatSheet } from "./TrainingCheatSheet";
import { GENRE_ICON } from "./TrainingFun";

/**
 * 研修タブ「現場」：検索 → 断り文句で探す → ジャンルで絞る → 最近見た商材 → 商材一覧。選ぶと1枚カンペを開く。
 * 検索は商材名と、全商材の断り文句（返し方も）をまとめて探す。ジャンルで絞ると、一覧と検索結果の両方が絞られる。
 * 開く速さを優先し、演出は付けない。
 * iPad・PC など幅の広い画面では、一覧を2〜3列に並べて左右の余白を減らす（スマホは1列のまま）。
 */
const LIST_GRID = "grid grid-cols-1 gap-1.5 md:grid-cols-2 md:gap-2 lg:grid-cols-3";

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

  const row = (productId: string, sub?: string) => {
    const m = TRAINING_MATERIALS_BY_ID[productId];
    if (!m) return null;
    const color = GENRE_COLOR[m.genre as ProductGenre] ?? "#868E96";
    return (
      <li key={productId}>
        <button
          type="button"
          onClick={() => setOpenId(productId)}
          style={{ borderLeftColor: color }}
          className={`flex min-h-[52px] w-full items-center gap-2 rounded-control border border-l-4 border-line bg-surface px-3 py-2 text-left hover:bg-surface-2 ${focusRing}`}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-bold text-ink">{m.productName}</span>
            {sub && <span className="block truncate text-[11px] font-semibold text-sub">{sub}</span>}
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
        </button>
      </li>
    );
  };

  const genreChip = (g: ProductGenre | null) => {
    const on = genre === g;
    const Icon = g ? GENRE_ICON[g] : Layers;
    const color = g ? GENRE_COLOR[g] : "#5B3A29";
    const count = g ? genreCounts[g] : FIELD_MATERIALS.length;
    return (
      <button
        key={g ?? "all"}
        type="button"
        aria-pressed={on}
        onClick={() => setGenre(g)}
        style={on ? { backgroundColor: color, borderColor: color } : { borderColor: `${color}55` }}
        className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-bold ${
          on ? "text-white" : "bg-surface text-ink"
        } ${focusRing}`}
      >
        <Icon className="h-4 w-4 shrink-0" style={on ? undefined : { color }} aria-hidden="true" />
        {g ?? "すべて"}
        <span className={`text-[11px] font-semibold ${on ? "text-white/85" : "text-sub"}`}>{count}</span>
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
          className="h-12 w-full rounded-control border border-line bg-surface pl-10 pr-11 text-[15px] text-ink focus:border-main focus:outline-none"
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
        <p className="mb-1 flex items-center gap-1 text-[12px] font-bold text-sub">
          <MessageCircleQuestion className="h-4 w-4 text-[#B0431D]" aria-hidden="true" />
          言われた断り文句で探す
        </p>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto gurupo-hscroll px-1 pb-1 md:flex-wrap md:overflow-visible" aria-label="断り文句で探す">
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
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border px-3.5 text-[13px] font-bold disabled:opacity-40 ${
                  on ? "border-[#B0431D] bg-[#B0431D] text-white" : "border-[#B0431D]/35 bg-surface text-ink"
                } ${focusRing}`}
              >
                「{c.label}」
                <span className={`text-[11px] font-semibold ${on ? "text-white/85" : "text-sub"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ジャンルで絞る（一覧と検索結果の両方に効く） */}
      <div>
        <p className="mb-1 flex items-center gap-1 text-[12px] font-bold text-sub">
          <Layers className="h-4 w-4 text-[#5B3A29]" aria-hidden="true" />
          ジャンルで絞る
        </p>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto gurupo-hscroll px-1 pb-1 md:flex-wrap md:overflow-visible" aria-label="ジャンルで絞る">
          {genreChip(null)}
          {PRODUCT_GENRES.filter((g) => genreCounts[g] > 0).map((g) => genreChip(g))}
        </div>
      </div>

      {/* いまの条件（どちらかを選んでいるときだけ） */}
      {(genre || q) && (
        <div className="flex items-center gap-2 rounded-control bg-[#5B3A29]/5 px-3 py-1">
          <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">絞り込み：{condition}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setGenre(null);
            }}
            className={`min-h-[44px] shrink-0 rounded-control px-2 text-[13px] font-bold text-[#B0431D] ${focusRing}`}
          >
            すべて解除
          </button>
        </div>
      )}

      {q ? (
        <>
          <section aria-label="断り文句の検索結果">
            <h3 className="mb-1.5 flex items-center gap-1 text-[13px] font-bold text-[#B0431D]">
              <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
              断り文句と返し方（{genre ?? "全商材"}から{faqHits.length}件）
            </h3>
            {faqHits.length > 0 ? (
              <ul className="grid grid-cols-1 items-start gap-1.5 md:grid-cols-2 md:gap-2">
                {faqHits.map((f, i) => {
                  const key = `${f.productId}-${i}`;
                  const open = openFaq === key;
                  const g = genreOf(f.productId);
                  return (
                    <li
                      key={key}
                      style={{ borderLeftColor: g ? GENRE_COLOR[g] : undefined }}
                      className="overflow-hidden rounded-control border border-l-4 border-line bg-surface"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : key)}
                        className="flex min-h-[52px] w-full items-center gap-2 px-3 py-2 text-left"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-semibold text-sub">{f.productName}</span>
                          <span className="block text-[14px] font-bold leading-snug text-ink">{f.question}</span>
                        </span>
                        {open ? (
                          <ChevronUp className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
                        )}
                      </button>
                      {open && (
                        <div className="border-t border-line bg-[#5B3A29]/5 px-3 py-2">
                          <p className="text-[14px] leading-relaxed text-ink">{f.answer}</p>
                          <button
                            type="button"
                            onClick={() => setOpenId(f.productId)}
                            className="mt-1.5 inline-flex min-h-[44px] items-center gap-0.5 text-[13px] font-bold text-[#B0431D]"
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
              <p className="rounded-control bg-surface-2 px-3 py-3 text-sm text-sub">
                断り文句は見つかりませんでした{genre ? "（ジャンルを「すべて」にすると増えるかもしれません）" : ""}
              </p>
            )}
          </section>
          {hits.length > 0 && (
            <section aria-label="商材の検索結果">
              <h3 className="mb-1.5 text-[13px] font-bold text-[#5B3A29]">商材（{hits.length}件）</h3>
              <ul className={LIST_GRID}>{hits.map((m) => row(m.productId, m.genre))}</ul>
            </section>
          )}
        </>
      ) : (
        <>
          {recent.filter(inGenre).length > 0 && (
            <section aria-labelledby="field-recent">
              <h3 id="field-recent" className="mb-1.5 flex items-center gap-1 text-[13px] font-bold text-[#5B3A29]">
                <Clock className="h-4 w-4" aria-hidden="true" />
                最近見た商材
              </h3>
              <ul className={LIST_GRID}>
                {recent.filter(inGenre).map((id) => row(id, TRAINING_MATERIALS_BY_ID[id]?.genre))}
              </ul>
            </section>
          )}
          {PRODUCT_GENRES.filter((g) => !genre || g === genre).map((g) => {
            const items = FIELD_MATERIALS.filter((m) => m.genre === g);
            if (items.length === 0) return null;
            const Icon = GENRE_ICON[g];
            const color = GENRE_COLOR[g];
            return (
              <section key={g} aria-label={g}>
                <h3 className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-ink md:mb-2 md:text-[14px]">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${color}1F`, color }}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  {g}
                  <span className="text-[11px] font-semibold text-sub md:text-xs">{items.length}</span>
                </h3>
                <ul className={LIST_GRID}>{items.map((m) => row(m.productId))}</ul>
              </section>
            );
          })}
        </>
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

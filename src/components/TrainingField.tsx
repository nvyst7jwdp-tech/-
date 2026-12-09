import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Clock, MessageCircleQuestion, Search, X } from "lucide-react";
import { PRODUCT_GENRES } from "../data/productMaster";
import { FIELD_MATERIALS, OBJECTION_CHIPS, loadRecent, searchObjections } from "../data/trainingField";
import { TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";
import { TrainingCheatSheet } from "./TrainingCheatSheet";
import { GENRE_ICON } from "./TrainingFun";

/**
 * 研修タブ「現場」：検索 → 最近見た商材 → 商材一覧。選ぶと1枚カンペを開く。
 * 検索は商材名と、全商材の断り文句（返し方も）をまとめて探す。
 * 開く速さを優先し、演出は付けない。
 * iPad・PC など幅の広い画面では、一覧を2〜3列に並べて左右の余白を減らす（スマホは1列のまま）。
 */
const LIST_GRID = "grid grid-cols-1 gap-1.5 md:grid-cols-2 md:gap-2 lg:grid-cols-3";
export function TrainingField({ uid, onLearnMore }: { uid: string; onLearnMore: (productId: string) => void }) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  // カンペを閉じたときに読み直す（カンペを開くと先頭に入る）
  const [recentTick, setRecentTick] = useState(0);
  const recent = useMemo(() => loadRecent(uid), [uid, recentTick]);

  const q = query.trim().toLowerCase();
  const hits = useMemo(
    () =>
      q
        ? FIELD_MATERIALS.filter(
            (m) => m.productName.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q)
          )
        : [],
    [q]
  );
  const faqHits = useMemo(() => searchObjections(query), [query]);
  // 断り文句の結果で、返し方を開いている行
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const row = (productId: string, sub?: string) => {
    const m = TRAINING_MATERIALS_BY_ID[productId];
    if (!m) return null;
    return (
      <li key={productId}>
        <button
          type="button"
          onClick={() => setOpenId(productId)}
          className="flex min-h-[52px] w-full items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-left hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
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

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-20 md:max-w-none lg:max-w-6xl">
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

      <div className="-mx-1 flex gap-1.5 overflow-x-auto gurupo-hscroll px-1 pb-1 md:flex-wrap md:overflow-visible" aria-label="断り文句をすぐ探す">
        {OBJECTION_CHIPS.map((c) => {
          const on = query === c.label;
          return (
            <button
              key={c.label}
              type="button"
              aria-pressed={on}
              onClick={() => setQuery(on ? "" : c.label)}
              className={`min-h-[44px] shrink-0 rounded-full border px-3.5 text-[13px] font-bold ${
                on ? "border-[#5B3A29] bg-[#5B3A29] text-white" : "border-line bg-surface text-ink"
              }`}
            >
              「{c.label}」
            </button>
          );
        })}
      </div>

      {q ? (
        <>
          <section aria-label="断り文句の検索結果">
            <h3 className="mb-1.5 flex items-center gap-1 text-[13px] font-bold text-[#B0431D]">
              <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
              断り文句と返し方（全商材から{faqHits.length}件）
            </h3>
            {faqHits.length > 0 ? (
              <ul className="grid grid-cols-1 items-start gap-1.5 md:grid-cols-2 md:gap-2">
                {faqHits.map((f, i) => {
                  const key = `${f.productId}-${i}`;
                  const open = openFaq === key;
                  return (
                    <li key={key} className="overflow-hidden rounded-control border border-line bg-surface">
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
              <p className="rounded-control bg-surface-2 px-3 py-3 text-sm text-sub">断り文句は見つかりませんでした</p>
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
          {recent.length > 0 && (
            <section aria-labelledby="field-recent">
              <h3 id="field-recent" className="mb-1.5 flex items-center gap-1 text-[13px] font-bold text-[#5B3A29]">
                <Clock className="h-4 w-4" aria-hidden="true" />
                最近見た商材
              </h3>
              <ul className={LIST_GRID}>{recent.map((id) => row(id, TRAINING_MATERIALS_BY_ID[id]?.genre))}</ul>
            </section>
          )}
          {PRODUCT_GENRES.map((genre) => {
            const items = FIELD_MATERIALS.filter((m) => m.genre === genre);
            if (items.length === 0) return null;
            const Icon = GENRE_ICON[genre];
            return (
              <section key={genre} aria-label={genre}>
                <h3 className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-[#5B3A29] md:mb-2 md:text-[14px]">
                  {/* 幅の広い画面だけ、ジャンルのアイコンを添える（動きは付けない） */}
                  <span className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B0431D]/10 text-[#B0431D] md:flex" aria-hidden="true">
                    <Icon className="h-4 w-4" />
                  </span>
                  {genre}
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

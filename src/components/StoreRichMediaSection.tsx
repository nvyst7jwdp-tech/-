import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Star, X } from "lucide-react";
import type {
  CategorizedStorePhoto,
  ExternalReviewSource,
} from "../services/placesService";

const PHOTO_CATEGORIES = ["すべて", "料理", "メニュー", "外観", "内装", "その他"] as const;
type PhotoCatFilter = (typeof PHOTO_CATEGORIES)[number];

function parseStarBucket(ratingStr: string): number | null {
  const n = Number.parseFloat(String(ratingStr || "").replace(/[^\d.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  const rounded = Math.round(n);
  return Math.max(1, Math.min(5, rounded));
}

function deriveKeyPoint(text: string, explicitKeyPoint?: string): string {
  if (explicitKeyPoint && explicitKeyPoint.trim()) return explicitKeyPoint.trim();
  const firstSentence = text.split(/[。！？\n]/)[0]?.trim() || text.trim();
  return firstSentence.length > 26 ? `${firstSentence.slice(0, 26)}…` : firstSentence;
}

export function StoreRichMediaSection({
  photos,
  reviewSources,
  loading,
  mode = "all",
}: {
  photos: CategorizedStorePhoto[];
  reviewSources: ExternalReviewSource[];
  loading: boolean;
  mode?: "all" | "photos" | "reviews";
}) {
  const [photoCatFilter, setPhotoCatFilter] = useState<PhotoCatFilter>("すべて");
  const [starFilter, setStarFilter] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos = useMemo(
    () =>
      photos
        .slice(0, 100)
        .filter((p) => photoCatFilter === "すべて" || p.category === photoCatFilter),
    [photos, photoCatFilter]
  );

  // 全サイト口コミを1件ずつフラット化し、星1〜5がバランスよく分散するよう最大50件まで整形
  const flattenedReviews = useMemo(() => {
    type ReviewItem = {
      source: string;
      sourceRating: string;
      sourceCount: string;
      author: string;
      rating: string;
      starBucket: number | null;
      keyPoint: string;
      text: string;
    };
    const buckets: Record<number, ReviewItem[]> = { 5: [], 4: [], 3: [], 2: [], 1: [] };
    const others: ReviewItem[] = [];
    for (const rs of reviewSources) {
      for (const rv of rs.reviews) {
        const bucket = parseStarBucket(rv.rating);
        const item: ReviewItem = {
          source: rs.source,
          sourceRating: rs.rating,
          sourceCount: rs.count,
          author: rv.author,
          rating: rv.rating,
          starBucket: bucket,
          keyPoint: deriveKeyPoint(rv.text, rv.keyPoint),
          text: rv.text,
        };
        if (bucket && buckets[bucket]) {
          buckets[bucket].push(item);
        } else {
          others.push(item);
        }
      }
    }
    const dispersed: ReviewItem[] = [];
    let added = true;
    while (dispersed.length < 50 && added) {
      added = false;
      for (const star of [5, 4, 3, 2, 1]) {
        const next = buckets[star].shift();
        if (next && dispersed.length < 50) {
          dispersed.push(next);
          added = true;
        }
      }
    }
    for (const o of others) {
      if (dispersed.length >= 50) break;
      dispersed.push(o);
    }
    return dispersed;
  }, [reviewSources]);

  const filteredReviews = useMemo(() => {
    if (starFilter === 0) return flattenedReviews;
    return flattenedReviews.filter((r) => r.starBucket === starFilter);
  }, [flattenedReviews, starFilter]);

  return (
    <section className="space-y-3 rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-extrabold text-[#1C1A16]">
          {mode === "photos"
            ? `写真（最大100枚：${Math.min(100, photos.length)}枚）`
            : mode === "reviews"
            ? `口コミ（全${flattenedReviews.length}件）`
            : `店舗写真（最大100枚：${Math.min(100, photos.length)}枚）＆ 口コミ詳細`}
        </p>
        {loading && <span className="text-[10px] font-bold text-[#575249]">取得中...</span>}
      </div>

      {/* 写真セクション（細く潰れない 4:3 カード＆タップ拡大） */}
      {mode !== "reviews" && (photos.length > 0 ? (
        <div className="space-y-2">
          <div className="flex gap-1 overflow-x-auto gurupo-hscroll pb-0.5">
            {PHOTO_CATEGORIES.map((cat) => {
              const count =
                cat === "すべて"
                  ? Math.min(100, photos.length)
                  : photos.slice(0, 100).filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPhotoCatFilter(cat)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${
                    photoCatFilter === cat
                      ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                      : "border-[#D5CEC0] bg-[#FBF9F4] text-[#474239]"
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {visiblePhotos.length === 0 ? (
            <p className="rounded-xl bg-[#FBF9F4] p-3 text-center text-[11px] font-bold text-[#575249]">
              このカテゴリの写真はありません
            </p>
          ) : (
            <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-3">
              {visiblePhotos.map((p, i) => (
                <button
                  key={`${p.url}-${i}`}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] text-left"
                >
                  <img
                    src={p.url}
                    alt={`${p.category} ${i + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {p.category}
                  </span>
                  <span className="absolute right-1 top-1 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        !loading && (
          <p className="rounded-xl bg-[#FBF9F4] p-2.5 text-[11px] font-bold text-[#575249]">
            写真はまだ取得されていません
          </p>
        )
      ))}

      {/* 口コミセクション（1件ずつ分離・星＆要点に下線・★5〜1絞り込み） */}
      {mode !== "photos" && (
      <div className={mode === "reviews" ? "space-y-2.5" : "space-y-2.5 border-t border-[#EFEAE0] pt-3"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold text-[#1C1A16]">
            口コミ詳細（全{flattenedReviews.length}件）
          </p>
          <div className="flex flex-wrap gap-1">
            {reviewSources.map((rs, idx) => (
              <span
                key={idx}
                className="rounded-md border border-[#D5CEC0] bg-[#FBF9F4] px-2 py-0.5 text-[10px] font-extrabold text-[#1C1A16]"
              >
                {rs.source} {rs.rating ? `★${rs.rating}` : ""} {rs.count ? `(${rs.count})` : ""}
              </span>
            ))}
          </div>
        </div>

        {/* 星5〜星1 絞り込みピル */}
        <div className="flex gap-1 overflow-x-auto gurupo-hscroll pb-0.5">
          {([0, 5, 4, 3, 2, 1] as const).map((star) => {
            const count =
              star === 0
                ? flattenedReviews.length
                : flattenedReviews.filter((r) => r.starBucket === star).length;
            return (
              <button
                key={star}
                type="button"
                onClick={() => setStarFilter(star)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${
                  starFilter === star
                    ? "border-amber-600 bg-amber-500 text-white"
                    : "border-[#D5CEC0] bg-[#FBF9F4] text-[#474239]"
                }`}
              >
                {star === 0 ? (
                  <span>すべて ({count})</span>
                ) : (
                  <>
                    <Star className="h-3 w-3 fill-current" />
                    <span>
                      {star} ({count})
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {filteredReviews.length === 0 ? (
          <p className="rounded-xl bg-[#FBF9F4] p-3 text-center text-[11px] font-bold text-[#575249]">
            {starFilter === 0 ? "口コミデータがありません" : `★${starFilter}の口コミはありません`}
          </p>
        ) : (
          <div className="max-h-80 space-y-2.5 overflow-y-auto pr-0.5">
            {filteredReviews.map((rv, idx) => (
              <article
                key={idx}
                className="rounded-xl border-2 border-[#E5DFD3] bg-[#FBF9F4] p-3 text-xs shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-[#E5DFD3] pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-[#1C1A16] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                      {rv.source}
                    </span>
                    <span className="font-extrabold text-[#474239]">{rv.author}</span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 font-extrabold text-amber-700 underline decoration-amber-500 decoration-2 underline-offset-2">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    <span>{rv.rating ? `星${rv.rating}` : "評価あり"}</span>
                  </span>
                </div>

                <p className="mt-2 font-extrabold text-[#1C1A16] underline decoration-[#D94E2B] decoration-2 underline-offset-4">
                  要点：{rv.keyPoint}
                </p>

                <p className="mt-1.5 leading-relaxed text-[#3D3932]">{rv.text}</p>
              </article>
            ))}
          </div>
        )}
      </div>
      )}

      {/* 写真1枚ずつ拡大ライトボックス */}
      {lightboxIndex !== null && visiblePhotos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
        >
          <div className="mb-3 flex w-full max-w-2xl items-center justify-between text-white">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold">
              {visiblePhotos[lightboxIndex].category}（{lightboxIndex + 1} / {visiblePhotos.length}枚）
            </span>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex w-full max-w-2xl items-center justify-center">
            <img
              src={visiblePhotos[lightboxIndex].url}
              alt={visiblePhotos[lightboxIndex].category}
              className="max-h-[70dvh] w-auto rounded-2xl object-contain"
            />
          </div>

          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              disabled={lightboxIndex === 0}
              onClick={() => setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
              前の写真
            </button>
            <button
              type="button"
              disabled={lightboxIndex >= visiblePhotos.length - 1}
              onClick={() =>
                setLightboxIndex((i) =>
                  i !== null && i < visiblePhotos.length - 1 ? i + 1 : i
                )
              }
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-30"
            >
              次の写真
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

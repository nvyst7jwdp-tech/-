import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Star, X } from "lucide-react";
import { ModalPortal } from "./ModalPortal";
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
    <section className="space-y-3 rounded-card border border-line bg-surface p-3.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-extrabold text-ink">
          {mode === "photos"
            ? `写真（最大100枚：${Math.min(100, photos.length)}枚）`
            : mode === "reviews"
            ? `口コミ（全${flattenedReviews.length}件）`
            : `店舗写真（最大100枚：${Math.min(100, photos.length)}枚）＆ 口コミ詳細`}
        </p>
        {loading && <span className="text-[11px] font-bold text-sub">取得中...</span>}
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
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-extrabold ${
                    photoCatFilter === cat
                      ? "border-main bg-main text-on-main"
                      : "border-line bg-surface text-sub"
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {visiblePhotos.length === 0 ? (
            <p className="rounded-control bg-surface p-3 text-center text-[11px] font-bold text-sub">
              このカテゴリの写真はありません
            </p>
          ) : (
            <div className="grid max-h-80 grid-cols-2 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-3">
              {visiblePhotos.map((p, i) => (
                <button
                  key={`${p.url}-${i}`}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-control border border-line bg-surface text-left"
                >
                  <img
                    src={p.url}
                    alt={`${p.category} ${i + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-opacity duration-100 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {p.category}
                  </span>
                  <span className="absolute right-1 top-1 rounded bg-black/55 px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        !loading && (
          <p className="rounded-control bg-surface p-2.5 text-[11px] font-bold text-sub">
            写真はまだ取得されていません
          </p>
        )
      ))}

      {/* 口コミセクション（1件ずつ分離・星＆要点に下線・★5〜1絞り込み） */}
      {mode !== "photos" && (
      <div className={mode === "reviews" ? "space-y-2.5" : "space-y-2.5 border-t border-surface-2 pt-3"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold text-ink">
            口コミ詳細（全{flattenedReviews.length}件）
          </p>
          <div className="flex flex-wrap gap-1">
            {reviewSources.map((rs, idx) => (
              <span
                key={idx}
                className="rounded-badge border border-line bg-surface px-2 py-0.5 text-[11px] font-extrabold text-ink"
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
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-extrabold ${
                  starFilter === star
                    ? "border-warning bg-warning text-white"
                    : "border-line bg-surface text-sub"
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
          <p className="rounded-control bg-surface p-3 text-center text-[11px] font-bold text-sub">
            {starFilter === 0 ? "口コミデータがありません" : `★${starFilter}の口コミはありません`}
          </p>
        ) : (
          <div className="max-h-80 space-y-2.5 overflow-y-auto pr-0.5">
            {filteredReviews.map((rv, idx) => (
              <article
                key={idx}
                className="rounded-control border-2 border-line bg-surface p-3 text-xs shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-line pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-accent px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                      {rv.source}
                    </span>
                    <span className="font-extrabold text-sub">{rv.author}</span>
                  </div>
                  <span className="inline-flex items-center gap-0.5 font-extrabold text-warning-text underline decoration-warning decoration-2 underline-offset-2">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    <span>{rv.rating ? `星${rv.rating}` : "評価あり"}</span>
                  </span>
                </div>

                <p className="mt-2 font-extrabold text-ink underline decoration-main-text decoration-2 underline-offset-4">
                  要点：{rv.keyPoint}
                </p>

                <p className="mt-1.5 leading-relaxed text-sub">{rv.text}</p>
              </article>
            ))}
          </div>
        )}
      </div>
      )}

      {/* 写真1枚ずつ拡大ライトボックス */}
      {lightboxIndex !== null && visiblePhotos[lightboxIndex] && (
        <ModalPortal>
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
              className="max-h-[70dvh] w-auto rounded-card object-contain"
            />
          </div>

          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              disabled={lightboxIndex === 0}
              onClick={() => setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
              className="inline-flex items-center gap-1 rounded-control bg-white/15 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-30"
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
              className="inline-flex items-center gap-1 rounded-control bg-white/15 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-30"
            >
              次の写真
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        </ModalPortal>
      )}
    </section>
  );
}

import type { ReactNode } from "react";
import { Images, MessageCircleHeart, Sparkles, Star, X } from "lucide-react";
import { getGenreIllust } from "../lib/genreMark";
import type { ExternalReviewSource } from "../services/placesService";
import { peekSavedSalesInsight } from "./SalesInsightPanel";
import { Q_CARD, QDecor, qPill } from "./QDecor";

/* =====================================================================
   店舗タブ：お店の詳しい画面（A2 の形）の部品
   - 上の写真の格子（店名は写真の上に1回だけ）
   - 口コミを先に少し見せる（スマホ）
   - 話のきっかけ（iPad・PC の左下。作ってあるものだけ出し、ここでは Gemini を呼ばない）
   動きは index.css の .gurupo-photo-reveal / .gurupo-card-stagger（transform なし）
   ===================================================================== */

/** 写真の格子の並べ方：1枚目を大きく（2段ぶち抜き）、残りを2段に詰める。端数は「写真◯枚」の札で埋める */
function PhotoGrid({
  photos,
  max,
  total,
  onShowAll,
  className,
}: {
  photos: string[];
  max: number;
  total: number;
  onShowAll: () => void;
  className: string;
}) {
  const shown = photos.slice(0, max);
  const rest = shown.slice(1);
  const cols = Math.ceil(rest.length / 2);
  // 右側の残りが奇数のときは、最後のマスに「写真◯枚」の札を置いて埋める
  const needFill = rest.length % 2 === 1 && rest.length > 1;
  const template = rest.length === 0 ? "1fr" : `2fr ${Array.from({ length: cols }, () => "1fr").join(" ")}`;
  const showAllLabel = `写真 ${total}枚`;
  return (
    <div
      className={`${className} gap-1`}
      style={{ gridTemplateColumns: template, gridTemplateRows: rest.length <= 1 ? "1fr" : "1fr 1fr" }}
    >
      <img src={shown[0]} alt="" className="h-full w-full object-cover" style={{ gridRow: rest.length <= 1 ? undefined : "span 2" }} />
      {rest.map((url, i) => {
        const last = i === rest.length - 1 && !needFill;
        return (
          <div key={url} className="relative min-h-0 overflow-hidden">
            <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
            {last && total > 1 && (
              <button
                type="button"
                onClick={onShowAll}
                className="absolute right-2 bottom-2 inline-flex min-h-[32px] items-center gap-1 rounded-full bg-ink/55 px-2.5 text-[11px] font-semibold text-on-main transition-none [-webkit-tap-highlight-color:transparent] active:bg-ink/70"
              >
                <Images className="h-3.5 w-3.5" aria-hidden="true" />
                {showAllLabel}
              </button>
            )}
          </div>
        );
      })}
      {needFill && (
        <button
          type="button"
          onClick={onShowAll}
          className="flex min-h-0 items-center justify-center gap-1 bg-surface-2 text-xs font-semibold text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-line"
        >
          <Images className="h-4 w-4" aria-hidden="true" />
          {showAllLabel}
        </button>
      )}
    </div>
  );
}

/** 上の写真：スマホは大1＋小2、iPad・PC は大1＋小4。店名・札は左下に重ねる。写真がなければジャンルの色と大きなイラスト */
export function DetailPhotoHero({
  photos,
  totalPhotos,
  genre,
  name,
  badge,
  subtitle,
  loading,
  onShowAllPhotos,
  onBack,
}: {
  photos: string[];
  totalPhotos: number;
  genre?: string;
  name: string;
  badge: ReactNode;
  subtitle: string;
  loading: boolean;
  onShowAllPhotos: () => void;
  /** 左上の「一覧に戻る」 */
  onBack: () => void;
}) {
  const { Icon, tint } = getGenreIllust(genre, name);
  const has = photos.length > 0;
  // 右に小さな写真が並ぶときは、文字を左の大きな写真の中に収める
  const narrow = photos.length > 1;
  return (
    <div className={`gurupo-photo-reveal relative h-48 overflow-hidden rounded-card md:h-60 ${has ? "bg-surface-2" : tint}`}>
      {has ? (
        <>
          <PhotoGrid photos={photos} max={3} total={totalPhotos} onShowAll={onShowAllPhotos} className="grid h-full md:hidden" />
          <PhotoGrid photos={photos} max={5} total={totalPhotos} onShowAll={onShowAllPhotos} className="hidden h-full md:grid" />
        </>
      ) : (
        <Icon aria-hidden="true" strokeWidth={1.2} className="absolute -right-6 -bottom-12 h-60 w-60 opacity-30" />
      )}
      {/* 文字を読みやすくする下からの陰（写真があるときだけ。左半分だけにかけて、右の写真は明るいまま） */}
      {has && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-2/3 bg-linear-to-b from-transparent from-35% to-ink/60 md:w-1/2"
        />
      )}
      <button
        type="button"
        onClick={onBack}
        className="absolute top-3 left-3 inline-flex min-h-[40px] items-center gap-1 rounded-full bg-surface/90 px-3 text-xs font-medium text-sub shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 md:left-5"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
        一覧に戻る
      </button>
      <div
        className={`pointer-events-none absolute bottom-3 left-3 md:bottom-4 md:left-5 ${
          narrow ? "right-[36%] md:right-auto md:max-w-[46%]" : "right-3"
        }`}
      >
        {badge}
        <h2 className={`mt-1.5 text-xl leading-snug font-bold md:text-2xl ${has ? "text-on-main" : "text-ink"}`}>{name}</h2>
        <p className={`mt-0.5 text-xs ${has ? "text-on-main" : "text-sub"}`}>{subtitle}</p>
      </div>
      {!has && loading && (
        <span className="absolute top-3 right-3 rounded-full bg-surface/80 px-2.5 py-1 text-[11px] text-sub">写真を探しています…</span>
      )}
    </div>
  );
}

/** 口コミを先に少しだけ見せる（Google などから取った分。新しくは取りに行かない） */
export function ReviewPeek({ sources, limit, className = "" }: { sources: ExternalReviewSource[]; limit: number; className?: string }) {
  const reviews = sources.flatMap((s) => s.reviews.map((r) => ({ ...r, source: s.source }))).filter((r) => r.text.trim()).slice(0, limit);
  if (reviews.length === 0) return null;
  return (
    <div className={className}>
      <span className={`${qPill("listing")} bg-listing-soft`}>
        <Star className="h-3.5 w-3.5" aria-hidden="true" />
        口コミから
      </span>
      <div className={`mt-2 grid gap-2.5 ${limit > 1 ? "md:grid-cols-2" : ""}`}>
        {reviews.map((r, i) => {
          const stars = Math.round(Number(r.rating) || 0);
          return (
            <div key={i} className="gurupo-card-stagger rounded-card bg-surface p-3 text-xs leading-relaxed text-ink shadow-card">
              {stars > 0 && (
                <span className="text-listing" aria-label={`評価 ${stars}`}>
                  {"★".repeat(stars)}
                  <span className="text-line">{"★".repeat(Math.max(0, 5 - stars))}</span>
                </span>
              )}
              <p className="mt-0.5 line-clamp-3">{r.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 話のきっかけ（A3 の左下）。営業情報で作ったものがあればその一言を出す。
 * まだなら「営業情報で作る」ボタン（押すと営業情報を開き、そこで今までどおり作る）。
 */
export function TalkHookCard({
  target,
  onOpenSales,
}: {
  target: { id: string; name: string; address: string; placeId?: string };
  onOpenSales: () => void;
}) {
  const insight = peekSavedSalesInsight(target);
  const highlight = insight?.slots.highlight?.trim() ?? "";
  const good = insight?.slots.goodPoints?.trim() || insight?.strengths?.slice(0, 2).join("。") || "";
  const reasons = insight?.reasons ?? [];
  return (
    <section className={`${Q_CARD} gurupo-card-stagger p-4`}>
      <QDecor tone="accent" icon={MessageCircleHeart} />
      <span className={qPill("accent")}>
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        話のきっかけ
      </span>
      {insight && (highlight || good) ? (
        <>
          {highlight && <p className="mt-2 text-sm font-semibold text-ink">{highlight}</p>}
          {reasons.length > 0 ? (
            <ul className="mt-2 space-y-1.5">
              {reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0">
                    {r.text}
                    {r.source && (
                      <span className="ml-1.5 inline-block rounded-full bg-accent-soft px-2 py-0.5 align-middle text-[10px] text-accent-text">
                        {r.source}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            good && <p className="mt-1 text-xs leading-relaxed text-ink">{good}</p>
          )}
          <button
            type="button"
            onClick={onOpenSales}
            className="mt-2 min-h-[44px] text-xs font-semibold text-accent-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-accent-soft"
          >
            営業情報で続きを見る ›
          </button>
        </>
      ) : (
        <>
          <p className="mt-2 text-xs leading-relaxed text-sub">
            営業情報を開くと、このお店ならではの話のきっかけと、DM・メール・テレアポの文を作ります。
          </p>
          <button
            type="button"
            onClick={onOpenSales}
            className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-line bg-surface px-4 text-xs font-semibold text-accent-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            営業情報で作る
          </button>
        </>
      )}
    </section>
  );
}

/**
 * 口コミの続きを、それぞれのサイトで読むためのリンク。
 * Google はアプリに取り込める口コミが数件までなので、全部の件数とあわせて Google マップへの道を出す。
 */
export function ReviewSourceLinks({
  name,
  placeId,
  googleCount,
  links,
  className = "",
}: {
  name: string;
  placeId?: string;
  googleCount?: string;
  links: { label: string; url: string }[];
  className?: string;
}) {
  const google = placeId
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=${encodeURIComponent(placeId)}`
    : "";
  const items = [
    ...(google ? [{ label: `Googleマップ${googleCount ? `（${googleCount}）` : ""}`, url: google }] : []),
    ...links,
  ].filter((l, i, arr) => arr.findIndex((x) => x.url === l.url) === i);
  if (items.length === 0) return null;
  return (
    <div className={className}>
      <p className="text-[11px] text-sub">ほかの口コミ・投稿は、それぞれのサイトで読めます</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.slice(0, 6).map((l) => (
          <a
            key={l.url}
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center rounded-full border border-line bg-surface px-3 text-xs text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            {l.label}
            <span aria-hidden="true" className="ml-1 text-sub">›</span>
          </a>
        ))}
      </div>
    </div>
  );
}

/**
 * リンクの欄：公式サイト・Instagram・TikTok はいつも同じ場所に出す（無ければ薄い「なし」）。
 * Instagram・TikTok は検索の画面ではなく、アカウントに直接飛ぶ。そのあとにグルメサイトなど。
 */
export function StoreLinkPills({
  websiteUrl,
  snsLinks,
  gourmetLinks,
  loading,
}: {
  websiteUrl?: string;
  snsLinks?: { label: string; url: string }[];
  gourmetLinks?: { label: string; url: string }[];
  loading: boolean;
}) {
  const sns = snsLinks ?? [];
  const ig = sns.find((l) => /instagram\.com\/(?!p\/|reel|explore|stories)[A-Za-z0-9._]+/i.test(l.url));
  const tt = sns.find((l) => /tiktok\.com\/@/i.test(l.url));
  const fixed = [
    { key: "site", label: "公式サイト", url: websiteUrl || "" },
    { key: "ig", label: "Instagram", url: ig?.url || "" },
    { key: "tt", label: "TikTok", url: tt?.url || "" },
  ];
  const fixedUrls = new Set(fixed.map((f) => f.url).filter(Boolean));
  const others = [...sns, ...(gourmetLinks ?? [])]
    .filter((l) => !fixedUrls.has(l.url))
    .filter((l, i, arr) => arr.findIndex((x) => x.url === l.url) === i)
    .slice(0, 5);
  const pill =
    "inline-flex min-h-[36px] items-center rounded-full border px-3 text-xs transition-none [-webkit-tap-highlight-color:transparent]";
  return (
    <span className="flex min-w-0 flex-wrap gap-1.5">
      {fixed.map((f) =>
        f.url ? (
          <a key={f.key} href={f.url} target="_blank" rel="noopener noreferrer" className={`${pill} border-line bg-surface text-ink active:bg-surface-2`}>
            {f.label}
          </a>
        ) : (
          <span key={f.key} aria-disabled="true" className={`${pill} border-dashed border-line bg-transparent text-sub`}>
            {f.label}
            <span className="ml-1 text-[10px]">{loading ? "調べ中" : "なし"}</span>
          </span>
        )
      )}
      {others.map((l) => (
        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={`${pill} border-line bg-surface text-ink active:bg-surface-2`}>
          {l.label}
        </a>
      ))}
    </span>
  );
}

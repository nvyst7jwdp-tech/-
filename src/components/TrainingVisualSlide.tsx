import { useEffect, useState } from "react";
import { ExternalLink, ImageIcon, X, ZoomIn, ZoomOut } from "lucide-react";
import { ModalPortal } from "./ModalPortal";

const ZOOM_LEVELS = [1, 1.5, 2, 3, 4];

// public/training-visuals/manifest.json（scripts/import-training-visuals.mjs が生成）の型
interface VisualSource {
  label: string;
  url: string;
}
interface VisualImage {
  src: string;
  caption: string;
  sources: VisualSource[];
}
interface VisualSlide {
  no: number;
  title: string;
  images: VisualImage[];
}
interface VisualManifest {
  generatedAt: string;
  items: Record<string, { folder: string; productName: string; slides: VisualSlide[] }>;
}

// マニフェストは実行時に1回だけ取得（JSバンドルに画像・本文を含めない）
let manifestPromise: Promise<VisualManifest | null> | null = null;
function loadManifest(): Promise<VisualManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch("/training-visuals/manifest.json", { cache: "no-cache" })
      .then((res) => (res.ok ? (res.json() as Promise<VisualManifest>) : null))
      .catch(() => null);
  }
  return manifestPromise;
}

/** 研修項目に公式ビジュアル素材があるか（スライドタブに印を付ける用） */
export function useTrainingVisualSlides(productId: string): VisualSlide[] | null {
  const [slides, setSlides] = useState<VisualSlide[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    setSlides(null);
    void loadManifest().then((m) => {
      if (!cancelled) setSlides(m?.items[productId]?.slides ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);
  return slides;
}

function hostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/**
 * 研修スライドの「公式ビジュアル」ブロック。
 * 素材がない項目・スライドでは何も表示しない（既存のスライド表示のまま）。
 */
export function TrainingVisualSlide({
  slides,
  slideNo,
  report,
}: {
  slides: VisualSlide[] | null;
  slideNo: number;
  /** レポート型（資料型の研修スライド）：枠なし・同じ大きさで横に並べる（3枚なら3列。スマホは1列） */
  report?: boolean;
}) {
  const [zoom, setZoom] = useState<VisualImage | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const openZoom = (img: VisualImage) => {
    setZoomLevel(1);
    setZoom(img);
  };
  const closeZoom = () => setZoom(null);
  const stepZoom = (dir: 1 | -1) =>
    setZoomLevel((cur) => {
      const idx = ZOOM_LEVELS.indexOf(cur);
      return ZOOM_LEVELS[Math.min(ZOOM_LEVELS.length - 1, Math.max(0, idx + dir))];
    });
  const slide = slides?.find((s) => s.no === slideNo);
  if (!slide || slide.images.length === 0) return null;

  const n = slide.images.length;
  const gridClass = report
    ? `grid grid-cols-1 gap-x-6 gap-y-5 ${n >= 3 ? "@xl:grid-cols-3" : n === 2 ? "@xl:grid-cols-2" : ""}`
    : `grid grid-cols-1 gap-3 ${n > 1 ? "md:grid-cols-2" : ""}`;
  return (
    <section className={report ? "space-y-3" : "mb-4 space-y-3 rounded-card border border-main/40 bg-surface p-3 sm:p-4"}>
      <div className={report ? "flex items-center gap-1.5 text-xs tracking-[0.14em] text-sub" : "flex items-center gap-1.5 text-xs font-semibold text-main-text"}>
        <ImageIcon className="h-4 w-4" />
        <span>公式ビジュアル：{slide.title}</span>
      </div>
      <div className={gridClass}>
        {slide.images.map((img) => (
          <figure
            key={img.src}
            className={report ? "flex flex-col overflow-hidden rounded-control bg-surface-2/50" : "overflow-hidden rounded-control border border-line bg-surface-2"}
          >
            <button
              type="button"
              onClick={() => openZoom(img)}
              className="block w-full bg-surface"
              aria-label="画像を拡大"
            >
              <img
                src={img.src}
                alt={img.caption.slice(0, 60)}
                loading="lazy"
                decoding="async"
                className={report ? "mx-auto aspect-[4/3] w-full object-contain p-2" : "mx-auto max-h-64 w-full object-contain"}
              />
            </button>
            <figcaption className={report ? "space-y-1.5 bg-surface px-0.5 pt-2.5 pb-1" : "space-y-1.5 p-2.5"}>
              <p className={report ? "text-sm leading-relaxed text-ink" : "text-[13px] font-semibold leading-relaxed text-ink"}>{img.caption}</p>
              {img.sources.length > 0 && (
                <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-sub">
                  <span className="font-semibold">出典</span>
                  {img.sources.map((s) => (
                    <a
                      key={`${s.label}-${s.url}`}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 text-main underline"
                    >
                      {s.label}（{hostLabel(s.url)}）
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  ))}
                </p>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="text-xs text-sub">
        社内研修専用。画像・数字は公式ページから引用しています。料金やキャンペーンは研修前に出典ページで最新情報を確認してください。
      </p>

      {zoom && (
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-3"
            onClick={closeZoom}
          >
            <button
              type="button"
              aria-label="閉じる"
              onClick={closeZoom}
              className="absolute right-3 top-[max(env(safe-area-inset-top),12px)] flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {/* 横長の画像は倍率を上げて左右にスクロールして見る */}
            <div
              className="max-h-[75dvh] w-full max-w-4xl overflow-auto overscroll-contain rounded-badge"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={zoom.src}
                alt=""
                className="block h-auto max-w-none"
                style={{ width: `${zoomLevel * 100}%` }}
              />
            </div>
            <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="縮小"
                disabled={zoomLevel <= ZOOM_LEVELS[0]}
                onClick={() => stepZoom(-1)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white disabled:opacity-30"
              >
                <ZoomOut className="h-5 w-5" />
              </button>
              <span className="min-w-[3.5rem] text-center text-xs font-semibold text-white">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                aria-label="拡大"
                disabled={zoomLevel >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
                onClick={() => stepZoom(1)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white disabled:opacity-30"
              >
                <ZoomIn className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 max-w-xl text-center text-xs font-semibold leading-relaxed text-white">{zoom.caption}</p>
          </div>
        </ModalPortal>
      )}
    </section>
  );
}

import { useState, type ReactNode } from "react";
import { BRAND_MARKS } from "../data/brandMarks";
import { iconSources, markKeyFor } from "../data/brandIcons";

/**
 * 公式マーク。白い角丸の中に出す。
 * 1) アプリの中に持っている公式マーク（楽天・LINE・食べログなど）があれば、それを必ず出す。
 * 2) なければ公式サイトのアイコンを、いくつかの配信元から順に探す。
 * 3) どれも出せないときは fallback（文字やジャンルの絵）。
 */
export function BrandIcon({ domain, size, fallback, rounded = "rounded-control" }: { domain?: string; size: number; fallback: ReactNode; rounded?: string }) {
  const markKey = markKeyFor(domain);
  const mark = markKey ? BRAND_MARKS[markKey] : undefined;
  const sources = domain && !mark ? iconSources(domain) : [];
  const [idx, setIdx] = useState(0);
  const [ok, setOk] = useState(false);
  const box = `relative flex shrink-0 items-center justify-center overflow-hidden bg-surface shadow-card ${rounded}`;

  if (mark) {
    return (
      <span className={box} style={{ width: size, height: size }} aria-hidden="true">
        <svg viewBox="0 0 24 24" width={Math.round(size * 0.58)} height={Math.round(size * 0.58)} fill={mark.hex} role="img">
          <title>{mark.title}</title>
          <path d={mark.path} />
        </svg>
      </span>
    );
  }
  const src = sources[idx];
  if (!src) return <>{fallback}</>;
  const next = () => {
    setOk(false);
    setIdx((i) => i + 1);
  };
  return (
    <span className={box} style={{ width: size, height: size }} aria-hidden="true">
      {!ok && <span className="absolute inset-0">{fallback}</span>}
      <img
        key={src.url}
        src={src.url}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        className={ok ? "relative" : "relative opacity-0"}
        onLoad={(e) => (e.currentTarget.naturalWidth >= src.minWidth ? setOk(true) : next())}
        onError={next}
      />
    </span>
  );
}

import { useState, type ReactNode } from "react";
import { brandIconUrl } from "../data/brandIcons";

/**
 * 公式アイコン。白い角丸の中に、公式サイトのアイコンを出す。
 * 読みこめない・見つからない（小さい既定のアイコンが返る）ときは fallback（文字やジャンルのタイル）を出す。
 */
export function BrandIcon({ domain, size, fallback, rounded = "rounded-control" }: { domain?: string; size: number; fallback: ReactNode; rounded?: string }) {
  const [state, setState] = useState<"loading" | "ok" | "ng">(domain ? "loading" : "ng");
  if (!domain || state === "ng") return <>{fallback}</>;
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-surface shadow-card ${rounded}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {state === "loading" && <span className="absolute inset-0">{fallback}</span>}
      <img
        src={brandIconUrl(domain)}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        className={state === "ok" ? "" : "opacity-0"}
        onLoad={(e) => setState(e.currentTarget.naturalWidth >= 32 ? "ok" : "ng")}
        onError={() => setState("ng")}
      />
    </span>
  );
}

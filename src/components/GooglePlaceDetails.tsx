import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { loadGoogleMapsScript } from "./CustomerMap";
import { isOffline } from "../lib/network";

/**
 * Google の公式の画面部品（Places UI Kit の Place Details）で、お店の写真・評価・口コミ・電話・営業時間を出す。
 * お店を開いたときにだけ、お店のID（placeId）で1回読み込む（中身はアプリに取り込まず、端末にも保存しない）。
 * Google の表示（「Google Maps」の印）は部品が出すので、消したり隠したりしない。
 */

/** 部品に入れる中身（上から順に出る）。どれを入れても数え方は同じ（1回の表示で1回） */
const CONTENT_TAGS: { tag: string; attrs?: Record<string, string> }[] = [
  { tag: "gmp-place-media", attrs: { "lightbox-preferred": "" } },
  { tag: "gmp-place-rating" },
  { tag: "gmp-place-type" },
  { tag: "gmp-place-price" },
  { tag: "gmp-place-opening-hours" },
  { tag: "gmp-place-phone-number" },
  { tag: "gmp-place-website" },
  { tag: "gmp-place-reviews" },
  { tag: "gmp-place-attribution", attrs: { "light-scheme-color": "gray", "dark-scheme-color": "white" } },
];

/** Googleマップでそのお店を開くリンク（キーは使わない） */
export function googleMapsPlaceUrl(name: string, placeId?: string): string {
  const q = encodeURIComponent(name || "お店");
  return placeId
    ? `https://www.google.com/maps/search/?api=1&query=${q}&query_place_id=${encodeURIComponent(placeId)}`
    : `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/** Google の部品で出せるお店のIDか（アプリが作った仮のIDは出せない） */
export function canShowGooglePlace(placeId?: string | null): placeId is string {
  const id = (placeId ?? "").trim();
  return id.length > 0 && !id.startsWith("ext-") && !id.startsWith("store:");
}

type Phase = "loading" | "ready" | "error" | "offline";

export function GooglePlaceDetails({
  placeId,
  name,
  apiKey,
  className = "",
}: {
  placeId?: string | null;
  name: string;
  apiKey: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const id = canShowGooglePlace(placeId) ? placeId.trim() : "";
  const key = apiKey.trim();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !id || !key) return;
    if (isOffline()) {
      setPhase("offline");
      return;
    }
    let cancelled = false;
    let el: HTMLElement | null = null;
    setPhase("loading");
    void (async () => {
      try {
        const google = await loadGoogleMapsScript(key);
        const maps = google.maps as unknown as { importLibrary?: (n: string) => Promise<unknown> };
        if (typeof maps.importLibrary !== "function") throw new Error("no importLibrary");
        await maps.importLibrary("places");
        if (cancelled) return;
        if (typeof customElements === "undefined" || !customElements.get("gmp-place-details")) {
          throw new Error("no element");
        }
        el = document.createElement("gmp-place-details");
        // 明るい見た目に固定し、アプリのカードの色に合わせる（Google の印の色・形は変えない）
        el.style.colorScheme = "light";
        el.style.width = "100%";
        el.style.border = "0";
        el.style.setProperty("--gmp-mat-color-surface", "var(--color-surface)");
        el.style.setProperty("--gmp-mat-color-on-surface", "var(--color-ink)");
        el.style.setProperty("--gmp-mat-color-on-surface-variant", "var(--color-sub)");
        el.style.setProperty("--gmp-mat-color-primary", "var(--color-main-text)");
        const req = document.createElement("gmp-place-details-place-request");
        req.setAttribute("place", id);
        el.appendChild(req);
        for (const c of CONTENT_TAGS) {
          const child = document.createElement(c.tag);
          Object.entries(c.attrs ?? {}).forEach(([k, v]) => child.setAttribute(k, v));
          el.appendChild(child);
        }
        el.addEventListener("gmp-load", () => {
          if (!cancelled) setPhase("ready");
        });
        el.addEventListener("gmp-error", () => {
          if (!cancelled) setPhase("error");
        });
        host.replaceChildren(el);
      } catch {
        if (!cancelled) setPhase("error");
      }
    })();
    return () => {
      cancelled = true;
      if (el && el.parentNode === host) host.removeChild(el);
    };
  }, [id, key]);

  if (!id || !key) return null;

  return (
    <section aria-label="Google の情報" className={`overflow-hidden rounded-card bg-surface shadow-card ${className}`}>
      <div className="flex items-center justify-between gap-2 px-4 pt-3">
        <h3 className="text-sm font-semibold text-ink">
          <span translate="no">Google</span> の写真・評価・口コミ
        </h3>
        <a
          href={googleMapsPlaceUrl(name, id)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-control px-2 text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            <span translate="no">Google</span>マップで開く
          </span>
        </a>
      </div>
      {phase === "loading" && <p className="px-4 pb-2 text-xs text-sub">読み込んでいます…</p>}
      {phase === "offline" && (
        <p className="px-4 pb-4 text-xs text-sub">電波がないため表示できません。電波のある所で開き直してください。</p>
      )}
      {phase === "error" && (
        <p className="px-4 pb-4 text-xs text-sub">
          <span translate="no">Google</span> の情報を表示できませんでした。上の「
          <span translate="no">Google</span>マップで開く」から見てください。
        </p>
      )}
      <div ref={hostRef} className={phase === "error" || phase === "offline" ? "hidden" : "px-1 pb-2"} />
    </section>
  );
}

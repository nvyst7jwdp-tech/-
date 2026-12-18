import { loadGoogleMapsScript } from "../components/CustomerMap";
import { geoSig, loadGeoCache, saveGeoCache, type GeoEntry } from "../lib/storeGeo";

type GeocodeResult = { geometry?: { location?: { lat: () => number; lng: () => number } } };
type GeocoderLike = {
  geocode: (
    req: { placeId?: string; address?: string; region?: string },
    cb: (results: GeocodeResult[] | null, status: string) => void
  ) => void;
};

/** 1回に調べる数の上限（地図を開くたびに多く問い合わせないため。残りは次に開いたとき） */
export const GEO_BATCH_MAX = 40;

function geocodeOnce(g: GeocoderLike, req: { placeId?: string; address?: string }): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    try {
      g.geocode({ ...req, region: "JP" }, (results, status) => {
        const loc = status === "OK" ? results?.[0]?.geometry?.location : undefined;
        resolve(loc ? { lat: loc.lat(), lng: loc.lng() } : null);
      });
    } catch {
      resolve(null);
    }
  });
}

/**
 * 位置のない顧客の位置を、地図の Geocoder（今ある地図のキー）で調べて端末に覚える。
 * お店のID（placeId）があればそれで、なければ住所で調べる。アカウントの記録は書きかえない。
 * 調べられた分を返す（id → 位置）。
 */
export async function resolveMissingStoreGeo(
  stores: { id: string; address?: string; placeId?: string }[],
  apiKey: string
): Promise<Map<string, { lat: number; lng: number }>> {
  const found = new Map<string, { lat: number; lng: number }>();
  if (!apiKey.trim() || stores.length === 0 || typeof window === "undefined") return found;
  let geocoder: GeocoderLike;
  try {
    const google = (await loadGoogleMapsScript(apiKey.trim())) as unknown as { maps: { Geocoder: new () => GeocoderLike } };
    geocoder = new google.maps.Geocoder();
  } catch {
    return found;
  }
  const cache: Record<string, GeoEntry> = loadGeoCache(window.localStorage);
  for (const s of stores.slice(0, GEO_BATCH_MAX)) {
    const pid = (s.placeId ?? "").trim();
    const addr = (s.address ?? "").trim();
    let pos = pid && !pid.startsWith("ext-") ? await geocodeOnce(geocoder, { placeId: pid }) : null;
    if (!pos && addr) pos = await geocodeOnce(geocoder, { address: addr });
    const sig = geoSig(s);
    cache[s.id] = pos ? { sig, lat: pos.lat, lng: pos.lng, at: Date.now() } : { sig, lat: 0, lng: 0, miss: true, at: Date.now() };
    if (pos) found.set(s.id, pos);
  }
  saveGeoCache(window.localStorage, cache);
  return found;
}

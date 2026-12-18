import { loadGoogleMapsScript } from "../components/CustomerMap";
import { GEO_MISS_VERSION, geoSig, inJapan, isDefinitiveMiss, loadGeoCache, saveGeoCache, sameStoreName, type GeoEntry } from "../lib/storeGeo";

type Pos = { lat: number; lng: number };
type LatLngLike = { lat: () => number; lng: () => number };
type GeocoderLike = {
  geocode: (
    req: { placeId?: string; address?: string; region?: string },
    cb: (results: { geometry?: { location?: LatLngLike } }[] | null, status: string) => void
  ) => void;
};
type PlaceLike = { name?: string; geometry?: { location?: LatLngLike } };
type PlacesLike = {
  getDetails: (req: { placeId: string; fields: string[] }, cb: (r: PlaceLike | null, status: string) => void) => void;
  textSearch: (req: { query: string; region?: string }, cb: (r: PlaceLike[] | null, status: string) => void) => void;
};

/** 1回に調べる数の上限（地図を開くたびに多く問い合わせないため。残りは次に開いたとき） */
export const GEO_BATCH_MAX = 120;
/** 問い合わせの間をあける（続けて送りすぎて断られないため） */
const GAP_MS = 120;

type Ask = { pos: Pos | null; status: string; name?: string };

function toPos(loc: LatLngLike | undefined): Pos | null {
  if (!loc) return null;
  const p = { lat: loc.lat(), lng: loc.lng() };
  return inJapan(p.lat, p.lng) ? p : null;
}

function geocode(g: GeocoderLike, req: { placeId?: string; address?: string }): Promise<Ask> {
  return new Promise((resolve) => {
    try {
      g.geocode({ ...req, region: "JP" }, (results, status) => resolve({ pos: status === "OK" ? toPos(results?.[0]?.geometry?.location) : null, status }));
    } catch {
      resolve({ pos: null, status: "ERROR" });
    }
  });
}

function details(p: PlacesLike, placeId: string): Promise<Ask> {
  return new Promise((resolve) => {
    try {
      p.getDetails({ placeId, fields: ["geometry", "name"] }, (r, status) =>
        resolve({ pos: status === "OK" ? toPos(r?.geometry?.location) : null, status, name: r?.name })
      );
    } catch {
      resolve({ pos: null, status: "ERROR" });
    }
  });
}

function textSearch(p: PlacesLike, query: string): Promise<{ list: PlaceLike[]; status: string }> {
  return new Promise((resolve) => {
    try {
      p.textSearch({ query, region: "jp" }, (r, status) => resolve({ list: status === "OK" ? r ?? [] : [], status }));
    } catch {
      resolve({ list: [], status: "ERROR" });
    }
  });
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 1軒の場所を、お店のID → 住所 → 店名と住所 → 店名だけ（同じ店名のものだけ）の順に調べる。
 * definite：どの問い合わせも「見つからない」と答えた（キーや回数の都合で断られたものがあれば false＝次にまた調べる）。
 */
async function locateOne(
  g: GeocoderLike,
  places: PlacesLike | null,
  s: { name?: string; address?: string; placeId?: string }
): Promise<{ pos: Pos | null; definite: boolean }> {
  const pid = (s.placeId ?? "").trim();
  const addr = (s.address ?? "").trim();
  const name = (s.name ?? "").trim();
  let definite = true;
  const note = (status: string) => {
    if (!isDefinitiveMiss(status)) definite = false;
  };
  if (pid && !pid.startsWith("ext-")) {
    const a = await geocode(g, { placeId: pid });
    if (a.pos) return { pos: a.pos, definite: true };
    note(a.status);
    if (places) {
      const d = await details(places, pid);
      if (d.pos) return { pos: d.pos, definite: true };
      note(d.status);
    }
  }
  if (addr) {
    const a = await geocode(g, { address: addr });
    if (a.pos) return { pos: a.pos, definite: true };
    note(a.status);
  }
  if (places && name) {
    // 住所があれば店名と住所で（住所の近くの同じ店）、なければ店名だけで探し、店名が同じものだけ使う
    const t = await textSearch(places, addr ? `${name} ${addr}` : name);
    // 見つかったが同じ店名のものが無い＝見つからないと同じ
    note(t.status === "OK" ? "ZERO_RESULTS" : t.status);
    const hit = t.list.find((r) => sameStoreName(name, r.name ?? "") && toPos(r.geometry?.location));
    if (hit) return { pos: toPos(hit.geometry?.location), definite: true };
  }
  return { pos: null, definite };
}

/**
 * 位置のない顧客の位置を、地図（今ある地図のキー）で調べて端末に覚える。アカウントの記録は書きかえない。
 * 見つかるたびに onFound で知らせ（10軒ごと）、最後に見つかった全部を返す（id → 位置）。
 */
export async function resolveMissingStoreGeo(
  stores: { id: string; name?: string; address?: string; placeId?: string }[],
  apiKey: string,
  onFound?: (found: Map<string, Pos>) => void
): Promise<Map<string, Pos>> {
  const found = new Map<string, Pos>();
  if (!apiKey.trim() || stores.length === 0 || typeof window === "undefined") return found;
  let geocoder: GeocoderLike;
  let places: PlacesLike | null = null;
  try {
    const google = (await loadGoogleMapsScript(apiKey.trim())) as unknown as {
      maps: { Geocoder: new () => GeocoderLike; places?: { PlacesService: new (el: HTMLElement) => PlacesLike } };
    };
    geocoder = new google.maps.Geocoder();
    if (google.maps.places) places = new google.maps.places.PlacesService(document.createElement("div"));
  } catch {
    return found;
  }
  const batch = new Map<string, Pos>();
  for (const s of stores.slice(0, GEO_BATCH_MAX)) {
    const { pos, definite } = await locateOne(geocoder, places, s);
    const cache: Record<string, GeoEntry> = loadGeoCache(window.localStorage);
    const sig = geoSig(s);
    if (pos) {
      cache[s.id] = { sig, lat: pos.lat, lng: pos.lng, at: Date.now() };
      found.set(s.id, pos);
      batch.set(s.id, pos);
    } else if (definite) {
      cache[s.id] = { sig, lat: 0, lng: 0, miss: true, v: GEO_MISS_VERSION, at: Date.now() };
    } else {
      delete cache[s.id];
    }
    saveGeoCache(window.localStorage, cache);
    if (onFound && batch.size >= 10) {
      onFound(new Map(batch));
      batch.clear();
    }
    await wait(GAP_MS);
  }
  if (onFound && batch.size > 0) onFound(new Map(batch));
  return found;
}

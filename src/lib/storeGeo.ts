/**
 * 位置（緯度経度）が入っていない顧客を、地図に出すために住所・お店のID（placeId）から調べた結果を端末に覚える
 * （利用者の依頼：地図にお店が出ないことをなくす）。アカウントの記録は書きかえない（画面に出すときだけ使う）。
 * 住所やお店のIDが変わったら覚えたものは使わない（調べ直す）。
 */
export const STORE_GEO_KEY = "gurupo_store_geo_v1";

export interface GeoEntry {
  /** 調べたときの住所とお店のID（変わったら使わない） */
  sig: string;
  lat: number;
  lng: number;
  /** 見つからなかった（同じ住所で何度も調べないため。7日たったら調べ直す） */
  miss?: boolean;
  at: number;
}

export const GEO_MISS_RETRY_MS = 7 * 24 * 60 * 60 * 1000;

export function geoSig(store: { address?: string; placeId?: string }): string {
  return `${(store.placeId ?? "").trim()}|${(store.address ?? "").replace(/\s+/g, "")}`;
}

export function loadGeoCache(storage: Pick<Storage, "getItem"> | null): Record<string, GeoEntry> {
  try {
    const raw = storage?.getItem(STORE_GEO_KEY);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    return v && typeof v === "object" ? (v as Record<string, GeoEntry>) : {};
  } catch {
    return {};
  }
}

export function saveGeoCache(storage: Pick<Storage, "setItem"> | null, cache: Record<string, GeoEntry>): void {
  try {
    storage?.setItem(STORE_GEO_KEY, JSON.stringify(cache));
  } catch {
    /* 覚えられなくても、次に開いたときにまた調べる */
  }
}

/** 位置のない顧客のうち、覚えた位置で埋められるものは埋め、まだ調べていない（調べ直す）ものを返す */
export function applyGeoCache<T extends { id: string; lat: number | null; lng: number | null; address?: string; placeId?: string }>(
  stores: T[],
  cache: Record<string, GeoEntry>,
  now: number
): { stores: (T & { geoFromDevice?: boolean })[]; todo: T[] } {
  const todo: T[] = [];
  const out = stores.map((s) => {
    if (s.lat !== null && s.lng !== null) return s;
    const hit = cache[s.id];
    const sig = geoSig(s);
    if (hit && hit.sig === sig && !hit.miss) return { ...s, lat: hit.lat, lng: hit.lng, geoFromDevice: true };
    const canTry = Boolean((s.address ?? "").trim() || (s.placeId ?? "").trim());
    if (canTry && !(hit && hit.sig === sig && hit.miss && now - hit.at < GEO_MISS_RETRY_MS)) todo.push(s);
    return s;
  });
  return { stores: out, todo };
}

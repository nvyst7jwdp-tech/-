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
  /** 見つからなかった記録の版。2 より前（地図のキーが使えなかっただけのものも混ざっていた）は使わない */
  v?: number;
  at: number;
}

/** 「見つからなかった」と覚える記録の今の版 */
export const GEO_MISS_VERSION = 2;

export const GEO_MISS_RETRY_MS = 7 * 24 * 60 * 60 * 1000;

export function geoSig(store: { address?: string; placeId?: string; name?: string }): string {
  const base = `${(store.placeId ?? "").trim()}|${(store.address ?? "").replace(/\s+/g, "")}`;
  // 住所もお店のIDもないときは店名で調べるので、店名が変わったら調べ直す
  return base === "|" ? `||${(store.name ?? "").replace(/\s+/g, "")}` : base;
}

/** 日本の中か（大まかな範囲） */
export function inJapan(lat: number, lng: number): boolean {
  return lat >= 20 && lat <= 46.5 && lng >= 122 && lng <= 154.5;
}

function toNum(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v.trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/**
 * 記録に入っている緯度経度を読む（文字で入っているもの・緯度と経度が逆のものも読む）。
 * 0,0 や日本の外を指すものは、地図に出すと海の上になるので「位置なし」として調べ直す。記録は書きかえない。
 */
export function readStoreCoords(latRaw: unknown, lngRaw: unknown): { lat: number | null; lng: number | null } {
  const lat = toNum(latRaw);
  const lng = toNum(lngRaw);
  if (lat === null || lng === null) return { lat: null, lng: null };
  if (inJapan(lat, lng)) return { lat, lng };
  if (inJapan(lng, lat)) return { lat: lng, lng: lat };
  return { lat: null, lng: null };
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
export function applyGeoCache<T extends { id: string; lat: number | null; lng: number | null; address?: string; placeId?: string; name?: string }>(
  stores: T[],
  cache: Record<string, GeoEntry>,
  now: number
): { stores: (T & { geoFromDevice?: boolean })[]; todo: T[] } {
  const todo: T[] = [];
  const out = stores.map((s) => {
    if (s.lat !== null && s.lng !== null) return s;
    const hit = cache[s.id];
    const sig = geoSig(s);
    if (hit && hit.sig === sig && !hit.miss && inJapan(hit.lat, hit.lng)) return { ...s, lat: hit.lat, lng: hit.lng, geoFromDevice: true };
    const canTry = Boolean((s.address ?? "").trim() || (s.placeId ?? "").trim() || (s.name ?? "").trim());
    const recentMiss = hit && hit.sig === sig && hit.miss && hit.v === GEO_MISS_VERSION && now - hit.at < GEO_MISS_RETRY_MS;
    if (canTry && !recentMiss) todo.push(s);
    return s;
  });
  return { stores: out, todo };
}

function normName(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s　・･\-－―ー_.,、。'"’”「」『』【】()（）[\]［］/／|｜&＆!！?？~〜]/g, "");
}

/**
 * 店名だけで探したときに、見つかったお店が同じお店か（店名の片方がもう片方を含む。支店名「◯◯店」は外しても比べる）。
 * 住所のないお店を別のお店の場所に出さないため。
 */
export function sameStoreName(storeName: string, placeName: string): boolean {
  const a = normName(storeName);
  const b = normName(placeName);
  if (a.length < 2 || b.length < 2) return false;
  if (a.includes(b) || b.includes(a)) return true;
  const strip = (x: string) => x.replace(/[^\s　]*店$/u, "");
  const a2 = normName(strip(storeName.trim().split(/[\s　]+/).slice(0, -1).join(" ") || storeName));
  return a2.length >= 2 && a2 !== a && b.includes(a2);
}

/** 地図の問い合わせの答えのうち「本当に見つからない」もの（ほかはキーや回数の都合なので、覚えずに次に開いたとき調べ直す） */
export function isDefinitiveMiss(status: string): boolean {
  return status === "ZERO_RESULTS" || status === "NOT_FOUND" || status === "INVALID_REQUEST";
}

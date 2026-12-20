import { loadGoogleMapsScript, type PlaceCandidatePin } from "../components/CustomerMap";
import type { PlaceSalesDetails } from "./geminiSalesService";
import { rectAround, searchAdaptive, type Rect } from "../lib/placeGrid";
import { isOffline, notifyOffline } from "../lib/network";

export const RESTAURANT_GENRES = [
  "すべて",
  "カフェ",
  "焼肉",
  "居酒屋",
  "ラーメン",
  "イタリアン",
  "和食",
  "スイーツ",
  "寿司",
  "焼き鳥",
  "バー",
  "ダイニングバー",
  "フレンチ",
  "中華",
  "韓国料理",
  "タイ料理",
  "アジア料理",
  "うどん",
  "そば",
  "丼もの",
  "定食",
  "ハンバーガー",
  "ピザ",
  "ステーキ",
  "海鮮",
  "天ぷら",
  "とんかつ",
  "カレー",
  "パン",
  "ベーカリー",
  "アイスクリーム",
  "食べ放題",
  "ビュッフェ",
  "ファストフード",
  "ファミリーレストラン",
  "高級店",
  "カジュアルダイニング",
] as const;

export type RestaurantGenre = (typeof RESTAURANT_GENRES)[number];

export interface MapAreaBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

// 検索の結果は端末に保存しない（Google の決まり：店名・住所などを残さない）。
// 開いている間だけメモリに覚え、同じ場所をもう一度探しても Google に聞き直さない。
const LEGACY_RESULT_KEYS = ["gurupo_map_daily_cache_v2", "gurupo_map_daily_cache_v1", "gurupo_map_daily_cache"];
try {
  if (typeof localStorage !== "undefined") LEGACY_RESULT_KEYS.forEach((k) => localStorage.removeItem(k));
} catch {
  // 消せなくても動きには関係ない
}
const SESSION_CACHE_MAX = 12;
const sessionCache = new Map<string, PlaceCandidatePin[]>();
function readSessionCache(cacheKey: string): PlaceCandidatePin[] | null {
  return sessionCache.get(cacheKey) ?? null;
}
function writeSessionCache(cacheKey: string, items: PlaceCandidatePin[]): void {
  if (sessionCache.size >= SESSION_CACHE_MAX && !sessionCache.has(cacheKey)) {
    const first = sessionCache.keys().next().value;
    if (first !== undefined) sessionCache.delete(first);
  }
  sessionCache.set(cacheKey, items);
}

/** 検索で取る項目：Pro の枠に入るものだけ（評価・口コミ・電話・営業時間・価格帯は取らない） */
export const SEARCH_FIELDS = ["id", "displayName", "formattedAddress", "location", "types"] as const;
/** 1回の「探す」で Google に聞く回数の上限 */
export const SEARCH_CALL_MAX = 6;
const PAGE_LIMIT = 20;

type NewPlace = {
  id?: string;
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: { lat: () => number; lng: () => number } | null;
  types?: string[] | null;
};
type PlacesLib = {
  Place: {
    searchNearby: (req: Record<string, unknown>) => Promise<{ places?: NewPlace[] }>;
    searchByText: (req: Record<string, unknown>) => Promise<{ places?: NewPlace[] }>;
  };
};

/** 新しい Places（Places API (New)）の入口 */
async function loadPlacesLib(apiKey: string): Promise<PlacesLib> {
  const google = await loadGoogleMapsScript(apiKey.trim());
  const maps = google.maps as unknown as {
    importLibrary?: (name: string) => Promise<unknown>;
    places?: unknown;
  };
  const lib = (typeof maps.importLibrary === "function" ? await maps.importLibrary("places") : maps.places) as
    | Partial<PlacesLib>
    | undefined;
  if (!lib?.Place || typeof lib.Place.searchNearby !== "function" || typeof lib.Place.searchByText !== "function") {
    throw new Error("お店の検索を読み込めませんでした。");
  }
  return lib as PlacesLib;
}

const FOOD_TYPES = new Set([
  "restaurant",
  "cafe",
  "bakery",
  "bar",
  "meal_takeaway",
  "meal_delivery",
  "food",
]);

const NON_RESTAURANT_TYPES = new Set([
  "convenience_store",
  "supermarket",
  "department_store",
  "shopping_mall",
  "gas_station",
  "lodging",
  "hotel",
  "clothing_store",
  "electronics_store",
  "drugstore",
  "pharmacy",
  "hospital",
  "doctor",
  "dentist",
  "bank",
  "atm",
  "car_repair",
  "car_dealer",
  "hardware_store",
  "home_goods_store",
  "furniture_store",
  "book_store",
  "gym",
  "hair_care",
  "beauty_salon",
  "real_estate_agency",
  "travel_agency",
  "school",
  "parking",
  "laundry",
  "post_office",
  "police",
  "place_of_worship",
]);

const NON_FOOD_NAME_REGEX =
  /セブン-イレブン|セブンイレブン|ローソン|ファミリーマート|ミニストップ|デイリーヤマザキ|セイコーマート|イオンモール|ドン・キホーテ|マツモトキヨシ|ウエルシア|スギ薬局|ツルハドラッグ|ニトリ|ユニクロ|しまむら|ヤマダ電機|ビックカメラ|ヨドバシカメラ|アパホテル|東横イン|スーパーホテル|快活CLUB|タイムズ/;

export function isGenuineFoodEstablishment(name: string, types?: string[]): boolean {
  if (NON_FOOD_NAME_REGEX.test(name)) return false;
  const typeList = Array.isArray(types) ? types : [];
  if (typeList.length === 0) return true;
  const hasFood = typeList.some((t) => FOOD_TYPES.has(t) || t.endsWith("_restaurant"));
  const hasNonFood = typeList.some((t) => NON_RESTAURANT_TYPES.has(t));
  // lodging/convenience_store/supermarket 等を含みつつ restaurant/cafe/bakery/bar が無いものは除外
  if (hasNonFood && !typeList.some((t) => t === "restaurant" || t === "cafe" || t === "bakery" || t === "bar")) {
    return false;
  }
  return hasFood || !hasNonFood;
}

export function calcDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function inferGenreFromRaw(
  selectedGenre: RestaurantGenre,
  name: string,
  types?: string[]
): string {
  if (selectedGenre !== "すべて") return selectedGenre;
  const lowerName = name.toLowerCase();
  const typeSet = new Set(types ?? []);
  if (typeSet.has("cafe") || /カフェ|cafe|coffee|珈琲|喫茶/.test(lowerName)) return "カフェ";
  if (/焼肉|ホルモン|カルビ/.test(lowerName)) return "焼肉";
  if (typeSet.has("bar") || /居酒屋|酒場|焼鳥|焼き鳥|バル/.test(lowerName)) return "居酒屋";
  if (/ラーメン|らーめん|中華そば|麺/.test(lowerName)) return "ラーメン";
  if (/イタリアン|パスタ|ピザ|pizza|trattoria|osteria/.test(lowerName)) return "イタリアン";
  if (/和食|寿司|すし|蕎麦|そば|うどん|天ぷら|割烹/.test(lowerName)) return "和食";
  if (typeSet.has("bakery") || /スイーツ|ケーキ|パフェ|洋菓子|ベーカリー/.test(lowerName)) return "スイーツ";
  return "その他";
}

function mapPlacesResults(
  results: NewPlace[] | null | undefined,
  selectedGenre: RestaurantGenre,
  refCenter?: { lat: number; lng: number } | null
): PlaceCandidatePin[] {
  if (!Array.isArray(results)) return [];
  const rawList: PlaceCandidatePin[] = [];
  for (const r of results) {
    const lat = r.location?.lat?.();
    const lng = r.location?.lng?.();
    const name = String(r.displayName ?? "").trim();
    if (!r.id || !name || typeof lat !== "number" || typeof lng !== "number") continue;
    const types = Array.isArray(r.types) ? r.types : undefined;
    if (!isGenuineFoodEstablishment(name, types)) continue;
    rawList.push({
      placeId: r.id,
      name,
      address: String(r.formattedAddress ?? "").trim(),
      lat,
      lng,
      genre: inferGenreFromRaw(selectedGenre, name, types),
    });
  }

  const anchor =
    refCenter ??
    (rawList.length > 0 ? { lat: rawList[0].lat, lng: rawList[0].lng } : null);

  if (anchor) {
    rawList.forEach((item) => {
      item.distanceMeters = calcDistanceMeters(
        anchor.lat,
        anchor.lng,
        item.lat,
        item.lng
      );
    });
    rawList.sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
  }

  return rawList;
}

/** 直前の周辺検索で、お店が多くて調べきれなかった区画が残ったか（画面で「拡大すると増えます」と伝える） */
let lastNearbyIncomplete = false;
export function wasLastNearbySearchIncomplete(): boolean {
  return lastNearbyIncomplete;
}

export async function searchRestaurantsNearby(
  lat: number,
  lng: number,
  apiKey: string,
  genreOrGenres: RestaurantGenre | RestaurantGenre[] = "すべて",
  options?: {
    targetCount?: number;
    radiusMeters?: number;
    bounds?: MapAreaBounds;
    strictArea?: boolean;
    forceRefresh?: boolean;
  }
): Promise<PlaceCandidatePin[]> {
  if (!apiKey.trim()) throw new Error("Google Maps APIキーが未設定です。");

  const genreListRaw = Array.isArray(genreOrGenres) ? genreOrGenres : [genreOrGenres];
  const genres: RestaurantGenre[] =
    genreListRaw.length === 0 || genreListRaw.includes("すべて")
      ? ["すべて"]
      : Array.from(new Set(genreListRaw));

  const bounds = options?.bounds;
  const baseRadius = options?.radiusMeters ?? 1000;
  const cacheKey = `${lat.toFixed(3)}:${lng.toFixed(3)}:${genres.join(",")}:${
    bounds
      ? `${bounds.north.toFixed(3)},${bounds.south.toFixed(3)},${bounds.east.toFixed(3)},${bounds.west.toFixed(3)}`
      : `r${baseRadius}`
  }`;

  if (!options?.forceRefresh) {
    const cached = readSessionCache(cacheKey);
    if (cached) {
      lastNearbyIncomplete = false;
      return cached;
    }
  }

  const { Place } = await loadPlacesLib(apiKey);

  // 調べる範囲：エリア検索は画面の範囲、そうでなければ中心から baseRadius の四角
  const searchRect: Rect = bounds ?? rectAround(lat, lng, baseRadius);
  const map = new Map<string, PlaceCandidatePin>();
  const insideArea = (item: PlaceCandidatePin): boolean =>
    item.lat <= searchRect.north &&
    item.lat >= searchRect.south &&
    item.lng <= searchRect.east &&
    item.lng >= searchRect.west &&
    !(
      !bounds &&
      options?.strictArea &&
      typeof item.distanceMeters === "number" &&
      item.distanceMeters > baseRadius
    );

  let incomplete = false;
  if (genres[0] === "すべて") {
    // 飲食店・カフェ・パン屋・バーを1回でまとめて聞く。20件いっぱい返った区画だけ4つに分けて聞き直す
    // （全体1回＋4つ＝多くても5回。SEARCH_CALL_MAX より増やさない）
    const { items, saturatedLeft } = await searchAdaptive<PlaceCandidatePin>(
      [searchRect],
      async (q) => {
        const { places } = await Place.searchNearby({
          fields: [...SEARCH_FIELDS],
          locationRestriction: { center: q.center, radius: Math.min(50000, q.radius) },
          includedTypes: ["restaurant", "cafe", "bakery", "bar"],
          maxResultCount: PAGE_LIMIT,
          language: "ja",
          region: "jp",
        });
        const list = Array.isArray(places) ? places : [];
        return { items: mapPlacesResults(list, "すべて", { lat, lng }), full: list.length >= PAGE_LIMIT };
      },
      { budget: Math.min(5, SEARCH_CALL_MAX), maxDepth: 1, concurrency: 4 }
    );
    if (saturatedLeft > 0) incomplete = true;
    for (const item of items) {
      if (!insideArea(item)) continue;
      if (!map.has(item.placeId)) map.set(item.placeId, item);
    }
  } else {
    // ジャンルを選んだときは、ジャンルごとに文字の検索を1回だけ（多くても SEARCH_CALL_MAX 回）
    for (const g of genres.slice(0, SEARCH_CALL_MAX)) {
      try {
        const { places } = await Place.searchByText({
          textQuery: g,
          fields: [...SEARCH_FIELDS],
          locationRestriction: searchRect,
          maxResultCount: PAGE_LIMIT,
          language: "ja",
          region: "jp",
        });
        const list = Array.isArray(places) ? places : [];
        if (list.length >= PAGE_LIMIT) incomplete = true;
        for (const item of mapPlacesResults(list, g, { lat, lng })) {
          if (!insideArea(item)) continue;
          if (!map.has(item.placeId)) map.set(item.placeId, item);
        }
      } catch {
        // このジャンルは取れなかった。ほかのジャンルの結果は出す
      }
    }
  }

  const finalResults = Array.from(map.values()).sort(
    (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
  );
  writeSessionCache(cacheKey, finalResults);
  lastNearbyIncomplete = incomplete;
  return finalResults;
}

/** 場所の名前（駅名・町名など）から位置を調べる（Geocoding。お店の情報は取らない） */
async function geocodePlaceText(text: string, apiKey: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const google = await loadGoogleMapsScript(apiKey.trim());
    const maps = google.maps as unknown as {
      Geocoder?: new () => {
        geocode: (
          req: { address: string; region?: string },
          cb: (
            results: { geometry?: { location?: { lat: () => number; lng: () => number } } }[] | null,
            status: string
          ) => void
        ) => void;
      };
    };
    if (!maps.Geocoder) return null;
    const geocoder = new maps.Geocoder();
    return await new Promise((resolve) => {
      geocoder.geocode({ address: text, region: "jp" }, (results, status) => {
        const loc = status === "OK" && Array.isArray(results) ? results[0]?.geometry?.location : undefined;
        const plat = loc?.lat?.();
        const plng = loc?.lng?.();
        resolve(typeof plat === "number" && typeof plng === "number" ? { lat: plat, lng: plng } : null);
      });
    });
  } catch {
    return null;
  }
}

export async function searchRestaurantsByPlaceText(
  placeText: string,
  apiKey: string,
  genreOrGenres: RestaurantGenre | RestaurantGenre[] = "すべて"
): Promise<PlaceCandidatePin[]> {
  const place = placeText.trim();
  if (!place) return [];
  if (!apiKey.trim()) throw new Error("Google Maps APIキーが未設定です。");

  const genreListRaw = Array.isArray(genreOrGenres) ? genreOrGenres : [genreOrGenres];
  const genres: RestaurantGenre[] =
    genreListRaw.length === 0 || genreListRaw.includes("すべて")
      ? ["すべて"]
      : Array.from(new Set(genreListRaw));

  // 場所そのものの位置を調べ、その周り1kmを探す（お店の検索は searchRestaurantsNearby の回数の上限のまま）
  const center = await geocodePlaceText(place, apiKey);
  if (center) {
    const nearby = await searchRestaurantsNearby(center.lat, center.lng, apiKey, genres, {
      strictArea: true,
      radiusMeters: 1000,
    });
    return nearby
      .map((item) => ({
        ...item,
        distanceMeters: calcDistanceMeters(center.lat, center.lng, item.lat, item.lng),
      }))
      .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
  }

  // 位置が分からない言葉のときだけ、文字の検索を1回
  const { Place } = await loadPlacesLib(apiKey);
  const g = genres[0];
  const { places } = await Place.searchByText({
    textQuery: `${place} ${g === "すべて" ? "飲食店" : genres.join(" ")}`,
    fields: [...SEARCH_FIELDS],
    maxResultCount: PAGE_LIMIT,
    language: "ja",
    region: "jp",
  });
  lastNearbyIncomplete = false;
  return mapPlacesResults(places, g, null);
}

/**
 * 営業情報の材料のうち、お店の名前・住所・お店のID だけを返す。
 * Google の評価・口コミ・電話・営業時間・価格帯は取らない（月1,000回の枠を使わないため）。
 * 口コミや公式サイトの文は fetchStoreRichDetails（Google 以外）から渡す。
 */
export async function fetchPlaceSalesDetails(params: {
  name: string;
  address: string;
  placeId?: string;
  apiKey: string;
}): Promise<PlaceSalesDetails> {
  const placeId = params.placeId?.trim() || undefined;
  return {
    placeId,
    name: params.name,
    address: params.address,
    types: [],
    weekdayText: [],
    reviews: [],
    attributes: [],
    photoCount: 0,
  };
}

export interface ExternalStoreCandidate {
  id: string;
  name: string;
  address: string;
  sourceType: "map" | "web" | "sns";
  sourceLabel: string;
  url?: string;
}

/** 同じ言葉をもう一度探しても Google に聞き直さない（開いている間だけ） */
const textCandidateCache = new Map<string, ExternalStoreCandidate[]>();

export async function searchMultiSourceStoreCandidates(
  queryText: string,
  mapsApiKey?: string
): Promise<ExternalStoreCandidate[]> {
  if (isOffline()) {
    notifyOffline();
    return [];
  }
  const q = queryText.trim();
  if (!q) return [];

  const placesPromise: Promise<ExternalStoreCandidate[]> = (async () => {
    const key = String(mapsApiKey || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "").trim();
    if (!key) return [];
    const hit = textCandidateCache.get(q);
    if (hit) return hit;
    try {
      const { Place } = await loadPlacesLib(key);
      const { places } = await Place.searchByText({
        textQuery: q,
        fields: [...SEARCH_FIELDS],
        maxResultCount: 6,
        language: "ja",
        region: "jp",
      });
      const list = (Array.isArray(places) ? places : [])
        .filter((r) => isGenuineFoodEstablishment(String(r.displayName || ""), r.types ?? undefined))
        .map((r, idx) => ({
          id: `gmaps-${r.id || idx}`,
          name: String(r.displayName || "").trim(),
          address: String(r.formattedAddress || "").trim(),
          sourceType: "map" as const,
          sourceLabel: "Google Maps",
          url: r.id ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(r.id)}` : undefined,
        }))
        .filter((x) => Boolean(x.name));
      if (textCandidateCache.size >= 30) textCandidateCache.clear();
      textCandidateCache.set(q, list);
      return list;
    } catch {
      return [];
    }
  })();

  const webSnsPromise: Promise<ExternalStoreCandidate[]> = (async () => {
    try {
      const res = await fetch("/api/search-store-candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      if (!res.ok) return [];
      const json = (await res.json()) as {
        candidates?: {
          name?: string;
          address?: string;
          sourceType?: string;
          sourceLabel?: string;
          url?: string;
        }[];
      };
      const list = Array.isArray(json.candidates) ? json.candidates : [];
      return list
        .filter((x) => x && String(x.name || "").trim())
        .map((x, idx) => {
          const st = String(x.sourceType || "web").toLowerCase();
          const sourceType: "map" | "web" | "sns" =
            st === "sns" || st === "map" ? st : "web";
          return {
            id: `ext-${sourceType}-${idx}-${String(x.name).slice(0, 12)}`,
            name: String(x.name || "").trim(),
            address: String(x.address || "").trim(),
            sourceType,
            sourceLabel: String(
              x.sourceLabel ||
                (sourceType === "sns" ? "SNS" : sourceType === "map" ? "マップ" : "Webサイト")
            ).trim(),
            url: String(x.url || "").trim() || undefined,
          };
        });
    } catch {
      return [];
    }
  })();

  const [placesList, webSnsList] = await Promise.all([placesPromise, webSnsPromise]);
  const combined = [...placesList, ...webSnsList];
  const seen = new Set<string>();
  const deduped: ExternalStoreCandidate[] = [];
  for (const item of combined) {
    const key = `${item.name.toLowerCase()}::${item.sourceLabel.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(item);
    }
  }
  return deduped;
}

export interface CategorizedStorePhoto {
  category: "料理" | "メニュー" | "外観" | "内装" | "その他";
  url: string;
}

export interface ExternalReviewSource {
  source: string;
  rating: string;
  count: string;
  reviews: { author: string; text: string; rating: string; keyPoint?: string }[];
}

export interface StoreLinkItem {
  label: string;
  url: string;
  /** どうやって見つけたか（site：お店の公式サイトに載っていた、search：検索結果に出ていた、candidate：確かめてほしい候補） */
  via?: "site" | "search" | "candidate";
}

export interface StoreRichDetailsResult {
  photos: CategorizedStorePhoto[];
  reviewSources: ExternalReviewSource[];
  phone?: string;
  websiteUrl?: string;
  gourmetLinks?: StoreLinkItem[];
  snsLinks?: StoreLinkItem[];
  /** 公式サイトなどに書かれている問い合わせ用メールアドレス（無ければ undefined） */
  email?: string;
  /** お店の公式サイトに書かれた紹介の文（話のきっかけの材料。無ければ undefined） */
  siteText?: string;
  /** グルメサイトのお店のページ・検索に出た説明の文（検索つきの AI が使えないときの材料。無ければ undefined） */
  materialText?: string;
}

function classifyPhotoFromHint(
  hintText: string,
  _idx: number
): CategorizedStorePhoto["category"] {
  const s = hintText.toLowerCase();
  if (/menu|メニュー|お品書き|価格表|券売機|drink.?list/.test(s)) return "メニュー";
  if (/exterior|外観|入口|看板|facade|street.?view|storefront/.test(s)) return "外観";
  if (/interior|内装|店内|客席|カウンター席|個室|seating|dining.?room/.test(s)) return "内装";
  if (/food|dish|meal|cuisine|plate|bowl|ramen|sushi|cake|coffee|latte|料理|ラーメン|寿司|肉|ランチ|ディナー|スイーツ|ケーキ|パスタ/.test(s))
    return "料理";
  // 手がかりがないときは「料理」にする（「内装」へまちがえて分けない）
  return "料理";
}

/**
 * Instagram・TikTok を、ありとあらゆる探し方で探す（api/find-instagram：公式サイトの別のページ・グルメサイトのお店のページ・
 * 何通りもの検索・AI の検索）。はっきり選べないときは、確かめてほしい候補も返す。見つからなければ空
 */
async function findSnsBySearch(params: {
  name: string;
  address: string;
  phone?: string;
  websiteUrl?: string;
  gourmetUrls: string[];
}): Promise<{ instagramUrl: string; tiktokUrl: string; instagramCandidates: string[] }> {
  const empty = { instagramUrl: "", tiktokUrl: "", instagramCandidates: [] };
  const isIg = (u: unknown): u is string => typeof u === "string" && /^https:\/\/www\.instagram\.com\/[A-Za-z0-9._]+\/$/.test(u);
  try {
    const res = await fetch("/api/find-instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    if (!res.ok) return empty;
    const data = (await res.json()) as { instagramUrl?: string; tiktokUrl?: string; instagramCandidates?: unknown };
    return {
      instagramUrl: isIg(data.instagramUrl) ? data.instagramUrl : "",
      tiktokUrl: typeof data.tiktokUrl === "string" && /^https:\/\/www\.tiktok\.com\/@/.test(data.tiktokUrl) ? data.tiktokUrl : "",
      instagramCandidates: Array.isArray(data.instagramCandidates) ? data.instagramCandidates.filter(isIg).slice(0, 3) : [],
    };
  } catch {
    return empty;
  }
}

/** 公式サイトの中から拾ったリンク（api/store-site-links） */
type SiteLinks = { instagramUrl?: string; tiktokUrl?: string; email?: string; photos?: { url: string; alt?: string }[]; siteText?: string };

export async function fetchStoreRichDetails(params: {
  name: string;
  address: string;
  placeId?: string;
  apiKey?: string;
}): Promise<StoreRichDetailsResult> {
  const { name, address } = params;

  const webPromise: Promise<StoreRichDetailsResult> = (async () => {
    try {
      const res = await fetch("/api/store-rich-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, address }),
      });
      if (!res.ok) return { photos: [], reviewSources: [] };
      return (await res.json()) as StoreRichDetailsResult;
    } catch {
      return { photos: [], reviewSources: [] };
    }
  })();

  // 公式サイトの中にある Instagram・TikTok・メールを拾う（AI が見つけた公式サイトで）
  const siteLinksFor = async (url: string): Promise<SiteLinks> => {
    if (!/^https?:\/\//i.test(url) || /(tabelog|hotpepper|retty|gnavi|instagram|twitter|x\.com|facebook|tiktok|line\.me)/i.test(url)) {
      return {};
    }
    try {
      const res = await fetch("/api/store-site-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      return res.ok ? ((await res.json()) as SiteLinks) : {};
    } catch {
      return {};
    }
  };
  const webData = await webPromise;
  const siteLinks: SiteLinks = webData.websiteUrl ? await siteLinksFor(webData.websiteUrl) : {};

  const seenUrls = new Set<string>();
  const allPhotos: CategorizedStorePhoto[] = [];
  const addPhoto = (p: CategorizedStorePhoto) => {
    if (!p.url || seenUrls.has(p.url) || allPhotos.length >= 100) return;
    seenUrls.add(p.url);
    allPhotos.push(p);
  };
  // 確かな写真を先に：お店の公式サイトの写真 → AI が検索で見つけた写真（Google の写真は Google の部品で出す）
  (Array.isArray(siteLinks.photos) ? siteLinks.photos : []).forEach((p, idx) => {
    if (typeof p?.url !== "string") return;
    addPhoto({ url: p.url, category: classifyPhotoFromHint(`${p.alt ?? ""} ${p.url}`, idx) });
  });
  const webPhotos = Array.isArray(webData.photos) ? webData.photos : [];
  // AI の写真は「外観」「内装」「メニュー」を先に、次に「料理」
  for (const targetCat of ["外観", "内装", "メニュー"] as const) {
    webPhotos.filter((p) => p.category === targetCat).forEach(addPhoto);
  }
  webPhotos.forEach(addPhoto);

  // Google の口コミ・評価は Google の部品で出すので、ここには入れない
  const sources: ExternalReviewSource[] = (webData.reviewSources ?? []).filter((rs) => rs.source !== "Google");
  const webPhone = typeof webData.phone === "string" && webData.phone.trim() ? webData.phone.trim() : undefined;

  const rawSite = webData.websiteUrl || "";
  const isGourmetOrSns = /(tabelog|hotpepper|retty|gnavi|instagram|twitter|x\.com|facebook|tiktok|line\.me)/i.test(rawSite);
  const websiteUrl = rawSite && !isGourmetOrSns ? rawSite : webData.websiteUrl || "";
  const gourmetLinks = Array.isArray(webData.gourmetLinks) ? [...webData.gourmetLinks] : [];
  const snsLinks = Array.isArray(webData.snsLinks) ? [...webData.snsLinks] : [];
  if (rawSite && isGourmetOrSns) {
    if (/(instagram|twitter|x\.com|facebook|tiktok|line\.me)/i.test(rawSite) && !snsLinks.some((l) => l.url === rawSite)) {
      snsLinks.unshift({ label: /instagram/i.test(rawSite) ? "Instagram" : "公式SNS", url: rawSite });
    } else if (/(tabelog|hotpepper|retty|gnavi)/i.test(rawSite) && !gourmetLinks.some((l) => l.url === rawSite)) {
      gourmetLinks.unshift({ label: /tabelog/i.test(rawSite) ? "食べログ" : /hotpepper/i.test(rawSite) ? "ホットペッパー" : "グルメサイト", url: rawSite });
    }
  }
  // 公式サイトに載っているアカウントは確かなので、AI が見つけたものより前に置く
  if (siteLinks.tiktokUrl && !snsLinks.some((l) => l.url === siteLinks.tiktokUrl)) {
    snsLinks.unshift({ label: "TikTok", url: siteLinks.tiktokUrl });
  }
  if (siteLinks.instagramUrl) {
    const rest = snsLinks.filter((l) => !/instagram\.com/i.test(l.url));
    snsLinks.splice(0, snsLinks.length, { label: "Instagram", url: siteLinks.instagramUrl, via: "site" }, ...rest);
  }
  const hasIg = snsLinks.some((l) => /instagram\.com\/(?!p\/|reel|explore|stories)[A-Za-z0-9._]+/i.test(l.url));
  const hasTt = snsLinks.some((l) => /tiktok\.com\/@/i.test(l.url));
  if (!hasIg || !hasTt) {
    // 公式サイトにも最初の調べものにも無ければ、ありとあらゆる探し方で探す（電話番号・グルメサイトのページ・公式サイトの別のページも使う）
    const found = await findSnsBySearch({
      name,
      address,
      phone: webPhone,
      websiteUrl: websiteUrl || undefined,
      gourmetUrls: gourmetLinks.map((l) => l.url).filter((u) => typeof u === "string"),
    });
    if (!hasIg && found.instagramUrl) snsLinks.unshift({ label: "Instagram", url: found.instagramUrl, via: "search" });
    if (!hasTt && found.tiktokUrl) snsLinks.push({ label: "TikTok", url: found.tiktokUrl, via: "search" });
    // はっきり選べなかった候補は、確かめてもらえるように後ろに並べる
    for (const url of found.instagramCandidates) {
      if (!snsLinks.some((l) => l.url.replace(/\/+$/, "").toLowerCase() === url.replace(/\/+$/, "").toLowerCase())) {
        snsLinks.push({ label: "Instagram候補", url, via: "candidate" });
      }
    }
  }
  const webEmail = typeof webData.email === "string" ? webData.email.trim() : "";
  return {
    photos: allPhotos,
    reviewSources: sources,
    phone: webPhone,
    websiteUrl: websiteUrl || undefined,
    gourmetLinks,
    snsLinks,
    email: siteLinks.email || webEmail || undefined,
    siteText: typeof siteLinks.siteText === "string" && siteLinks.siteText.trim() ? siteLinks.siteText.trim() : undefined,
    materialText: typeof webData.materialText === "string" && webData.materialText.trim() ? webData.materialText.trim() : undefined,
  };
}

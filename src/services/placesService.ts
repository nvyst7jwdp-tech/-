import { loadGoogleMapsScript, type PlaceCandidatePin } from "../components/CustomerMap";
import type { PlaceSalesDetails } from "./geminiSalesService";
import { cellQuery, initialCells, rectAround, searchAdaptive, type Rect } from "../lib/placeGrid";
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

// v2：区画を細かく分ける検索に変えたので、前の結果を使い回さない（gurupo-gridsearch）
const DAILY_CACHE_STORAGE_KEY = "gurupo_map_daily_cache_v2";

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDailyMapCacheDate(): string {
  return getTodayDateString();
}

function readDailyCache(cacheKey: string): PlaceCandidatePin[] | null {
  try {
    const raw = localStorage.getItem(DAILY_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      date?: string;
      entries?: Record<string, PlaceCandidatePin[]>;
    };
    if (parsed.date !== getTodayDateString()) {
      localStorage.removeItem(DAILY_CACHE_STORAGE_KEY);
      return null;
    }
    return parsed.entries?.[cacheKey] ?? null;
  } catch {
    return null;
  }
}

function writeDailyCache(cacheKey: string, items: PlaceCandidatePin[]): void {
  try {
    const today = getTodayDateString();
    const raw = localStorage.getItem(DAILY_CACHE_STORAGE_KEY);
    let entries: Record<string, PlaceCandidatePin[]> = {};
    if (raw) {
      const parsed = JSON.parse(raw) as {
        date?: string;
        entries?: Record<string, PlaceCandidatePin[]>;
      };
      if (parsed.date === today && parsed.entries) {
        entries = parsed.entries;
      }
    }
    // 容量肥大化を防ぐため最新12エリアのみ保持
    const keys = Object.keys(entries);
    if (keys.length >= 12) {
      delete entries[keys[0]];
    }
    entries[cacheKey] = items;
    localStorage.setItem(
      DAILY_CACHE_STORAGE_KEY,
      JSON.stringify({ date: today, entries })
    );
  } catch {
    // ignore quota errors
  }
}

function getPlacesParamsForGenre(genre: RestaurantGenre): { type?: string; keyword?: string } {
  if (genre === "すべて") return { type: "restaurant" };
  if (genre === "カフェ") return { type: "cafe", keyword: "カフェ" };
  if (genre === "バー") return { type: "bar", keyword: "バー" };
  if (genre === "パン" || genre === "ベーカリー") return { type: "bakery", keyword: genre };
  return { type: "restaurant", keyword: genre };
}

type PlacesResultRaw = {
  place_id?: string;
  name?: string;
  formatted_address?: string;
  vicinity?: string;
  rating?: number;
  types?: string[];
  photos?: { getUrl?: (opts: { maxWidth: number }) => string }[];
  geometry?: {
    location?: {
      lat: () => number;
      lng: () => number;
    };
  };
};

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
  const hasFood = typeList.some((t) => FOOD_TYPES.has(t));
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
  results: unknown[] | null,
  selectedGenre: RestaurantGenre,
  refCenter?: { lat: number; lng: number } | null
): PlaceCandidatePin[] {
  if (!Array.isArray(results)) return [];
  const rawList: PlaceCandidatePin[] = [];
  for (const item of results) {
    const r = item as PlacesResultRaw;
    const lat = r.geometry?.location?.lat?.();
    const lng = r.geometry?.location?.lng?.();
    if (!r.place_id || !r.name || typeof lat !== "number" || typeof lng !== "number") {
      continue;
    }
    if (!isGenuineFoodEstablishment(r.name, r.types)) {
      continue;
    }
    const previewPhotos = Array.isArray(r.photos)
      ? r.photos
          .slice(0, 5)
          .map((p) => (typeof p?.getUrl === "function" ? p.getUrl({ maxWidth: 400 }) : ""))
          .filter(Boolean)
      : [];
    rawList.push({
      placeId: r.place_id,
      name: r.name,
      address: r.formatted_address || r.vicinity || "",
      lat,
      lng,
      rating: typeof r.rating === "number" ? r.rating : undefined,
      genre: inferGenreFromRaw(selectedGenre, r.name, r.types),
      previewPhotos,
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
    const cached = readDailyCache(cacheKey);
    if (cached) {
      lastNearbyIncomplete = false;
      return cached;
    }
  }

  const google = await loadGoogleMapsScript(apiKey.trim());
  if (!google.maps.places) {
    throw new Error("Placesライブラリを読み込めませんでした。");
  }
  const container = document.createElement("div");
  const service = new google.maps.places.PlacesService(container) as unknown as {
    nearbySearch: (
      req: { location: { lat: number; lng: number }; radius: number; type?: string; keyword?: string },
      cb: (
        results: unknown[] | null,
        status: string,
        pagination?: { hasNextPage: boolean; nextPage: () => void }
      ) => void
    ) => void;
  };

  // 調べる範囲：エリア検索は画面の範囲、そうでなければ中心から baseRadius の四角
  const searchRect: Rect = bounds ?? rectAround(lat, lng, baseRadius);
  const rootCells = initialCells(searchRect);
  // ジャンル別の補完検索（textSearch）で使う半径：調べる範囲の四すみまで届く大きさ
  const cellRadius = cellQuery(searchRect).radius;

  const map = new Map<string, PlaceCandidatePin>();

  const querySpecs: { genre: RestaurantGenre; type?: string; keyword?: string }[] = [];
  for (const g of genres) {
    if (g === "すべて") {
      // Googleマップ同様にカフェ・ベーカリー・バーも漏れなく取得
      querySpecs.push({ genre: "すべて", type: "restaurant" });
      querySpecs.push({ genre: "カフェ", type: "cafe" });
      querySpecs.push({ genre: "ベーカリー", type: "bakery" });
      querySpecs.push({ genre: "バー", type: "bar" });
    } else {
      const gp = getPlacesParamsForGenre(g);
      querySpecs.push({ genre: g, type: gp.type, keyword: gp.keyword });
      if (gp.type === "cafe" || gp.type === "bar" || gp.type === "bakery") {
        // Googleマップ検索に近づけるためrestaurant+キーワード側も補完取得
        querySpecs.push({ genre: g, type: "restaurant", keyword: g });
      }
    }
  }

  // 1回の周辺検索は20件まで。20件ちょうど返った区画は4つに分けて調べ直す（gurupo-gridsearch）
  const PAGE_LIMIT = 20;
  const TOTAL_BUDGET = 48;
  const budgetFor = (spec: { type?: string; keyword?: string }, index: number): number => {
    if (genres[0] === "すべて") {
      // 飲食店全体に一番多く回数を使い、カフェ・バー・パン屋は少なめ
      return spec.type === "restaurant" ? 30 : spec.type === "bakery" ? 4 : index === 1 ? 8 : 6;
    }
    return Math.max(6, Math.floor(TOTAL_BUDGET / querySpecs.length));
  };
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
  for (const [index, spec] of querySpecs.entries()) {
    const { items, saturatedLeft } = await searchAdaptive<PlaceCandidatePin>(
      rootCells,
      (q) =>
        new Promise((resolve) => {
          const req: { location: { lat: number; lng: number }; radius: number; type?: string; keyword?: string } = {
            location: q.center,
            radius: q.radius,
            type: spec.type,
          };
          if (spec.keyword) req.keyword = spec.keyword;
          service.nearbySearch(req, (results, status) => {
            if (status === "OK" && Array.isArray(results)) {
              resolve({ items: mapPlacesResults(results, spec.genre, { lat, lng }), full: results.length >= PAGE_LIMIT });
            } else {
              resolve({ items: [], full: false });
            }
          });
        }),
      { budget: budgetFor(spec, index) }
    );
    // 飲食店全体（または選んだジャンル）の検索で調べきれなかった区画があれば覚えておく
    if (saturatedLeft > 0 && (spec.type === "restaurant" || genres[0] !== "すべて")) incomplete = true;
    for (const item of items) {
      if (!insideArea(item)) continue;
      if (!map.has(item.placeId)) map.set(item.placeId, item);
    }
  }

  // 指定エリア内でGoogleマップ同様の精度を出すため、特定ジャンル検索時はtextSearchもエリア内限定で補完
  if (genres[0] !== "すべて") {
    const svcText = service as unknown as {
      textSearch?: (
        req: { query: string; location: { lat: number; lng: number }; radius: number },
        cb: (results: unknown[] | null, status: string) => void
      ) => void;
    };
    if (typeof svcText.textSearch === "function") {
      await Promise.all(
        genres.map(
          (g) =>
            new Promise<void>((resolve) => {
              svcText.textSearch!(
                { query: g, location: cellQuery(searchRect).center, radius: bounds ? Math.max(800, cellRadius) : baseRadius },
                (results, status) => {
                  if (status === "OK" && results) {
                    for (const item of mapPlacesResults(results, g, { lat, lng })) {
                      if (bounds) {
                        if (item.lat > bounds.north || item.lat < bounds.south || item.lng > bounds.east || item.lng < bounds.west) {
                          continue;
                        }
                      } else if (options?.strictArea && typeof item.distanceMeters === "number" && item.distanceMeters > baseRadius) {
                        continue;
                      }
                      if (!map.has(item.placeId)) map.set(item.placeId, item);
                    }
                  }
                  resolve();
                }
              );
            })
        )
      );
    }
  }

  const finalResults = Array.from(map.values()).sort(
    (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
  );
  writeDailyCache(cacheKey, finalResults);
  lastNearbyIncomplete = incomplete;
  return finalResults;
}

export async function searchRestaurantsByPlaceText(
  placeText: string,
  apiKey: string,
  genreOrGenres: RestaurantGenre | RestaurantGenre[] = "すべて"
): Promise<PlaceCandidatePin[]> {
  if (!placeText.trim()) return [];
  if (!apiKey.trim()) throw new Error("Google Maps APIキーが未設定です。");
  const google = await loadGoogleMapsScript(apiKey.trim());
  if (!google.maps.places) {
    throw new Error("Placesライブラリを読み込めませんでした。");
  }
  const container = document.createElement("div");
  const service = new google.maps.places.PlacesService(container);

  const genreListRaw = Array.isArray(genreOrGenres) ? genreOrGenres : [genreOrGenres];
  const genres: RestaurantGenre[] =
    genreListRaw.length === 0 || genreListRaw.includes("すべて")
      ? ["すべて"]
      : Array.from(new Set(genreListRaw));

  const map = new Map<string, PlaceCandidatePin>();
  await Promise.all(
    genres.map(
      (g) =>
        new Promise<void>((resolve) => {
          const genreSuffix = g === "すべて" ? "飲食店" : g;
          service.textSearch(
            {
              query: `${placeText.trim()} ${genreSuffix}`,
            },
            (results, status) => {
              if (status === "OK" && results) {
                for (const item of mapPlacesResults(results, g, null)) {
                  if (!map.has(item.placeId)) map.set(item.placeId, item);
                }
              }
              resolve();
            }
          );
        })
    )
  );

  // 「駅名 飲食店」の文字検索は20件までしか返らないため、場所そのものの位置を調べ、
  // その周り1kmを区画に分けて調べた結果も足す（gurupo-gridsearch）
  const center = await new Promise<{ lat: number; lng: number } | null>((resolve) => {
    service.textSearch({ query: placeText.trim() }, (results, status) => {
      const first = status === "OK" && Array.isArray(results) ? (results[0] as PlacesResultRaw | undefined) : undefined;
      const plat = first?.geometry?.location?.lat?.();
      const plng = first?.geometry?.location?.lng?.();
      resolve(typeof plat === "number" && typeof plng === "number" ? { lat: plat, lng: plng } : null);
    });
  });
  if (!center) return Array.from(map.values());
  const nearby = await searchRestaurantsNearby(center.lat, center.lng, apiKey, genres, {
    strictArea: true,
    radiusMeters: 1000,
  });
  for (const item of nearby) {
    if (!map.has(item.placeId)) map.set(item.placeId, item);
  }
  return Array.from(map.values())
    .map((item) => ({
      ...item,
      distanceMeters: calcDistanceMeters(center.lat, center.lng, item.lat, item.lng),
    }))
    .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0));
}

type PlaceDetailsRaw = {
  place_id?: string;
  name?: string;
  formatted_address?: string;
  formatted_phone_number?: string;
  website?: string;
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  types?: string[];
  opening_hours?: { weekday_text?: string[] };
  reviews?: { author_name?: string; rating?: number; text?: string }[];
  photos?: unknown[];
  editorial_summary?: { overview?: string };
  dine_in?: boolean;
  takeout?: boolean;
  delivery?: boolean;
  reservable?: boolean;
  serves_beer?: boolean;
  serves_wine?: boolean;
  serves_lunch?: boolean;
  serves_dinner?: boolean;
};

function extractAttributes(raw: PlaceDetailsRaw): string[] {
  const attrs: string[] = [];
  if (raw.reservable) attrs.push("予約可");
  if (raw.dine_in) attrs.push("イートイン可");
  if (raw.takeout) attrs.push("テイクアウト可");
  if (raw.delivery) attrs.push("デリバリー対応");
  if (raw.serves_lunch) attrs.push("ランチ営業");
  if (raw.serves_dinner) attrs.push("ディナー営業");
  if (raw.serves_beer || raw.serves_wine) attrs.push("アルコール提供");
  return attrs;
}

export async function fetchPlaceSalesDetails(params: {
  name: string;
  address: string;
  placeId?: string;
  apiKey: string;
}): Promise<PlaceSalesDetails> {
  const { name, address, apiKey } = params;
  if (!apiKey.trim()) {
    throw new Error("Google Maps APIキーが未設定のため詳細情報を取得できません。");
  }
  const google = await loadGoogleMapsScript(apiKey.trim());
  if (!google.maps.places) {
    throw new Error("Placesライブラリを読み込めませんでした。");
  }
  const container = document.createElement("div");
  const service = new google.maps.places.PlacesService(container);

  let targetPlaceId = params.placeId?.trim() || "";
  if (!targetPlaceId) {
    targetPlaceId = await new Promise<string>((resolve) => {
      service.textSearch(
        { query: `${name} ${address}`.trim() },
        (results, status) => {
          if (status === "OK" && Array.isArray(results) && results[0]) {
            const first = results[0] as { place_id?: string };
            resolve(first.place_id ?? "");
          } else {
            resolve("");
          }
        }
      );
    });
  }

  if (!targetPlaceId) {
    return {
      name,
      address,
      types: [],
      weekdayText: [],
      reviews: [],
      attributes: [],
      photoCount: 0,
    };
  }

  return new Promise<PlaceSalesDetails>((resolve) => {
    service.getDetails(
      {
        placeId: targetPlaceId,
        fields: [
          "place_id",
          "name",
          "formatted_address",
          "formatted_phone_number",
          "website",
          "rating",
          "user_ratings_total",
          "price_level",
          "types",
          "opening_hours",
          "reviews",
          "photos",
        ],
      },
      (result, status) => {
        if (status !== "OK" || !result) {
          resolve({
            placeId: targetPlaceId,
            name,
            address,
            types: [],
            weekdayText: [],
            reviews: [],
            attributes: [],
            photoCount: 0,
          });
          return;
        }
        const raw = result as PlaceDetailsRaw;
        resolve({
          placeId: raw.place_id || targetPlaceId,
          name: raw.name || name,
          address: raw.formatted_address || address,
          website: raw.website,
          phone: raw.formatted_phone_number,
          rating: raw.rating,
          userRatingsTotal: raw.user_ratings_total,
          priceLevel: raw.price_level,
          types: Array.isArray(raw.types) ? raw.types.slice(0, 6) : [],
          weekdayText: Array.isArray(raw.opening_hours?.weekday_text)
            ? raw.opening_hours.weekday_text
            : [],
          reviews: Array.isArray(raw.reviews)
            ? raw.reviews
                .filter((r) => Boolean(r.text))
                .slice(0, 5)
                .map((r) => ({
                  authorName: r.author_name || "匿名",
                  rating: r.rating ?? 0,
                  text: r.text || "",
                }))
            : [],
          attributes: extractAttributes(raw),
          photoCount: Array.isArray(raw.photos) ? raw.photos.length : 0,
          editorialSummary: raw.editorial_summary?.overview,
        });
      }
    );
  });
}

export interface ExternalStoreCandidate {
  id: string;
  name: string;
  address: string;
  sourceType: "map" | "web" | "sns";
  sourceLabel: string;
  url?: string;
}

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
    try {
      const google = await loadGoogleMapsScript(key);
      if (!google.maps.places) return [];
      const container = document.createElement("div");
      const service = new google.maps.places.PlacesService(container);
      return await new Promise<ExternalStoreCandidate[]>((resolve) => {
        service.textSearch({ query: q }, (results, status) => {
          if (status === "OK" && Array.isArray(results)) {
            resolve(
              results
                .slice(0, 6)
                .filter((item) => {
                  const r = item as PlacesResultRaw;
                  return isGenuineFoodEstablishment(String(r.name || ""), r.types);
                })
                .map((item, idx) => {
                  const r = item as PlacesResultRaw;
                  return {
                    id: `gmaps-${r.place_id || idx}`,
                    name: String(r.name || "").trim(),
                    address: String(r.formatted_address || r.vicinity || "").trim(),
                    sourceType: "map" as const,
                    sourceLabel: "Google Maps",
                    url: r.place_id
                      ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(r.place_id)}`
                      : undefined,
                  };
                })
                .filter((x) => Boolean(x.name))
            );
          } else {
            resolve([]);
          }
        });
      });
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
  // Google Places写真の多くは料理写真であり、明確な手がかりがない場合に「内装」へ誤分類しない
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
  const { name, address, placeId } = params;
  const key = String(params.apiKey || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "").trim();

  const placesPromise: Promise<{
    photos: CategorizedStorePhoto[];
    googleSource: ExternalReviewSource | null;
    phone?: string;
    website?: string;
  }> = (async () => {
    if (!key || !placeId || placeId.startsWith("ext-")) {
      return { photos: [], googleSource: null };
    }
    try {
      const google = await loadGoogleMapsScript(key);
      if (!google.maps.places) return { photos: [], googleSource: null };
      const container = document.createElement("div");
      const service = new google.maps.places.PlacesService(container);
      return await new Promise((resolve) => {
        service.getDetails(
          {
            placeId,
            fields: ["photos", "reviews", "rating", "user_ratings_total", "formatted_phone_number", "website"],
          },
          (res, status) => {
            if (status !== "OK" || !res) {
              resolve({ photos: [], googleSource: null });
              return;
            }
            const raw = res as {
              formatted_phone_number?: string;
              website?: string;
              rating?: number;
              user_ratings_total?: number;
              photos?: {
                getUrl?: (opts: { maxWidth: number }) => string;
                html_attributions?: string[];
              }[];
              reviews?: { author_name?: string; rating?: number; text?: string }[];
            };
            const photos: CategorizedStorePhoto[] = Array.isArray(raw.photos)
              ? raw.photos
                  .map((p, idx) => {
                    const url = typeof p.getUrl === "function" ? p.getUrl({ maxWidth: 1000 }) : "";
                    const hint = Array.isArray(p.html_attributions)
                      ? p.html_attributions.join(" ")
                      : "";
                    const cat = classifyPhotoFromHint(`${hint} ${url}`, idx);
                    return { category: cat, url };
                  })
                  .filter((p) => Boolean(p.url))
              : [];

            const revs = Array.isArray(raw.reviews)
              ? raw.reviews
                  .filter((r) => Boolean(r.text))
                  .map((r) => {
                    const txt = String(r.text || "");
                    const first = txt.split(/[。！？\n]/)[0]?.trim() || txt;
                    return {
                      author: r.author_name || "Googleユーザー",
                      text: txt,
                      rating: typeof r.rating === "number" ? String(r.rating) : "",
                      keyPoint: first.length > 24 ? `${first.slice(0, 24)}…` : first,
                    };
                  })
              : [];

            const googleSource: ExternalReviewSource | null =
              revs.length > 0 || typeof raw.user_ratings_total === "number"
                ? {
                    source: "Google",
                    rating: typeof raw.rating === "number" ? String(raw.rating) : "",
                    count:
                      typeof raw.user_ratings_total === "number"
                        ? `${raw.user_ratings_total}件`
                        : `${revs.length}件`,
                    reviews: revs,
                  }
                : null;

            resolve({ photos, googleSource, phone: raw.formatted_phone_number, website: raw.website });
          }
        );
      });
    } catch {
      return { photos: [], googleSource: null };
    }
  })();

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

  // 公式サイトの中にある Instagram・TikTok・メールを拾う（Google の公式サイトが分かればすぐ、無ければ AI が見つけたサイトで）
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
  const placesSitePromise = placesPromise.then((p) => (p.website ? siteLinksFor(p.website) : null));

  const [placesData, webData, placesSite] = await Promise.all([placesPromise, webPromise, placesSitePromise]);
  const siteLinks: SiteLinks =
    placesSite ?? (webData.websiteUrl ? await siteLinksFor(webData.websiteUrl) : {});

  const seenUrls = new Set<string>();
  const allPhotos: CategorizedStorePhoto[] = [];
  const addPhoto = (p: CategorizedStorePhoto) => {
    if (!p.url || seenUrls.has(p.url) || allPhotos.length >= 100) return;
    seenUrls.add(p.url);
    allPhotos.push(p);
  };
  // 確かな写真を先に：Google の写真 → お店の公式サイトの写真 → AI が検索で見つけた写真
  placesData.photos.forEach(addPhoto);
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

  const sources: ExternalReviewSource[] = [];
  if (placesData.googleSource) sources.push(placesData.googleSource);
  for (const rs of webData.reviewSources ?? []) {
    if (rs.source === "Google" && placesData.googleSource) {
      const existingTexts = new Set(placesData.googleSource.reviews.map((r) => r.text));
      for (const rv of rs.reviews ?? []) {
        if (!existingTexts.has(rv.text)) placesData.googleSource.reviews.push(rv);
      }
    } else {
      sources.push(rs);
    }
  }

  const rawSite = webData.websiteUrl || placesData.website || "";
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
      phone: placesData.phone,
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
    phone: placesData.phone,
    websiteUrl: websiteUrl || undefined,
    gourmetLinks,
    snsLinks,
    email: siteLinks.email || webEmail || undefined,
    siteText: typeof siteLinks.siteText === "string" && siteLinks.siteText.trim() ? siteLinks.siteText.trim() : undefined,
  };
}

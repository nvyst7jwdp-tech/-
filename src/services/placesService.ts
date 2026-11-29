import { loadGoogleMapsScript, type PlaceCandidatePin } from "../components/CustomerMap";
import type { PlaceSalesDetails } from "./geminiSalesService";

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

function getPlacesParamsForGenre(genre: RestaurantGenre): { type?: string; keyword?: string } {
  if (genre === "すべて") return { type: "restaurant" };
  if (genre === "カフェ") return { type: "cafe" };
  if (genre === "バー") return { type: "bar" };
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
  geometry?: {
    location?: {
      lat: () => number;
      lng: () => number;
    };
  };
};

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
    rawList.push({
      placeId: r.place_id,
      name: r.name,
      address: r.formatted_address || r.vicinity || "",
      lat,
      lng,
      rating: typeof r.rating === "number" ? r.rating : undefined,
      genre: inferGenreFromRaw(selectedGenre, r.name, r.types),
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

export async function searchRestaurantsNearby(
  lat: number,
  lng: number,
  apiKey: string,
  genre: RestaurantGenre = "すべて",
  options?: { targetCount?: number; radiusMeters?: number }
): Promise<PlaceCandidatePin[]> {
  if (!apiKey.trim()) throw new Error("Google Maps APIキーが未設定です。");
  const google = await loadGoogleMapsScript(apiKey.trim());
  if (!google.maps.places) {
    throw new Error("Placesライブラリを読み込めませんでした。");
  }
  const container = document.createElement("div");
  const service = new google.maps.places.PlacesService(container);
  const targetCount = options?.targetCount ?? 60;
  const baseRadius = options?.radiusMeters ?? 1200;

  const offsets =
    targetCount > 60
      ? [
          { dLat: 0, dLng: 0 },
          { dLat: 0.0055, dLng: 0 },
          { dLat: -0.0055, dLng: 0 },
          { dLat: 0, dLng: 0.0065 },
          { dLat: 0, dLng: -0.0065 },
          { dLat: 0.0045, dLng: 0.0045 },
          { dLat: -0.0045, dLng: -0.0045 },
        ]
      : [
          { dLat: 0, dLng: 0 },
          { dLat: 0.004, dLng: 0 },
          { dLat: -0.004, dLng: 0 },
          { dLat: 0, dLng: 0.005 },
          { dLat: 0, dLng: -0.005 },
        ];

  const map = new Map<string, PlaceCandidatePin>();
  const radiusSteps = [baseRadius, Math.max(baseRadius * 2, 2600), 5000, 10000];

  for (let stepIdx = 0; stepIdx < radiusSteps.length; stepIdx++) {
    const rMeters = radiusSteps[stepIdx];
    const scale = stepIdx === 0 ? 1 : stepIdx === 1 ? 1.8 : stepIdx === 2 ? 3.2 : 5.5;
    const batches = await Promise.all(
      offsets.map((o) =>
        new Promise<PlaceCandidatePin[]>((resolve) => {
          const gp = getPlacesParamsForGenre(genre);
          const req: {
            location: { lat: number; lng: number };
            radius: number;
            type?: string;
            keyword?: string;
          } = {
            location: { lat: lat + o.dLat * scale, lng: lng + o.dLng * scale },
            radius: rMeters,
            type: gp.type,
          };
          if (gp.keyword) req.keyword = gp.keyword;
          service.nearbySearch(req, (results, status) => {
            if (status === "OK" && results) {
              resolve(mapPlacesResults(results, genre, { lat, lng }));
            } else {
              resolve([]);
            }
          });
        })
      )
    );
    for (const list of batches) {
      for (const item of list) {
        if (!map.has(item.placeId)) {
          map.set(item.placeId, item);
        }
      }
    }
    if (map.size >= Math.max(50, targetCount)) break;
  }

  return Array.from(map.values())
    .sort((a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0))
    .slice(0, Math.max(targetCount, 100));
}

export async function searchRestaurantsByPlaceText(
  placeText: string,
  apiKey: string,
  genre: RestaurantGenre = "すべて"
): Promise<PlaceCandidatePin[]> {
  if (!placeText.trim()) return [];
  if (!apiKey.trim()) throw new Error("Google Maps APIキーが未設定です。");
  const google = await loadGoogleMapsScript(apiKey.trim());
  if (!google.maps.places) {
    throw new Error("Placesライブラリを読み込めませんでした。");
  }
  const container = document.createElement("div");
  const service = new google.maps.places.PlacesService(container);
  const genreSuffix = genre === "すべて" ? "飲食店" : genre;

  return new Promise((resolve, reject) => {
    service.textSearch(
      {
        query: `${placeText.trim()} ${genreSuffix}`,
      },
      (results, status) => {
        if (status === "OK") {
          resolve(mapPlacesResults(results, genre, null));
        } else if (status === "ZERO_RESULTS") {
          resolve([]);
        } else {
          reject(new Error(`場所検索に失敗しました（${status}）`));
        }
      }
    );
  });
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
              results.slice(0, 6).map((item, idx) => {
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
              }).filter((x) => Boolean(x.name))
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
            sourceLabel: String(x.sourceLabel || (sourceType === "sns" ? "SNS" : sourceType === "map" ? "マップ" : "Webサイト")).trim(),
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
  reviews: { author: string; text: string; rating: string }[];
}

export interface StoreRichDetailsResult {
  photos: CategorizedStorePhoto[];
  reviewSources: ExternalReviewSource[];
}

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
            fields: ["photos", "reviews", "rating", "user_ratings_total"],
          },
          (res, status) => {
            if (status !== "OK" || !res) {
              resolve({ photos: [], googleSource: null });
              return;
            }
            const raw = res as {
              rating?: number;
              user_ratings_total?: number;
              photos?: { getUrl?: (opts: { maxWidth: number }) => string }[];
              reviews?: { author_name?: string; rating?: number; text?: string }[];
            };
            const photos: CategorizedStorePhoto[] = Array.isArray(raw.photos)
              ? raw.photos
                  .map((p, idx) => {
                    const url = typeof p.getUrl === "function" ? p.getUrl({ maxWidth: 800 }) : "";
                    const cat: CategorizedStorePhoto["category"] =
                      idx % 4 === 0
                        ? "料理"
                        : idx % 4 === 1
                        ? "外観"
                        : idx % 4 === 2
                        ? "内装"
                        : "メニュー";
                    return { category: cat, url };
                  })
                  .filter((p) => Boolean(p.url))
              : [];

            const revs = Array.isArray(raw.reviews)
              ? raw.reviews
                  .filter((r) => Boolean(r.text))
                  .map((r) => ({
                    author: r.author_name || "Googleユーザー",
                    text: String(r.text || ""),
                    rating: typeof r.rating === "number" ? String(r.rating) : "",
                  }))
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

            resolve({ photos, googleSource });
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

  const [placesData, webData] = await Promise.all([placesPromise, webPromise]);

  const seenUrls = new Set<string>();
  const allPhotos: CategorizedStorePhoto[] = [];
  for (const p of [...placesData.photos, ...(webData.photos ?? [])]) {
    if (p.url && !seenUrls.has(p.url)) {
      seenUrls.add(p.url);
      allPhotos.push(p);
    }
  }

  const sources: ExternalReviewSource[] = [];
  if (placesData.googleSource) sources.push(placesData.googleSource);
  for (const rs of webData.reviewSources ?? []) {
    if (rs.source === "Google" && placesData.googleSource) {
      // Merge extra Google reviews if any
      const existingTexts = new Set(placesData.googleSource.reviews.map((r) => r.text));
      for (const rv of rs.reviews ?? []) {
        if (!existingTexts.has(rv.text)) placesData.googleSource.reviews.push(rv);
      }
    } else {
      sources.push(rs);
    }
  }

  return { photos: allPhotos, reviewSources: sources };
}

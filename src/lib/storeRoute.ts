import type { StoreRecord } from "../services/storesService";

/** Google マップの経路（座標があれば経路案内、なければ店名＋住所の検索）リンクを作る。 */
export function buildStoreRouteHref(
  storeName: string,
  address: string,
  storeRecord?: Pick<StoreRecord, "lat" | "lng" | "placeId"> | null
): string {
  if (storeRecord?.lat && storeRecord?.lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${storeRecord.lat},${storeRecord.lng}${
      storeRecord.placeId ? `&destination_place_id=${encodeURIComponent(storeRecord.placeId)}` : ""
    }`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${storeName} ${address}`.trim()
  )}`;
}

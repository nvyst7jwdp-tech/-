/**
 * 現在地の取り方をまとめる（店舗タブで使う）。
 * - 最後に取れた場所を端末に覚えておき、次に開いたときはそれですぐお店を出す（位置が取れるまで待たない）。
 * - まず速い方法（Wi-Fi・基地局、5分以内の位置なら使い回す）で取り、だめなら GPS で取り直す。
 * - 許可が「しない」になっている端末では、何度も聞かない。
 */

export interface LatLng {
  lat: number;
  lng: number;
}

const LAST_KEY = "gurupo_last_location_v1";
/** 覚えた場所を使う期限（30日） */
const LAST_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function loadLastLocation(): LatLng | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { lat?: unknown; lng?: unknown; at?: unknown };
    if (typeof v.lat !== "number" || typeof v.lng !== "number" || typeof v.at !== "number") return null;
    if (Date.now() - v.at > LAST_MAX_AGE_MS) return null;
    return { lat: v.lat, lng: v.lng };
  } catch {
    return null;
  }
}

export function saveLastLocation(loc: LatLng): void {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify({ lat: loc.lat, lng: loc.lng, at: Date.now() }));
  } catch {
    // 保存できない端末では何もしない
  }
}

/** 2点の距離（m） */
export function metersBetween(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export type GeoFailure = "unsupported" | "denied" | "unavailable";

/** 位置情報の許可が「しない」になっているか（分からなければ false） */
export async function isGeolocationDenied(): Promise<boolean> {
  try {
    const st = await navigator.permissions?.query({ name: "geolocation" as PermissionName });
    return st?.state === "denied";
  } catch {
    return false;
  }
}

function getOnce(options: PositionOptions): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      options
    );
  });
}

/** 現在地を取る。取れたら端末に覚える。失敗したら理由を返す */
export async function getCurrentLocation(): Promise<{ ok: true; loc: LatLng } | { ok: false; reason: GeoFailure }> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return { ok: false, reason: "unsupported" };
  try {
    const loc = await getOnce({ enableHighAccuracy: false, maximumAge: 5 * 60 * 1000, timeout: 10000 });
    saveLastLocation(loc);
    return { ok: true, loc };
  } catch (err) {
    if ((err as GeolocationPositionError)?.code === 1) return { ok: false, reason: "denied" };
  }
  // 速い方法で取れなければ、GPS で取り直す（屋内などで時間がかかることがある）
  try {
    const loc = await getOnce({ enableHighAccuracy: true, maximumAge: 0, timeout: 15000 });
    saveLastLocation(loc);
    return { ok: true, loc };
  } catch (err) {
    return { ok: false, reason: (err as GeolocationPositionError)?.code === 1 ? "denied" : "unavailable" };
  }
}

export const GEO_DENIED_MESSAGE =
  "位置情報がオフになっています。iPhone・iPad は「設定」→「プライバシーとセキュリティ」→「位置情報サービス」→「Safari の Web サイト」を「使用中のみ」にしてください。それまでは場所名（例：春日駅）で検索できます。";

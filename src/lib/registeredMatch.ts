/**
 * 店舗検索の候補が、もう顧客として登録されている（ステータスが付いている）お店かを見分ける。
 * Google の場所の番号（placeId）が同じならそのお店。番号が無い・違うときは、店名が同じで場所が近い（200m 以内）か住所が同じならそのお店。
 */

export interface MatchCandidate {
  placeId: string;
  name: string;
  address?: string;
  lat?: number | null;
  lng?: number | null;
}

export interface MatchStore {
  id: string;
  placeId?: string;
  name: string;
  address?: string;
  lat?: number | null;
  lng?: number | null;
}

const NEAR_METERS = 200;

function nameKey(name?: string): string {
  return (name || "").toLowerCase().normalize("NFKC").replace(/[\s・･\-ー]/g, "");
}

function addressKey(address?: string): string {
  return (address || "")
    .normalize("NFKC")
    .replace(/^日本[、,\s]*/, "")
    .replace(/^〒?\d{3}-?\d{4}[\s、,]*/, "")
    .replace(/[\s、,]/g, "")
    .replace(/[‐－−―ー]/g, "-");
}

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function hasPoint(p: { lat?: number | null; lng?: number | null }): p is { lat: number; lng: number } {
  return typeof p.lat === "number" && typeof p.lng === "number";
}

/** 候補ごとに、登録済みのお店を探す（placeId → お店） */
export function matchRegisteredStores<S extends MatchStore>(candidates: MatchCandidate[], stores: S[]): Map<string, S> {
  const byPlace = new Map<string, S>();
  const byName = new Map<string, S[]>();
  for (const s of stores) {
    if (s.placeId) byPlace.set(s.placeId, s);
    const k = nameKey(s.name);
    if (k) byName.set(k, [...(byName.get(k) ?? []), s]);
  }
  const out = new Map<string, S>();
  for (const c of candidates) {
    const direct = byPlace.get(c.placeId);
    if (direct) {
      out.set(c.placeId, direct);
      continue;
    }
    const same = byName.get(nameKey(c.name)) ?? [];
    const hit = same.find((s) => {
      if (hasPoint(c) && hasPoint(s)) return distanceMeters(c, s) <= NEAR_METERS;
      const ca = addressKey(c.address);
      const sa = addressKey(s.address);
      return Boolean(ca && sa && (ca.includes(sa) || sa.includes(ca)));
    });
    if (hit) out.set(c.placeId, hit);
  }
  return out;
}

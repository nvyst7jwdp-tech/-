/**
 * 地図で同じ場所に重なったピンを、少しずつずらして全部見えるようにする（利用者の依頼：地図にお店が出ないことをなくす）。
 * 同じ建物に入っているお店は位置がほぼ同じで、上のピンの下にほかのピンが隠れていた。
 * 約11m以内（緯度経度を小数4けたで丸めて同じ）を同じ場所とみなし、2つ以上あれば中心のまわりに円く並べる。
 * 1つだけのピンは動かさない。並べる順は渡した順（毎回同じ位置に出る）。
 */
export interface SpreadPoint {
  key: string;
  lat: number;
  lng: number;
}

/** 同じ場所とみなす目印（約11m） */
export function spotOf(lat: number, lng: number): string {
  return `${Math.round(lat * 10000)}:${Math.round(lng * 10000)}`;
}

/** 円の半径（m）。重なりが多いほど少し広げる */
export function spreadRadiusMeters(count: number): number {
  return Math.min(40, 12 + Math.max(0, count - 2) * 3);
}

export function spreadOverlapping(points: SpreadPoint[]): Map<string, { lat: number; lng: number }> {
  const groups = new Map<string, SpreadPoint[]>();
  for (const p of points) {
    const k = spotOf(p.lat, p.lng);
    groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  const out = new Map<string, { lat: number; lng: number }>();
  groups.forEach((list) => {
    if (list.length === 1) {
      out.set(list[0].key, { lat: list[0].lat, lng: list[0].lng });
      return;
    }
    const cLat = list.reduce((a, p) => a + p.lat, 0) / list.length;
    const cLng = list.reduce((a, p) => a + p.lng, 0) / list.length;
    const r = spreadRadiusMeters(list.length);
    const dLat = r / 111_320;
    const dLng = r / (111_320 * Math.max(0.2, Math.cos((cLat * Math.PI) / 180)));
    list.forEach((p, i) => {
      const a = (2 * Math.PI * i) / list.length - Math.PI / 2;
      out.set(p.key, { lat: cLat + dLat * Math.sin(a), lng: cLng + dLng * Math.cos(a) });
    });
  });
  return out;
}

/**
 * 今日回るお店の順番を決める（電波がなくても動くよう、ここでは地図の会社に問い合わせない）。
 * - 出発点（今いる所。分からなければ最初に選んだお店）から、まっすぐの距離で近い順につなぎ（最近傍）、
 *   そのあと線が交差する所をほどいて（2-opt）、全体の移動を短くする。最後に出発点へは戻らない。
 * - 移動時間は、歩いて15分まで（約1.1km）は徒歩（時速4.5km）、それより遠い分は時速20kmで足した目安。
 *   まっすぐの距離から出すので、道のり・電車の乗りかえは入らない目安。
 */
export interface RoutePoint {
  id: string;
  lat: number;
  lng: number;
}

/** 移動の手段。おまかせは「近いと徒歩、遠いと車・電車をならした目安」 */
export type RouteMode = "auto" | "walk" | "car" | "train";
/** 区間の実際の手段（電車を選んでも、歩いて15分までの所は歩く） */
export type MoveKind = "walk" | "car" | "train" | "move";

export interface RouteLeg<T extends RoutePoint> {
  stop: T;
  /** 前の場所（最初は出発点）からのまっすぐの距離（m） */
  meters: number;
  /** 前の場所からの移動時間の目安（分）。出発点がないときの最初のお店は 0 */
  minutes: number;
  walk: boolean;
  kind: MoveKind;
}

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** 距離からおおよその移動時間（分）と、歩きかどうか */
export function estimateMove(meters: number): { minutes: number; walk: boolean } {
  if (meters <= 0) return { minutes: 0, walk: true };
  const walkMin = Math.max(1, Math.round((meters / 1000 / 4.5) * 60));
  if (walkMin <= 15) return { minutes: walkMin, walk: true };
  // 歩いて15分の所（約1.1km）より先は、時速20kmで足す（遠いほど長くなるように。近いのに短く見えないため）
  const walkLimitKm = (4.5 * 15) / 60;
  return { minutes: Math.round(15 + ((meters / 1000 - walkLimitKm) / 20) * 60), walk: false };
}

const WALK_LIMIT_M = ((4.5 * 15) / 60) * 1000;

/**
 * 手段ごとの移動時間の目安（分）。まっすぐの距離から出すので、道の曲がりを少し足している。
 * - 徒歩：時速4.5km
 * - 車：道のりをまっすぐの1.3倍とみて時速20km、とめる・信号で3分足す
 * - 電車：歩いて15分までは歩く。その先は駅まで歩く・待つ・駅から歩くで15分、乗っている間は道のり1.2倍で時速30km
 */
export function estimateMoveByMode(meters: number, mode: RouteMode): { minutes: number; walk: boolean; kind: MoveKind } {
  if (mode === "auto") {
    const m = estimateMove(meters);
    return { ...m, kind: m.walk ? "walk" : "move" };
  }
  if (meters <= 0) return { minutes: 0, walk: mode === "walk", kind: mode };
  const walkMin = Math.max(1, Math.round((meters / 1000 / 4.5) * 60));
  if (mode === "walk") return { minutes: walkMin, walk: true, kind: "walk" };
  if (mode === "car") return { minutes: Math.round(((meters * 1.3) / 1000 / 20) * 60) + 3, walk: false, kind: "car" };
  if (meters <= WALK_LIMIT_M) return { minutes: walkMin, walk: true, kind: "walk" };
  return { minutes: 15 + Math.round(((meters * 1.2) / 1000 / 30) * 60), walk: false, kind: "train" };
}

function pathLength(start: { lat: number; lng: number } | null, order: RoutePoint[]): number {
  let total = 0;
  let prev = start;
  for (const p of order) {
    if (prev) total += distanceMeters(prev, p);
    prev = p;
  }
  return total;
}

/** 回る順番を決める。同じ入力なら毎回同じ並びになる */
export function orderRoute<T extends RoutePoint>(start: { lat: number; lng: number } | null, stops: T[]): T[] {
  if (stops.length <= 1) return [...stops];
  const rest = [...stops];
  const order: T[] = [];
  let cur: { lat: number; lng: number };
  if (start) {
    cur = start;
  } else {
    const first = rest.shift() as T;
    order.push(first);
    cur = first;
  }
  while (rest.length) {
    let best = 0;
    let bestD = Infinity;
    rest.forEach((p, i) => {
      const d = distanceMeters(cur, p);
      if (d < bestD - 1e-9) {
        bestD = d;
        best = i;
      }
    });
    const next = rest.splice(best, 1)[0];
    order.push(next);
    cur = next;
  }
  // 線の交差をほどく（出発点を決めていないときは、最初のお店は動かさない）
  const fixed = start ? 0 : 1;
  let improved = true;
  let guard = 0;
  while (improved && guard < 50) {
    improved = false;
    guard += 1;
    for (let i = fixed; i < order.length - 1; i += 1) {
      for (let k = i + 1; k < order.length; k += 1) {
        const cand = [...order.slice(0, i), ...order.slice(i, k + 1).reverse(), ...order.slice(k + 1)];
        if (pathLength(start, cand) + 0.5 < pathLength(start, order)) {
          order.splice(0, order.length, ...cand);
          improved = true;
        }
      }
    }
  }
  return order;
}

/** 順番に並べたお店ごとの、前の場所からの距離と移動時間 */
export function routeLegs<T extends RoutePoint>(
  start: { lat: number; lng: number } | null,
  order: T[],
  mode: RouteMode = "auto"
): RouteLeg<T>[] {
  let prev: { lat: number; lng: number } | null = start;
  return order.map((stop) => {
    const meters = prev ? distanceMeters(prev, stop) : 0;
    prev = stop;
    const { minutes, walk, kind } = estimateMoveByMode(meters, mode);
    return { stop, meters, minutes, walk, kind };
  });
}

const TRAVEL_MODE: Record<RouteMode, string> = { auto: "driving", walk: "walking", car: "driving", train: "transit" };

/** 1区間を Google マップで開くリンク（出発点がなければ今いる所から） */
export function googleMapsLegUrl(
  from: { lat: number; lng: number } | null,
  to: { lat: number; lng: number },
  mode: RouteMode = "auto"
): string {
  const ll = (p: { lat: number; lng: number }) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
  const params = new URLSearchParams({ api: "1" });
  if (from) params.set("origin", ll(from));
  params.set("destination", ll(to));
  if (mode !== "auto") params.set("travelmode", TRAVEL_MODE[mode]);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Google マップで順に回る道を開くリンク（API キーは使わない）。電車のときは作らない。
 * Google マップの経由地は1回9か所までなので、それを超えるときは何本かに分ける（前の最後のお店から続ける）。
 */
export function googleMapsRouteUrls(
  start: { lat: number; lng: number } | null,
  order: RoutePoint[],
  maxWaypoints = 9,
  mode: RouteMode = "auto"
): string[] {
  // 電車の経路は Google マップが経由地を受けつけないので、まとめては開かない（1区間ずつ開く）
  if (mode === "train") return [];
  const travelmode = TRAVEL_MODE[mode];
  const ll = (p: { lat: number; lng: number }) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
  if (order.length === 0) return [];
  const urls: string[] = [];
  let origin: { lat: number; lng: number } | null = start;
  let i = 0;
  while (i < order.length) {
    // 出発点がないときは、最初のお店を出発点にする
    if (!origin) {
      origin = order[0];
      i = 1;
      if (order.length === 1) break;
      continue;
    }
    const chunk = order.slice(i, i + maxWaypoints + 1);
    const dest = chunk[chunk.length - 1];
    const waypoints = chunk.slice(0, -1);
    const params = new URLSearchParams({ api: "1", origin: ll(origin), destination: ll(dest), travelmode });
    if (waypoints.length) params.set("waypoints", waypoints.map(ll).join("|"));
    urls.push(`https://www.google.com/maps/dir/?${params.toString()}`);
    origin = dest;
    i += chunk.length;
  }
  if (urls.length === 0 && order.length === 1) {
    const params = new URLSearchParams({ api: "1", destination: ll(order[0]) });
    urls.push(`https://www.google.com/maps/dir/?${params.toString()}`);
  }
  return urls;
}

/** 合計の移動時間（分）と距離（m） */
export function routeTotals(legs: { meters: number; minutes: number }[]): { minutes: number; meters: number } {
  return legs.reduce((a, l) => ({ minutes: a.minutes + l.minutes, meters: a.meters + l.meters }), { minutes: 0, meters: 0 });
}

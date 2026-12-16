// 周辺検索の区画分け（純関数と、検索の進め方）。Google の周辺検索は1回で20件までしか返さないため、
// 20件ちょうど返った区画は「まだお店が隠れている」とみなして4つに分け、細かく調べ直す。

export interface Rect {
  north: number;
  south: number;
  east: number;
  west: number;
}

export interface CellQuery {
  center: { lat: number; lng: number };
  /** 区画の四すみまで届く半径（メートル）。区画の中に検索の届かない所を作らない */
  radius: number;
}

const EARTH_R = 6371000;

export function distanceMeters(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** 中心と半径から、検索する四角い範囲を作る */
export function rectAround(lat: number, lng: number, radiusMeters: number): Rect {
  const dLat = radiusMeters / 111320;
  const dLng = radiusMeters / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  return { north: lat + dLat, south: lat - dLat, east: lng + dLng, west: lng - dLng };
}

export function cellQuery(r: Rect): CellQuery {
  const center = { lat: (r.north + r.south) / 2, lng: (r.east + r.west) / 2 };
  const radius = Math.max(50, Math.ceil(distanceMeters(center.lat, center.lng, r.north, r.east)) + 10);
  return { center, radius };
}

export function splitRect(r: Rect): Rect[] {
  const midLat = (r.north + r.south) / 2;
  const midLng = (r.east + r.west) / 2;
  return [
    { north: r.north, south: midLat, east: midLng, west: r.west },
    { north: r.north, south: midLat, east: r.east, west: midLng },
    { north: midLat, south: r.south, east: midLng, west: r.west },
    { north: midLat, south: r.south, east: r.east, west: midLng },
  ];
}

/** 最初の区画：一辺がおよそ maxSideMeters 以下になるように、縦横1〜3つに分ける */
export function initialCells(r: Rect, maxSideMeters = 900): Rect[] {
  const midLat = (r.north + r.south) / 2;
  const heightM = distanceMeters(r.south, r.west, r.north, r.west);
  const widthM = distanceMeters(midLat, r.west, midLat, r.east);
  const rows = Math.min(3, Math.max(1, Math.ceil(heightM / maxSideMeters)));
  const cols = Math.min(3, Math.max(1, Math.ceil(widthM / maxSideMeters)));
  const cells: Rect[] = [];
  const dLat = (r.north - r.south) / rows;
  const dLng = (r.east - r.west) / cols;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      cells.push({
        north: r.north - dLat * i,
        south: r.north - dLat * (i + 1),
        west: r.west + dLng * j,
        east: r.west + dLng * (j + 1),
      });
    }
  }
  return cells;
}

/** 1回の検索の結果。full は「上限いっぱいまで返った（まだ隠れている店がある）」 */
export interface CellResult<T> {
  items: T[];
  full: boolean;
}

/**
 * 区画を順に調べ、上限いっぱいだった区画は4つに分けて調べ直す。
 * budget は検索の回数の上限、maxDepth は分ける深さの上限（細かくしすぎない）。
 * 先にすべての区画を一通り調べてから、上限いっぱいだった区画を細かくする（調べない場所を作らないため）。
 */
export async function searchAdaptive<T>(
  cells: Rect[],
  search: (q: CellQuery) => Promise<CellResult<T>>,
  opts: { budget: number; maxDepth?: number; minRadius?: number; concurrency?: number }
): Promise<{ items: T[]; requests: number; saturatedLeft: number }> {
  const maxDepth = opts.maxDepth ?? 3;
  const minRadius = opts.minRadius ?? 120;
  const concurrency = opts.concurrency ?? 6;
  let queue: { rect: Rect; depth: number }[] = cells.map((rect) => ({ rect, depth: 0 }));
  const items: T[] = [];
  let requests = 0;
  let saturatedLeft = 0;

  while (queue.length > 0) {
    const room = opts.budget - requests;
    if (room <= 0) break;
    const batch = queue.slice(0, Math.min(room, concurrency));
    queue = queue.slice(batch.length);
    requests += batch.length;
    const results = await Promise.all(
      batch.map(async (c) => {
        try {
          return { c, r: await search(cellQuery(c.rect)) };
        } catch {
          return { c, r: { items: [] as T[], full: false } };
        }
      })
    );
    const next: { rect: Rect; depth: number }[] = [];
    for (const { c, r } of results) {
      items.push(...r.items);
      if (!r.full) continue;
      const canSplit = c.depth < maxDepth && cellQuery(c.rect).radius / 2 >= minRadius;
      if (canSplit) next.push(...splitRect(c.rect).map((rect) => ({ rect, depth: c.depth + 1 })));
      else saturatedLeft += 1;
    }
    // 分けた区画は、まだ調べていない区画のあとに調べる
    queue = [...queue, ...next];
  }
  // 回数の上限で調べ残した区画も「まだ隠れている」に数える
  saturatedLeft += queue.length;
  return { items, requests, saturatedLeft };
}

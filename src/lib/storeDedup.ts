// 取材の店舗選択リスト向け：表示側だけで重複をまとめるユーティリティ。
// Firestore のデータは削除・変更しない。

export function normalizeStoreName(raw: string): string {
  return String(raw ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\u3000・･'’"“”.,，、。!！?？\-‐－―ー〜~()（）[\]【】「」『』]/g, "")
    .trim();
}

export function normalizeAddress(raw: string): string {
  return String(raw ?? "")
    .normalize("NFKC")
    .replace(/^日本[、,]?\s*/, "")
    .replace(/〒?\s*\d{3}-?\d{4}/g, "")
    .replace(/[\s\u3000]/g, "")
    .replace(/[‐－―ー−–—]/g, "-")
    .replace(/(\d+)丁目/g, "$1-")
    .replace(/(\d+)番地?/g, "$1-")
    .replace(/(\d+)号/g, "$1")
    .replace(/-+/g, "-")
    .replace(/-$/, "")
    .toLowerCase();
}

export function isUnnamedStore(name: string): boolean {
  return normalizeStoreName(name).length === 0;
}

// 両方に住所があり、正規化後に完全一致する場合だけ同一店舗とみなす。
// 住所が片方でも空の店舗、または番地が違う店舗（例: 梅田1-1 と 梅田1-11）はまとめない。
function sameAddress(a: string, b: string): boolean {
  if (!a || !b) return false;
  return a === b;
}

/**
 * 店名（正規化後）が同じで、住所（正規化後）も完全一致するものだけを1件にまとめる。
 * 住所が空の店舗は他の店舗とまとめない（別店舗を消さないため）。
 * 先に現れたものを残す（呼び出し側で優先したいものを先に並べる）。
 * 店名が空のものはまとめずに末尾へ回す。
 */
export function dedupeStoresForDisplay<T extends { id: string; name: string; address: string }>(
  items: T[]
): { items: T[]; hiddenDuplicateCount: number } {
  const kept: T[] = [];
  const unnamed: T[] = [];
  const keptKeys: { name: string; addr: string }[] = [];
  const seenIds = new Set<string>();
  let hidden = 0;
  for (const item of items) {
    if (seenIds.has(item.id)) {
      hidden += 1;
      continue;
    }
    seenIds.add(item.id);
    const name = normalizeStoreName(item.name);
    if (!name) {
      unnamed.push(item);
      continue;
    }
    const addr = normalizeAddress(item.address);
    const dup = keptKeys.some((k) => k.name === name && sameAddress(k.addr, addr));
    if (dup) {
      hidden += 1;
      continue;
    }
    keptKeys.push({ name, addr });
    kept.push(item);
  }
  return { items: [...kept, ...unnamed], hiddenDuplicateCount: hidden };
}

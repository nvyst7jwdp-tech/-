import { rememberAiGenres, resolveStoreGenre, storeNameKey } from "../lib/genreMark";

/**
 * 店名から分からないジャンルを AI（Gemini 無料枠）に判定してもらい、この端末に覚えておく。
 * 顧客データ（Firestore）は書き換えない。
 */
const STORAGE_KEY = "gurupo_store_genre_ai_v1";
const BATCH_SIZE = 30;
/** 1回の呼び出しで送るまとまりの上限（無料枠の回数を使いすぎない） */
const MAX_BATCHES_PER_RUN = 6;

function loadSaved(): Record<string, string> {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(STORAGE_KEY);
    const obj = raw ? (JSON.parse(raw) as unknown) : null;
    return obj && typeof obj === "object" ? (obj as Record<string, string>) : {};
  } catch {
    return {};
  }
}

const saved = loadSaved();
rememberAiGenres(Object.entries(saved));

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // 保存できない端末でも、開いている間は使える
  }
}

/** この画面を開いている間にすでに問い合わせた店（失敗したものを繰り返し送らない） */
const asked = new Set<string>();

/** まだジャンルが決まらない店 */
export function storesNeedingGenre<T extends { name: string; genre?: string }>(stores: T[]): T[] {
  return stores.filter((s) => {
    const key = storeNameKey(s.name);
    return key && !asked.has(key) && resolveStoreGenre(s.genre, s.name).source === "";
  });
}

/** 判定できた店の数を返す。失敗しても例外は出さない */
export async function classifyStoreGenres(stores: { name: string; address?: string; genre?: string }[]): Promise<number> {
  const seen = new Set<string>();
  const targets = storesNeedingGenre(stores).filter((s) => {
    const key = storeNameKey(s.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  let found = 0;
  for (let i = 0; i < targets.length && i / BATCH_SIZE < MAX_BATCHES_PER_RUN; i += BATCH_SIZE) {
    const batch = targets.slice(i, i + BATCH_SIZE);
    batch.forEach((s) => asked.add(storeNameKey(s.name)));
    try {
      const res = await fetch("/api/classify-store-genres", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stores: batch.map((s) => ({ name: s.name, address: s.address ?? "" })) }),
      });
      if (!res.ok) break;
      const data = (await res.json()) as { genres?: { name?: string; genre?: string }[]; error?: string };
      const entries: [string, string][] = (data.genres ?? [])
        .filter((g) => g.name && g.genre)
        .map((g) => [storeNameKey(g.name), String(g.genre)]);
      rememberAiGenres(entries);
      entries.forEach(([k, v]) => {
        saved[k] = v;
      });
      found += entries.length;
      if (data.error) break;
    } catch {
      break;
    }
  }
  if (found > 0) persist();
  return found;
}

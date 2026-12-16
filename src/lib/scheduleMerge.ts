// 予定の見せ方をそろえる（データは変えない。出すときだけ）。
// ・同じ店・同じ日・同じ時刻の予定（店舗のアポと予定タブで足した予定が重なったもの など）を1つにまとめる
// ・時刻がない予定は「時刻未定」と出す

export interface SlotEventLike {
  id: string;
  source: string;
  storeName: string;
  date: string;
  time: string;
  storeId?: string;
}

/** 店名を見比べるための形（全角・半角、空白の違いをならす） */
export function storeKey(name: string): string {
  return (name ?? "").normalize("NFKC").replace(/\s+/g, "").toLowerCase();
}

/**
 * 同じ店・同じ日・同じ時刻の予定を1つにまとめる。残すのは店舗のアポ（店につながっている）を先に、
 * 同じ種類なら先に来たもの。まとめたものは duplicates に持つ（消したり直したりはしない）。
 * 店名が空の予定はまとめない。並びは元の順のまま。
 */
export function mergeSameSlotEvents<T extends SlotEventLike>(events: T[]): (T & { duplicates: T[] })[] {
  const byKey = new Map<string, T & { duplicates: T[] }>();
  const out: (T & { duplicates: T[] })[] = [];
  for (const ev of events) {
    const name = storeKey(ev.storeName);
    if (!name) {
      out.push({ ...ev, duplicates: [] });
      continue;
    }
    const key = `${name}|${ev.date}|${ev.time}`;
    const kept = byKey.get(key);
    if (!kept) {
      const item = { ...ev, duplicates: [] as T[] };
      byKey.set(key, item);
      out.push(item);
      continue;
    }
    // 店につながっているアポを表に出す（入れかえて、前のものは duplicates へ）
    if (kept.source !== "store_appt" && ev.source === "store_appt") {
      const idx = out.indexOf(kept);
      const { duplicates, ...prev } = kept;
      const swapped = { ...ev, duplicates: [...duplicates, prev as unknown as T] };
      out[idx] = swapped;
      byKey.set(key, swapped);
    } else {
      kept.duplicates.push(ev);
    }
  }
  return out;
}

/** 時刻の出し方（空なら「時刻未定」） */
export function timeLabel(time: string | null | undefined): string {
  const t = (time ?? "").trim();
  return /^\d{1,2}:\d{2}/.test(t) ? t.slice(0, 5) : "時刻未定";
}

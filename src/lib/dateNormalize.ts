/**
 * 日付・時刻の表記ゆれをそろえる共通関数（表示・並び替え用）。
 * Firestore のデータは書き換えない。
 *  - "2026/12/3" "2026-12-3" "2026年12月3日" ISO文字列 Firestore Timestamp → "2026-12-03"
 *  - "9:00" "9時00分" → "09:00"
 */
export function normalizeEventDate(raw: unknown): string {
  if (raw && typeof raw === "object" && typeof (raw as { toDate?: unknown }).toDate === "function") {
    const dt = (raw as { toDate: () => Date }).toDate();
    if (!Number.isNaN(dt.getTime())) return formatLocalYmd(dt);
  }
  const s = String(raw ?? "").normalize("NFKC").trim();
  if (!s) return "";
  const m = s.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  const dt = new Date(s);
  if (!Number.isNaN(dt.getTime())) return formatLocalYmd(dt);
  return s;
}

export function normalizeEventTime(raw: unknown, fallback = ""): string {
  const s = String(raw ?? "").normalize("NFKC").trim();
  const m = s.match(/^(\d{1,2})[:時](\d{2})/);
  if (m) return `${m[1].padStart(2, "0")}:${m[2]}`;
  return s || fallback;
}

function formatLocalYmd(dt: Date): string {
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/** 並び替え用。正規化できる時刻は HH:MM、それ以外（空・時間未定など）は後ろへ。 */
export function timeSortKey(raw: unknown): string {
  const t = normalizeEventTime(raw);
  return /^\d{2}:\d{2}$/.test(t) ? t : "99:99";
}

/**
 * Firestore の date フィールドがゼロ埋めされていない場合にもヒットさせるための候補。
 * `in` 句に渡せるよう 10 件以下に抑える。
 */
export function dateQueryVariants(raw: unknown): string[] {
  const canonical = normalizeEventDate(raw);
  const out = new Set<string>();
  const rawS = String(raw ?? "").normalize("NFKC").trim();
  if (rawS) out.add(rawS);
  if (canonical) out.add(canonical);
  const m = canonical.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) {
    const y = m[1];
    const mo = String(Number(m[2]));
    const d = String(Number(m[3]));
    out.add(`${y}-${mo}-${d}`);
    out.add(`${y}/${m[2]}/${m[3]}`);
    out.add(`${y}/${mo}/${d}`);
    out.add(`${y}年${mo}月${d}日`);
  }
  return [...out];
}

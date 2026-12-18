// 金額の確認日が古くないかを判定する（試算の料金表・研修の資料の表で共通）。
// 端末の日付で、確認日から PRICE_STALE_DAYS 日より前なら「古い可能性がある」とみなす。
// 金額・確認日・出典そのものは変えない（ここは読むだけ）。

/** 確認日から何日たったら古いとみなすか（この1か所だけで決める） */
export const PRICE_STALE_DAYS = 90;

/** 古い料金の横と「お店に見せる」の上に出す文 */
export const STALE_MESSAGE = "確認日が古い可能性があります。商談前に公式ページで確認してください";

const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" をその日の 0 時（端末の時刻）に。読めないときは null */
function parseDate(date: string | undefined | null): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((date ?? "").trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const t = new Date(y, mo, d);
  if (t.getFullYear() !== y || t.getMonth() !== mo || t.getDate() !== d) return null;
  return Date.UTC(y, mo, d);
}

/** 確認日から今日まで何日たったか（暦の日で数える）。先の日付はマイナス。日付がない・読めないときは null */
export function daysSince(date: string | undefined | null, today: Date = new Date()): number | null {
  const t = parseDate(date);
  if (t === null) return null;
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((now - t) / DAY_MS);
}

/** 古い可能性があるか。ちょうど90日はまだ古くない、91日から古い。確認日がないものも確かめが必要なので古い扱い */
export function isPriceStale(date: string | undefined | null, today: Date = new Date()): boolean {
  const days = daysSince(date, today);
  if (days === null) return true;
  return days > PRICE_STALE_DAYS;
}

/** 一覧に出す「◯日前」 */
export function daysAgoText(date: string | undefined | null, today: Date = new Date()): string {
  const days = daysSince(date, today);
  if (days === null) return "確認日なし";
  if (days < 0) return "今日より先の日付";
  if (days === 0) return "今日";
  return `${days}日前`;
}

/** いくつかの確認日のうちいちばん古いもの（読める日付がなければ ""） */
export function oldestDate(dates: (string | undefined | null)[]): string {
  let best = "";
  let bestT = Infinity;
  for (const d of dates) {
    const t = parseDate(d);
    if (t !== null && t < bestT) {
      bestT = t;
      best = (d ?? "").trim();
    }
  }
  return best;
}

/** 料金のデータの中で使っている出典の id を全部集める（入れ子の sourceIds をたどる） */
export function collectSourceIds(value: unknown, out: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) {
    value.forEach((v) => collectSourceIds(v, out));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (k === "sourceIds" && Array.isArray(v)) v.forEach((id) => typeof id === "string" && out.add(id));
      else collectSourceIds(v, out);
    }
  }
  return out;
}

/** メニューの「金額の確認日」の1行 */
export interface PriceDateRow {
  key: string;
  /** 商材名・サービス名（表の名前つき） */
  name: string;
  /** 試算か研修か */
  kind: "sim" | "training";
  date: string;
  productId: string;
  /** 研修の章（その表がある章） */
  chapterId?: string;
}

type DatedSource = { id: string; checkedDate: string };

/** 試算の料金表（商材ごと）1行。確認日は使っている出典のいちばん古い日 */
export function simModelRow(model: { productId: string; sources: DatedSource[] }, name: string): PriceDateRow {
  return {
    key: `sim:${model.productId}`,
    name: `${name}（試算の料金）`,
    kind: "sim",
    date: oldestDate(model.sources.map((s) => s.checkedDate)),
    productId: model.productId,
  };
}

/** 電気の試算の料金表を、会社ごとに1行ずつ。大手電力（今の契約）は電気の商材の画面で開く */
export function electricRows(cfg: {
  sources: DatedSource[];
  offerings: { id: string; name: string; utility?: boolean; currentOnly?: boolean; productIds: string[] }[];
}): PriceDateRow[] {
  const dateOf = new Map(cfg.sources.map((s) => [s.id, s.checkedDate]));
  const fallbackProduct = cfg.offerings.find((o) => o.productIds.length > 0)?.productIds[0] ?? "";
  return cfg.offerings
    .map((o) => {
      const ids = [...collectSourceIds(o)];
      const productId = o.productIds[0] ?? fallbackProduct;
      return {
        key: `elec:${o.id}`,
        name: o.utility || o.currentOnly ? `${o.name}（電気の試算・今の契約の料金表）` : `${o.name}（電気の試算の料金）`,
        kind: "sim" as const,
        date: oldestDate(ids.map((id) => dateOf.get(id))),
        productId,
      };
    })
    // 確認日が1つもない会社も「要確認」として一覧に残す（日付は ""）
    .filter((r) => r.productId);
}

type DeckLike = {
  productId: string;
  chapters: { id: string; blocks: { type: string; title?: string; checked?: { date: string }[] }[] }[];
};

/** 研修の資料の金額などの表を1表1行で（確認日のない表も出す） */
export function deckTableRows(deck: DeckLike, productName: string): PriceDateRow[] {
  const rows: PriceDateRow[] = [];
  for (const ch of deck.chapters) {
    ch.blocks.forEach((b, i) => {
      // 確認日が1つもない表も「要確認」として一覧に出す（日付は ""）
      if (b.type !== "table") return;
      rows.push({
        key: `deck:${deck.productId}:${ch.id}:${i}`,
        name: `${productName}・${b.title ?? "表"}`,
        kind: "training",
        date: oldestDate((b.checked ?? []).map((c) => c.date)),
        productId: deck.productId,
        chapterId: ch.id,
      });
    });
  }
  return rows;
}

/** 確認日の古い順（確認日のないものは先頭）。同じ日は名前順 */
export function sortByOldest(rows: PriceDateRow[]): PriceDateRow[] {
  const t = (d: string) => parseDate(d) ?? -Infinity;
  return [...rows].sort((a, b) => t(a.date) - t(b.date) || a.name.localeCompare(b.name, "ja"));
}

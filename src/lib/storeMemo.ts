/** 顧客（stores）のメモ履歴。追記式で、書いた人と日時を持つ。画面とサービスで共通に使う。 */
export interface StoreMemo {
  id: string;
  text: string;
  authorUid: string;
  authorName: string;
  /** ISO 8601 */
  createdAt: string;
}

export const MEMO_MAX_LENGTH = 500;
export const MEMO_MAX_COUNT = 50;

/** 保存済みの配列を読み取る。形が崩れた要素は無視し、新しい順に並べる。 */
export function normalizeMemos(raw: unknown): StoreMemo[] {
  if (!Array.isArray(raw)) return [];
  const list: StoreMemo[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const m = item as Record<string, unknown>;
    const text = typeof m.text === "string" ? m.text : "";
    const id = typeof m.id === "string" ? m.id : "";
    if (!text.trim() || !id) continue;
    list.push({
      id,
      text,
      authorUid: typeof m.authorUid === "string" ? m.authorUid : "",
      authorName: typeof m.authorName === "string" ? m.authorName : "",
      createdAt: typeof m.createdAt === "string" ? m.createdAt : "",
    });
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** システムが書く situation（自動文）かどうか。メモ欄には混ぜない。 */
export function isAutoSituation(raw: string | undefined | null): boolean {
  const s = (raw ?? "").trim();
  if (!s) return true;
  return (
    /^周辺検索から「.*」で登録（.*）$/.test(s) ||
    /^取材完了（.*）：.+$/.test(s) ||
    /^取材後・再対応予定（.*）$/.test(s)
  );
}

/** 人が書いた古い備考（situation）。自動文なら空文字。 */
export function getLegacyNote(situation: string | undefined | null): string {
  return isAutoSituation(situation) ? "" : (situation ?? "").trim();
}

/** 一覧やホームの1行表示用：最新メモ、なければ従来の situation。 */
export function latestMemoOrSituation(memos: StoreMemo[], situation: string): string {
  return memos[0]?.text ?? situation;
}

export function newMemoId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 日時の表示は常に Asia/Tokyo（例：12/4 02:30） */
export function formatMemoDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("month")}/${get("day")} ${get("hour")}:${get("minute")}`;
}

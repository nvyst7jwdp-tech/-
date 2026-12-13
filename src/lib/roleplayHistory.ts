/* =====================================================================
   ロープレの練習の記録（端末の localStorage。ユーザーごと、直近30件）。
   Firestore は使わない。会話の本文は保存しない。
   ===================================================================== */
import type { RoleplayCheckId } from "./roleplay";

export const ROLEPLAY_HISTORY_MAX = 30;
const CHECK_IDS: RoleplayCheckId[] = ["purpose", "concern", "dont", "next"];

export interface RoleplayRecord {
  /** 日時（ISO） */
  at: string;
  /** 商材名（研修から選んだとき。なければ困りごと） */
  product: string;
  /** 相手のタイプ（場面とお店の人の設定） */
  type: string;
  /** 基準の「はい」の数（4つ中） */
  yes: number;
  /** 基準ごとの はい／いいえ（達成率の計算に使う） */
  checks: Partial<Record<RoleplayCheckId, boolean>>;
  /** 改善点の1行目 */
  improve: string;
}

/** localStorage と同じ形（試すときは差しかえる） */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function roleplayHistoryKey(uid: string): string {
  return `gurupo_roleplay_history_v1:${uid}`;
}

function defaultStore(): KeyValueStore | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

function clip(t: unknown, max: number): string {
  const s = String(t ?? "").replace(/\s+/g, " ").trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

function sanitize(x: unknown): RoleplayRecord | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const at = String(o.at ?? "");
  if (!at || Number.isNaN(Date.parse(at))) return null;
  const checksIn = o.checks && typeof o.checks === "object" ? (o.checks as Record<string, unknown>) : {};
  const checks: Partial<Record<RoleplayCheckId, boolean>> = {};
  for (const id of CHECK_IDS) if (typeof checksIn[id] === "boolean") checks[id] = checksIn[id] as boolean;
  const yesRaw = Number(o.yes);
  const yes = Number.isFinite(yesRaw) ? Math.max(0, Math.min(4, Math.round(yesRaw))) : 0;
  return { at, product: clip(o.product, 40), type: clip(o.type, 80), yes, checks, improve: clip(o.improve, 80) };
}

/** 記録を読む（新しい順）。読めないときは空 */
export function loadRoleplayHistory(uid: string, store: KeyValueStore | null = defaultStore()): RoleplayRecord[] {
  if (!uid || !store) return [];
  try {
    const raw = store.getItem(roleplayHistoryKey(uid));
    const arr: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(arr)) return [];
    return arr
      .map(sanitize)
      .filter((x): x is RoleplayRecord => x !== null)
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, ROLEPLAY_HISTORY_MAX);
  } catch {
    return [];
  }
}

/** 記録を1件足す（直近30件だけ残す）。足したあとの一覧を返す */
export function addRoleplayRecord(
  uid: string,
  rec: RoleplayRecord,
  store: KeyValueStore | null = defaultStore()
): RoleplayRecord[] {
  const clean = sanitize(rec);
  if (!uid || !store || !clean) return loadRoleplayHistory(uid, store);
  const next = [clean, ...loadRoleplayHistory(uid, store)]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, ROLEPLAY_HISTORY_MAX);
  try {
    store.setItem(roleplayHistoryKey(uid), JSON.stringify(next));
  } catch {
    // いっぱいなどで保存できないときは、画面の表示だけ更新する
  }
  return next;
}

export interface RoleplayHistorySummary {
  count: number;
  /** 直近5回の「はい」の数（新しい順） */
  recentYes: number[];
  /** 基準ごとの達成率（0〜100。記録がない基準は null） */
  rates: Record<RoleplayCheckId, number | null>;
}

export function summarizeRoleplayHistory(list: RoleplayRecord[]): RoleplayHistorySummary {
  const rates = {} as Record<RoleplayCheckId, number | null>;
  for (const id of CHECK_IDS) {
    const vals = list.map((r) => r.checks[id]).filter((v): v is boolean => typeof v === "boolean");
    rates[id] = vals.length > 0 ? Math.round((vals.filter(Boolean).length / vals.length) * 100) : null;
  }
  return { count: list.length, recentYes: list.slice(0, 5).map((r) => r.yes), rates };
}

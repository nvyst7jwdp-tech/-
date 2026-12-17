// 試算の金額が古くなっていないかを確かめる（公式ページの見張りで毎日使う。読むだけ）。
// 1. 電気の調整額（燃料費調整・市場価格調整など）の月が、今の月より前になっていないか
//    （単価は毎月変わるのに、料金表は毎日は直していないため）
// 2. 試算の出典の確認日が PRICE_STALE_DAYS 日より前になっていないか
import type { ElecConfig } from "../../src/data/simElectricTypes.ts";
import { AREAS } from "../../src/data/simElectricTypes.ts";
import { fuelMonthKey } from "../../src/lib/simElectric.ts";
import { PRICE_STALE_DAYS, daysSince } from "../../src/lib/priceStaleness.ts";

export type StaleItem = { kind: "month" | "checked"; text: string };

/** 日本時間の今日の年月（YYYY-MM） */
export function jstMonthKey(now: Date = new Date()): string {
  const j = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return `${j.getUTCFullYear()}-${String(j.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** 日本時間の今日（daysSince に渡す端末の日付の代わり） */
export function jstToday(now: Date = new Date()): Date {
  const j = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return new Date(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate());
}

const areaLabel = (id: string) => AREAS.find((a) => a.id === id)?.label ?? id;
const monthLabel = (key: string) => `${Number(key.slice(0, 4))}年${Number(key.slice(5))}月分`;

/** 調整額の月が今の月より前のもの（会社ごとにまとめる） */
export function staleFuelMonths(cfg: ElecConfig, now: Date = new Date()): StaleItem[] {
  const today = jstMonthKey(now);
  const byKey = new Map<string, { name: string; label: string; month: string; areas: string[] }>();
  for (const o of cfg.offerings) {
    for (const [area, t] of Object.entries(o.areas)) {
      const fuels = [...(t?.light ?? []).map((p) => p.fuel), t?.power?.fuel ?? null];
      for (const f of fuels) {
        const key = fuelMonthKey(f?.month);
        if (!f || !key || key >= today) continue;
        const k = `${o.name}|${f.label}|${key}`;
        const e = byKey.get(k) ?? { name: o.name, label: f.label, month: key, areas: [] };
        const a = areaLabel(area);
        if (!e.areas.includes(a)) e.areas.push(a);
        byKey.set(k, e);
      }
    }
  }
  return [...byKey.values()]
    .sort((a, b) => a.month.localeCompare(b.month) || a.name.localeCompare(b.name, "ja"))
    .map((e) => ({
      kind: "month" as const,
      text: `電気：${e.name}の${e.label}が${monthLabel(e.month)}のまま（${e.areas.join("・")}）`,
    }));
}

/** 確認日が古い出典（電気の料金表と、電気以外の試算） */
export function staleChecked(
  sources: { owner: string; label: string; checkedDate: string }[],
  now: Date = new Date()
): StaleItem[] {
  const today = jstToday(now);
  return sources
    .filter((s) => {
      const d = daysSince(s.checkedDate, today);
      return d === null || d > PRICE_STALE_DAYS;
    })
    .map((s) => ({
      kind: "checked" as const,
      text: `${s.owner}：${s.label}（確認日 ${s.checkedDate || "なし"}）`,
    }));
}

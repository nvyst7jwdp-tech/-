// 電気の試算に、規制料金（従量電灯・低圧電力）のほかのプランを足す。
// 大手電力の今のプラン（自由料金）・受付が終わったプラン・法人向けのプランと、料金表で計算できない「名前だけのプラン」。
// 中身は ./simElectricPlansMore.ts（公式で確かめた税込の額・出典と確認日つき）。もとの設定は書きかえず、足した新しい設定を返す。
import type { AreaId, ElecConfig, ElecListedPlan, ElecOffering, ElecSource, LightPlan, PlanSegment, PowerPlan } from "./simElectricTypes.ts";

export interface ElecMoreArea {
  offeringId: string;
  /** all は、その会社の料金表があるエリアすべて */
  area: AreaId | "all";
  light?: LightPlan[];
  /** 動力のプラン。そのエリアに動力がなければ最初の1つが power、ほかは powerAlt になる */
  power?: PowerPlan[];
  listed?: ElecListedPlan[];
}

export interface ElecMore {
  sources: ElecSource[];
  /** 今までの設定にない会社（料金表は areas に入れる） */
  offerings: ElecOffering[];
  plans: ElecMoreArea[];
  /** 今までのプランの向き（会社の id → プランの id → 個人・法人）。公式で確かめたものだけ */
  segments: Record<string, Record<string, PlanSegment>>;
  /** 会社ごとの注意・入れていないもの（足したプランの分） */
  notes: Record<string, string[]>;
  excluded: Record<string, string[]>;
  /** 調整額の月ごとの単価（会社の id → エリア → 月ごと）。もとの設定に足す */
  fuelHistory?: ElecConfig["fuelHistory"];
}

export function withMorePlans(base: ElecConfig, more: ElecMore): ElecConfig {
  const offerings = [...base.offerings, ...more.offerings.filter((o) => !base.offerings.some((b) => b.id === o.id))].map((o) => {
    const seg = more.segments[o.id] ?? {};
    const areas: ElecOffering["areas"] = {};
    for (const [area, t] of Object.entries(o.areas) as [AreaId, NonNullable<ElecOffering["areas"][AreaId]>][]) {
      areas[area] = {
        ...t,
        light: t.light?.map((p) => (seg[p.id] && !p.segment ? { ...p, segment: seg[p.id] } : p)),
        power: t.power && seg[t.power.id] && !t.power.segment ? { ...t.power, segment: seg[t.power.id] } : t.power,
      };
    }
    const adds = more.plans
      .filter((x) => x.offeringId === o.id)
      .flatMap((x) => (x.area === "all" ? (Object.keys(areas) as AreaId[]).map((area) => ({ ...x, area })) : [{ ...x, area: x.area }]));
    for (const add of adds) {
      const t = areas[add.area] ?? {};
      const light = [...(t.light ?? []), ...(add.light ?? []).filter((p) => !(t.light ?? []).some((x) => x.id === p.id))];
      const listed = [...(t.listed ?? []), ...(add.listed ?? [])];
      const pw = (add.power ?? []).filter((p) => p.id !== t.power?.id && !(t.powerAlt ?? []).some((x) => x.id === p.id));
      const power = t.power ?? pw[0];
      const powerAlt = [...(t.powerAlt ?? []), ...(t.power ? pw : pw.slice(1))];
      areas[add.area] = { ...t, ...(light.length ? { light } : {}), ...(power ? { power } : {}), ...(powerAlt.length ? { powerAlt } : {}), ...(listed.length ? { listed } : {}) };
    }
    return {
      ...o,
      areas,
      notes: [...o.notes, ...(more.notes[o.id] ?? [])],
      excluded: [...o.excluded, ...(more.excluded[o.id] ?? [])],
    };
  });
  const fuelHistory = { ...base.fuelHistory, ...more.fuelHistory };
  return { ...base, fuelHistory, sources: [...base.sources, ...more.sources.filter((s) => !base.sources.some((b) => b.id === s.id))], offerings };
}

// 電気の試算の計算。今の契約（大手電力の料金表など）と商材を、同じ条件で計算する。
// 単価は src/data/simElectricTariffs.ts（公式で確かめた税込の額・出典と確認日つき）だけを使う。
import type {
  AreaId,
  ElecConfig,
  ElecExtra,
  ElecFuel,
  ElecFuelHistory,
  ElecOffering,
  ElecTier,
  LightPlan,
  PlanSegment,
  PlanStatus,
  PowerPlan,
} from "../data/simElectricTypes";

export type ElecGroup = "基本料金" | "電力量料金" | "調整額" | "再エネ賦課金" | "国の値引き";
export const ELEC_GROUPS: ElecGroup[] = ["基本料金", "電力量料金", "調整額", "再エネ賦課金", "国の値引き"];

export interface ElecCond {
  area: AreaId;
  /** 電灯の月の使用量（kWh） */
  lightKwh: number;
  /** 電灯の契約（kVA。10A＝1kVA） */
  lightKva: number;
  /** 動力の契約（kW） */
  powerKw: number;
  /** 動力の月の使用量（kWh） */
  powerKwh: number;
  season: "summer" | "other";
  /** 燃料費調整（調達調整額など）を含めて比べる */
  fuel: boolean;
  /** 調整額の単価：今月（公式の最新の月）か、過去12か月の平均か。ないときは今月 */
  fuelBasis?: FuelBasis;
  /** 国の値引き（電気・ガス料金支援）を含める。今の契約と商材の両方に同じく当てる */
  national: boolean;
  /** 商材のくらべるプラン：any＝使えるプランのうち安いほう、home＝個人向けだけ、biz＝法人向けだけ。ないときは any */
  segment?: SegmentPick;
}

export type SegmentPick = "any" | "home" | "biz";

/** そのプランを、選んだ向き（個人・法人）でくらべてよいか。向きの書いていないプランはどちらでも使える */
export function segmentOk(seg: PlanSegment | undefined, pick: SegmentPick | undefined): boolean {
  if (!pick || pick === "any") return true;
  return !seg || seg === "both" || seg === pick;
}

/** 商材の計算に使ってよいプランか（向きが合い、選んだときだけ使うプランは、おまかせでは使わない） */
function usable(p: { segment?: PlanSegment; pickOnly?: boolean }, pick: SegmentPick | undefined): boolean {
  if (p.pickOnly && (!pick || pick === "any")) return false;
  return segmentOk(p.segment, pick);
}

export type FuelBasis = "latest" | "avg12";

export interface ElecRow {
  group: ElecGroup;
  label: string;
  yen: number;
  detail?: string;
  /** その他調整額などの中身 */
  note?: string;
  /** 燃料費調整などの単価の月（料金表に書いた月の文のまま） */
  fuelMonth?: string;
  sourceIds: string[];
}

export interface ElecPart {
  part: "電灯" | "動力";
  /** どの会社のどのプランで計算したか */
  company: string;
  plan: string;
  /** 商材にこの部分がなく、今の契約のまま計算した */
  kept: boolean;
  rows: ElecRow[];
  total: number;
  /** 燃料費調整を含めて比べるのに、公式の単価がない */
  fuelMissing: boolean;
  /** 過去12か月の平均で比べるのに、12か月の単価がそろっていないので今月の単価で計算した */
  fuelAvgMissing?: boolean;
  /** 過去12か月の平均で比べるのに、調整額の決まりがこの月（例：2026年10月）に変わったので、そこからの月だけで平均した */
  fuelAvgShort?: string;
  /** 契約の大きさがプランの条件の外 */
  outOfRange: boolean;
}

export interface ElecResult {
  offeringId: string;
  name: string;
  /** この条件で計算できたか */
  available: boolean;
  reason?: string;
  parts: ElecPart[];
  monthly: number;
  initialTotal: number;
}

const floorYen = (n: number) => Math.floor(n + 1e-6);
const num = (n: number) => n.toLocaleString("ja-JP", { maximumFractionDigits: 2 });

/** 段ごとの電力量料金。from kWh をこえた分から amount kWh までに段を当てる */
export function tierYen(tiers: ElecTier[], amount: number, from = 0): number {
  let sum = 0;
  let prev = 0;
  for (const t of tiers) {
    const top = t.upTo === null ? Infinity : t.upTo;
    const lo = Math.max(prev, from);
    const hi = Math.min(top, amount);
    if (hi > lo) sum += (hi - lo) * t.yen;
    if (t.upTo === null) break;
    prev = t.upTo;
  }
  return sum;
}

export function needLight(c: ElecCond): boolean {
  return c.lightKwh > 0 || c.lightKva > 0;
}
export function needPower(c: ElecCond): boolean {
  return c.powerKwh > 0 || c.powerKw > 0;
}

export function lightEligible(p: LightPlan, kva: number): boolean {
  if (p.kva?.min !== undefined && kva < p.kva.min) return false;
  if (p.kva?.max !== undefined && kva > p.kva.max) return false;
  return true;
}

function extraRows(extras: ElecExtra[] | undefined, kwh: number, size: number, sizeUnit: "kVA" | "kW"): ElecRow[] {
  return (extras ?? []).map((x) => {
    const qty = x.per === "kwh" ? kwh : x.per === "month" ? 1 : size;
    const unit = x.per === "kwh" ? "kWh" : x.per === "month" ? "か月" : sizeUnit;
    return {
      group: x.group,
      label: x.label,
      yen: qty * x.yen,
      detail: x.per === "month" ? undefined : `${num(x.yen)}円×${num(qty)}${unit}`,
      note: x.note,
      sourceIds: x.sourceIds,
    };
  });
}

/** "YYYY-MM" の次の月 */
function nextMonthKey(k: string): string {
  const y = Number(k.slice(0, 4));
  const m = Number(k.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}
const monthText = (k: string) => `${Number(k.slice(0, 4))}年${Number(k.slice(5, 7))}月`;

/**
 * 過去12か月の平均。単価のある最後の月からさかのぼって、続いている月を12か月まで使う。
 * 調整額の決まりが変わった月（since）より前は入れない（そのときは12か月に足りない＝short）。
 * 平均は小数第2位で四捨五入（円/kWh）。1か月もないときは null。
 */
export function fuelAverage(
  h: ElecFuelHistory | undefined
): { yen: number; from: string; to: string; months: string[]; short: boolean } | null {
  if (!h) return null;
  const keys = Object.keys(h.months)
    .filter((k) => /^\d{4}-\d{2}$/.test(k) && Number.isFinite(h.months[k]) && (!h.since || k >= h.since))
    .sort();
  if (!keys.length) return null;
  const used = [keys[keys.length - 1]];
  for (let i = keys.length - 2; i >= 0 && used.length < 12; i--) {
    if (nextMonthKey(keys[i]) !== used[0]) break;
    used.unshift(keys[i]);
  }
  // 決まりが変わったわけでもないのに12か月そろわないときは、平均にしない（今月の単価で計算する）
  const short = used.length < 12;
  if (short && !(h.since && used[0] === h.since)) return null;
  const avg = used.reduce((s, k) => s + h.months[k], 0) / used.length;
  return { yen: Math.round(avg * 100) / 100, from: used[0], to: used[used.length - 1], months: used, short };
}

/** 平均の期間の文（例：2026年2月〜2027年1月分の平均・決まりが変わった月からの3か月の平均） */
export function fuelAverageLabel(a: { from: string; to: string; months: string[]; short: boolean }): string {
  if (a.months.length === 1) return `${monthText(a.from)}分（決まりが変わった月から1か月だけ）`;
  return a.short
    ? `${monthText(a.from)}〜${monthText(a.to)}分の${a.months.length}か月の平均（${monthText(a.from)}に決まりが変わったため）`
    : `${monthText(a.from)}〜${monthText(a.to)}分の平均`;
}

function commonRows(
  cfg: ElecConfig,
  fuel: ElecFuel | null,
  kwh: number,
  c: ElecCond,
  hist?: ElecFuelHistory
): { rows: ElecRow[]; fuelMissing: boolean; fuelAvgMissing: boolean; fuelAvgShort?: string } {
  const rows: ElecRow[] = [];
  let fuelMissing = false;
  let fuelAvgMissing = false;
  let fuelAvgShort: string | undefined;
  if (c.fuel) {
    const avg = c.fuelBasis === "avg12" && fuel ? fuelAverage(hist) : null;
    if (fuel && avg && hist) {
      if (avg.short) fuelAvgShort = monthText(avg.from);
      rows.push({
        group: "調整額",
        label: fuel.label,
        yen: kwh * avg.yen,
        detail: `${fuelAverageLabel(avg)}・${num(avg.yen)}円×${num(kwh)}kWh`,
        sourceIds: hist.sourceIds,
      });
    } else if (fuel) {
      if (c.fuelBasis === "avg12" && kwh > 0) fuelAvgMissing = true;
      rows.push({
        group: "調整額",
        label: fuel.label,
        yen: kwh * fuel.yen,
        detail: `${fuel.month}・${num(fuel.yen)}円×${num(kwh)}kWh`,
        fuelMonth: fuel.month,
        sourceIds: fuel.sourceIds,
      });
    } else if (kwh > 0) {
      fuelMissing = true;
    }
  }
  rows.push({
    group: "再エネ賦課金",
    label: "再エネ賦課金",
    // 再エネ賦課金は1円未満を切り捨てる（請求書と同じ。ドコモでんきの公式の試算もこの扱い）
    yen: floorYen(kwh * cfg.levy.yen),
    detail: `${num(cfg.levy.yen)}円×${num(kwh)}kWh`,
    sourceIds: cfg.levy.sourceIds,
  });
  if (c.national && cfg.national) {
    rows.push({
      group: "国の値引き",
      label: "国の値引き",
      yen: -kwh * cfg.national.yen,
      detail: `${cfg.national.month}・${num(cfg.national.yen)}円×${num(kwh)}kWh`,
      sourceIds: cfg.national.sourceIds,
    });
  }
  return { rows, fuelMissing, fuelAvgMissing, fuelAvgShort };
}

export function lightCost(
  cfg: ElecConfig,
  p: LightPlan,
  c: ElecCond,
  hist?: ElecFuelHistory
): { rows: ElecRow[]; total: number; fuelMissing: boolean; fuelAvgMissing: boolean; fuelAvgShort?: string } {
  const rows: ElecRow[] = [];
  const kwh = Math.max(0, c.lightKwh);
  if (p.basePerKva !== undefined) {
    rows.push({ group: "基本料金", label: "基本料金", yen: p.basePerKva * c.lightKva, detail: `${num(p.basePerKva)}円×${num(c.lightKva)}kVA`, sourceIds: p.sourceIds });
  }
  if (p.minimum) {
    rows.push({ group: "基本料金", label: `最低料金（${p.minimum.kwh}kWhまで）`, yen: p.minimum.yen, sourceIds: p.sourceIds });
  }
  const from = p.minimum?.kwh ?? 0;
  rows.push({ group: "電力量料金", label: "電力量料金", yen: tierYen(p.tiers, kwh, from), detail: `${num(kwh)}kWh`, sourceIds: p.sourceIds });
  rows.push(...extraRows(p.extras, kwh, c.lightKva, "kVA"));
  const common = commonRows(cfg, p.fuel, kwh, c, hist);
  rows.push(...common.rows);
  const total = rows.reduce((s, r) => s + r.yen, 0);
  return { rows, total, fuelMissing: common.fuelMissing, fuelAvgMissing: common.fuelAvgMissing, fuelAvgShort: common.fuelAvgShort };
}

export function powerCost(
  cfg: ElecConfig,
  p: PowerPlan,
  c: ElecCond,
  hist?: ElecFuelHistory
): { rows: ElecRow[]; total: number; fuelMissing: boolean; fuelAvgMissing: boolean; fuelAvgShort?: string } {
  const kwh = Math.max(0, c.powerKwh);
  const unit = c.season === "summer" ? p.summer : p.other;
  const rows: ElecRow[] = [
    { group: "基本料金", label: "基本料金", yen: p.basePerKw * c.powerKw, detail: `${num(p.basePerKw)}円×${num(c.powerKw)}kW`, sourceIds: p.sourceIds },
    {
      group: "電力量料金",
      label: `電力量料金（${c.season === "summer" ? "夏季" : "その他季"}）`,
      yen: unit * kwh,
      detail: `${num(unit)}円×${num(kwh)}kWh`,
      sourceIds: p.sourceIds,
    },
    ...extraRows(p.extras, kwh, c.powerKw, "kW"),
  ];
  const common = commonRows(cfg, p.fuel, kwh, c, hist);
  rows.push(...common.rows);
  return { rows, total: rows.reduce((s, r) => s + r.yen, 0), fuelMissing: common.fuelMissing, fuelAvgMissing: common.fuelAvgMissing, fuelAvgShort: common.fuelAvgShort };
}

/** 大手電力（そのエリアの規制料金）の会社 */
export function utilityFor(cfg: ElecConfig, area: AreaId): ElecOffering | undefined {
  return cfg.offerings.find((o) => o.utility && o.areas[area]);
}

/** 今の契約の選び方：会社とプラン（電灯）。manual は請求額を入れて比べる */
export type CurrentSel = { kind: "plan"; offeringId: string; planId: string } | { kind: "manual" };

export interface CurrentOption {
  /** 会社の id（「ほかの会社」は "other"）と名前 */
  companyId: string;
  company: string;
  /** プランの名前だけ（会社名なし） */
  plan: string;
  /** 大手電力（そのエリアの電力会社）か */
  utility: boolean;
  segment: PlanSegment;
  status: PlanStatus;
  /** calc＝料金表で計算、bill＝請求額を入れてくらべる */
  mode: "calc" | "bill";
  /** 請求額でくらべる理由（名前だけのプラン） */
  reason?: string;
  value: string;
  label: string;
  sel: CurrentSel;
}

/** 今の契約の選択肢（大手電力を先に、そのあと商材の会社） */
export function currentOptions(cfg: ElecConfig, area: AreaId): CurrentOption[] {
  // 並び：そのエリアの電力会社 → ほかの新電力（今の契約として選ぶだけ） → 商材の会社
  const rank = (o: ElecOffering) => (o.utility ? 0 : o.currentOnly ? 1 : 2);
  const list = [...cfg.offerings].sort((a, b) => rank(a) - rank(b));
  const out: CurrentOption[] = [];
  for (const o of list) {
    const t = o.areas[area];
    if (!t) continue;
    const base = { companyId: o.id, company: o.name, utility: !!o.utility };
    for (const p of t.light ?? []) {
      out.push({
        ...base,
        plan: p.name,
        segment: p.segment ?? "both",
        status: p.status ?? "open",
        mode: "calc",
        value: `${o.id}:${p.id}`,
        label: `${o.name}・${p.name}`,
        sel: { kind: "plan", offeringId: o.id, planId: p.id },
      });
    }
    // 動力だけの契約（電灯のない店・動力の検針票だけを比べるとき）。電灯のプランがある会社でも選べる
    if (t.power) {
      out.push({
        ...base,
        plan: `${t.power.name}（動力だけ）`,
        segment: t.power.segment ?? "both",
        status: "open",
        mode: "calc",
        value: `${o.id}:power`,
        label: `${o.name}・${t.power.name}（動力だけ）`,
        sel: { kind: "plan", offeringId: o.id, planId: "" },
      });
    }
    for (const p of t.listed ?? []) {
      out.push({
        ...base,
        plan: p.name,
        segment: p.segment,
        status: p.status,
        mode: "bill",
        reason: p.reason,
        value: `${o.id}:listed:${p.id}`,
        label: `${o.name}・${p.name}`,
        sel: { kind: "manual" },
      });
    }
  }
  out.push({
    companyId: "other",
    company: "ほかの会社",
    plan: "ほかの会社・ここにないプラン",
    utility: false,
    segment: "both",
    status: "open",
    mode: "bill",
    value: "manual",
    label: "ほかの会社（請求額で比べる）",
    sel: { kind: "manual" },
  });
  return out;
}

/** 選ぶ画面の会社の並び（そのエリアの電力会社 → 商材の会社 → ほかの会社）。plans は今のプラン → 受付が終わったプランの順 */
export interface CurrentCompany {
  id: string;
  name: string;
  utility: boolean;
  open: CurrentOption[];
  closed: CurrentOption[];
}
export function currentCompanies(options: CurrentOption[]): CurrentCompany[] {
  const out: CurrentCompany[] = [];
  for (const o of options) {
    let c = out.find((x) => x.id === o.companyId);
    if (!c) {
      c = { id: o.companyId, name: o.company, utility: o.utility, open: [], closed: [] };
      out.push(c);
    }
    (o.status === "closed" ? c.closed : c.open).push(o);
  }
  return out;
}

/** エリアと契約の大きさから、今の契約の最初の選択（大手電力の使えるプラン） */
export function defaultCurrent(cfg: ElecConfig, area: AreaId, kva: number): CurrentSel {
  const u = utilityFor(cfg, area);
  const plans = u?.areas[area]?.light ?? [];
  const p = plans.find((x) => lightEligible(x, kva) && x.status !== "closed") ?? plans.find((x) => lightEligible(x, kva)) ?? plans[0];
  return u && p ? { kind: "plan", offeringId: u.id, planId: p.id } : { kind: "manual" };
}

function lightPart(cfg: ElecConfig, o: ElecOffering, p: LightPlan, c: ElecCond, kept: boolean): ElecPart {
  const r = lightCost(cfg, p, c, p.ownFuel ? undefined : cfg.fuelHistory?.[o.id]?.[c.area]);
  return {
    part: "電灯",
    company: o.name,
    plan: p.name,
    kept,
    rows: r.rows,
    total: r.total,
    fuelMissing: r.fuelMissing,
    fuelAvgMissing: r.fuelAvgMissing,
    fuelAvgShort: r.fuelAvgShort,
    outOfRange: !lightEligible(p, c.lightKva),
  };
}
function powerPart(cfg: ElecConfig, o: ElecOffering, p: PowerPlan, c: ElecCond, kept: boolean): ElecPart {
  const r = powerCost(cfg, p, c, p.ownFuel ? undefined : cfg.fuelHistory?.[o.id]?.[c.area]);
  return { part: "動力", company: o.name, plan: p.name, kept, rows: r.rows, total: r.total, fuelMissing: r.fuelMissing, fuelAvgMissing: r.fuelAvgMissing, fuelAvgShort: r.fuelAvgShort, outOfRange: false };
}

/** 今の契約の電灯・動力の部分（請求額で比べるときは、大手電力の料金で計算した部分） */
function currentParts(cfg: ElecConfig, sel: CurrentSel, c: ElecCond): ElecPart[] {
  const util = utilityFor(cfg, c.area);
  const parts: ElecPart[] = [];
  const o = sel.kind === "plan" ? cfg.offerings.find((x) => x.id === sel.offeringId) : undefined;
  const t = o?.areas[c.area];
  if (needLight(c)) {
    const p = sel.kind === "plan" ? t?.light?.find((x) => x.id === sel.planId) : undefined;
    if (o && p) parts.push(lightPart(cfg, o, p, c, false));
    else if (util) {
      const up = util.areas[c.area]?.light?.find((x) => lightEligible(x, c.lightKva)) ?? util.areas[c.area]?.light?.[0];
      if (up) parts.push(lightPart(cfg, util, up, c, false));
    }
  }
  if (needPower(c)) {
    if (o && t?.power) parts.push(powerPart(cfg, o, t.power, c, false));
    else if (util?.areas[c.area]?.power) parts.push(powerPart(cfg, util, util.areas[c.area]!.power!, c, false));
  }
  return parts;
}

export function calcCurrent(cfg: ElecConfig, sel: CurrentSel, c: ElecCond, bill: number): ElecResult {
  const parts = currentParts(cfg, sel, c);
  const computed = floorYen(parts.reduce((s, p) => s + p.total, 0));
  const name = sel.kind === "plan" ? (cfg.offerings.find((o) => o.id === sel.offeringId)?.name ?? "今の契約") : "今の契約（請求額）";
  return {
    offeringId: "current",
    name,
    available: true,
    parts: sel.kind === "manual" ? [] : parts,
    monthly: sel.kind === "manual" ? Math.max(0, Math.floor(bill)) : Math.max(0, computed),
    initialTotal: 0,
  };
}

/** 今の契約の料金表で計算した額（検算用。請求額で比べるときも、大手電力の料金で出す） */
export function computedCurrent(cfg: ElecConfig, sel: CurrentSel, c: ElecCond): number {
  return Math.max(0, floorYen(currentParts(cfg, sel, c).reduce((s, p) => s + p.total, 0)));
}

function missing(o: ElecOffering, part: "電灯" | "動力"): ElecResult {
  return {
    offeringId: o.id,
    name: o.name,
    available: false,
    reason: `この商材に${part}がなく、今の${part}の料金表もないので同じ条件で比べられません`,
    parts: [],
    monthly: 0,
    initialTotal: 0,
  };
}

function noSegment(o: ElecOffering, pick: SegmentPick | undefined): ElecResult {
  return {
    offeringId: o.id,
    name: o.name,
    available: false,
    reason: `この条件で使える${pick === "biz" ? "法人向け" : "個人向け"}のプランがありません`,
    parts: [],
    monthly: 0,
    initialTotal: 0,
  };
}

/**
 * 商材の料金。電灯は使えるプランのうち、この条件で安いほうで計算する。
 * 商材に電灯（動力）がないときは、その部分は今の契約のまま（kept）にして足す＝同じ条件で比べる。
 */
export function calcOffering(cfg: ElecConfig, o: ElecOffering, sel: CurrentSel, c: ElecCond): ElecResult {
  const t = o.areas[c.area];
  const cur = currentParts(cfg, sel, c);
  const allPower = t ? [...(t.power ? [t.power] : []), ...(t.powerAlt ?? [])] : [];
  const fits = allPower.filter((p) => usable(p, c.segment));
  // 動力：電灯と同じ向き（個人・法人）のプランがあればそれと組にする。なければ、個人向けと法人向けを混ぜない範囲で使えるもののうち安いほう
  const powerFor = (lightSeg: PlanSegment | null): ElecPart | null => {
    const same = lightSeg ? fits.filter((p) => (p.segment ?? "both") === lightSeg) : fits;
    const powers = same.length ? same : fits.filter((p) => !lightSeg || lightSeg === "both" || (p.segment ?? "both") === "both");
    return powers.length ? powers.map((p) => powerPart(cfg, o, p, c, false)).sort((a, b) => a.total - b.total)[0] : null;
  };
  // 電灯のプランごとに、組にする動力と合わせた合計を出して、安い組を選ぶ
  let light: ElecPart | null = null;
  let power: ElecPart | null = null;
  if (needLight(c)) {
    const all = (t?.light ?? []).filter((p) => lightEligible(p, c.lightKva) && p.status !== "closed");
    const plans = all.filter((p) => usable(p, c.segment));
    if (!plans.length && all.length) return noSegment(o, c.segment);
    const combos = plans
      .map((p) => {
        const lp = lightPart(cfg, o, p, c, false);
        const pp = needPower(c) ? powerFor(p.segment ?? "both") : null;
        // 動力が今の契約のままになる組は、今の動力の額で比べる
        const keep = needPower(c) && !pp ? (cur.find((x) => x.part === "動力")?.total ?? 0) : 0;
        return { lp, pp, total: lp.total + (pp?.total ?? keep) };
      })
      .sort((a, b) => a.total - b.total);
    if (combos.length) {
      light = combos[0].lp;
      power = combos[0].pp;
    } else if (needPower(c)) power = powerFor(null);
  } else if (needPower(c)) power = powerFor(null);

  const parts: ElecPart[] = [];
  let covers = 0;
  if (needLight(c)) {
    if (light) {
      parts.push(light);
      covers++;
    } else {
      const keep = cur.find((p) => p.part === "電灯");
      if (!keep) return missing(o, "電灯");
      parts.push({ ...keep, kept: true });
    }
  }
  if (needPower(c)) {
    if (allPower.some((p) => !p.pickOnly) && !power && covers === 0) return noSegment(o, c.segment);
    if (power) {
      parts.push(power);
      covers++;
    } else {
      const keep = cur.find((p) => p.part === "動力");
      if (!keep) return missing(o, "動力");
      parts.push({ ...keep, kept: true });
    }
  }
  const initialTotal = covers > 0 ? (t?.initial ?? o.initial ?? []).reduce((s, x) => s + x.yen, 0) : 0;
  if (covers === 0) {
    const has = t ? [t.light?.length ? "電灯" : "", t.power ? "動力" : ""].filter(Boolean).join("・") : "";
    return {
      offeringId: o.id,
      name: o.name,
      available: false,
      reason: !t ? "このエリアでは使えません" : has ? `この条件では使えません（${has}だけ・契約の大きさの条件あり）` : "この条件では使えません",
      parts: [],
      monthly: 0,
      initialTotal: 0,
    };
  }
  return { offeringId: o.id, name: o.name, available: true, parts, monthly: Math.max(0, floorYen(parts.reduce((s, p) => s + p.total, 0))), initialTotal };
}

/** 内訳をまとめる（基本料金・電力量料金・調整額・再エネ賦課金・国の値引き） */
/** 単価の月の文（「2027年1月分（2026年12月使用分）」など）から、はじめの「◯年◯月」を "YYYY-MM" で。読めなければ null */
export function fuelMonthKey(month: string | undefined): string | null {
  const m = /(\d{4})年(\d{1,2})月/.exec(month ?? "");
  return m ? `${m[1]}-${m[2].padStart(2, "0")}` : null;
}

const monthLabel = (key: string) => `${Number(key.slice(0, 4))}年${Number(key.slice(5))}月分`;

/**
 * 商材の調整額の単価の月が、今の契約の同じ部分（電灯・動力）の月とちがうときの注意の文。
 * 今の契約のまま計算した部分・調整額を含めないとき・月が読めないときは出さない。
 */
export function fuelMonthWarning(current: ElecResult, r: ElecResult): string | null {
  const diffs: { part: string; mine: string; theirs: string }[] = [];
  for (const p of r.parts) {
    if (p.kept) continue;
    const mine = fuelMonthKey(p.rows.find((x) => x.fuelMonth)?.fuelMonth);
    const cur = current.parts.find((x) => x.part === p.part);
    const theirs = fuelMonthKey(cur?.rows.find((x) => x.fuelMonth)?.fuelMonth);
    if (!mine || !theirs || mine === theirs) continue;
    diffs.push({ part: p.part, mine, theirs });
  }
  if (diffs.length === 0) return null;
  // 電灯と動力で月が同じなら1つにまとめる
  const same = diffs.every((d) => d.mine === diffs[0].mine && d.theirs === diffs[0].theirs);
  const body = same
    ? `この商材 ${monthLabel(diffs[0].mine)}・今 ${monthLabel(diffs[0].theirs)}`
    : diffs.map((d) => `${d.part}：この商材 ${monthLabel(d.mine)}・今 ${monthLabel(d.theirs)}`).join("／");
  return `調整額の月が今の契約とちがいます（${body}。新しい月は公式にまだ出ていません）`;
}

export function groupTotals(r: ElecResult): { group: ElecGroup; yen: number }[] {
  return ELEC_GROUPS.map((g) => ({ group: g, yen: floorYen(r.parts.flatMap((p) => p.rows).filter((x) => x.group === g).reduce((s, x) => s + x.yen, 0)) })).filter(
    (x) => x.yen !== 0 || x.group !== "国の値引き",
  );
}

/** 始める費用を月の差で取り戻せる月数 */
export function paybackMonths(initial: number, diff: number): number | null {
  return diff > 0 && initial > 0 ? Math.ceil(initial / diff) : null;
}

/** 確認日から何日たったか（今日を含めない） */
export function daysSince(date: string, today = new Date()): number {
  const d = new Date(`${date}T00:00:00+09:00`);
  return Math.floor((today.getTime() - d.getTime()) / 86_400_000);
}

/** 計算に使った出典の id（重なりなし） */
export function usedSourceIds(r: ElecResult): string[] {
  return [...new Set(r.parts.flatMap((p) => p.rows.flatMap((x) => x.sourceIds)))];
}

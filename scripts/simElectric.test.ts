/** 試算タブの電気：計算と、単価の設定ファイル（src/data/simElectricTariffs.ts）の決まり、種類の分け方を確かめる */
import { readdirSync } from "node:fs";
import { PRODUCT_MASTER } from "../src/data/productMaster.ts";
import { SIM_CATEGORIES } from "../src/data/simCategories.ts";
import { ELEC_CONFIG } from "../src/data/simElectricTariffs.ts";
import { AREAS, type ElecConfig, type ElecOffering } from "../src/data/simElectricTypes.ts";
import {
  calcCurrent,
  calcOffering,
  computedCurrent,
  currentCompanies,
  currentOptions,
  daysSince,
  defaultCurrent,
  groupTotals,
  lightCost,
  paybackMonths,
  fuelMonthKey,
  fuelMonthWarning,
  fuelAverage,
  fuelAverageLabel,
  powerCost,
  segmentOk,
  tierYen,
  type ElecCond,
} from "../src/lib/simElectric.ts";

let passed = 0;
let failed = 0;
function ok(cond: boolean, label: string) {
  if (cond) passed++;
  else {
    failed++;
    console.error("NG:", label);
  }
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

// ── 計算（作りものの単価で） ──
{
  ok(near(tierYen([{ upTo: 120, yen: 30 }, { upTo: 300, yen: 36 }, { upTo: null, yen: 40 }], 400), 120 * 30 + 180 * 36 + 100 * 40), "段ごとの単価");
  ok(near(tierYen([{ upTo: 120, yen: 20 }, { upTo: null, yen: 25 }], 100, 15), 85 * 20), "最低料金のあとから段を当てる");
  ok(near(tierYen([{ upTo: 120, yen: 20 }, { upTo: null, yen: 25 }], 10, 15), 0), "最低料金の量より少ないときは0");

  const util: ElecOffering = {
    id: "u",
    name: "大手",
    utility: true,
    productIds: [],
    areas: {
      tokyo: {
        light: [
          { id: "b", name: "従量電灯B", kva: { max: 6 }, basePerKva: 300, tiers: [{ upTo: 120, yen: 30 }, { upTo: null, yen: 40 }], fuel: { label: "燃料費調整額", month: "1月分", yen: -2, sourceIds: ["s"] }, sourceIds: ["s"] },
          { id: "c", name: "従量電灯C", kva: { min: 6 }, basePerKva: 310, tiers: [{ upTo: null, yen: 35 }], fuel: null, sourceIds: ["s"] },
        ],
        power: { id: "p", name: "低圧電力", basePerKw: 1000, summer: 20, other: 18, summerMonths: "7月〜9月", fuel: { label: "燃料費調整額", month: "1月分", yen: -2, sourceIds: ["s"] }, sourceIds: ["s"] },
      },
    },
    notes: [],
    excluded: [],
  };
  const prod: ElecOffering = {
    id: "x",
    name: "商材",
    productIds: ["prod-x"],
    areas: {
      tokyo: {
        light: [
          { id: "s1", name: "高いほう", basePerKva: 400, tiers: [{ upTo: null, yen: 40 }], fuel: null, sourceIds: ["s"] },
          { id: "s2", name: "安いほう", basePerKva: 0, tiers: [{ upTo: null, yen: 30 }], extras: [{ label: "その他調整額", per: "kwh", yen: 1, group: "調整額", note: "容量拠出金相当額", sourceIds: ["s"] }], fuel: { label: "燃料費調整額", month: "1月分", yen: 5, sourceIds: ["s"] }, sourceIds: ["s"] },
        ],
      },
    },
    initial: [{ label: "事務手数料", yen: 3000, sourceIds: ["s"] }],
    notes: [],
    excluded: [],
  };
  const cfg: ElecConfig = {
    levy: { yen: 4, period: "x", sourceIds: ["s"] },
    national: { month: "1月分", yen: 1, note: "", sourceIds: ["s"] },
    sources: [{ id: "s", label: "s", url: "https://example.jp/", checkedDate: "2026-12-15" }],
    offerings: [util, prod],
  };
  const c: ElecCond = { area: "tokyo", lightKwh: 200, lightKva: 4, powerKw: 5, powerKwh: 100, season: "other", fuel: true, national: false };
  const sel = defaultCurrent(cfg, "tokyo", 4);
  ok(sel.kind === "plan" && sel.planId === "b", "4kVAなら従量電灯B");
  ok(defaultCurrent(cfg, "tokyo", 8).kind === "plan" && (defaultCurrent(cfg, "tokyo", 8) as { planId: string }).planId === "c", "8kVAなら従量電灯C");
  const lightB = 300 * 4 + 120 * 30 + 80 * 40 - 2 * 200 + 4 * 200;
  ok(near(lightCost(cfg, util.areas.tokyo!.light![0], c).total, lightB), "電灯の料金（基本＋段＋燃調＋賦課金）");
  const powerOther = 1000 * 5 + 18 * 100 - 2 * 100 + 4 * 100;
  ok(near(powerCost(cfg, util.areas.tokyo!.power!, c).total, powerOther), "動力の料金（その他季）");
  ok(near(powerCost(cfg, util.areas.tokyo!.power!, { ...c, season: "summer" }).total, powerOther + 2 * 100), "動力の夏季の単価");
  ok(near(lightCost(cfg, util.areas.tokyo!.light![0], { ...c, fuel: false }).total, lightB + 2 * 200), "燃料費調整を含めずに比べる");
  const cur = calcCurrent(cfg, sel, c, 0);
  ok(cur.monthly === Math.floor(lightB + powerOther), "今の契約＝電灯＋動力");
  const off = calcOffering(cfg, prod, sel, c);
  const prodLight = 30 * 200 + 1 * 200 + 5 * 200 + 4 * 200;
  ok(off.available && off.parts[0].plan === "安いほう", "商材は使えるプランのうち安いほう");
  ok(off.parts[1]?.kept === true && off.parts[1].part === "動力", "商材にない動力は今のまま");
  ok(off.monthly === Math.floor(prodLight + powerOther), "商材の合計＝商材の電灯＋今の動力");
  ok(off.initialTotal === 3000, "初期費用");
  const curN = calcCurrent(cfg, sel, { ...c, national: true }, 0);
  const offN = calcOffering(cfg, prod, sel, { ...c, national: true });
  ok(cur.monthly - curN.monthly === 300 && off.monthly - offN.monthly === 300, "国の値引きは両方に同じく当てる");
  ok(groupTotals(off).find((g) => g.group === "調整額")!.yen === Math.floor(200 + 5 * 200 - 2 * 100), "内訳の調整額");
  ok(calcCurrent(cfg, { kind: "manual" }, c, 12345).monthly === 12345, "請求額で比べる");
  ok(computedCurrent(cfg, { kind: "manual" }, c) === cur.monthly, "請求額のときの参考は大手電力の料金表");
  ok(!calcOffering(cfg, prod, sel, { ...c, area: "kyushu" }).available, "エリアにない商材は使えない");
  ok(!calcOffering(cfg, prod, sel, { ...c, lightKwh: 0, lightKva: 0 }).available, "動力だけの条件で電灯だけの商材は使えない");
  ok(paybackMonths(3000, 700) === 5 && paybackMonths(3000, 0) === null && paybackMonths(0, 500) === null, "回収の月数");
  ok(daysSince("2026-10-16", new Date("2026-12-15T12:00:00+09:00")) === 60, "確認日からの日数");
}

// ── 単価の設定ファイルの決まり ──
{
  const cfg = ELEC_CONFIG;
  const ids = cfg.sources.map((s) => s.id);
  ok(new Set(ids).size === ids.length, "出典の id が重ならない");
  for (const s of cfg.sources) {
    ok(/^https:\/\//.test(s.url), `出典は https：${s.id}`);
    ok(!/google\.|yahoo\.co\.jp\/search|bing\.com|duckduckgo/.test(s.url), `出典は検索ページではない：${s.id}`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.checkedDate), `確認日の形：${s.id}`);
  }
  const used = new Set<string>();
  const use = (list: string[], where: string) => {
    ok(list.length > 0, `出典がある：${where}`);
    for (const id of list) {
      used.add(id);
      ok(ids.includes(id), `出典の id がある：${where}（${id}）`);
    }
  };
  use(cfg.levy.sourceIds, "再エネ賦課金");
  ok(cfg.levy.yen > 0 && cfg.levy.yen < 10, "再エネ賦課金の単価");
  if (cfg.national) {
    use(cfg.national.sourceIds, "国の値引き");
    ok(cfg.national.yen > 0 && cfg.national.yen < 10 && !!cfg.national.month, "国の値引きの単価と月");
  }
  const banned = /準備中|一番安い|業界最|圧倒的|必ず安く|No\.1/;
  const offIds = cfg.offerings.map((o) => o.id);
  ok(new Set(offIds).size === offIds.length, "会社の id が重ならない");
  for (const o of cfg.offerings) {
    for (const t of [...o.notes, ...o.excluded]) ok(!banned.test(t), `言ってはいけない言葉がない：${o.id}`);
    for (const pid of o.productIds) ok(PRODUCT_MASTER.some((p) => p.id === pid), `商材の id がある：${o.id} ${pid}`);
    ok(o.utility || o.currentOnly ? o.productIds.length === 0 : o.productIds.length > 0, `大手電力・今の契約だけの会社は商材なし・商材は id あり：${o.id}`);
    for (const x of o.initial ?? []) use(x.sourceIds, `${o.id} の初期費用`);
    for (const [area, t] of Object.entries(o.areas)) {
      ok(AREAS.some((a) => a.id === area), `エリアの id：${o.id} ${area}`);
      for (const x of t?.initial ?? []) use(x.sourceIds, `${o.id} ${area} の初期費用`);
      for (const p of t?.light ?? []) {
        const w = `${o.id} ${area} ${p.id}`;
        use(p.sourceIds, w);
        ok(p.tiers.length > 0 && p.tiers.at(-1)!.upTo === null, `段の最後は上限なし：${w}`);
        ok(p.tiers.every((x, i) => i === 0 || (p.tiers[i - 1].upTo ?? Infinity) < (x.upTo ?? Infinity)), `段は小さい順：${w}`);
        ok(p.tiers.every((x) => x.yen > 0 && x.yen < 100), `電力量料金の単価：${w}`);
        ok(p.basePerKva === undefined || (p.basePerKva >= 0 && p.basePerKva < 2000), `基本料金：${w}`);
        ok(!p.minimum || (p.minimum.yen > 0 && p.minimum.kwh > 0), `最低料金：${w}`);
        ok(p.basePerKva !== undefined || !!p.minimum || p.tiers.length > 0, `基本の形：${w}`);
        for (const x of p.extras ?? []) {
          use(x.sourceIds, `${w} ${x.label}`);
          ok(x.note.length >= 6, `中身の説明がある：${w} ${x.label}`);
        }
        if (p.fuel) {
          use(p.fuel.sourceIds, `${w} 燃料費調整`);
          ok(!!p.fuel.month && Math.abs(p.fuel.yen) < 40, `燃料費調整の月と単価：${w}`);
        }
      }
      const pw = t?.power;
      if (pw) {
        const w = `${o.id} ${area} 動力`;
        use(pw.sourceIds, w);
        ok(pw.basePerKw > 0 && pw.basePerKw < 3000, `動力の基本料金：${w}`);
        ok(pw.summer > 0 && pw.other > 0 && pw.summer < 100 && pw.other < 100, `動力の単価：${w}`);
        ok(!!pw.summerMonths, `夏季の月：${w}`);
        for (const x of pw.extras ?? []) {
          use(x.sourceIds, `${w} ${x.label}`);
          ok(x.note.length >= 6, `中身の説明がある：${w} ${x.label}`);
        }
        if (pw.fuel) {
          use(pw.fuel.sourceIds, `${w} 燃料費調整`);
          ok(!!pw.fuel.month && Math.abs(pw.fuel.yen) < 40, `燃料費調整の月と単価：${w}`);
        }
      }
      for (const ap of t.powerAlt ?? []) {
        use(ap.sourceIds, `${o.name} ${area} ${ap.name}`);
        ok(ap.basePerKw >= 0 && ap.summer > 0 && ap.other > 0, `動力のほかのプランの単価：${o.name} ${area} ${ap.name}`);
        for (const x of ap.extras ?? []) use(x.sourceIds, `${ap.name} ${x.label}`);
        if (ap.fuel) use(ap.fuel.sourceIds, `${ap.name} 調整額`);
      }
      // 名前だけのプラン（請求額で比べる）：名前・理由・出典がある
      for (const lp of t.listed ?? []) {
        use(lp.sourceIds, `${o.name} ${area} ${lp.name}`);
        ok(lp.name.length > 0 && lp.reason.length >= 4 && lp.sourceIds.length > 0, `名前だけのプランに名前・理由・出典がある：${o.name} ${lp.name}`);
      }
    }
  }
  for (const [oid, byArea] of Object.entries(cfg.fuelHistory ?? {})) {
    for (const [area, h] of Object.entries(byArea)) if (h) use(h.sourceIds, `${oid} ${area} 月ごとの調整額`);
  }
  for (const id of ids) ok(used.has(id), `使っていない出典がない：${id}`);

  // 9エリアに大手電力の電灯（小さい契約と大きい契約）と動力がある
  // 公式ページが開けず、大手電力の料金表をまだ入れられていないエリア（請求額で比べる）
  const NO_UTILITY = ["tokyo", "kansai"];
  for (const a of AREAS) {
    const u = cfg.offerings.find((o) => o.utility && o.areas[a.id]);
    if (NO_UTILITY.includes(a.id)) {
      ok(!u && defaultCurrent(cfg, a.id, 4).kind === "manual", `料金表のないエリアは請求額で比べる：${a.label}`);
      continue;
    }
    ok(!!u, `大手電力がある：${a.label}`);
    const t = u?.areas[a.id];
    ok(!!t?.light?.some((p) => (p.kva?.max ?? 99) <= 6) && !!t?.light?.some((p) => (p.kva?.min ?? 0) >= 6), `電灯の小さい契約と大きい契約：${a.label}`);
    ok(!!t?.power, `動力：${a.label}`);
    // どのエリアでも、ふつうの条件で計算できる
    for (const kva of [4, 10]) {
      const c: ElecCond = { area: a.id, lightKwh: 400, lightKva: kva, powerKw: 8, powerKwh: 500, season: "other", fuel: true, national: true };
      const sel = defaultCurrent(cfg, a.id, kva);
      const cur = calcCurrent(cfg, sel, c, 0);
      ok(cur.monthly > 3000 && cur.monthly < 200000 && cur.parts.length === 2, `今の契約を計算できる：${a.label} ${kva}kVA（${cur.monthly}円）`);
      for (const o of cfg.offerings.filter((x) => !x.utility && !x.currentOnly)) {
        const r = calcOffering(cfg, o, sel, c);
        ok(!r.available || (Number.isFinite(r.monthly) && r.monthly > 0), `商材を計算できる：${a.label} ${o.id}`);
      }
    }
    ok(currentOptions(cfg, a.id).at(-1)?.value === "manual", `今の契約の選択肢：${a.label}`);
  }
}

// ── 種類の分け方 ──
{
  const all = SIM_CATEGORIES.flatMap((c) => c.productIds);
  ok(new Set(all).size === all.length, "商材は1つの種類にだけ入る");
  for (const id of all) ok(PRODUCT_MASTER.some((p) => p.id === id), `種類の商材の id がある：${id}`);
  const files = readdirSync(new URL("../src/data/simModels/", import.meta.url)).filter((f) => f.endsWith(".ts")).map((f) => f.replace(/\.ts$/, ""));
  const generic = SIM_CATEGORIES.filter((c) => c.kind === "generic").flatMap((c) => c.productIds);
  for (const f of files) ok(generic.includes(f), `料金データはどれかの種類に入る：${f}`);
  for (const id of generic) ok(files.includes(id), `種類の商材に料金データがある：${id}`);
  const elec = SIM_CATEGORIES.filter((c) => c.kind === "electric").flatMap((c) => c.productIds);
  for (const id of elec) {
    ok(!files.includes(id), `電気の商材は設定ファイルだけ：${id}`);
    ok(ELEC_CONFIG.offerings.some((o) => o.productIds.includes(id)), `電気の商材に単価がある：${id}`);
  }
}

// 調整額の単価の月がそろっていないときの注意
ok(fuelMonthKey("2027年1月分（2026年12月使用分）") === "2027-01", "月の文の先頭の年月を読む");
ok(fuelMonthKey("2026年11月分（11月の検針日から）") === "2026-11", "1けたの月も読む");
ok(fuelMonthKey("") === null, "空は読めない");
{
  const row = (m?: string) => ({ group: "調整額" as const, label: "調整", yen: 1, fuelMonth: m, sourceIds: [] });
  const part = (p: "電灯" | "動力", m?: string, kept = false) => ({ part: p, company: "", plan: "", kept, rows: [row(m)], total: 0, fuelMissing: false, outOfRange: false });
  const res = (parts: unknown[]) => ({ offeringId: "x", name: "x", available: true, parts, monthly: 0, initialTotal: 0 }) as never;
  const cur = res([part("電灯", "2027年1月分"), part("動力", "2027年1月分")]);
  ok(fuelMonthWarning(cur, res([part("電灯", "2027年1月検針分"), part("動力", "2027年1月分", true)])) === null, "同じ月・今のままの部分は注意なし");
  const w = fuelMonthWarning(cur, res([part("電灯", "2026年12月分"), part("動力", "2027年1月分")])) ?? "";
  ok(w.includes("この商材 2026年12月分・今 2027年1月分") && !w.includes("動力"), "ちがう部分だけ注意に書く");
  const w2 = fuelMonthWarning(cur, res([part("電灯", "2026年12月分"), part("動力", "2026年12月分")])) ?? "";
  ok(w2 === "調整額の月が今の契約とちがいます（この商材 2026年12月分・今 2027年1月分。新しい月は公式にまだ出ていません）", "電灯と動力が同じ月なら1つにまとめる");
  const w3 = fuelMonthWarning(cur, res([part("電灯", "2026年12月分"), part("動力", "2026年11月分")])) ?? "";
  ok(w3.includes("電灯：この商材 2026年12月分") && w3.includes("動力：この商材 2026年11月分"), "月がちがえば部分ごとに書く");
  ok(fuelMonthWarning(cur, res([part("電灯", undefined)])) === null, "調整額を含めないときは注意なし");
}

// 公式の料金シミュレーションと同じ額になるか（ずれの見張り）。
// アルカナエナジーの公式の料金シミュレーション（https://arcana-energy.co.jp/estimate、2026-12-17 に確認）：
// 個人・アルカナおうちでんき・400kWh の「最新 2027年1月」の税込は 九州 17,180円・北海道 19,824円。
// 公式の額は国の値引き（1.0円/kWh）を引いたあとなので、国の値引きを含めて比べる。単価を直したらここも公式で確かめ直す。
{
  const arcana = ELEC_CONFIG.offerings.find((o) => o.id === "arcana");
  ok(!!arcana, "アルカナがある");
  if (arcana) {
    for (const [area, yen] of [["kyushu", 17180], ["hokkaido", 19824]] as const) {
      const cond = { area, lightKwh: 400, lightKva: 6, powerKw: 0, powerKwh: 0, season: "other", fuel: true, national: true } as const;
      const r = calcOffering(ELEC_CONFIG, arcana, defaultCurrent(ELEC_CONFIG, area, 6), cond);
      ok(r.monthly === yen, `アルカナの公式の試算と同じ額：${area} ${r.monthly} = ${yen}`);
    }
  }
}

// ドコモでんきの公式の料金シミュレーション（https://denki.docomo.ne.jp/plan/simulator-simple/、ENECHANGE の計算。2026-12-17 に確認）：
// 九州・九州電力 従量電灯B 40A の1月の推計 458.984375kWh で、九州電力は基本料金 1,766.76円・電力量料金 10,788.44922円・
// 燃料費等調整額 890.42969円（1.94円/kWh）・再エネ賦課金 1,918円、合計 15,363円。ドコモでんき Mプランも基本料金・電力量料金は同じ。
// 公式の試算の燃料費等調整額は 2026年12月分（2.84円/kWh）で、2027年1月検針分からの電力市場連動単価が入っていないため、
// 調整額だけは比べない（アプリは公式の単価表の2027年1月検針分を使う）。
{
  const kwh = 458.984375;
  const cond = { area: "kyushu", lightKwh: kwh, lightKva: 4, powerKw: 0, powerKwh: 0, season: "other", fuel: true, national: false } as const;
  const sel = defaultCurrent(ELEC_CONFIG, "kyushu", 4);
  const cur = calcCurrent(ELEC_CONFIG, sel, cond, 0);
  ok(cur.monthly === 15363, `九州電力 従量電灯B がドコモでんきの公式の試算と同じ額：${cur.monthly} = 15363`);
  const docomo = ELEC_CONFIG.offerings.find((o) => o.id === "docomo");
  ok(!!docomo, "ドコモでんきがある");
  if (docomo) {
    const rows = calcOffering(ELEC_CONFIG, docomo, sel, cond).parts.flatMap((p) => p.rows);
    const sum = (g: string) => rows.filter((x) => x.group === g).reduce((s, x) => s + x.yen, 0);
    ok(Math.abs(sum("基本料金") - 1766.76) < 0.01, `ドコモでんき Mプランの基本料金が公式の試算と同じ：${sum("基本料金")}`);
    ok(Math.abs(sum("電力量料金") - 10788.44922) < 0.01, `ドコモでんき Mプランの電力量料金が公式の試算と同じ：${sum("電力量料金")}`);
    ok(sum("再エネ賦課金") === 1918, `再エネ賦課金は1円未満を切り捨てる：${sum("再エネ賦課金")}`);
  }
}

// 調整額の「過去12か月」（月ごとの単価 src/data/simElectricFuelHistory.ts と平均の出し方）
{
  const m = (from: string, n: number, f: (i: number) => number) => {
    const out: Record<string, number> = {};
    let y = Number(from.slice(0, 4));
    let mo = Number(from.slice(5));
    for (let i = 0; i < n; i++) {
      out[`${y}-${String(mo).padStart(2, "0")}`] = f(i);
      mo++;
      if (mo === 13) {
        mo = 1;
        y++;
      }
    }
    return out;
  };
  const a = fuelAverage({ months: m("2025-12", 14, (i) => i), sourceIds: [] });
  ok(!!a && a.from === "2026-02" && a.to === "2027-01" && a.months.length === 12 && !a.short, "最後の月から12か月を使う");
  ok(!!a && a.yen === 7.5, `12か月の平均（2〜13の平均 7.5）：${a?.yen}`);
  ok(fuelAverage({ months: m("2026-06", 6, () => 1), sourceIds: [] }) === null, "決まりの変わり目でもないのに12か月ないときは平均にしない");
  const gap = m("2026-01", 12, () => 1);
  delete gap["2026-05"];
  ok(fuelAverage({ months: gap, sourceIds: [] }) === null, "月が抜けているときは平均にしない");
  const sh = fuelAverage({ months: m("2026-01", 12, (i) => (i < 9 ? -7 : 3)), since: "2026-10", sourceIds: [] });
  ok(!!sh && sh.short && sh.months.length === 3 && sh.yen === 3, "決まりが変わった月より前は平均に入れない");
  ok(!!sh && fuelAverageLabel(sh).includes("3か月の平均") && fuelAverageLabel(sh).includes("2026年10月に決まりが変わった"), "短い平均の文");
  ok(!!a && fuelAverageLabel(a) === "2026年2月〜2027年1月分の平均", "12か月の平均の文");

  // 料金表の月ごとの単価：最新の月の単価が料金表の「今月」の単価と同じ（読みちがいの見張り）・12か月そろっている（決まりが変わった会社はその月から）
  const srcIds = new Set(ELEC_CONFIG.sources.map((x) => x.id));
  for (const o of ELEC_CONFIG.offerings) {
    for (const [area, t] of Object.entries(o.areas)) {
      const h = ELEC_CONFIG.fuelHistory?.[o.id]?.[area as keyof typeof o.areas];
      // 調整額の単価が会社の月ごとの単価とちがうプラン（ownFuel。上限のない自由料金など）は比べない
      const fuels = [...(t?.light ?? []).filter((p) => !p.ownFuel).map((p) => p.fuel), t?.power && !t.power.ownFuel ? t.power.fuel : null].filter((f) => !!f);
      if (!h && !fuels.length) continue;
      if (!h) {
        ok(false, `月ごとの単価がある：${o.id} ${area}`);
        continue;
      }
      const keys = Object.keys(h.months).sort();
      const last = keys[keys.length - 1];
      const lastKey = fuelMonthKey(fuels[0]?.month);
      ok(last === lastKey, `月ごとの単価の最後の月が料金表の月と同じ：${o.id} ${area} ${last} = ${lastKey}`);
      for (const f of fuels) ok(Math.abs(h.months[last] - f!.yen) < 0.0001, `最後の月の単価が料金表と同じ：${o.id} ${area} ${h.months[last]} = ${f!.yen}`);
      const avg = fuelAverage(h);
      ok(!!avg, `過去12か月の平均が出る：${o.id} ${area}`);
      if (avg && !h.since) ok(avg.months.length === 12, `12か月そろっている：${o.id} ${area}`);
      if (avg && h.since) ok(avg.from === h.since, `決まりが変わった月から平均する：${o.id} ${area}`);
      for (const id of h.sourceIds) ok(srcIds.has(id), `月ごとの単価の出典がある：${o.id} ${area} ${id}`);
      ok(h.sourceIds.length > 0, `月ごとの単価に出典がある：${o.id} ${area}`);
    }
  }

  // 計算：過去12か月にすると調整額の行が平均の単価になり、月の注意は出さない
  const arc = ELEC_CONFIG.offerings.find((o) => o.id === "arcana")!;
  const cond = { area: "kyushu", lightKwh: 400, lightKva: 6, powerKw: 0, powerKwh: 0, season: "other", fuel: true, national: false, fuelBasis: "avg12" } as const;
  const r = calcOffering(ELEC_CONFIG, arc, defaultCurrent(ELEC_CONFIG, "kyushu", 6), cond);
  const row = r.parts[0].rows.find((x) => x.group === "調整額");
  const want = fuelAverage(ELEC_CONFIG.fuelHistory!.arcana.kyushu)!.yen;
  ok(!!row && Math.abs(row.yen - 400 * want) < 0.001, `過去12か月の平均で計算：${row?.yen} = 400×${want}`);
  ok(!!row && !row.fuelMonth, "過去12か月のときは月の注意に使う月を持たない");
  const latest = calcOffering(ELEC_CONFIG, arc, defaultCurrent(ELEC_CONFIG, "kyushu", 6), { ...cond, fuelBasis: "latest" });
  ok(latest.monthly === 17580, `今月の単価は今までどおり：${latest.monthly}`);
}

// ── いまの契約を選ぶ：今のプラン・受付が終わったプラン・個人と法人・名前だけのプラン ──
{
  ok(segmentOk(undefined, "biz") && segmentOk("both", "home") && segmentOk("biz", "any") && !segmentOk("home", "biz") && !segmentOk("biz", "home"), "個人・法人のしぼりこみ");
  const opts = currentOptions(ELEC_CONFIG, "kyushu");
  const comps = currentCompanies(opts);
  ok(comps[0].id === "kyuden" && comps[0].utility && comps.at(-1)?.id === "other", "会社の並び：エリアの電力会社が先、ほかの会社が最後");
  ok(comps[0].open[0].plan === "従量電灯B" && comps[0].open[0].mode === "calc", "はじめは規制料金の従量電灯");
  const biz = opts.find((o) => o.value === "kyuden:kyuden-smartbusiness");
  ok(!!biz && biz.mode === "calc" && biz.sel.kind === "plan", "今のプラン（自由料金）は料金表で計算");
  ok(comps[0].closed.length > 0 && comps[0].closed.every((o) => o.status === "closed"), "受付が終わったプランは別にまとまる");
  const named = opts.find((o) => o.mode === "bill" && o.companyId === "kyuden");
  ok(!!named && named.sel.kind === "manual" && !!named.reason && named.value.startsWith("kyuden:listed:"), "名前だけのプランは請求額でくらべる");
  ok(new Set(opts.map((o) => o.value)).size === opts.length, "選ぶ値が重ならない");
  // はじめの選択は今までどおり規制料金（足したプランに変わらない）
  for (const a of AREAS) {
    const d = defaultCurrent(ELEC_CONFIG, a.id, 4);
    if (d.kind === "plan") ok(/juryo|dento|-b$|-a$/.test(d.planId) && !/smart|next|otoku|point|enetoku|yorisou/.test(d.planId), `はじめは規制料金：${a.label} ${d.planId}`);
  }
  // 自由料金を今の契約に選ぶと、その料金表で計算する（調整額は規制料金とちがう単価）
  const cond: ElecCond = { area: "kyushu", lightKwh: 400, lightKva: 8, powerKw: 0, powerKwh: 0, season: "other", fuel: true, national: false };
  const cur = calcCurrent(ELEC_CONFIG, biz!.sel, cond, 0);
  const want = Math.floor(441.69 * 8 + 23.93 * 400 + 2.92 * 400 + ELEC_CONFIG.levy.yen * 400 + 1e-6);
  ok(cur.parts[0].plan === "スマートビジネスプラン" && Math.abs(cur.monthly - want) <= 1, `スマートビジネスプランの計算：${cur.monthly} = ${want}`);
  const avg = calcCurrent(ELEC_CONFIG, biz!.sel, { ...cond, fuelBasis: "avg12" }, 0);
  ok(avg.parts[0].fuelAvgMissing === true && avg.monthly === cur.monthly, "調整額が別の単価のプランは、過去12か月を出せないので今月の単価");
  // 商材のくらべるプラン：個人向け・法人向けでしぼる
  const fake: ElecConfig = {
    ...ELEC_CONFIG,
    offerings: [
      ...ELEC_CONFIG.offerings.filter((o) => o.utility),
      {
        id: "p",
        name: "商材",
        productIds: [],
        areas: {
          kyushu: {
            light: [
              { id: "h", name: "個人", segment: "home", basePerKva: 100, tiers: [{ upTo: null, yen: 30 }], fuel: null, sourceIds: [] },
              { id: "b", name: "法人", segment: "biz", basePerKva: 100, tiers: [{ upTo: null, yen: 20 }], fuel: null, sourceIds: [] },
              { id: "old", name: "前の", status: "closed", basePerKva: 0, tiers: [{ upTo: null, yen: 1 }], fuel: null, sourceIds: [] },
            ],
          },
        },
        notes: [],
        excluded: [],
      },
      { id: "q", name: "個人だけ", productIds: [], areas: { kyushu: { light: [{ id: "h", name: "個人", segment: "home", basePerKva: 100, tiers: [{ upTo: null, yen: 30 }], fuel: null, sourceIds: [] }] } }, notes: [], excluded: [] },
    ],
  };
  const sel = defaultCurrent(fake, "kyushu", 8);
  const [pp, qq] = [fake.offerings.find((o) => o.id === "p")!, fake.offerings.find((o) => o.id === "q")!];
  ok(calcOffering(fake, pp, sel, { ...cond, fuel: false }).parts[0].plan === "法人", "おまかせは安いほう（受付が終わったプランは出さない）");
  ok(calcOffering(fake, pp, sel, { ...cond, fuel: false, segment: "home" }).parts[0].plan === "個人", "個人向けだけ");
  ok(calcOffering(fake, pp, sel, { ...cond, fuel: false, segment: "biz" }).parts[0].plan === "法人", "法人向けだけ");
  const none = calcOffering(fake, qq, sel, { ...cond, fuel: false, segment: "biz" });
  ok(!none.available && /法人向け/.test(none.reason ?? ""), "法人向けのない商材は、その向きではくらべない");
}

// ── 今の契約として選べるだけの会社（クラウドでんき・九州） ──
{
  const cloud = ELEC_CONFIG.offerings.find((o) => o.id === "haluene-cloud");
  ok(!!cloud && !!cloud.currentOnly && cloud.productIds.length === 0, "クラウドでんきは今の契約として選ぶだけ（商材ではない）");
  const comps = currentCompanies(currentOptions(ELEC_CONFIG, "kyushu"));
  ok(comps[0].id === "kyuden" && comps[1].id === "haluene-cloud", "会社の並び：電力会社 → ほかの新電力 → 商材の会社");
  const opts = currentOptions(ELEC_CONFIG, "kyushu");
  const jc = opts.find((o) => o.value === "haluene-cloud:haluene-cloud-office-jc")!;
  const pw = opts.find((o) => o.value === "haluene-cloud:power")!;
  ok(!!jc && !!pw && pw.plan.includes("動力だけ"), "電灯のプランと「動力だけ」を選べる");
  // 公式の約款の単価どおりに計算する（10kVA・533kWh、調整額と国の値引きは含めない）
  const c: ElecCond = { area: "kyushu", lightKwh: 533, lightKva: 10, powerKw: 0, powerKwh: 0, season: "other", fuel: false, national: false };
  const want = Math.floor(297 * 10 + 17.46 * 120 + 23.06 * 180 + 25.41 * 233 + 154 * 10 + ELEC_CONFIG.levy.yen * 533 + 1e-6);
  ok(Math.abs(calcCurrent(ELEC_CONFIG, jc.sel, c, 0).monthly - want) <= 1, `従量オフィスサポートプランJ（C）の計算：${want}`);
  const cp: ElecCond = { ...c, lightKwh: 0, lightKva: 0, powerKw: 15, powerKwh: 1711, season: "summer" };
  const r = calcCurrent(ELEC_CONFIG, pw.sel, cp, 0);
  const wantP = Math.floor(981.64 * 15 + 17.12 * 1711 + 154 * 15 + ELEC_CONFIG.levy.yen * 1711 + 1e-6);
  ok(r.parts.length === 1 && r.parts[0].company.startsWith("クラウドでんき") && Math.abs(r.monthly - wantP) <= 1, `動力プランJプラスの計算：${r.monthly} = ${wantP}`);
  // 過去12か月の平均は、公式の月ごとの電源調達調整費で出せる
  const avg = calcCurrent(ELEC_CONFIG, pw.sel, { ...cp, fuel: true, fuelBasis: "avg12" }, 0);
  ok(!avg.parts[0].fuelAvgMissing, "クラウドでんきの調整額は過去12か月の平均を出せる");
}

console.log(`simElectric: ${passed} OK、${failed} NG`);
if (failed > 0) process.exit(1);

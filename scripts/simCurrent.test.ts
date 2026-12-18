/** 試算タブの電気以外：「いまの契約」の一覧（src/data/simCurrent/<種類>.ts）と、商材のプランの名義の決まりを確かめる */
import { readdirSync } from "node:fs";
import { SIM_CATEGORIES } from "../src/data/simCategories.ts";
import type { SimCurrentCatalog, SimInput, SimModel } from "../src/data/simTypes.ts";
import { withModelMore, type SimModelMore } from "../src/data/simModelMore.ts";
import { segmentFits, usablePlans, simulate, inputDefaults } from "../src/lib/simCalc.ts";
import { MANUAL, calcCurrent, canCalc, currentKey, findCurrent } from "../src/lib/simCurrent.ts";

let passed = 0;
let failed = 0;
function ok(cond: boolean, label: string) {
  if (cond) passed++;
  else {
    failed++;
    console.error("NG:", label);
  }
}

const SEGS = ["home", "biz", "both"];
const models: Record<string, SimModel> = {};
for (const f of readdirSync(new URL("../src/data/simModels/", import.meta.url))) {
  if (!f.endsWith(".ts")) continue;
  const m = (await import(`../src/data/simModels/${f}`)).MODEL as SimModel;
  models[m.productId] = m;
}

// 足すプラン（src/data/simModelsMore/<商材>.ts）
for (const f of readdirSync(new URL("../src/data/simModelsMore/", import.meta.url))) {
  if (!f.endsWith(".ts")) continue;
  const more = (await import(`../src/data/simModelsMore/${f}`)).MORE as SimModelMore;
  const base = models[more.productId];
  ok(!!base && f === `${more.productId}.ts`, `${f} の商材がある`);
  if (!base) continue;
  for (const id of Object.keys(more.segments)) ok(base.plans.some((p) => p.id === id), `${f} の名義のプラン ${id} がある`);
  for (const p of more.plans) {
    ok(!base.plans.some((x) => x.id === p.id), `${f} ${p.id} は今のプランと id が重ならない`);
    ok(!!p.segment, `${f} ${p.id} に名義`);
    for (const l of p.lines) {
      ok(l.sourceIds.length > 0 && l.sourceIds.every((i) => more.sources.some((s) => s.id === i)), `${f} ${p.id} ${l.label} の出典`);
      if (l.kind === "per" || l.kind === "tiered") ok(base.inputs.some((i) => i.id === l.input), `${f} ${p.id} ${l.label} の入力 ${l.input} が商材にある`);
    }
    for (const x of p.initial ?? []) ok(x.sourceIds.every((i) => more.sources.some((s) => s.id === i)), `${f} ${p.id} ${x.label} の出典`);
  }
  for (const s of more.sources) {
    const same = base.sources.find((x) => x.id === s.id);
    ok(!same || same.url === s.url, `${f} の出典 ${s.id} が商材の出典と食いちがわない`);
    ok(more.plans.some((p) => [...p.lines.flatMap((l) => l.sourceIds), ...(p.initial ?? []).flatMap((x) => x.sourceIds)].includes(s.id)), `${f} の出典 ${s.id} を使っている`);
  }
  models[more.productId] = withModelMore(base, more);
}

// 商材のプランの名義
for (const m of Object.values(models)) {
  for (const p of m.plans) if (p.segment !== undefined) ok(SEGS.includes(p.segment), `${m.productId} ${p.id} の名義`);
  ok(new Set(m.plans.map((p) => p.id)).size === m.plans.length, `${m.productId} のプランの id が重ならない`);
}
ok(segmentFits(undefined, "biz") && segmentFits("both", "home") && !segmentFits("home", "biz") && segmentFits("biz", "any"), "名義の合い方");

// 一覧
const files = readdirSync(new URL("../src/data/simCurrent/", import.meta.url)).filter((f) => f.endsWith(".ts"));
for (const f of files) {
  const cat = (await import(`../src/data/simCurrent/${f}`)).CATALOG as SimCurrentCatalog;
  const name = f.replace(/\.ts$/, "");
  ok(cat.category === name, `${f} の種類の id がファイル名と同じ`);
  const category = SIM_CATEGORIES.find((c) => c.id === cat.category);
  ok(!!category && category.kind === "generic", `${f} の種類が電気以外の試算にある`);
  if (!category) continue;
  const ms = category.productIds.map((id) => models[id]).filter(Boolean);
  const inputs: SimInput[] = [];
  for (const m of ms) for (const i of m.inputs) if (!inputs.some((x) => x.id === i.id)) inputs.push(i);
  const values = Object.fromEntries(inputs.map((i) => [i.id, i.default]));
  const srcIds = new Set(cat.sources.map((s) => s.id));
  const used = new Set<string>();
  ok(new Set(cat.sources.map((s) => s.id)).size === cat.sources.length, `${f} の出典の id が重ならない`);
  for (const s of cat.sources) {
    ok(/^https:\/\//.test(s.url), `${f} ${s.id} の出典は https`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.checkedDate), `${f} ${s.id} の確認日`);
  }
  ok(cat.companies.length > 0, `${f} に会社がある`);
  ok(new Set(cat.companies.map((c) => c.id)).size === cat.companies.length, `${f} の会社の id が重ならない`);
  for (const c of cat.companies) {
    ok(c.id !== MANUAL && !c.id.includes(":"), `${f} ${c.id} の id`);
    ok(c.plans.length > 0, `${f} ${c.id} にプランがある`);
    ok(new Set(c.plans.map((p) => p.id)).size === c.plans.length, `${f} ${c.id} のプランの id が重ならない`);
    for (const p of c.plans) {
      const at = `${f} ${c.id}:${p.id}`;
      ok(SEGS.includes(p.segment), `${at} の名義`);
      ok(p.status === "open" || p.status === "closed", `${at} の受付`);
      ok(!(p.lines?.length && p.from), `${at} は lines と from の片方だけ`);
      for (const id of p.sourceIds) used.add(id);
      for (const l of p.lines ?? []) {
        for (const id of l.sourceIds) used.add(id);
        ok(l.sourceIds.length > 0, `${at} ${l.label} に出典`);
        if (l.kind === "per" || l.kind === "tiered") ok(inputs.some((i) => i.id === l.input), `${at} ${l.label} の入力 ${l.input} がこの種類にある`);
        if (l.kind === "fixed" || l.kind === "per" || l.kind === "discount") ok(Number.isFinite(l.yen) && l.yen >= 0, `${at} ${l.label} の額`);
      }
      for (const id of [...p.sourceIds, ...(p.lines ?? []).flatMap((l) => l.sourceIds)]) ok(srcIds.has(id), `${at} の出典 ${id} がある`);
      if (p.from) {
        ok(category.productIds.includes(p.from.productId), `${at} の from の商材がこの種類にある`);
        ok(!!models[p.from.productId]?.plans.some((x) => x.id === p.from!.planId), `${at} の from のプランがある`);
      }
      if (canCalc(p, ms)) {
        const r = calcCurrent(cat, p, ms, inputs, values);
        ok(!!r && Number.isFinite(r.monthly) && r.monthly >= 0, `${at} を計算できる`);
      } else ok(!!p.reason && p.reason.length > 0, `${at} は計算できない理由がある`);
      ok(!/準備中/.test(`${p.name}${p.note ?? ""}${p.reason ?? ""}`), `${at} に「準備中」を書かない`);
      ok(findCurrent(cat, currentKey(c, p))?.plan === p, `${at} を選び直せる`);
    }
  }
  for (const s of cat.sources) ok(used.has(s.id), `${f} の出典 ${s.id} を使っている`);
  ok(findCurrent(cat, MANUAL) === null && findCurrent(cat, undefined) === null, `${f} ほかの会社は計算しない`);
}

// 名義でしぼると、合うプランだけになる
{
  for (const m of Object.values(models)) {
    for (const seg of ["home", "biz"] as const) for (const p of usablePlans(m, seg)) ok(segmentFits(p.segment, seg), `${m.productId} ${p.id} は${seg}に合う`);
    ok(usablePlans(m, "any").length === m.plans.length, `${m.productId} おまかせはすべて`);
    const r = simulate(m, m.plans[0].id, 10000, inputDefaults(m));
    ok(Number.isFinite(r.monthly), `${m.productId} 計算できる`);
  }
}

console.log(`OK ${passed} / NG ${failed}`);
if (failed) process.exit(1);

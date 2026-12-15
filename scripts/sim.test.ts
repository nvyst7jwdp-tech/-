/** シミュレーションタブ：計算と、商材ごとの料金データ（src/data/simModels/<id>.ts）の決まりを確かめる */
import { readdirSync } from "node:fs";
import { PRODUCT_MASTER } from "../src/data/productMaster.ts";
import { simulate, inputDefaults, latestSimDate } from "../src/lib/simCalc.ts";
import type { SimModel } from "../src/data/simTypes.ts";

let passed = 0;
let failed = 0;
function ok(cond: boolean, label: string) {
  if (cond) passed++;
  else {
    failed++;
    console.error("NG:", label);
  }
}

// 計算
{
  const m: SimModel = {
    productId: "x",
    currentLabel: "今の月の料金",
    currentDefault: 10000,
    planLabel: "プラン",
    plans: [
      {
        id: "a",
        name: "A",
        lines: [
          { kind: "fixed", label: "基本料金", yen: 1000, sourceIds: ["s"] },
          { kind: "tiered", label: "電力量料金", input: "kwh", tiers: [{ upTo: 120, yen: 30 }, { upTo: 300, yen: 36.5 }, { upTo: null, yen: 40 }], sourceIds: ["s"] },
          { kind: "per", label: "台数", input: "n", yen: 500, sourceIds: ["s"] },
          { kind: "discount", label: "セット割", yen: 300, optional: true, sourceIds: ["s"] },
        ],
        initial: [{ label: "工事費", yen: 6000, sourceIds: ["s"] }],
      },
    ],
    inputs: [
      { id: "kwh", label: "使う量", unit: "kWh", default: 200, min: 0, max: 10000, step: 10 },
      { id: "n", label: "台数", unit: "台", default: 2, min: 0, max: 10, step: 1 },
    ],
    assumptions: ["a", "b"],
    excluded: [],
    sources: [{ id: "s", label: "s", url: "https://example.com", checkedDate: "2026-12-15" }],
  };
  const v = inputDefaults(m);
  ok(v.kwh === 200 && v.n === 2, "入力の初期値");
  // 1000 + 120*30 + 80*36.5 + 2*500 = 1000+3600+2920+1000 = 8520
  const r = simulate(m, "a", 10000, v);
  ok(r.monthly === 8520, `段ごとの単価（${r.monthly}）`);
  ok(r.diff === 1480 && r.yearly === 17760, "月と年の差");
  ok(r.initialTotal === 6000 && r.paybackMonths === 5, "始める費用と取り戻せる月数");
  const r2 = simulate(m, "a", 10000, v, new Set(["セット割"]));
  ok(r2.monthly === 8220 && r2.rows.some((x) => x.minus), "選んだ割引だけ引く");
  const r3 = simulate(m, "a", 5000, v);
  ok(r3.diff < 0 && r3.paybackMonths === null, "高くなるときは取り戻せる月数なし");
  ok(simulate(m, "a", 0, { kwh: 500, n: 0 }).monthly === 1000 + 3600 + 180 * 36.5 + 200 * 40, "最後の段");
  ok(latestSimDate(m) === "2026-12-15", "確認日");
}

// 商材ごとのデータの決まり
const IDS = new Set(PRODUCT_MASTER.map((p) => p.id));
const BAD = /準備中|一番安い|最安|業界最|圧倒的|必ず安く|No\.?\s*1/;
const dir = new URL("../src/data/simModels/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
for (const f of files) {
  const id = f.replace(/\.ts$/, "");
  const mod = (await import(new URL(f, dir).href)) as { MODEL?: SimModel };
  const m = mod.MODEL;
  ok(!!m, `${id}：MODEL がある`);
  if (!m) continue;
  ok(m.productId === id && IDS.has(id), `${id}：商材の id とファイル名が同じ`);
  ok(m.plans.length >= 1 && new Set(m.plans.map((p) => p.id)).size === m.plans.length, `${id}：プランがあり id が重ならない`);
  ok(m.assumptions.length >= 2 && m.assumptions.length <= 8, `${id}：前提は2〜8`);
  ok(m.currentDefault > 0, `${id}：今の料金の初期値`);
  const srcIds = new Set<string>();
  for (const s of m.sources) {
    ok(!srcIds.has(s.id), `${id}：出典 ${s.id} が重ならない`);
    srcIds.add(s.id);
    ok(/^https:\/\//.test(s.url) && !/google\.[a-z.]+\/search|search\.yahoo\.|bing\.com\/search/.test(s.url), `${id}：出典 ${s.id} は https の公式ページ`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.checkedDate), `${id}：出典 ${s.id} の日付`);
  }
  const used = new Set<string>();
  const inputIds = new Set(m.inputs.map((i) => i.id));
  for (const i of m.inputs) ok(i.min <= i.default && i.default <= i.max && i.step > 0, `${id}：入力 ${i.id} の範囲`);
  for (const p of m.plans) {
    ok(p.lines.length > 0, `${id}/${p.id}：行がある`);
    for (const l of [...p.lines, ...(p.initial ?? [])]) {
      const label = "label" in l ? l.label : "";
      ok(l.sourceIds.length > 0 && l.sourceIds.every((s) => srcIds.has(s)), `${id}/${p.id}：「${label}」の出典がある`);
      l.sourceIds.forEach((s) => used.add(s));
      const yens = "tiers" in l ? l.tiers.map((t) => t.yen) : [l.yen];
      ok(yens.length > 0 && yens.every((y) => Number.isFinite(y) && y >= 0), `${id}/${p.id}：「${label}」の金額`);
    }
    for (const l of p.lines) {
      if (l.kind === "per" || l.kind === "tiered") ok(inputIds.has(l.input), `${id}/${p.id}：「${l.label}」の入力 ${l.input} がある`);
      if (l.kind === "tiered") {
        const ups = l.tiers.map((t) => t.upTo);
        ok(ups.at(-1) === null && ups.slice(0, -1).every((u, k, a) => u !== null && (k === 0 || u > (a[k - 1] as number))), `${id}/${p.id}：「${l.label}」の段の並び`);
      }
    }
    const r = simulate(m, p.id, m.currentDefault, inputDefaults(m));
    ok(Number.isFinite(r.monthly) && r.monthly >= 0, `${id}/${p.id}：計算できる`);
  }
  ok(m.sources.every((s) => used.has(s.id)), `${id}：出典はどれも使われている`);
  const text = [m.currentLabel, m.currentHelp ?? "", ...m.assumptions, ...m.excluded, ...m.plans.flatMap((p) => [p.name, p.note ?? "", ...p.lines.map((l) => l.label + ("condition" in l ? (l.condition ?? "") : ""))])].join("\n");
  ok(!BAD.test(text), `${id}：根拠のない言い切り・準備中がない`);
}

console.log(`sim: ${files.length} 商材・${passed} OK、${failed} NG`);
if (failed > 0) process.exit(1);

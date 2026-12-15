/** AIタブの参考情報（src/data/askReference/<id>.ts）の決まりを確かめる */
import { readdirSync } from "node:fs";
import { PRODUCT_MASTER } from "../src/data/productMaster.ts";
import { SERVICE_NAMES } from "../src/data/serviceNames.ts";
import { referenceContext, ASK_REF_MAX } from "../src/lib/askReferenceText.ts";
import type { AskReference } from "../src/data/askReferenceTypes.ts";

let passed = 0;
let failed = 0;
function ok(cond: boolean, label: string) {
  if (cond) passed++;
  else {
    failed++;
    console.error("NG:", label);
  }
}

const KINDS = ["公式", "国・自治体", "比較・解説サイト", "口コミ", "SNS", "ニュース"];
const OFFICIAL = new Set(["公式", "国・自治体"]);
const IDS = new Set([...PRODUCT_MASTER.map((p) => p.id), ...SERVICE_NAMES.map((s) => s.id)]);
const NUM = /[0-9０-９]+(?:[,.][0-9]+)?\s*(?:円|%|％|割|倍|万|億)/;
const BAD = /準備中|一番安い|最安|業界最|圧倒的|No\.?\s*1|ナンバーワン/;

const dir = new URL("../src/data/askReference/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
for (const f of files) {
  const id = f.replace(/\.ts$/, "");
  const mod = (await import(new URL(f, dir).href)) as { REF?: AskReference };
  const r = mod.REF;
  ok(!!r, `${id}：REF がある`);
  if (!r) continue;
  ok(IDS.has(id), `${id}：商材かその他サービスの id`);
  ok(r.points.length >= 15 && r.points.length <= 40, `${id}：話題は15〜40（${r.points.length}）`);
  ok(r.qa.length >= 20 && r.qa.length <= 40, `${id}：よく聞かれることは20〜40（${r.qa.length}）`);
  const ids = new Set<string>();
  for (const s of r.sources) {
    ok(!ids.has(s.id), `${id}：出典 ${s.id} が重ならない`);
    ids.add(s.id);
    ok(/^https:\/\//.test(s.url), `${id}：出典 ${s.id} は https`);
    ok(!/google\.[a-z.]+\/search|search\.yahoo\.|youtube\.com\/results|bing\.com\/search/.test(s.url), `${id}：出典 ${s.id} は検索ページではない`);
    ok(KINDS.includes(s.kind), `${id}：出典 ${s.id} の種類`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.checkedDate), `${id}：出典 ${s.id} の日付`);
  }
  const used = new Set<string>();
  const entries = [
    ...r.points.map((p) => ({ label: p.topic, text: `${p.topic} ${p.text}`, sourceIds: p.sourceIds })),
    ...r.qa.map((x) => ({ label: x.q, text: `${x.q} ${x.a}`, sourceIds: x.sourceIds })),
  ];
  for (const e of entries) {
    ok(e.sourceIds.length > 0 && e.sourceIds.every((s) => ids.has(s)), `${id}：「${e.label}」の出典がある`);
    e.sourceIds.forEach((s) => used.add(s));
    ok(!BAD.test(e.text), `${id}：「${e.label}」に根拠のない言い切り・準備中がない`);
    if (NUM.test(e.text)) {
      const kinds = e.sourceIds.map((s) => r.sources.find((x) => x.id === s)?.kind);
      ok(kinds.every((k) => k && OFFICIAL.has(k)), `${id}：「${e.label}」の数字は公式・国の出典だけ`);
    }
  }
  ok(r.sources.every((s) => used.has(s.id)), `${id}：出典はどれも使われている`);
  const text = referenceContext(r);
  ok(text.length <= ASK_REF_MAX && text.includes("【参考にしたページ】"), `${id}：AIに渡す文章`);
}

// 文章にする部分
{
  const sample: AskReference = {
    points: [{ topic: "評判", text: "使いやすいという声がある。", sourceIds: ["a"] }],
    qa: [{ q: "解約は？", a: "公式のよくある質問に手順がある。", sourceIds: ["b"] }],
    sources: [
      { id: "a", label: "口コミ", url: "https://example.com/a", kind: "口コミ", checkedDate: "2026-12-15" },
      { id: "b", label: "公式FAQ", url: "https://example.com/b", kind: "公式", checkedDate: "2026-12-15" },
    ],
  };
  const t = referenceContext(sample);
  ok(t.includes("- 評判：使いやすいという声がある。（口コミ）"), "話題に出典の種類");
  ok(t.includes("Q：解約は？ A：公式のよくある質問に手順がある。（公式）"), "よく聞かれることに出典の種類");
  ok(t.includes("公式FAQ（公式・2026-12-15）"), "参考にしたページ");
  ok(referenceContext(sample, 20).length <= 20, "長いと切る");
}

console.log(`askReference: ${files.length} 件・${passed} OK、${failed} NG`);
if (failed > 0) process.exit(1);

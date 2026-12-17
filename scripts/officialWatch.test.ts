// 公式ページの見張り（scripts/officialWatch/watch.mjs）の文の取り出しを確かめる
import assert from "node:assert/strict";
import { extractLines } from "./officialWatch/watch.mjs";

const html = `<html><head><style>.a{}</style><script>var price="999円";</script></head><body>
<h1>料金プラン</h1><p>月額料金は3,300円（税込）です。初期費用0円。</p>
<table><tr><td>手数料</td><td>3.24%</td></tr></table>
<p>お問い合わせはこちら</p><footer>© 2026 Example 3円</footer>
<p>月額料金は3,300円（税込）です</p></body></html>`;
const lines = extractLines(html);
assert.ok(lines.includes("月額料金は3,300円（税込）です"), "金額の文を拾う");
assert.ok(lines.includes("初期費用0円"), "句点で分ける");
assert.ok(lines.some((l) => l.includes("3.24%")), "表の率を拾う");
assert.ok(!lines.some((l) => l.includes("999円")), "script の中は見ない");
assert.ok(!lines.some((l) => l.includes("©")), "著作権の行は外す");
assert.ok(!lines.some((l) => l.includes("お問い合わせ")), "数字のない文は外す");
assert.equal(lines.filter((l) => l.startsWith("月額料金")).length, 1, "同じ文は1つにまとめる");
console.log(`officialWatch OK（${lines.length} 文）`);

// 試算の金額の古さ（scripts/officialWatch/simFresh.ts）と、知らせる日の決め方
import { simStaleToReport } from "./officialWatch/watch.mjs";
import { jstMonthKey, staleChecked, staleFuelMonths } from "./officialWatch/simFresh.ts";
import type { ElecConfig } from "../src/data/simElectricTypes.ts";

assert.equal(jstMonthKey(new Date("2026-12-31T15:00:00Z")), "2027-01", "日本時間で月を決める");
assert.equal(jstMonthKey(new Date("2026-12-31T14:59:00Z")), "2026-12");

const fuel = (month: string) => ({ label: "調整額", month, yen: 1, sourceIds: [] });
const cfg = {
  levy: { yen: 0, period: "", sourceIds: [] },
  national: null,
  sources: [],
  offerings: [
    { id: "a", name: "A電気", productIds: [], areas: { kyushu: { light: [{ id: "l", name: "l", basePerKva: 0, tiers: [], fuel: fuel("2026年11月分（…）") }], power: { id: "p", name: "p", fuel: fuel("2026年11月分") } }, hokkaido: { light: [{ id: "l", name: "l", basePerKva: 0, tiers: [], fuel: fuel("2026年11月分") }] } }, notes: [], excluded: [] },
    { id: "b", name: "B電気", productIds: [], areas: { kyushu: { light: [{ id: "l", name: "l", basePerKva: 0, tiers: [], fuel: fuel("2027年1月分") }] } }, notes: [], excluded: [] },
  ],
} as unknown as ElecConfig;
const dec = new Date("2026-12-17T03:00:00Z");
const st = staleFuelMonths(cfg, dec);
assert.equal(st.length, 1, "同じ会社・同じ月はまとめる。今の月より後の月は古くない");
assert.ok(st[0].text.includes("A電気") && st[0].text.includes("2026年11月分") && st[0].text.includes("九州・北海道"), st[0].text);
assert.equal(staleFuelMonths(cfg, new Date("2027-02-01T00:00:00Z")).length, 2, "月が過ぎれば古い");
const ch = staleChecked(
  [
    { owner: "試算：X", label: "新しい", checkedDate: "2026-12-15" },
    { owner: "試算：X", label: "古い", checkedDate: "2026-09-01" },
    { owner: "試算：X", label: "日付なし", checkedDate: "" },
  ],
  dec
);
assert.deepEqual(ch.map((c) => c.text.split("：")[2].split("（")[0]), ["古い", "日付なし"], "90日より前と日付なしを古いとする");

const t0 = Date.parse("2026-12-17T21:17:00Z");
const r1 = simStaleToReport(st, undefined, t0);
assert.ok(r1.report, "初めては知らせる");
assert.ok(!simStaleToReport(st, r1.state, t0 + 86400000).report, "同じ中身の次の日は知らせない");
assert.ok(simStaleToReport(st, r1.state, t0 + 7 * 86400000).report, "7日たてばまた知らせる");
assert.ok(simStaleToReport([...st, { kind: "checked", text: "x" }], r1.state, t0 + 86400000).report, "中身が変われば知らせる");
assert.ok(!simStaleToReport([], r1.state, t0).report, "古いものがなければ知らせない");
console.log("試算の金額の古さ OK");

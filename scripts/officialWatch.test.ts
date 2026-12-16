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

// その他サービスの「公式で確かめたこと」（src/data/serviceFacts/<id>.ts）の決まりを確かめる
import { readdirSync } from "node:fs";
import { SERVICE_TOPICS } from "../src/data/trainingServices.ts";
import { SERVICE_ITEMS } from "../src/data/trainingServiceItems.ts";
import type { ServiceFacts } from "../src/data/serviceFactsTypes.ts";

let pass = 0;
let fail = 0;
const ok = (cond: unknown, msg: string) => {
  if (cond) pass++;
  else {
    fail++;
    console.error("NG:", msg);
  }
};

const ids = new Set([...SERVICE_TOPICS.map((t) => t.id), ...SERVICE_ITEMS.map((s) => s.id)]);
const dir = new URL("../src/data/serviceFacts/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
const BAN = /準備中|一番安い|最安|業界最|圧倒的|必ず儲/;

for (const f of files) {
  const id = f.replace(/\.ts$/, "");
  ok(ids.has(id), `${f}：その他サービスの id（まず基礎・サービス1つずつ）にある`);
  const mod = (await import(new URL(f, dir).href)) as { FACTS?: ServiceFacts };
  const x = mod.FACTS;
  ok(x, `${id}：FACTS を出している`);
  if (!x) continue;
  const text = JSON.stringify(x);
  ok(x.conclusion && x.conclusion.length <= 80, `${id}：結論が1行（80字まで）`);
  ok(x.groups.length >= 2 && x.groups.length <= 6, `${id}：まとまりが2〜6`);
  ok(x.sources.length >= 1, `${id}：出典がある`);
  const sids = new Set<string>();
  for (const s of x.sources) {
    ok(!sids.has(s.id), `${id}：出典の id が重ならない（${s.id}）`);
    sids.add(s.id);
    ok(/^https:\/\//.test(s.url), `${id}：出典 ${s.id} は https`);
    ok(/^20\d\d-\d\d-\d\d$/.test(s.checkedDate), `${id}：出典 ${s.id} に確認日`);
    ok(!/google\.[a-z.]+\/search|search\.yahoo\.|youtube\.com\/results|bing\.com\/search/.test(s.url), `${id}：出典 ${s.id} は検索ページではない`);
  }
  const titles = new Set<string>();
  let used = new Set<string>();
  for (const g of x.groups) {
    ok(!titles.has(g.title), `${id}：まとまりの名前が重ならない（${g.title}）`);
    titles.add(g.title);
    ok(g.rows.length >= 1, `${id}：${g.title} に行がある`);
    for (const r of g.rows) {
      ok(r.label && r.value, `${id}：${g.title} の行に名前と中身`);
      ok(r.sourceIds.length >= 1 && r.sourceIds.every((s) => sids.has(s)), `${id}：${g.title}「${r.label}」の出典が sources にある`);
      r.sourceIds.forEach((s) => used.add(s));
    }
  }
  for (const n of x.notes ?? []) {
    ok(n.sourceIds.length >= 1 && n.sourceIds.every((s) => sids.has(s)), `${id}：補足の出典が sources にある`);
    n.sourceIds.forEach((s) => used.add(s));
  }
  ok([...sids].every((s) => used.has(s)), `${id}：使っていない出典がない`);
  ok(!BAN.test(text.replace(/言ってはいけない[^"]*/g, "")), `${id}：準備中・根拠のない言い切りがない`);
  ok(!/要確認[」]?$/.test(x.conclusion), `${id}：結論が要確認で終わらない`);
}

console.log(`serviceFacts: ${files.length} 項目・${pass} 件 OK、${fail} 件 NG`);
if (fail > 0) process.exit(1);

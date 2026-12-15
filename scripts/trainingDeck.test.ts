// 研修スライド（資料型）の中身の確かめ：大きな数字は3つまで・数字には出典・「準備中」がない・試算の計算が合う など
import { readFileSync } from "node:fs";
import { DEMAECAN_DECK } from "../src/data/trainingDeckDemaecan.ts";
import { ALL_TRAINING_DECKS } from "../src/data/trainingDeckList.ts";
import { simulatePlan } from "../src/lib/trainingDeckSim.ts";
import type { DeckBlock, TrainingDeck } from "../src/data/trainingDeckTypes.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    console.error("NG:", name);
  }
};

const DECKS: TrainingDeck[] = ALL_TRAINING_DECKS;
ok(DECKS.length === 34 && DECKS.every((d) => d.chapters.length > 0), `資料型は34商材ぶん、どれも中身がある（${DECKS.length}）`);
ok(DECKS.includes(DEMAECAN_DECK), "出前館の資料型が一覧に入っている");

function walk(blocks: DeckBlock[], f: (b: DeckBlock) => void) {
  for (const b of blocks) {
    f(b);
    if (b.type === "split") {
      walk(b.left, f);
      walk(b.right, f);
    }
  }
}

for (const deck of DECKS) {
  const ids = new Set(deck.sources.map((s) => s.id));
  const p = deck.productId;
  ok(ids.size === deck.sources.length, `${p}：出典の id が重なっていない`);
  for (const s of deck.sources) {
    ok(/^https:\/\//.test(s.url), `${p}：出典 ${s.id} の URL が https`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(s.checkedDate), `${p}：出典 ${s.id} に確認日がある`);
  }
  ok(new Set(deck.chapters.map((c) => c.id)).size === deck.chapters.length, `${p}：章の id が重なっていない`);
  ok(deck.chapters.some((c) => c.audience === "store"), `${p}：お店に見せる章がある`);
  ok(deck.chapters.some((c) => c.audience === "sales"), `${p}：営業用の章がある`);
  ok(deck.summary.length > 0 && deck.summary.length <= 3, `${p}：まとめの要点は1〜3行`);

  let kpiCount = 0;
  for (const c of deck.chapters) {
    ok(c.conclusion.trim().length > 0, `${p}/${c.id}：この章の結論がある`);
    ok(!JSON.stringify(c).includes("準備中"), `${p}/${c.id}：「準備中」を出していない`);
    walk(c.blocks, (b) => {
      const ref = (list: string[] | undefined, what: string) => {
        for (const id of list ?? []) ok(ids.has(id), `${p}/${c.id}：${what} の出典 ${id} がある`);
      };
      if (b.type === "kpis") {
        kpiCount += b.items.length;
        for (const k of b.items) {
          ok(k.sourceIds.length > 0, `${p}/${c.id}：大きな数字「${k.label}」に出典がある`);
          ref(k.sourceIds, k.label);
        }
      }
      if (b.type === "table") {
        ok(b.sourceIds.length > 0, `${p}/${c.id}：表「${b.title}」に出典がある`);
        ok(b.checked.length > 0, `${p}/${c.id}：表「${b.title}」の上に確認日がある`);
        ok(b.rows.every((r) => r.cells.length === b.columns.length - 1), `${p}/${c.id}：表「${b.title}」の列の数がそろっている`);
        // 金額・率を書いた表には「最新を確認」の注意を付ける
        if (/[0-9][0-9,]*\s*(円|%)/.test(JSON.stringify(b.rows))) ok(!!b.latestNotice, `${p}/${c.id}：表「${b.title}」に最新確認の注意がある`);
        ref(b.sourceIds, b.title);
      }
      if (b.type === "bars") {
        ok(b.sourceIds.length > 0, `${p}/${c.id}：グラフ「${b.title}」に出典がある`);
        ok(b.items.every((i) => /\d{4}年/.test(i.label)), `${p}/${c.id}：グラフ「${b.title}」に年がある`);
        ref(b.sourceIds, b.title);
      }
      if (b.type === "strengths") {
        ok(b.items.length >= 3 && b.items.length <= 5, `${p}/${c.id}：強みは3〜5つ`);
        for (const s of b.items) {
          ok(s.sourceIds.length > 0 && s.evidence.length > 0, `${p}/${c.id}：強み「${s.what}」に根拠と出典がある`);
          ref(s.sourceIds, s.what);
        }
      }
      if (b.type === "objections") ok(b.items.length >= 5, `${p}/${c.id}：断り文句は5つ以上`);
      if (b.type === "images") for (const im of b.items) ok(im.caption.length > 0 && /^https:\/\//.test(im.sourceUrl), `${p}/${c.id}：画像 ${im.src} に一言と出典がある`);
      if (b.type === "simulation") {
        ok(b.sim.assumptions.length > 0, `${p}/${c.id}：試算の前提がある`);
        ref(b.sim.sourceIds, "試算");
      }
      // 画面で同じ見出しが重ならない（表の行は位置で区別するので除く）
      const uniq = (xs: string[], what: string) => ok(new Set(xs).size === xs.length, `${p}/${c.id}：${what}が重なっていない`);
      if (b.type === "kpis") uniq(b.items.map((k) => k.label), "大きな数字の名前");
      if (b.type === "points") uniq(b.items, "箇条書き");
      if (b.type === "cards") uniq(b.items.map((x) => x.title), "カードの見出し");
      if (b.type === "steps") uniq(b.steps.map((x) => x.title), "手順の見出し");
      if (b.type === "talks") uniq(b.items.map((x) => x.scene), "場面");
      if (b.type === "objections") uniq(b.items.map((x) => x.say), "断り文句");
      if (b.type === "donts") uniq(b.items.map((x) => x.text), "言ってはいけないこと");
      if (b.type === "strengths") uniq(b.items.map((x) => x.what), "強み");
      if (b.type === "checklist") {
        uniq(b.groups.map((g) => g.title), "確認リストのまとまり");
        for (const g of b.groups) uniq(g.items, `確認リスト「${g.title}」`);
      }
      if (b.type === "table") uniq(b.columns, `表「${b.title}」の列`);
      if (b.type === "bars") uniq(b.items.map((x) => x.label), `グラフ「${b.title}」`);
      // 根拠のない言い切りをしない（言ってはいけない章で例として書くものは除く）
      if (b.type !== "donts") ok(!/一番安い|必ず売|業界最安|No\.?1/.test(JSON.stringify(b)), `${p}/${c.id}：根拠のない言い切りがない`);
    });
  }
  ok(kpiCount <= 3, `${p}：大きな数字は3つまで（${kpiCount}）`);
  const chapterIds = new Set(deck.chapters.map((c) => c.id));
  for (const item of deck.checklist) ok(chapterIds.has(item.chapterId), `${p}：実践チェック ${item.id} の行き先の章がある`);
}

// どの資料型も：今までの章の中身（画像・表・グラフ・リスト・FAQ）をすべてどこかの章に1回だけ残す（消さない決まり）。
// 実践チェックの id は今までと同じ（保存済みのチェックを消さない）
for (const deck of DECKS) {
  if (deck === DEMAECAN_DECK) continue;
  const kept = deck.chapters.flatMap((c) => c.keep?.kinds ?? []);
  for (const k of ["overview", "fit_and_pitch", "plans", "initial_campaign", "comparison", "flow", "objections"]) {
    ok(kept.filter((x) => x === k).length === 1, `${deck.productId}：今までの章「${k}」の中身を1か所に残している`);
  }
  ok(
    JSON.stringify(deck.checklist.map((c) => c.id)) === JSON.stringify(["overview", "fit", "price", "flow", "cautions", "counter"]),
    `${deck.productId}：実践チェックの id が今までと同じ`,
  );
}

// 出前館：今までの章の中身（画像・表・グラフ・リスト・FAQ）をすべてどこかの章に残している（消さない決まり）
{
  const kept = DEMAECAN_DECK.chapters.flatMap((c) => c.keep?.kinds ?? []);
  for (const k of ["overview", "fit_and_pitch", "plans", "initial_campaign", "comparison", "flow", "objections"]) {
    ok(kept.filter((x) => x === k).length === 1, `出前館：今までの章「${k}」の中身を1か所に残している`);
  }
}

// 出前館：実践チェックの id は今までと同じ（保存済みのチェックを消さない）
ok(
  JSON.stringify(DEMAECAN_DECK.checklist.map((c) => c.id)) === JSON.stringify(["overview", "fit", "price", "flow", "cautions", "counter"]),
  "出前館：実践チェックの id が今までと同じ",
);

// 出前館：試算の計算（売上30万円・税8%・キャッシュレス8割）
{
  const sim = DEMAECAN_DECK.chapters.flatMap((c) => c.blocks).find((b) => b.type === "simulation");
  ok(!!sim, "出前館：試算がある");
  if (sim && sim.type === "simulation") {
    const r = simulatePlan(sim.sim, sim.sim.plans[0], 300000);
    ok(r.net === 277777, `配達代行：商品代金（税抜）${r.net}`);
    ok(r.lines.map((l) => l.yen).join(",") === "27777,69444,7200,2000", `配達代行：内訳 ${r.lines.map((l) => l.yen).join(",")}`);
    ok(r.total === 106421 && r.remain === 193579, `配達代行：合計 ${r.total}・残り ${r.remain}`);
    const s = simulatePlan(sim.sim, sim.sim.plans[1], 300000);
    ok(s.total === 27777 + 7200 + 2000, `自社配達：合計 ${s.total}`);
  }
}

// 「理解度クイズ（90問）」の数が、問題集の実際の数と合う
{
  const bank = JSON.parse(readFileSync(new URL("../src/data/quizBank/prod-1-1.json", import.meta.url), "utf8"));
  const list = Array.isArray(bank) ? bank : bank.questions;
  const sizeSrc = readFileSync(new URL("../src/data/quizBank/index.ts", import.meta.url), "utf8");
  const m = /QUIZ_BANK_SIZE\s*=\s*(\d+)/.exec(sizeSrc);
  ok(!!m && Number(m[1]) === list.length, `出前館：クイズの数 ${list.length} と表示の数 ${m?.[1]} が合う`);
}

console.log(`trainingDeck: ${pass} 件 OK、${fail} 件 NG`);
if (fail > 0) process.exit(1);

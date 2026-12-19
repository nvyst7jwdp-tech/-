// 章を開いた資料（白いカードに「図 → 文 → 注記 → 出典」）の確かめ：
// 資料型のデータの文・数字・注記・出典・確認日が、1つも欠けずに画面の部品まで届くこと。カードに分けても部品を捨てないこと。
// 画面の部品（.tsx）は esbuild で束ねてから読み込む（ライブラリは足さない。esbuild は Vite に入っているもの）。
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { ALL_TRAINING_DECKS } from "../src/data/trainingDeckList.ts";
import type { DeckBlock, DeckSource } from "../src/data/trainingDeckTypes.ts";
import type { Block } from "../src/data/trainingLessonTypes.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    if (fail <= 30) console.error("NG:", name);
  }
};

const dir = mkdtempSync(join(tmpdir(), "gurupo-doc-"));
const outfile = join(dir, "render.mjs");
await build({
  entryPoints: [new URL("./trainingDoc/render.entry.tsx", import.meta.url).pathname],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile,
  jsx: "automatic",
  logLevel: "silent",
  loader: { ".json": "json" },
  banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
});
type Card = { blocks: Block[]; size: string; legacy: boolean };
const mod = (await import(pathToFileURL(outfile).href)) as {
  renderDoc: (b: DeckBlock, s: DeckSource[]) => string;
  buildDocCards: (blocks: Block[], hasSlide?: (no: number) => boolean) => Card[];
};
rmSync(dir, { recursive: true, force: true });

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");
const squash = (s: string) => s.replace(/\s+/g, "");
const fmtDate = (ymd: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? `${m[1]}年${Number(m[2])}月${Number(m[3])}日` : ymd;
};

/** 画面に出るはずの文字を、部品のデータから全部集める（形を決める印＝type・tone・icon などは除く） */
const SKIP = new Set(["type", "tone", "icon", "base", "sourceIds", "rate", "taxRate", "cashlessRatio", "salesLevels", "highlightCol"]);
function texts(v: unknown, key: string, out: string[]) {
  if (typeof v === "string") {
    if (key === "date") out.push(fmtDate(v));
    else out.push(v.replace(/==/g, ""));
  } else if (Array.isArray(v)) v.forEach((x) => texts(x, key, out));
  else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) if (!SKIP.has(k)) texts(x, k, out);
  }
}
function sourceIdsOf(v: unknown, out: string[]) {
  if (Array.isArray(v)) v.forEach((x) => sourceIdsOf(x, out));
  else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      if (k === "sourceIds" && Array.isArray(x)) out.push(...(x as string[]));
      else sourceIdsOf(x, out);
    }
  }
}

let blocks = 0;
for (const deck of ALL_TRAINING_DECKS) {
  for (const ch of deck.chapters) {
    ch.blocks.forEach((b, bi) => {
      blocks += 1;
      const where = `${deck.productId} ${ch.id} #${bi} ${b.type}`;
      const html = decode(mod.renderDoc(b, deck.sources));
      const raw = squash(html);
      const text = squash(html.replace(/<[^>]*>/g, ""));
      const need: string[] = [];
      texts(b, "", need);
      for (const t of need) {
        const n = squash(t);
        if (n) ok(text.includes(n) || raw.includes(n), `${where}：文が欠けている「${t.slice(0, 30)}」`);
      }
      // 出典：名前とリンク先が出ていること（その資料の出典にある id だけ）
      const ids: string[] = [];
      sourceIdsOf(b, ids);
      for (const id of new Set(ids)) {
        const s = deck.sources.find((x) => x.id === id);
        if (!s) continue;
        ok(text.includes(squash(s.label)) && raw.includes(squash(s.url)), `${where}：出典が欠けている ${id}`);
      }
      if (b.type === "sources") {
        for (const s of deck.sources) {
          ok(text.includes(squash(s.label)) && text.includes(fmtDate(s.checkedDate)), `${where}：出典の一覧に ${s.id} と確認日がない`);
        }
      }
      if (b.type === "table" && b.latestNotice) ok(text.includes("商談前に公式ページで最新を確認してください"), `${where}：最新の確認の文がない`);
      // スマホでも 12px より小さい文字を使わない（資料のカードの出し方の中）
      ok(!/text-\[(?:[0-9]|1[01])px\]/.test(html), `${where}：12px より小さい文字がある`);
    });

    // カードに分けても、部品は1つも捨てない・順番も変えない
    const lessonBlocks: Block[] = ch.blocks.map((block) => ({ type: "deck", block }) as Block);
    const cards = mod.buildDocCards(lessonBlocks);
    const flat = cards.flatMap((c) => c.blocks);
    ok(flat.length === lessonBlocks.length && flat.every((b, i) => b === lessonBlocks[i]), `${deck.productId} ${ch.id}：カードに分けたら部品が欠けた・順番が変わった`);
    // 図は必ずカードの頭（図 → 文）。続けて入れるのは補足と見出しのない箇条書きだけ
    for (const c of cards) {
      ok(
        c.blocks.slice(1).every((b) => b.type === "deck" && (b.block.type === "note" || (b.block.type === "points" && !b.block.title))),
        `${deck.productId} ${ch.id}：カードの途中に図や見出しがある`,
      );
    }
  }
}
ok(blocks > 800, `資料型の部品を全部たどった（${blocks}）`);

// 写真の無い番号の部品だけは外す（今までも何も出ていなかったもの）。クイズは章に出さない
const sample: Block[] = [
  { type: "text", body: "a" } as Block,
  { type: "image", slideNo: 3 } as Block,
  { type: "image", slideNo: 4 } as Block,
  { type: "quiz" } as Block,
];
const kept = mod.buildDocCards(sample, (no) => no === 3).flatMap((c) => c.blocks);
ok(kept.length === 2 && kept[0] === sample[0] && kept[1] === sample[1], "写真の無い番号とクイズだけを外す");

console.log(`trainingDoc: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

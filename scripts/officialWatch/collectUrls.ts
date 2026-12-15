// 研修資料に載せている公式の出典 URL を集める（公式ページの見張り用）。
// esbuild で1つにまとめてから node で動かす（.github/workflows/official-watch.yml）。
import { writeFileSync } from "node:fs";
import { ALL_TRAINING_DECKS } from "../../src/data/trainingDeckList.ts";
import { LESSON_EXTRAS } from "../../src/data/trainingLessonExtras.ts";
import { getFiberSources } from "../../src/data/trainingLessonContentFiber.ts";
import { TRAINING_MATERIALS } from "../../src/data/trainingMaterials.ts";

type Entry = { url: string; labels: string[]; products: string[] };

const names = new Map(TRAINING_MATERIALS.map((m) => [m.productId, m.productName]));
const byUrl = new Map<string, Entry>();

function add(url: string, label: string, productId: string) {
  if (!/^https:\/\//.test(url)) return;
  // 検索ページ・動画・SNS は見張らない（中身が毎回変わる・取れない）
  if (/google\.[a-z.]+\/search|search\.yahoo|youtube\.com|youtu\.be|bing\.com|instagram\.com|tiktok\.com|x\.com\/|twitter\.com/.test(url)) return;
  const key = url.replace(/#.*$/, "");
  const e = byUrl.get(key) ?? { url: key, labels: [], products: [] };
  if (label && !e.labels.includes(label)) e.labels.push(label);
  const name = names.get(productId) ?? productId;
  if (!e.products.includes(name)) e.products.push(name);
  byUrl.set(key, e);
}

for (const d of ALL_TRAINING_DECKS) for (const s of d.sources) add(s.url, s.label, d.productId);
for (const [id, x] of Object.entries(LESSON_EXTRAS)) for (const s of x.sources ?? []) add(s.url, s.label, id);
for (const m of TRAINING_MATERIALS) {
  for (const s of getFiberSources(m.productId) ?? []) add(s.url, s.label, m.productId);
  for (const r of m.references) if (r.platform === "公式サイト") add(r.url, r.title, m.productId);
}

const list = [...byUrl.values()].sort((a, b) => a.url.localeCompare(b.url));
const out = process.argv[2] ?? "official-urls.json";
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(`公式の出典 ${list.length} ページ → ${out}`);

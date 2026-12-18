// 研修資料に載せている公式の出典 URL を集める（公式ページの見張り用）。
// esbuild で1つにまとめてから node で動かす（.github/workflows/official-watch.yml）。
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { ALL_TRAINING_DECKS } from "../../src/data/trainingDeckList.ts";
import { LESSON_EXTRAS } from "../../src/data/trainingLessonExtras.ts";
import { getFiberSources } from "../../src/data/trainingLessonContentFiber.ts";
import { TRAINING_MATERIALS } from "../../src/data/trainingMaterials.ts";
import { SERVICE_TOPICS } from "../../src/data/trainingServices.ts";
import { SERVICE_DEEP } from "../../src/data/trainingServiceDeep.ts";
import { SERVICE_ITEMS } from "../../src/data/trainingServiceItems.ts";
import { ELEC_CONFIG } from "../../src/data/simElectricTariffs.ts";
import { PRODUCT_MASTER } from "../../src/data/productMaster.ts";
import { staleChecked, staleFuelMonths } from "./simFresh.ts";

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

// その他サービス：公式サイトと「公式で確かめたこと」の出典
for (const t of SERVICE_TOPICS) {
  names.set(t.id, `その他サービス：${t.title}`);
  for (const l of SERVICE_DEEP[t.id]?.officialLinks ?? []) add(l.url, l.title, t.id);
}
for (const it of SERVICE_ITEMS) {
  names.set(it.id, `その他サービス：${it.name}`);
  for (const l of it.officialLinks) add(l.url, l.title, it.id);
}
// リポジトリのいちばん上で動かす（ワークフローもそこで動く）
const factsDir = `${process.cwd()}/src/data/serviceFacts/`;
let factFiles: string[] = [];
try {
  factFiles = readdirSync(factsDir).filter((f) => f.endsWith(".ts"));
} catch {
  factFiles = [];
}
for (const f of factFiles) {
  const id = f.replace(/\.ts$/, "");
  const src = readFileSync(factsDir + f, "utf8");
  for (const m of src.matchAll(/label:\s*"([^"]*)",\s*url:\s*"(https:[^"]+)"/g)) add(m[2], m[1], id);
}

// 試算の出典（電気の料金表と、電気以外の商材ごとの試算）。金額は毎日は直していないので、ページの変わり目と古さを見張る
const simChecked: { owner: string; label: string; checkedDate: string }[] = [];
names.set("sim-electric", "試算：電気");
for (const s of ELEC_CONFIG.sources) {
  add(s.url, s.label, "sim-electric");
  simChecked.push({ owner: "試算：電気", label: s.label, checkedDate: s.checkedDate });
}
const simDir = `${process.cwd()}/src/data/simModels/`;
let simFiles: string[] = [];
try {
  simFiles = readdirSync(simDir).filter((f) => f.endsWith(".ts"));
} catch {
  simFiles = [];
}
for (const f of simFiles) {
  const productId = f.replace(/\.ts$/, "");
  const owner = `試算：${PRODUCT_MASTER.find((p) => p.id === productId)?.name ?? productId}`;
  names.set(`sim-${productId}`, owner);
  const src = readFileSync(simDir + f, "utf8");
  // 確認日は D などの定数で書いてある商材もあるので、そのファイルの日付の定数も読む
  const consts = new Map([...src.matchAll(/const\s+(\w+)\s*=\s*"(\d{4}-\d{2}-\d{2})"/g)].map((m) => [m[1], m[2]]));
  for (const m of src.matchAll(/label:\s*"([^"]*)",\s*url:\s*"(https:[^"]+)"(?:,\s*checkedDate:\s*(?:"([^"]*)"|(\w+)))?/g)) {
    add(m[2], m[1], `sim-${productId}`);
    simChecked.push({ owner, label: m[1], checkedDate: m[3] ?? consts.get(m[4] ?? "") ?? "" });
  }
}

// 試算の商材に足したプラン（src/data/simModelsMore/<商材>.ts）
const moreDir = `${process.cwd()}/src/data/simModelsMore/`;
let moreFiles: string[] = [];
try {
  moreFiles = readdirSync(moreDir).filter((f) => f.endsWith(".ts"));
} catch {
  moreFiles = [];
}
for (const f of moreFiles) {
  const productId = f.replace(/\.ts$/, "");
  const owner = `試算：${PRODUCT_MASTER.find((p) => p.id === productId)?.name ?? productId}`;
  names.set(`sim-${productId}`, owner);
  const src = readFileSync(moreDir + f, "utf8");
  for (const m of src.matchAll(/label:\s*"([^"]*)",\s*url:\s*"(https:[^"]+)",\s*checkedDate:\s*"([^"]*)"/g)) {
    add(m[2], m[1], `sim-${productId}`);
    simChecked.push({ owner, label: m[1], checkedDate: m[3] });
  }
}

// 試算の「いまの契約」の会社とプラン（電気以外。種類ごとに src/data/simCurrent/<種類>.ts）
const curDir = `${process.cwd()}/src/data/simCurrent/`;
let curFiles: string[] = [];
try {
  curFiles = readdirSync(curDir).filter((f) => f.endsWith(".ts"));
} catch {
  curFiles = [];
}
for (const f of curFiles) {
  const cat = f.replace(/\.ts$/, "");
  const owner = `試算：いまの契約（${cat}）`;
  names.set(`sim-current-${cat}`, owner);
  const src = readFileSync(curDir + f, "utf8");
  for (const m of src.matchAll(/label:\s*"([^"]*)",\s*url:\s*"(https:[^"]+)",\s*checkedDate:\s*"([^"]*)"/g)) {
    add(m[2], m[1], `sim-current-${cat}`);
    simChecked.push({ owner, label: m[1], checkedDate: m[3] });
  }
}

const list = [...byUrl.values()].sort((a, b) => a.url.localeCompare(b.url));
const out = process.argv[2] ?? "official-urls.json";
writeFileSync(out, JSON.stringify(list, null, 1));
console.log(`公式の出典 ${list.length} ページ → ${out}`);

// 試算の金額の古さ（2つめの引数があるときだけ書く）
const staleOut = process.argv[3];
if (staleOut) {
  const stale = [...staleFuelMonths(ELEC_CONFIG), ...staleChecked(simChecked)];
  writeFileSync(staleOut, JSON.stringify(stale, null, 1));
  console.log(`試算の金額の古いもの ${stale.length} 件 → ${staleOut}`);
}

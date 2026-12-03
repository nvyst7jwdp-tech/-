#!/usr/bin/env node
/**
 * 研修スライド素材の取り込みスクリプト
 *
 * 使い方:
 *   node scripts/import-training-visuals.mjs [素材フォルダ] [--all]   （省略時 /workspace/gurupo-training-visuals）
 *
 *   既定では _progress.csv の「状態」が「完了」のフォルダだけを取り込む（制作途中の素材を本番に出さないため）。
 *   _progress.csv が無い場合、または --all を付けた場合は、対応表.csv のあるフォルダをすべて取り込む。
 *
 * やること:
 *   - 素材フォルダ直下の「商材フォルダ」（フォルダ名 = ポータル上の研修項目名）を読む
 *     ※ 先頭が "_" や "." のフォルダ（_tools / _shared / _backup_… など）と、直下のファイル（README.md 等）は読まない
 *   - 各フォルダの 対応表.csv（UTF-8 BOM / CRLF 可）を読み、画像を
 *     public/training-visuals/<productId>/s<スライド番号>_<連番>.<拡張子> にコピー（ASCIIファイル名）
 *   - public/training-visuals/manifest.json を生成（アプリは実行時に fetch するのでJSバンドルは増えない）
 *   - 研修マスタ（src/data/*.ts）の productName とフォルダ名を照合して productId を決める
 *
 * public/training-visuals/ はこのスクリプトが毎回作り直す（手で編集しない）。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const cliArgs = process.argv.slice(2);
const includeAll = cliArgs.includes("--all");
const srcDir = path.resolve(cliArgs.find((a) => !a.startsWith("--")) || "/workspace/gurupo-training-visuals");
const outDir = path.join(repoRoot, "public", "training-visuals");
const MAX_IMAGE_BYTES = 1024 * 1024;
const ALLOWED_EXT = new Set([".png", ".webp", ".jpg", ".jpeg"]);

// 表記変更（旧フォルダ名 → 新しい研修項目名）
const LEGACY_FOLDER_ALIASES = { USENでんき: "U-POWER" };

const norm = (s) => String(s ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();

function loadMaterialIndex() {
  const files = ["trainingGenreOverviews.ts", "trainingCatalogPart1.ts", "trainingCatalogPart2.ts"];
  const byName = new Map();
  const re = /productId:\s*"([^"]+)",\s*productName:\s*"([^"]+)"/g;
  for (const f of files) {
    const text = fs.readFileSync(path.join(repoRoot, "src", "data", f), "utf8");
    for (const m of text.matchAll(re)) byName.set(norm(m[2]), m[1]);
  }
  return byName;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    if (row.some((x) => x.trim() !== "")) rows.push(row);
  }
  return rows;
}

/** "ページ: URL ／ 画像: URL ／ 確認ページ: URL" → [{label,url}] */
function parseSources(raw) {
  return String(raw ?? "")
    .split(/\s*／\s*/)
    .map((part) => {
      const m = part.match(/^\s*([^:：]+?)\s*[:：]\s*(https?:\/\/\S+)\s*$/);
      if (m) return { label: m[1].trim(), url: m[2].trim() };
      const u = part.match(/https?:\/\/\S+/);
      return u ? { label: "出典", url: u[0] } : null;
    })
    .filter(Boolean);
}

function main() {
  if (!fs.existsSync(srcDir)) {
    console.error(`素材フォルダが見つかりません: ${srcDir}`);
    process.exit(1);
  }
  const index = loadMaterialIndex();
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const manifest = { generatedAt: new Date().toISOString(), items: {} };
  const warnings = [];
  let imageCount = 0;
  let totalBytes = 0;

  // _progress.csv で「完了」になっているフォルダ名
  let doneFolders = null;
  const progressPath = path.join(srcDir, "_progress.csv");
  if (!includeAll && fs.existsSync(progressPath)) {
    const pRows = parseCsv(fs.readFileSync(progressPath, "utf8"));
    const pHeader = pRows.shift() ?? [];
    const iFolder = pHeader.findIndex((h) => norm(h).startsWith("フォルダ名"));
    const iState = pHeader.findIndex((h) => norm(h) === "状態");
    if (iFolder >= 0 && iState >= 0) {
      doneFolders = new Set(pRows.filter((r) => norm(r[iState]) === "完了").map((r) => norm(LEGACY_FOLDER_ALIASES[norm(r[iFolder])] ?? r[iFolder])));
    }
  }

  const entries = fs
    .readdirSync(srcDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("."))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b, "ja"));

  for (const folder of entries) {
    const folderPath = path.join(srcDir, folder);
    const csvPath = path.join(folderPath, "対応表.csv");
    if (doneFolders && !doneFolders.has(norm(LEGACY_FOLDER_ALIASES[folder] ?? folder))) {
      warnings.push(`[skip] ${folder}: _progress.csv で「完了」になっていないため取り込みません（--all で強制）`);
      continue;
    }
    if (!fs.existsSync(csvPath)) {
      warnings.push(`[skip] ${folder}: 対応表.csv がありません`);
      continue;
    }
    const lookupName = norm(LEGACY_FOLDER_ALIASES[folder] ?? folder);
    const productId = index.get(lookupName);
    if (!productId) {
      warnings.push(`[skip] ${folder}: 研修マスタに同じ名前の項目がありません（フォルダ名をポータル上の表記に合わせてください）`);
      continue;
    }
    const rows = parseCsv(fs.readFileSync(csvPath, "utf8"));
    const header = rows.shift() ?? [];
    const col = (name) => header.findIndex((h) => norm(h) === name);
    const iNo = col("スライド番号");
    const iTitle = col("スライド名");
    const iFile = col("画像ファイル名");
    const iSrc = col("出典URL");
    const iBody = col("本文");
    if ([iNo, iTitle, iFile, iSrc, iBody].some((i) => i < 0)) {
      warnings.push(`[skip] ${folder}: 対応表.csv の列名が想定と違います (${header.join(",")})`);
      continue;
    }
    const slides = new Map();
    const perSlideCounter = new Map();
    const productOut = path.join(outDir, productId);
    fs.mkdirSync(productOut, { recursive: true });

    for (const r of rows) {
      const no = Number(norm(r[iNo]));
      if (!Number.isInteger(no) || no < 1 || no > 5) {
        warnings.push(`[row] ${folder}: スライド番号が不正 (${r[iNo]})`);
        continue;
      }
      const file = norm(r[iFile]);
      const ext = path.extname(file).toLowerCase();
      const imgPath = path.join(folderPath, file);
      if (!ALLOWED_EXT.has(ext) || !fs.existsSync(imgPath)) {
        warnings.push(`[row] ${folder}: 画像がありません/形式不可 (${file})`);
        continue;
      }
      const size = fs.statSync(imgPath).size;
      if (size > MAX_IMAGE_BYTES) {
        warnings.push(`[row] ${folder}: 1MB超のため除外 (${file}, ${size} bytes)`);
        continue;
      }
      const n = (perSlideCounter.get(no) ?? 0) + 1;
      perSlideCounter.set(no, n);
      const outName = `s${no}_${n}${ext === ".jpeg" ? ".jpg" : ext}`;
      fs.copyFileSync(imgPath, path.join(productOut, outName));
      imageCount += 1;
      totalBytes += size;
      const slide = slides.get(no) ?? { no, title: norm(r[iTitle]), images: [] };
      slide.images.push({
        src: `/training-visuals/${productId}/${outName}`,
        caption: String(r[iBody] ?? "").trim(),
        sources: parseSources(r[iSrc]),
        originalFile: file,
      });
      slides.set(no, slide);
    }

    if (slides.size === 0) {
      fs.rmSync(productOut, { recursive: true, force: true });
      warnings.push(`[skip] ${folder}: 有効な行がありません`);
      continue;
    }
    manifest.items[productId] = {
      folder,
      productName: lookupName,
      slides: [...slides.values()].sort((a, b) => a.no - b.no),
    };
    console.log(`✓ ${folder} → ${productId}（${[...slides.values()].reduce((s, x) => s + x.images.length, 0)}枚）`);
  }

  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`\n取り込み: ${Object.keys(manifest.items).length}項目 / 画像${imageCount}枚 / 合計 ${(totalBytes / 1024).toFixed(0)}KB`);
  console.log(`出力先: ${path.relative(repoRoot, outDir)}/`);
  if (warnings.length) {
    console.log("\n注意:");
    warnings.forEach((w) => console.log("  " + w));
  }
}

main();

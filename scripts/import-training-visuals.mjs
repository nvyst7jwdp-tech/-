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
 *   - 各フォルダの 対応表.csv（UTF-8 BOM / CRLF 可）を読み、画像を取り込む
 *       ・商材フォルダ内の画像 → public/training-visuals/<productId>/s<スライド番号>_<連番>.<拡張子>
 *       ・_shared/ への参照（`_shared/サービス/file.webp`・`../_shared/...`）、
 *         または商材フォルダに無く _shared にある同名ファイル、
 *         または商材フォルダ内のファイルが _shared の原本と同一バイト →
 *         public/training-visuals/_shared/<一意名> に1回だけコピーし、複数項目から同じ URL を参照
 *   - 参照した画像がどこにも無い場合は、一覧を出して終了コード 1
 *   - public/training-visuals/manifest.json を生成（アプリは実行時に fetch するのでJSバンドルは増えない）
 *   - 研修マスタ（src/data/*.ts）の productName とフォルダ名を照合して productId を決める
 *
 * public/training-visuals/ はこのスクリプトが毎回作り直す（手で編集しない）。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";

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

function extOf(file) {
  const ext = path.extname(file).toLowerCase();
  return ext === ".jpeg" ? ".jpg" : ext;
}

function isInside(abs, root) {
  const a = path.resolve(abs);
  const r = path.resolve(root);
  return a === r || a.startsWith(r + path.sep);
}

function sha256(abs) {
  return crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex");
}

function slugSharedRel(rel) {
  const ext = extOf(rel);
  const base = rel.slice(0, rel.length - path.extname(rel).length);
  const slug =
    base
      .normalize("NFKC")
      .replace(/[\\/]+/g, "__")
      .replace(/[^A-Za-z0-9._-]+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "") || "img";
  return slug + ext;
}

function indexShared(sharedDir) {
  const byName = new Map();
  const byHash = new Map();
  if (!fs.existsSync(sharedDir)) return { byName, byHash };
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(abs);
      else if (ent.isFile() && ALLOWED_EXT.has(path.extname(ent.name).toLowerCase())) {
        const rel = path.relative(sharedDir, abs).split(path.sep).join("/");
        const name = path.basename(abs);
        if (!byName.has(name)) byName.set(name, []);
        byName.get(name).push({ abs, rel });
        byHash.set(sha256(abs), { abs, rel });
      }
    }
  };
  walk(sharedDir);
  return { byName, byHash };
}

/**
 * 対応表の「画像ファイル名」を実ファイルに解決する。
 *  - `_shared/...` や `../_shared/...` は素材ルートの _shared 配下だけを見る
 *  - 商材フォルダのローカルファイルを優先。ただし中身が _shared の原本と同じなら共有扱いで重複コピーしない
 *  - ローカルに無い場合、_shared 配下の同名ファイルを探す
 */
function resolveImage(fileField, folderPath, folderName, srcDir, sharedDir, sharedIndex) {
  const raw = String(fileField ?? "").trim().replace(/\\/g, "/");
  if (!raw) return { error: "ファイル名が空です" };
  const cleaned = raw.replace(/^\.\//, "");
  const ext = path.extname(cleaned).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) return { error: `形式不可 (${cleaned})` };

  const parts = cleaned.split("/").filter((p) => p && p !== ".");
  const sharedAt = parts.indexOf("_shared");
  if (sharedAt >= 0) {
    if (parts.some((p) => p === "..")) return { error: `_shared 参照が不正です (${raw})` };
    const rel = parts.slice(sharedAt + 1).join("/");
    if (!rel) return { error: `_shared のファイル名が空です (${raw})` };
    const abs = path.resolve(sharedDir, rel);
    if (!isInside(abs, sharedDir)) return { error: `_shared の外を指しています (${raw})` };
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      return { error: `_shared に画像がありません (${raw} → ${rel})` };
    }
    return { abs, fromShared: true, sharedRel: path.relative(sharedDir, abs).split(path.sep).join("/") };
  }

  if (parts.includes("..")) return { error: `パスが不正です (${raw})` };

  const local = path.resolve(folderPath, cleaned);
  if (isInside(local, folderPath) && fs.existsSync(local) && fs.statSync(local).isFile()) {
    const hit = sharedIndex.byHash.get(sha256(local));
    if (hit) return { abs: hit.abs, fromShared: true, sharedRel: hit.rel };
    return { abs: local, fromShared: false };
  }

  if (parts.length === 1) {
    const hits = sharedIndex.byName.get(path.basename(cleaned)) ?? [];
    if (hits.length === 1) return { abs: hits[0].abs, fromShared: true, sharedRel: hits[0].rel };
    if (hits.length > 1) {
      const prefix = hits.filter((h) => folderName.startsWith(h.rel.split("/")[0]));
      if (prefix.length === 1) return { abs: prefix[0].abs, fromShared: true, sharedRel: prefix[0].rel };
      return {
        error: `_shared に同名ファイルが複数あり、どれを使うか決まりません (${cleaned} → ${hits.map((h) => h.rel).join(", ")})`,
      };
    }
  }

  return { error: `画像がありません (${raw})` };
}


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
  const missing = [];
  let imageCount = 0;
  let totalBytes = 0;
  let sharedCopyCount = 0;
  const sharedDir = path.join(srcDir, "_shared");
  const sharedIndex = indexShared(sharedDir);
  /** sharedRel → public URL（同じ原本は1回だけコピー） */
  const sharedOut = new Map();
  const sharedOutDir = path.join(outDir, "_shared");
  const usedSharedSlugs = new Set();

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
      const file = String(r[iFile] ?? "").trim();
      const resolved = resolveImage(file, folderPath, folder, srcDir, sharedDir, sharedIndex);
      if (resolved.error) {
        missing.push(`[missing] ${folder}: ${resolved.error}`);
        continue;
      }
      const size = fs.statSync(resolved.abs).size;
      if (size > MAX_IMAGE_BYTES) {
        warnings.push(`[row] ${folder}: 1MB超のため除外 (${file}, ${size} bytes)`);
        continue;
      }
      let srcUrl;
      if (resolved.fromShared) {
        if (sharedOut.has(resolved.sharedRel)) {
          srcUrl = sharedOut.get(resolved.sharedRel);
        } else {
          let slug = slugSharedRel(resolved.sharedRel);
          if (usedSharedSlugs.has(slug)) {
            const stem = slug.slice(0, slug.length - path.extname(slug).length);
            slug = `${stem}_${sha256(resolved.abs).slice(0, 8)}${extOf(slug)}`;
          }
          usedSharedSlugs.add(slug);
          fs.mkdirSync(sharedOutDir, { recursive: true });
          fs.copyFileSync(resolved.abs, path.join(sharedOutDir, slug));
          srcUrl = `/training-visuals/_shared/${slug}`;
          sharedOut.set(resolved.sharedRel, srcUrl);
          sharedCopyCount += 1;
          totalBytes += size;
        }
      } else {
        const n = (perSlideCounter.get(no) ?? 0) + 1;
        perSlideCounter.set(no, n);
        const outName = `s${no}_${n}${extOf(resolved.abs)}`;
        fs.copyFileSync(resolved.abs, path.join(productOut, outName));
        srcUrl = `/training-visuals/${productId}/${outName}`;
        totalBytes += size;
      }
      imageCount += 1;
      const slide = slides.get(no) ?? { no, title: norm(r[iTitle]), images: [] };
      slide.images.push({
        src: srcUrl,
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

  if (missing.length) {
    console.error(`\n画像が足りないため取り込みを中止します（${missing.length}件）:`);
    missing.forEach((w) => console.error("  " + w));
    if (warnings.length) {
      console.error("\nその他の注意:");
      warnings.forEach((w) => console.error("  " + w));
    }
    process.exit(1);
  }

  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`\n取り込み: ${Object.keys(manifest.items).length}項目 / 画像${imageCount}枚 / 合計 ${(totalBytes / 1024).toFixed(0)}KB`);
  if (sharedOut.size) {
    console.log(`共有画像: _shared から ${sharedCopyCount}ファイルを1回ずつコピー（参照 ${[...sharedOut.keys()].length}種）`);
  }
  console.log(`出力先: ${path.relative(repoRoot, outDir)}/`);
  if (warnings.length) {
    console.log("\n注意:");
    warnings.forEach((w) => console.log("  " + w));
  }
}

main();

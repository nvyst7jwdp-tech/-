// 「失注」が正式なステータスとして読み込みで残ることの確かめ
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "store-status-"));
const stubs = path.join(root, "scripts", "stubs", "botmeet");
const bundle = path.join(tmp, "m.mjs");
const entry = path.join(tmp, "entry.ts");
fs.writeFileSync(
  entry,
  [
    `export { normalizeStoreStatus } from ${JSON.stringify(path.join(root, "src/services/storesService.ts"))};`,
    `export { STORE_STATUS_LIST } from ${JSON.stringify(path.join(root, "src/components/CustomerMap.tsx"))};`,
    `export { getStatusToken } from ${JSON.stringify(path.join(root, "src/lib/statusTokens.ts"))};`,
    `export { canCopyForStatus } from ${JSON.stringify(path.join(root, "src/lib/contactHandling.ts"))};`,
  ].join("\n")
);
execFileSync(
  path.join(root, "node_modules", ".bin", "esbuild"),
  [
    entry,
    "--bundle",
    "--format=esm",
    "--platform=browser",
    "--jsx=automatic",
    "--loader:.css=empty",
    `--outfile=${bundle}`,
    `--alias:firebase/app=${path.join(stubs, "firebase-app.js")}`,
    `--alias:firebase/auth=${path.join(stubs, "firebase-auth.js")}`,
    `--alias:firebase/firestore=${path.join(stubs, "firebase-firestore.js")}`,
    `--alias:firebase/storage=${path.join(stubs, "firebase-storage.js")}`,
    `--define:import.meta.env={"VITE_FIREBASE_API_KEY":"x","VITE_FIREBASE_AUTH_DOMAIN":"x","VITE_FIREBASE_PROJECT_ID":"test-proj"}`,
    "--log-level=warning",
    "--banner:js=import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
  ],
  { stdio: "inherit" }
);
const m: any = await import(pathToFileURL(bundle).href);

let ng = 0;
const check = (c: boolean, msg: string) => {
  if (!c) {
    ng++;
    console.error("NG", msg);
  }
};
check(m.normalizeStoreStatus("失注") === "失注", "失注はそのまま");
check(m.normalizeStoreStatus(" 失注 ") === "失注", "前後の空白");
check(m.normalizeStoreStatus("再訪問") === "再訪問", "再訪問は変わらない");
check(m.normalizeStoreStatus("再対応") === "再訪問", "再対応は再訪問");
check(m.normalizeStoreStatus("???") === "キック", "知らない値はキック");
check(m.STORE_STATUS_LIST.includes("失注"), "一覧に失注");
check(m.getStatusToken("失注").symbol !== m.getStatusToken("キック").symbol, "失注の記号はキックと別");
check(m.canCopyForStatus("失注") === true, "失注でもコピー可");
check(m.canCopyForStatus("対応中") === true, "対応中でもコピー可（コピーで自動登録したあとも続けてコピーできる）");
check(m.canCopyForStatus("アポ獲得") === false && m.canCopyForStatus("契約済み") === false, "アポ獲得・契約済みはコピーできない");
fs.rmSync(tmp, { recursive: true, force: true });
if (ng) process.exit(1);
console.log("storeStatus ok");

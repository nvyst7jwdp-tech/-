/**
 * ボット録音（Google Meet）の完了→文字起こし貼り付けのテスト（gurupo-botmeet）。
 * Firestore と Firebase はメモリ上の代替に差し替え、esbuild でまとめてから動かす。
 * 確かめること：完了で「文字起こし待ち」の記録が1件だけできる（二重完了でも増えない）、
 * 貼り付けた文字起こしが同じ記録に入り transcriptPending が外れる、マイクを使わない、
 * 進行中に別の開始をしない。
 * 実行: node --experimental-strip-types scripts/botMeetFinish.test.ts
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const mem = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
};
(globalThis as any).window = globalThis;
const gumCalls = { n: 0 };
Object.defineProperty(globalThis, "navigator", {
  value: {
    mediaDevices: {
      getUserMedia: async () => {
        gumCalls.n++;
        throw new Error("no mic in test");
      },
    },
  },
  configurable: true,
});
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "botmeet-finish-"));
const stubs = path.join(root, "scripts", "stubs", "botmeet");
const bundle = path.join(tmp, "store.mjs");
const entry = path.join(tmp, "entry.ts");
fs.writeFileSync(
  entry,
  [
    `export * from ${JSON.stringify(path.join(root, "src/services/interviewSessionStore.ts"))};`,
    `export { analyzeTranscriptIntoRecording, createBotWaitingRecording } from ${JSON.stringify(path.join(root, "src/services/recordingService.ts"))};`,
  ].join("\n")
);
execFileSync(
  path.join(root, "node_modules", ".bin", "esbuild"),
  [
    entry,
    "--bundle",
    "--format=esm",
    "--platform=browser",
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
const store: any = await import(pathToFileURL(bundle).href);

const recs = () => [...(globalThis.__fs.stores.get("recordings") || new Map()).entries()];
const profile = { uid: "u1", name: "担当" };
const shop = { id: "s1", name: "テスト店", appointmentDate: "2026-12-05", appointmentTime: "10:00" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(n, c) { if (c) { pass++; console.log("ok ", n); } else { fail++; console.error("NG ", n); } }

// bot start
const started = store.beginInterviewSessionState(profile, shop, { bot: true, botSessionId: "bs-1" });
check("bot開始できる", started === true);
check("recordingMode=bot", store.getInterviewSessionState().recordingMode === "bot");
check("マイクを使わない", gumCalls.n === 0);

// double finish
const r1 = store.finishInterviewNonBlocking(profile);
const r2 = store.finishInterviewNonBlocking(profile);
check("1回目の完了 true", r1 === true);
check("二重完了の2回目 false", r2 === false);
await sleep(300);
let list = recs();
check("記録は1件", list.length === 1);
const [id, d] = list[0] || ["", {}];
check("source=bot", d.source === "bot");
check("transcriptPending=true", d.transcriptPending === true);
check("status=completed", d.status === "completed");
check("botSessionId", d.botSessionId === "bs-1");
check("完了後セッション終了", !store.getInterviewSessionState().isSessionActive);

// double tap after release
const r3 = store.finishInterviewNonBlocking(profile);
check("セッション終了後の完了も false", r3 === false);
await sleep(100);
check("記録は増えない", recs().length === 1);

// analyze into same record
const text = "【取材担当】本日はよろしくお願いします。お店の営業時間やお休みの日について教えてください。\n【オーナー】よろしくお願いします。営業は11時から22時まで、定休日は火曜日です。ランチは平日のみで、夜は宴会のお客様が多いです。";
await store.analyzeTranscriptIntoRecording({ recordingId: id, transcriptText: text, title: d.title, storeName: d.storeName, speakerName: "担当" });
await sleep(300);
list = recs();
check("解析しても記録は1件のまま", list.length === 1);
check("同じ記録に入る", list[0][0] === id);
check("transcriptPending解除", list[0][1].transcriptPending === false);
check("sourceTranscript保存", typeof list[0][1].sourceTranscript === "string" && list[0][1].sourceTranscript.includes("火曜日"));

// short text rejected, record unchanged
let threw = false;
try { await store.analyzeTranscriptIntoRecording({ recordingId: id, transcriptText: "短い", title: "t", speakerName: "担当" }); } catch { threw = true; }
check("短い文字起こしは拒否", threw);
check("拒否後も1件", recs().length === 1);

// after finish, new bot start works and keeps same record count
const again = store.beginInterviewSessionState(profile, shop, { bot: true, botSessionId: "bs-2" });
check("完了後は新しく始められる", again === true);
check("進行中は別の開始を止める", store.beginInterviewSessionState(profile, null, { bot: true }) === false);
check("マイクは使わない", gumCalls.n === 0);
const r4 = store.finishInterviewNonBlocking(profile);
check("2件目の完了", r4 === true);
await sleep(300);
check("記録は2件", recs().length === 2);
console.log(`passed=${pass} failed=${fail}`);

fs.rmSync(tmp, { recursive: true, force: true });
process.exit(fail ? 1 : 0);

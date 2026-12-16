/**
 * 取材の完了→Claude の取り込みのテスト（gurupo-voicememo）。
 * Firestore と Firebase はメモリ上の代替に差し替え、esbuild でまとめてから動かす。
 * 確かめること：完了で音声なしの記録が1件だけできる（二重完了でも増えない）、
 * Claude の解析結果が同じ記録に入る、マイクを使わない、進行中に別の開始をしない、
 * 以前の Meet 録音の下書きもボイスメモの取材として再開できる。
 * 実行: node --experimental-strip-types scripts/interviewFinish.test.ts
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
// 以前の Meet 録音の途中保存（再開待ち）
mem.set(
  "gurupo_active_interview_v1",
  JSON.stringify({
    isSessionActive: true,
    activeStep: 3,
    sessionStore: { id: "s0", name: "前の店" },
    recordingMode: "bot",
    botSessionId: "old-1",
    botMeetLink: "https://meet.google.com/abc-defg-hij",
  })
);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "interview-finish-"));
const stubs = path.join(root, "scripts", "stubs", "botmeet");
const bundle = path.join(tmp, "store.mjs");
const entry = path.join(tmp, "entry.ts");
fs.writeFileSync(
  entry,
  [
    `export * from ${JSON.stringify(path.join(root, "src/services/interviewSessionStore.ts"))};`,
    `export { saveManusAnalysisImport } from ${JSON.stringify(path.join(root, "src/services/recordingService.ts"))};`,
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

// 以前の Meet 録音の下書きは、ボイスメモの取材として再開できる
const pending = store.getInterviewSessionState().pendingResume;
check("以前の下書きが再開待ちになる", pending?.sessionStore?.name === "前の店" && pending.activeStep === 3);
check("下書きに Meet の項目が残らない", pending && !("botSessionId" in pending) && !("recordingMode" in pending));
check("再開待ちの間は新しく始めない", store.beginInterviewSessionState(shop) === false);
store.discardResumeInterview();
check("破棄すると再開待ちが消える", store.getInterviewSessionState().pendingResume === null);

// 開始
const started = store.beginInterviewSessionState(shop);
check("開始できる", started === true);
check("Meet の状態を持たない", !("recordingMode" in store.getInterviewSessionState()) && !("botMeetLink" in store.getInterviewSessionState()));
check("進行中は別の開始を止める", store.beginInterviewSessionState(null) === false);
check("マイクを使わない", gumCalls.n === 0);

// 店と結果を選ばないと保存しない
store.updateSessionFields({ outcome: "" });
check("結果を選ばないと保存しない", store.finishInterviewNonBlocking(profile) === false);
await sleep(50);
check("選ばないうちは記録ができない", recs().length === 0);
store.updateSessionFields({ outcome: "掲載のみ", errorMsg: "" });

// 二重完了
const r1 = store.finishInterviewNonBlocking(profile);
const r2 = store.finishInterviewNonBlocking(profile);
check("1回目の完了 true", r1 === true);
check("二重完了の2回目 false", r2 === false);
await sleep(300);
let list = recs();
check("記録は1件", list.length === 1);
const [id, d] = list[0] || ["", {}];
check("音声なし・完了の状態で保存", d.status === "completed" && d.storagePath === "" && d.audioUrl === "");
check("Meet 録音の印は付かない", d.source !== "bot" && !d.transcriptPending);
check("完了後セッション終了", !store.getInterviewSessionState().isSessionActive);
const finished = store.getInterviewSessionState().finishedRecord;
check("取り込み先の記録IDが出る", finished?.recordId === id);
store.clearFinishedRecord();
check("受け取ったら消える", store.getInterviewSessionState().finishedRecord === null);

const r3 = store.finishInterviewNonBlocking(profile);
check("セッション終了後の完了は false", r3 === false);
await sleep(100);
check("記録は増えない", recs().length === 1);

// Claude の解析結果を同じ記録に取り込む
const analysis = {
  summaryPoints: ["定休日は火曜日"],
  productProposals: [],
  outPoints: [],
  feedback: { goodPoints: [], improvements: [], nextAdvices: [], nextAdvice: "" },
  tasks: ["お礼を伝える"],
};
await store.saveManusAnalysisImport({ profile, store: { id: shop.id, name: shop.name }, existingRecordId: id, analysis, transcript: "【オーナー】定休日は火曜日です。" });
await sleep(100);
list = recs();
check("取り込んでも記録は1件のまま", list.length === 1);
check("同じ記録に入る", list[0][0] === id);
check("文字起こしを保存", String(list[0][1].transcript).includes("火曜日"));
check("要点を保存", list[0][1].summaryPoints?.[0] === "定休日は火曜日");
check("マイクは使わない", gumCalls.n === 0);
console.log(`passed=${pass} failed=${fail}`);

fs.rmSync(tmp, { recursive: true, force: true });
process.exit(fail ? 1 : 0);

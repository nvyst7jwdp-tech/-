// 取材の送信待ち（電波がないときに端末に残す）の確かめ
import {
  INTERVIEW_OUTBOX_KEY,
  addOutboxJob,
  outboxJobsFor,
  readOutbox,
  removeOutboxJob,
  withTimeout,
  type InterviewOutboxJob,
} from "../src/lib/interviewOutbox.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

const mem = new Map<string, string>();
const storage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};

const job = (id: string, uid: string, at: string): InterviewOutboxJob => ({
  recordId: id,
  ownerUid: uid,
  ownerName: "テスト",
  storeId: "s1",
  storeName: "焼肉たろう",
  outcome: "再対応",
  followUpDate: "2026-12-20",
  followUpTime: "10:00",
  selectedProducts: ["a"],
  contractProducts: [],
  interviewDate: "2026-12-16",
  queuedAt: at,
});

check(readOutbox(storage).length === 0, "最初は空");
check(readOutbox(null).length === 0, "端末に残せないときは空");
addOutboxJob(storage, job("r2", "u1", "2026-12-16T10:00:00Z"));
addOutboxJob(storage, job("r1", "u1", "2026-12-16T09:00:00Z"));
addOutboxJob(storage, job("r3", "u2", "2026-12-16T08:00:00Z"));
check(readOutbox(storage).length === 3, "3件残る");
const mine = outboxJobsFor(storage, "u1");
check(mine.length === 2 && mine[0].recordId === "r1", "自分の分だけ古い順");
// 同じ id は置き換え（二重にしない）
addOutboxJob(storage, { ...job("r1", "u1", "2026-12-16T09:00:00Z"), outcome: "契約済み" });
check(outboxJobsFor(storage, "u1").length === 2, "同じ id は増えない");
check(outboxJobsFor(storage, "u1")[0].outcome === "契約済み", "同じ id は新しい中身に");
removeOutboxJob(storage, "r1");
check(outboxJobsFor(storage, "u1").map((j) => j.recordId).join() === "r2", "送れたものは消える");
removeOutboxJob(storage, "r2");
removeOutboxJob(storage, "r3");
check(!mem.has(INTERVIEW_OUTBOX_KEY), "空になったら保存場所ごと消す");
// 壊れた中身は捨てる
mem.set(INTERVIEW_OUTBOX_KEY, "{こわれ");
check(readOutbox(storage).length === 0, "読めない中身は空");
mem.set(INTERVIEW_OUTBOX_KEY, JSON.stringify([{ recordId: "x" }, job("r9", "u1", "t"), 3]));
check(readOutbox(storage).length === 1, "形のおかしいものは捨てる");

// 端末に書けないときは ok=false（取材を閉じず下書きを残すために呼び出し元へ伝える）
const brokenStorage = {
  getItem: () => null,
  setItem: () => {
    throw new Error("QuotaExceededError");
  },
  removeItem: () => {},
};
check(addOutboxJob(brokenStorage, job("rx", "u1", "t")).ok === false, "書き込み失敗は ok=false");
check(addOutboxJob(null, job("rx", "u1", "t")).ok === false, "保存場所がないときは ok=false");
check(addOutboxJob(storage, job("ry", "u1", "t")).ok === true, "書けたときは ok=true");
removeOutboxJob(storage, "ry");

// 送信待ちに書けなかったとき取材を閉じない・保存中は中断しない・再保存は結果だけ上書き（ソースの確かめ）
const { readFileSync } = await import("node:fs");
const sessionSrc = readFileSync("src/services/interviewSessionStore.ts", "utf8");
check(/if \(!queued\.ok\)/.test(sessionSrc) && sessionSrc.includes("端末に保存できませんでした。電波のある所で保存してください"), "送信待ちに書けなければ閉じずに知らせる");
check(/export function cancelInterviewSessionState\(\): void \{\s*\/\/[^\n]*\n\s*if \(finishInProgress/.test(sessionSrc), "保存中は中断しない（保険）");
const recSrc = readFileSync("src/services/recordingService.ts", "utf8");
const resave = recSrc.slice(recSrc.indexOf("前の保存が届いている"), recSrc.indexOf("savedId = newRecordId"));
check(resave.includes("updateDoc(ref"), "再保存は updateDoc で上書き");
check(["outcome", "followUpDate", "followUpTime", "selectedProducts", "contractProducts", "interviewDate"].every((k) => resave.includes(k)), "結果に関わる項目を上書き");
check(!/transcript|summaryPoints|feedback|tasks|productProposals/.test(resave.replace(/\/\/[^\n]*/g, "")), "解析は上書きしない");
const screenSrc = readFileSync("src/components/RecordingScreen.tsx", "utf8");
check(screenSrc.includes("disabled={session.finishInProgress}") && screenSrc.includes("if (!session.finishInProgress) cancelInterviewSessionState()"), "保存中は中断ボタンが押せない");

// 時間切れ
const slow = new Promise<number>((r) => setTimeout(() => r(1), 50));
let timedOut = "";
await withTimeout(slow, 5, "時間切れ").catch((e: Error) => (timedOut = e.message));
check(timedOut === "時間切れ", "時間がかかりすぎたら止める");
check((await withTimeout(Promise.resolve(2), 50, "x")) === 2, "間に合えばそのまま");

console.log(`取材の送信待ち: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

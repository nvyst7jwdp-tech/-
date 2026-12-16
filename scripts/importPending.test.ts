// 取材の取り込み前の見分け方の確かめ
import { countImportPending, isImportPending } from "../src/lib/importPending.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(isImportPending({ status: "completed", summaryPoints: [] }), "結果だけ保存した記録は取り込み前");
check(isImportPending({ status: "completed", summaryPoints: ["  "] }), "空白だけのまとめも取り込み前");
check(!isImportPending({ status: "completed", summaryPoints: [], analysisSource: "manus" }), "取り込んだら外す");
check(!isImportPending({ status: "completed", summaryPoints: ["要点"] }), "以前の音声解析で終わった記録は外す");
check(isImportPending({ status: "processing", summaryPoints: [] }) && isImportPending({ status: "error" }), "解析中・失敗は取り込み前");
check(isImportPending({ status: "completed", summaryPoints: ["x"], transcriptPending: true }), "Meet の文字起こし待ち");
check(!isImportPending({ status: "uploading", summaryPoints: [] }), "送っている途中は外す");
check(!isImportPending({ status: "error", analysisSource: "manus" }), "失敗でも取り込んだら外す");

const recs = [
  { ownerUid: "a", status: "completed", summaryPoints: [] },
  { ownerUid: "a", status: "completed", summaryPoints: [], analysisSource: "manus" },
  { ownerUid: "b", status: "completed", summaryPoints: [] },
  { ownerUid: "a", status: "error" },
];
check(countImportPending(recs, "a") === 2, "自分の分だけ数える");
check(countImportPending([], "a") === 0, "ないとき0");

console.log(`取り込み前: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

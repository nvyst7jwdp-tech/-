// 取材の取り込み前の見分け方の確かめ
import { countImportPending, isImportPending, listImportPending } from "../src/lib/importPending.ts";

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

// ホームに並べる店名の一覧（新しい順・自分の分だけ）
{
  const list = listImportPending(
    [
      { id: "1", ownerUid: "a", storeName: "焼肉たろう", recordedAt: "2026-12-10T10:00:00Z", interviewDate: "2026-12-10" },
      { id: "2", ownerUid: "a", storeName: " そば処はな ", recordedAt: "2026-12-14T10:00:00Z" },
      { id: "3", ownerUid: "a", storeName: "済んだ店", analysisSource: "manus", recordedAt: "2026-12-15T10:00:00Z" },
      { id: "4", ownerUid: "b", storeName: "人の店", recordedAt: "2026-12-16T10:00:00Z" },
      { id: "5", ownerUid: "a", storeName: "", recordedAt: "2026-12-12T10:00:00Z" },
    ],
    "a"
  );
  check(list.map((x) => x.id).join() === "2,5,1", "取り込み前の自分の記録を新しい順に");
  check(list[0].storeName === "そば処はな" && list[0].date === "2026-12-14", "店名の空白を取り、日付は記録の日");
  check(list[2].date === "2026-12-10", "取材の日があればそれを使う");
  check(list[1].storeName === "", "店名のない記録も出す（画面で店舗未設定と出す）");
}

console.log(`取り込み前: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

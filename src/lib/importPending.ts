// 取材の記録が「Claude の取り込み前」かを見分ける（保存の形は変えない。今ある項目を読むだけ）。
// ボイスメモの取材は、終えたときに結果だけの記録（まとめなし）を作り、文字起こしを Claude で解析して取り込むとまとめが入る。
// 取り込むと analysisSource が "manus" になる。以前の音声解析で止まった記録（解析中・失敗）や、
// 以前の Meet 録音の文字起こし待ちも、取り込むまでは取り込み前として数える。

export interface ImportPendingLike {
  ownerUid?: string;
  status?: string;
  analysisSource?: string;
  summaryPoints?: string[];
  transcriptPending?: boolean;
}

/** 取り込み前か。取り込み済み（analysisSource が manus）と、送っている途中のものは外す */
export function isImportPending(rec: ImportPendingLike): boolean {
  if (rec.analysisSource === "manus") return false;
  if (rec.status === "uploading") return false;
  if (rec.status === "processing" || rec.status === "error") return true;
  if (rec.transcriptPending) return true;
  // 以前の音声解析で終わった記録はまとめがある。まとめのない完了の記録は、結果だけ保存して取り込んでいないもの
  return (rec.summaryPoints ?? []).filter((s) => s.trim()).length === 0;
}

/** 自分の記録のうち、取り込み前の件数 */
export function countImportPending(records: ImportPendingLike[], uid: string): number {
  return records.filter((r) => r.ownerUid === uid && isImportPending(r)).length;
}

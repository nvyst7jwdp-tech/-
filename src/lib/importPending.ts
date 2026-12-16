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

export interface ImportPendingItem {
  id: string;
  storeName: string;
  /** 取材の日（YYYY-MM-DD）。なければ記録の時刻の日付 */
  date: string;
}

/** 自分の記録のうち、取り込み前のものを新しい順に（ホームで店名を並べる用） */
export function listImportPending(
  records: (ImportPendingLike & { id: string; storeName?: string; interviewDate?: string; recordedAt?: string })[],
  uid: string
): ImportPendingItem[] {
  return records
    .filter((r) => r.ownerUid === uid && isImportPending(r))
    .map((r) => ({
      id: r.id,
      storeName: (r.storeName ?? "").trim(),
      date: r.interviewDate || (r.recordedAt ?? "").slice(0, 10),
      sortKey: r.recordedAt || r.interviewDate || "",
    }))
    .sort((a, b) => (a.sortKey < b.sortKey ? 1 : a.sortKey > b.sortKey ? -1 : 0))
    .map(({ id, storeName, date }) => ({ id, storeName, date }));
}

/** 自分の記録のうち、取り込み前の件数 */
export function countImportPending(records: ImportPendingLike[], uid: string): number {
  return records.filter((r) => r.ownerUid === uid && isImportPending(r)).length;
}

export interface ImportTargetLike extends ImportPendingLike {
  id: string;
  storeId?: string;
  storeName?: string;
  recordedAt?: string;
}

/** 取り込み先の記録が、選んだ店のものか（店の id があれば id で、なければ店名で見る） */
export function isRecordOfStore(rec: ImportTargetLike, store: { id: string; name: string }): boolean {
  return store.id ? rec.storeId === store.id : (rec.storeName ?? "") === store.name;
}

/**
 * 取り込み先の初期値。その店の自分の記録のうち、取り込み前でいちばん新しいもの。
 * なければ null（新しい記録）。同じ取材の記録が2件にならないようにするため。
 */
export function defaultImportTargetId(
  records: ImportTargetLike[],
  uid: string,
  store: { id: string; name: string } | null
): string | null {
  if (!store || (!store.id && !store.name)) return null;
  const hit = records
    .filter((r) => r.ownerUid === uid && r.status !== "uploading" && isRecordOfStore(r, store) && isImportPending(r))
    .sort((a, b) => (b.recordedAt ?? "").localeCompare(a.recordedAt ?? ""))[0];
  return hit ? hit.id : null;
}

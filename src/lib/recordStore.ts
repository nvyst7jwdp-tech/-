// 店のない取材の記録（「取材記録 2026-12-14」など）の見分け方と、店を選び直したときの名前の直し方。
// 保存の形は変えない。直すのは利用者が店を選んだ1件だけ（storeId・storeName と、決まった形の名前）。

/** 店が決まっていない記録か（店名が空か空白だけ） */
export function isStoreMissing(rec: { storeName?: string | null }): boolean {
  return !(rec.storeName ?? "").trim();
}

/**
 * 店を選んだあとの名前。アプリが店なしで付けた決まった形の名前（「取材記録 YYYY-MM-DD」「取材録音」「空」）だけ
 * 「店名 取材」に直し、人が付けた名前はそのまま残す（null）。
 */
export function retitleForStore(title: string, storeName: string): string | null {
  const t = (title ?? "").trim();
  const name = storeName.trim();
  if (!name) return null;
  if (!t || t === "取材録音" || /^取材記録 \d{4}-\d{2}-\d{2}$/.test(t)) return `${name} 取材`;
  return null;
}

/** 店を選び直してよい人か（記録を書き換えられる人＝本人かリーダー。firestore.rules と同じ） */
export function canFixRecordStore(rec: { ownerUid?: string }, user: { uid: string; role?: string }): boolean {
  return rec.ownerUid === user.uid || user.role === "manager" || user.role === "admin";
}

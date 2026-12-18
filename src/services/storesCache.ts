import { collection, getDocs, type DocumentData, type QueryDocumentSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";

/**
 * 顧客（stores）全件の読み込みを、少しの間だけ使い回す（利用者の依頼：軽く・早く）。
 * ホームを開くと「顧客の一覧・ホームの集計・チーム成績」が同じ全件を読んでいたので、1回の読み込みにまとめる。
 * - 同時に呼ばれたら、同じ1回の読み込みを待つ
 * - 読んでから STORES_CACHE_MS の間は読み直さない（タブを行き来しても読み直さない）
 * - お店を書きかえたら invalidateStoresCache() で捨てる（次に開いたとき新しい中身を読む）
 * - 読めなかったときは覚えない（次に呼んだときにもう一度読む）
 */
export const STORES_CACHE_MS = 30_000;

let cached: { at: number; promise: Promise<QueryDocumentSnapshot<DocumentData>[]> } | null = null;

export function loadAllStoreDocs(now = Date.now()): Promise<QueryDocumentSnapshot<DocumentData>[]> {
  if (cached && now - cached.at < STORES_CACHE_MS) return cached.promise;
  const firestore = db;
  if (!firestore) return Promise.resolve([]);
  const promise = getDocs(collection(firestore, "stores")).then((snap) => snap.docs);
  const entry = { at: now, promise };
  cached = entry;
  promise.catch(() => {
    if (cached === entry) cached = null;
  });
  return promise;
}

/** お店を書きかえたあとに呼ぶ（ほかの人の書きかえは STORES_CACHE_MS のうちに読み直される） */
export function invalidateStoresCache(): void {
  cached = null;
}

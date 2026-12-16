import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { normalizeProductNameList } from "../data/productMaster";

/**
 * その店舗の最新の取材記録で選ばれた「提案商材」の名前を返す（読むだけ。書き込みはしない）。
 * 取材記録（recordings）は承認済みメンバーが閲覧できる。読めないときは自分の取材だけで探す。
 */
export async function fetchLatestProposedProducts(storeId: string, uid: string): Promise<string[]> {
  if (!db || !storeId) return [];
  const col = collection(db, "recordings");
  const pick = (docs: { data: () => Record<string, unknown> }[]) => {
    const rows = docs
      .map((d) => d.data())
      .filter((r) => Array.isArray(r.selectedProducts) && (r.selectedProducts as unknown[]).length > 0)
      .sort((a, b) => String(b.recordedAt ?? b.createdAt ?? "").localeCompare(String(a.recordedAt ?? a.createdAt ?? "")));
    return rows.length > 0 ? normalizeProductNameList((rows[0].selectedProducts as unknown[]).map(String)) : [];
  };
  try {
    const snap = await getDocs(query(col, where("storeId", "==", storeId)));
    return pick(snap.docs);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (!/permission|insufficient/i.test(msg)) throw err;
    const snap = await getDocs(query(col, where("storeId", "==", storeId), where("ownerUid", "==", uid)));
    return pick(snap.docs);
  }
}

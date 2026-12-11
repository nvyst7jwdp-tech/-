import { collection, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";

/**
 * メンバーの今の名前（users の name）を uid で引く。
 * 予定・顧客・取材の記録には登録したときの名前が残っているが、記録は書き換えず、表示するときに今の名前に置き換える。
 * 読めないとき（権限がない・通信できない）は空の対応表を返し、記録に残っている名前をそのまま出す。
 */
const TTL_MS = 5 * 60 * 1000;
let cached: { at: number; promise: Promise<Map<string, string>> } | null = null;

export function loadUserNames(): Promise<Map<string, string>> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.promise;
  const promise = (async () => {
    const map = new Map<string, string>();
    if (!db) return map;
    try {
      const snap = await getDocs(collection(db, "users"));
      snap.docs.forEach((d) => {
        const name = String(d.data().name ?? "").trim();
        if (name) map.set(d.id, name);
      });
    } catch {
      // 読めなければ記録の名前のまま
    }
    return map;
  })();
  cached = { at: Date.now(), promise };
  return promise;
}

/** 名前を変えた直後に呼ぶ（次に読むときに今の名前を取り直す） */
export function forgetUserNames(): void {
  cached = null;
}

/** uid の今の名前。分からなければ記録に残っている名前 */
export function nameFor(names: Map<string, string>, uid: unknown, stored: string): string {
  const key = typeof uid === "string" ? uid : "";
  return (key && names.get(key)) || stored;
}

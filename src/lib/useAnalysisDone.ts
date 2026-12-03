import { useCallback, useEffect, useState } from "react";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "./firebase";
import { vibrateOnce } from "./haptics";

export type AnalysisDoneNotice = { id: string; title: string };

/**
 * 自分の取材の解析が終わったこと（processing → completed）を、どのタブにいても知らせるための監視。
 * - 見るのは「自分の録音で status が processing のもの」だけ（firestore.rules が許している範囲の一部。ルール変更なし）。
 * - 最初の読み込みで届く分は「いま解析中」なので対象外。解析中の一覧から外れたものだけを1件読み直し、
 *   status が completed なら完了として知らせる（初回に完了済みだった録音は一覧に入らないので対象外のまま）。
 * - 知らせる時に短く1回振動する（vibrateOnce。動きを減らす設定でも止めない）。
 */
export function useAnalysisDone(uid: string | undefined): {
  notice: AnalysisDoneNotice | null;
  dismiss: () => void;
} {
  const [notice, setNotice] = useState<AnalysisDoneNotice | null>(null);

  useEffect(() => {
    if (!db || !uid) return;
    const firestore = db;
    let disposed = false;
    const unsub = onSnapshot(
      query(collection(firestore, "recordings"), where("ownerUid", "==", uid), where("status", "==", "processing")),
      (snap) => {
        for (const change of snap.docChanges()) {
          if (change.type !== "removed") continue;
          const id = change.doc.id;
          void getDoc(doc(firestore, "recordings", id))
            .then((d) => {
              if (disposed || !d.exists()) return;
              const data = d.data() as Record<string, unknown>;
              if (String(data.status ?? "") !== "completed") return;
              setNotice({ id, title: String(data.title ?? "取材録音") });
              vibrateOnce();
            })
            .catch(() => {
              // 読み直せない時は知らせない（取材タブの一覧は別に更新される）
            });
        }
      },
      () => {
        // 監視できない時は何もしない（完了バナーが出ないだけで、他の画面には影響しない）
      }
    );
    return () => {
      disposed = true;
      unsub();
    };
  }, [uid]);

  const dismiss = useCallback(() => setNotice(null), []);
  return { notice, dismiss };
}

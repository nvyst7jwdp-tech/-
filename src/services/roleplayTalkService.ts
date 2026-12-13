import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { TalkSource } from "../lib/roleplay";

/** 新しい取材から何件読むか（読みすぎない） */
const READ_LIMIT = 40;

/**
 * ロープレの参考にする、取材の文字起こし（取材タブに取り込んだもの）を読む。
 * 承認済みのメンバーは取材の記録を読める決まり（firestore.rules）。読めないときは空にする。
 * 記録は読むだけで、書き換えない。
 */
export async function fetchTalkSources(): Promise<TalkSource[]> {
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, "recordings"), orderBy("recordedAt", "desc"), limit(READ_LIMIT)));
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        const turns = Array.isArray(data.transcriptTurns)
          ? data.transcriptTurns
              .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
              .map((x) => ({ speaker: String(x.speaker ?? ""), text: String(x.text ?? "") }))
              .filter((x) => x.text)
          : [];
        const names = [data.ownerName, data.interviewerName].map((x) => String(x ?? "")).filter(Boolean);
        return {
          storeName: typeof data.storeName === "string" ? data.storeName : typeof data.title === "string" ? data.title : "",
          names,
          turns,
        };
      })
      .filter((x) => x.turns.length > 0);
  } catch {
    return [];
  }
}

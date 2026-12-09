import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";

/**
 * 成約トーク（trainingTalks）。商材ごとに「この言い方で決まった」を1行で残す。
 * ルール：承認済みメンバーは全員閲覧可。作成は本人名義のみ。本文を直せるのは本人だけ。削除は本人かリーダー。
 */
export const TALK_MAX = 120;

export type TrainingTalk = {
  id: string;
  productId: string;
  text: string;
  authorUid: string;
  authorName: string;
  createdAtMs: number;
  updatedAtMs: number | null;
};

export type TalkMe = { uid: string; name: string; isLeader: boolean };

const COL = "trainingTalks";

/** 1行にそろえる（改行は空白に、前後の空白は取る） */
export function normalizeTalkText(raw: string): string {
  return raw.replace(/\s*[\r\n]+\s*/g, " ").trim();
}

export function isPermissionError(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: string }).code === "permission-denied";
}

function toMs(v: unknown): number | null {
  const t = v as Timestamp | null | undefined;
  return t && typeof t.toMillis === "function" ? t.toMillis() : null;
}

let meCache: { uid: string; promise: Promise<TalkMe | null> } | null = null;

/** 今ログインしている人の名前と権限（投稿の名義・消すボタンの出し分けに使う） */
export function loadTalkMe(): Promise<TalkMe | null> {
  const uid = auth?.currentUser?.uid;
  if (!uid || !db) return Promise.resolve(null);
  if (meCache?.uid === uid) return meCache.promise;
  const promise = getDoc(doc(db, "users", uid))
    .then((snap) => {
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        uid,
        name: typeof d.name === "string" ? d.name : "",
        isLeader: d.role === "manager" || d.role === "admin",
      };
    })
    .catch(() => {
      meCache = null;
      return null;
    });
  meCache = { uid, promise };
  return promise;
}

/** 商材の成約トーク（新しい順）。並べ替えは画面側で行う（索引を増やさないため） */
export async function fetchTalks(productId: string): Promise<TrainingTalk[]> {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, COL), where("productId", "==", productId)));
  const now = Date.now();
  return snap.docs
    .map((d) => {
      const x = d.data();
      return {
        id: d.id,
        productId: String(x.productId ?? ""),
        text: String(x.text ?? ""),
        authorUid: String(x.authorUid ?? ""),
        authorName: String(x.authorName ?? ""),
        createdAtMs: toMs(x.createdAt) ?? now,
        updatedAtMs: toMs(x.updatedAt),
      };
    })
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function addTalk(productId: string, text: string, me: TalkMe): Promise<TrainingTalk> {
  if (!db) throw new Error("no-db");
  const ref = await addDoc(collection(db, COL), {
    productId,
    text,
    authorUid: me.uid,
    authorName: me.name,
    createdAt: serverTimestamp(),
  });
  return {
    id: ref.id,
    productId,
    text,
    authorUid: me.uid,
    authorName: me.name,
    createdAtMs: Date.now(),
    updatedAtMs: null,
  };
}

export async function updateTalk(id: string, text: string): Promise<void> {
  if (!db) throw new Error("no-db");
  await updateDoc(doc(db, COL, id), { text, updatedAt: serverTimestamp() });
}

export async function deleteTalk(id: string): Promise<void> {
  if (!db) throw new Error("no-db");
  await deleteDoc(doc(db, COL, id));
}

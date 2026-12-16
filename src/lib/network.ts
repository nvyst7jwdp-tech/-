// 電波（ネット）の有無。電波がないときに使えない操作（保存・新しいデータの取得）は、ここで止めて知らせる。
import { useEffect, useState } from "react";

export const OFFLINE_MESSAGE = "電波がないため使えません。電波のある所で試してください";
export const OFFLINE_EVENT = "gurupo:offline-blocked";

export class OfflineError extends Error {
  constructor() {
    super(OFFLINE_MESSAGE);
    this.name = "OfflineError";
  }
}

export function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/** 電波がないとき、知らせを出す（画面の Toast が受ける） */
export function notifyOffline(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(OFFLINE_EVENT));
}

/** 保存や新しいデータの取得の前に呼ぶ。電波がなければ知らせを出して止める（何も保存しない） */
export function ensureOnline(): void {
  if (!isOffline()) return;
  notifyOffline();
  throw new OfflineError();
}

/** 電波があるか（online・offline の知らせで変わる） */
export function useOnline(): boolean {
  const [online, setOnline] = useState(() => !isOffline());
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

/**
 * 電波がないときに中へ入るため、最後に読めた自分の利用者情報を端末に残す（自分の分だけ、uid ごと）。
 * 中身は users/{uid} と同じ。電波があるときは毎回 Firestore から読み直して上書きする。
 */
const PROFILE_CACHE_PREFIX = "gurupo_profile_cache_v1:";

export function saveCachedProfile<T>(uid: string, profile: T | null): void {
  try {
    if (profile) localStorage.setItem(PROFILE_CACHE_PREFIX + uid, JSON.stringify(profile));
    else localStorage.removeItem(PROFILE_CACHE_PREFIX + uid);
  } catch {
    // 端末に残せなくても動きは変えない
  }
}

export function loadCachedProfile<T>(uid: string): T | null {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_PREFIX + uid);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

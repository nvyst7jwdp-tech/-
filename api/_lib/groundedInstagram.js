// Google 検索つきの Gemini が「実際に見たページ」から、お店の Instagram のアカウントを拾う。
// AI の答えそのものは信じず、検索結果に本当に出た Instagram のページだけを使う。
import { findInstagramHandle } from "./siteLinks.js";

const REDIRECT_TIMEOUT_MS = 3000;
const MAX_CHUNKS = 12;

/** 検索結果（groundingChunks）の { uri, title } */
export function groundingChunks(data) {
  const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!Array.isArray(chunks)) return [];
  return chunks
    .map((c) => ({ uri: String(c?.web?.uri || ""), title: String(c?.web?.title || "") }))
    .filter((c) => /^https:\/\//i.test(c.uri));
}

/** 検索結果の転送用 URL（vertexaisearch.cloud.google.com）から、本当のページの URL を取り出す */
async function resolveUri(uri) {
  let host = "";
  try {
    host = new URL(uri).hostname;
  } catch {
    return "";
  }
  if (host !== "vertexaisearch.cloud.google.com") return uri;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), REDIRECT_TIMEOUT_MS);
  try {
    const r = await fetch(uri, { method: "GET", redirect: "manual", signal: ctrl.signal });
    return r.headers.get("location") || "";
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

/** 店名の英数字の部分（例：VISAVIS ヴィザヴィ 春日店 → ["visavis"]） */
export function asciiTokens(storeName) {
  return (String(storeName).toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(
    (t) => !/^(the|and|cafe|bar|shop|store|restaurant|dining|kitchen|official|jp|inc)$/.test(t)
  );
}

/**
 * 見つかったアカウントの中から、このお店のものを1つ選ぶ。
 * 店名の英数字がアカウント名に入っていればそれ。入っていなくても、見つかったアカウントが1つだけならそれ。
 * 複数あってどれか分からないときは選ばない（別のお店に飛ばさないため）。
 */
export function pickStoreHandle(handles, storeName) {
  const uniq = [...new Set(handles.map((h) => h.toLowerCase()).filter(Boolean))];
  if (uniq.length === 0) return "";
  const tokens = asciiTokens(storeName);
  const squash = (s) => s.replace(/[._]/g, "");
  const matched = uniq.filter((h) => tokens.some((t) => squash(h).includes(t)));
  if (matched.length >= 1) return matched[0];
  return uniq.length === 1 ? uniq[0] : "";
}

/** 検索結果に出た Instagram のアカウント名の一覧 */
export async function instagramHandlesFromGrounding(data) {
  const chunks = groundingChunks(data)
    .filter((c) => /instagram/i.test(c.title) || /instagram\.com/i.test(c.uri))
    .slice(0, MAX_CHUNKS);
  const urls = await Promise.all(chunks.map((c) => resolveUri(c.uri)));
  const handles = [];
  chunks.forEach((c, i) => {
    const fromUrl = /instagram\.com/i.test(urls[i]) ? findInstagramHandle(urls[i]) : "";
    // 題名に「(@アカウント名)」が出ていることもある
    const fromTitle = c.title.match(/@([A-Za-z0-9._]{1,30})/)?.[1] ?? "";
    const h = fromUrl || fromTitle;
    if (h) handles.push(h.replace(/\.+$/, "").toLowerCase());
  });
  return handles;
}

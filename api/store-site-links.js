import { findEmail, findInstagramHandle, findSiteImages, findSiteText, findTiktokHandle, isFetchableUrl } from "./_lib/siteLinks.js";

// お店の公式サイトを1ページだけ見て、Instagram・TikTok のアカウント・メールアドレス・お店の写真・お店の紹介の文を返す
const TIMEOUT_MS = 6000;
const MAX_BYTES = 1_500_000;

async function readText(res) {
  const reader = res.body?.getReader?.();
  if (!reader) return (await res.text()).slice(0, MAX_BYTES);
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
    if (size >= MAX_BYTES) {
      await reader.cancel().catch(() => {});
      break;
    }
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(Buffer.concat(chunks.map((c) => Buffer.from(c))));
}

export default async function handler(req, res) {
  const empty = { instagramUrl: "", tiktokUrl: "", email: "", photos: [], siteText: "" };
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const url = String(body.url || "").trim();
    if (!isFetchableUrl(url)) return res.status(200).json(empty);

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    let html = "";
    let finalUrl = url;
    try {
      const r = await fetch(url, {
        signal: ctrl.signal,
        redirect: "follow",
        headers: { "User-Agent": "Mozilla/5.0 (compatible; gurupo-portal)", Accept: "text/html" },
      });
      // 転送された先も同じ条件で確かめる
      if (!r.ok || !isFetchableUrl(r.url || url) || !/html/i.test(r.headers.get("content-type") || "html")) {
        return res.status(200).json(empty);
      }
      finalUrl = r.url || url;
      html = await readText(r);
    } finally {
      clearTimeout(timer);
    }

    const ig = findInstagramHandle(html);
    const tt = findTiktokHandle(html);
    return res.status(200).json({
      instagramUrl: ig ? `https://www.instagram.com/${ig}/` : "",
      tiktokUrl: tt ? `https://www.tiktok.com/@${tt}` : "",
      email: findEmail(html),
      photos: findSiteImages(html, finalUrl),
      siteText: findSiteText(html),
    });
  } catch {
    return res.status(200).json(empty);
  }
}

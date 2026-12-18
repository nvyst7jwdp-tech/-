// Instagram・TikTok のアカウントが本当にあるかを、そのアカウントのページを1回見て確かめる（AI を使わない）
// 結果は "yes"（ある）・"no"（ない）・"unknown"（ログインを求められたなどで分からない）

const TIMEOUT_MS = 5000;
const HANDLE_RE = /^[A-Za-z0-9._]{1,30}$/;

async function getText(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, {
      redirect: "manual",
      signal: ctrl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; gurupo-portal)", Accept: "text/html" },
    });
    if (r.status >= 300 && r.status < 400) return { status: r.status, text: "" };
    const text = r.ok ? (await r.text()).slice(0, 600_000) : "";
    return { status: r.status, text };
  } catch {
    return { status: 0, text: "" };
  } finally {
    clearTimeout(timer);
  }
}

/** ページの中身から Instagram のアカウントがあるかを見分ける（テスト用に分けてある） */
export function judgeInstagramPage(status, html, handle) {
  if (status === 404) return "no";
  if (status !== 200) return "unknown";
  const h = handle.toLowerCase();
  const title = (html.match(/<meta property="og:title" content="([^"]*)"/i)?.[1] || "")
    .replace(/&#064;/g, "@")
    .toLowerCase();
  if (title.includes(`@${h})`) || title.includes(`@${h} `)) return "yes";
  // ログインの画面や「ページが見つかりません」は og:title にアカウント名が出ない
  return /<title>\s*instagram\s*$/im.test(html) || /<title>\s*instagram\s*</i.test(html) ? "no" : "unknown";
}

/** ページの中身から TikTok のアカウントがあるかを見分ける */
export function judgeTiktokPage(status, html, handle) {
  if (status === 404) return "no";
  if (status !== 200) return "unknown";
  const ids = [...html.matchAll(/"uniqueId":"([^"]+)"/g)].map((m) => m[1].toLowerCase());
  if (ids.includes(handle.toLowerCase())) return "yes";
  if (/"statusCode":10221/.test(html) || /"statusCode":10202/.test(html)) return "no";
  return "unknown";
}

export async function checkInstagram(handle) {
  if (!HANDLE_RE.test(handle || "")) return "no";
  const { status, text } = await getText(`https://www.instagram.com/${encodeURIComponent(handle)}/`);
  return judgeInstagramPage(status, text, handle);
}

export async function checkTiktok(handle) {
  if (!HANDLE_RE.test(handle || "")) return "no";
  const { status, text } = await getText(`https://www.tiktok.com/@${encodeURIComponent(handle)}`);
  return judgeTiktokPage(status, text, handle);
}

/**
 * Instagram のアカウントのページから、表示名・フォロワー数・投稿数を読む（ログインを求められたときは読めない）。
 * og:title「表示名 (@handle) • Instagram photos and videos」、og:description「◯ Followers, ◯ Following, ◯ Posts - See … from 表示名 (@handle)」。
 */
export function parseInstagramProfile(html) {
  const meta = (p) => decodeHtml(String(html || "").match(new RegExp(`<meta property="og:${p}" content="([^"]*)"`, "i"))?.[1] || "");
  const title = meta("title");
  const desc = meta("description");
  const name = (title.match(/^(.*?)\s*\(@[A-Za-z0-9._]{1,30}\)/)?.[1] || "").trim();
  const num = (re) => {
    const m = desc.match(re);
    if (!m) return null;
    const n = parseFloat(m[1].replace(/,/g, ""));
    const unit = (m[2] || "").toUpperCase();
    return Math.round(n * (unit === "K" ? 1e3 : unit === "M" ? 1e6 : 1));
  };
  return {
    name,
    followers: num(/([\d.,]+)\s*([KM])?\s*(?:Followers|フォロワー)/i),
    posts: num(/([\d.,]+)\s*([KM])?\s*(?:Posts|件の投稿|投稿)/i),
    text: `${title} ${desc}`.trim(),
  };
}

function decodeHtml(s) {
  return s
    .replace(/&#064;/g, "@")
    .replace(/&#x2022;/gi, "•")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
}

/** アカウントがあるかと、読めれば表示名など。state は "yes"・"no"・"unknown" */
export async function fetchInstagramProfile(handle) {
  if (!HANDLE_RE.test(handle || "")) return { handle, state: "no", profile: null };
  const { status, text } = await getText(`https://www.instagram.com/${encodeURIComponent(handle)}/`);
  const state = judgeInstagramPage(status, text, handle);
  return { handle, state, profile: state === "yes" ? parseInstagramProfile(text) : null };
}

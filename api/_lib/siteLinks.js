// お店の公式サイトの HTML から、Instagram・TikTok のアカウントとメールアドレスを拾う（AI を使わない）

// アカウント名ではない Instagram のパス
const IG_RESERVED = new Set([
  "p", "reel", "reels", "tv", "explore", "accounts", "stories", "direct", "about", "developer",
  "legal", "web", "share", "sharer", "embed", "static", "privacy", "terms", "help", "challenge", "instagram",
]);

function mostFrequent(list) {
  const count = new Map();
  for (const v of list) count.set(v, (count.get(v) || 0) + 1);
  let best = "";
  let n = 0;
  for (const [v, c] of count) {
    if (c > n) {
      best = v;
      n = c;
    }
  }
  return best;
}

/** HTML から Instagram のアカウント名（無ければ空） */
export function findInstagramHandle(html) {
  const found = [];
  const re = /instagram\.com\/([A-Za-z0-9._]{1,30})(?![A-Za-z0-9._])/gi;
  let m;
  while ((m = re.exec(html))) {
    const h = m[1].replace(/\.+$/, "");
    if (!h || IG_RESERVED.has(h.toLowerCase())) continue;
    found.push(h.toLowerCase());
  }
  return mostFrequent(found);
}

/** HTML から TikTok のアカウント名（@ を除く。無ければ空） */
export function findTiktokHandle(html) {
  const found = [];
  const re = /tiktok\.com\/@([A-Za-z0-9._]{2,24})/gi;
  let m;
  while ((m = re.exec(html))) found.push(m[1].replace(/\.+$/, "").toLowerCase());
  return mostFrequent(found);
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
// 画像の名前（logo@2x.png）や、サイトを作る道具が埋め込む宛先は除く
const EMAIL_IGNORE = /(\.(png|jpe?g|gif|webp|svg|css|js)$)|(@(example\.(com|jp)|sentry|.*wixpress\.com|.*sentry\.io|domain\.com|email\.com))/i;

/** HTML からお店のメールアドレス（mailto を優先。無ければ空） */
export function findEmail(html) {
  const mailto = [];
  const reMailto = /mailto:([^"'?\s>]+)/gi;
  let m;
  while ((m = reMailto.exec(html))) {
    let addr = m[1];
    try {
      addr = decodeURIComponent(addr);
    } catch {
      // そのまま使う
    }
    if (new RegExp(`^${EMAIL_RE.source}$`).test(addr) && !EMAIL_IGNORE.test(addr)) mailto.push(addr);
  }
  if (mailto.length) return mailto[0];
  const plain = (html.replace(/<script[\s\S]*?<\/script>/gi, " ").match(EMAIL_RE) || []).filter((a) => !EMAIL_IGNORE.test(a));
  return plain[0] || "";
}

/** 取りに行ってよい URL か（http/https で、IP の直書きや社内向けの名前ではない） */
export function isFetchableUrl(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const host = u.hostname.toLowerCase();
  if (!host.includes(".")) return false;
  if (/^[\d.]+$/.test(host) || host.includes(":") || host.startsWith("[")) return false;
  if (/(^|\.)(localhost|local|internal|lan|home|corp)$/.test(host)) return false;
  return true;
}

// 写真ではない画像（ロゴ・アイコン・ボタン・飾り・読み込み中の印など）の名前
const IMG_IGNORE = /(logo|icon|favicon|sprite|btn|button|banner|arrow|bg[_-]|background|loading|spinner|spacer|blank|dummy|noimage|no_image|placeholder|pixel|badge|sns|line_|insta|twitter|facebook|tiktok|youtube|qr|map|tel|mail|pagetop|close|menu_btn)/i;

function absoluteUrl(src, baseUrl) {
  try {
    const u = new URL(src.replace(/&amp;/g, "&").trim(), baseUrl);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
  } catch {
    return "";
  }
}

/**
 * お店の公式サイトの HTML から、お店の写真らしい画像の URL を拾う（AI を使わない）。
 * 紹介用の画像（og:image）を先に、次にページの中の写真（jpg・png・webp）。ロゴやアイコンは除く。
 */
export function findSiteImages(html, baseUrl, max = 24) {
  const out = [];
  const seen = new Set();
  const push = (raw, alt = "") => {
    if (!raw || out.length >= max) return;
    if (/^data:/i.test(raw)) return;
    const url = absoluteUrl(raw, baseUrl);
    if (!url || seen.has(url)) return;
    const path = url.split("?")[0].toLowerCase();
    if (!/\.(jpe?g|png|webp)$/.test(path)) return;
    if (IMG_IGNORE.test(path.split("/").pop() || "")) return;
    // 小さい画像だと分かるもの（width="32" など）は除く
    seen.add(url);
    out.push({ url, alt: String(alt || "").trim() });
  };
  const metaRe = /<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)(?::src)?["'][^>]*>/gi;
  let m;
  while ((m = metaRe.exec(html))) {
    const c = m[0].match(/content=["']([^"']+)["']/i);
    if (c) push(c[1]);
  }
  const imgRe = /<img\b[^>]*>/gi;
  while ((m = imgRe.exec(html))) {
    const tag = m[0];
    const w = Number((tag.match(/\bwidth=["']?(\d+)/i) || [])[1] || 0);
    const h = Number((tag.match(/\bheight=["']?(\d+)/i) || [])[1] || 0);
    if ((w && w < 160) || (h && h < 120)) continue;
    const src =
      (tag.match(/\bdata-(?:src|lazy-src|original)=["']([^"']+)["']/i) || [])[1] ||
      (tag.match(/\bsrc=["']([^"']+)["']/i) || [])[1] ||
      "";
    const alt = (tag.match(/\balt=["']([^"']*)["']/i) || [])[1] || "";
    push(src, alt);
  }
  return out;
}

function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

/**
 * お店の公式サイトの HTML から、お店のことが書かれた文を取り出す（AI に「選んだ理由」を書かせる材料）。
 * 紹介文（description）・見出し・本文の順に、多くても max 文字。
 */
export function findSiteText(html, max = 1500) {
  const parts = [];
  const seen = new Set();
  const add = (raw) => {
    const t = decodeEntities(raw).replace(/\s+/g, " ").trim();
    if (t.length < 6 || seen.has(t)) return;
    seen.add(t);
    parts.push(t);
  };
  const metaRe = /<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]*>/gi;
  let m;
  while ((m = metaRe.exec(html))) {
    const c = m[0].match(/content=["']([^"']+)["']/i);
    if (c) add(c[1]);
  }
  const body = html
    .replace(/<(script|style|noscript|svg|nav|footer|header)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  const blockRe = /<(h1|h2|h3|p|li|dd)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  while ((m = blockRe.exec(body))) {
    add(m[2].replace(/<[^>]+>/g, " "));
    if (parts.join(" / ").length > max) break;
  }
  return parts.join(" / ").slice(0, max);
}

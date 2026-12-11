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

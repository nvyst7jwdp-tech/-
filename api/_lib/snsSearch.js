// お店の Instagram・TikTok を、AI を使わずにいろいろな探し方で集める。
// - Yahoo!・Google・Bing・DuckDuckGo の検索の結果（店名・支店名・地域・電話番号・site: で何通りも探す）
// - グルメサイト（食べログ・ホットペッパーなど）のお店のページに載っているアカウント
// - お店の公式サイトの中の別のページ（店舗情報・アクセス・お問い合わせなど）
// 見つけたアカウントは、検索結果の題名や説明に店名・支店名・地域・電話番号が出ているかで点数を付けて選ぶ。

import { isFetchableUrl } from "./siteLinks.js";

const FETCH_TIMEOUT_MS = 6000;
const MAX_BYTES = 1_500_000;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

// アカウント名ではない Instagram のパス
const IG_RESERVED = /^(p|reel|reels|tv|explore|accounts|stories|direct|about|developer|legal|web|share|sharer|embed|static|privacy|terms|help|challenge|instagram|popular|seo|locations|tags|session|oauth|api)$/i;
// グルメサイト・検索サイトなど、お店ではないアカウント
const PLATFORM_HANDLE = /(tabelog|hotpepper|retty|gnavi|gurunavi|hitosara|ikyu|yahoo|google|instagram|facebook|tiktok|ubereats|demaecan|line_?official|jalan|rakuten)/i;

async function readLimited(res) {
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

/** ページの HTML を取る（取れなければ空）。転送先も同じ条件で確かめる */
export async function fetchHtml(url, timeoutMs = FETCH_TIMEOUT_MS, info = null) {
  if (!isFetchableUrl(url)) return { html: "", url };
  const t0 = Date.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html", "Accept-Language": "ja,en;q=0.8" },
    });
    const finalUrl = r.url || url;
    if (info) {
      info.status = r.status;
      info.host = (() => {
        try {
          return new URL(finalUrl).hostname;
        } catch {
          return "";
        }
      })();
      info.ms = Date.now() - t0;
    }
    if (!r.ok || !isFetchableUrl(finalUrl) || !/html/i.test(r.headers.get("content-type") || "html")) return { html: "", url: finalUrl };
    return { html: await readLimited(r), url: finalUrl };
  } catch (e) {
    if (info) {
      info.status = 0;
      info.error = e && e.name === "AbortError" ? "timeout" : "network";
      info.ms = Date.now() - t0;
    }
    return { html: "", url };
  } finally {
    clearTimeout(timer);
  }
}

function decodeEntities(s) {
  return String(s)
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#064;/g, "@")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

/** くらべるための形（全角半角・大文字小文字・空白や記号の違いをなくす） */
export function normalizeJa(s) {
  return String(s || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s・、。,.\-_/／()（）「」『』【】\[\]&＆'’"!！?？~〜:：|｜]/g, "");
}

/**
 * 店名を、お店の名前と支店名に分ける。
 * 例：「スターバックス 天神店」→ { core: "スターバックス", branch: "天神" }、「麺屋たろう（本店）」→ { core: "麺屋たろう", branch: "本" }
 */
export function splitStoreName(name) {
  let s = String(name || "").normalize("NFKC").trim();
  let branch = "";
  const paren = s.match(/^(.*?)\s*[(（]([^)）]{1,20})[)）]\s*$/);
  if (paren) {
    s = paren[1].trim();
    branch = paren[2].trim();
  }
  if (!branch) {
    const m = s.match(/^(.+?)\s+(\S{1,12}?)店$/) || s.match(/^(.{2,}?)(\S{2,8}?)店$/);
    if (m && m[1].trim().length >= 2) {
      s = m[1].trim();
      branch = m[2].trim();
    }
  }
  branch = branch.replace(/店$/, "");
  return { core: s, branch };
}

/** 住所から、市・区・町など地域の名前（例：福岡県福岡市東区… → ["福岡市", "東区"]） */
export function areaWords(address) {
  const a = String(address || "").normalize("NFKC").replace(/^日本[、,\s]*/, "").replace(/^〒?\d{3}-?\d{4}\s*/, "");
  const out = [];
  const re = /([^\s都道府県市区町村郡0-9０-９]{1,6}?(?:市|区|郡|町|村))/g;
  let m;
  const rest = a.replace(/^.{2,3}?[都道府県]/, "");
  while ((m = re.exec(rest)) && out.length < 3) out.push(m[1]);
  return out;
}

/** Yahoo! 検索の結果の HTML から、1件ずつ { url, text }（題名と説明） */
export function parseYahooResults(html) {
  const out = [];
  const parts = String(html || "").split(/<div class="sw-Card Algo/);
  for (const part of parts.slice(1)) {
    const href = part.match(/<a href="(https?:\/\/[^"]+)"[^>]*class="sw-Card__titleInner/)?.[1] || part.match(/<a href="(https?:\/\/[^"]+)"/)?.[1] || "";
    if (!href) continue;
    const body = part.slice(part.indexOf(">") + 1, 6000).replace(/<[^>]*$/, "");
    const text = decodeEntities(body.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/@\s+/g, "@").replace(/\s+\)/g, ")").trim().slice(0, 600);
    out.push({ url: decodeEntities(href), text });
  }
  return out;
}

/** URL から Instagram のアカウント名（アカウントのページだけ。/handle/reels/ などは可、人の投稿 /handle/p/… は空） */
export function igHandleOfUrl(url) {
  const m = String(url || "").match(/instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:(?:reels|tagged|guides|channel)\/?)?(?:[?#]|$)/i);
  if (!m) return "";
  const h = m[1].replace(/\.+$/, "");
  if (!h || IG_RESERVED.test(h)) return "";
  return h.toLowerCase();
}

/** URL から TikTok のアカウント名（アカウントのページだけ。人の動画 /@handle/video/… は空） */
export function ttHandleOfUrl(url) {
  const m = String(url || "").match(/tiktok\.com\/@([A-Za-z0-9._]{2,24})\/?(?:[?#]|$)/i);
  return m ? m[1].replace(/\.+$/, "").toLowerCase() : "";
}

/** 店名の英数字の部分（アカウント名とくらべる） */
function asciiTokens(name) {
  return (String(name).normalize("NFKC").toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter(
    (t) => !/^(the|and|cafe|bar|shop|store|restaurant|dining|kitchen|official|jp|inc|co)$/.test(t)
  );
}

/**
 * 見つけたアカウントに点数を付ける。手がかり：検索結果の題名・説明に店名・支店名・地域・電話番号が出ているか、アカウント名に店名の英数字が入っているか。
 * store = { name, address, phone }
 */
export function scoreSnsCandidate(handle, texts, store) {
  const all = normalizeJa(texts.join(" "));
  const { core, branch } = splitStoreName(store.name);
  const full = normalizeJa(store.name);
  const c = normalizeJa(core);
  const b = normalizeJa(branch);
  let score = 0;
  if (full.length >= 2 && all.includes(full)) score += 5;
  else if (c.length >= 2 && all.includes(c)) score += 3;
  if (b.length >= 2 && all.includes(b)) score += 2;
  const squash = handle.replace(/[._]/g, "");
  if (asciiTokens(store.name).some((t) => squash.includes(t))) score += 3;
  if (areaWords(store.address).some((w) => all.includes(normalizeJa(w)))) score += 1;
  const digits = String(store.phone || "").replace(/\D/g, "");
  if (digits.length >= 9 && texts.join(" ").replace(/\D/g, "").includes(digits)) score += 5;
  if (PLATFORM_HANDLE.test(handle)) score -= 10;
  return score;
}

/** 検索結果から、Instagram・TikTok のアカウントごとに出てきた文をまとめる */
export function collectFromResults(results) {
  const ig = new Map();
  const tt = new Map();
  const add = (map, h, text) => {
    if (!h) return;
    const e = map.get(h) || { handle: h, texts: [], hits: 0 };
    e.texts.push(text);
    e.hits += 1;
    map.set(h, e);
  };
  for (const r of results) {
    add(ig, igHandleOfUrl(r.url), r.text);
    add(tt, ttHandleOfUrl(r.url), r.text);
    // Instagram の結果の題名「店名 (@handle) • Instagram」
    if (/instagram/i.test(r.url)) {
      const t = r.text.match(/\(@([A-Za-z0-9._]{1,30})\s*\)/)?.[1];
      if (t && !IG_RESERVED.test(t)) add(ig, t.toLowerCase(), r.text);
    }
  }
  return { ig: [...ig.values()], tt: [...tt.values()] };
}

/**
 * 点数の高い順に並べ、はっきり選べるもの（best）と、確かめてほしい候補（candidates、最大3つ）を返す。
 * best：点数5以上で、2番目より2点以上高い（8点以上なら、2番目が近くても1番目を選び、2番目は候補に回す）。
 */
export function rankCandidates(entries, store) {
  const ranked = entries
    .map((e) => ({ handle: e.handle, score: scoreSnsCandidate(e.handle, e.texts, store) + Math.min(e.hits - 1, 2) }))
    .filter((e) => e.score >= 2)
    .sort((a, b) => b.score - a.score);
  const top = ranked[0];
  const second = ranked[1];
  const best = top && top.score >= 5 && (!second || top.score >= second.score + 2 || top.score >= 8) ? top.handle : "";
  return { best, candidates: ranked.map((e) => e.handle).filter((h) => h !== best).slice(0, 3), ranked };
}

/** 検索の言葉を何通りも作る（店名・支店名・地域・電話番号・site:） */
export function snsQueries(store) {
  const { core, branch } = splitStoreName(store.name);
  const area = areaWords(store.address)[0] || "";
  const phone = String(store.phone || "").trim();
  const q = [
    `${store.name} instagram`,
    `${store.name} ${area} インスタ`,
    `site:instagram.com ${store.name}`,
    branch ? `${core} ${branch} インスタグラム` : `${core} ${area} instagram`,
    ...(phone && phone.replace(/\D/g, "").length >= 9 ? [`"${phone}" instagram`] : []),
    `${store.name} tiktok`,
  ];
  return [...new Set(q.map((x) => x.replace(/\s+/g, " ").trim()))];
}

/** Yahoo! 検索を1回する */
export async function yahooSearch(query) {
  const { html } = await fetchHtml(`https://search.yahoo.co.jp/search?p=${encodeURIComponent(query)}&ei=UTF-8`);
  return parseYahooResults(html);
}

/** 検索サイトの転送用のリンク（Google の /url?q=、DuckDuckGo の uddg=、Bing の u=a1…）から、本当の URL を取り出す */
export function unwrapSearchLink(href) {
  const h = decodeEntities(String(href || ""));
  try {
    const u = new URL(h, "https://www.google.com/");
    const q = u.searchParams.get("q") || u.searchParams.get("url") || u.searchParams.get("uddg");
    if (q && /^https?:\/\//i.test(q) && /(google\.|duckduckgo\.)/i.test(u.hostname)) return q;
    const bing = u.searchParams.get("u");
    if (bing && /bing\.com$/i.test(u.hostname) && /^a1/.test(bing)) {
      const b64 = bing.slice(2).replace(/-/g, "+").replace(/_/g, "/");
      const dec = Buffer.from(b64, "base64").toString("utf8");
      if (/^https?:\/\//i.test(dec)) return dec;
    }
    return u.href;
  } catch {
    return h;
  }
}

/**
 * どの検索サイトの結果でも使える読み方：Instagram・TikTok へのリンクを全部拾い、そのまわりの文（題名・説明）を一緒に返す。
 * 検索サイトごとに作りが変わっても、リンクとまわりの文さえあれば点数を付けられる。
 */
export function parseSnsLinksWithContext(html) {
  const src = String(html || "");
  const out = [];
  const seen = new Set();
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(src)) && out.length < 40) {
    const url = unwrapSearchLink(m[1]);
    if (!/(instagram\.com|tiktok\.com)\//i.test(url)) continue;
    const key = url.split("?")[0].toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const around = src.slice(m.index, m.index + 1500).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ");
    const text = decodeEntities(around.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/@\s+/g, "@").replace(/\s+\)/g, ")").trim().slice(0, 400);
    out.push({ url, text });
  }
  return out;
}

/** Google 検索（JavaScript を使わない軽い画面）。断られたら空 */
export async function googleSearch(query) {
  const { html } = await fetchHtml(`https://www.google.com/search?q=${encodeURIComponent(query)}&hl=ja&gl=jp&num=20&gbv=1`);
  return parseSnsLinksWithContext(html);
}

/** Bing 検索（Safari で選べる検索）。断られたら空 */
export async function bingSearch(query) {
  const { html } = await fetchHtml(`https://www.bing.com/search?q=${encodeURIComponent(query)}&setlang=ja&cc=JP`);
  return parseSnsLinksWithContext(html);
}

/** DuckDuckGo 検索（Safari で選べる検索。JavaScript を使わない画面）。断られたら空 */
export async function duckduckgoSearch(query) {
  const { html } = await fetchHtml(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}&kl=jp-jp`);
  return parseSnsLinksWithContext(html);
}

/** Yahoo! 検索を1回する（答えの番号つき。429 は「回数が多すぎる」） */
export async function yahooSearchWithStatus(query) {
  const info = {};
  const { html } = await fetchHtml(`https://search.yahoo.co.jp/search?p=${encodeURIComponent(query)}&ei=UTF-8`, undefined, info);
  return { results: parseYahooResults(html), status: info.status ?? 0 };
}

/** Bing 検索を1回する（答えの番号つき） */
export async function bingSearchWithStatus(query) {
  const info = {};
  const { html } = await fetchHtml(`https://www.bing.com/search?q=${encodeURIComponent(query)}&setlang=ja&cc=JP`, undefined, info);
  return { results: parseSnsLinksWithContext(html), status: info.status ?? 0 };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * 検索サイトで探す（本番で確かめたこと：1回に十何本も同時に送ると、Yahoo!・Google が「回数が多すぎる」（429）と断り、
 * そのあとしばらく何も返さなくなる。Google は答えが返ってもリンクが読めず、DuckDuckGo は本番のサーバを断る）。
 * そこで Yahoo! と Bing だけを使い、最初の言葉で両方 → 残りの言葉を Yahoo! で1本ずつ（間をあける）送り、
 * Instagram がはっきり選べたら残りは送らない（TikTok の言葉だけは送る）。断られたら少し待って1回だけやり直し、
 * それでも断られたら Yahoo! はそこでやめる。
 */
export async function searchEverywhere(store, opts = {}) {
  const yahoo = opts.yahoo ?? yahooSearchWithStatus;
  const bing = opts.bing ?? bingSearchWithStatus;
  const sleep = opts.sleep ?? wait;
  const gapMs = opts.gapMs ?? 300;
  const retryMs = opts.retryMs ?? 1500;
  const qs = snsQueries(store);
  const ttIndex = qs.findIndex((q) => / tiktok$/.test(q));
  const results = [];
  const safe = (p) => p.catch(() => ({ results: [], status: 0 }));
  let blocked = false;
  const askYahoo = async (q) => {
    let r = await safe(yahoo(q));
    if (r.status === 429) {
      await sleep(retryMs);
      r = await safe(yahoo(q));
      if (r.status === 429) blocked = true;
    }
    results.push(...r.results);
  };
  const igDecided = () => !!rankCandidates(collectFromResults(results).ig, store).best;

  const [, b] = await Promise.all([askYahoo(qs[0]), safe(bing(qs[0]))]);
  results.push(...b.results);
  for (let i = 1; i < qs.length && !blocked; i += 1) {
    if (igDecided() && i !== ttIndex) continue;
    await sleep(gapMs);
    await askYahoo(qs[i]);
  }
  /** 断られて途中でやめたか（そのときの「見つからない」は覚えない） */
  results.blocked = blocked;
  return results;
}

/** ページの中の Instagram のアカウント（グルメサイトや検索サイトのアカウントは除く。多く出てくる順） */
export function igHandlesInHtml(html) {
  const count = new Map();
  const add = (h) => {
    if (!h || IG_RESERVED.test(h) || PLATFORM_HANDLE.test(h)) return;
    count.set(h, (count.get(h) || 0) + 1);
  };
  const re = /instagram\.com\/([A-Za-z0-9._]{1,30})(?![A-Za-z0-9._])/gi;
  let m;
  while ((m = re.exec(html))) add(m[1].replace(/\.+$/, "").toLowerCase());
  // 「Instagram：@handle」「インスタ @handle」のように文字だけで書かれていることもある
  const text = decodeEntities(String(html).replace(/<[^>]+>/g, " "));
  const re2 = /(?:instagram|インスタグラム|インスタ)[^@\n]{0,20}@([A-Za-z0-9._]{2,30})/gi;
  while ((m = re2.exec(text))) add(m[1].replace(/\.+$/, "").toLowerCase());
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([h]) => h);
}

export function ttHandlesInHtml(html) {
  const count = new Map();
  const re = /tiktok\.com\/@([A-Za-z0-9._]{2,24})/gi;
  let m;
  while ((m = re.exec(html))) {
    const h = m[1].replace(/\.+$/, "").toLowerCase();
    if (!PLATFORM_HANDLE.test(h)) count.set(h, (count.get(h) || 0) + 1);
  }
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([h]) => h);
}

/** 公式サイトの中で、SNS が載っていそうな別のページ（同じサイトの中だけ、最大 max ページ） */
export function siteSubpageUrls(html, baseUrl, max = 5) {
  let base;
  try {
    base = new URL(baseUrl);
  } catch {
    return [];
  }
  const out = [];
  const re = /<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) && out.length < max) {
    let u;
    try {
      u = new URL(decodeEntities(m[1]), base);
    } catch {
      continue;
    }
    if (u.hostname !== base.hostname || !/^https?:$/.test(u.protocol)) continue;
    if (/\.(jpe?g|png|gif|webp|svg|pdf|zip|css|js)$/i.test(u.pathname)) continue;
    const label = `${u.pathname} ${m[2].replace(/<[^>]+>/g, " ")}`;
    if (!/(about|access|shop|store|info|company|contact|sns|profile|concept|店舗|アクセス|お問い?合わせ|会社|概要|店舗情報|お店|ショップ)/i.test(label)) continue;
    const href = u.href.split("#")[0];
    if (href.replace(/\/$/, "") === base.href.split("#")[0].replace(/\/$/, "") || out.includes(href)) continue;
    out.push(href);
  }
  return out;
}

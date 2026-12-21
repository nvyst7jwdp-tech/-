// 営業情報の材料（公式サイトの場所・グルメサイトのお店のページの場所・検索に出た説明の文）を、AI を使わずに集める。
// Google 検索つきの Gemini が無料枠で使えないとき（断られたとき）の代わり。
// Yahoo! の検索は多くても2回（1本ずつ、間をあける）。同じお店の答えはサーバの中で覚える。

import { areaWords, normalizeJa, splitStoreName, yahooSearch } from "./snsSearch.js";

const GOURMET = [
  { label: "食べログ", re: /^https?:\/\/(?:s\.)?tabelog\.com\/[a-z]+\/A\d+\/A\d+\/\d+/i },
  { label: "ホットペッパー", re: /^https?:\/\/www\.hotpepper\.jp\/strJ\d+/i },
  { label: "Retty", re: /^https?:\/\/retty\.me\/area\/.+\/\d+/i },
  { label: "ぐるなび", re: /^https?:\/\/r\.gnavi\.co\.jp\/[a-z0-9]+/i },
  { label: "ヒトサラ", re: /^https?:\/\/hitosara\.com\/\d+/i },
];
// お店の公式サイトではないもの（まとめ・地図・SNS・予約・求人・ニュースなど）
const NOT_OFFICIAL =
  /(tabelog|hotpepper|retty|gnavi|hitosara|ikyu|ozmall|instagram|facebook|twitter|x\.com|tiktok|youtube|line\.me|lin\.ee|google|yahoo|bing|navitime|mapion|ekiten|itp\.ne|loco\.|jalan|rakuten|rurubu|tripadvisor|4travel|ubereats|demae-can|wolt|menu\.inc|wikipedia|note\.com|ameblo|hatena|prtimes|indeed|baitoru|townwork|mynavi|recruit|epark|favy|macaro-ni|aumo|walkerplus|homemate|goguynet|fukuoka-now|amazon|mercari|minkabu|townpage|navitokyo|restaurant-search|toreta|tablecheck|omakase)/i;

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** 検索の結果の文から、太字の印と、検索サイトが足した文（ほかの人の質問・AI の答え・画像の見出し）を取りのぞく */
export function cleanSnippet(text) {
  let s = String(text || "").replace(/<\/?b>/gi, "");
  for (const cut of ["他の人はこちらも", "AIによる回答", "について AI回答を見る", "AI回答を見る", "関連検索ワード"]) {
    const i = s.indexOf(cut);
    if (i >= 0) s = s.slice(0, i);
  }
  // 最後に残った「「検索の言葉」」の書きかけを落とす
  s = s.replace(/「[^」]*」?\s*$/, "");
  return s.replace(/^.{0,80}?の画像\s+/, "").replace(/\s+/g, " ").trim();
}

/** 検索の結果の文に、このお店の名前が出ているか（店名そのまま、または空白で分けた言葉が全部） */
export function mentionsStore(text, name) {
  const t = normalizeJa(text);
  const { core } = splitStoreName(name);
  const whole = normalizeJa(core);
  if (whole.length >= 2 && t.includes(whole)) return true;
  const words = String(core).normalize("NFKC").split(/[\s　・]+/).map(normalizeJa).filter((w) => w.length >= 2);
  return words.length >= 2 && words.every((w) => t.includes(w));
}

/**
 * 検索の結果から、グルメサイトのお店のページ・公式サイトらしいページ・説明の文を選ぶ。
 * 店名が出ていない結果は使わない（別のお店を材料にしないため）。
 */
export function pickFromResults(results, store) {
  const areas = areaWords(store.address);
  const gourmetLinks = [];
  const snippets = [];
  let websiteUrl = "";
  let siteHasArea = false;
  for (const r of Array.isArray(results) ? results : []) {
    if (!r || typeof r.url !== "string") continue;
    const text = cleanSnippet(r.text);
    if (!mentionsStore(text, store.name)) continue;
    const inArea = areas.length === 0 || areas.some((a) => text.includes(a));
    const g = GOURMET.find((x) => x.re.test(r.url));
    if (g) {
      if (!gourmetLinks.some((l) => l.label === g.label) && gourmetLinks.length < 4) gourmetLinks.push({ label: g.label, url: r.url });
    } else if (!NOT_OFFICIAL.test(hostOf(r.url))) {
      // 公式サイトは、地域の言葉も出ているものを先に選ぶ
      if (!websiteUrl || (inArea && !siteHasArea)) {
        websiteUrl = r.url;
        siteHasArea = inArea;
      }
    }
    if (snippets.length < 6 && text.length >= 20) {
      snippets.push({ source: g ? g.label : hostOf(r.url), text: text.slice(0, 300) });
    }
  }
  return { websiteUrl, gourmetLinks, snippets };
}

/** AI に渡す1つの文にまとめる（出どころの名前つき。多くても max 文字） */
export function buildMaterialText(pages, snippets, max = 2600) {
  const lines = [];
  for (const p of pages) if (p.text) lines.push(`[${p.source}のお店のページ] ${p.text}`);
  for (const s of snippets) lines.push(`[検索に出た説明・${s.source}] ${s.text}`);
  return lines.join("\n").slice(0, max);
}

const cache = new Map();
const KEEP_MS = 6 * 60 * 60 * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** お店の材料を集める。何も取れなければ空（そのときは覚えない） */
export async function gatherWebMaterial(store) {
  const key = `${store.name}|${store.address}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.value;

  const area = areaWords(store.address).join(" ");
  let results = await yahooSearch(`${store.name} ${area}`.trim()).catch(() => []);
  let picked = pickFromResults(results, store);
  if (picked.gourmetLinks.length === 0) {
    await sleep(500);
    const more = await yahooSearch(`${store.name} ${area} 食べログ`.replace(/\s+/g, " ").trim()).catch(() => []);
    results = [...results, ...more];
    picked = pickFromResults(results, store);
  }
  // グルメサイトのお店のページは読みに行かない（機械での読み取りを断っているため）。検索に出た説明の文だけ使う。
  // 公式サイトの中身は、画面の側が api/store-site-links で読む。
  const pages = [];
  const value = {
    websiteUrl: picked.websiteUrl,
    gourmetLinks: picked.gourmetLinks,
    materialText: buildMaterialText(pages, picked.snippets),
  };
  if (value.websiteUrl || value.gourmetLinks.length > 0 || value.materialText) cache.set(key, { at: Date.now(), value });
  return value;
}

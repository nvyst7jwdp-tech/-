import { GEMINI_GROUNDED_MODEL_POOL, buildThinkingConfig, fetchJsonWithTimeout } from "./_lib/geminiModels.js";
import { instagramHandlesFromGrounding, parseAnswer, pickStoreHandle, tiktokHandlesFromGrounding } from "./_lib/groundedInstagram.js";
import { checkInstagram, checkTiktok, fetchInstagramProfile } from "./_lib/profileCheck.js";
import { chooseVerified } from "./_lib/igVerify.js";
import { runDiag } from "./_lib/igDiag.js";
import {
  collectFromResults,
  fetchHtml,
  igHandlesInHtml,
  rankCandidates,
  siteSubpageUrls,
  ttHandlesInHtml,
  searchEverywhere,
} from "./_lib/snsSearch.js";

// 公式サイトや最初の調べもので Instagram・TikTok が見つからなかったときに、ありとあらゆる探し方で探す。
//  1. お店の公式サイトの別のページ（店舗情報・アクセス・お問い合わせなど）
//  2. グルメサイト（食べログ・ホットペッパーなど）のお店のページ
//  3. Yahoo!・Bing の検索（店名・支店名・地域・電話番号・site: で何通りも。順番に少しずつ送り、見つかったら止める）
//  4. それでも見つからなければ、Google 検索つきの Gemini（無料枠のまま。ここまでで見つかれば呼ばない）
// はっきり選べないときは、確かめてほしい候補（最大3つ）も返す。
const PER_CALL_TIMEOUT_MS = 20 * 1000;
const TOTAL_DEADLINE_MS = 50 * 1000;

const igUrl = (h) => (h ? `https://www.instagram.com/${h}/` : "");
const ttUrl = (h) => (h ? `https://www.tiktok.com/@${h}` : "");

/** 公式サイトの別のページから（トップページは前に見ているので、そこから先のページ） */
async function fromSite(websiteUrl) {
  if (!websiteUrl) return { ig: "", tt: "" };
  const top = await fetchHtml(websiteUrl);
  if (!top.html) return { ig: "", tt: "" };
  const fromTop = { ig: igHandlesInHtml(top.html)[0] || "", tt: ttHandlesInHtml(top.html)[0] || "" };
  if (fromTop.ig && fromTop.tt) return fromTop;
  const pages = await Promise.all(siteSubpageUrls(top.html, top.url, 5).map((u) => fetchHtml(u)));
  const html = pages.map((p) => p.html).join("\n");
  return { ig: fromTop.ig || igHandlesInHtml(html)[0] || "", tt: fromTop.tt || ttHandlesInHtml(html)[0] || "" };
}

/** グルメサイトのお店のページから（そのお店のページなので、載っているアカウントはお店のもの） */
async function fromGourmet(urls) {
  const pages = await Promise.all(urls.slice(0, 4).map((u) => fetchHtml(u)));
  const ig = [];
  const tt = [];
  for (const p of pages) {
    const i = igHandlesInHtml(p.html)[0];
    const t = ttHandlesInHtml(p.html)[0];
    if (i) ig.push(i);
    if (t) tt.push(t);
  }
  return { ig: ig[0] || "", tt: tt[0] || "" };
}

/** Yahoo!・Bing で何通りも検索して、点数で選ぶ（送り方は searchEverywhere） */
async function fromSearch(store) {
  const results = await searchEverywhere(store);
  const { ig, tt } = collectFromResults(results);
  return { ig: rankCandidates(ig, store), tt: rankCandidates(tt, store), blocked: !!results.blocked };
}

/** Google 検索つきの Gemini で探す（ここまでで Instagram が見つからなかったときだけ） */
async function fromGemini(store, key, deadlineAt) {
  const { name, address, phone } = store;
  const area = address.split(/[\s、,]/)[0] || "";
  const prompt = `飲食店「${name}」（住所: ${address || "日本"}${phone ? `、電話: ${phone}` : ""}）の公式 Instagram アカウントと公式 TikTok アカウントを Google 検索で探してください。
「${name} instagram」「${name} ${area} インスタ」「${name} tiktok」${phone ? `「${phone} instagram」` : ""}のように、店名の書き方（カタカナ・ひらがな・英語・支店名あり／なし）を変えて何通りも検索してください。
お店が入っている施設（ホテル・温泉・商業施設など）や、運営している会社のアカウントしか無いときは、そのアカウントを答えてください。
答えは次の2行だけにしてください。見つからなければ「なし」と書いてください。推測で作らないでください。
Instagram: https://www.instagram.com/アカウント名/
TikTok: https://www.tiktok.com/@アカウント名`;

  for (const modelName of GEMINI_GROUNDED_MODEL_POOL) {
    if (Date.now() >= deadlineAt - 1000) break;
    const thinking = buildThinkingConfig(modelName);
    let r;
    try {
      r = await fetchJsonWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0, ...(thinking ? { thinkingConfig: thinking } : {}) },
          }),
        },
        Math.max(1000, Math.min(PER_CALL_TIMEOUT_MS, deadlineAt - Date.now()))
      );
    } catch {
      continue;
    }
    if (!r.ok) continue;

    const answered = parseAnswer(r.data?.candidates?.[0]?.content?.parts?.[0]?.text);
    const [igGrounded, ttGrounded] = await Promise.all([instagramHandlesFromGrounding(r.data), tiktokHandlesFromGrounding(r.data)]);

    // Instagram：検索結果に出たもの → アカウントのページで確かめられたもの → 確かめられない（ログインを求められる）ときは AI の答え
    let ig = "";
    if (answered.instagram) {
      const a = answered.instagram.toLowerCase();
      if (igGrounded.includes(a)) ig = a;
      else if ((await checkInstagram(a)) !== "no") ig = a;
    }
    if (!ig) ig = pickStoreHandle(igGrounded, name);
    const tt = [answered.tiktok, pickStoreHandle(ttGrounded, name)].filter(Boolean)[0] || "";
    return { ig, tt: tt.toLowerCase() };
  }
  return { ig: "", tt: "" };
}

/** 候補のアカウントのページをいっしょに見て、表示名でお店のものを選ぶ（最大4つ） */
async function verifyPool(picked, pool, store) {
  const handles = [...new Set(pool.filter(Boolean))].slice(0, 4);
  if (handles.length === 0) return { ig: "", candidates: [] };
  const checks = new Map(
    (await Promise.all(handles.map((h) => fetchInstagramProfile(h).catch(() => ({ handle: h, state: "unknown", profile: null }))))).map(
      (c) => [c.handle, c]
    )
  );
  return chooseVerified(picked || "", handles, checks, store);
}

// 同じお店を続けて開いたときに検索を送り直さないよう、このサーバの中で答えを覚えておく
// （見つかったものは6時間、見つからなかったものは15分。サーバが入れかわると消える）
const answerCache = new Map();
const FOUND_TTL_MS = 6 * 60 * 60 * 1000;
const EMPTY_TTL_MS = 15 * 60 * 1000;
function remember(key, value) {
  if (answerCache.size >= 300) answerCache.delete(answerCache.keys().next().value);
  answerCache.set(key, { at: Date.now(), value });
}
function recall(key) {
  const hit = answerCache.get(key);
  if (!hit) return null;
  const ttl = hit.value.instagramUrl || hit.value.tiktokUrl ? FOUND_TTL_MS : EMPTY_TTL_MS;
  if (Date.now() - hit.at > ttl) {
    answerCache.delete(key);
    return null;
  }
  return hit.value;
}

export default async function handler(req, res) {
  const empty = { instagramUrl: "", tiktokUrl: "", instagramCandidates: [] };
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const store = {
      name: String(body.name || "").trim().slice(0, 100),
      address: String(body.address || "").trim().slice(0, 200),
      phone: String(body.phone || "").replace(/[^\d+-]/g, "").slice(0, 20),
    };
    if (!store.name) return res.status(200).json(empty);
    // 確かめ用：どこが止まっているかだけを返す（キーの値は返さない）
    if (body.diag === true) return res.status(200).json({ diag: await runDiag(store) });
    const websiteUrl = typeof body.websiteUrl === "string" ? body.websiteUrl.trim().slice(0, 500) : "";
    const gourmetUrls = (Array.isArray(body.gourmetUrls) ? body.gourmetUrls : [])
      .filter((u) => typeof u === "string" && /(tabelog|hotpepper|retty|gnavi|hitosara)/i.test(u))
      .map((u) => u.trim().slice(0, 500));
    const deadlineAt = Date.now() + TOTAL_DEADLINE_MS;
    const cacheKey = JSON.stringify([store.name, store.address, store.phone, websiteUrl, gourmetUrls]);
    const cached = recall(cacheKey);
    if (cached) return res.status(200).json(cached);

    // 1〜3 はいっしょに探す（AI を使わない）
    const [site, gourmet, search] = await Promise.all([
      fromSite(websiteUrl).catch(() => ({ ig: "", tt: "" })),
      fromGourmet(gourmetUrls).catch(() => ({ ig: "", tt: "" })),
      fromSearch(store).catch(() => ({ ig: { best: "", candidates: [] }, tt: { best: "", candidates: [] } })),
    ]);

    // 確かな順：公式サイト → グルメサイト → 検索で点数がはっきり高いもの
    let ig = site.ig || gourmet.ig || "";
    let tt = site.tt || gourmet.tt || search.tt.best;
    let candidates = search.ig.candidates.filter((h) => h !== ig);
    if (!ig) {
      // 検索で見つけたものは、アカウントのページの表示名がお店と合っているかで選び直す（読めないときは今までの選び方のまま）
      const v = await verifyPool(search.ig.best, [search.ig.best, ...search.ig.candidates], store);
      ig = v.ig;
      candidates = v.candidates;
    }
    if (!ig) {
      const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
      if (key) {
        const g = await fromGemini(store, key, deadlineAt).catch(() => ({ ig: "", tt: "" }));
        if (g.ig) {
          // AI の答えも同じように確かめ、表示名がお店と合わないときは確かめてほしい候補に回す
          const v = await verifyPool(g.ig, [g.ig], store);
          ig = v.ig;
          candidates = [...v.candidates, ...candidates];
        }
        if (!tt && g.tt) tt = g.tt;
      }
    }
    // TikTok は、ページで「ある」と確かめられたものだけ
    if (tt && (await checkTiktok(tt)) !== "yes") tt = "";
    candidates = [...new Set(candidates)].filter((h) => h && h !== ig).slice(0, 3);

    const answer = {
      instagramUrl: igUrl(ig),
      tiktokUrl: ttUrl(tt),
      instagramCandidates: candidates.map(igUrl),
    };
    // 検索サイトに断られたときの「見つからない」は覚えない（次に開いたときに探し直す）
    if (!search.blocked || answer.instagramUrl) remember(cacheKey, answer);
    return res.status(200).json(answer);
  } catch {
    return res.status(200).json(empty);
  }
}

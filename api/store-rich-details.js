import {
  GEMINI_GROUNDED_MODEL_POOL,
  buildThinkingConfig,
  fetchJsonWithTimeout,
  stripJsonFence,
} from "./_lib/geminiModels.js";
import { instagramHandlesFromGrounding, pickStoreHandle } from "./_lib/groundedInstagram.js";
import { findInstagramHandle, findTiktokHandle } from "./_lib/siteLinks.js";
import { checkInstagram, checkTiktok } from "./_lib/profileCheck.js";
import { gatherWebMaterial } from "./_lib/webMaterial.js";

/** 検索つきの AI が使えないとき：Yahoo! の検索で公式サイト・グルメサイトのページと説明の文を集める（AI は使わない） */
async function withoutAi(name, address) {
  const m = await gatherWebMaterial({ name, address }).catch(() => null);
  return {
    websiteUrl: m?.websiteUrl || "",
    gourmetLinks: m?.gourmetLinks || [],
    snsLinks: [],
    email: "",
    photos: [],
    reviewSources: [],
    materialText: m?.materialText || "",
  };
}

// 1回のAI呼び出しの上限。検索連携つきなので少し長め。Vercel の既定上限より前に自分で切る
const PER_CALL_TIMEOUT_MS = 45 * 1000;
const TOTAL_DEADLINE_MS = 100 * 1000;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const name = String(body.name || "").trim();
    const address = String(body.address || "").trim();
    if (!name) {
      return res.status(200).json({ photos: [], reviewSources: [] });
    }

    const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
    if (!key) {
      return res.status(200).json(await withoutAi(name, address));
    }

    const prompt = `飲食店「${name}」（住所: ${address || "日本"}）について、Google検索・Yahoo!・食べログ・ホットペッパー・公式HP・Instagram・TikTokなどから以下の3点を調査し、JSONのみで出力してください。

1. links: 店舗の公式・関連リンクを3種類に分類して実際のURL（https://...）を抽出する（存在しない場合は空文字・空配列）。
   - websiteUrl: 公式ホームページ・公式サイトのURL（食べログやInstagramではない店舗独自サイト）
   - gourmetLinks: 食べログ・ホットペッパーグルメ・Retty・ぐるなび等のグルメサイトURL配列（{ "label": "食べログ", "url": "https://..." }）
   - snsLinks: 公式Instagram（https://www.instagram.com/アカウント名/ のアカウント直URLを最優先。投稿のURLではなくアカウントのURL）・TikTok（https://www.tiktok.com/@アカウント名）・X(Twitter)・Facebook・LINE等の公式SNS URL配列（{ "label": "Instagram", "url": "https://www.instagram.com/..." }）
   - email: お店の問い合わせ用メールアドレス。公式サイト・グルメサイト・SNSのプロフィールに実際に書かれているものだけ。見つからなければ空文字（推測して作らない）
2. photos: この店舗の実際の写真URL（https://...）を最大100枚まで抽出し、被写体を見て以下の5カテゴリに正確に分類する。
   - "料理": 料理・ドリンク・スイーツ・盛り付けが写っている写真（料理写真を絶対に「内装」に分類しないこと。**料理は最低10〜20枚以上と多めに取得**）
   - "メニュー": メニュー表・お品書き・価格表・券売機など（最低1枚以上）
   - "外観": 店舗の外観・入口・ファサード・外看板（最低1枚以上）
   - "内装": 客席・カウンター・個室・店内の空間のみが主役の写真（最低1枚以上）
   - "その他": 上記に当てはまらない写真
   - url: 画像直リンクURL（https://...）
3. reviewSources: Googleマップ、Yahoo!マップ、Appleマップ、食べログ、ホットペッパー等の口コミ件数・総合評価・実際の口コミを、実際の件数に合わせて**最大50件まで**取得する。
   - 星5だけでなく、星4・星3・星2・星1まで均等に分散させて取得する。
   - 1件ごとに必ず author / rating（1〜5の数値文字列）/ keyPoint（口コミの要点を20文字以内で要約）/ text（口コミ本文）を分離して出力する。

必ず以下のJSON形式のみで出力してください:
{
  "websiteUrl": "https://...",
  "gourmetLinks": [{ "label": "食べログ", "url": "https://tabelog.com/..." }],
  "snsLinks": [{ "label": "Instagram", "url": "https://www.instagram.com/..." }],
  "email": "",
  "photos": [
    { "category": "料理", "url": "https://..." }
  ],
  "reviewSources": [
    {
      "source": "食べログ",
      "rating": "3.52",
      "count": "85件",
      "reviews": [
        { "author": "ユーザー", "rating": "5", "keyPoint": "看板メニューが絶品", "text": "口コミ本文..." },
        { "author": "ユーザー2", "rating": "2", "keyPoint": "提供時間がやや遅め", "text": "口コミ本文..." }
      ]
    }
  ]
}`;

    // Google 検索連携つき。無料枠で使えるのは gemini-2.5-flash-lite のみ（定義は api/_lib/geminiModels.js）
    const MODEL_POOL = GEMINI_GROUNDED_MODEL_POOL;
    const deadlineAt = Date.now() + TOTAL_DEADLINE_MS;
    const callModel = async (modelName) => {
      const clean = modelName.replace(/^models\//, "");
      const thinking = buildThinkingConfig(clean);
      try {
        const r = await fetchJsonWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(clean)}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }],
              generationConfig: {
                temperature: 0.1,
                // thinkingBudget は Gemini 3 以降で非推奨。thinkingLevel を使う（2.5-flash-lite は指定なし）
                ...(thinking ? { thinkingConfig: thinking } : {}),
              },
            }),
          },
          Math.max(1000, Math.min(PER_CALL_TIMEOUT_MS, deadlineAt - Date.now()))
        );
        return { ok: r.ok, data: r.data };
      } catch {
        // 時間切れ・通信失敗は次のモデルへ
        return { ok: false, data: {} };
      }
    };

    let resp = { ok: false, data: {} };
    for (const m of MODEL_POOL) {
      if (Date.now() >= deadlineAt) break;
      resp = await callModel(m);
      if (resp.ok) break;
    }
    if (!resp.ok) {
      // 無料枠では検索つきの AI が断られることがある。そのときは検索で材料を集める
      return res.status(200).json(await withoutAi(name, address));
    }

    const cleaned = stripJsonFence(resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || "");

    let parsed = {};
    try {
      const m = cleaned.match(/\{[\s\S]*\}/);
      if (m) parsed = JSON.parse(m[0]);
    } catch {
      parsed = {};
    }

    const photos = Array.isArray(parsed.photos)
      ? parsed.photos
          .filter((p) => p && typeof p === "object" && /^https?:\/\//i.test(String(p.url || "")))
          .slice(0, 100)
          .map((p) => ({
            category: ["料理", "メニュー", "外観", "内装"].includes(String(p.category || ""))
              ? String(p.category)
              : "その他",
            url: String(p.url).trim(),
          }))
      : [];

    const reviewSources = Array.isArray(parsed.reviewSources)
      ? parsed.reviewSources
          .filter((rs) => rs && typeof rs === "object" && String(rs.source || "").trim())
          .map((rs) => ({
            source: String(rs.source).trim(),
            rating: String(rs.rating || "").trim(),
            count: String(rs.count || "").trim(),
            reviews: Array.isArray(rs.reviews)
              ? rs.reviews
                  .filter((rv) => rv && String(rv.text || "").trim())
                  .map((rv) => ({
                    author: String(rv.author || "投稿者").trim(),
                    text: String(rv.text || "").trim(),
                    rating: String(rv.rating || "").trim(),
                    keyPoint: String(rv.keyPoint || "").trim(),
                  }))
              : [],
          }))
      : [];

    const websiteUrl = /^https?:\/\//i.test(String(parsed.websiteUrl || ""))
      ? String(parsed.websiteUrl).trim()
      : "";
    const gourmetLinks = Array.isArray(parsed.gourmetLinks)
      ? parsed.gourmetLinks
          .filter((l) => l && /^https?:\/\//i.test(String(l.url || "")))
          .map((l) => ({ label: String(l.label || "グルメサイト").trim(), url: String(l.url).trim() }))
      : [];
    const rawSns = Array.isArray(parsed.snsLinks)
      ? parsed.snsLinks
          .filter((l) => l && /^https?:\/\//i.test(String(l.url || "")))
          .map((l) => ({ label: String(l.label || "公式SNS").trim(), url: String(l.url).trim() }))
      : [];
    // Instagram は、検索結果に本当に出たアカウントだけを使う（AI が作ったアカウント名に飛ばさないため）
    const groundedIg = await instagramHandlesFromGrounding(resp.data);
    const aiIg = (rawSns.map((l) => findInstagramHandle(l.url)).find(Boolean) || "").toLowerCase();
    let igHandle = "";
    if (aiIg && (groundedIg.includes(aiIg) || (await checkInstagram(aiIg)) === "yes")) igHandle = aiIg;
    if (!igHandle) igHandle = pickStoreHandle(groundedIg, name);
    // TikTok は、AI が答えたアカウントのページを見て「ある」と確かめられたものだけ使う
    const aiTt = (rawSns.map((l) => findTiktokHandle(l.url)).find(Boolean) || "").toLowerCase();
    const ttOk = aiTt ? (await checkTiktok(aiTt)) === "yes" : false;
    const snsLinks = [
      ...(igHandle ? [{ label: "Instagram", url: `https://www.instagram.com/${igHandle}/`, via: "search" }] : []),
      ...(ttOk ? [{ label: "TikTok", url: `https://www.tiktok.com/@${aiTt}`, via: "search" }] : []),
      ...rawSns.filter((l) => !/(instagram|tiktok)\.com/i.test(l.url)),
    ];

    // メールアドレスは形の正しいものだけ（例の値は使わない）
    const rawEmail = String(parsed.email || "").trim();
    const email =
      /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(rawEmail) && !/example\.(com|jp)$/i.test(rawEmail)
        ? rawEmail
        : "";

    return res.status(200).json({ websiteUrl, gourmetLinks, snsLinks, email, photos, reviewSources });
  } catch {
    return res.status(200).json({ photos: [], reviewSources: [] });
  }
}

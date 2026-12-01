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
      return res.status(200).json({ photos: [], reviewSources: [] });
    }

    const prompt = `飲食店「${name}」（住所: ${address || "日本"}）について、Google検索・Yahoo!・食べログ・ホットペッパー・公式HP・Instagram・TikTokなどから以下の2点を調査し、JSONのみで出力してください。

1. photos: この店舗の実際の写真URL（https://...）を可能な限り多く（最大100枚まで、ある分だけ）抽出し、被写体を見て以下の5カテゴリに正確に分類する。
   - "料理": 料理・ドリンク・スイーツ・盛り付けが写っている写真（料理写真を絶対に「内装」に分類しないこと）
   - "メニュー": メニュー表・お品書き・価格表・券売機など
   - "外観": 店舗の外観・入口・ファサード・外看板
   - "内装": 客席・カウンター・個室・店内の空間のみが主役の写真
   - "その他": 上記に当てはまらない写真
   - url: 画像直リンクURL（https://...）
2. reviewSources: Googleマップ、Yahoo!マップ、Appleマップ、食べログ、ホットペッパー等の口コミ件数・総合評価・実際の口コミを可能な限り多く（最低20件以上（可能なら25〜35件））取得する。
   - 星5の高評価だけでなく、星4・星3・星2・星1の批判的・改善点の口コミも含めて幅広く取得する。
   - 1件ごとに必ず author / rating（1〜5の数値文字列）/ keyPoint（口コミの要点を20文字以内で要約）/ text（口コミ本文）を分離して出力する。

必ず以下のJSON形式のみで出力してください:
{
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

    const MODEL_POOL = [
      "gemini-2.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash",
      "gemini-2.0-flash-lite",
      "gemini-3-flash",
      "gemini-2.5-pro",
    ];
    const callModel = async (modelName) => {
      const clean = modelName.replace(/^models\//, "");
      const is25Or3 = /gemini-2\.5|gemini-3/i.test(clean);
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(clean)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: {
              temperature: 0.1,
              ...(is25Or3 ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }),
        }
      );
      const data = await r.json();
      return { ok: r.ok, data };
    };

    let resp = { ok: false, data: {} };
    for (const m of MODEL_POOL) {
      resp = await callModel(m);
      if (resp.ok) break;
    }
    if (!resp.ok) {
      return res.status(200).json({ photos: [], reviewSources: [] });
    }

    const rawText = resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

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

    return res.status(200).json({ photos, reviewSources });
  } catch {
    return res.status(200).json({ photos: [], reviewSources: [] });
  }
}

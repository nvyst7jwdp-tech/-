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

1. photos: この店舗の実際の写真URL（https://...）を可能な限り多く（料理・メニュー・外観・内装）抽出し、カテゴリ分類する。
   - category: "料理" | "メニュー" | "外観" | "内装" | "その他"
   - url: 画像URLまたは掲載ページURL
2. reviewSources: Google、食べログ、ホットペッパー、Yahoo!マップ等の口コミ件数・評価・実際の口コミ抜粋をまとめる。
   - source: "Google" | "食べログ" | "ホットペッパー" | "Yahoo!"
   - rating: 評価（例: "3.54" や "4.2"）
   - count: 口コミ件数（例: "128件"）
   - reviews: [{ "author": "投稿者名", "text": "実際の口コミ内容", "rating": "評価" }]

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
        { "author": "ユーザー", "text": "口コミ本文", "rating": "3.5" }
      ]
    }
  ]
}`;

    const callModel = async (modelName) => {
      const clean = modelName.replace(/^models\//, "");
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(clean)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { temperature: 0.1 },
          }),
        }
      );
      const data = await r.json();
      return { ok: r.ok, data };
    };

    let resp = await callModel("gemini-2.5-flash");
    if (!resp.ok) {
      resp = await callModel("gemini-2.0-flash");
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
                  }))
              : [],
          }))
      : [];

    return res.status(200).json({ photos, reviewSources });
  } catch {
    return res.status(200).json({ photos: [], reviewSources: [] });
  }
}

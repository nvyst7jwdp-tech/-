import {
  GEMINI_GROUNDED_MODEL_POOL,
  buildThinkingConfig,
  fetchJsonWithTimeout,
  stripJsonFence,
} from "./_lib/geminiModels.js";

// 1回のAI呼び出しの上限と全体の上限（検索連携つき）
const PER_CALL_TIMEOUT_MS = 30 * 1000;
const TOTAL_DEADLINE_MS = 70 * 1000;

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const queryText =
      req.method === "GET"
        ? String(req.query?.q || "").trim()
        : String((typeof req.body === "string" ? JSON.parse(req.body) : req.body || {}).query || "").trim();

    if (!queryText) {
      return res.status(200).json({ candidates: [] });
    }

    const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
    if (!key) {
      return res.status(200).json({ candidates: [] });
    }

    const prompt = `「${queryText}」に該当する日本の店舗・飲食店・ショップの候補を、Webサイト（Google / Yahoo / 食べログ / ホットペッパー / ぐるなび / 公式HP）、SNS（Instagram / TikTok）、マップ（Googleマップ / Yahoo!マップ / Appleマップ）から検索して最大8件まで見つけてください。

必ず以下のJSON配列のみを出力してください（説明文やコードブロック記号は不要）:
[
  {
    "name": "店舗名",
    "address": "都道府県・市区町村を含む住所（不明なら空文字）",
    "sourceType": "web または sns または map",
    "sourceLabel": "Google / Yahoo / Instagram / TikTok / Googleマップ / Yahoo!マップ / Appleマップ / 食べログ / Instagram など",
    "url": "確認できたURL（不明なら空文字）"
  }
]`;

    const deadlineAt = Date.now() + TOTAL_DEADLINE_MS;
    const callSearchModel = async (modelName) => {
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

    // Google 検索連携つき。無料枠で使えるのは gemini-2.5-flash-lite のみ（定義は api/_lib/geminiModels.js）
    let resp = { ok: false, data: {} };
    for (const m of GEMINI_GROUNDED_MODEL_POOL) {
      if (Date.now() >= deadlineAt) break;
      resp = await callSearchModel(m);
      if (resp.ok) break;
    }
    if (!resp.ok) {
      return res.status(200).json({ candidates: [] });
    }

    const cleaned = stripJsonFence(resp.data?.candidates?.[0]?.content?.parts?.[0]?.text || "");

    let list = [];
    try {
      const match = cleaned.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (Array.isArray(parsed)) list = parsed;
      }
    } catch {
      list = [];
    }

    const candidates = list
      .filter((x) => x && typeof x === "object" && String(x.name || "").trim())
      .slice(0, 8)
      .map((x) => {
        const st = String(x.sourceType || "web").toLowerCase();
        const sourceType = st === "sns" || st === "map" ? st : "web";
        return {
          name: String(x.name || "").trim(),
          address: String(x.address || "").trim(),
          sourceType,
          sourceLabel: String(x.sourceLabel || (sourceType === "sns" ? "SNS" : sourceType === "map" ? "マップ" : "Webサイト")).trim(),
          url: String(x.url || "").trim(),
        };
      });

    return res.status(200).json({ candidates });
  } catch {
    return res.status(200).json({ candidates: [] });
  }
}

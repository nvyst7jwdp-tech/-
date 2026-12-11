import { GEMINI_GROUNDED_MODEL_POOL, buildThinkingConfig, fetchJsonWithTimeout } from "./_lib/geminiModels.js";
import { instagramHandlesFromGrounding, pickStoreHandle } from "./_lib/groundedInstagram.js";
import { findInstagramHandle } from "./_lib/siteLinks.js";

// 公式サイトや最初の調べもので Instagram が見つからなかったときだけ、Instagram だけを狙って検索する
const PER_CALL_TIMEOUT_MS = 20 * 1000;
const TOTAL_DEADLINE_MS = 40 * 1000;

export default async function handler(req, res) {
  const empty = { instagramUrl: "" };
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const name = String(body.name || "").trim().slice(0, 100);
    const address = String(body.address || "").trim().slice(0, 200);
    if (!name) return res.status(200).json(empty);
    const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
    if (!key) return res.status(200).json(empty);

    const prompt = `飲食店「${name}」（住所: ${address || "日本"}）の公式 Instagram アカウントを Google 検索で探してください。
「${name} instagram」「${name} ${address.split(/[\s、,]/)[0] || ""} インスタ」のように検索してください。
見つかったら、そのアカウントの URL（https://www.instagram.com/アカウント名/）を1行だけ答えてください。見つからなければ「なし」とだけ答えてください。推測で作らないでください。`;

    const deadlineAt = Date.now() + TOTAL_DEADLINE_MS;
    for (const modelName of GEMINI_GROUNDED_MODEL_POOL) {
      if (Date.now() >= deadlineAt) break;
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

      // 検索結果に本当に出たアカウントだけを使う（AI の答えは、検索結果にも出ているときだけ使う）
      const grounded = await instagramHandlesFromGrounding(r.data);
      const answered = findInstagramHandle(String(r.data?.candidates?.[0]?.content?.parts?.[0]?.text || ""));
      const handle =
        answered && grounded.includes(answered.toLowerCase()) ? answered.toLowerCase() : pickStoreHandle(grounded, name);
      return res.status(200).json(handle ? { instagramUrl: `https://www.instagram.com/${handle}/` } : empty);
    }
    return res.status(200).json(empty);
  } catch {
    return res.status(200).json(empty);
  }
}

import { GEMINI_GROUNDED_MODEL_POOL, buildThinkingConfig, fetchJsonWithTimeout } from "./_lib/geminiModels.js";
import { instagramHandlesFromGrounding, parseAnswer, pickStoreHandle, tiktokHandlesFromGrounding } from "./_lib/groundedInstagram.js";
import { checkInstagram, checkTiktok } from "./_lib/profileCheck.js";

// 公式サイトや最初の調べもので Instagram・TikTok が見つからなかったときだけ、その2つを狙って1回だけ検索する
const PER_CALL_TIMEOUT_MS = 20 * 1000;
const TOTAL_DEADLINE_MS = 40 * 1000;

export default async function handler(req, res) {
  const empty = { instagramUrl: "", tiktokUrl: "" };
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const name = String(body.name || "").trim().slice(0, 100);
    const address = String(body.address || "").trim().slice(0, 200);
    if (!name) return res.status(200).json(empty);
    const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
    if (!key) return res.status(200).json(empty);

    const area = address.split(/[\s、,]/)[0] || "";
    const prompt = `飲食店「${name}」（住所: ${address || "日本"}）の公式 Instagram アカウントと公式 TikTok アカウントを Google 検索で探してください。
「${name} instagram」「${name} ${area} インスタ」「${name} tiktok」のように検索してください。
お店が入っている施設（ホテル・温泉・商業施設など）のアカウントしか無いときは、その施設のアカウントを答えてください。
答えは次の2行だけにしてください。見つからなければ「なし」と書いてください。推測で作らないでください。
Instagram: https://www.instagram.com/アカウント名/
TikTok: https://www.tiktok.com/@アカウント名`;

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

      const answered = parseAnswer(r.data?.candidates?.[0]?.content?.parts?.[0]?.text);
      const [igGrounded, ttGrounded] = await Promise.all([
        instagramHandlesFromGrounding(r.data),
        tiktokHandlesFromGrounding(r.data),
      ]);

      // Instagram：検索結果に出たもの → アカウントのページで確かめられたもの → 確かめられない（ログインを求められる）ときは AI の答え
      let ig = "";
      if (answered.instagram) {
        const a = answered.instagram.toLowerCase();
        if (igGrounded.includes(a)) ig = a;
        else if ((await checkInstagram(a)) !== "no") ig = a;
      }
      if (!ig) ig = pickStoreHandle(igGrounded, name);

      // TikTok：ページで「ある」と確かめられたものだけ（TikTok は確かめられる）
      let tt = "";
      for (const cand of [answered.tiktok, pickStoreHandle(ttGrounded, name)].filter(Boolean)) {
        if ((await checkTiktok(cand)) === "yes") {
          tt = cand.toLowerCase();
          break;
        }
      }

      return res.status(200).json({
        instagramUrl: ig ? `https://www.instagram.com/${ig}/` : "",
        tiktokUrl: tt ? `https://www.tiktok.com/@${tt}` : "",
      });
    }
    return res.status(200).json(empty);
  } catch {
    return res.status(200).json(empty);
  }
}

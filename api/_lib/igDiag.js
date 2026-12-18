// 本番で Instagram を探す仕組みのどこが止まっているかを確かめる（利用者の依頼）。
// 秘密の値（キー）は返さない。キーは「あるか・ないか」だけ。検索サイトは1回ずつ、Gemini は1回だけ呼ぶ。
import { GEMINI_GROUNDED_MODEL_POOL, buildThinkingConfig, fetchJsonWithTimeout } from "./geminiModels.js";
import { fetchHtml, parseSnsLinksWithContext, parseYahooResults } from "./snsSearch.js";
import { fetchInstagramProfile } from "./profileCheck.js";

const ENGINES = [
  ["yahoo", (q) => `https://search.yahoo.co.jp/search?p=${encodeURIComponent(q)}&ei=UTF-8`, (h) => parseYahooResults(h).length],
  ["google", (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}&hl=ja&gl=jp&num=20&gbv=1`, (h) => parseSnsLinksWithContext(h).length],
  ["bing", (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}&setlang=ja&cc=JP`, (h) => parseSnsLinksWithContext(h).length],
  ["duckduckgo", (q) => `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=jp-jp`, (h) => parseSnsLinksWithContext(h).length],
];

/** ページの中身から、断られたときの印（ロボットの確かめ・同意の画面）を見分ける */
export function blockedSign(html) {
  const s = String(html || "").slice(0, 200_000);
  if (/captcha|g-recaptcha|unusual traffic|automated queries|sorry\/index/i.test(s)) return "robot-check";
  if (/consent\.google|before you continue/i.test(s)) return "consent";
  if (/anomaly|challenge-form|cf-chl/i.test(s)) return "challenge";
  return "";
}

export async function runDiag(store) {
  const q = `${store.name} instagram`;
  const engines = await Promise.all(
    ENGINES.map(async ([name, url, count]) => {
      const info = {};
      const { html } = await fetchHtml(url(q), undefined, info);
      return { name, status: info.status ?? null, host: info.host ?? "", ms: info.ms ?? null, error: info.error ?? "", bytes: html.length, found: html ? count(html) : 0, sign: blockedSign(html) };
    })
  );
  const keyName = process.env.GEMINI_API_KEY ? "GEMINI_API_KEY" : process.env.VITE_GEMINI_API_KEY ? "VITE_GEMINI_API_KEY" : "";
  const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
  const gemini = { keyPresent: !!key, keyName, tries: [] };
  if (key) {
    for (const model of GEMINI_GROUNDED_MODEL_POOL) {
      const thinking = buildThinkingConfig(model);
      const t0 = Date.now();
      try {
        const r = await fetchJsonWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `飲食店「${store.name}」の公式 Instagram のURLを1つだけ答えてください。なければ「なし」。` }] }],
              tools: [{ google_search: {} }],
              generationConfig: { temperature: 0, ...(thinking ? { thinkingConfig: thinking } : {}) },
            }),
          },
          20_000
        );
        const text = String(r.data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "");
        gemini.tries.push({
          model,
          status: r.status,
          ms: Date.now() - t0,
          errorStatus: r.ok ? "" : String(r.data?.error?.status || ""),
          answered: /instagram\.com\//i.test(text),
          grounded: Array.isArray(r.data?.candidates?.[0]?.groundingMetadata?.groundingChunks),
        });
        if (r.ok) break;
      } catch (e) {
        gemini.tries.push({ model, status: 0, ms: Date.now() - t0, errorStatus: e && e.name === "AbortError" ? "timeout" : "network" });
      }
    }
  }
  const profile = await fetchInstagramProfile("instagram").catch(() => ({ state: "error" }));
  return { engines, gemini, instagramPage: profile.state, region: process.env.VERCEL_REGION || "" };
}

import {
  GEMINI_GROUNDED_MODEL_POOL,
  GEMINI_MODEL_POOL,
  buildThinkingConfig,
  fetchJsonWithTimeout,
  stripJsonFence,
} from "./_lib/geminiModels.js";

// 店舗タブ：店名からジャンルが分からない店を、AI に決まった区分のどれかへ振り分けてもらう。
// 区分の名前は src/lib/genreMark.ts の GENRE_BUCKETS と同じにする。
const GENRE_LABELS = [
  "ハンバーガー",
  "スイーツ",
  "パン",
  "カフェ・喫茶",
  "イタリアン・洋食",
  "居酒屋・バー",
  "ラーメン・麺類",
  "鍋",
  "焼肉・ステーキ",
  "ファミレス・食堂",
  "和食・寿司",
  "中華・アジア",
  "カレー",
  "飲食以外",
];

const MAX_STORES = 30;
const PER_CALL_TIMEOUT_MS = 25 * 1000;
const TOTAL_DEADLINE_MS = 55 * 1000;

function readBody(req) {
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body || {};
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }
  try {
    const body = readBody(req);
    const stores = (Array.isArray(body.stores) ? body.stores : [])
      .slice(0, MAX_STORES)
      .map((s) => ({
        name: String(s?.name || "").trim().slice(0, 80),
        address: String(s?.address || "").trim().slice(0, 120),
      }))
      .filter((s) => s.name);
    if (stores.length === 0) return res.status(200).json({ genres: [] });

    const key = String(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
    if (!key) return res.status(200).json({ genres: [], error: "unavailable" });

    const list = stores.map((s, i) => `${i + 1}. ${s.name}${s.address ? `（${s.address}）` : ""}`).join("\n");
    const prompt = `次の日本のお店を、それぞれ下の区分のどれか1つに必ず振り分けてください。
店名と住所から、Googleマップ・食べログ・ホットペッパーなどで何のお店かを調べて決めてください。
はっきり分からなくても、店名の雰囲気から一番近い区分を選んでください（空欄・「不明」は不可）。
飲食店でないお店（美容室・小売・病院など）は「飲食以外」にしてください。

区分：${GENRE_LABELS.join("／")}

お店：
${list}

次の JSON 配列だけを出力してください（説明やコードブロック記号は不要）：
[{"no": 1, "genre": "区分の名前"}]`;

    const deadlineAt = Date.now() + TOTAL_DEADLINE_MS;
    const callModel = async (modelName, grounded) => {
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
              ...(grounded ? { tools: [{ google_search: {} }] } : {}),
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
        return { ok: false, data: {} };
      }
    };

    // まず Google 検索つき（無料枠は gemini-2.5-flash-lite のみ）。だめなら検索なしの無料モデルで店名から判断する
    const attempts = [
      ...GEMINI_GROUNDED_MODEL_POOL.slice(0, 1).map((m) => [m, true]),
      ...GEMINI_MODEL_POOL.map((m) => [m, false]),
    ];
    let text = "";
    for (const [m, grounded] of attempts) {
      if (Date.now() >= deadlineAt) break;
      const r = await callModel(m, grounded);
      const parts = r.data?.candidates?.[0]?.content?.parts;
      const t = Array.isArray(parts) ? parts.map((p) => String(p?.text || "")).join("") : "";
      if (r.ok && /\[[\s\S]*\]/.test(t)) {
        text = t;
        break;
      }
    }
    if (!text) return res.status(200).json({ genres: [], error: "unavailable" });

    let parsed = [];
    try {
      const match = stripJsonFence(text).match(/\[[\s\S]*\]/);
      if (match) parsed = JSON.parse(match[0]);
    } catch {
      parsed = [];
    }
    const genres = (Array.isArray(parsed) ? parsed : [])
      .map((x) => {
        const no = Number(x?.no);
        const genre = String(x?.genre || "").trim();
        if (!Number.isInteger(no) || no < 1 || no > stores.length) return null;
        if (!GENRE_LABELS.includes(genre)) return null;
        return { name: stores[no - 1].name, genre };
      })
      .filter(Boolean);

    return res.status(200).json({ genres });
  } catch {
    return res.status(200).json({ genres: [], error: "unavailable" });
  }
}

import {
  buildModelGenerationConfig,
  getPrioritizedGeminiModels,
  isQuotaOrRateLimit,
  markModelQuotaExhausted,
} from "../lib/geminiFailover";
import { buildAskPrompt, buildWebAskPrompt, tidyAnswer, type AskMessage } from "../lib/askAi";
import { GEMINI_GROUNDED_MODEL_POOL } from "../../api/_lib/geminiModels.js";

/* AIタブ「AIに聞く」：Gemini の無料枠（文章だけ）。届いた分から画面に出す（ストリーミング）。
   混んでいるモデルは1時間休ませる（営業情報と同じ仕組み）。キーは今までの VITE_GEMINI_API_KEY のまま。 */

const FIRST_CHUNK_TIMEOUT_MS = 10_000;
const STREAM_TIMEOUT_MS = 30_000;

interface GeminiResp {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
}

/** 速さを優先して、軽いモデル（lite）を先にする。休ませているモデルは後ろのまま */
function fastModelOrder(): string[] {
  const list = getPrioritizedGeminiModels();
  const lite = list.filter((m) => /lite/.test(m));
  return [...lite, ...list.filter((m) => !/lite/.test(m))];
}

function textOfChunk(json: string): string {
  try {
    const data = JSON.parse(json) as GeminiResp;
    return (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  } catch {
    return "";
  }
}

async function streamOnce(
  model: string,
  key: string,
  prompt: string,
  onText: (acc: string) => void
): Promise<{ ok: boolean; status: number; text: string; message: string }> {
  const name = model.replace(/^models\//, "");
  const ctrl = new AbortController();
  let gotFirst = false;
  const firstTimer = setTimeout(() => {
    if (!gotFirst) ctrl.abort();
  }, FIRST_CHUNK_TIMEOUT_MS);
  const allTimer = setTimeout(() => ctrl.abort(), STREAM_TIMEOUT_MS);
  let acc = "";
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        name
      )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`,
      {
        signal: ctrl.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { ...buildModelGenerationConfig(name, { temperature: 0.4 }), maxOutputTokens: 700 },
        }),
      }
    );
    if (!res.ok) {
      const raw = await res.text();
      let message = "";
      try {
        message = (JSON.parse(raw) as GeminiResp).error?.message ?? "";
      } catch {
        message = "";
      }
      return { ok: false, status: res.status, text: "", message };
    }
    const handleLine = (line: string) => {
      const t = line.trim();
      if (!t.startsWith("data:")) return;
      const piece = textOfChunk(t.slice(5).trim());
      if (!piece) return;
      gotFirst = true;
      acc += piece;
      onText(acc);
    };
    const reader = res.body?.getReader();
    if (reader) {
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        lines.forEach(handleLine);
      }
      if (buf) handleLine(buf);
    } else {
      (await res.text()).split("\n").forEach(handleLine);
    }
    return { ok: Boolean(acc), status: res.status, text: acc, message: "" };
  } catch (e) {
    // 途中まで届いていれば、それを使う
    if (acc) return { ok: true, status: 200, text: acc, message: "" };
    const aborted = e instanceof DOMException && e.name === "AbortError";
    return { ok: false, status: aborted ? 408 : 500, text: "", message: aborted ? "timeout" : "network" };
  } finally {
    clearTimeout(firstTimer);
    clearTimeout(allTimer);
  }
}

/** 質問に答える。届いた分は onPartial で少しずつ返す */
export async function askAi(params: {
  question: string;
  history: AskMessage[];
  context?: string;
  geminiApiKey: string;
  onPartial?: (text: string) => void;
}): Promise<string> {
  const key = params.geminiApiKey.trim();
  if (!key) throw new Error("Gemini APIキー（VITE_GEMINI_API_KEY）が未設定です。");
  const prompt = buildAskPrompt(params);
  let busy = false;
  for (const model of fastModelOrder()) {
    const r = await streamOnce(model, key, prompt, (acc) => params.onPartial?.(tidyAnswer(acc)));
    if (r.ok) {
      const answer = tidyAnswer(r.text);
      if (answer) return answer;
      continue;
    }
    if (isQuotaOrRateLimit(r.status, r.message)) {
      markModelQuotaExhausted(model);
      busy = true;
    } else if (r.status === 408 || r.status === 503 || r.status === 500) {
      busy = true;
    }
  }
  throw new Error(
    busy
      ? "いま AI が混み合っています。少し待ってから、もう一度送ってください。"
      : "AI の返事を作れませんでした。もう一度送ってください。"
  );
}

interface GroundedResp {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
  }[];
  error?: { message?: string };
}

/**
 * 資料にないことを、Google 検索つきで調べて答える（「ネットで調べる」）。
 * 無料枠で Google 検索が使えるのは gemini-2.5-flash-lite だけ（1日の回数に上限あり）。
 * 出典（検索で見たページ）も返す。
 */
export async function askWeb(params: {
  question: string;
  history: AskMessage[];
  subject?: string;
  geminiApiKey: string;
}): Promise<{ text: string; links: { title: string; url: string }[] }> {
  const key = params.geminiApiKey.trim();
  if (!key) throw new Error("Gemini APIキー（VITE_GEMINI_API_KEY）が未設定です。");
  const prompt = buildWebAskPrompt(params);
  let busy = false;
  for (const model of GEMINI_GROUNDED_MODEL_POOL) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30_000);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,
        {
          signal: ctrl.signal,
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
            generationConfig: { ...buildModelGenerationConfig(model, { temperature: 0.3 }), maxOutputTokens: 800 },
          }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as GroundedResp;
      if (!res.ok) {
        if (isQuotaOrRateLimit(res.status, data.error?.message)) {
          markModelQuotaExhausted(model);
          busy = true;
        } else if (res.status >= 500) busy = true;
        continue;
      }
      const cand = data.candidates?.[0];
      const text = tidyAnswer((cand?.content?.parts ?? []).map((p) => p.text ?? "").join(""));
      if (!text) continue;
      const seen = new Set<string>();
      const links = (cand?.groundingMetadata?.groundingChunks ?? [])
        .map((c) => ({ title: String(c.web?.title ?? "").trim(), url: String(c.web?.uri ?? "") }))
        .filter((l) => /^https:\/\//.test(l.url) && !seen.has(l.url) && seen.add(l.url))
        .slice(0, 5);
      return { text, links };
    } catch {
      busy = true;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(
    busy
      ? "いまネットで調べる機能が混み合っているか、今日の回数の上限です。少し待ってから、もう一度押してください。"
      : "ネットで調べられませんでした。もう一度押してください。"
  );
}

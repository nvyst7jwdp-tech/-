import {
  buildModelGenerationConfig,
  getPrioritizedGeminiModels,
  isQuotaOrRateLimit,
  markModelQuotaExhausted,
} from "../lib/geminiFailover";
import {
  buildFeedbackPrompt,
  buildOwnerPrompt,
  parseFeedback,
  tidyOwnerReply,
  dropRepeatedGreeting,
  type OwnerProfile,
  type RoleplayFeedback,
  type RoleplayMessage,
  type RoleplayStepId,
} from "../lib/roleplay";
import type { RoleplayTrainingPack } from "../lib/roleplayTraining";

// 短い返事だけを書かせるので、1回の呼び出しは15秒で切って次のモデルへ回す（無料枠のまま）
const CALL_TIMEOUT_MS = 15_000;

interface GeminiResp {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
}

async function callOnce(
  model: string,
  key: string,
  prompt: string,
  json: boolean
): Promise<{ ok: boolean; status: number; text: string; message: string }> {
  const clean = model.replace(/^models\//, "");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CALL_TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        clean
      )}:generateContent?key=${encodeURIComponent(key)}`,
      {
        signal: ctrl.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: buildModelGenerationConfig(clean, {
            temperature: 0.8,
            ...(json ? { responseMimeType: "application/json" } : {}),
          }),
        }),
      }
    );
    const raw = await res.text();
    let data: GeminiResp = {};
    try {
      data = raw ? (JSON.parse(raw) as GeminiResp) : {};
    } catch {
      data = { error: { message: "AIの応答を読み取れませんでした。" } };
    }
    const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
    return { ok: res.ok && Boolean(text), status: res.status, text, message: data.error?.message ?? "" };
  } catch (e) {
    const aborted = e instanceof DOMException && e.name === "AbortError";
    return { ok: false, status: aborted ? 408 : 500, text: "", message: aborted ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }
}

/** 無料枠のモデルを順に試す。混んでいるモデルは1時間休ませる（営業情報と同じ仕組み） */
async function generateText(prompt: string, geminiApiKey: string, json: boolean): Promise<string> {
  const key = geminiApiKey.trim();
  if (!key) {
    throw new Error("Gemini APIキー（VITE_GEMINI_API_KEY）が未設定です。");
  }
  let busy = false;
  for (const model of getPrioritizedGeminiModels()) {
    const r = await callOnce(model, key, prompt, json);
    if (r.ok) return r.text;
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

/* ---- 相手役の返事は、届いた分から出す（ストリーミング）。軽くて速いモデルから試す ---- */

const FIRST_CHUNK_TIMEOUT_MS = 7_000;
const STREAM_TIMEOUT_MS = 15_000;

/** 返事の速さを優先して、軽いモデル（lite）を先にする。休ませているモデルは後ろのまま */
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
  const clean = model.replace(/^models\//, "");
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
        clean
      )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(key)}`,
      {
        signal: ctrl.signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { ...buildModelGenerationConfig(clean, { temperature: 0.8 }), maxOutputTokens: 200 },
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

export async function generateOwnerReply(params: {
  profile: OwnerProfile;
  step: RoleplayStepId;
  history: RoleplayMessage[];
  samples?: string[];
  training?: RoleplayTrainingPack | null;
  geminiApiKey: string;
  /** 届いた分の返事（整えたもの）。画面に少しずつ出し、読み上げを先に始めるため */
  onPartial?: (text: string) => void;
}): Promise<string> {
  const key = params.geminiApiKey.trim();
  if (!key) throw new Error("Gemini APIキー（VITE_GEMINI_API_KEY）が未設定です。");
  const prompt = buildOwnerPrompt(params);
  // もうあいさつした会話では「よろしくお願いします」だけの文を外す（毎回くり返さない）
  const clean = (t: string) => dropRepeatedGreeting(tidyOwnerReply(t), params.history);
  let busy = false;
  for (const model of fastModelOrder()) {
    const r = await streamOnce(model, key, prompt, (acc) => params.onPartial?.(clean(acc)));
    if (r.ok) {
      const reply = clean(r.text);
      if (reply) return reply;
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

export async function generateRoleplayFeedback(params: {
  profile: OwnerProfile;
  steps: RoleplayStepId[];
  history: RoleplayMessage[];
  fitProducts: string[];
  training?: RoleplayTrainingPack | null;
  geminiApiKey: string;
}): Promise<RoleplayFeedback> {
  const text = await generateText(buildFeedbackPrompt(params), params.geminiApiKey, true);
  // 根拠の発言は、営業の実際の発言と照らし合わせる（会話にない事実で「はい」にしない）
  const repTexts = params.history.filter((m) => m.role === "rep").map((m) => m.text);
  const fb = parseFeedback(text, repTexts);
  if (!fb) throw new Error("フィードバックを読み取れませんでした。もう一度お試しください。");
  return fb;
}

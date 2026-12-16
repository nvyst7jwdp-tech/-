// モデル名・順番・思考設定は api/_lib/geminiModels.js が唯一の定義（サーバーと共通）。
import {
  allowsLongOutput,
  buildThinkingConfig,
  GEMINI_MODEL_POOL,
  isUsableDiscoveredModel,
} from "../../api/_lib/geminiModels.js";

export { GEMINI_MODEL_POOL, isUsableDiscoveredModel };

const COOLDOWN_STORAGE_KEY = "gurupo_gemini_model_cooldown_v1";
const COOLDOWN_MS = 60 * 60 * 1000; // 60分

const memoryCooldown: Record<string, number> = {};

function readCooldownMap(): Record<string, number> {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, number>;
        return { ...parsed, ...memoryCooldown };
      }
    }
  } catch {
    // ignore
  }
  return { ...memoryCooldown };
}

function writeCooldown(model: string, until: number): void {
  const clean = model.replace(/^models\//, "");
  memoryCooldown[clean] = until;
  try {
    if (typeof localStorage !== "undefined") {
      const cur = readCooldownMap();
      cur[clean] = until;
      localStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(cur));
    }
  } catch {
    // ignore
  }
}

export function isQuotaOrRateLimit(status: number, msg?: string): boolean {
  if (status === 429) return true;
  const m = String(msg || "").toLowerCase();
  return (
    m.includes("quota") ||
    m.includes("rate-limit") ||
    m.includes("rate limit") ||
    m.includes("resource_exhausted") ||
    m.includes("limit exceeded")
  );
}

export function markModelQuotaExhausted(model: string): void {
  writeCooldown(model, Date.now() + COOLDOWN_MS);
}

export function getPrioritizedGeminiModels(extraDiscovered: string[] = []): string[] {
  const now = Date.now();
  const map = readCooldownMap();
  const combined: string[] = [];
  const seen = new Set<string>();

  for (const m of [...GEMINI_MODEL_POOL, ...extraDiscovered]) {
    const clean = m.replace(/^models\//, "");
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    combined.push(clean);
  }

  const available = combined.filter((m) => (map[m] ?? 0) <= now);
  const cooled = combined.filter((m) => (map[m] ?? 0) > now);
  return [...available, ...cooled];
}

export function buildModelGenerationConfig(
  modelName: string,
  opts: { temperature?: number; responseMimeType?: string; maxTokens25?: number }
): Record<string, unknown> {
  const thinking = buildThinkingConfig(modelName);
  return {
    // Gemini 3 以降は temperature が無視される（エラーにはならない）。2.5 以前向けに残している
    ...(typeof opts.temperature === "number" ? { temperature: opts.temperature } : {}),
    ...(opts.maxTokens25 ? { maxOutputTokens: allowsLongOutput(modelName) ? opts.maxTokens25 : 8192 } : {}),
    ...(opts.responseMimeType ? { responseMimeType: opts.responseMimeType } : {}),
    // thinkingBudget は Gemini 3 以降で非推奨（Gemini 4 では 400 エラー）。thinkingLevel を使う
    ...(thinking ? { thinkingConfig: thinking } : {}),
  };
}

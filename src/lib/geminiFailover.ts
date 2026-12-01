const COOLDOWN_STORAGE_KEY = "gurupo_gemini_model_cooldown_v1";
const COOLDOWN_MS = 60 * 60 * 1000; // 60分

export const GEMINI_MODEL_POOL = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-3-flash",
  "gemini-2.5-pro",
] as const;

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
  const clean = modelName.replace(/^models\//, "");
  const is25Or3 = /gemini-2\.5|gemini-3/i.test(clean);
  return {
    ...(typeof opts.temperature === "number" ? { temperature: opts.temperature } : {}),
    ...(opts.maxTokens25 ? { maxOutputTokens: is25Or3 ? opts.maxTokens25 : 8192 } : {}),
    ...(opts.responseMimeType ? { responseMimeType: opts.responseMimeType } : {}),
    ...(is25Or3 ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
  };
}

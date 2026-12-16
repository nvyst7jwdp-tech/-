export type GeminiThinkingLevel = "MINIMAL" | "LOW";
export interface GeminiModelSpec {
  id: string;
  thinking: GeminiThinkingLevel | null;
}
export const GEMINI_MODELS: GeminiModelSpec[];
export const GEMINI_GROUNDED_MODELS: GeminiModelSpec[];
export const GEMINI_MODEL_POOL: string[];
export const GEMINI_GROUNDED_MODEL_POOL: string[];
export function buildThinkingConfig(modelName: string): { thinkingLevel: GeminiThinkingLevel } | undefined;
export function allowsLongOutput(modelName: string): boolean;
export function isUsableDiscoveredModel(modelName: string): boolean;
export function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs?: number): Promise<Response>;
export function stripJsonFence(text: string): string;
export function parseJsonSafe(text: string): unknown;
export function fetchJsonWithTimeout(url: string, init?: RequestInit, timeoutMs?: number): Promise<{ ok: boolean; status: number; data: unknown }>;

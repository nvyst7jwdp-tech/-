// Gemini のモデル名・フェイルオーバー順・思考設定を決める「唯一の場所」。
// サーバー（api/*.js）と画面側（src/lib/geminiFailover.ts）の両方がここを読む。
// 型は geminiModels.d.ts。モデルを入れ替えるときはこのファイルだけ直す。
//
// 根拠（2026-12-03 に確認）
//   一覧と無料枠の可否 : https://ai.google.dev/gemini-api/docs/pricing
//   廃止の予定と転送   : https://ai.google.dev/gemini-api/docs/deprecations
//   思考の指定         : https://ai.google.dev/gemini-api/docs/thinking
//                        https://ai.google.dev/api/generate-content （ThinkingConfig）
// 要点
//   ・gemini-2.0-* は 2026-06-01 に停止。gemini-2.5-flash / 2.5-pro は 2026-12-01 から別モデルへ自動転送。
//   ・gemini-3-flash という名前は存在しない（gemini-3-flash-preview が正式名）。
//   ・Gemini 3 以降は thinkingBudget をやめ、thinkingLevel を使う。3.8-flash と gemini-4-* は MINIMAL を受け付けない。
//   ・Gemini 3 以降の Google 検索連携（google_search）は無料枠では使えない。
//     gemini-2.5-flash-lite だけ無料枠で 1日500回まで使える（ただし過去に2.5系を使ったプロジェクトのみ）。

/**
 * 音声・文章の解析に使うモデル（無料枠で使える順）。
 * thinking: そのモデルで「ほぼ考えない」にする指定。null は指定を送らない。
 */
export const GEMINI_MODELS = [
  // 本命。従来の「考えない（thinkingBudget:0）」に最も近い MINIMAL が使える
  { id: "gemini-3.6-flash", thinking: "MINIMAL" },
  // 最新の Flash。MINIMAL は不可なので LOW
  { id: "gemini-3.8-flash", thinking: "LOW" },
  // 軽量。混雑・上限のときの代わり
  { id: "gemini-3.5-flash-lite", thinking: "MINIMAL" },
  // 軽量。2027-05-07 に停止予定（その前に外すこと）
  { id: "gemini-3.1-flash-lite", thinking: "MINIMAL" },
  // Gemini 4 系で無料枠があるのはこれだけ。最後の予備
  { id: "gemini-4-hydrogen", thinking: "LOW" },
];

/** Google 検索連携（google_search）を付ける呼び出し用。無料枠で使えるのは 2.5-flash-lite のみ。3.x は有料枠なら使える */
export const GEMINI_GROUNDED_MODELS = [
  { id: "gemini-2.5-flash-lite", thinking: null },
  { id: "gemini-3.6-flash", thinking: "MINIMAL" },
  { id: "gemini-3.8-flash", thinking: "LOW" },
];

export const GEMINI_MODEL_POOL = GEMINI_MODELS.map((m) => m.id);
export const GEMINI_GROUNDED_MODEL_POOL = GEMINI_GROUNDED_MODELS.map((m) => m.id);

const ALL_KNOWN = [...GEMINI_MODELS, ...GEMINI_GROUNDED_MODELS];

function cleanId(modelName) {
  return String(modelName || "").replace(/^models\//, "");
}

/** generationConfig.thinkingConfig に入れる値。送らないほうがよいモデルでは undefined */
export function buildThinkingConfig(modelName) {
  const id = cleanId(modelName);
  const known = ALL_KNOWN.find((m) => m.id === id);
  if (known) return known.thinking ? { thinkingLevel: known.thinking } : undefined;
  // プールにない名前（一覧取得で見つけたもの）
  if (/pro/.test(id) && /^gemini-3/.test(id)) return { thinkingLevel: "LOW" }; // Pro は MINIMAL 不可
  if (/^gemini-4-/.test(id)) return { thinkingLevel: "LOW" };
  if (/^gemini-3\.8-/.test(id)) return { thinkingLevel: "LOW" };
  if (/^gemini-3(\.|-)/.test(id)) return { thinkingLevel: "MINIMAL" };
  // 2.5 以前は thinkingLevel を送るとエラー。thinkingBudget も今回は使わない（既定のまま）
  return undefined;
}

/** 長い出力（取材の文字起こし）を許してよいモデルか */
export function allowsLongOutput(modelName) {
  return /^gemini-(2\.5|3|4)/.test(cleanId(modelName));
}

/**
 * モデル一覧（ListModels）から見つけた候補を使ってよいか。
 * 停止済み・転送されるだけの旧モデルや、音声解析に向かない種類は使わない。
 */
export function isUsableDiscoveredModel(modelName) {
  const id = cleanId(modelName);
  if (!/^gemini-/.test(id)) return false;
  if (/(embedding|imagen|veo|tts|aqa|vision|image|live|native-audio|robotics|computer-use|transcribe|omni|genie|decision|lyria|customtools|cyber)/i.test(id)) {
    return false;
  }
  if (/^gemini-2\.0-/.test(id)) return false; // 2026-06-01 に停止済み
  if (/^gemini-2\.5-(flash|pro)$/.test(id)) return false; // 2026-12-01 から別モデルへ自動転送
  if (/^gemini-3(\.[0-7])?-flash$/.test(id) && !GEMINI_MODEL_POOL.includes(id)) return false; // 3.5/3.7 などは転送のみ
  return /(flash|pro)/i.test(id);
}

/** コードフェンス付きの JSON から中身だけ取り出す。先に trim して、前後の空白・改行があっても外せる */
export function stripJsonFence(text) {
  return String(text || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

/** JSON でない応答（HTML のエラー画面など）でも例外を出さず、呼び出し元で次のモデルへ回せるようにする */
export function parseJsonSafe(text) {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { error: { message: "AIの応答を読み取れませんでした。" } };
  }
}

/** タイムアウト付き fetch（サーバー側の外部呼び出し用）。時間切れは error.name === "AbortError" */
export async function fetchWithTimeout(url, init = {}, timeoutMs = 30_000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: init.signal ?? ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/** 本文の読み取りまで同じ時間制限で守り、HTML が返ってきても例外にしない */
export async function fetchJsonWithTimeout(url, init = {}, timeoutMs = 30_000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: init.signal ?? ctrl.signal });
    const text = await res.text();
    return { ok: res.ok, status: res.status, data: parseJsonSafe(text) };
  } finally {
    clearTimeout(timer);
  }
}

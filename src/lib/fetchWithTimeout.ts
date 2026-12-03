// fetch に「時間切れ」と「外側からの中断」を付ける。
// タイムアウトや中断は、利用者に読めるメッセージの Error で投げる。

export const ANALYSIS_CALL_TIMEOUT_MS = 5 * 60 * 1000; // 1回のAI呼び出し
export const ANALYSIS_TOTAL_TIMEOUT_MS = 10 * 60 * 1000; // 解析全体（再試行を含む）

export class AnalysisTimeoutError extends Error {
  constructor(message = "AI解析が時間内に終わらなかったため中断しました。「再解析」を押してください。") {
    super(message);
    this.name = "AnalysisTimeoutError";
  }
}

export interface TimedTextResponse {
  ok: boolean;
  status: number;
  text: string;
}

/** 本文を読み終えるまでを時間切れの対象にする（ヘッダだけ返って本文が止まるケースも拾う） */
export async function fetchTextWithTimeout(
  input: string,
  init: RequestInit,
  opts: { timeoutMs: number; signal?: AbortSignal }
): Promise<TimedTextResponse> {
  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctrl.abort();
  }, opts.timeoutMs);
  const onOuterAbort = () => ctrl.abort();
  if (opts.signal) {
    if (opts.signal.aborted) ctrl.abort();
    else opts.signal.addEventListener("abort", onOuterAbort, { once: true });
  }
  try {
    const res = await fetch(input, { ...init, signal: ctrl.signal });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } catch (err) {
    if (timedOut || opts.signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
      throw new AnalysisTimeoutError();
    }
    throw err;
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener("abort", onOuterAbort);
  }
}

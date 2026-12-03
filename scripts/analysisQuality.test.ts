import {
  sanitizeScoreCard,
  getScoreScheme,
  SCORE_SCHEME_BADGE,
  scorePercent,
  rankFromRatio,
  collapseRepeatedText,
  cleanTranscriptLoops,
  LOOP_HEAVY_RATIO,
  isAnalysisStuck,
  ANALYSIS_STUCK_MINUTES,
} from "../src/lib/analysisQuality.ts";
import {
  fetchTextWithTimeout,
  AnalysisTimeoutError,
} from "../src/lib/fetchWithTimeout.ts";

let passed = 0;
let failed = 0;
function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log("ok ", name);
    })
    .catch((e) => {
      failed += 1;
      console.error("NG ", name, e instanceof Error ? e.message : e);
    });
}
function assert(cond: unknown, msg = "assert"): asserts cond {
  if (!cond) throw new Error(msg);
}
function eq<T>(a: T, b: T, msg?: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(`${msg ?? "eq"}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
  }
}

const CURRENT7 = [
  { label: "アイスブレイク", score: 10, max: 15 },
  { label: "課題・ニーズヒアリング", score: 10, max: 15 },
  { label: "ぐるポ価値の説明", score: 10, max: 15 },
  { label: "商材提案の的確さ", score: 10, max: 15 },
  { label: "クロージング・商材獲得力", score: 10, max: 15 },
  { label: "切り返し", score: 8, max: 10 },
  { label: "次回アポ・今後の導線設計", score: 19, max: 15 },
];

const LEGACY4 = [
  { label: "商材獲得・クロージング", score: 30, max: 40 },
  { label: "クロスセル・複数提案", score: 30, max: 25 },
  { label: "次回つながり・関係構築", score: 10, max: 20 },
  { label: "ヒアリング・説明品質", score: 10, max: 15 },
];

await test("sanitize: 次回導線 19/15 は 15/15 に切り、合計を再計算する", () => {
  const card = sanitizeScoreCard({ breakdown: CURRENT7, maxScore: 100, totalScore: 77 });
  assert(card);
  const last = card.breakdown.find((b) => b.label.includes("次回"));
  eq(last?.score, 15);
  eq(last?.max, 15);
  eq(card.totalScore, 73);
  eq(card.maxScore, 100);
});

await test("sanitize: 合計とランクは正規化後の達成率から出す", () => {
  const card = sanitizeScoreCard({ breakdown: CURRENT7 });
  assert(card);
  eq(card.rank, rankFromRatio(card.totalScore / card.maxScore));
  eq(scorePercent(card), Math.round((73 / 100) * 100));
});

await test("sanitize: 点数が負なら 0、非数は 0", () => {
  const card = sanitizeScoreCard({
    breakdown: [{ label: "アイスブレイク", score: -3, max: 15 }, { label: "切り返し", score: "x", max: 10 }],
  });
  assert(card);
  eq(card.breakdown[0].score, 0);
  eq(card.breakdown[1].score, 0);
});

await test("sanitize: 掲載のみはクロージング満点 5、maxScore 90", () => {
  const items = CURRENT7.map((b, i) =>
    i === 4 ? { ...b, score: 9, max: 5 } : b
  );
  const card = sanitizeScoreCard({ breakdown: items, maxScore: 90 });
  assert(card);
  const close = card.breakdown.find((b) => b.label.includes("クロージング"));
  eq(close?.max, 5);
  eq(close?.score, 5);
  eq(card.maxScore, 90);
  eq(getScoreScheme(card), "listing90");
  eq(SCORE_SCHEME_BADGE.listing90, "掲載のみ・90点満点");
});

await test("sanitize: クロージング rawMax 5 でも掲載のみ扱い", () => {
  const items = CURRENT7.map((b, i) => (i === 4 ? { ...b, max: 5, score: 4 } : b));
  const card = sanitizeScoreCard({ breakdown: items, maxScore: 100 });
  assert(card);
  eq(card.breakdown.find((b) => b.label.includes("クロージング"))?.max, 5);
  eq(card.maxScore, 90);
});

await test("sanitize: 旧4項目は上限で切り、方式バッジが付く", () => {
  const card = sanitizeScoreCard({ breakdown: LEGACY4, maxScore: 100, totalScore: 80 });
  assert(card);
  const cross = card.breakdown.find((b) => b.label.includes("クロスセル"));
  eq(cross?.score, 25);
  eq(cross?.max, 25);
  eq(card.totalScore, 75);
  eq(card.maxScore, 100);
  eq(getScoreScheme(card), "legacy4");
  eq(SCORE_SCHEME_BADGE.legacy4, "旧採点（4項目・100点満点）");
});

await test("sanitize: 現行7項目は current（バッジなし）", () => {
  const card = sanitizeScoreCard({ breakdown: CURRENT7.map((b) => ({ ...b, score: Math.min(b.score, b.max) })) });
  assert(card);
  eq(getScoreScheme(card), "current");
  eq(SCORE_SCHEME_BADGE.current, "");
});

await test("sanitize: 不正入力は null", () => {
  eq(sanitizeScoreCard(null), null);
  eq(sanitizeScoreCard("x"), null);
});

await test("sanitize: breakdown が空なら totalScore を 0〜max に収める", () => {
  const card = sanitizeScoreCard({ totalScore: 150, maxScore: 100, breakdown: [] });
  assert(card);
  eq(card.totalScore, 100);
  eq(card.maxScore, 100);
});

await test("rankFromRatio: S/A/B/C の境界", () => {
  eq(rankFromRatio(0.85), "S");
  eq(rankFromRatio(0.849), "A");
  eq(rankFromRatio(0.7), "A");
  eq(rankFromRatio(0.699), "B");
  eq(rankFromRatio(0.5), "B");
  eq(rankFromRatio(0.499), "C");
});

await test("scorePercent: 四捨五入", () => {
  const card = sanitizeScoreCard({
    breakdown: [
      { label: "アイスブレイク", score: 1, max: 15 },
      { label: "切り返し", score: 0, max: 10 },
    ],
  });
  assert(card);
  eq(scorePercent(card), Math.round((1 / 25) * 100));
});

await test("collapseRepeatedText: 同じ文が3回以上なら1回に折る", () => {
  const t = "本日はありがとうございます。本日はありがとうございます。本日はありがとうございます。";
  const out = collapseRepeatedText(t);
  assert(out.includes("本日はありがとうございます。"));
  assert(out.split("本日はありがとうございます。").length - 1 === 1, out);
});

await test("collapseRepeatedText: 2回だけでは残す", () => {
  const t = "本日はありがとうございます。本日はありがとうございます。";
  eq(collapseRepeatedText(t), t);
});

await test("collapseRepeatedText: 句読点なしの連続くり返しを折る", () => {
  const unit = "あいうえおかきくけこ";
  const out = collapseRepeatedText(unit.repeat(3));
  eq(out, unit);
});

await test("cleanTranscriptLoops: 同一発言の3回くり返しを折る", () => {
  const turn = { speaker: "店長", text: "そうですね、そのプランでお願いします。" };
  const r = cleanTranscriptLoops([turn, turn, turn], "");
  eq(r.turns.length, 1);
  assert(r.removedRatio > 0);
});

await test("cleanTranscriptLoops: 周期2のくり返しを折る", () => {
  const a = { speaker: "営業", text: "ご検討いただけますか。" };
  const b = { speaker: "店長", text: "もう少し考えます。" };
  const r = cleanTranscriptLoops([a, b, a, b, a, b], "");
  eq(r.turns.length, 2);
  eq(r.turns[0].text, a.text);
  eq(r.turns[1].text, b.text);
});

await test("cleanTranscriptLoops: 短い相づちはすぐには折らない", () => {
  const t = { speaker: "店長", text: "はい。" };
  const r = cleanTranscriptLoops([t, t, t], "");
  eq(r.turns.length, 3);
});

await test("cleanTranscriptLoops: 文字数200以上かつ25%以上削除なら heavy", () => {
  const unit = "これはループになる説明文です。".repeat(8); // plenty of chars
  const turn = { speaker: "AI", text: unit };
  const r = cleanTranscriptLoops([turn, turn, turn, turn], "");
  assert(r.heavy, `ratio=${r.removedRatio} heavy=${r.heavy}`);
  assert(r.removedRatio >= LOOP_HEAVY_RATIO);
});

await test("cleanTranscriptLoops: 軽い削除は heavy にしない", () => {
  const turn = { speaker: "営業", text: "ご確認をお願いします。" };
  const r = cleanTranscriptLoops([turn, turn, turn], "");
  eq(r.heavy, false);
});

await test("cleanTranscriptLoops: 発言が空なら本文側を折る", () => {
  const unit = "あいうえおかきくけこさしすせそ";
  const r = cleanTranscriptLoops([], unit.repeat(4));
  assert(r.transcript.length < unit.repeat(4).length);
});

const MIN = ANALYSIS_STUCK_MINUTES * 60 * 1000;
const now = Date.parse("2026-12-03T13:00:00+09:00");

await test("isAnalysisStuck: 14分では通常の解析中", () => {
  eq(
    isAnalysisStuck(
      { status: "processing", recordedAt: new Date(now - 14 * 60 * 1000).toISOString() },
      false,
      now
    ),
    false
  );
});

await test("isAnalysisStuck: ちょうど15分で止まっている", () => {
  eq(
    isAnalysisStuck(
      { status: "processing", recordedAt: new Date(now - MIN).toISOString() },
      false,
      now
    ),
    true
  );
});

await test("isAnalysisStuck: 20分で止まっている", () => {
  eq(
    isAnalysisStuck(
      { status: "processing", recordedAt: new Date(now - 20 * 60 * 1000).toISOString() },
      false,
      now
    ),
    true
  );
});

await test("isAnalysisStuck: 71時間でも止まっている（表示のみ）", () => {
  eq(
    isAnalysisStuck(
      { status: "processing", recordedAt: new Date(now - 71 * 3600 * 1000).toISOString() },
      false,
      now
    ),
    true
  );
});

await test("isAnalysisStuck: この端末で解析中なら15分超でも止まっていない", () => {
  eq(
    isAnalysisStuck(
      { status: "processing", recordedAt: new Date(now - 20 * 60 * 1000).toISOString() },
      true,
      now
    ),
    false
  );
});

await test("isAnalysisStuck: completed / error は対象外", () => {
  eq(
    isAnalysisStuck(
      { status: "completed", recordedAt: new Date(now - 20 * 60 * 1000).toISOString() },
      false,
      now
    ),
    false
  );
  eq(
    isAnalysisStuck(
      { status: "error", recordedAt: new Date(now - 20 * 60 * 1000).toISOString() },
      false,
      now
    ),
    false
  );
});

await test("isAnalysisStuck: 起点は analysisStartedAt を優先（再解析直後は止まっていない）", () => {
  eq(
    isAnalysisStuck(
      {
        status: "processing",
        recordedAt: new Date(now - 71 * 3600 * 1000).toISOString(),
        analysisStartedAt: new Date(now - 5 * 60 * 1000).toISOString(),
      },
      false,
      now
    ),
    false
  );
});

await test("isAnalysisStuck: analysisStartedAt が15分超なら止まる", () => {
  eq(
    isAnalysisStuck(
      {
        status: "processing",
        recordedAt: new Date(now - 71 * 3600 * 1000).toISOString(),
        analysisStartedAt: new Date(now - 16 * 60 * 1000).toISOString(),
      },
      false,
      now
    ),
    true
  );
});

// fetchWithTimeout
const origFetch = globalThis.fetch;

await test("fetchTextWithTimeout: 応答なしで時間切れ", async () => {
  globalThis.fetch = ((_u: unknown, init?: RequestInit) =>
    new Promise((_, rej) => {
      init?.signal?.addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")));
    })) as typeof fetch;
  try {
    let threw = false;
    try {
      await fetchTextWithTimeout("http://x", {}, { timeoutMs: 30 });
    } catch (e) {
      threw = e instanceof AnalysisTimeoutError;
    }
    assert(threw, "expected AnalysisTimeoutError");
  } finally {
    globalThis.fetch = origFetch;
  }
});

await test("fetchTextWithTimeout: 本文の途中で止まっても時間切れ", async () => {
  globalThis.fetch = ((_u: unknown, init?: RequestInit) =>
    Promise.resolve({
      ok: true,
      status: 200,
      text: () =>
        new Promise((_, rej) => {
          init?.signal?.addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")));
        }),
    } as Response)) as typeof fetch;
  try {
    let threw = false;
    try {
      await fetchTextWithTimeout("http://x", {}, { timeoutMs: 30 });
    } catch (e) {
      threw = e instanceof AnalysisTimeoutError;
    }
    assert(threw, "expected AnalysisTimeoutError on hanging body");
  } finally {
    globalThis.fetch = origFetch;
  }
});

await test("fetchTextWithTimeout: 外側からの中断も時間切れ扱い", async () => {
  const outer = new AbortController();
  globalThis.fetch = ((_u: unknown, init?: RequestInit) =>
    new Promise((_, rej) => {
      init?.signal?.addEventListener("abort", () => rej(new DOMException("aborted", "AbortError")));
    })) as typeof fetch;
  try {
    const p = fetchTextWithTimeout("http://x", {}, { timeoutMs: 5000, signal: outer.signal });
    outer.abort();
    let threw = false;
    try {
      await p;
    } catch (e) {
      threw = e instanceof AnalysisTimeoutError;
    }
    assert(threw, "expected AnalysisTimeoutError on outer abort");
  } finally {
    globalThis.fetch = origFetch;
  }
});

await test("fetchTextWithTimeout: 成功時は本文を返す", async () => {
  globalThis.fetch = (async () =>
    ({
      ok: true,
      status: 200,
      text: async () => "hello",
    }) as Response) as typeof fetch;
  try {
    const r = await fetchTextWithTimeout("http://x", {}, { timeoutMs: 1000 });
    eq(r, { ok: true, status: 200, text: "hello" });
  } finally {
    globalThis.fetch = origFetch;
  }
});

await test("fetchTextWithTimeout: 4xx でも例外にせず status を返す", async () => {
  globalThis.fetch = (async () =>
    ({
      ok: false,
      status: 429,
      text: async () => "busy",
    }) as Response) as typeof fetch;
  try {
    const r = await fetchTextWithTimeout("http://x", {}, { timeoutMs: 1000 });
    eq(r.status, 429);
    eq(r.ok, false);
    eq(r.text, "busy");
  } finally {
    globalThis.fetch = origFetch;
  }
});

console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

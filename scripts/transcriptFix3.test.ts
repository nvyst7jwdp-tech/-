/**
 * 文字起こし取り込み・ボット録音の追加の軽微修正（gurupo-transcriptfix3）のテスト。
 * 3. Firestore REST の読み取りは時間切れで unavailable
 * 実行: node --experimental-strip-types scripts/transcriptFix3.test.ts
 */
import { fetchActiveApprovedUser } from "../api/_lib/activeApprovedUser.js";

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

await test("Firestore の読み取りは時間切れなら unavailable", async () => {
  const start = Date.now();
  const r = await fetchActiveApprovedUser(
    "proj",
    "uid",
    "token",
    (_url: string, init: { signal?: AbortSignal }) =>
      new Promise((_, reject) => {
        const sig = init.signal;
        if (!sig) return;
        sig.addEventListener("abort", () => {
          reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        });
      }),
    30
  );
  assert(!r.ok && r.reason === "unavailable", JSON.stringify(r));
  const elapsed = Date.now() - start;
  assert(elapsed >= 20 && elapsed < 2000, `elapsed ${elapsed}`);
});

console.log(`passed=${passed} failed=${failed}`);
process.exit(failed ? 1 : 0);

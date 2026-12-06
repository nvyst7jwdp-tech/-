/**
 * 文字起こし取り込み・ボット録音の追加の軽微修正（gurupo-transcriptfix3）のテスト。
 * 1. ボット記録への取り込み成功後は、同じ記録への再送を無視する
 * 2. 再開待ちの破棄からボット中断の内容を取り出せる
 * 3. Firestore REST の読み取りは時間切れで unavailable
 * 4. 端末共通の古い設定キーは消さず、端末で最初の1人だけが一度引き継ぐ
 * 実行: node --experimental-strip-types scripts/transcriptFix3.test.ts
 */
import {
  isTranscriptAttachAlreadyDone,
  markTranscriptAttachDone,
} from "../src/lib/transcriptImport.ts";
import {
  discardedBotInterviewFromDraft,
  readBotMeetSettings,
  saveBotMeetSettings,
} from "../src/lib/botMeet.ts";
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

await test("取り込み成功後の再送は、同じボット記録への2回目として拒否する", () => {
  const done = new Set<string>();
  assert(isTranscriptAttachAlreadyDone(done, "rec-1") === false);
  assert(isTranscriptAttachAlreadyDone(done, null) === false);
  markTranscriptAttachDone(done, "rec-1");
  assert(isTranscriptAttachAlreadyDone(done, "rec-1") === true, "同じ記録は再送しない");
  assert(isTranscriptAttachAlreadyDone(done, "rec-2") === false, "別の記録はできる");
});

await test("再開待ちの破棄は、ボット録音なら中断の内容を返し、アプリ内録音なら返さない", () => {
  const bot = discardedBotInterviewFromDraft({
    recordingMode: "bot",
    botSessionId: "bs-1",
    botMeetLink: "https://meet.google.com/abc-defg-hij",
    sessionStore: { name: "試験店", appointmentDate: "2026-12-04", appointmentTime: "15:00" },
  });
  assert(bot !== null);
  assert(bot.sessionId === "bs-1" && bot.storeName === "試験店");
  assert(bot.appointmentAt === "2026-12-04 15:00");
  assert(bot.meetLink === "https://meet.google.com/abc-defg-hij");
  assert(discardedBotInterviewFromDraft({ recordingMode: "inapp" }) === null);
  assert(discardedBotInterviewFromDraft(undefined) === null);
});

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

await test("端末共通の古い設定は残し、最初の1人だけが引き継ぐ（次の人は引き継がない）", () => {
  const mem = new Map<string, string>();
  (globalThis as unknown as { window: unknown; localStorage: Storage }).window = globalThis;
  (globalThis as unknown as { localStorage: { getItem: Function; setItem: Function; removeItem: Function } }).localStorage = {
    getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
  };
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  mem.set("gurupo_bot_meet_link_v1", "https://meet.google.com/abc-defg-hij");
  const a = readBotMeetSettings("u_member");
  assert(a.enabled && a.meetLink === "https://meet.google.com/abc-defg-hij");
  assert(mem.get("gurupo_bot_meet_enabled_v1") === "1", "共通キーは残る");
  const b = readBotMeetSettings("u_other");
  assert(!b.enabled && b.meetLink === "", "次の人は引き継がない");
  assert(mem.get("gurupo_bot_meet_enabled_v1") === "1");
  saveBotMeetSettings({ enabled: true, meetLink: "https://meet.google.com/aaa-bbbb-ccc" }, "u_other");
  assert(readBotMeetSettings("u_other").meetLink === "https://meet.google.com/aaa-bbbb-ccc", "自分のキーを書いたあとは自分の設定");
  assert(readBotMeetSettings("u_member").enabled === true, "先に引き継いだ人の設定は残る");
});

console.log(`passed=${passed} failed=${failed}`);
process.exit(failed ? 1 : 0);

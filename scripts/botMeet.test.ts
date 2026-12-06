/**
 * ボット録音（Google Meet）のテスト（gurupo-botmeet）。
 * ・中継APIのFirebase IDトークン検証（生成した鍵で署名し、不正署名・aud違い・期限切れを拒否）
 * ・中継APIの応答（メソッド・Content-Type・環境変数なし503・不正トークン401・転送内容）
 * ・端末の設定（Meetリンクの形式チェック）
 * 実行: openssl で /tmp/botmeet-certs に鍵を作ってから
 *   node --experimental-strip-types scripts/botMeet.test.ts
 */
import crypto from "node:crypto";
import fs from "node:fs";
import {
  readBearerToken,
  verifyFirebaseIdToken,
} from "../api/_lib/firebaseIdToken.js";
import handler from "../api/bot-interview-notify.js";
import {
  BOT_NOTIFY_FAILED_MESSAGE,
  clearAbortedNotifyForTest,
  discardedBotInterviewFromDraft,
  isValidMeetLink,
  LEGACY_MIGRATED_KEY,
  normalizeMeetLink,
  notifyBotInterviewAbortedOnce,
  openMeetLinkSync,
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

const dir = process.env.BOTMEET_CERT_DIR || "/tmp/botmeet-certs";
const keyA = fs.readFileSync(`${dir}/a.key`, "utf8");
const crtA = fs.readFileSync(`${dir}/a.crt`, "utf8");
const keyB = fs.readFileSync(`${dir}/b.key`, "utf8");
const crtB = fs.readFileSync(`${dir}/b.crt`, "utf8");
const certs = { kidA: crtA };
const PID = "gurupo-test";
const now = Math.floor(Date.now() / 1000);

const b64u = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
function sign(header: object, payload: object, key = keyA) {
  const h = b64u(header);
  const p = b64u(payload);
  const sig = crypto.sign("RSA-SHA256", Buffer.from(`${h}.${p}`), key).toString("base64url");
  return `${h}.${p}.${sig}`;
}
const basePayload = () => ({
  aud: PID,
  iss: `https://securetoken.google.com/${PID}`,
  sub: "user-1",
  iat: now - 10,
  exp: now + 3600,
});
const H = { alg: "RS256", kid: "kidA", typ: "JWT" };

// ---- localStorage 代替（設定テスト用）
(globalThis as any).window = globalThis;
const mem = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  get length() {
    return mem.size;
  },
  key: (i: number) => Array.from(mem.keys())[i] ?? null,
};

await test("正しいトークンは受け入れる", () => {
  const r = verifyFirebaseIdToken(sign(H, basePayload()), { projectId: PID, certs });
  assert(r.ok, JSON.stringify(r));
});
await test("別の鍵で署名したトークンは拒否", () => {
  const r = verifyFirebaseIdToken(sign(H, basePayload(), keyB), { projectId: PID, certs });
  assert(!r.ok && r.reason === "signature", JSON.stringify(r));
});
await test("署名を書き換えたトークンは拒否", () => {
  const t = sign(H, basePayload());
  const [h, p, s] = t.split(".");
  const bad = `${h}.${b64u({ ...basePayload(), sub: "attacker" })}.${s}`;
  const r = verifyFirebaseIdToken(bad, { projectId: PID, certs });
  assert(!r.ok, JSON.stringify(r));
});
await test("aud が違うトークンは拒否", () => {
  const r = verifyFirebaseIdToken(sign(H, { ...basePayload(), aud: "other" }), { projectId: PID, certs });
  assert(!r.ok && r.reason === "aud", JSON.stringify(r));
});
await test("iss が違うトークンは拒否", () => {
  const r = verifyFirebaseIdToken(sign(H, { ...basePayload(), iss: "https://evil.example" }), { projectId: PID, certs });
  assert(!r.ok && r.reason === "iss", JSON.stringify(r));
});
await test("期限切れは拒否", () => {
  const r = verifyFirebaseIdToken(sign(H, { ...basePayload(), exp: now - 1 }), { projectId: PID, certs });
  assert(!r.ok && r.reason === "exp", JSON.stringify(r));
});
await test("alg none は拒否", () => {
  const h = b64u({ alg: "none", kid: "kidA" });
  const p = b64u(basePayload());
  const r = verifyFirebaseIdToken(`${h}.${p}.`, { projectId: PID, certs });
  assert(!r.ok, JSON.stringify(r));
});
await test("知らない kid は拒否", () => {
  const r = verifyFirebaseIdToken(sign({ ...H, kid: "zzz" }, basePayload()), { projectId: PID, certs });
  assert(!r.ok, JSON.stringify(r));
});
await test("Bearer の取り出し", () => {
  assert(readBearerToken("Bearer abc") === "abc");
  assert(readBearerToken("") === "");
});

// ---- 中継API
type Res = { code: number; body: unknown; headers: Record<string, string>; ended: boolean };
function mockRes(): any {
  const r: Res = { code: 0, body: undefined, headers: {}, ended: false };
  return {
    r,
    setHeader(k: string, v: string) { r.headers[k] = v; },
    status(c: number) { r.code = c; return this; },
    json(b: unknown) { r.body = b; r.ended = true; return this; },
    end() { r.ended = true; return this; },
  };
}
const realFetch = globalThis.fetch;
let upstreamCalls: { url: string; init: any }[] = [];
let certFetchCount = 0;
let memberMode: "ok" | "inactive" | "not_found" | "denied" | "unavailable" = "ok";
globalThis.fetch = (async (url: any, init: any) => {
  const u = String(url);
  if (u.includes("googleapis.com/robot/v1/metadata/x509")) {
    certFetchCount += 1;
    return new Response(JSON.stringify(certs), { status: 200, headers: { "cache-control": "max-age=3600" } });
  }
  if (u.includes("firestore.googleapis.com")) {
    if (memberMode === "not_found") return new Response("{}", { status: 404 });
    if (memberMode === "denied") return new Response("{}", { status: 403 });
    if (memberMode === "unavailable") return new Response("{}", { status: 500 });
    const approved = memberMode === "ok";
    return new Response(
      JSON.stringify({
        fields: {
          approved: { booleanValue: approved },
          active: { booleanValue: approved },
        },
      }),
      { status: 200 }
    );
  }
  upstreamCalls.push({ url: u, init });
  return new Response("{}", { status: 200 });
}) as any;

function clearEnv() {
  delete process.env.GURUPO_BOT_WEBHOOK_URL;
  delete process.env.GURUPO_BOT_WEBHOOK_SECRET;
  delete process.env.FIREBASE_PROJECT_ID;
  delete process.env.VITE_FIREBASE_PROJECT_ID;
}
const goodBody = {
  event: "interview_started",
  sessionId: "bs-1",
  storeName: "テスト店",
  appointmentAt: "2026-12-05 10:00",
  interviewer: "担当",
  meetLink: "https://meet.google.com/abc-defg-hij",
};

await test("GET は 405", async () => {
  const res = mockRes();
  await handler({ method: "GET", headers: {} }, res);
  assert(res.r.code === 405 && res.r.headers.Allow === "POST");
});
await test("JSON 以外は 415", async () => {
  const res = mockRes();
  await handler({ method: "POST", headers: { "content-type": "text/plain" } }, res);
  assert(res.r.code === 415);
});
await test("環境変数がなければ 503（中身なし・転送なし）", async () => {
  clearEnv();
  upstreamCalls = [];
  const res = mockRes();
  await handler({ method: "POST", headers: { "content-type": "application/json" }, body: goodBody }, res);
  assert(res.r.code === 503 && res.r.body === undefined, JSON.stringify(res.r));
  assert(upstreamCalls.length === 0);
});
await test("トークンなしは 401", async () => {
  clearEnv();
  process.env.GURUPO_BOT_WEBHOOK_URL = "https://hooks.example/x";
  process.env.GURUPO_BOT_WEBHOOK_SECRET = "s3cret";
  process.env.FIREBASE_PROJECT_ID = PID;
  const res = mockRes();
  await handler({ method: "POST", headers: { "content-type": "application/json" }, body: goodBody }, res);
  assert(res.r.code === 401, String(res.r.code));
});
await test("別の鍵のトークンは 401・転送なし", async () => {
  upstreamCalls = [];
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload(), keyB)}` },
      body: goodBody,
    },
    res
  );
  assert(res.r.code === 401, String(res.r.code));
  assert(upstreamCalls.length === 0);
});
await test("正しいトークンなら最小の内容だけ転送", async () => {
  upstreamCalls = [];
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload())}` },
      body: { ...goodBody, extra: "should-not-forward", outcome: "成約" },
    },
    res
  );
  assert(res.r.code === 200, String(res.r.code) + JSON.stringify(res.r.body));
  assert(upstreamCalls.length === 1);
  const fwd = JSON.parse(upstreamCalls[0].init.body);
  assert(upstreamCalls[0].init.headers.Authorization === "Bearer s3cret");
  assert(!("extra" in fwd) && !("outcome" in fwd), JSON.stringify(fwd));
  assert(fwd.event === "interview_started" && fwd.sessionId === "bs-1" && fwd.meetLink === goodBody.meetLink);
});
await test("完了の合図は outcome を付けて転送", async () => {
  upstreamCalls = [];
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload())}` },
      body: { ...goodBody, event: "interview_finished", outcome: "成約" },
    },
    res
  );
  assert(res.r.code === 200);
  const fwd = JSON.parse(upstreamCalls[0].init.body);
  assert(fwd.outcome === "成約");
});
await test("知らない event は 400", async () => {
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload())}` },
      body: { ...goodBody, event: "x" },
    },
    res
  );
  assert(res.r.code === 400);
});
await test("Meetリンクが不正なら 400・転送なし", async () => {
  upstreamCalls = [];
  memberMode = "ok";
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload())}` },
      body: { ...goodBody, meetLink: "https://zoom.us/j/123" },
    },
    res
  );
  assert(res.r.code === 400, String(res.r.code));
  assert(upstreamCalls.length === 0);
});
await test("承認されていないユーザーは 403・転送なし", async () => {
  upstreamCalls = [];
  memberMode = "inactive";
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload())}` },
      body: goodBody,
    },
    res
  );
  assert(res.r.code === 403, String(res.r.code));
  assert(upstreamCalls.length === 0);
  memberMode = "ok";
});
await test("中断の合図は aborted を付けて転送する", async () => {
  upstreamCalls = [];
  const res = mockRes();
  await handler(
    {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${sign(H, basePayload())}` },
      body: { ...goodBody, event: "interview_finished", aborted: true },
    },
    res
  );
  assert(res.r.code === 200, String(res.r.code));
  const fwd = JSON.parse(upstreamCalls[0].init.body);
  assert(fwd.aborted === true && fwd.event === "interview_finished", JSON.stringify(fwd));
});
await test("公開鍵は使い回す（取得は1回）", () => {
  assert(certFetchCount === 1, String(certFetchCount));
});
globalThis.fetch = realFetch;

// ---- 端末の設定
await test("Meetリンクの形式チェック", () => {
  assert(isValidMeetLink("https://meet.google.com/abc-defg-hij"));
  assert(isValidMeetLink("  https://meet.google.com/abc-defg-hij/ "));
  assert(!isValidMeetLink("http://meet.google.com/abc-defg-hij"));
  assert(!isValidMeetLink("https://meet.google.com/ABC-DEFG-HIJ"));
  assert(!isValidMeetLink("https://zoom.us/j/123"));
  assert(!isValidMeetLink("https://meet.google.com/abc-defg-hij?x=1"));
  assert(normalizeMeetLink(" https://meet.google.com/abc-defg-hij/ ") === "https://meet.google.com/abc-defg-hij");
});
await test("設定はこの端末のアカウントごとに保存する", () => {
  mem.clear();
  saveBotMeetSettings({ enabled: true, meetLink: "https://meet.google.com/abc-defg-hij/" }, "uid-a");
  assert(readBotMeetSettings("uid-a").enabled === true);
  assert(readBotMeetSettings("uid-b").enabled === false, "別の人には残らない");
  saveBotMeetSettings({ enabled: true, meetLink: "https://meet.google.com/aaa-bbbb-ccc" }, "uid-b");
  assert(readBotMeetSettings("uid-a").meetLink === "https://meet.google.com/abc-defg-hij");
  assert(readBotMeetSettings("uid-b").meetLink === "https://meet.google.com/aaa-bbbb-ccc");
});
await test("以前の端末共通の設定は、そのアカウントへ移す", () => {
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  mem.set("gurupo_bot_meet_link_v1", "https://meet.google.com/abc-defg-hij");
  const s = readBotMeetSettings("uid-a");
  assert(s.enabled === true && s.meetLink === "https://meet.google.com/abc-defg-hij", JSON.stringify(s));
  assert(mem.get("gurupo_bot_meet_enabled_v1:uid-a") === "1");
  assert(mem.get("gurupo_bot_meet_enabled_v1") === "1", "共通キーは残す");
  assert(mem.get(LEGACY_MIGRATED_KEY) === "1", "引き継ぎ済みの印を付ける");
});
await test("共通キーを一度引き継いだら、別の人は引き継がない（共通キーは残す）", () => {
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  mem.set("gurupo_bot_meet_link_v1", "https://meet.google.com/abc-defg-hij");
  assert(readBotMeetSettings("uid-a").enabled === true);
  const b = readBotMeetSettings("uid-b");
  assert(b.enabled === false && b.meetLink === "", JSON.stringify(b));
  assert(mem.get("gurupo_bot_meet_enabled_v1:uid-b") === undefined, "別の人のキーは作らない");
  assert(mem.get("gurupo_bot_meet_enabled_v1") === "1", "共通キーは消さない");
  assert(mem.get("gurupo_bot_meet_link_v1") === "https://meet.google.com/abc-defg-hij", "共通リンクも消さない");
});
await test("共有端末：Aがオフにしても、Bは古いオンを引き継がない", () => {
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  mem.set("gurupo_bot_meet_link_v1", "https://meet.google.com/abc-defg-hij");
  readBotMeetSettings("uid-a");
  saveBotMeetSettings({ enabled: false, meetLink: "https://meet.google.com/abc-defg-hij" }, "uid-a");
  assert(readBotMeetSettings("uid-a").enabled === false);
  assert(readBotMeetSettings("uid-b").enabled === false, "Bはオフのまま");
});
await test("印が無くても、すでに誰かが引き継いだ端末（修正前に引き継いだ）なら別の人は引き継がない", () => {
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  mem.set("gurupo_bot_meet_link_v1", "https://meet.google.com/abc-defg-hij");
  mem.set("gurupo_bot_meet_enabled_v1:uid-a", "0");
  mem.set("gurupo_bot_meet_link_v1:uid-a", "https://meet.google.com/abc-defg-hij");
  assert(readBotMeetSettings("uid-b").enabled === false, "Bは引き継がない");
  assert(mem.get(LEGACY_MIGRATED_KEY) === "1", "印を付ける");
  assert(mem.get("gurupo_bot_meet_enabled_v1") === "1", "共通キーは残す");
});
await test("自分の設定がある人が読んでも引き継がず、印だけ付ける", () => {
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  mem.set("gurupo_bot_meet_enabled_v1:uid-a", "0");
  assert(readBotMeetSettings("uid-a").enabled === false);
  assert(mem.get(LEGACY_MIGRATED_KEY) === "1");
  assert(readBotMeetSettings("uid-b").enabled === false);
});
await test("ログイン前（uidなし）では引き継がず、印も付けない", () => {
  mem.clear();
  mem.set("gurupo_bot_meet_enabled_v1", "1");
  assert(readBotMeetSettings().enabled === false);
  assert(mem.get(LEGACY_MIGRATED_KEY) === undefined);
  assert(readBotMeetSettings("uid-a").enabled === true, "その後ログインした最初の人は引き継げる");
});
await test("window.open が開けたら true、null なら false。開けたら opener を切る", () => {
  const calls: unknown[] = [];
  (globalThis as any).window = globalThis;
  (globalThis as any).open = (url: string, target: string, features?: string) => {
    calls.push([url, target, features]);
    return { closed: false, opener: {} };
  };
  assert(openMeetLinkSync("https://meet.google.com/abc-defg-hij") === true);
  assert(calls.length === 1 && (calls[0] as any)[1] === "_blank");
  assert((calls[0] as any)[2] === undefined, "noopener を第3引数に渡すと null になることがあるので使わない");
  const opened: { opener: unknown } = { closed: false, opener: { x: 1 } };
  (globalThis as any).open = () => opened;
  assert(openMeetLinkSync("https://meet.google.com/abc-defg-hij") === true);
  assert(opened.opener === null, "opener を切る");
  (globalThis as any).open = () => null;
  assert(openMeetLinkSync("https://meet.google.com/abc-defg-hij") === false);
});
await test("通知失敗の文言に「Meetには入れています」は入らない", () => {
  assert(!BOT_NOTIFY_FAILED_MESSAGE.includes("Meetには入れています"));
  assert(BOT_NOTIFY_FAILED_MESSAGE.includes("通知に失敗"));
});
await test("中断の合図は同じセッションなら一度だけ送る", async () => {
  clearAbortedNotifyForTest();
  let n = 0;
  const getTok = async () => {
    n += 1;
    return "dummy";
  };
  // notifyBotInterview は fetch を使う。ダミートークンでは中継が失敗するが、一度目は呼ぶ
  const payload = {
    sessionId: "bs-abort-1",
    storeName: "店",
    appointmentAt: "",
    interviewer: "担当",
    meetLink: "https://meet.google.com/abc-defg-hij",
  };
  // トークン取得回数で一度目と二度目を見る
  await notifyBotInterviewAbortedOnce(payload, getTok);
  await notifyBotInterviewAbortedOnce(payload, getTok);
  assert(n === 1, `token calls ${n}`);
});

await test("再開待ちの破棄は、ボット録音なら中断の内容を取り出せる", () => {
  const bot = discardedBotInterviewFromDraft({
    recordingMode: "bot",
    botSessionId: "bs-discard-1",
    botMeetLink: "https://meet.google.com/abc-defg-hij",
    sessionStore: { name: "テスト店", appointmentDate: "2026-12-05", appointmentTime: "10:00" },
  });
  assert(bot !== null && bot.sessionId === "bs-discard-1", JSON.stringify(bot));
  assert(bot!.storeName === "テスト店" && bot!.appointmentAt === "2026-12-05 10:00");
  assert(discardedBotInterviewFromDraft({ recordingMode: "inapp", botSessionId: "x" }) === null);
  assert(discardedBotInterviewFromDraft({ recordingMode: "bot", botSessionId: "" }) === null);
  assert(discardedBotInterviewFromDraft(null) === null);
});

await test("Firestore の読み取りは時間切れなら unavailable（転送しない）", async () => {
  const start = Date.now();
  const r = await fetchActiveApprovedUser("p", "u", "token", (_url: string, init: any) => {
    return new Promise((_, reject) => {
      const sig = init && init.signal;
      if (sig) {
        if (sig.aborted) {
          reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
          return;
        }
        sig.addEventListener("abort", () => {
          reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        });
      }
    });
  }, 40);
  assert(!r.ok && r.reason === "unavailable", JSON.stringify(r));
  const elapsed = Date.now() - start;
  assert(elapsed >= 30 && elapsed < 2000, `elapsed ${elapsed}`);
});

console.log(`passed=${passed} failed=${failed}`);
process.exit(failed ? 1 : 0);

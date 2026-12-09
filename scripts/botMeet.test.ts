/**
 * ボット録音（Google Meet）のテスト（gurupo-botmeet）。
 * ・中継APIのFirebase IDトークン検証（生成した鍵で署名し、不正署名・aud違い・期限切れを拒否）
 * ・中継APIの応答（メソッド・Content-Type・環境変数なし503・不正トークン401・転送内容）
 * 画面側の Meet 録音は外した。中継API（api/bot-interview-notify.js）が残っている間だけのテスト。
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

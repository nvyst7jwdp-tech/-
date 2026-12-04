// Firebase ID トークン（JWT）の検証。Node 標準の crypto だけで行う（gurupo-botmeet）。
// RS256 署名を Google の securetoken 公開鍵（x509）で確かめ、aud / iss / exp / iat / sub を確認する。
import crypto from "node:crypto";

export const SECURETOKEN_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken%40system.gserviceaccount.com";

let certCache = { certs: null, expiresAt: 0 };

function decodeSegment(seg) {
  return Buffer.from(String(seg).replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function parseJsonSegment(seg) {
  try {
    const v = JSON.parse(decodeSegment(seg).toString("utf8"));
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

/** Google の公開鍵を取得（Cache-Control の max-age のあいだ使い回す） */
export async function fetchSecureTokenCerts(fetchImpl = fetch) {
  const now = Date.now();
  if (certCache.certs && certCache.expiresAt > now) return certCache.certs;
  const res = await fetchImpl(SECURETOKEN_CERTS_URL);
  if (!res.ok) throw new Error("certs unavailable");
  const certs = await res.json();
  const cc = res.headers?.get?.("cache-control") || "";
  const m = /max-age=(\d+)/.exec(cc);
  const maxAgeSec = m ? Number(m[1]) : 3600;
  certCache = { certs, expiresAt: now + Math.max(60, maxAgeSec) * 1000 };
  return certs;
}

export function clearCertCacheForTest() {
  certCache = { certs: null, expiresAt: 0 };
}

/**
 * @param {string} token
 * @param {{ projectId: string, certs: Record<string,string>, nowSec?: number }} opts
 * @returns {{ ok: true, uid: string } | { ok: false, reason: string }}
 */
export function verifyFirebaseIdToken(token, opts) {
  const projectId = String(opts.projectId || "").trim();
  if (!projectId) return { ok: false, reason: "no_project" };
  if (typeof token !== "string" || !token) return { ok: false, reason: "no_token" };
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "format" };
  const header = parseJsonSegment(parts[0]);
  const payload = parseJsonSegment(parts[1]);
  if (!header || !payload) return { ok: false, reason: "format" };
  if (header.alg !== "RS256") return { ok: false, reason: "alg" };
  if (typeof header.kid !== "string" || !header.kid) return { ok: false, reason: "kid" };
  const cert = opts.certs && opts.certs[header.kid];
  if (!cert) return { ok: false, reason: "kid" };

  let valid = false;
  try {
    valid = crypto.verify(
      "RSA-SHA256",
      Buffer.from(`${parts[0]}.${parts[1]}`, "utf8"),
      cert,
      decodeSegment(parts[2])
    );
  } catch {
    valid = false;
  }
  if (!valid) return { ok: false, reason: "signature" };

  const now = typeof opts.nowSec === "number" ? opts.nowSec : Math.floor(Date.now() / 1000);
  const skew = 60;
  if (payload.aud !== projectId) return { ok: false, reason: "aud" };
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) return { ok: false, reason: "iss" };
  if (typeof payload.exp !== "number" || payload.exp <= now) return { ok: false, reason: "exp" };
  if (typeof payload.iat !== "number" || payload.iat > now + skew) return { ok: false, reason: "iat" };
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128) {
    return { ok: false, reason: "sub" };
  }
  return { ok: true, uid: payload.sub };
}

export function readBearerToken(authHeader) {
  const m = /^Bearer\s+(.+)$/i.exec(String(authHeader || "").trim());
  return m ? m[1].trim() : "";
}

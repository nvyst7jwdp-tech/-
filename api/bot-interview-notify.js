// ボット録音（Google Meet）の合図を、ボットの webhook へ中継する（gurupo-botmeet）。
// ・POST の JSON だけ受け付ける
// ・Firebase ID トークン（Authorization: Bearer）を検証してから転送する
// ・webhook の URL と合言葉は環境変数から読む。足りなければ 503（中身は返さない）
// ・秘密情報・トークンはログに出さない
import {
  fetchSecureTokenCerts,
  readBearerToken,
  verifyFirebaseIdToken,
} from "./_lib/firebaseIdToken.js";
import { isValidMeetLink, normalizeMeetLink } from "./_lib/meetLink.js";
import { fetchActiveApprovedUser } from "./_lib/activeApprovedUser.js";

const ALLOWED_EVENTS = new Set(["interview_started", "interview_finished"]);
const FORWARD_TIMEOUT_MS = 10_000;

function clip(v, max) {
  return String(v ?? "").trim().slice(0, max);
}

function projectIdFromEnv() {
  return String(process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "").trim();
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }
  const contentType = String(req.headers?.["content-type"] || "");
  if (!/^application\/json\b/i.test(contentType)) {
    return res.status(415).json({ ok: false });
  }

  const webhookUrl = String(process.env.GURUPO_BOT_WEBHOOK_URL || "").trim();
  const webhookSecret = String(process.env.GURUPO_BOT_WEBHOOK_SECRET || "").trim();
  const projectId = projectIdFromEnv();
  if (!webhookUrl || !webhookSecret || !projectId) {
    return res.status(503).end();
  }

  const idToken = readBearerToken(req.headers?.authorization);
  if (!idToken) return res.status(401).json({ ok: false });

  let certs;
  try {
    certs = await fetchSecureTokenCerts();
  } catch {
    return res.status(503).end();
  }
  const verified = verifyFirebaseIdToken(idToken, { projectId, certs });
  if (!verified.ok) return res.status(401).json({ ok: false });

  const member = await fetchActiveApprovedUser(projectId, verified.uid, idToken);
  if (!member.ok) {
    if (member.reason === "unavailable") return res.status(503).end();
    return res.status(403).json({ ok: false });
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ ok: false });
  }
  if (!body || typeof body !== "object" || !ALLOWED_EVENTS.has(body.event)) {
    return res.status(400).json({ ok: false });
  }

  const meetLink = normalizeMeetLink(body.meetLink);
  if (!isValidMeetLink(meetLink)) {
    return res.status(400).json({ ok: false });
  }

  const forward = {
    event: body.event,
    sessionId: clip(body.sessionId, 100),
    storeName: clip(body.storeName, 200),
    appointmentAt: clip(body.appointmentAt, 40),
    interviewer: clip(body.interviewer, 100),
    meetLink: clip(meetLink, 300),
    sentAt: clip(body.sentAt, 40) || new Date().toISOString(),
  };
  if (body.event === "interview_finished") {
    if (body.outcome) forward.outcome = clip(body.outcome, 20);
    if (body.aborted === true) forward.aborted = true;
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FORWARD_TIMEOUT_MS);
  try {
    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${webhookSecret}`,
      },
      body: JSON.stringify(forward),
      signal: ctrl.signal,
    });
    if (!upstream.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  } finally {
    clearTimeout(timer);
  }
}

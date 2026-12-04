// 承認済みで有効なメンバーかどうか、本人の ID トークンで自分の users ドキュメントを読む（gurupo-transcriptfix2）。
// Firestore REST はクライアントと同じセキュリティルールを適用する。rules の変更もサービスアカウントも不要。
// allow get: サインイン済みかつ request.auth.uid == userId なら本人のドキュメントを読める。

export function firestoreUserDocUrl(projectId, uid) {
  const pid = encodeURIComponent(String(projectId || ""));
  const id = encodeURIComponent(String(uid || ""));
  return `https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/users/${id}`;
}

function boolField(fields, name) {
  const v = fields && fields[name];
  return Boolean(v && v.booleanValue === true);
}

/**
 * @returns {Promise<{ ok: true } | { ok: false, reason: "not_found" | "denied" | "inactive" | "unavailable" }>}
 */
export const USER_DOC_FETCH_TIMEOUT_MS = 5_000;

export async function fetchActiveApprovedUser(
  projectId,
  uid,
  idToken,
  fetchImpl = fetch,
  timeoutMs = USER_DOC_FETCH_TIMEOUT_MS
) {
  if (!projectId || !uid || !idToken) return { ok: false, reason: "denied" };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), Math.max(1, Number(timeoutMs) || USER_DOC_FETCH_TIMEOUT_MS));
  try {
    const res = await fetchImpl(firestoreUserDocUrl(projectId, uid), {
      method: "GET",
      headers: { Authorization: `Bearer ${idToken}` },
      signal: ctrl.signal,
    });
    if (res.status === 404) return { ok: false, reason: "not_found" };
    if (res.status === 401 || res.status === 403) return { ok: false, reason: "denied" };
    if (!res.ok) return { ok: false, reason: "unavailable" };
    const body = await res.json();
    const fields = body && body.fields ? body.fields : {};
    if (boolField(fields, "approved") && boolField(fields, "active")) return { ok: true };
    return { ok: false, reason: "inactive" };
  } catch {
    return { ok: false, reason: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}

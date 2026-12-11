import { auth } from "../lib/firebase";
import type { MailSignature } from "../lib/salesScriptTemplates";

/**
 * メール署名の URL と連絡先は、この端末にだけ保存する（アカウントやチームには共有しない）。
 * 共有の端末でも人ごとに分かれるよう、ログイン中のユーザーごとに分けて覚える。
 */
const KEY_PREFIX = "gurupo_mail_signature_v1";
const CHANGE_EVENT = "gurupo-mail-signature-change";

function storageKey(): string {
  const uid = auth?.currentUser?.uid;
  return uid ? `${KEY_PREFIX}:${uid}` : KEY_PREFIX;
}

export function loadMailSignature(): MailSignature {
  try {
    const raw = localStorage.getItem(storageKey());
    const v = raw ? (JSON.parse(raw) as Partial<MailSignature>) : {};
    return {
      url: typeof v.url === "string" ? v.url : "",
      contact: typeof v.contact === "string" ? v.contact : "",
    };
  } catch {
    return { url: "", contact: "" };
  }
}

export function saveMailSignature(sig: MailSignature): void {
  const clean = { url: sig.url.trim(), contact: sig.contact.trim() };
  try {
    if (!clean.url && !clean.contact) localStorage.removeItem(storageKey());
    else localStorage.setItem(storageKey(), JSON.stringify(clean));
  } catch {
    // 保存できない端末（プライベートブラウズなど）では何もしない
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** 署名が変わったら呼ぶ（別の画面で開いている営業文にもすぐ反映するため） */
export function onMailSignatureChange(fn: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, fn);
  return () => window.removeEventListener(CHANGE_EVENT, fn);
}

// Meet のリンク形式（フロントの botMeet.ts と同じ。gurupo-transcriptfix2）
const MEET_LINK_RE = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}\/?$/;

export function normalizeMeetLink(raw) {
  return String(raw ?? "").trim().replace(/\/+$/, "");
}

export function isValidMeetLink(raw) {
  const link = String(raw ?? "").trim();
  return MEET_LINK_RE.test(link);
}

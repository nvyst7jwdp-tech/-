/**
 * 顧客タブの一覧カード：「次にやること」と「今どの段か」を、お店の記録から決める。
 * 画面に出すだけで、保存はしない。日付はどれも端末の日付（YYYY-MM-DD）で数える。
 */

export type NextStepTone = "main" | "appo" | "listing" | "contract" | "kick" | "error";

export interface CustomerNextStep {
  /** 輪の上の小さな文字（例：アポまで） */
  label: string;
  /** 輪の中の数字（日数）。分からないときは null */
  days: number | null;
  /** 輪の塗り（0〜1） */
  fill: number;
  tone: NextStepTone;
  /** 期限が近い・過ぎている */
  urgent: boolean;
}

export interface NextStepInput {
  status: string;
  appointmentDate?: string;
  contractDate?: string;
  lastInterviewDate?: string;
  createdAt?: string;
  memos?: { createdAt: string }[];
}

/** 道のりの段：0 キック・1 アポ・2 掲載・3 契約 */
export function stageOf(status: string): 0 | 1 | 2 | 3 {
  if (status === "契約済み") return 3;
  if (status === "掲載のみ") return 2;
  if (status === "アポ獲得") return 1;
  return 0;
}

/** 失注は道のりの外（見送り）。道のりの代わりに「失注（見送り）」と出す */
export function isLostStatus(status: string): boolean {
  return status === "失注";
}

const ymd = (s?: string): string => {
  const m = String(s ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : "";
};

/** b − a の日数（どちらかが空なら null） */
export function daysBetween(a: string, b: string): number | null {
  const x = ymd(a);
  const y = ymd(b);
  if (!x || !y) return null;
  const [y1, m1, d1] = x.split("-").map(Number);
  const [y2, m2, d2] = y.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** いちばん新しい動き（取材・メモ・登録）の日付 */
export function lastActivityDate(s: NextStepInput): string {
  const dates = [ymd(s.lastInterviewDate), ...(s.memos ?? []).map((m) => ymd(m.createdAt)), ymd(s.createdAt)].filter(Boolean);
  return dates.sort().at(-1) ?? "";
}

export function nextStepOf(s: NextStepInput, today: string): CustomerNextStep {
  if (s.status === "アポ獲得" && ymd(s.appointmentDate)) {
    const d = daysBetween(today, s.appointmentDate ?? "") ?? 0;
    if (d < 0) return { label: "アポから", days: -d, fill: 1, tone: "error", urgent: true };
    return { label: d === 0 ? "アポは今日" : "アポまで", days: d, fill: clamp(1 - d / 14), tone: d <= 3 ? "main" : "appo", urgent: d <= 3 };
  }
  if (s.status === "契約済み" && ymd(s.contractDate)) {
    const d = Math.max(0, daysBetween(s.contractDate ?? "", today) ?? 0);
    return { label: "契約から", days: d, fill: clamp(d / 90), tone: "contract", urgent: false };
  }
  const last = lastActivityDate(s);
  const d = last ? Math.max(0, daysBetween(last, today) ?? 0) : null;
  const tone: NextStepTone = s.status === "掲載のみ" ? "listing" : s.status === "契約済み" ? "contract" : "kick";
  return {
    label: "最後の動きから",
    days: d,
    fill: d === null ? 0 : clamp(d / 30),
    tone: d !== null && d >= 30 && s.status !== "契約済み" ? "main" : tone,
    urgent: d !== null && d >= 30 && s.status !== "契約済み",
  };
}

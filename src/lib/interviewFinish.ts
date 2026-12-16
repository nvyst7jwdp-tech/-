// 取材を保存してよいかの決まり（店を選んでいない・結果を選んでいないときは保存しない）。
// 取材結果の初期値「掲載のみ」はなくし、利用者が選んだときだけ保存する。

export interface FinishCheckLike {
  sessionStore: { id?: string } | null;
  outcome: string;
}

/** 保存できない理由。保存できるときは空 */
export function finishBlockReason(st: FinishCheckLike): string {
  if (!st.sessionStore?.id) return "取材した店舗を選んでください。店舗を選ばないと保存できません。";
  if (!st.outcome) return "取材の結果（掲載のみ・再対応・契約済み）を選んでください。";
  return "";
}

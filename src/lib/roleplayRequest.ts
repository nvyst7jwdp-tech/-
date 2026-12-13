/**
 * 研修カンペの「AIロープレ」から、ロープレタブをその商材で開く依頼。
 * カンペは店舗タブ・予定タブ・研修タブのあちこちから開くので、props で渡さずに
 * 画面全体へのお知らせ（イベント）で App に伝える。App はそれを trainingRequest と同じ形で受け取る。
 */
export const ROLEPLAY_REQUEST_EVENT = "gurupo:open-roleplay";

export function requestRoleplay(productId: string): void {
  if (typeof window === "undefined" || !productId) return;
  window.dispatchEvent(new CustomEvent<{ productId: string }>(ROLEPLAY_REQUEST_EVENT, { detail: { productId } }));
}

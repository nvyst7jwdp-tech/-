/** 研修カンペの「試算する」から、シミュレーションタブをその商材で開くためのお知らせ（App が受けてタブを切り替える） */
export const SIM_REQUEST_EVENT = "gurupo:open-sim";

export function requestSim(productId: string): void {
  if (typeof window === "undefined" || !productId) return;
  window.dispatchEvent(new CustomEvent(SIM_REQUEST_EVENT, { detail: { productId } }));
}

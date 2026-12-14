/** 研修カンペの「AIに聞く」から、AIタブをその商材で開くためのお知らせ（App が受けてタブを切り替える） */
export const ASK_REQUEST_EVENT = "gurupo:open-ask";

export function requestAsk(productId: string): void {
  if (typeof window === "undefined" || !productId) return;
  window.dispatchEvent(new CustomEvent(ASK_REQUEST_EVENT, { detail: { productId } }));
}

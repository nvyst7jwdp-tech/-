/**
 * 短い振動を1回だけ出す。
 * - navigator.vibrate がない端末（iPhone の Safari など）では何もしない（例外も出さない）。
 * - 「視差効果を減らす」でも止めない（振動は画面の動きではなく、完了を知らせる手がかりのため）。
 */
export function vibrateOnce(ms = 40): void {
  try {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;
    if (typeof navigator.vibrate !== "function") return;
    navigator.vibrate(ms);
  } catch {
    // 未対応・ブラウザに拒否された場合は何もしない
  }
}

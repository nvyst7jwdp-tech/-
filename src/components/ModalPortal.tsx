import { createPortal } from "react-dom";
import type { ReactNode } from "react";

/**
 * 確認モーダルなどを body 直下に出す。
 * 画面切替アニメーション（.gurupo-screen-enter）の中に置くと、
 * iOS Safari で下部ナビ（z-30）より前に出ないことがあるため。
 */
export function ModalPortal({ children }: { children: ReactNode }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

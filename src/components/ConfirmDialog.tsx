import type { ReactNode } from "react";
import { ModalPortal } from "./ModalPortal";

/**
 * 取り消せない操作（中断・破棄など）の前に出す確認。
 * 左が「やめる」（白地に細い線）、右が「する」（危ない操作は赤）。どちらも44px以上。
 */
export function ConfirmDialog({
  title,
  children,
  cancelLabel,
  confirmLabel,
  danger = false,
  onCancel,
  onConfirm,
}: {
  title: string;
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalPortal>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={onCancel}
      >
        <div
          className="gurupo-toast-pop w-full max-w-sm space-y-4 rounded-sheet bg-surface p-5 shadow-raised"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          <div className="space-y-2 text-xs font-medium leading-relaxed text-sub">{children}</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              autoFocus
              onClick={onCancel}
              className="min-h-[48px] rounded-control border border-line bg-surface text-sm font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`min-h-[48px] rounded-control text-sm font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] ${
                danger ? "bg-error" : "bg-main"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}

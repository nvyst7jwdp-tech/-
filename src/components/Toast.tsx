import { useCallback, useEffect, useRef, useState } from "react";
import { ModalPortal } from "./ModalPortal";

/**
 * 保存完了などの通知を出す共通の仕組み。
 * message が空でない間だけ表示し、duration ミリ秒後に自動で消す。
 * 連続で呼んだ時は、前のタイマーを止めて新しい文言で数え直す。
 */
export function useToast(duration = 2400): [string, (msg: string) => void] {
  const [message, setMessage] = useState("");
  const timerRef = useRef<number | null>(null);

  const notify = useCallback(
    (msg: string) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setMessage(msg);
      timerRef.current = window.setTimeout(() => {
        setMessage("");
        timerRef.current = null;
      }, duration);
    },
    [duration]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  return [message, notify];
}

/**
 * 画面上部に出る小さな通知（暗い茶のピル＋チェック）。
 * 出る時はフェードイン、消える時は opacity で消す。位置は inset-x-0 と flex の中央寄せで決め、transform は使わない。
 * 画面切替の動きの中に置かれても、ナビより前に出るよう body 直下に描く。
 * 読み上げ用の領域（role="status"）は常に置き、中身だけ出し入れする。
 */
export function Toast({
  message,
  action,
}: {
  message: string;
  /** 「元に戻す」など、お知らせの中に置くボタン（あるときは押せるようにし、明るい地で出す） */
  action?: { label: string; onClick: () => void } | null;
}) {
  // 消える動きの間も文言を残す
  const [shown, setShown] = useState(message);
  const visible = Boolean(message);

  useEffect(() => {
    if (message) {
      setShown(message);
      return;
    }
    const t = window.setTimeout(() => setShown(""), 180);
    return () => window.clearTimeout(t);
  }, [message]);

  return (
    <ModalPortal>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+1rem)] z-[60] flex justify-center px-4"
      >
        {shown && action && visible ? (
          // 「削除しました／元に戻す」：出るときだけ 180ms でふわっと（動きを減らす設定ではすぐ出る）。押せるようにする
          <div
            key={shown}
            className="gurupo-toast-pop pointer-events-auto flex max-w-sm items-center gap-2 rounded-control bg-surface py-1 pr-1 pl-3.5 text-[13px] font-semibold text-ink shadow-raised ring-1 ring-line"
          >
            <span className="min-w-0 flex-1">{shown}</span>
            <button
              type="button"
              onClick={action.onClick}
              className="min-h-11 shrink-0 rounded-control px-3 text-[13px] font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              {action.label}
            </button>
          </div>
        ) : shown && !action && (
          <div
            data-visible={visible}
            className="gurupo-toast flex max-w-sm items-center gap-2.5 rounded-control bg-ink px-3.5 py-2.5 text-xs font-semibold text-white shadow-raised"
          >
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success"
            >
              <svg
                key={shown}
                viewBox="0 0 24 24"
                className="gurupo-check h-3 w-3 fill-none stroke-white"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 12.5l4 4 8-9" />
              </svg>
            </span>
            <span>{shown}</span>
          </div>
        )}
      </div>
    </ModalPortal>
  );
}

/**
 * 削除の取り消し用のお知らせ。show(文, 元に戻す処理) で出し、duration ミリ秒（既定は削除を待つ6秒）で消える。
 * 「元に戻す」を押すと処理を呼んで、すぐ消す。
 */
export function useUndoToast(duration = 6000) {
  const [state, setState] = useState<{ message: string; onUndo: () => void } | null>(null);
  const timerRef = useRef<number | null>(null);
  const hide = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    setState(null);
  }, []);
  const show = useCallback(
    (message: string, onUndo: () => void) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setState({ message, onUndo });
      timerRef.current = window.setTimeout(() => {
        setState(null);
        timerRef.current = null;
      }, duration);
    },
    [duration]
  );
  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);
  const toast = (
    <Toast
      message={state?.message ?? ""}
      action={
        state
          ? {
              label: "元に戻す",
              onClick: () => {
                state.onUndo();
                hide();
              },
            }
          : null
      }
    />
  );
  return { toast, show, hide };
}

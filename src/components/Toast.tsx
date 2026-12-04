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
export function Toast({ message }: { message: string }) {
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
        {shown && (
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

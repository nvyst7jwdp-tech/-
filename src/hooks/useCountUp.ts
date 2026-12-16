import { useEffect, useRef, useState } from "react";

const reduceMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * 数字を 0 から目標まで数え上げる（既定 300ms・easeOutCubic）。
 * value か trigger（日付・期間など）が変わるたびに数え直す。動きを減らす設定では最初から目標の数字。
 * 中身は requestAnimationFrame で数字を書き換えるだけ（transform などは使わない）。
 */
export function useCountUp(value: number, trigger: unknown = null, durationMs = 300): number {
  const [shown, setShown] = useState(value);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (reduceMotion() || !Number.isFinite(value) || value === 0) {
      setShown(value);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    setShown(0);
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [value, trigger, durationMs]);

  return shown;
}

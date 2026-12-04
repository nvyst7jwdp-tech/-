import { useEffect, useState } from "react";

/**
 * 一定間隔で現在時刻（ms）を返し、再描画を促す。アンマウント時にタイマーを解除する。
 * 対応中バッジの30分自動解除を、画面を開いたままでも反映するために使う。
 */
export function useNowTick(intervalMs = 60000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

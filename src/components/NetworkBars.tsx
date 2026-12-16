import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { OFFLINE_EVENT, OFFLINE_MESSAGE, useOnline } from "../lib/network";
import { applyUpdate, hasUpdate, subscribeUpdate } from "../lib/swUpdate";

/**
 * 電波がない間だけ、上に細い帯を出す。電波が戻ったら何も言わずに消す。
 * 出るときは濃さだけ 150ms で変える（transform は使わない。動きを減らす設定ではすぐ出す）。
 */
export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className="flex h-9 shrink-0 items-center justify-center gap-1.5 bg-warning-soft px-3 text-[13px] text-warning-text motion-safe:animate-[gurupoFadeIn_150ms_ease-out]"
    >
      <WifiOff className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span className="truncate">電波がありません。カンペと試算は開けます</span>
    </div>
  );
}

/** 新しい版の用意ができたら、下に「新しい版があります。更新する」を出す。押したときだけ読み直す。 */
export function UpdateBar() {
  const ready = useSyncExternalStore(subscribeUpdate, hasUpdate, () => false);
  const [busy, setBusy] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  // 下のタブの上に浮かせている部品（研修の右下のボタン・店舗の下の画面）が、この知らせに重ならないよう高さを渡す
  useLayoutEffect(() => {
    const root = document.documentElement;
    const el = barRef.current;
    if (!ready || !el) return;
    const set = () => root.style.setProperty("--gurupo-update-h", `${el.offsetHeight}px`);
    set();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(set) : null;
    ro?.observe(el);
    return () => {
      ro?.disconnect();
      root.style.removeProperty("--gurupo-update-h");
    };
  }, [ready]);
  if (!ready) return null;
  return (
    <div ref={barRef} className="shrink-0 border-t border-line bg-surface px-3 py-1.5 motion-safe:animate-[gurupoFadeIn_150ms_ease-out]">
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-3 md:max-w-none 2xl:max-w-[1600px]">
        <p className="min-w-0 text-[13px] text-ink">新しい版があります。</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            applyUpdate();
          }}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-control border border-line bg-surface px-4 text-[13px] font-semibold text-main-text"
        >
          <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          更新する
        </button>
      </div>
    </div>
  );
}

/** 電波がなくて止めた操作の知らせを受けて、呼び出し側へ渡す */
export function useOfflineBlockedToast(notify: (msg: string) => void) {
  useEffect(() => {
    const onBlocked = () => notify(OFFLINE_MESSAGE);
    window.addEventListener(OFFLINE_EVENT, onBlocked);
    return () => window.removeEventListener(OFFLINE_EVENT, onBlocked);
  }, [notify]);
}

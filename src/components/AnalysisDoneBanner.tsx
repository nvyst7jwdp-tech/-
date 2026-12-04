import { useEffect, useState } from "react";
import { X } from "lucide-react";

/**
 * 取材の解析が終わった時に出す完了バナー。
 * - 最初は解析中と同じ黄色で出て、すぐ緑に変わる（背景色の transition）。チェックが描かれる。
 * - 「結果を見る」はバナーの中に出る。バナーは AppShell の、スクロールする領域の上に置く（絞り込みバーなどと重ならない）。紙吹雪・音はなし。
 */
export function AnalysisDoneBanner({
  title,
  onView,
  onClose,
}: {
  title: string;
  onView: () => void;
  onClose: () => void;
}) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    // 2フレーム待ってから緑に切り替える（黄→緑の色の変化を見せる）
    let id2 = 0;
    const id1 = window.requestAnimationFrame(() => {
      id2 = window.requestAnimationFrame(() => setDone(true));
    });
    return () => {
      window.cancelAnimationFrame(id1);
      window.cancelAnimationFrame(id2);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`gurupo-done-banner flex items-center gap-2.5 rounded-card border p-2.5 text-xs font-semibold ${
        done
          ? "border-success/40 bg-success-soft text-success-text"
          : "border-warning/40 bg-warning-soft text-warning-text"
      }`}
    >
      <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success">
        <svg
          viewBox="0 0 24 24"
          className="gurupo-check h-4 w-4 fill-none stroke-white"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 12.5l4 4 8-9" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">解析が終わりました</span>
        {title && <span className="block truncate font-medium">{title}</span>}
      </span>
      <button
        type="button"
        onClick={onView}
        className="gurupo-fade-in-late min-h-[44px] shrink-0 rounded-control bg-main px-4 text-xs font-semibold text-on-main"
      >
        結果を見る
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label="閉じる"
        className="flex h-10 w-8 shrink-0 items-center justify-center rounded-control text-sub"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

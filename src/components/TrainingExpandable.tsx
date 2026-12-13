import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/** 閉じる動きの長さ（index.css の .tr-expand-out と同じ） */
const CLOSE_MS = 180;

const reducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * true のあいだは「もっと見る」を使わず全部の行を出す（資料型の研修スライドでは、今までの中身を奥に隠さない決まり）。
 */
export const ShowAllContext = createContext(false);

/**
 * 最初の previewCount 件だけ見せ、「もっと見る（あとN件）」で残りを出すリスト。
 * - 開くと残りの行がふわっと出る（opacity と left だけ。.tr-expand-in）。
 *   閉じるときは残りの行を短く消してから hidden にする（.tr-expand-out）。動きを減らす設定では切替だけ。
 * - previewCount 件以下ならボタンを出さない。
 * - li には display の class を付けない（hidden を確実に効かせるため）。見た目は renderItem の中で付ける。
 */
export function ExpandableList<T>({
  items,
  previewCount = 3,
  renderItem,
  idPrefix,
  listClassName = "space-y-1.5",
}: {
  items: T[];
  previewCount?: number;
  renderItem: (item: T, index: number) => ReactNode;
  idPrefix: string;
  listClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);
  const autoId = useId();
  const listId = `${idPrefix}-${autoId.replace(/:/g, "")}`;
  const showAll = useContext(ShowAllContext);
  const limit = showAll ? items.length : Math.max(0, previewCount);
  const rest = items.length - limit;
  const canExpand = rest > 0;

  const toggle = () => {
    if (closing) return;
    if (!open) {
      setOpen(true);
      return;
    }
    if (reducedMotion()) {
      setOpen(false);
      return;
    }
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setClosing(false);
      setOpen(false);
    }, CLOSE_MS);
  };

  return (
    <div>
      <ul id={listId} className={listClassName}>
        {items.map((it, i) => {
          const extra = canExpand && i >= limit;
          const anim = extra && open ? (closing ? "tr-expand-out" : "tr-expand-in") : undefined;
          return (
            <li
              key={i}
              hidden={extra && !open}
              className={anim}
              style={anim === "tr-expand-in" ? { animationDelay: `${Math.min(i - limit, 5) * 30}ms` } : undefined}
            >
              {renderItem(it, i)}
            </li>
          );
        })}
      </ul>
      {canExpand && (
        <button
          type="button"
          aria-expanded={open && !closing}
          aria-controls={listId}
          onClick={toggle}
          className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control px-2 text-sm font-semibold text-main-text hover:bg-main-soft/60 active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {open && !closing ? (
            <>
              <ChevronUp className="h-5 w-5 shrink-0" aria-hidden="true" />
              閉じる
            </>
          ) : (
            <>
              <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />
              もっと見る（あと{rest}件）
            </>
          )}
        </button>
      )}
    </div>
  );
}

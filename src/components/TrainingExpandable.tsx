import { useId, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/**
 * 最初の previewCount 件だけ見せ、「もっと見る（あとN件）」で残りを出すリスト。
 * - 動きは付けない（残りの行は hidden 属性の切替だけ）。アイコンは差し替えで、回転しない。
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
  const autoId = useId();
  const listId = `${idPrefix}-${autoId.replace(/:/g, "")}`;
  const limit = Math.max(0, previewCount);
  const rest = items.length - limit;
  const canExpand = rest > 0;

  return (
    <div>
      <ul id={listId} className={listClassName}>
        {items.map((it, i) => (
          <li key={i} hidden={canExpand && !open && i >= limit}>
            {renderItem(it, i)}
          </li>
        ))}
      </ul>
      {canExpand && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((v) => !v)}
          className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control px-2 text-sm font-semibold text-main-text hover:bg-main-soft/60 active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {open ? (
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

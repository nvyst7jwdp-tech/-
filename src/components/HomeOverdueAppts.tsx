import { ChevronRight } from "lucide-react";
import { apptLabel, type OverdueAppt } from "../lib/overdueAppts";

/** 一度に並べる店の数（残りは「ほか◯件を見る」で開く） */
const ROWS = 5;

/**
 * ホームのタスクの「結果が入っていないアポ」の行を押したときに開く一覧。アポの日を過ぎてステータスがアポ獲得のままの店。
 * 店名・アポの日・担当を出し、押すと顧客タブでその店の結果（ステータス）を入れる画面を開く。
 */
export function OverdueApptRows({
  items,
  showAll,
  onToggleAll,
  onOpen,
}: {
  items: OverdueAppt[];
  showAll: boolean;
  onToggleAll: () => void;
  onOpen: (storeId: string) => void;
}) {
  if (items.length === 0) return null;
  const shown = showAll ? items : items.slice(0, ROWS);
  const rest = items.length - shown.length;
  return (
    <div>
      <ul className="divide-y divide-line">
        {shown.map((it) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => onOpen(it.id)}
              className="flex min-h-[48px] w-full items-center gap-2 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-hm-bg"
            >
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[13px] font-medium text-ink">{it.name || "店名なし"}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] font-medium text-sub">
                  <span className="tabular-nums">アポ {apptLabel(it.date, it.time)}</span>
                  <span className="text-error-text">{it.daysAgo}日前</span>
                  {it.staff && <span>担当 {it.staff}</span>}
                </span>
              </span>
              <span className="shrink-0 text-[12px] font-semibold text-main-text">結果を入れる</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
            </button>
          </li>
        ))}
        {(rest > 0 || (showAll && items.length > ROWS)) && (
          <li>
            <button
              type="button"
              onClick={onToggleAll}
              className="flex min-h-[44px] w-full items-center justify-center px-3 text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-hm-bg"
            >
              {rest > 0 ? `ほか${rest}件を見る` : "たたむ"}
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

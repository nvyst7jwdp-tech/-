// 金額の確認日が古い可能性があるときの小さな札（試算のカード・メニューの「金額の確認日」）。動きは付けない
import { Clock } from "lucide-react";
import { STALE_MESSAGE } from "../lib/priceStaleness";

export function StaleBadge({ short = false, className = "" }: { short?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex max-w-full items-start gap-1.5 rounded-badge bg-warning-soft px-2 py-1 text-left text-[13px] leading-snug text-warning-text ${
        short ? "shrink-0 whitespace-nowrap" : ""
      } ${className}`}
    >
      <Clock className="mt-[1px] h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{short ? "要確認" : STALE_MESSAGE}</span>
    </span>
  );
}

import { handlingBadgeLabel, type HandlingInfo } from "../lib/contactHandling";
import { getStatusToken } from "../lib/statusTokens";

/** 「○○さん対応中」バッジ。有効でなければ何も出さない。色は既存の「対応中」を使う。 */
export function HandlingBadge({ store, now }: { store: HandlingInfo; now: number }) {
  const label = handlingBadgeLabel(store, now);
  if (!label) return null;
  return (
    <span
      className={`inline-block max-w-full break-words rounded-badge px-1.5 py-0.5 text-[11px] font-semibold ${getStatusToken("対応中").badgeClass}`}
    >
      {getStatusToken("対応中").symbol} {label}
    </span>
  );
}

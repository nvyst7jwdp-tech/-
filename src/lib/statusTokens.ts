/**
 * 店舗ステータスの記号・色（B案）。状態は色だけで伝えず、必ず「記号＋ラベル」で表示する。
 * 色の意味: 契約＝緑 / アポ＝青 / 掲載＝紫 / キック＝灰 / 対応中＝青緑 / 再訪問＝からし（警告色） / 失注＝赤
 * クラス名は Tailwind が検出できるよう、完全な文字列で書く。
 */
export const STATUS_TOKENS = {
  キック: {
    symbol: "▶",
    pinColor: "#6E6259",
    badgeClass: "bg-kick-soft text-kick-text",
    outlineBadgeClass: "border-kick bg-kick-soft text-kick-text",
    dotClass: "bg-kick",
  },
  対応中: {
    symbol: "◐",
    pinColor: "#2F6E73",
    badgeClass: "bg-progress-soft text-progress-text",
    outlineBadgeClass: "border-progress bg-progress-soft text-progress-text",
    dotClass: "bg-progress",
  },
  アポ獲得: {
    symbol: "◆",
    pinColor: "#2D5A8C",
    badgeClass: "bg-appo-soft text-appo-text",
    outlineBadgeClass: "border-appo bg-appo-soft text-appo-text",
    dotClass: "bg-appo",
  },
  掲載のみ: {
    symbol: "■",
    pinColor: "#7A4A86",
    badgeClass: "bg-listing-soft text-listing-text",
    outlineBadgeClass: "border-listing bg-listing-soft text-listing-text",
    dotClass: "bg-listing",
  },
  再訪問: {
    symbol: "↻",
    pinColor: "#9A5B00",
    badgeClass: "bg-warning-soft text-warning-text",
    outlineBadgeClass: "border-warning bg-warning-soft text-warning-text",
    dotClass: "bg-warning",
  },
  失注: {
    symbol: "×",
    pinColor: "#93352E",
    badgeClass: "bg-error-soft text-error-text",
    outlineBadgeClass: "border-error bg-error-soft text-error-text",
    dotClass: "bg-error",
  },
  契約済み: {
    symbol: "✓",
    pinColor: "#3B7034",
    badgeClass: "bg-contract-soft text-contract-text",
    outlineBadgeClass: "border-contract bg-contract-soft text-contract-text",
    dotClass: "bg-contract",
  },
} as const;

export type StatusTokenKey = keyof typeof STATUS_TOKENS;

export function getStatusToken(status: string) {
  return STATUS_TOKENS[status as StatusTokenKey] ?? STATUS_TOKENS["キック"];
}

/** 「◆ アポ獲得」のように記号を前に付けたラベル */
export function statusWithSymbol(status: string): string {
  const t = STATUS_TOKENS[status as StatusTokenKey];
  return t ? `${t.symbol} ${status}` : status;
}

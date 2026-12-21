// 研修タブ（勉強・クイズ・ジャンルまとめ）と試算タブの分け方。
// 利用者の依頼で、勉強の商材も「その他サービス」と同じ8分野に分ける（USEN関連・その他は各分野に振り分けた）。
// 商材の id とお客さま側のジャンル（PRODUCT_MASTER の genre）は変えない＝保存した記録や顧客のデータに影響しない。
import type { ServiceCategory } from "./trainingServices.ts";

export const STUDY_FIELDS: ServiceCategory[] = [
  "回線・ネット",
  "電気・ガス",
  "お金・決済",
  "集客・予約",
  "デリバリー",
  "お店の設備",
  "電話・携帯",
  "人・運営",
];

const range = (g: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `prod-${g}-${from + i}`);

export const FIELD_PRODUCTS: Record<ServiceCategory, string[]> = {
  "回線・ネット": ["prod-3-2", "prod-3-3", ...range(4, 1, 19)],
  "電気・ガス": ["prod-3-1", ...range(7, 1, 6)],
  "お金・決済": ["prod-3-4", ...range(6, 1, 3), "prod-10-5"],
  "集客・予約": ["prod-2-1"],
  デリバリー: range(1, 1, 3),
  "お店の設備": ["prod-3-5", "prod-3-6", ...range(5, 1, 4), "prod-10-1", "prod-10-3"],
  "電話・携帯": ["prod-9-1"],
  "人・運営": [...range(8, 1, 5), "prod-10-2", "prod-10-4"],
};

/** 商材の id → 研修の分野 */
export const PRODUCT_FIELD: Record<string, ServiceCategory> = Object.fromEntries(
  (Object.entries(FIELD_PRODUCTS) as [ServiceCategory, string[]][]).flatMap(([f, ids]) => ids.map((id) => [id, f])),
);

export function studyFieldOf(productId: string): ServiceCategory | undefined {
  return PRODUCT_FIELD[productId];
}

// 商材ごとの構造化した料金データ（任意）。ここに入れた商材だけ、料金の章に3つの表が出る。
// 入れる金額は公式で確認した値だけ（status: "confirmed" と amountYen の数値）。確認できないものは入れない。
// 文章（pricingAndCampaigns など）から金額を読み取って入れないこと。
import type { LessonExtras } from "./trainingLessonTypes";

export const LESSON_EXTRAS: Record<string, LessonExtras> = {};

export function getLessonExtras(productId: string): LessonExtras | undefined {
  return LESSON_EXTRAS[productId];
}

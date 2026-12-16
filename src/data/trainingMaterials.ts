export * from "./trainingTypes";
import { TRAINING_GENRE_OVERVIEWS } from "./trainingGenreOverviews";
import { TRAINING_CATALOG_PART1 } from "./trainingCatalogPart1";
import { TRAINING_CATALOG_PART2 } from "./trainingCatalogPart2";
import type { ProductTrainingMaterial } from "./trainingTypes";
import { PRODUCT_FIELD } from "./studyFields";

export { TRAINING_GENRE_OVERVIEWS };

/**
 * 研修の資料。genre は研修の分野（その他サービスと同じ8分野。src/data/studyFields.ts）。
 * お客さま側のジャンル（PRODUCT_MASTER の genre）とは別。
 */
export const TRAINING_MATERIALS: ProductTrainingMaterial[] = [
  ...TRAINING_GENRE_OVERVIEWS,
  ...[...TRAINING_CATALOG_PART1, ...TRAINING_CATALOG_PART2].map((m) => ({ ...m, genre: PRODUCT_FIELD[m.productId] ?? m.genre })),
];

export const TRAINING_MATERIALS_BY_ID: Record<string, ProductTrainingMaterial> =
  Object.fromEntries(TRAINING_MATERIALS.map((m) => [m.productId, m]));

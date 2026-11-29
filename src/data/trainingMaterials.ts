export * from "./trainingTypes";
import { TRAINING_CATALOG_PART1 } from "./trainingCatalogPart1";
import { TRAINING_CATALOG_PART2 } from "./trainingCatalogPart2";
import type { ProductTrainingMaterial } from "./trainingTypes";

export const TRAINING_MATERIALS: ProductTrainingMaterial[] = [
  ...TRAINING_CATALOG_PART1,
  ...TRAINING_CATALOG_PART2,
];

export const TRAINING_MATERIALS_BY_ID: Record<string, ProductTrainingMaterial> =
  Object.fromEntries(TRAINING_MATERIALS.map((m) => [m.productId, m]));

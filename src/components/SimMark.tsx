import { Calculator, Zap } from "lucide-react";
import { PRODUCT_MASTER } from "../data/productMaster";
import { TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";
import { materialDomain } from "../data/brandIcons";
import { BrandIcon } from "./BrandIcon";
import { GENRE_ICON } from "./TrainingFun";

export function GenreBubble({ genre, size = 40 }: { genre?: string; size?: number }) {
  const Icon = (genre && GENRE_ICON[genre as keyof typeof GENRE_ICON]) || Calculator;
  return (
    <span className="flex shrink-0 items-center justify-center rounded-control bg-main/10 text-main" style={{ width: size, height: size }} aria-hidden="true">
      <Icon className="h-5 w-5" strokeWidth={1.9} />
    </span>
  );
}

/** 今の契約（大手電力など）の印 */
export function CurrentBubble({ size = 36 }: { size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-control bg-surface text-sub" style={{ width: size, height: size }} aria-hidden="true">
      <Zap className="h-5 w-5" strokeWidth={1.9} />
    </span>
  );
}

export function ProductMark({ id, size = 36 }: { id: string; size?: number }) {
  const m = TRAINING_MATERIALS_BY_ID[id];
  const genre = PRODUCT_MASTER.find((p) => p.id === id)?.genre;
  return <BrandIcon domain={m ? materialDomain(m) : undefined} size={size} fallback={<GenreBubble genre={genre} size={size} />} />;
}

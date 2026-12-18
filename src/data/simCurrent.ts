/** 試算タブの電気以外：「いまの契約」の会社とプランを、その種類を開いたときだけ読み込む */
import { useEffect, useState } from "react";
import type { SimCurrentCatalog } from "./simTypes";

const LOADERS = import.meta.glob<SimCurrentCatalog>("./simCurrent/*.ts", { import: "CATALOG" });
const BY_ID: Record<string, () => Promise<SimCurrentCatalog>> = Object.fromEntries(
  Object.entries(LOADERS).map(([p, l]) => [p.replace(/^.*\//, "").replace(/\.ts$/, ""), l]),
);
const cache = new Map<string, SimCurrentCatalog>();

/** 読み込み中は null、その種類に一覧がなければ undefined */
export function useSimCurrent(categoryId: string): SimCurrentCatalog | null | undefined {
  const has = categoryId in BY_ID;
  const [cat, setCat] = useState<SimCurrentCatalog | null | undefined>(() => (has ? (cache.get(categoryId) ?? null) : undefined));
  useEffect(() => {
    if (!(categoryId in BY_ID)) {
      setCat(undefined);
      return;
    }
    const hit = cache.get(categoryId);
    if (hit) {
      setCat(hit);
      return;
    }
    setCat(null);
    let active = true;
    BY_ID[categoryId]()
      .then((c) => {
        cache.set(categoryId, c);
        if (active) setCat(c);
      })
      .catch(() => {
        if (active) setCat(undefined);
      });
    return () => {
      active = false;
    };
  }, [categoryId]);
  return cat;
}

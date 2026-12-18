/** シミュレーションタブの料金データを、商材を開いたときだけ読み込む */
import { useEffect, useState } from "react";
import { withModelMore, type SimModelMore } from "./simModelMore";
import type { SimModel } from "./simTypes";

const LOADERS = import.meta.glob<SimModel>("./simModels/*.ts", { import: "MODEL" });
const BY_ID: Record<string, () => Promise<SimModel>> = Object.fromEntries(
  Object.entries(LOADERS).map(([p, l]) => [p.replace(/^.*\//, "").replace(/\.ts$/, ""), l]),
);
const MORE = import.meta.glob<SimModelMore>("./simModelsMore/*.ts", { import: "MORE" });
const MORE_BY_ID: Record<string, () => Promise<SimModelMore>> = Object.fromEntries(
  Object.entries(MORE).map(([p, l]) => [p.replace(/^.*\//, "").replace(/\.ts$/, ""), l]),
);
const cache = new Map<string, SimModel>();

/** 商材の料金データに、足すプラン（あれば）を合わせて読み込む */
function load(id: string): Promise<SimModel> {
  const more = MORE_BY_ID[id];
  return Promise.all([BY_ID[id](), more ? more() : Promise.resolve(undefined)]).then(([m, x]) => withModelMore(m, x));
}

/** 試算できる商材の id */
export const SIM_PRODUCT_IDS: string[] = Object.keys(BY_ID);

export function hasSim(id: string): boolean {
  return id in BY_ID;
}

/** 読み込み中は null、無ければ undefined */
export function useSimModel(id: string | null): SimModel | null | undefined {
  const [model, setModel] = useState<SimModel | null | undefined>(() => (id && hasSim(id) ? (cache.get(id) ?? null) : undefined));
  useEffect(() => {
    if (!id || !hasSim(id)) {
      setModel(undefined);
      return;
    }
    const hit = cache.get(id);
    if (hit) {
      setModel(hit);
      return;
    }
    setModel(null);
    let active = true;
    load(id)
      .then((m) => {
        cache.set(id, m);
        if (active) setModel(m);
      })
      .catch(() => {
        if (active) setModel(undefined);
      });
    return () => {
      active = false;
    };
  }, [id]);
  return model;
}

/** いくつかの商材の料金データをまとめて読み込む（読み込み中は null） */
export function useSimModels(ids: string[]): Record<string, SimModel> | null {
  const key = ids.join(",");
  const [models, setModels] = useState<Record<string, SimModel> | null>(() =>
    ids.every((id) => cache.has(id) || !hasSim(id)) ? Object.fromEntries(ids.filter((id) => cache.has(id)).map((id) => [id, cache.get(id)!])) : null,
  );
  useEffect(() => {
    let active = true;
    const list = key ? key.split(",").filter(hasSim) : [];
    Promise.all(
      list.map((id) =>
        cache.has(id)
          ? Promise.resolve([id, cache.get(id)!] as const)
          : load(id).then((m) => {
              cache.set(id, m);
              return [id, m] as const;
            }),
      ),
    )
      .then((pairs) => {
        if (active) setModels(Object.fromEntries(pairs));
      })
      .catch(() => {
        if (active) setModels({});
      });
    return () => {
      active = false;
    };
  }, [key]);
  return models;
}

/** 試算のある商材の料金データを全部読み込む（メニューの「金額の確認日」用。開いたときだけ） */
export async function loadAllSimModels(): Promise<SimModel[]> {
  return Promise.all(
    SIM_PRODUCT_IDS.map((id) => {
      const hit = cache.get(id);
      if (hit) return hit;
      return load(id).then((m) => {
        cache.set(id, m);
        return m;
      });
    }),
  );
}

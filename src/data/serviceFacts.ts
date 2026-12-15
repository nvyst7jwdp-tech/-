/** 「その他サービス」の「公式で確かめたこと」を、項目を開いたときだけ読み込む（研修の画面を重くしないため） */
import { useEffect, useState } from "react";
import type { ServiceFacts } from "./serviceFactsTypes";

const LOADERS = import.meta.glob<ServiceFacts>("./serviceFacts/*.ts", { import: "FACTS" });
const idOf = (path: string) => path.replace(/^.*\//, "").replace(/\.ts$/, "");
const BY_ID: Record<string, () => Promise<ServiceFacts>> = Object.fromEntries(Object.entries(LOADERS).map(([p, l]) => [idOf(p), l]));
const cache = new Map<string, ServiceFacts>();

export function hasServiceFacts(id: string): boolean {
  return id in BY_ID;
}

/** 読み込む（無ければ undefined） */
export async function loadServiceFacts(id: string): Promise<ServiceFacts | undefined> {
  if (!hasServiceFacts(id)) return undefined;
  const hit = cache.get(id);
  if (hit) return hit;
  const f = await BY_ID[id]();
  cache.set(id, f);
  return f;
}

/** 読み込み中は null、無ければ undefined */
export function useServiceFacts(id: string): ServiceFacts | null | undefined {
  const [facts, setFacts] = useState<ServiceFacts | null | undefined>(() => (hasServiceFacts(id) ? (cache.get(id) ?? null) : undefined));
  useEffect(() => {
    if (!hasServiceFacts(id)) {
      setFacts(undefined);
      return;
    }
    const hit = cache.get(id);
    if (hit) {
      setFacts(hit);
      return;
    }
    let active = true;
    setFacts(null);
    void BY_ID[id]().then((f) => {
      cache.set(id, f);
      if (active) setFacts(f);
    });
    return () => {
      active = false;
    };
  }, [id]);
  return facts;
}

/** 出典の確認日のうち新しいほう */
export function latestFactDate(f: ServiceFacts): string {
  return f.sources.reduce((max, s) => (s.checkedDate > max ? s.checkedDate : max), "");
}

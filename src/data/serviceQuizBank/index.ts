// 研修「その他サービス」の問題集（1項目90問。利用者の依頼で勉強の商材とそろえた）。
// 項目ごとの JSON を、その項目のクイズを開いたときだけ読み込む（一覧や他の画面を重くしない）。
// 問題の並び：10問ずつ9セット（どんなサービスか → 強み → … → 総まとめ）。ID は「svc-<項目ID>-q01」〜「-q90」。
// 確かめは scripts/serviceQuizBank.test.ts（90問・選択肢4つ・金額や率の数字なし など）。
import { useEffect, useState } from "react";
import type { TrainingQuizQuestion } from "../trainingTypes";

const LOADERS = import.meta.glob<TrainingQuizQuestion[]>("./svc-*.json", { import: "default" });

/** 1項目ぶんの問題数（作成時に検証済み） */
export const SERVICE_BANK_SIZE = 90;

const pathOf = (id: string) => `./svc-${id}.json`;

export const hasServiceBank = (id: string): boolean => pathOf(id) in LOADERS;

/** 読み込まずに使える問題 ID だけの一覧（一覧画面の進み具合の判定用） */
export function serviceBankIds(id: string): { id: string }[] {
  return Array.from({ length: SERVICE_BANK_SIZE }, (_, i) => ({ id: `svc-${id}-q${String(i + 1).padStart(2, "0")}` }));
}

const cache = new Map<string, TrainingQuizQuestion[]>();

export async function loadServiceBank(id: string): Promise<TrainingQuizQuestion[] | undefined> {
  const hit = cache.get(id);
  if (hit) return hit;
  const load = LOADERS[pathOf(id)];
  if (!load) return undefined;
  const list = await load();
  cache.set(id, list);
  return list;
}

/** クイズ画面用。問題集がある項目は読み込んで返す（読み込み中は null）。ない・失敗したときは undefined */
export function useServiceBank(id: string): TrainingQuizQuestion[] | null | undefined {
  const [state, setState] = useState<{ id: string; list: TrainingQuizQuestion[] | null | undefined }>(() => ({
    id,
    list: hasServiceBank(id) ? (cache.get(id) ?? null) : undefined,
  }));
  let current = state;
  if (state.id !== id) {
    current = { id, list: hasServiceBank(id) ? (cache.get(id) ?? null) : undefined };
    setState(current);
  }
  useEffect(() => {
    if (!hasServiceBank(id) || cache.has(id)) return;
    let alive = true;
    loadServiceBank(id)
      .then((list) => {
        if (alive) setState({ id, list });
      })
      .catch(() => {
        if (alive) setState({ id, list: undefined });
      });
    return () => {
      alive = false;
    };
  }, [id]);
  return current.list;
}

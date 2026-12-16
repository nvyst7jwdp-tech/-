// 研修クイズの問題集（商材ごとに90問）。商材ごとの JSON を、その商材の研修を開いたときだけ読み込む（一覧や他の画面を重くしない）。
// 問題の並び：章1の10問 → 問1〜10（セット1）、章2 → 問11〜20（セット2）… 。ID は「<商材ID>-q01」〜「-q90」。
import { useEffect, useState } from "react";
import type { TrainingQuizQuestion } from "../trainingTypes";

const LOADERS = import.meta.glob<TrainingQuizQuestion[]>("./prod-*.json", { import: "default" });

/** 問題集の1商材ぶんの問題数（作成時に検証済み） */
export const QUIZ_BANK_SIZE = 90;

const pathOf = (productId: string) => `./${productId}.json`;

export const hasQuizBank = (productId: string): boolean => pathOf(productId) in LOADERS;

/** 読み込まずに使える問題 ID だけの一覧（一覧画面の「済」の判定用） */
export function quizBankIds(productId: string): { id: string }[] {
  return Array.from({ length: QUIZ_BANK_SIZE }, (_, i) => ({ id: `${productId}-q${String(i + 1).padStart(2, "0")}` }));
}

const cache = new Map<string, TrainingQuizQuestion[]>();

export async function loadQuizBank(productId: string): Promise<TrainingQuizQuestion[] | undefined> {
  const hit = cache.get(productId);
  if (hit) return hit;
  const load = LOADERS[pathOf(productId)];
  if (!load) return undefined;
  const list = await load();
  cache.set(productId, list);
  return list;
}

/**
 * 研修画面用。問題集がある商材は読み込んで返す（読み込み中は null）。問題集がない商材は undefined。
 * 読み込みに失敗したときも undefined（今までの問題で続けられるように）。
 */
export function useQuizBank(productId: string): TrainingQuizQuestion[] | null | undefined {
  const [state, setState] = useState<{ id: string; list: TrainingQuizQuestion[] | null | undefined }>(() => ({
    id: productId,
    list: hasQuizBank(productId) ? (cache.get(productId) ?? null) : undefined,
  }));
  let current = state;
  if (state.id !== productId) {
    current = { id: productId, list: hasQuizBank(productId) ? (cache.get(productId) ?? null) : undefined };
    setState(current);
  }
  useEffect(() => {
    if (!hasQuizBank(productId) || cache.has(productId)) return;
    let alive = true;
    loadQuizBank(productId)
      .then((list) => {
        if (alive) setState({ id: productId, list });
      })
      .catch(() => {
        if (alive) setState({ id: productId, list: undefined });
      });
    return () => {
      alive = false;
    };
  }, [productId]);
  return current.list;
}

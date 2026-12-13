// 勉強の商材の「済」の記録（端末の localStorage にユーザーごと）。研修タブの勉強とクイズで同じものを使う
import type { ProductTrainingMaterial } from "../data/trainingMaterials";
import { quizzesFor } from "../data/trainingLessons";
import { hasQuizBank, quizBankIds } from "../data/quizBank";

// 旧版は端末に1つだけ保存していた（共用端末で他の人の記録が混ざる）。
// 今はユーザーごとのキーに保存し、旧記録は最初にログインした人に引き継ぐ。
const LEGACY_PASSED_STORAGE_KEY = "gurupo_training_passed_ids_v1";
const passedStorageKey = (uid: string) => `${LEGACY_PASSED_STORAGE_KEY}:${uid}`;

export function loadPassedIds(uid: string): string[] {
  try {
    const own = localStorage.getItem(passedStorageKey(uid));
    if (own) return JSON.parse(own) as string[];
    const legacy = localStorage.getItem(LEGACY_PASSED_STORAGE_KEY);
    if (legacy) {
      const ids = JSON.parse(legacy) as string[];
      localStorage.setItem(passedStorageKey(uid), JSON.stringify(ids));
      localStorage.removeItem(LEGACY_PASSED_STORAGE_KEY);
      return ids;
    }
  } catch {
    // ignore storage/parse errors
  }
  return [];
}

export function savePassedIds(uid: string, ids: string[]): void {
  try {
    localStorage.setItem(passedStorageKey(uid), JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

/** 「済」の判定に使う問題 ID。問題集（90問）がある商材は、読み込まずに ID だけで判定する */
export const quizIdsFor = (m: ProductTrainingMaterial): { id: string }[] =>
  hasQuizBank(m.productId) ? quizBankIds(m.productId) : quizzesFor(m);

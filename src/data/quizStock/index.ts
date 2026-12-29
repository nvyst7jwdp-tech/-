// クイズのレベルの「ストック」（利用者の依頼）。1回に出すのは10問のまま、レベルごとの手持ちの問題を増やして、
// その中から毎回ちがう10問を選ぶ。もとの90問（quizBank・serviceQuizBank）は変えず、足す問題だけをここに置く。
// ファイルは「<問題集の名前>.json」（商材は prod-4-1.json、その他サービスは svc-<id>.json）。
// どの問題にも quizLevel（1〜9）を付ける。ID は「<問題集の名前>-s001」〜。確かめは scripts/quizStock.test.ts。
// レベルのクイズを開いたときだけ読み込む。無い商材・読めなかったときは、もとの90問だけで今までどおり動く。
import { useEffect, useState } from "react";
import type { TrainingQuizQuestion } from "../trainingTypes";

const LOADERS = import.meta.glob<TrainingQuizQuestion[]>("./*.json", { import: "default" });

const cache = new Map<string, TrainingQuizQuestion[]>();

const EMPTY: TrainingQuizQuestion[] = [];

/** 足した問題（無ければ空）。key は問題集の名前（prod-4-1・svc-airpay など） */
export function useQuizStock(key: string): TrainingQuizQuestion[] {
  const [, bump] = useState(0);
  useEffect(() => {
    const load = LOADERS[`./${key}.json`];
    if (!load || cache.has(key)) return;
    let alive = true;
    load()
      .then((list) => {
        cache.set(key, list);
        if (alive) bump((n) => n + 1);
      })
      .catch(() => {
        // 読めなかったときは、もとの問題だけで続ける
      });
    return () => {
      alive = false;
    };
  }, [key]);
  return cache.get(key) ?? EMPTY;
}

/** もとの問題のあとに、足した問題をつなぐ（もとの並びは変えない＝レベル1〜9の10問ずつはそのまま） */
export function withStock(bank: TrainingQuizQuestion[] | null, stock: TrainingQuizQuestion[]): TrainingQuizQuestion[] | null {
  if (!bank || stock.length === 0) return bank;
  return [...bank, ...stock];
}

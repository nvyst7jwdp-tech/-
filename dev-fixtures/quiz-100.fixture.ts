import type { TrainingQuizQuestion } from "../src/data/trainingTypes";

/**
 * 画面確認用の仮データ：理解度クイズ 100 問（セット1〜10）。
 * 【本番に入らない】src の外にあり、アプリのどこからも import されない（ビルドにも型チェックの対象にも入らない）。
 *
 * 使い方（手元で画面を確認するとき）：
 *   一時的に、確認したい商材の quizzes にこの配列を差し込む。例えば TrainingScreen.tsx を触らず、
 *   開発用の入口（main.tsx の代わりのファイル）で
 *     import { TRAINING_MATERIALS_BY_ID } from "../src/data/trainingMaterials";
 *     TRAINING_MATERIALS_BY_ID["<productId>"].quizzes = makeQuiz100();
 *   としてから TrainingScreen を描く。確認が終わったら捨てる（コミットしない）。
 *
 * 並び：問 n の正解は (n - 1) % 4 番目の選択肢。10 の倍数ごとに章（plans）への導線つき、
 * 5 の倍数の問題文には ==語== の印、解説には金額・率・期間の自動印が出る文を入れてある。
 */
export function makeQuiz100(): TrainingQuizQuestion[] {
  return Array.from({ length: 100 }, (_, i) => {
    const n = i + 1;
    const no = String(n).padStart(3, "0");
    const answerIndex = (i % 4) as 0 | 1 | 2 | 3;
    const q: TrainingQuizQuestion = {
      id: `fx-q${no}`,
      aspect: n <= 50 ? "料金" : "提案",
      question: `【Q${no}】${n % 5 === 0 ? "月額==6,380円==の" : ""}仮問題です。正しい選択肢はどれですか？`,
      choices: [`Q${no} 選択肢1`, `Q${no} 選択肢2`, `Q${no} 選択肢3`, `Q${no} 選択肢4`],
      answerIndex,
      explanation: `Q${no} の解説です。正解は選択肢${answerIndex + 1}。月額6,380円・還元35%・13か月の例。`,
    };
    if (n % 10 === 0) q.chapterKind = "plans";
    return q;
  });
}

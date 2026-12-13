// 資料型の研修スライドの一覧。商材を足すときは、trainingDeck<名前>.ts を作ってここに1行足す。
import type { TrainingDeck } from "./trainingDeckTypes";
import { DEMAECAN_DECK } from "./trainingDeckDemaecan";

const DECKS: Record<string, TrainingDeck> = {
  [DEMAECAN_DECK.productId]: DEMAECAN_DECK,
};

export function getTrainingDeck(productId: string): TrainingDeck | undefined {
  return DECKS[productId];
}

export const TRAINING_DECKS: TrainingDeck[] = Object.values(DECKS);

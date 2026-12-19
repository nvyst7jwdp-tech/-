// 確かめ用：資料型の部品を、章を開いた資料（白いカード）の出し方で文字にする。scripts/trainingDoc.test.ts が束ねて読み込む。
import { renderToStaticMarkup } from "react-dom/server";
import { DeckBlockView, DeckDocContext } from "../../src/components/TrainingDeckBlocks";
import { buildDocCards } from "../../src/components/TrainingChapterDoc";
import type { DeckBlock, DeckSource } from "../../src/data/trainingDeckTypes";

export { buildDocCards };

export function renderDoc(block: DeckBlock, sources: DeckSource[]): string {
  return renderToStaticMarkup(
    <DeckDocContext.Provider value>
      <DeckBlockView block={block} sources={sources} />
    </DeckDocContext.Provider>,
  );
}

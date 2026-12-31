// メニューの「金額の確認日」：試算の料金と研修の資料の表を、確認日の古い順に並べる。
// 押すとその試算（または研修の章）を開く。金額・確認日・出典は変えない（読むだけ）。
import { useEffect, useState } from "react";
import { CalendarClock, ChevronRight, X } from "lucide-react";
import { ModalPortal } from "./ModalPortal";
import { StaleBadge } from "./StaleBadge";
import { PRODUCT_MASTER } from "../data/productMaster";
import { loadAllSimModels } from "../data/simModels";
import { TRAINING_DECK_IDS, loadTrainingDeck } from "../data/trainingDecks";
import {
  PRICE_STALE_DAYS,
  daysAgoText,
  deckTableRows,
  electricRows,
  isPriceStale,
  simModelRow,
  sortByOldest,
  type PriceDateRow,
} from "../lib/priceStaleness";

const nameOf = (id: string) => PRODUCT_MASTER.find((p) => p.id === id)?.name ?? id;
const dateJa = (d: string) => (d ? d.replace(/-/g, "/") : "—");

/** 試算の料金と研修の資料の表を、確認日の古い順に集める（読むだけ） */
export async function loadPriceDateRows(): Promise<PriceDateRow[]> {
  const [models, elec, decks] = await Promise.all([
    loadAllSimModels(),
    import("../data/simElectricTariffs").then((m) => m.ELEC_CONFIG),
    Promise.all(TRAINING_DECK_IDS.map((id) => loadTrainingDeck(id).catch(() => undefined))),
  ]);
  const rows: PriceDateRow[] = [
    ...models.map((m) => simModelRow(m, nameOf(m.productId))),
    ...electricRows(elec),
    ...decks.flatMap((d) => (d ? deckTableRows(d, nameOf(d.productId)) : [])),
  ];
  return sortByOldest(rows);
}

export function PriceDatesSheet({
  onClose,
  onOpen,
}: {
  onClose: () => void;
  /** 行を押したとき（試算または研修の章を開く） */
  onOpen: (row: PriceDateRow) => void;
}) {
  const [rows, setRows] = useState<PriceDateRow[] | null | undefined>(null);
  useEffect(() => {
    let active = true;
    loadPriceDateRows()
      .then((r) => active && setRows(r))
      .catch(() => active && setRows(undefined));
    return () => {
      active = false;
    };
  }, []);
  const today = new Date();
  const staleCount = rows ? rows.filter((r) => isPriceStale(r.date, today)).length : 0;

  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-label="金額の確認日"
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface pt-2 pb-[max(env(safe-area-inset-bottom),12px)] shadow-raised md:max-w-2xl"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line-strong/60" />
        <div className="flex items-center justify-between gap-2 px-4">
          <h3 className="flex min-w-0 items-center gap-1.5 text-base font-bold text-ink">
            <CalendarClock className="h-4.5 w-4.5 shrink-0 text-main-text" strokeWidth={2} />
            <span className="truncate">金額の確認日</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sub transition-none active:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="px-4 pb-2 text-[12px] leading-relaxed text-sub">
          試算の料金と研修の資料の表を、確認日の古い順に並べています。確認日から{PRICE_STALE_DAYS}日より前のものと確認日のないもの（いちばん上）に「要確認」を付けています
          {rows ? `（${staleCount}件）` : ""}。押すとその試算・資料を開きます。
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-line">
          {rows === null ? (
            <p role="status" className="px-4 py-8 text-center text-sm text-sub">
              読み込んでいます…
            </p>
          ) : rows === undefined ? (
            <p role="status" className="px-4 py-8 text-center text-sm text-sub">
              読み込めませんでした。電波のある所で開き直してください。
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {rows.map((r) => {
                const stale = isPriceStale(r.date, today);
                return (
                  <li key={r.key}>
                    <button
                      type="button"
                      onClick={() => onOpen(r)}
                      className="flex min-h-[56px] w-full items-center gap-3 px-4 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] leading-snug text-ink">{r.name}</span>
                        <span className="mt-0.5 block text-[12px] text-sub">
                          {r.kind === "sim" ? "試算" : "研修"}・{r.date ? `確認日 ${dateJa(r.date)}・${daysAgoText(r.date, today)}` : "確認日なし（公式で確かめてください）"}
                        </span>
                      </span>
                      {stale && <StaleBadge short />}
                      <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </ModalPortal>
  );
}

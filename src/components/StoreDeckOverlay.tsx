import { useMemo } from "react";
import { getSalesDeck } from "../data/salesDecks";
import { ModalPortal } from "./ModalPortal";
import { SalesDeckView } from "./SalesDeckView";

/** 店舗詳細から開く商談モード（body 直下に重ねる） */
export function StoreDeckOverlay({ productId, onClose }: { productId: string; onClose: () => void }) {
  const deck = useMemo(() => getSalesDeck(productId), [productId]);
  if (!deck) return null;
  return (
    <ModalPortal>
      <SalesDeckView deck={deck} onClose={onClose} />
    </ModalPortal>
  );
}

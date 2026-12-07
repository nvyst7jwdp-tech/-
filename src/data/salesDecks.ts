// 商談モード（お店に見せる営業資料）の一覧。資料の中身は salesDecks*.ts、型は salesDeckKit.ts。
import type { SalesDeck } from "./salesDeckKit";
import { AIRCON_DAIKIN_DECK, AIRCON_HITACHI_DECK, AIRCON_MITSUBISHI_DECK, AIRCON_TOSHIBA_DECK } from "./salesDecksAircon";
import { SAISON_COBALT_DECK, SAISON_PLATINUM_BUSINESS_DECK, SAISON_PLATINUM_DECK } from "./salesDecksCard";
import { DEMAE_CAN_DECK, GURUPO_DECK } from "./salesDecksDelivery";
import { ARCANA_DECK, DOCOMO_DENKI_DECK, ENEPAL_DECK } from "./salesDecksEnergy";
import {
  AU_HIKARI_DECK,
  BBIQ_DECK,
  COMMUFA_WIFI_DECK,
  DOCOMO_HIKARI_DECK,
  EO_HIKARI_DECK,
  FLETS_NEXT_DECK,
  SOFTBANK_AIR_DECK,
  SOFTBANK_HIKARI_DECK,
} from "./salesDecksFiber";
import { USEN_HIKARI_PLUS_DECK, USEN_MUSIC_DECK, USEN_PAY_DECK, U_POWER_DECK, U_SPOT_BIZ_DECK } from "./salesDecksUsen";

export type { SalesDeck, SalesSlide } from "./salesDeckKit";

const ALL_DECKS: SalesDeck[] = [
  DEMAE_CAN_DECK,
  GURUPO_DECK,
  U_POWER_DECK,
  USEN_HIKARI_PLUS_DECK,
  U_SPOT_BIZ_DECK,
  USEN_PAY_DECK,
  USEN_MUSIC_DECK,
  AU_HIKARI_DECK,
  BBIQ_DECK,
  DOCOMO_HIKARI_DECK,
  SOFTBANK_AIR_DECK,
  FLETS_NEXT_DECK,
  SOFTBANK_HIKARI_DECK,
  EO_HIKARI_DECK,
  COMMUFA_WIFI_DECK,
  AIRCON_HITACHI_DECK,
  AIRCON_MITSUBISHI_DECK,
  AIRCON_DAIKIN_DECK,
  AIRCON_TOSHIBA_DECK,
  SAISON_PLATINUM_DECK,
  SAISON_PLATINUM_BUSINESS_DECK,
  SAISON_COBALT_DECK,
  ENEPAL_DECK,
  DOCOMO_DENKI_DECK,
  ARCANA_DECK,
];

const BY_PRODUCT = new Map<string, SalesDeck>(ALL_DECKS.flatMap((d) => d.productIds.map((id) => [id, d] as const)));

export function getSalesDeck(productId: string): SalesDeck | undefined {
  return BY_PRODUCT.get(productId);
}

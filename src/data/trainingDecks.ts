// 資料型の研修スライドの一覧。商材を足すときは、trainingDeck<名前>.ts を作ってここに1行足す。
// 章がまだない（中身を書いていない）資料は使わず、今までの研修スライドを出す。
import type { TrainingDeck } from "./trainingDeckTypes";
import { DEMAECAN_DECK } from "./trainingDeckDemaecan.ts";
import { UBER_EATS_DECK } from "./trainingDeckUberEats.ts";
import { ROCKET_NOW_DECK } from "./trainingDeckRocketNow.ts";
import { GURUPO_DECK } from "./trainingDeckGurupo.ts";
import { UPOWER_DECK } from "./trainingDeckUPower.ts";
import { USEN_HIKARI_PLUS_DECK } from "./trainingDeckUsenHikariPlus.ts";
import { USPOT_BIZ_DECK } from "./trainingDeckUSpotBiz.ts";
import { USEN_PAY_DECK } from "./trainingDeckUsenPay.ts";
import { USEN_MUSIC_WIFI_DECK } from "./trainingDeckUsenMusicWifi.ts";
import { USEN_MUSIC_LTE_DECK } from "./trainingDeckUsenMusicLte.ts";
import { AIRCON_HITACHI_DECK } from "./trainingDeckAirconHitachi.ts";
import { AIRCON_MITSUBISHI_DECK } from "./trainingDeckAirconMitsubishi.ts";
import { AIRCON_DAIKIN_DECK } from "./trainingDeckAirconDaikin.ts";
import { AIRCON_TOSHIBA_DECK } from "./trainingDeckAirconToshiba.ts";
import { SAISON_PLATINUM_DECK } from "./trainingDeckSaisonPlatinum.ts";
import { SAISON_PLATINUM_BIZ_DECK } from "./trainingDeckSaisonPlatinumBiz.ts";
import { SAISON_COBALT_DECK } from "./trainingDeckSaisonCobalt.ts";
import { ENEPAL1500_DECK } from "./trainingDeckEnepal1500.ts";
import { ENEPAL1000_DECK } from "./trainingDeckEnepal1000.ts";
import { ENEPAL500_DECK } from "./trainingDeckEnepal500.ts";
import { ENEPAL_POWER_DECK } from "./trainingDeckEnepalPower.ts";
import { DOCOMO_DENKI_DECK } from "./trainingDeckDocomoDenki.ts";
import { ARCANA_DENKI_DECK } from "./trainingDeckArcanaDenki.ts";
import { HOKEN_MAMMOTH_DECK } from "./trainingDeckHokenMammoth.ts";
import { IEKATSU_LIFE_DECK } from "./trainingDeckIekatsuLife.ts";
import { RIBIN_MATCH_DECK } from "./trainingDeckRibinMatch.ts";
import { ZUBAT_FUDOSAN_DECK } from "./trainingDeckZubatFudosan.ts";
import { RE_GUIDE_DECK } from "./trainingDeckReGuide.ts";
import { SB_HOJIN_KEITAI_DECK } from "./trainingDeckSbHojinKeitai.ts";
import { LENOVO_PRO_DECK } from "./trainingDeckLenovoPro.ts";
import { SUMAMONI_DECK } from "./trainingDeckSumamoni.ts";
import { PREMIUM_WATER_DECK } from "./trainingDeckPremiumWater.ts";
import { POCKET_RESEARCH_DECK } from "./trainingDeckPocketResearch.ts";
import { DOCOMO_SMTB_BANK_DECK } from "./trainingDeckDocomoSmtbBank.ts";

const ALL: TrainingDeck[] = [
  DEMAECAN_DECK,
  UBER_EATS_DECK,
  ROCKET_NOW_DECK,
  GURUPO_DECK,
  UPOWER_DECK,
  USEN_HIKARI_PLUS_DECK,
  USPOT_BIZ_DECK,
  USEN_PAY_DECK,
  USEN_MUSIC_WIFI_DECK,
  USEN_MUSIC_LTE_DECK,
  AIRCON_HITACHI_DECK,
  AIRCON_MITSUBISHI_DECK,
  AIRCON_DAIKIN_DECK,
  AIRCON_TOSHIBA_DECK,
  SAISON_PLATINUM_DECK,
  SAISON_PLATINUM_BIZ_DECK,
  SAISON_COBALT_DECK,
  ENEPAL1500_DECK,
  ENEPAL1000_DECK,
  ENEPAL500_DECK,
  ENEPAL_POWER_DECK,
  DOCOMO_DENKI_DECK,
  ARCANA_DENKI_DECK,
  HOKEN_MAMMOTH_DECK,
  IEKATSU_LIFE_DECK,
  RIBIN_MATCH_DECK,
  ZUBAT_FUDOSAN_DECK,
  RE_GUIDE_DECK,
  SB_HOJIN_KEITAI_DECK,
  LENOVO_PRO_DECK,
  SUMAMONI_DECK,
  PREMIUM_WATER_DECK,
  POCKET_RESEARCH_DECK,
  DOCOMO_SMTB_BANK_DECK,
];

const DECKS: Record<string, TrainingDeck> = Object.fromEntries(
  ALL.filter((d) => d.chapters.length > 0).map((d) => [d.productId, d]),
);

export function getTrainingDeck(productId: string): TrainingDeck | undefined {
  return DECKS[productId];
}

export const TRAINING_DECKS: TrainingDeck[] = Object.values(DECKS);

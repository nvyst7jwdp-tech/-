// 資料型の研修スライドの一覧。商材を足すときは、trainingDeck<名前>.ts を作って、ここと trainingDeckList.ts に1行ずつ足す。
// 資料は商材ごとに分けて、その商材の研修を開いたときだけ読み込む（研修の画面を重くしないため）。
import { useEffect, useState } from "react";
import type { TrainingDeck } from "./trainingDeckTypes";

const LOADERS: Record<string, () => Promise<TrainingDeck>> = {
  "prod-1-1": () => import("./trainingDeckDemaecan.ts").then((m) => m.DEMAECAN_DECK),
  "prod-1-2": () => import("./trainingDeckUberEats.ts").then((m) => m.UBER_EATS_DECK),
  "prod-1-3": () => import("./trainingDeckRocketNow.ts").then((m) => m.ROCKET_NOW_DECK),
  "prod-2-1": () => import("./trainingDeckGurupo.ts").then((m) => m.GURUPO_DECK),
  "prod-3-1": () => import("./trainingDeckUPower.ts").then((m) => m.UPOWER_DECK),
  "prod-3-2": () => import("./trainingDeckUsenHikariPlus.ts").then((m) => m.USEN_HIKARI_PLUS_DECK),
  "prod-3-3": () => import("./trainingDeckUSpotBiz.ts").then((m) => m.USPOT_BIZ_DECK),
  "prod-3-4": () => import("./trainingDeckUsenPay.ts").then((m) => m.USEN_PAY_DECK),
  "prod-3-5": () => import("./trainingDeckUsenMusicWifi.ts").then((m) => m.USEN_MUSIC_WIFI_DECK),
  "prod-3-6": () => import("./trainingDeckUsenMusicLte.ts").then((m) => m.USEN_MUSIC_LTE_DECK),
  "prod-5-1": () => import("./trainingDeckAirconHitachi.ts").then((m) => m.AIRCON_HITACHI_DECK),
  "prod-5-2": () => import("./trainingDeckAirconMitsubishi.ts").then((m) => m.AIRCON_MITSUBISHI_DECK),
  "prod-5-3": () => import("./trainingDeckAirconDaikin.ts").then((m) => m.AIRCON_DAIKIN_DECK),
  "prod-5-4": () => import("./trainingDeckAirconToshiba.ts").then((m) => m.AIRCON_TOSHIBA_DECK),
  "prod-6-1": () => import("./trainingDeckSaisonPlatinum.ts").then((m) => m.SAISON_PLATINUM_DECK),
  "prod-6-2": () => import("./trainingDeckSaisonPlatinumBiz.ts").then((m) => m.SAISON_PLATINUM_BIZ_DECK),
  "prod-6-3": () => import("./trainingDeckSaisonCobalt.ts").then((m) => m.SAISON_COBALT_DECK),
  "prod-7-1": () => import("./trainingDeckEnepal1500.ts").then((m) => m.ENEPAL1500_DECK),
  "prod-7-2": () => import("./trainingDeckEnepal1000.ts").then((m) => m.ENEPAL1000_DECK),
  "prod-7-3": () => import("./trainingDeckEnepal500.ts").then((m) => m.ENEPAL500_DECK),
  "prod-7-4": () => import("./trainingDeckEnepalPower.ts").then((m) => m.ENEPAL_POWER_DECK),
  "prod-7-5": () => import("./trainingDeckDocomoDenki.ts").then((m) => m.DOCOMO_DENKI_DECK),
  "prod-7-6": () => import("./trainingDeckArcanaDenki.ts").then((m) => m.ARCANA_DENKI_DECK),
  "prod-8-1": () => import("./trainingDeckHokenMammoth.ts").then((m) => m.HOKEN_MAMMOTH_DECK),
  "prod-8-2": () => import("./trainingDeckIekatsuLife.ts").then((m) => m.IEKATSU_LIFE_DECK),
  "prod-8-3": () => import("./trainingDeckRibinMatch.ts").then((m) => m.RIBIN_MATCH_DECK),
  "prod-8-4": () => import("./trainingDeckZubatFudosan.ts").then((m) => m.ZUBAT_FUDOSAN_DECK),
  "prod-8-5": () => import("./trainingDeckReGuide.ts").then((m) => m.RE_GUIDE_DECK),
  "prod-9-1": () => import("./trainingDeckSbHojinKeitai.ts").then((m) => m.SB_HOJIN_KEITAI_DECK),
  "prod-10-1": () => import("./trainingDeckLenovoPro.ts").then((m) => m.LENOVO_PRO_DECK),
  "prod-10-2": () => import("./trainingDeckSumamoni.ts").then((m) => m.SUMAMONI_DECK),
  "prod-10-3": () => import("./trainingDeckPremiumWater.ts").then((m) => m.PREMIUM_WATER_DECK),
  "prod-10-4": () => import("./trainingDeckPocketResearch.ts").then((m) => m.POCKET_RESEARCH_DECK),
  "prod-10-5": () => import("./trainingDeckDocomoSmtbBank.ts").then((m) => m.DOCOMO_SMTB_BANK_DECK),
};

const cache = new Map<string, TrainingDeck | undefined>();

/** 章のある（中身を書いた）資料だけ使う。ないときは今までの研修スライドを出す */
const usable = (d: TrainingDeck | undefined) => (d && d.chapters.length > 0 ? d : undefined);

export const hasTrainingDeck = (productId: string): boolean => productId in LOADERS;

/** 資料型のある商材の id（メニューの「金額の確認日」で表の確認日を集めるときに使う） */
export const TRAINING_DECK_IDS: string[] = Object.keys(LOADERS);

/** 読み込み済みの資料（まだ読み込んでいない・ないときは undefined） */
export function getTrainingDeck(productId: string): TrainingDeck | undefined {
  return cache.get(productId);
}

export async function loadTrainingDeck(productId: string): Promise<TrainingDeck | undefined> {
  if (cache.has(productId)) return cache.get(productId);
  const load = LOADERS[productId];
  if (!load) return undefined;
  const deck = usable(await load());
  cache.set(productId, deck);
  return deck;
}

/**
 * 研修画面用。資料型がある商材は読み込んで返す（読み込み中は null）。ない商材は undefined。
 * 読み込みに失敗したときも undefined（今までの研修スライドで続けられるように）。
 */
export function useTrainingDeck(productId: string): TrainingDeck | null | undefined {
  const pending = (id: string) => (hasTrainingDeck(id) && !cache.has(id) ? null : cache.get(id));
  const [state, setState] = useState<{ id: string; deck: TrainingDeck | null | undefined }>(() => ({
    id: productId,
    deck: pending(productId),
  }));
  let current = state;
  if (state.id !== productId) {
    current = { id: productId, deck: pending(productId) };
    setState(current);
  }
  useEffect(() => {
    if (!hasTrainingDeck(productId) || cache.has(productId)) return;
    let alive = true;
    loadTrainingDeck(productId)
      .then((deck) => {
        if (alive) setState({ id: productId, deck });
      })
      .catch(() => {
        if (alive) setState({ id: productId, deck: undefined });
      });
    return () => {
      alive = false;
    };
  }, [productId]);
  return current.deck;
}

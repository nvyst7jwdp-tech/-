/**
 * 研修タブのタイルに出す、各サービスの公式アイコン（お店・会社の公式サイトのアイコン）。
 * 画像は持たず、Google のサイトアイコンの配信から公式サイトのアイコンを読みこむ。
 * 読みこめないとき・小さすぎるとき（見つからないときの既定のアイコン）は、文字のタイルに戻す。
 */
import type { ProductTrainingMaterial } from "./trainingTypes.ts";

/** その他サービスの id → 公式サイトのドメイン */
export const SERVICE_ITEM_DOMAINS: Record<string, string> = {
  "flets-hikari": "flets.com",
  "rakuten-hikari": "network.mobile.rakuten.co.jp",
  "biglobe-hikari": "biglobe.ne.jp",
  "sonet-hikari": "so-net.ne.jp",
  "nuro-hikari": "nuro.jp",
  "commufa-hikari": "commufa.jp",
  "pikara-hikari": "pikara.jp",
  "mega-egg": "megaegg.jp",
  "docomo-home5g": "docomo.ne.jp",
  "uq-wimax": "uqwimax.jp",
  "rakuten-turbo": "network.mobile.rakuten.co.jp",
  "au-denki": "au.com",
  "softbank-denki": "softbank.jp",
  "rakuten-denki": "energy.rakuten.co.jp",
  "eneos-denki": "eneos.co.jp",
  airpay: "airregi.jp",
  square: "squareup.com",
  "stores-kessai": "stores.jp",
  "rakuten-pay-store": "pay.rakuten.co.jp",
  "paypay-store": "paypay.ne.jp",
  "d-barai-store": "docomo.ne.jp",
  "aupay-store": "au.com",
  airregi: "airregi.jp",
  smaregi: "smaregi.jp",
  ubiregi: "ubiregi.jp",
  wolt: "wolt.com",
  "menu-delivery": "menu.inc",
  safie: "safie.jp",
  "hikari-denwa-ntt": "flets.com",
  "docomo-business-mobile": "docomo.ne.jp",
  "au-business-mobile": "au.com",
  "rakuten-business-mobile": "network.mobile.rakuten.co.jp",
  tabelog: "tabelog.com",
  "hotpepper-gourmet": "hotpepper.jp",
  gurunavi: "gnavi.co.jp",
  retty: "retty.me",
  "ikyu-restaurant": "restaurant.ikyu.com",
  "google-business-profile": "google.com",
  instagram: "instagram.com",
  tiktok: "tiktok.com",
  "line-official": "line.me",
  tablecheck: "tablecheck.com",
  toreta: "toreta.in",
  "restaurant-board": "restaurant-board.com",
  indeed: "indeed.com",
  townwork: "townwork.net",
  baitoru: "baitoru.com",
};

/** 勉強の商材：資料に載っている「公式サイト」の出典からドメインを拾う */
export function materialDomain(m: Pick<ProductTrainingMaterial, "references" | "isGenreOverview">): string | undefined {
  if (m.isGenreOverview) return undefined;
  const ref = m.references.find((r) => r.platform === "公式サイト");
  if (!ref) return undefined;
  try {
    return new URL(ref.url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

export function brandIconUrl(domain: string): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}

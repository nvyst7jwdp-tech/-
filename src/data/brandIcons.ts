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

/** ドメインから、アプリの中に持っている公式マークの名前を引く（なければ undefined） */
const MARK_BY_DOMAIN: [RegExp, string][] = [
  [/rakuten/, "rakuten"],
  [/(^|\.)line\.me$/, "line"],
  [/tabelog/, "tabelog"],
  [/(^|\.)google\.com$/, "google"],
  [/instagram/, "instagram"],
  [/tiktok/, "tiktok"],
  [/tablecheck/, "tablecheck"],
  [/indeed/, "indeed"],
  [/squareup/, "square"],
  [/ubereats/, "ubereats"],
  [/hitachi/, "hitachi"],
  [/mitsubishi/, "mitsubishi"],
  [/toshiba/, "toshiba"],
  [/lenovo/, "lenovo"],
];
export function markKeyFor(domain: string | undefined): string | undefined {
  if (!domain) return undefined;
  return MARK_BY_DOMAIN.find(([re]) => re.test(domain))?.[1];
}

/** サブドメインを外した元のドメイン（denki.docomo.ne.jp → docomo.ne.jp） */
export function rootDomain(domain: string): string {
  const parts = domain.split(".");
  const jp2 = /^(co|ne|or|ac|go|gr|ed)\.jp$/.test(parts.slice(-2).join("."));
  const keep = jp2 ? 3 : 2;
  return parts.length > keep ? parts.slice(-keep).join(".") : domain;
}

/**
 * アプリの中に持っている公式サイトのアイコン（public/brand/<元のドメイン>.png）。
 * 各社の公式サイトが出しているアイコン（apple-touch-icon・favicon）を写して 128px にそろえたもの。
 */
const LOCAL_ICONS: Record<string, "png" | "svg"> = Object.fromEntries([
  ...["arcana-energy.co.jp", "au.com", "bbiq.jp", "commufa.jp", "daikin.co.jp", "demae-can.co.jp", "docomo.ne.jp", "enepal.co.jp", "eonet.jp", "flets-w.com", "flets.com", "hoken-mammoth.com", "lvnmatch.jp", "mitsubishielectric.co.jp", "netbk.co.jp", "pocket-research.jp", "premium-water.net", "re-guide.jp", "saisoncard.co.jp", "sm-mn.jp", "softbank.jp", "sumikamatch.jp", "t-com.ne.jp", "toshiba-carrier.co.jp", "u-power.jp", "usen.com", "wifigo.jp"].map((d) => [d, "png" as const]),
  ["usen-networks.ne.jp", "png" as const],
  ["iekatu-life.com", "svg" as const],
  ["openguild.jp", "svg" as const],
]);

/**
 * 公式サイトのアイコンを探す順番。前のものが読めない・小さすぎる（見つからないときの既定の絵）なら次へ。
 * minWidth より小さい画像は「見つからなかった」とみなす。
 */
export function iconSources(domain: string): { url: string; minWidth: number }[] {
  const root = rootDomain(domain);
  const hosts = root === domain ? [domain] : [domain, root];
  const out: { url: string; minWidth: number }[] = [];
  const local = LOCAL_ICONS[root];
  if (local) out.push({ url: `/brand/${root}.${local}`, minWidth: 0 });
  for (const h of hosts) out.push({ url: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=128`, minWidth: 24 });
  for (const h of hosts) out.push({ url: `https://${h}/apple-touch-icon.png`, minWidth: 32 });
  for (const h of hosts) out.push({ url: `https://icons.duckduckgo.com/ip3/${encodeURIComponent(h)}.ico`, minWidth: 24 });
  return out;
}

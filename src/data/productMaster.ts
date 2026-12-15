export type ProductGenre =
  | "デリバリー"
  | "ぐるポ"
  | "USEN関連"
  | "光回線・インターネット"
  | "エアコン"
  | "クレジットカード"
  | "電気"
  | "不動産・売却関連"
  | "法人携帯"
  | "その他";

export const PRODUCT_GENRES: ProductGenre[] = [
  "デリバリー",
  "ぐるポ",
  "USEN関連",
  "光回線・インターネット",
  "エアコン",
  "クレジットカード",
  "電気",
  "不動産・売却関連",
  "法人携帯",
  "その他",
];

export interface ProductMasterItem {
  id: string;
  name: string;
  genre: ProductGenre;
  summary?: string;
  targetFit?: string;
  hearingPoints?: string[];
  talkPoints?: string[];
}

const RAW_PRODUCT_CATALOG: {
  genre: ProductGenre;
  items: {
    name: string;
    summary?: string;
    targetFit?: string;
    hearingPoints?: string[];
    talkPoints?: string[];
  }[];
}[] = [
  {
    genre: "デリバリー",
    items: [
      {
        name: "出前館",
        summary: "国内大手デリバリープラットフォーム。配達代行・自社配達の両方に対応。",
        hearingPoints: ["現在のデリバリー対応状況", "厨房キャパシティ"],
      },
      {
        name: "Uber Eats",
        summary: "都市部・駅近エリアの宅配＆テイクアウト需要を取り込むプラットフォーム。",
        hearingPoints: ["Uber Eats導入有無", "テイクアウト比率"],
      },
      {
        name: "Rocket Now（ロケットナウ）",
        summary: "出店審査・同価格要件を踏まえて新たな宅配チャネルを構築。",
        hearingPoints: ["他社デリバリー導入状況", "店内と同価格での提供可否"],
      },
    ],
  },
  {
    genre: "ぐるポ",
    items: [
      {
        name: "ぐるポ",
        summary: "来店確認つきグルメSNS「ぐるポ」への無料取材・記事作成・店舗掲載およびアカウント運用。",
        targetFit: "新規集客・ファンづくり・求人PRを強化したい飲食店全般。",
        hearingPoints: ["現在の集客媒体・SNS運用状況", "押し出したい看板メニュー"],
        talkPoints: ["星評価ではなく来店体験・こだわりでファンを増やす媒体として案内"],
      },
    ],
  },
  {
    genre: "USEN関連",
    items: [
      {
        name: "U-POWER",
        summary: "店舗向け新電力（株式会社U-POWER取次）。電気料金の見直しによる固定費削減を提案。",
        hearingPoints: ["現在の電力会社・契約プラン", "直近の電気利用明細"],
      },
      {
        name: "USEN光 plus",
        summary: "店舗・法人向け高品質光コラボレーション回線（最大概ね1Gbps）。",
        hearingPoints: ["現在利用中の光回線・プロバイダ", "月額料金"],
      },
      {
        name: "U-SPOT biz",
        summary: "店舗用ネット接続＋来店客向けFree Wi-Fiを分離提供する業務用Wi-Fi。",
        hearingPoints: ["店舗用Wi-Fiの有無", "利用中の回線名"],
      },
      {
        name: "USEN PAY",
        summary: "クレカ・電子マネー・QR主要約70種対応のマルチ決済端末（手数料2.99%〜）。",
        hearingPoints: ["決済端末設置状況", "Wi-Fi有無", "至近1ヶ月のクレカ売上明細"],
      },
      {
        name: "USEN MUSIC（Wi-Fiプラン）",
        summary: "店内Wi-Fi環境で使える1,000以上のCH店舗向けBGMサービス。",
        hearingPoints: ["店舗Wi-Fiの有無", "現在のBGM環境"],
      },
      {
        name: "USEN MUSIC（LTEプラン）",
        summary: "Wi-Fi工事不要でLTE通信で使える1,000以上のCH店舗向けBGMサービス。",
        hearingPoints: ["店内Wi-Fi有無", "タブレット設置スペース"],
      },
    ],
  },
  {
    genre: "光回線・インターネット",
    items: [
      { name: "au光" },
      { name: "TCOM光・TNC光 転用（1G）" },
      { name: "TCOM光・TNC光 新規（1G）" },
      { name: "BBIQ" },
      { name: "ドコモ光（T）新規・ペアなし（ISP：OCN）" },
      { name: "BBIQ（T）取次" },
      { name: "ドコモ光（T）新規・ペアあり（ISP：GMO）" },
      { name: "TCOM光・TNC光 事業者変更" },
      { name: "光ネクスト（マンション）" },
      { name: "ドコモ光（T）事業者変更（ISP：GMO）" },
      { name: "eo光（トスアップ）" },
      { name: "TCOM光・TNC光 新規（10G）" },
      { name: "ポケットWi-Fi（Go-Fi）" },
      { name: "ドコモ光（T）転用（ISP：GMO）" },
      { name: "SBair（ソフトバンク）" },
      { name: "光ネクスト（ファミリー）" },
      { name: "SB光（ソフトバンク）" },
      { name: "eo光" },
      { name: "コミファホームwifi" },
    ],
  },
  {
    genre: "エアコン",
    items: [
      { name: "エアコン（日立）" },
      { name: "エアコン（三菱）" },
      { name: "エアコン（ダイキン）" },
      { name: "エアコン（東芝）" },
    ],
  },
  {
    genre: "クレジットカード",
    items: [
      { name: "クレジットカード（セゾン／プラチナ）" },
      { name: "セゾンプラチナ・ビジネスカード（T）" },
      { name: "クレジットカード（セゾン／コバルト）" },
    ],
  },
  {
    genre: "電気",
    items: [
      { name: "エネパル／従量電灯：〜1500KWH以上" },
      { name: "エネパル／従量電灯：〜1000KWH以上" },
      { name: "エネパル／従量電灯：〜500KWH以上" },
      { name: "エネパル／動力：一律" },
      { name: "ドコモ電気" },
      { name: "アルカナエナジーおうち電気（スイッチング）" },
    ],
  },
  {
    genre: "不動産・売却関連",
    items: [
      { name: "保険マンモス" },
      { name: "いえかつLIFE" },
      { name: "リビンマッチ" },
      { name: "ズバット不動産売却" },
      { name: "Re-Guide（リガイド）" },
    ],
  },
  {
    genre: "法人携帯",
    items: [{ name: "Sb法人携帯" }],
  },
  {
    genre: "その他",
    items: [
      { name: "Lenovo Pro 法人会員登録" },
      { name: "スマモニ" },
      { name: "プレミアムウォーター" },
      { name: "ポケットリサーチ" },
      {
        name: "ドコモSMTBネット銀行",
        summary: "旧住信SBIネット銀行（2026年8月社名変更）。個人「ドコモの銀行」dポイント連携＆最短翌日開設・運転免許証のみの法人口座。",
      },
    ],
  },
];

export const PRODUCT_MASTER: ProductMasterItem[] = RAW_PRODUCT_CATALOG.flatMap(
  (group, gIdx) =>
    group.items.map((item, iIdx) => ({
      id: `prod-${gIdx + 1}-${iIdx + 1}`,
      name: item.name,
      genre: group.genre,
      summary: item.summary,
      targetFit: item.targetFit,
      hearingPoints: item.hearingPoints,
      talkPoints: item.talkPoints,
    }))
);

export function getProductById(id: string): ProductMasterItem | undefined {
  return PRODUCT_MASTER.find((p) => p.id === id);
}

/**
 * 商材名の表記変更（旧名 → 新名）。Firestore に保存済みの旧表記を画面上で新表記にそろえるために使う。
 * データの一括書き換えはしない（ユーザーが編集・保存したときだけ新表記で保存される）。
 */
export const LEGACY_PRODUCT_NAME_ALIASES: Record<string, string> = {
  USENでんき: "U-POWER",
};

export function normalizeProductName(name: string): string {
  return LEGACY_PRODUCT_NAME_ALIASES[name] ?? name;
}

export function normalizeProductNameList(names: string[]): string[] {
  return Array.from(new Set(names.map(normalizeProductName)));
}

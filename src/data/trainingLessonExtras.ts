// 商材ごとの構造化した料金データ（任意）。ここに入れた商材だけ、料金の章に3つの表が出る。
// 入れる金額は公式で確認した値だけ（status: "confirmed" と amountYen の数値）。確認できないものは入れない。
// 文章（pricingAndCampaigns など）から金額を読み取って入れないこと。
import type { LessonExtras, Money } from "./trainingLessonTypes";

/** 公式で確認した金額（確認日・出典つき） */
function confirmed(
  amountYen: number,
  tax: Money["tax"],
  unit: Money["unit"],
  sourceIds: string[],
  checkedDate: string,
  note?: string,
): Money {
  return { amountYen, tax, unit, status: "confirmed", sourceIds, checkedDate, ...(note ? { note } : {}) };
}

// ---- USEN光 plus（prod-3-2）----
// 出典：サービスの公式ページ（料金プラン・初期費用）と、にねん割の公式ページ（期間・解約事務手数料）。
// 注意：同じサイトの特典ページ（hikaritokuten2）の料金表は初期費用が別の金額（事務手数料3,300円・工事費19,800円など）。
// サービスの公式ページの金額を採用している。WEB限定のキャッシュバック特典は、そのサイト経由の申込だけなので入れていない。
const USEN_HIKARI_CHECKED = "2026-12-07";
const usenHikari = (n: number, unit: Money["unit"], src: string[], note?: string) =>
  confirmed(n, "税込", unit, src, USEN_HIKARI_CHECKED, note);
const USEN_PRICE = ["usen-hikari-plus"];
const USEN_NINEN = ["usen-hikari-plus-ninenwari"];

const USEN_HIKARI_PLUS: LessonExtras = {
  plans: [
    {
      name: "ファミリー（新規）",
      monthly: usenHikari(4730, "月", USEN_PRICE, "にねん割適用時"),
      initial: usenHikari(4950, "一括", USEN_PRICE, "事務手数料"),
      construction: usenHikari(22000, "一括", USEN_PRICE, "新規開通工事費用"),
      perk: "月額はにねん割（通常 5,478円）",
    },
    {
      name: "マンション（新規）",
      monthly: usenHikari(3630, "月", USEN_PRICE, "にねん割適用時"),
      initial: usenHikari(4950, "一括", USEN_PRICE, "事務手数料"),
      construction: usenHikari(22000, "一括", USEN_PRICE, "新規開通工事費用"),
      perk: "月額はにねん割（通常 3,828円）",
    },
    {
      name: "ファミリー（転用・事業者変更）",
      monthly: usenHikari(4730, "月", USEN_PRICE, "にねん割適用時"),
      initial: usenHikari(3850, "一括", USEN_PRICE, "事務手数料"),
      construction: usenHikari(0, "一括", USEN_PRICE, "工事不要（フレッツ光・コラボ光からの乗り換えに限る）"),
      perk: "フレッツ光・コラボ光からなら工事不要",
    },
    {
      name: "マンション（転用・事業者変更）",
      monthly: usenHikari(3630, "月", USEN_PRICE, "にねん割適用時"),
      initial: usenHikari(3850, "一括", USEN_PRICE, "事務手数料"),
      construction: usenHikari(0, "一括", USEN_PRICE, "工事不要（フレッツ光・コラボ光からの乗り換えに限る）"),
      perk: "フレッツ光・コラボ光からなら工事不要",
    },
    {
      name: "グリーンプラン ファミリー",
      monthly: usenHikari(4180, "月", USEN_PRICE, "にねん割適用時"),
      perk: "U-POWER（電気）契約者専用（通常 5,478円）",
    },
    {
      name: "グリーンプラン マンション",
      monthly: usenHikari(3080, "月", USEN_PRICE, "にねん割適用時"),
      perk: "U-POWER（電気）契約者専用（通常 3,828円）",
    },
  ],
  costCompare: [
    {
      item: "ファミリーの月額",
      normal: usenHikari(5478, "月", USEN_PRICE, "通常"),
      afterCampaign: usenHikari(4730, "月", [...USEN_PRICE, ...USEN_NINEN], "にねん割適用時"),
      campaign: {
        name: "にねん割",
        kind: "monthly_discount",
        period: "24ヵ月（自動更新）",
        conditions: ["24ヵ月単位の継続利用（申し込みが必要・無料）", "更新月以外の解約は解約事務手数料10,000円（非課税）"],
      },
    },
    {
      item: "マンションの月額",
      normal: usenHikari(3828, "月", USEN_PRICE, "通常"),
      afterCampaign: usenHikari(3630, "月", [...USEN_PRICE, ...USEN_NINEN], "にねん割適用時"),
      campaign: {
        name: "にねん割",
        kind: "monthly_discount",
        period: "24ヵ月（自動更新）",
        conditions: ["24ヵ月単位の継続利用（申し込みが必要・無料）", "更新月以外の解約は解約事務手数料10,000円（非課税）"],
      },
    },
  ],
  sources: [
    {
      id: "usen-hikari-plus",
      label: "USEN光 plus 公式（料金プラン・初期費用）",
      url: "https://usen-networks.ne.jp/hikariplus/",
      checkedDate: USEN_HIKARI_CHECKED,
    },
    {
      id: "usen-hikari-plus-ninenwari",
      label: "USEN光 plus にねん割（公式）",
      url: "https://usen-networks.ne.jp/hikariplus/ninenwari/",
      checkedDate: USEN_HIKARI_CHECKED,
    },
  ],
};

const CHECKED_20261207 = "2026-12-07";
/** 2026-12-07 に公式で確認した金額。minimum を付けると「〜」（最低の金額）になる */
const m1207 = (
  amountYen: number,
  tax: Money["tax"],
  unit: Money["unit"],
  sourceIds: string[],
  opts: { note?: string; minimum?: boolean } = {},
): Money => ({
  ...confirmed(amountYen, tax, unit, sourceIds, CHECKED_20261207, opts.note),
  ...(opts.minimum ? { minimum: true } : {}),
});

// ---- 出前館（prod-1-1）----
// 出典：出店のご案内（公式）。初期費用・月額固定費0円、LTEタブレットのレンタルは月額2,000円（税抜）、
// 契約は1年の自動更新で違約金なし（よくある質問）。サービス手数料は率（%）なので表には入れていない。
const DEMAE = ["demae-restaurant"];
const DEMAE_CAN: LessonExtras = {
  labels: { monthly: "月額固定費", perk: "補足" },
  estimate: false,
  plans: [
    {
      name: "出店（基本）",
      monthly: m1207(0, "不明", "月", DEMAE),
      initial: m1207(0, "不明", "一括", DEMAE),
      perk: "契約は1年の自動更新・違約金なし",
    },
    {
      name: "LTEタブレットのレンタル",
      monthly: m1207(2000, "税抜", "月", DEMAE),
      perk: "タブレットが手元にない場合（スマホは使えない）",
    },
  ],
  sources: [
    {
      id: "demae-restaurant",
      label: "出前館 出店のご案内（公式）",
      url: "https://service.demae-can.co.jp/restaurant/",
      checkedDate: CHECKED_20261207,
    },
  ],
};

// ---- セゾンカード（prod-6-1 / 6-2 / 6-3）----
// 出典：各カードの公式ページの「カード基本情報」。年会費なので「導入後の概算」は出さない。
// プラチナ・ビジネスの「初年度年会費無料」は、2026年12月7日で申込受付を終了と公式に記載。
const SAISON_PLAT = ["saison-platinum"];
const SAISON_PB = ["saison-platinum-business"];
const SAISON_COBALT = ["saison-cobalt"];
const SAISON_LABELS: LessonExtras["labels"] = { monthly: "年会費", perk: "補足" };

const SAISON_PLATINUM: LessonExtras = {
  labels: SAISON_LABELS,
  estimate: false,
  plans: [
    {
      name: "本会員",
      monthly: m1207(33000, "税込", "年", SAISON_PLAT),
      perk: "SAISON MILE CLUB は別途サービス年会費5,500円（税込）",
    },
    {
      name: "家族カード",
      monthly: m1207(3300, "税込", "年", SAISON_PLAT),
      perk: "最大4枚まで",
    },
  ],
  sources: [
    {
      id: "saison-platinum",
      label: "セゾンプラチナ・アメックス（公式）",
      url: "https://www.saisoncard.co.jp/amex/platinum/",
      checkedDate: CHECKED_20261207,
    },
  ],
};

const SAISON_PLATINUM_BUSINESS: LessonExtras = {
  labels: SAISON_LABELS,
  estimate: false,
  plans: [
    {
      name: "本会員（次年度以降）",
      monthly: m1207(33000, "税込", "年", SAISON_PB),
      perk: "初年度無料の申込受付は2026年12月7日で終了（公式）",
    },
    {
      name: "追加カード",
      monthly: m1207(3300, "税込", "年", SAISON_PB),
      perk: "最大9枚まで",
    },
  ],
  sources: [
    {
      id: "saison-platinum-business",
      label: "セゾンプラチナ・ビジネス・アメックス（公式）",
      url: "https://www.saisoncard.co.jp/amex/platinumbusiness/",
      checkedDate: CHECKED_20261207,
    },
  ],
};

const SAISON_COBALT_BUSINESS: LessonExtras = {
  labels: SAISON_LABELS,
  estimate: false,
  plans: [
    { name: "本会員", monthly: m1207(0, "不明", "年", SAISON_COBALT), perk: "年会費無料" },
    { name: "追加カード", monthly: m1207(0, "不明", "年", SAISON_COBALT), perk: "無料・最大9枚まで" },
  ],
  sources: [
    {
      id: "saison-cobalt",
      label: "セゾンコバルト・ビジネス・アメックス（公式）",
      url: "https://www.saisoncard.co.jp/amex/cobalt/",
      checkedDate: CHECKED_20261207,
    },
  ],
};

// ---- ソフトバンク 法人携帯（prod-9-1）----
// 出典：各プランの公式ページの「料金例（税抜）」。ミニフィット2は使ったデータ量で上がるので最低の金額（〜）。
// 事務手数料・端末代は公式ページで確認できていないので入れていない。
const SB_TEIGAKU = ["sb-teigaku-unlimited"];
const SB_MINIFIT = ["sb-minifit-plan2"];
const SOFTBANK_BIZ_MOBILE: LessonExtras = {
  labels: { perk: "内容" },
  estimate: false,
  plans: [
    {
      name: "テイガク無制限",
      monthly: m1207(7280, "税抜", "月", SB_TEIGAKU),
      perk: "データ無制限・通話20円/30秒（基本プラン980円＋データ6,300円）",
    },
    {
      name: "ミニフィット2",
      monthly: m1207(4780, "税抜", "月", SB_MINIFIT, { minimum: true }),
      perk: "データ2〜5GB・使った分だけ・通話20円/30秒",
    },
  ],
  sources: [
    {
      id: "sb-teigaku-unlimited",
      label: "テイガク無制限（ソフトバンク法人 公式）",
      url: "https://www.softbank.jp/business/service/mobile/price-plan/teigaku-unlimited",
      checkedDate: CHECKED_20261207,
    },
    {
      id: "sb-minifit-plan2",
      label: "ミニフィット2（ソフトバンク法人 公式）",
      url: "https://www.softbank.jp/business/service/mobile/price-plan/minifit-plan2",
      checkedDate: CHECKED_20261207,
    },
  ],
};

// ---- プレミアムウォーター 法人プラン（prod-10-3）----
// 出典：法人プランの公式ページ。月額基本料金にお水2セット（12.5L×4本）とサーバー1台のレンタル料を含む。
// 初回登録事務手数料3,300円（税込）、有料設置サービスは法人プランなら無料、最低利用期間2年。解約金は確認できていない。
const PW = ["pw-corporate"];
const PW_PERK = "お水2セット（12.5L×4本）・サーバー1台のレンタル込み／最低利用期間2年";
const pwPlan = (name: string, monthly: number) => ({
  name,
  monthly: m1207(monthly, "税込", "月", PW),
  initial: m1207(3300, "税込", "一括", PW, { note: "初回登録事務手数料" }),
  construction: m1207(0, "税込", "一括", PW, { note: "有料設置サービス（法人プランは無料）" }),
  perk: PW_PERK,
});
const PREMIUM_WATER_CORPORATE: LessonExtras = {
  labels: { initial: "事務手数料", construction: "設置サービス", perk: "内容" },
  plans: [
    pwPlan("amadana スタンダードサーバー", 5280),
    pwPlan("スリムサーバー4（ロング／ショート）", 5720),
    pwPlan("AURA／famfit2／amadana グランデ", 6160),
  ],
  sources: [
    {
      id: "pw-corporate",
      label: "プレミアムウォーター 法人プラン（公式）",
      url: "https://premium-water.net/price/corporate-plan/",
      checkedDate: CHECKED_20261207,
    },
  ],
};

export const LESSON_EXTRAS: Record<string, LessonExtras> = {
  "prod-1-1": DEMAE_CAN,
  "prod-3-2": USEN_HIKARI_PLUS,
  "prod-6-1": SAISON_PLATINUM,
  "prod-6-2": SAISON_PLATINUM_BUSINESS,
  "prod-6-3": SAISON_COBALT_BUSINESS,
  "prod-9-1": SOFTBANK_BIZ_MOBILE,
  "prod-10-3": PREMIUM_WATER_CORPORATE,
};

export function getLessonExtras(productId: string): LessonExtras | undefined {
  return LESSON_EXTRAS[productId];
}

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

export const LESSON_EXTRAS: Record<string, LessonExtras> = {
  "prod-3-2": USEN_HIKARI_PLUS,
};

export function getLessonExtras(productId: string): LessonExtras | undefined {
  return LESSON_EXTRAS[productId];
}

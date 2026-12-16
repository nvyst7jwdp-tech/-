import type { SimLine, SimModel } from "../simTypes";

// USEN光 plus。金額は USEN NETWORKS の公式ページ（USEN光 plus・USEN NET・にねん割）で 2026-12-15 に確かめたもの。
const D = "2026-12-15";

const PROVIDER: SimLine = { kind: "fixed", label: "プロバイダ USEN NET v6", yen: 1870, sourceIds: ["net"] };
const GREEN: SimLine = {
  kind: "discount",
  label: "グリーンプラン（U-POWER の契約者）",
  yen: 550,
  optional: true,
  condition: "U-POWER の電気を契約しているお店。にねん割の回線の月額がファミリー4,180円・マンション3,080円になる（にねん割の額との差）",
  sourceIds: ["plus"],
};

export const MODEL: SimModel = {
  productId: "prod-3-2",
  currentLabel: "今の月のネット代（回線＋プロバイダ）",
  currentDefault: 6500,
  currentHelp: "今の請求書の、回線とプロバイダの月の合計（税込）。電話・テレビ・オプション・機器のレンタル・携帯の割引は入れない",
  planLabel: "建物の形と申し込み方",
  plans: [
    {
      id: "family-new",
      name: "ファミリー（戸建て）・新規",
      note: "にねん割（24か月ごとの自動更新）",
      lines: [{ kind: "fixed", label: "回線の月額（にねん割）", yen: 4730, sourceIds: ["plus"] }, PROVIDER, GREEN],
      initial: [
        { label: "新規開通工事費", yen: 22000, sourceIds: ["plus"] },
        { label: "事務手数料（USEN光 plus・新規）", yen: 4950, sourceIds: ["plus"] },
        { label: "事務手数料（USEN NET）", yen: 3300, sourceIds: ["net"] },
      ],
    },
    {
      id: "family-switch",
      name: "ファミリー（戸建て）・転用／事業者変更",
      note: "フレッツ光・ほかの光コラボから工事なしで切り替え。にねん割",
      lines: [{ kind: "fixed", label: "回線の月額（にねん割）", yen: 4730, sourceIds: ["plus"] }, PROVIDER, GREEN],
      initial: [
        { label: "事務手数料（USEN光 plus・転用／事業者変更）", yen: 3850, sourceIds: ["plus"] },
        { label: "事務手数料（USEN NET）", yen: 3300, sourceIds: ["net"] },
      ],
    },
    {
      id: "mansion-new",
      name: "マンション（ビル・集合住宅）・新規",
      note: "にねん割（24か月ごとの自動更新）",
      lines: [{ kind: "fixed", label: "回線の月額（にねん割）", yen: 3630, sourceIds: ["plus"] }, PROVIDER, GREEN],
      initial: [
        { label: "新規開通工事費", yen: 22000, sourceIds: ["plus"] },
        { label: "事務手数料（USEN光 plus・新規）", yen: 4950, sourceIds: ["plus"] },
        { label: "事務手数料（USEN NET）", yen: 3300, sourceIds: ["net"] },
      ],
    },
    {
      id: "mansion-switch",
      name: "マンション（ビル・集合住宅）・転用／事業者変更",
      note: "フレッツ光・ほかの光コラボから工事なしで切り替え。にねん割",
      lines: [{ kind: "fixed", label: "回線の月額（にねん割）", yen: 3630, sourceIds: ["plus"] }, PROVIDER, GREEN],
      initial: [
        { label: "事務手数料（USEN光 plus・転用／事業者変更）", yen: 3850, sourceIds: ["plus"] },
        { label: "事務手数料（USEN NET）", yen: 3300, sourceIds: ["net"] },
      ],
    },
  ],
  inputs: [],
  assumptions: [
    "USEN光 plus の月額は回線だけ。プロバイダは USEN NET v6（1,870円）をつける前提で足している。今のプロバイダをそのまま使うなら、この行の代わりに今のプロバイダ代がかかる。",
    "回線の月額はにねん割の額。にねん割なしの通常はファミリー5,478円・マンション3,828円（公式）。",
    "にねん割は24か月ごとの自動更新で、更新月以外の解約は解約事務手数料10,000円（非課税・公式）。",
    "ファミリーかマンションかは NTT の設備で決まり、お店では選べない。",
    "転用・事業者変更で工事がないときの試算。休日・夜間の工事は別に追加の費用がかかる。",
  ],
  excluded: [
    "USENひかり電話・USEN光テレビ・リモートサポート・出張修理などのオプションは入れていない（今の料金からも外して比べる）。",
    "USEN光 plus XG（10ギガ）と、ほかのプロバイダ（USEN NET・固定IP など）は入れていない。",
    "今の回線の解約金・工事費の残りは、契約先によって違うので入れていない。",
  ],
  sources: [
    { id: "plus", label: "USEN光 plus 料金プラン・初期費用（公式）", url: "https://usen-networks.ne.jp/hikariplus/", checkedDate: D },
    { id: "net", label: "USEN NET 料金プラン・初期費用（公式）", url: "https://usen-networks.ne.jp/net/", checkedDate: D },
  ],
};

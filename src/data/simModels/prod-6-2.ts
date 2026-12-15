import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-6-2",
  currentLabel: "今のビジネスカードの年会費（月にならした額）",
  currentDefault: 2750,
  currentHelp:
    "今のビジネスカードの年会費（追加カードの分も）を12で割った額（税込）。マイルの登録料などのサービスの年会費は外して入れる",
  planLabel: "カード",
  plans: [
    {
      id: "platinum-business",
      name: "セゾンプラチナ・ビジネス・アメリカン・エキスプレス・カード",
      lines: [
        { kind: "fixed", label: "年会費33,000円の月の分（12で割った額）", yen: 2750, sourceIds: ["pb"] },
        { kind: "per", label: "追加カード年会費3,300円の月の分（1枚）", input: "extra", yen: 275, sourceIds: ["pb"] },
      ],
    },
  ],
  inputs: [{ id: "extra", label: "追加カード", unit: "枚", default: 0, min: 0, max: 9, step: 1, help: "スタッフ用など。最大9枚" }],
  assumptions: [
    "年会費は公式の税込の額。月の料金と比べやすいように12で割った",
    "初年度年会費無料での申込の受付は2026年12月7日で終わった（公式）ので、1年目から年会費がかかる計算にした",
    "比べているのは年会費だけ。ポイント・マイル・空港ラウンジ・保険などの特典の値打ちは入れていない",
  ],
  excluded: [
    "SAISON MILE CLUB のサービス年会費（5,500円・税込。登録したときだけ）",
    "リボ・分割の手数料（使ったときだけ）",
    "ポイント・マイルの還元と入会特典（使う額や時期で変わる）",
  ],
  sources: [
    { id: "pb", label: "セゾンプラチナ・ビジネス・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/platinumbusiness/", checkedDate: "2026-12-15" },
  ],
};

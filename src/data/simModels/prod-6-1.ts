import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-6-1",
  currentLabel: "今のカードの年会費（月にならした額）",
  currentDefault: 2750,
  currentHelp:
    "今のカードの年会費（家族カードの分も）を12で割った額（税込）。マイルの登録料などのサービスの年会費は外して入れる",
  planLabel: "カード",
  plans: [
    {
      id: "platinum",
      name: "セゾンプラチナ・アメリカン・エキスプレス・カード",
      lines: [
        { kind: "fixed", label: "年会費33,000円の月の分（12で割った額）", yen: 2750, sourceIds: ["plat"] },
        { kind: "per", label: "家族カード年会費3,300円の月の分（1枚）", input: "family", yen: 275, sourceIds: ["plat"] },
      ],
    },
  ],
  inputs: [{ id: "family", label: "家族カード", unit: "枚", default: 0, min: 0, max: 4, step: 1, help: "最大4枚" }],
  assumptions: [
    "年会費は公式の税込の額。月の料金と比べやすいように12で割った",
    "比べているのは年会費だけ。ポイント・マイル・空港ラウンジ・保険などの特典の値打ちは入れていない",
    "入会特典は時期で変わるので入れていない",
  ],
  excluded: [
    "SAISON MILE CLUB のサービス年会費（5,500円・税込。登録したときだけ）",
    "リボ・分割・キャッシングの手数料（使ったときだけ）",
    "ポイント・マイルの還元（使う額で変わる）",
  ],
  sources: [
    { id: "plat", label: "セゾンプラチナ・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/platinum/", checkedDate: "2026-12-15" },
  ],
};

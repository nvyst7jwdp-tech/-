import type { SimModel } from "../simTypes";

export const MODEL: SimModel = {
  productId: "prod-6-3",
  currentLabel: "今のビジネスカードの年会費（月にならした額）",
  currentDefault: 1100,
  currentHelp: "今のビジネスカードの年会費（追加カードの分も）を12で割った額（税込）",
  planLabel: "カード",
  plans: [
    {
      id: "cobalt",
      name: "セゾンコバルト・ビジネス・アメリカン・エキスプレス・カード",
      lines: [
        { kind: "fixed", label: "年会費（無料）", yen: 0, sourceIds: ["cob"] },
        { kind: "per", label: "追加カード年会費（無料）", input: "extra", yen: 0, sourceIds: ["cob"] },
      ],
    },
  ],
  inputs: [{ id: "extra", label: "追加カード", unit: "枚", default: 0, min: 0, max: 9, step: 1, help: "スタッフ用など。最大9枚" }],
  assumptions: [
    "公式のカード基本情報で、本会員・追加カード（最大9枚）とも年会費は無料",
    "比べているのは年会費だけ。ポイントの還元や特典の値打ちは入れていない",
  ],
  excluded: ["リボ・分割の手数料（使ったときだけ）", "ポイントの還元と入会特典（使う額や時期で変わる）"],
  sources: [
    { id: "cob", label: "セゾンコバルト・ビジネス・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/cobalt/", checkedDate: "2026-12-15" },
  ],
};

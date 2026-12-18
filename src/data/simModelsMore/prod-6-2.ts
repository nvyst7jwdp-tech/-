// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-6-2",
  segments: {
    "platinum-business": "biz"
  },
  plans: [
    {
      "id": "plat-biz-pro",
      "name": "セゾンプラチナ・ビジネス プロ・アメリカン・エキスプレス・カード",
      "segment": "biz",
      "note": "法人代表者向け（個人事業主は対象外）。年会費33,000円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "年会費33,000円の月の分",
          "yen": 2750.0,
          "sourceIds": [
            "splat"
          ]
        },
        {
          "kind": "per",
          "label": "追加カード年会費3,300円の月の分",
          "input": "extra",
          "yen": 275.0,
          "sourceIds": [
            "splat"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "splat", label: "セゾンプラチナ・ビジネス プロ・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/business/creditcard/platinum/", checkedDate: "2026-12-18" },
  ],
};

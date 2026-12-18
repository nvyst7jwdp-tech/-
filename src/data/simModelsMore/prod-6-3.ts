// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-6-3",
  segments: {
    "cobalt": "biz"
  },
  plans: [
    {
      "id": "gold-biz-pro",
      "name": "セゾンゴールド・ビジネス プロ・カード",
      "segment": "biz",
      "note": "法人代表者向け。年会費3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "年会費3,300円の月の分",
          "yen": 275.0,
          "sourceIds": [
            "sgold"
          ]
        },
        {
          "kind": "per",
          "label": "追加カード年会費1,100円の月の分",
          "input": "extra",
          "yen": 91.67,
          "sourceIds": [
            "sgold"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "sgold", label: "セゾンゴールド・ビジネス プロ・カード（公式）", url: "https://www.saisoncard.co.jp/business/creditcard/gold/", checkedDate: "2026-12-18" },
  ],
};

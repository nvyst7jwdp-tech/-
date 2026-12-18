// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-6-1",
  segments: {
    "platinum": "home"
  },
  plans: [
    {
      "id": "gold-amex",
      "name": "セゾンゴールド・アメリカン・エキスプレス・カード",
      "segment": "home",
      "note": "年会費11,000円（税込）。初年度無料（入れていない）",
      "lines": [
        {
          "kind": "fixed",
          "label": "年会費11,000円の月の分",
          "yen": 916.67,
          "sourceIds": [
            "sgoldamex"
          ]
        },
        {
          "kind": "per",
          "label": "家族カード年会費1,100円の月の分",
          "input": "family",
          "yen": 91.67,
          "sourceIds": [
            "sgoldamex"
          ]
        }
      ]
    },
    {
      "id": "pearl",
      "name": "セゾンパール・アメリカン・エキスプレス・カード",
      "segment": "home",
      "note": "年会費1,100円（税込）・初年度無料・前年に1円以上使うと翌年度も無料",
      "lines": [
        {
          "kind": "fixed",
          "label": "年会費1,100円の月の分",
          "yen": 91.67,
          "sourceIds": [
            "spearl"
          ]
        },
        {
          "kind": "per",
          "label": "家族カード（無料）",
          "input": "family",
          "yen": 0,
          "sourceIds": [
            "spearl"
          ]
        },
        {
          "kind": "discount",
          "label": "前年に1円以上使うと翌年度の年会費無料",
          "yen": 91.67,
          "optional": true,
          "condition": "前年に1円以上のカード利用",
          "sourceIds": [
            "spearl"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "sgoldamex", label: "セゾンゴールド・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/gold/", checkedDate: "2026-12-18" },
    { id: "spearl", label: "セゾンパール・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/pearl/", checkedDate: "2026-12-18" },
  ],
};

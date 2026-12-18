// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-9-1",
  segments: {
    "teigaku": "both",
    "minifit-2": "both",
    "minifit-5": "both",
    "keitai": "both",
    "keitai-100": "both"
  },
  plans: [
    {
      "id": "paytoku2",
      "name": "ペイトク２（個人）",
      "segment": "home",
      "note": "データ無制限。個人名義向け（法人の料金一覧には無い）。新みんな家族割（3回線以上1,210円）・おうち割 光セット（1,100円）・PayPayカード割（550円／330円）は条件があるので入れていない（割引前の額）。PayPay のポイント還元は入れていない",
      "lines": [
        {
          "kind": "per",
          "label": "ペイトク２（1回線）",
          "input": "lines",
          "yen": 10538,
          "sourceIds": [
            "sb_pt2"
          ]
        },
        {
          "kind": "per",
          "label": "準定額オプション＋（1回5分以内の国内通話が無料）",
          "input": "semi",
          "yen": 880,
          "sourceIds": [
            "sb_pt2"
          ]
        },
        {
          "kind": "per",
          "label": "定額オプション＋（24時間国内通話が無料）",
          "input": "full",
          "yen": 1980,
          "sourceIds": [
            "sb_pt2"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "sb_pt2", label: "ソフトバンク ペイトク２（公式）", url: "https://www.softbank.jp/mobile/price_plan/data/paytoku2/", checkedDate: "2026-12-18" },
  ],
};

// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-4-16",
  segments: {
    "east": "both",
    "west": "both"
  },
  plans: [
    {
      "id": "east-hs",
      "name": "東日本 戸建て（ファミリー・ハイスピードタイプ）",
      "segment": "both",
      "note": "受信最大概ね200Mbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額料金（回線だけ）",
          "yen": 5940,
          "sourceIds": [
            "e-next"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約料",
          "yen": 880,
          "sourceIds": [
            "e-next"
          ]
        },
        {
          "label": "初期工事費（NTT東日本のホームページ以外から申し込み）",
          "yen": 23100,
          "note": "ホームページからは22,000円。2027年4月1日の申し込みから改定",
          "sourceIds": [
            "e-next"
          ]
        }
      ]
    },
    {
      "id": "west-hs",
      "name": "西日本 戸建て（ファミリー・ハイスピードタイプ）",
      "segment": "both",
      "note": "最大200Mbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 5940,
          "sourceIds": [
            "w-next"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約料",
          "yen": 880,
          "sourceIds": [
            "w-price"
          ]
        },
        {
          "label": "工事費（NTT西日本公式サイト以外から申し込み・2027年3月31日まで）",
          "yen": 23100,
          "note": "公式サイトからは22,000円。2027年4月1日からは公式サイト以外28,600円・公式サイト27,500円",
          "sourceIds": [
            "w-price"
          ]
        }
      ]
    },
    {
      "id": "west-family",
      "name": "西日本 戸建て（ファミリータイプ）",
      "segment": "both",
      "note": "最大100Mbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 5940,
          "sourceIds": [
            "w-next"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約料",
          "yen": 880,
          "sourceIds": [
            "w-price"
          ]
        },
        {
          "label": "工事費（NTT西日本公式サイト以外から申し込み・2027年3月31日まで）",
          "yen": 23100,
          "note": "公式サイトからは22,000円。2027年4月1日からは公式サイト以外28,600円・公式サイト27,500円",
          "sourceIds": [
            "w-price"
          ]
        }
      ]
    },
    {
      "id": "east-office-std",
      "name": "東日本 戸建て（オフィスタイプ・ファミリー・スタンダード 24時間サポート）",
      "segment": "biz",
      "note": "法人向けサイトの品目。最大概ね1Gbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 9240,
          "sourceIds": [
            "e-office"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約料",
          "yen": 880,
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "label": "初期工事費（NTT東日本のホームページ以外から申し込み）",
          "yen": 23100,
          "note": "ホームページからは22,000円。土日休日は3,300円加算。2027年4月1日の申し込みから改定",
          "sourceIds": [
            "e-office"
          ]
        }
      ]
    },
    {
      "id": "east-office-light",
      "name": "東日本 戸建て（オフィスタイプ・ファミリー・ライト 7〜22時サポート）",
      "segment": "biz",
      "note": "法人向けサイトの品目。最大概ね1Gbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 8030,
          "sourceIds": [
            "e-office"
          ]
        }
      ],
      "initial": [
        {
          "label": "契約料",
          "yen": 880,
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "label": "初期工事費（NTT東日本のホームページ以外から申し込み）",
          "yen": 23100,
          "note": "ホームページからは22,000円。土日休日は3,300円加算。2027年4月1日の申し込みから改定",
          "sourceIds": [
            "e-office"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "e-next", label: "NTT東日本 フレッツ 光ネクスト（戸建て向け）料金（公式）", url: "https://flets.com/flets-hikari/next/", checkedDate: "2026-12-18" },
    { id: "e-office", label: "NTT東日本 法人向け フレッツ光 オフィスタイプ 料金（公式）", url: "https://business.ntt-east.co.jp/service/flets-hikari/charge.html", checkedDate: "2026-12-18" },
    { id: "w-price", label: "NTT西日本 フレッツ光 料金（月額・契約料・工事費）（公式）", url: "https://flets-w.com/price/", checkedDate: "2026-12-18" },
    { id: "w-next", label: "NTT西日本 フレッツ 光ネクスト 品目と料金（公式）", url: "https://flets-w.com/service/next/", checkedDate: "2026-12-18" },
  ],
};

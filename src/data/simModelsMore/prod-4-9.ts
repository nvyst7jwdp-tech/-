// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-4-9",
  segments: {
    "east-plan2": "both",
    "east-plan1": "both",
    "east-mini": "both",
    "west-plan2": "both",
    "west-plan1": "both",
    "west-mini": "both"
  },
  plans: [
    {
      "id": "east-office-plan2-std",
      "name": "東日本 オフィスタイプ・マンション プラン2（16契約以上見込める）・スタンダード 24時間サポート",
      "segment": "biz",
      "note": "法人向けサイトの品目。月額は建物で見込める契約の数で決まる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 5555,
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
      "id": "east-office-plan2-light",
      "name": "東日本 オフィスタイプ・マンション プラン2（16契約以上見込める）・ライト 7〜22時サポート",
      "segment": "biz",
      "note": "法人向けサイトの品目。月額は建物で見込める契約の数で決まる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 5445,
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
      "id": "east-office-plan1-std",
      "name": "東日本 オフィスタイプ・マンション プラン1（8契約以上見込める）・スタンダード 24時間サポート",
      "segment": "biz",
      "note": "法人向けサイトの品目。月額は建物で見込める契約の数で決まる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 5995,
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
      "id": "east-office-plan1-light",
      "name": "東日本 オフィスタイプ・マンション プラン1（8契約以上見込める）・ライト 7〜22時サポート",
      "segment": "biz",
      "note": "法人向けサイトの品目。月額は建物で見込める契約の数で決まる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 5885,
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
      "id": "east-office-mini-std",
      "name": "東日本 オフィスタイプ・マンション ミニ（4契約以上見込める）・スタンダード 24時間サポート",
      "segment": "biz",
      "note": "法人向けサイトの品目。月額は建物で見込める契約の数で決まる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 6655,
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
      "id": "east-office-mini-light",
      "name": "東日本 オフィスタイプ・マンション ミニ（4契約以上見込める）・ライト 7〜22時サポート",
      "segment": "biz",
      "note": "法人向けサイトの品目。月額は建物で見込める契約の数で決まる",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 6545,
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
      "id": "west-lan-plan2",
      "name": "西日本 マンションタイプ（LAN方式） プラン2",
      "segment": "both",
      "note": "建物の中が LAN 配線の方式。最大100Mbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 2860,
          "sourceIds": [
            "w-price"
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
          "label": "工事費（マンションタイプ LAN方式・公式サイト以外・2027年3月31日まで）",
          "yen": 12760,
          "note": "公式サイトからは11,660円。2027年4月1日からは公式サイト以外15,950円・公式サイト14,850円",
          "sourceIds": [
            "w-price"
          ]
        }
      ]
    },
    {
      "id": "west-lan-plan1",
      "name": "西日本 マンションタイプ（LAN方式） プラン1",
      "segment": "both",
      "note": "建物の中が LAN 配線の方式。最大100Mbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 3410,
          "sourceIds": [
            "w-price"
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
          "label": "工事費（マンションタイプ LAN方式・公式サイト以外・2027年3月31日まで）",
          "yen": 12760,
          "note": "公式サイトからは11,660円。2027年4月1日からは公式サイト以外15,950円・公式サイト14,850円",
          "sourceIds": [
            "w-price"
          ]
        }
      ]
    },
    {
      "id": "west-lan-mini",
      "name": "西日本 マンションタイプ（LAN方式） ミニ",
      "segment": "both",
      "note": "建物の中が LAN 配線の方式。最大100Mbps",
      "lines": [
        {
          "kind": "fixed",
          "label": "月額利用料（回線だけ）",
          "yen": 4290,
          "sourceIds": [
            "w-price"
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
          "label": "工事費（マンションタイプ LAN方式・公式サイト以外・2027年3月31日まで）",
          "yen": 12760,
          "note": "公式サイトからは11,660円。2027年4月1日からは公式サイト以外15,950円・公式サイト14,850円",
          "sourceIds": [
            "w-price"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "e-office", label: "NTT東日本 法人向け フレッツ光 オフィスタイプ 料金（公式）", url: "https://business.ntt-east.co.jp/service/flets-hikari/charge.html", checkedDate: "2026-12-18" },
    { id: "w-price", label: "NTT西日本 フレッツ光 料金（月額・契約料・工事費）（公式）", url: "https://flets-w.com/price/", checkedDate: "2026-12-18" },
  ],
};

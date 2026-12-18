// 試算タブ：この商材のプランの名義（個人・法人）と、同じ会社のほかのプラン（公式で確かめた税込の額・出典つき）。形は ../simModelMore.ts。
import type { SimModelMore } from "../simModelMore";

export const MORE: SimModelMore = {
  productId: "prod-10-3",
  segments: {
    "amadana-standard": "biz",
    "slim4": "biz",
    "aura-famfit-grande": "biz"
  },
  plans: [
    {
      "id": "motto-standard",
      "name": "もっとPREMIUMプラン amadana スタンダードサーバー",
      "segment": "both",
      "note": "1セット4,082円（税込）。サーバーレンタル料無料。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 8164,
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 2,041円）",
          "input": "extraBottles",
          "yen": 2041,
          "sourceIds": [
            "pwMotto"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwMotto"
          ]
        }
      ]
    },
    {
      "id": "motto-eco",
      "name": "もっとPREMIUMプラン famfit2・スリムサーバー4",
      "segment": "both",
      "note": "1セット4,190円（税込）。サーバーレンタル料無料。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 8380,
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 2,095円）",
          "input": "extraBottles",
          "yen": 2095,
          "sourceIds": [
            "pwMotto"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwMotto"
          ]
        }
      ]
    },
    {
      "id": "motto-design",
      "name": "もっとPREMIUMプラン AURA Water Server・amadana グランデサーバー",
      "segment": "both",
      "note": "1セット4,190円（税込）＋サーバーレンタル料220円（税込）。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 8380,
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 2,095円）",
          "input": "extraBottles",
          "yen": 2095,
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "kind": "fixed",
          "label": "サーバーのレンタル料",
          "yen": 220,
          "sourceIds": [
            "pwMotto"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwMotto"
          ]
        }
      ]
    },
    {
      "id": "zutto-standard",
      "name": "ずっとPREMIUMプラン amadana スタンダードサーバー",
      "segment": "both",
      "note": "1セット4,190円（税込）。サーバーレンタル料無料。最低利用期間3年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 8380,
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 2,095円）",
          "input": "extraBottles",
          "yen": 2095,
          "sourceIds": [
            "pwZutto"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwZutto"
          ]
        }
      ]
    },
    {
      "id": "zutto-slim4",
      "name": "ずっとPREMIUMプラン スリムサーバー4",
      "segment": "both",
      "note": "1セット4,298円（税込）。サーバーレンタル料無料。最低利用期間3年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 8596,
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 2,149円）",
          "input": "extraBottles",
          "yen": 2149,
          "sourceIds": [
            "pwZutto"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwZutto"
          ]
        }
      ]
    },
    {
      "id": "zutto-grande",
      "name": "ずっとPREMIUMプラン amadana グランデサーバー",
      "segment": "both",
      "note": "1セット4,190円（税込）＋サーバーレンタル料1,100円（税込）。最低利用期間3年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 8380,
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 2,095円）",
          "input": "extraBottles",
          "yen": 2095,
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "kind": "fixed",
          "label": "サーバーのレンタル料",
          "yen": 1100,
          "sourceIds": [
            "pwZutto"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwZutto"
          ]
        }
      ]
    },
    {
      "id": "momclub-famfit",
      "name": "PREMIUM WATER MOM CLUB famfit2",
      "segment": "home",
      "note": "1セット3,866円（税込）。サーバーレンタル料0円。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 7732,
          "sourceIds": [
            "pwMom"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 1,933円）",
          "input": "extraBottles",
          "yen": 1933,
          "sourceIds": [
            "pwMom"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwMom"
          ]
        }
      ]
    },
    {
      "id": "momclub-aura",
      "name": "PREMIUM WATER MOM CLUB AURA Water Server",
      "segment": "home",
      "note": "1セット3,866円（税込）＋サーバーレンタル料220円（税込）。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
      "lines": [
        {
          "kind": "fixed",
          "label": "お水 12.5L×4本（月）",
          "yen": 7732,
          "sourceIds": [
            "pwMom"
          ]
        },
        {
          "kind": "per",
          "label": "4本をこえて使うお水（12.5L 1本 1,933円）",
          "input": "extraBottles",
          "yen": 1933,
          "sourceIds": [
            "pwMom"
          ]
        },
        {
          "kind": "fixed",
          "label": "サーバーのレンタル料",
          "yen": 220,
          "sourceIds": [
            "pwMom"
          ]
        }
      ],
      "initial": [
        {
          "label": "初回登録事務手数料",
          "yen": 3300,
          "sourceIds": [
            "pwMom"
          ]
        }
      ]
    }
  ],
  sources: [
    { id: "pwMotto", label: "プレミアムウォーター もっとPREMIUMプラン（公式）", url: "https://premium-water.net/price/motto/", checkedDate: "2026-12-18" },
    { id: "pwZutto", label: "プレミアムウォーター ずっとPREMIUMプラン（公式）", url: "https://premium-water.net/price/pack3year/", checkedDate: "2026-12-18" },
    { id: "pwMom", label: "プレミアムウォーター PREMIUM WATER MOM CLUB（公式）", url: "https://premium-water.net/momclub/momclub-plan/", checkedDate: "2026-12-18" },
  ],
};

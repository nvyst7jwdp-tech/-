// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "water",
  sources: [
    { id: "pwCorp", label: "プレミアムウォーター 法人プラン（公式）", url: "https://premium-water.net/price/corporate-plan/", checkedDate: "2026-12-18" },
    { id: "pwMotto", label: "プレミアムウォーター もっとPREMIUMプラン（公式）", url: "https://premium-water.net/price/motto/", checkedDate: "2026-12-18" },
    { id: "pwZutto", label: "プレミアムウォーター ずっとPREMIUMプラン（公式）", url: "https://premium-water.net/price/pack3year/", checkedDate: "2026-12-18" },
    { id: "pw72", label: "プレミアムウォーター 7.2Lプラン（公式）", url: "https://premium-water.net/price/7_2l/", checkedDate: "2026-12-18" },
    { id: "pwMom", label: "プレミアムウォーター PREMIUM WATER MOM CLUB（公式）", url: "https://premium-water.net/momclub/momclub-plan/", checkedDate: "2026-12-18" },
    { id: "pwPrice", label: "プレミアムウォーター ご利用料金（公式）", url: "https://premium-water.net/price/", checkedDate: "2026-12-18" },
    { id: "cosmo", label: "コスモウォーター 料金（公式）", url: "https://www.cosmowater.com/price/", checkedDate: "2026-12-18" },
    { id: "frecious", label: "フレシャス 価格・料金プラン（公式）", url: "https://www.frecious.jp/price/", checkedDate: "2026-12-18" },
    { id: "aqua", label: "アクアクララ 料金・サービス（公式）", url: "https://www.aquaclara.co.jp/service_price/", checkedDate: "2026-12-18" },
    { id: "aquaCorp", label: "アクアクララ 法人のお客様（公式）", url: "https://www.aquaclara.co.jp/clp/corporation/", checkedDate: "2026-12-18" },
    { id: "crecla", label: "クリクラ ご利用料金（公式）", url: "https://www.crecla.jp/price/", checkedDate: "2026-12-18" },
    { id: "shinano", label: "信濃湧水（トーエル） 料金（公式）", url: "https://shinanoyusui.jp/price/", checkedDate: "2026-12-18" },
    { id: "alpina", label: "アルピナウォーター 料金について（公式）", url: "https://www.alpina-water.co.jp/price/", checkedDate: "2026-12-18" },
    { id: "alpinaSrv", label: "アルピナウォーター ウォーターサーバー（公式）", url: "https://www.alpina-water.co.jp/dispenser/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "premium",
      "name": "プレミアムウォーター",
      "plans": [
        {
          "id": "corp-amadana-standard",
          "name": "法人プラン amadana スタンダードサーバー",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-10-3",
            "planId": "amadana-standard"
          },
          "sourceIds": [
            "pwCorp"
          ]
        },
        {
          "id": "corp-slim4",
          "name": "法人プラン スリムサーバー4（ロング・ショート）",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-10-3",
            "planId": "slim4"
          },
          "sourceIds": [
            "pwCorp"
          ]
        },
        {
          "id": "corp-aura-famfit-grande",
          "name": "法人プラン AURA Water Server・famfit2・amadana グランデサーバー",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-10-3",
            "planId": "aura-famfit-grande"
          },
          "sourceIds": [
            "pwCorp"
          ]
        },
        {
          "id": "motto-standard",
          "name": "もっとPREMIUMプラン amadana スタンダードサーバー",
          "segment": "both",
          "status": "open",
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
          "note": "1セット4,082円（税込）。サーバーレンタル料無料。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "id": "motto-eco",
          "name": "もっとPREMIUMプラン famfit2・スリムサーバー4",
          "segment": "both",
          "status": "open",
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
          "note": "1セット4,190円（税込）。サーバーレンタル料無料。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "id": "motto-design",
          "name": "もっとPREMIUMプラン AURA Water Server・amadana グランデサーバー",
          "segment": "both",
          "status": "open",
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
          "note": "1セット4,190円（税込）＋サーバーレンタル料220円（税込）。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwMotto"
          ]
        },
        {
          "id": "zutto-standard",
          "name": "ずっとPREMIUMプラン amadana スタンダードサーバー",
          "segment": "both",
          "status": "open",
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
          "note": "1セット4,190円（税込）。サーバーレンタル料無料。最低利用期間3年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "id": "zutto-slim4",
          "name": "ずっとPREMIUMプラン スリムサーバー4",
          "segment": "both",
          "status": "open",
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
          "note": "1セット4,298円（税込）。サーバーレンタル料無料。最低利用期間3年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "id": "zutto-grande",
          "name": "ずっとPREMIUMプラン amadana グランデサーバー",
          "segment": "both",
          "status": "open",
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
          "note": "1セット4,190円（税込）＋サーバーレンタル料1,100円（税込）。最低利用期間3年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwZutto"
          ]
        },
        {
          "id": "momclub-famfit",
          "name": "PREMIUM WATER MOM CLUB famfit2",
          "segment": "home",
          "status": "open",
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
          "note": "1セット3,866円（税込）。サーバーレンタル料0円。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwMom"
          ]
        },
        {
          "id": "momclub-aura",
          "name": "PREMIUM WATER MOM CLUB AURA Water Server",
          "segment": "home",
          "status": "open",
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
          "note": "1セット3,866円（税込）＋サーバーレンタル料220円（税込）。最低利用期間5年。お水は1セット（12.5L×2本）単位の定期配送で、1本の額は1セットの半分。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる。初回登録事務手数料3,300円（税込）",
          "sourceIds": [
            "pwMom"
          ]
        },
        {
          "id": "plan-7_2l",
          "name": "7.2Lプラン（pitap など）",
          "segment": "home",
          "status": "open",
          "reason": "お水が7.2Lボトル（3本1セット4,989円・2本1セット3,650円、税込。4週に1回1セット）で、12.5Lボトルの本数の入力では同じ量にならない",
          "note": "サーバーレンタル料は無料のサーバー0円・有料のサーバー220円（税込）",
          "sourceIds": [
            "pw72"
          ]
        },
        {
          "id": "famfit-buy",
          "name": "famfit購入プラン",
          "segment": "home",
          "status": "open",
          "reason": "サーバーを買うプランで、料金の一覧ページに金額が出ていない",
          "sourceIds": [
            "pwPrice"
          ]
        },
        {
          "id": "future",
          "name": "PREMIUM WATER FUTUREプラン",
          "segment": "home",
          "status": "open",
          "reason": "料金の一覧ページに金額が出ておらず、別サイトの料金を確かめていない",
          "sourceIds": [
            "pwPrice"
          ]
        },
        {
          "id": "kit",
          "name": "常温キットプラン",
          "segment": "home",
          "status": "open",
          "reason": "サーバーを置かないお試しのプランで、料金の一覧ページに金額が出ていない",
          "sourceIds": [
            "pwPrice"
          ]
        }
      ]
    },
    {
      "id": "cosmo",
      "name": "コスモウォーター",
      "plans": [
        {
          "id": "cosmo-standard",
          "name": "コスモウォーター 定期配送（12Lボトル・smartプラス など）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 8640,
              "sourceIds": [
                "cosmo"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 2,160円）",
              "input": "extraBottles",
              "yen": 2160,
              "sourceIds": [
                "cosmo"
              ]
            }
          ],
          "note": "12Lボトル1本2,160円（税込）、2本から。サーバーレンタル料・送料0円（北海道はお水1本につき送料216円〈税込〉）。12Lボトルを1本として数え、12.5Lとの差は入れていない。smartプラスNext などは初回に出荷手数料（2,200円〜・税込）。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "cosmo"
          ]
        }
      ]
    },
    {
      "id": "frecious",
      "name": "フレシャス",
      "plans": [
        {
          "id": "fre-slat",
          "name": "Slat（スラット）",
          "segment": "home",
          "status": "open",
          "reason": "ボトルが12.5Lより小さく（9.3Lボトル1本1,627円〈税込〉。前月0〜2箱ならレンタル月990円〈税込〉、3箱以上で0円）、サーバーのレンタル料が前の月に使った箱数で0円か有料かに変わるので、12.5Lボトルの本数の入力では同じ条件にできない",
          "sourceIds": [
            "frecious"
          ]
        },
        {
          "id": "fre-slatcafe",
          "name": "Slat+cafe（スラット+カフェ）",
          "segment": "home",
          "status": "open",
          "reason": "ボトルが12.5Lより小さく（9.3Lボトル1本1,627円〈税込〉。前月0〜2箱ならレンタル月1,320円〈税込〉、3箱以上で0円）、サーバーのレンタル料が前の月に使った箱数で0円か有料かに変わるので、12.5Lボトルの本数の入力では同じ条件にできない",
          "sourceIds": [
            "frecious"
          ]
        },
        {
          "id": "fre-dewo2",
          "name": "dewoⅱ（デュオツー）",
          "segment": "home",
          "status": "open",
          "reason": "ボトルが12.5Lより小さく（7.2Lパック1,231〜1,264円〈税込〉。前月0〜1箱ならレンタル月550円〈税込〉、2箱以上で0円）、サーバーのレンタル料が前の月に使った箱数で0円か有料かに変わるので、12.5Lボトルの本数の入力では同じ条件にできない",
          "sourceIds": [
            "frecious"
          ]
        },
        {
          "id": "fre-dewomini",
          "name": "dewo mini（デュオミニ）",
          "segment": "home",
          "status": "open",
          "reason": "ボトルが12.5Lより小さく（4.7Lパック999円〈税込〉。前月0〜2箱ならレンタル月550円〈税込〉、3箱以上で0円）、サーバーのレンタル料が前の月に使った箱数で0円か有料かに変わるので、12.5Lボトルの本数の入力では同じ条件にできない",
          "sourceIds": [
            "frecious"
          ]
        }
      ]
    },
    {
      "id": "aquaclara",
      "name": "アクアクララ",
      "plans": [
        {
          "id": "aq-legno-normal",
          "name": "通常プラン アクアレグノ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1980,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6912,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,728円）",
              "input": "extraBottles",
              "yen": 1728,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,728円（税込・宅配料込）。最低1年（1年以内の退会は途中解除料9,900円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-legno-2y",
          "name": "2年割プラン アクアレグノ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1650,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,620円（税込・宅配料込）。2年ごとの自動更新（2年以内の退会は途中解除料12,980円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-fab-normal",
          "name": "通常プラン アクアファブ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1650,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6912,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,728円）",
              "input": "extraBottles",
              "yen": 1728,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,728円（税込・宅配料込）。最低1年（1年以内の退会は途中解除料9,900円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-fab-2y",
          "name": "2年割プラン アクアファブ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1430,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,620円（税込・宅配料込）。2年ごとの自動更新（2年以内の退会は途中解除料12,980円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-aqua8-normal",
          "name": "通常プラン アクア8・アクアスリム・アクアスリムS",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1100,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6912,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,728円）",
              "input": "extraBottles",
              "yen": 1728,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,728円（税込・宅配料込）。最低1年（1年以内の退会は途中解除料9,900円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-aqua8-2y",
          "name": "2年割プラン アクア8・アクアスリム・アクアスリムS",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1100,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,620円（税込・宅配料込）。2年ごとの自動更新（2年以内の退会は途中解除料12,980円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-with-normal",
          "name": "通常プラン アクアウィズ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 3300,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6912,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,728円）",
              "input": "extraBottles",
              "yen": 1728,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,728円（税込・宅配料込）。最低1年（1年以内の退会は途中解除料9,900円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-with-2y",
          "name": "2年割プラン アクアウィズ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 2200,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "12Lボトル1本1,620円（税込・宅配料込）。2年ごとの自動更新（2年以内の退会は途中解除料12,980円〈税込〉）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua"
          ]
        },
        {
          "id": "aq-disney-2y",
          "name": "2年割プラン ディズニー/ピクサーデザイン サーバー",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1928,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "在庫が無くなり次第終了。2年割プランのみ。12Lボトル1本1,620円（税込）。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua",
            "aquaCorp"
          ]
        },
        {
          "id": "aq-heralbony-2y",
          "name": "2年割プラン ヘラルボニーデザインサーバー",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポート料",
              "yen": 1980,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "aqua"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "aqua"
              ]
            }
          ],
          "note": "2年割プランのみ。12Lボトル1本1,620円（税込）。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "aqua",
            "aquaCorp"
          ]
        },
        {
          "id": "aq-kosodate",
          "name": "子育てアクアプラン",
          "segment": "home",
          "status": "open",
          "reason": "あんしんサポート料とボトル代の下がり方がサーバーごとに公式の一覧に出ておらず、毎月550円引きのほかを確かめられない",
          "sourceIds": [
            "aqua"
          ]
        }
      ]
    },
    {
      "id": "crecla",
      "name": "クリクラ",
      "plans": [
        {
          "id": "cr-super",
          "name": "超お得プラン（契約期間5年）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポートパック（加入必須・毎年のサーバー交換）",
              "yen": 460,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "crecla"
              ]
            }
          ],
          "note": "12Lボトル1本1,620円（税込）。契約期間5年。サーバーレンタル料0円（3か月で6本未満ならレンタル料1,100円〈税込〉/月がかかる場合あり。マルチサーバー クリクラShuwa・浄水型 feel free はレンタル料あり）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "crecla"
          ]
        },
        {
          "id": "cr-norikae",
          "name": "のりかえプラン（契約期間5年）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポートパック（加入必須・毎年のサーバー交換）",
              "yen": 460,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6480,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,620円）",
              "input": "extraBottles",
              "yen": 1620,
              "sourceIds": [
                "crecla"
              ]
            }
          ],
          "note": "12Lボトル1本1,620円（税込）。契約期間5年・他社からの乗り換え。サーバーレンタル料0円（3か月で6本未満ならレンタル料1,100円〈税込〉/月がかかる場合あり。マルチサーバー クリクラShuwa・浄水型 feel free はレンタル料あり）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "crecla"
          ]
        },
        {
          "id": "cr-start",
          "name": "お得スタートプラン（契約期間3年）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポートパック（加入必須・毎年のサーバー交換）",
              "yen": 460,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 6680,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,670円）",
              "input": "extraBottles",
              "yen": 1670,
              "sourceIds": [
                "crecla"
              ]
            }
          ],
          "note": "12Lボトル1本1,670円（税込）。契約期間3年。サーバーレンタル料0円（3か月で6本未満ならレンタル料1,100円〈税込〉/月がかかる場合あり。マルチサーバー クリクラShuwa・浄水型 feel free はレンタル料あり）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "crecla"
          ]
        },
        {
          "id": "cr-basic",
          "name": "ベーシックプラン（契約期間なし）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "あんしんサポートパック（加入必須・毎年のサーバー交換）",
              "yen": 460,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 7000,
              "sourceIds": [
                "crecla"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,750円）",
              "input": "extraBottles",
              "yen": 1750,
              "sourceIds": [
                "crecla"
              ]
            }
          ],
          "note": "12Lボトル1本1,750円（税込）。契約期間なし・解約違約金0円。初回に12Lボトル3本5,250円〈税込〉を購入。サーバーレンタル料0円（3か月で6本未満ならレンタル料1,100円〈税込〉/月がかかる場合あり。マルチサーバー クリクラShuwa・浄水型 feel free はレンタル料あり）。12Lボトルを1本として数えた。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "crecla"
          ]
        }
      ]
    },
    {
      "id": "shinano",
      "name": "信濃湧水（トーエル）",
      "plans": [
        {
          "id": "sh-standard",
          "name": "スタンダードサーバー",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "お水 11.4L×4本（月）",
              "yen": 7776,
              "sourceIds": [
                "shinano"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（11.4L 1本 1,944円）",
              "input": "extraBottles",
              "yen": 1944,
              "sourceIds": [
                "shinano"
              ]
            }
          ],
          "note": "サーバーレンタル料0円。3ガロン（11.4L）ボトル1本1,944円（税込）。11.4Lボトルを1本として数え、12.5Lとの差は入れていない。トーエルの配送エリア外の本州は1箱385円・北海道・四国・九州は1箱660円（税込）の送料。直近3か月の購入が2箱（4本）未満なら事務手数料880円（税込）/月。設置後2年以内の解約は14,300円（税込）。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "shinano"
          ]
        },
        {
          "id": "sh-eco",
          "name": "エコサーバー",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "お水 11.4L×4本（月）",
              "yen": 7776,
              "sourceIds": [
                "shinano"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（11.4L 1本 1,944円）",
              "input": "extraBottles",
              "yen": 1944,
              "sourceIds": [
                "shinano"
              ]
            },
            {
              "kind": "fixed",
              "label": "サーバーのレンタル料",
              "yen": 330,
              "sourceIds": [
                "shinano"
              ]
            }
          ],
          "note": "サーバーレンタル料330円（税込）/月。3ガロン（11.4L）ボトル1本1,944円（税込）。11.4Lボトルを1本として数え、12.5Lとの差は入れていない。トーエルの配送エリア外の本州は1箱385円・北海道・四国・九州は1箱660円（税込）の送料。直近3か月の購入が2箱（4本）未満なら事務手数料880円（税込）/月。設置後2年以内の解約は14,300円（税込）。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "shinano"
          ]
        },
        {
          "id": "sh-corp",
          "name": "法人プラン",
          "segment": "biz",
          "status": "open",
          "reason": "公式の料金ページから法人プランへのリンクがあるが、法人プランの金額を確かめていない",
          "sourceIds": [
            "shinano"
          ]
        }
      ]
    },
    {
      "id": "alpina",
      "name": "アルピナウォーター",
      "plans": [
        {
          "id": "al-standard",
          "name": "スタンダードサーバー・卓上サーバー",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 5744,
              "sourceIds": [
                "alpina"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,436円）",
              "input": "extraBottles",
              "yen": 1436,
              "sourceIds": [
                "alpina"
              ]
            },
            {
              "kind": "fixed",
              "label": "サーバーのレンタル料",
              "yen": 770,
              "sourceIds": [
                "alpinaSrv"
              ]
            }
          ],
          "note": "サーバーレンタル料770円（税込）/月。アルピナ12Lボトル1本1,436円（税込）。12Lボトルを1本として数えた。宅配便で届く場合は送料が別。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "alpina",
            "alpinaSrv"
          ]
        },
        {
          "id": "al-eco",
          "name": "エコサーバー",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 5744,
              "sourceIds": [
                "alpina"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,436円）",
              "input": "extraBottles",
              "yen": 1436,
              "sourceIds": [
                "alpina"
              ]
            },
            {
              "kind": "fixed",
              "label": "サーバーのレンタル料",
              "yen": 1100,
              "sourceIds": [
                "alpinaSrv"
              ]
            }
          ],
          "note": "サーバーレンタル料1,100円（税込）/月。アルピナ12Lボトル1本1,436円（税込）。12Lボトルを1本として数えた。宅配便で届く場合は送料が別。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "alpina",
            "alpinaSrv"
          ]
        },
        {
          "id": "al-h2",
          "name": "水素水サーバー",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "お水 12L×4本（月）",
              "yen": 5744,
              "sourceIds": [
                "alpina"
              ]
            },
            {
              "kind": "per",
              "label": "4本をこえて使うお水（12L 1本 1,436円）",
              "input": "extraBottles",
              "yen": 1436,
              "sourceIds": [
                "alpina"
              ]
            },
            {
              "kind": "fixed",
              "label": "サーバーのレンタル料",
              "yen": 2640,
              "sourceIds": [
                "alpinaSrv"
              ]
            }
          ],
          "note": "サーバーレンタル料2,640円（税込）/月（東京・神奈川・埼玉・千葉・茨城の一部だけ）。初回導入設置料と2年〜2年半ごとの定期メンテナンス料3,850円（税込）は入れていない。アルピナ12Lボトル1本1,436円（税込）。12Lボトルを1本として数えた。宅配便で届く場合は送料が別。ここでは月にお水を4本以上使う前提（今の商材と同じ考え方）。4本より少ない月は安くなる",
          "sourceIds": [
            "alpina",
            "alpinaSrv"
          ]
        }
      ]
    },
    {
      "id": "urunon",
      "name": "うるのん",
      "plans": [
        {
          "id": "urunon",
          "name": "うるのん（天然水の定期配送）",
          "segment": "home",
          "status": "open",
          "reason": "公式の料金ページが開けなかった（アクセスを断られた）",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "suntory",
      "name": "サントリー天然水ウォーターサーバー",
      "plans": [
        {
          "id": "suntory",
          "name": "サントリー天然水ウォーターサーバー",
          "segment": "home",
          "status": "open",
          "reason": "公式ページが開けなかった（アクセスを断られた）",
          "sourceIds": []
        }
      ]
    }
  ],
};

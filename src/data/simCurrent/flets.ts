// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "flets",
  sources: [
    { id: "e-next", label: "NTT東日本 フレッツ 光ネクスト（戸建て向け）料金（公式）", url: "https://flets.com/flets-hikari/next/", checkedDate: "2026-12-18" },
    { id: "e-mn", label: "NTT東日本 フレッツ 光ネクスト（集合住宅向け）料金（公式）", url: "https://flets.com/flets-hikari/next/mn_index.html", checkedDate: "2026-12-18" },
    { id: "e-cross", label: "NTT東日本 フレッツ 光クロス 料金（公式）", url: "https://flets.com/flets-hikari/cross/", checkedDate: "2026-12-18" },
    { id: "e-plan", label: "NTT東日本 フレッツ光 プラン一覧（公式）", url: "https://flets.com/flets-hikari/priceplan/", checkedDate: "2026-12-18" },
    { id: "e-smart", label: "NTT東日本「フレッツ 光ネクスト ギガファミリー/ギガマンション・スマートタイプ」の新規申込受付の停止について（公式）", url: "https://flets.com/news_release/info_m220426.html", checkedDate: "2026-12-18" },
    { id: "e-lineup", label: "NTT東日本 法人向け フレッツ光 品目の一覧（公式）", url: "https://business.ntt-east.co.jp/service/flets-hikari/lb_list_next.html", checkedDate: "2026-12-18" },
    { id: "e-office", label: "NTT東日本 法人向け フレッツ光 オフィスタイプ 料金（公式）", url: "https://business.ntt-east.co.jp/service/flets-hikari/charge.html", checkedDate: "2026-12-18" },
    { id: "e-biz", label: "NTT東日本 フレッツ 光ネクスト ビジネスタイプ 料金（公式）", url: "https://business.ntt-east.co.jp/service/flets-business/", checkedDate: "2026-12-18" },
    { id: "e-prio", label: "NTT東日本 フレッツ 光ネクスト プライオ 料金（公式）", url: "https://business.ntt-east.co.jp/service/prio/fee.html", checkedDate: "2026-12-18" },
    { id: "w-price", label: "NTT西日本 フレッツ光 料金（月額・契約料・工事費）（公式）", url: "https://flets-w.com/price/", checkedDate: "2026-12-18" },
    { id: "w-next", label: "NTT西日本 フレッツ 光ネクスト 品目と料金（公式）", url: "https://flets-w.com/service/next/", checkedDate: "2026-12-18" },
    { id: "w-cross", label: "NTT西日本 フレッツ 光クロス 料金（公式）", url: "https://flets-w.com/service/cross/price/", checkedDate: "2026-12-18" },
    { id: "w-hajime", label: "NTT西日本 光はじめ割ネクスト（料金サービス・受付終了）（公式）", url: "https://flets-w.com/limited/hajimenext/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "ntt-east",
      "name": "NTT東日本 フレッツ光",
      "plans": [
        {
          "id": "e-cross",
          "name": "フレッツ 光クロス（戸建て・集合住宅）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線だけ）",
              "yen": 6050,
              "sourceIds": [
                "e-cross",
                "e-plan"
              ]
            }
          ],
          "note": "最大概ね10Gbps。戸建て・集合住宅とも同じ額。新規のクロス月額割（法人向けページでは開始から12か月770円引き）は期間限定なので入れていない。ルーターのレンタルは任意で550円",
          "sourceIds": [
            "e-cross",
            "e-plan"
          ]
        },
        {
          "id": "e-family-giga",
          "name": "フレッツ 光ネクスト ファミリー・ギガラインタイプ",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-16",
            "planId": "east"
          },
          "sourceIds": [
            "e-next"
          ]
        },
        {
          "id": "e-family-hs",
          "name": "フレッツ 光ネクスト ファミリー・ハイスピードタイプ",
          "segment": "both",
          "status": "open",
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
          "note": "受信最大概ね200Mbps",
          "sourceIds": [
            "e-next"
          ]
        },
        {
          "id": "e-family",
          "name": "フレッツ 光ネクスト ファミリータイプ",
          "segment": "both",
          "status": "open",
          "reason": "公式ページで額がハイスピードタイプと共通の表示のように見えるが、ファミリータイプの額としてはっきり読み取れなかったため金額を入れていない",
          "sourceIds": [
            "e-next",
            "e-lineup"
          ]
        },
        {
          "id": "e-mn-giga-plan2",
          "name": "フレッツ 光ネクスト マンション・ギガラインタイプ プラン2（16契約以上見込める）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-9",
            "planId": "east-plan2"
          },
          "sourceIds": [
            "e-mn"
          ]
        },
        {
          "id": "e-mn-giga-plan1",
          "name": "フレッツ 光ネクスト マンション・ギガラインタイプ プラン1（8契約以上見込める）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-9",
            "planId": "east-plan1"
          },
          "sourceIds": [
            "e-mn"
          ]
        },
        {
          "id": "e-mn-giga-mini",
          "name": "フレッツ 光ネクスト マンション・ギガラインタイプ ミニ（4契約以上見込める）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-9",
            "planId": "east-mini"
          },
          "sourceIds": [
            "e-mn"
          ]
        },
        {
          "id": "e-mn-hs-plan2",
          "name": "フレッツ 光ネクスト マンション・ハイスピードタイプ／マンションタイプ プラン2（16契約以上見込める）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線だけ）",
              "yen": 3355,
              "sourceIds": [
                "e-mn"
              ]
            }
          ],
          "note": "公式ページでギガラインタイプと同じ額の表",
          "sourceIds": [
            "e-mn"
          ]
        },
        {
          "id": "e-mn-hs-plan1",
          "name": "フレッツ 光ネクスト マンション・ハイスピードタイプ／マンションタイプ プラン1（8契約以上見込める）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線だけ）",
              "yen": 3795,
              "sourceIds": [
                "e-mn"
              ]
            }
          ],
          "note": "公式ページでギガラインタイプと同じ額の表",
          "sourceIds": [
            "e-mn"
          ]
        },
        {
          "id": "e-mn-hs-mini",
          "name": "フレッツ 光ネクスト マンション・ハイスピードタイプ／マンションタイプ ミニ（4契約以上見込める）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線だけ）",
              "yen": 4455,
              "sourceIds": [
                "e-mn"
              ]
            }
          ],
          "note": "公式ページでギガラインタイプと同じ額の表",
          "sourceIds": [
            "e-mn"
          ]
        },
        {
          "id": "e-giga-smart-family",
          "name": "フレッツ 光ネクスト ギガファミリー・スマートタイプ",
          "segment": "both",
          "status": "closed",
          "reason": "2022年5月11日に新規申込受付を停止（公式）。今の契約者の月額は公式ページに載っておらず確かめられない",
          "sourceIds": [
            "e-smart",
            "e-lineup"
          ]
        },
        {
          "id": "e-giga-smart-mansion",
          "name": "フレッツ 光ネクスト ギガマンション・スマートタイプ（プラン2・プラン1・ミニ）",
          "segment": "both",
          "status": "closed",
          "reason": "2022年5月11日に新規申込受付を停止（公式）。今の契約者の月額は公式ページに載っておらず確かめられない",
          "sourceIds": [
            "e-smart",
            "e-lineup"
          ]
        },
        {
          "id": "e-office-cross-std",
          "name": "フレッツ 光クロス オフィスタイプ（戸建て・集合住宅）（スタンダード・24時間サポート）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 9350,
              "sourceIds": [
                "e-office"
              ]
            }
          ],
          "note": "クロス月額割（開始から12か月770円引き）は期間限定なので入れていない",
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-cross-light",
          "name": "フレッツ 光クロス オフィスタイプ（戸建て・集合住宅）（ライト・7〜22時サポート）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 8140,
              "sourceIds": [
                "e-office"
              ]
            }
          ],
          "note": "クロス月額割（開始から12か月770円引き）は期間限定なので入れていない",
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-family-std",
          "name": "フレッツ 光ネクスト オフィスタイプ・ファミリー（スタンダード・24時間サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-family-light",
          "name": "フレッツ 光ネクスト オフィスタイプ・ファミリー（ライト・7〜22時サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-mn-plan2-std",
          "name": "フレッツ 光ネクスト オフィスタイプ・マンション プラン2（16契約以上見込める）（スタンダード・24時間サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-mn-plan2-light",
          "name": "フレッツ 光ネクスト オフィスタイプ・マンション プラン2（16契約以上見込める）（ライト・7〜22時サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-mn-plan1-std",
          "name": "フレッツ 光ネクスト オフィスタイプ・マンション プラン1（8契約以上見込める）（スタンダード・24時間サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-mn-plan1-light",
          "name": "フレッツ 光ネクスト オフィスタイプ・マンション プラン1（8契約以上見込める）（ライト・7〜22時サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-mn-mini-std",
          "name": "フレッツ 光ネクスト オフィスタイプ・マンション ミニ（4契約以上見込める）（スタンダード・24時間サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-office-mn-mini-light",
          "name": "フレッツ 光ネクスト オフィスタイプ・マンション ミニ（4契約以上見込める）（ライト・7〜22時サポート）",
          "segment": "biz",
          "status": "open",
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
          "sourceIds": [
            "e-office"
          ]
        },
        {
          "id": "e-business",
          "name": "フレッツ 光ネクスト ビジネスタイプ",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 45210,
              "sourceIds": [
                "e-biz"
              ]
            }
          ],
          "note": "最大概ね1Gbps・企業等の法人向け",
          "sourceIds": [
            "e-biz"
          ]
        },
        {
          "id": "e-prio10",
          "name": "フレッツ 光ネクスト プライオ10",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 45210,
              "sourceIds": [
                "e-prio"
              ]
            }
          ],
          "note": "10Mbpsの帯域優先。ルーターのレンタルは別",
          "sourceIds": [
            "e-prio"
          ]
        },
        {
          "id": "e-prio1",
          "name": "フレッツ 光ネクスト プライオ1",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 22000,
              "sourceIds": [
                "e-prio"
              ]
            }
          ],
          "note": "1Mbpsの帯域優先。ルーターのレンタルは別",
          "sourceIds": [
            "e-prio"
          ]
        }
      ]
    },
    {
      "id": "ntt-west",
      "name": "NTT西日本 フレッツ光",
      "plans": [
        {
          "id": "w-cross",
          "name": "フレッツ 光クロス（割引なし）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 6930,
              "sourceIds": [
                "w-cross"
              ]
            }
          ],
          "note": "戸建て・集合住宅の区別の記載なし。ルーターのレンタルは任意で550円",
          "sourceIds": [
            "w-cross"
          ]
        },
        {
          "id": "w-cross-hajime-12",
          "name": "フレッツ 光クロス 光はじめ割クロス（1・2年目）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（光はじめ割クロス・1・2年目）",
              "yen": 4180,
              "sourceIds": [
                "w-cross"
              ]
            }
          ],
          "note": "申し込みが要る割引。3年目からは5,720円。割引の満了月とその翌月・翌々月以外の解約は4,180円",
          "sourceIds": [
            "w-cross"
          ]
        },
        {
          "id": "w-cross-hajime-3",
          "name": "フレッツ 光クロス 光はじめ割クロス（3年目以降）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（光はじめ割クロス・3年目以降）",
              "yen": 5720,
              "sourceIds": [
                "w-cross"
              ]
            }
          ],
          "note": "1・2年目は4,180円",
          "sourceIds": [
            "w-cross"
          ]
        },
        {
          "id": "w-family-hayabusa",
          "name": "フレッツ 光ネクスト ファミリー・スーパーハイスピードタイプ 隼",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-16",
            "planId": "west"
          },
          "sourceIds": [
            "w-price",
            "w-next"
          ]
        },
        {
          "id": "w-family-hs",
          "name": "フレッツ 光ネクスト ファミリー・ハイスピードタイプ",
          "segment": "both",
          "status": "open",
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
          "note": "最大200Mbps",
          "sourceIds": [
            "w-next"
          ]
        },
        {
          "id": "w-family",
          "name": "フレッツ 光ネクスト ファミリータイプ",
          "segment": "both",
          "status": "open",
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
          "note": "最大100Mbps",
          "sourceIds": [
            "w-next"
          ]
        },
        {
          "id": "w-mn-hayabusa-plan2",
          "name": "フレッツ 光ネクスト マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）プラン2（16契約以上見込める）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-9",
            "planId": "west-plan2"
          },
          "sourceIds": [
            "w-price"
          ]
        },
        {
          "id": "w-mn-hayabusa-plan1",
          "name": "フレッツ 光ネクスト マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）プラン1（8契約以上見込める）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-9",
            "planId": "west-plan1"
          },
          "sourceIds": [
            "w-price"
          ]
        },
        {
          "id": "w-mn-hayabusa-mini",
          "name": "フレッツ 光ネクスト マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）ミニ（6契約以上見込める）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-9",
            "planId": "west-mini"
          },
          "sourceIds": [
            "w-price"
          ]
        },
        {
          "id": "w-mn-hs-plan2",
          "name": "フレッツ 光ネクスト マンション・ハイスピードタイプ／マンションタイプ（ひかり配線方式・VDSL方式） プラン2",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 3520,
              "sourceIds": [
                "w-next",
                "w-hajime"
              ]
            }
          ],
          "note": "隼と同じ額（光はじめ割ネクストの「割引なし」の額の表で、隼・ハイスピード・マンションタイプが同じ行）",
          "sourceIds": [
            "w-next",
            "w-hajime"
          ]
        },
        {
          "id": "w-mn-hs-plan1",
          "name": "フレッツ 光ネクスト マンション・ハイスピードタイプ／マンションタイプ（ひかり配線方式・VDSL方式） プラン1",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 4070,
              "sourceIds": [
                "w-next",
                "w-hajime"
              ]
            }
          ],
          "note": "隼と同じ額（光はじめ割ネクストの「割引なし」の額の表で、隼・ハイスピード・マンションタイプが同じ行）",
          "sourceIds": [
            "w-next",
            "w-hajime"
          ]
        },
        {
          "id": "w-mn-hs-mini",
          "name": "フレッツ 光ネクスト マンション・ハイスピードタイプ／マンションタイプ（ひかり配線方式・VDSL方式） ミニ",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 4950,
              "sourceIds": [
                "w-next",
                "w-hajime"
              ]
            }
          ],
          "note": "隼と同じ額（光はじめ割ネクストの「割引なし」の額の表で、隼・ハイスピード・マンションタイプが同じ行）",
          "sourceIds": [
            "w-next",
            "w-hajime"
          ]
        },
        {
          "id": "w-mn-lan-plan2",
          "name": "フレッツ 光ネクスト マンションタイプ（LAN方式） プラン2",
          "segment": "both",
          "status": "open",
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
          "note": "最大100Mbps",
          "sourceIds": [
            "w-price",
            "w-next"
          ]
        },
        {
          "id": "w-mn-lan-plan1",
          "name": "フレッツ 光ネクスト マンションタイプ（LAN方式） プラン1",
          "segment": "both",
          "status": "open",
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
          "note": "最大100Mbps",
          "sourceIds": [
            "w-price",
            "w-next"
          ]
        },
        {
          "id": "w-mn-lan-mini",
          "name": "フレッツ 光ネクスト マンションタイプ（LAN方式） ミニ",
          "segment": "both",
          "status": "open",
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
          "note": "最大100Mbps",
          "sourceIds": [
            "w-price",
            "w-next"
          ]
        },
        {
          "id": "w-hajimenext-family",
          "name": "光はじめ割ネクスト ファミリー・スーパーハイスピードタイプ 隼（割引中・1〜24か月目）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（光はじめ割ネクスト適用・回線だけ）",
              "yen": 4730,
              "sourceIds": [
                "w-hajime"
              ]
            }
          ],
          "note": "2026年9月30日に新規受付終了。受付終了前に申し込んだ人は24か月目の末日まで割引が続き、そのあとは5,940円（割引額1,210円）。24か月目の末日より前の解約は4,400円",
          "sourceIds": [
            "w-hajime"
          ]
        },
        {
          "id": "w-hajimenext-mn-plan2",
          "name": "光はじめ割ネクスト マンション（隼／ハイスピード／マンションタイプ・ひかり配線・VDSL）プラン2（割引中・1〜24か月目）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（光はじめ割ネクスト適用・回線だけ）",
              "yen": 3135,
              "sourceIds": [
                "w-hajime"
              ]
            }
          ],
          "note": "2026年9月30日に新規受付終了。24か月目の末日まで割引が続き、そのあとは3,520円。24か月目の末日より前の解約は2,200円",
          "sourceIds": [
            "w-hajime"
          ]
        },
        {
          "id": "w-hajimenext-mn-plan1",
          "name": "光はじめ割ネクスト マンション（隼／ハイスピード／マンションタイプ・ひかり配線・VDSL）プラン1（割引中・1〜24か月目）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（光はじめ割ネクスト適用・回線だけ）",
              "yen": 3575,
              "sourceIds": [
                "w-hajime"
              ]
            }
          ],
          "note": "2026年9月30日に新規受付終了。24か月目の末日まで割引が続き、そのあとは4,070円。24か月目の末日より前の解約は2,200円",
          "sourceIds": [
            "w-hajime"
          ]
        },
        {
          "id": "w-hajimenext-mn-mini",
          "name": "光はじめ割ネクスト マンション（隼／ハイスピード／マンションタイプ・ひかり配線・VDSL）ミニ（割引中・1〜24か月目）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（光はじめ割ネクスト適用・回線だけ）",
              "yen": 4345,
              "sourceIds": [
                "w-hajime"
              ]
            }
          ],
          "note": "2026年9月30日に新規受付終了。24か月目の末日まで割引が続き、そのあとは4,950円。24か月目の末日より前の解約は2,200円",
          "sourceIds": [
            "w-hajime"
          ]
        },
        {
          "id": "w-hajime-old",
          "name": "光はじめ割（料金サービス）",
          "segment": "both",
          "status": "closed",
          "reason": "2024年10月31日に新規受付終了、2025年2月から順に契約が終わっている（公式）。今の割引後の額を公式で確かめていない",
          "sourceIds": [
            "w-next"
          ]
        },
        {
          "id": "w-business",
          "name": "フレッツ 光ネクスト ビジネスタイプ",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（回線だけ）",
              "yen": 45210,
              "sourceIds": [
                "w-price"
              ]
            }
          ],
          "sourceIds": [
            "w-price"
          ]
        }
      ]
    }
  ],
};

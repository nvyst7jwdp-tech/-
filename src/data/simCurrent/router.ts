// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "router",
  sources: [
    { id: "dcm-h5g", label: "NTTドコモ home 5G プラン（公式）", url: "https://www.docomo.ne.jp/home_5g/charge/", checkedDate: "2026-12-18" },
    { id: "dcm-hr02", label: "NTTドコモ home 5G HR02（公式）", url: "https://www.docomo.ne.jp/home_5g/hr02/", checkedDate: "2026-12-18" },
    { id: "uq-plan", label: "UQ WiMAX 料金プラン（公式）", url: "https://www.uqwimax.jp/wimax/plan/", checkedDate: "2026-12-18" },
    { id: "uq-plus-s", label: "UQ WiMAX ギガ放題プラスS（公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai_plus_s/", checkedDate: "2026-12-18" },
    { id: "uq-plus2", label: "UQ WiMAX ギガ放題プラス ホームルータープラン／モバイルルータープラン（公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai_plus2/", checkedDate: "2026-12-18" },
    { id: "uq-plus", label: "UQ WiMAX ギガ放題プラス（新規受付終了・公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai_plus/", checkedDate: "2026-12-18" },
    { id: "uq-giga", label: "UQ WiMAX ギガ放題（新規受付終了・公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai/", checkedDate: "2026-12-18" },
    { id: "uq-2015", label: "UQ WiMAX UQ Flatツープラス ギガ放題（新規受付終了・公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai_2015/", checkedDate: "2026-12-18" },
    { id: "uq-2plus", label: "UQ WiMAX UQ Flatツープラス（新規受付終了・公式）", url: "https://www.uqwimax.jp/wimax/plan/2plus/", checkedDate: "2026-12-18" },
    { id: "au-hr5g", label: "au ホームルータープラン 5G（公式）", url: "https://www.au.com/mobile/charge/data/plan/homerouterplan-5g/", checkedDate: "2026-12-18" },
    { id: "au-router", label: "au モバイルルータープラン／ホームルータープラン（公式）", url: "https://www.au.com/mobile/charge/data/plan/routerplan/", checkedDate: "2026-12-18" },
    { id: "rk-turbo", label: "楽天モバイル Rakuten Turbo 料金（公式）", url: "https://network.mobile.rakuten.co.jp/internet/turbo/fee/", checkedDate: "2026-12-18" },
    { id: "rk-saikyo", label: "楽天モバイル Rakuten最強プラン（公式）", url: "https://network.mobile.rakuten.co.jp/fee/saikyo-plan/", checkedDate: "2026-12-18" },
    { id: "rk-datatype", label: "楽天モバイル よくある質問「Rakuten最強プラン」と「Rakuten最強プラン(データタイプ)」の違い（公式）", url: "https://network.mobile.rakuten.co.jp/faq/detail/10000812/", checkedDate: "2026-12-18" },
    { id: "rk-pocket5g", label: "楽天モバイル Rakuten WiFi Pocket 5G（公式）", url: "https://network.mobile.rakuten.co.jp/product/internet/rakuten-wifi-pocket-5g/", checkedDate: "2026-12-18" },
    { id: "sb-air", label: "SoftBank Air 料金（公式）", url: "https://www.softbank.jp/internet/air/price/", checkedDate: "2026-12-18" },
    { id: "commufa", label: "コミュファじたくWi-Fi by au 5G（コミュファ光 公式）", url: "https://www.commufa.jp/services/information_jitakuwifi/", checkedDate: "2026-12-18" },
    { id: "biglobe-wimax", label: "BIGLOBE WiMAX（公式）", url: "https://join.biglobe.ne.jp/mobile/wimax/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "docomo",
      "name": "NTTドコモ（home 5G）",
      "plans": [
        {
          "id": "home5g",
          "name": "home 5G プラン",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（home 5G プラン）",
              "yen": 5280,
              "sourceIds": [
                "dcm-h5g"
              ]
            }
          ],
          "note": "端末（HR02）は別に買う。販売価格73,260円（2025年5月12日以降のドコモオンラインショップ）に、月々サポート（1か月目1,585円・2〜48か月目1,525円引き、合計73,260円）が付く。分割の回数・月額は公式ページに書かれていないので lines に入れていない。home 5G セット割（スマホの料金から最大1,210円／月引き。額はスマホのプランで違う）は入れていない。契約事務手数料4,950円（ドコモオンラインショップは無料）",
          "sourceIds": [
            "dcm-h5g",
            "dcm-hr02"
          ]
        },
        {
          "id": "home5g-biz",
          "name": "home 5G プラン（法人・NTTドコモビジネス）",
          "segment": "biz",
          "status": "open",
          "reason": "法人向けの料金ページ（ntt.com）が2回とも開けず（403）、金額を公式で確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "softbank",
      "name": "ソフトバンク（SoftBank Air）",
      "plans": [
        {
          "id": "air-buy48",
          "name": "SoftBank Air（Airターミナル6を買う・48回払い）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-15",
            "planId": "buy48"
          },
          "sourceIds": [
            "sb-air"
          ]
        },
        {
          "id": "air-rental",
          "name": "SoftBank Air（Airターミナル レンタル）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-15",
            "planId": "rental"
          },
          "sourceIds": [
            "sb-air"
          ]
        },
        {
          "id": "air-biz",
          "name": "SoftBank Air（法人）",
          "segment": "biz",
          "status": "open",
          "reason": "softbank.jp/biz に法人向けの料金ページが見つからず、金額を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "uq",
      "name": "UQ WiMAX（KDDI）",
      "plans": [
        {
          "id": "plus-s",
          "name": "ギガ放題プラスS（5G SA対応）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（割引前）",
              "yen": 5280,
              "sourceIds": [
                "uq-plus-s"
              ]
            }
          ],
          "note": "WiMAX +5G割（13か月間682円引き）は期間限定なので入れていない。端末代は別（公式のプランのページに金額なし）。auスマートバリュー（スマホ1回線1,100円・U18バリュープランは550円）・自宅セット割（UQ mobile のプランで658〜1,100円）はスマホの料金から引かれるので入れていない。登録料3,300円",
          "sourceIds": [
            "uq-plus-s",
            "uq-plan"
          ]
        },
        {
          "id": "plus2",
          "name": "ギガ放題プラス ホームルータープラン／モバイルルータープラン",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（割引前）",
              "yen": 5280,
              "sourceIds": [
                "uq-plus2"
              ]
            }
          ],
          "note": "公式の料金プランの一覧で新規受付終了の欄には入っていない。WiMAX +5G割（13か月間682円引き）は期間限定なので入れていない。2022年3月31日までの2年自動更新ありの契約は、更新の期間以外の解約で1,100円",
          "sourceIds": [
            "uq-plus2",
            "uq-plan"
          ]
        },
        {
          "id": "plus-2y",
          "name": "ギガ放題プラス（2年自動更新あり）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 5148,
              "sourceIds": [
                "uq-plus"
              ]
            }
          ],
          "note": "2023年5月31日に新規受付終了（料金プランの一覧）。契約中の人の今の額",
          "sourceIds": [
            "uq-plus",
            "uq-plan"
          ]
        },
        {
          "id": "plus-free",
          "name": "ギガ放題プラス（期間条件なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 5335,
              "sourceIds": [
                "uq-plus"
              ]
            }
          ],
          "note": "2年自動更新なしも課金開始から26か月目以降はこの額",
          "sourceIds": [
            "uq-plus",
            "uq-plan"
          ]
        },
        {
          "id": "giga-2y",
          "name": "ギガ放題（2年自動更新あり）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 4598,
              "sourceIds": [
                "uq-giga"
              ]
            }
          ],
          "note": "WiMAX 2+。2022年3月31日に新規受付終了。契約中の人は続けて使える",
          "sourceIds": [
            "uq-giga"
          ]
        },
        {
          "id": "giga-free",
          "name": "ギガ放題（期間条件なし・自動更新なしの26か月目以降）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 4785,
              "sourceIds": [
                "uq-giga"
              ]
            }
          ],
          "note": "WiMAX 2+。2022年3月31日に新規受付終了",
          "sourceIds": [
            "uq-giga"
          ]
        },
        {
          "id": "flat2plus-giga",
          "name": "UQ Flatツープラス ギガ放題（3年／2年）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 4818,
              "sourceIds": [
                "uq-2015"
              ]
            }
          ],
          "note": "WiMAX 2+。2019年9月30日に新規受付終了",
          "sourceIds": [
            "uq-2015"
          ]
        },
        {
          "id": "flat2plus",
          "name": "UQ Flatツープラス（4年／3年／2年）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 4065,
              "sourceIds": [
                "uq-2plus"
              ]
            }
          ],
          "note": "WiMAX 2+（月のデータ量に上限があるプラン）。2019年9月30日に新規受付終了",
          "sourceIds": [
            "uq-2plus"
          ]
        }
      ]
    },
    {
      "id": "au",
      "name": "au（KDDI）のホームルーター・モバイルルーター",
      "plans": [
        {
          "id": "hr5g",
          "name": "ホームルータープラン 5G",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（割引前）",
              "yen": 5500,
              "sourceIds": [
                "au-hr5g"
              ]
            }
          ],
          "note": "5Gルーター割（13か月間550円引き）は期間限定なので入れていない。端末（Speed Wi-Fi HOME 5G L13 など）の代金は公式のプランのページに書かれていない",
          "sourceIds": [
            "au-hr5g"
          ]
        },
        {
          "id": "router",
          "name": "モバイルルータープラン／ホームルータープラン（WiMAX）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 5051,
              "sourceIds": [
                "au-router"
              ]
            }
          ],
          "note": "税抜4,592円（公式に税込5,051円の記載）。ハイスピードプラスエリアモードを使った月だけ1,105円が足される（入れていない）。2年契約N（2022年3月31日に新規受付終了）・au PAY カードお支払い割は187円引き（入れていない）",
          "sourceIds": [
            "au-router"
          ]
        },
        {
          "id": "au-biz",
          "name": "au の法人向けホームルーター・モバイルルーター",
          "segment": "biz",
          "status": "open",
          "reason": "KDDI の法人向けの料金ページが見つからず、金額を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "wimax-mvno",
      "name": "各社の WiMAX +5G（プロバイダ）",
      "plans": [
        {
          "id": "biglobe",
          "name": "BIGLOBE WiMAX ギガ放題プラスS",
          "segment": "home",
          "status": "open",
          "reason": "公式ページに月額5,258円（25か月目以降）・ルーター36回払い924円とあるが、税込か税抜かの記載がページに無く確かめられなかったので金額を入れていない",
          "sourceIds": [
            "biglobe-wimax"
          ]
        },
        {
          "id": "gmo",
          "name": "GMOとくとくBB WiMAX",
          "segment": "home",
          "status": "open",
          "reason": "公式ページ・料金のPDFが2回とも開けず（403）、金額を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "rakuten",
      "name": "楽天モバイル（Rakuten Turbo・Wi-Fiルーター）",
      "plans": [
        {
          "id": "turbo-48",
          "name": "Rakuten Turbo（端末48回払い）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "プラン料金",
              "yen": 4840,
              "sourceIds": [
                "rk-turbo"
              ]
            },
            {
              "kind": "fixed",
              "label": "Rakuten Turbo 5G 端末代（48回払い）",
              "yen": 866,
              "sourceIds": [
                "rk-turbo"
              ]
            }
          ],
          "note": "端末代48回払い（初回は878円。48回払いは楽天カードだけ）。24回払いは1,732円、一括は41,580円。契約事務手数料3,300円",
          "sourceIds": [
            "rk-turbo"
          ]
        },
        {
          "id": "turbo",
          "name": "Rakuten Turbo（端末の支払いなし・済み）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "プラン料金",
              "yen": 4840,
              "sourceIds": [
                "rk-turbo"
              ]
            }
          ],
          "note": "端末を一括で買った・分割が終わったとき",
          "sourceIds": [
            "rk-turbo"
          ]
        },
        {
          "id": "saikyo-max",
          "name": "Rakuten最強プラン（データタイプ含む・20GB超）でWi-Fiルーター",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "プラン料金（20GB超）",
              "yen": 3278,
              "sourceIds": [
                "rk-saikyo"
              ]
            }
          ],
          "note": "使った量で額が変わる（3GBまで1,078円・20GBまで2,178円・20GB超3,278円。最強家族割で各110円安い）。データタイプも料金は同じ（よくある質問）。ルーター（Rakuten WiFi Pocket 5G）は48回払い520円（初回550円・楽天カードだけ）・24回払い1,041円・一括24,990円で、ここには入れていない",
          "sourceIds": [
            "rk-saikyo",
            "rk-datatype",
            "rk-pocket5g"
          ]
        },
        {
          "id": "saikyo-20",
          "name": "Rakuten最強プラン（3GB超〜20GB）でWi-Fiルーター",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "プラン料金（3GB超〜20GB）",
              "yen": 2178,
              "sourceIds": [
                "rk-saikyo"
              ]
            }
          ],
          "note": "使った量で額が変わる。ルーター代は入れていない",
          "sourceIds": [
            "rk-saikyo",
            "rk-datatype"
          ]
        },
        {
          "id": "saikyo-3",
          "name": "Rakuten最強プラン（3GBまで）でWi-Fiルーター",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "プラン料金（3GBまで）",
              "yen": 1078,
              "sourceIds": [
                "rk-saikyo"
              ]
            }
          ],
          "note": "使った量で額が変わる。ルーター代は入れていない",
          "sourceIds": [
            "rk-saikyo",
            "rk-datatype"
          ]
        }
      ]
    },
    {
      "id": "commufa",
      "name": "コミュファ光（コミュファじたくWi-Fi by au 5G）",
      "plans": [
        {
          "id": "auto",
          "name": "コミュファじたくWi-Fi by au 5G（自動更新あり）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-19",
            "planId": "auto"
          },
          "sourceIds": [
            "commufa"
          ]
        },
        {
          "id": "free",
          "name": "コミュファじたくWi-Fi by au 5G（自動更新なし）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-19",
            "planId": "free"
          },
          "sourceIds": [
            "commufa"
          ]
        }
      ]
    },
    {
      "id": "gofi",
      "name": "Go-Fi（株式会社TERAS・ポケット型）",
      "plans": [
        {
          "id": "20gb",
          "name": "Go-Fi 20GB（Air2・3年契約）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-13",
            "planId": "20gb"
          },
          "sourceIds": []
        },
        {
          "id": "100gb",
          "name": "Go-Fi 100GB（Air2・3年契約）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-13",
            "planId": "100gb"
          },
          "sourceIds": []
        }
      ]
    }
  ],
};

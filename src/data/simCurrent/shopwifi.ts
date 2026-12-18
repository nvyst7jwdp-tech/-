// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "shopwifi",
  sources: [
    { id: "gigaraku", label: "NTT東日本 ギガらくWi-Fi 料金（公式）", url: "https://business.ntt-east.co.jp/service/gigarakuwifi/fee.html", checkedDate: "2026-12-18" },
    { id: "uspot", label: "USEN NETWORKS U-SPOT biz（公式）", url: "https://usen-networks.ne.jp/spot/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "ntt-east",
      "name": "NTT東日本（ギガらくWi-Fi）",
      "plans": [
        {
          "id": "hi7",
          "name": "ギガらくWi-Fi ハイエンド7プラン（Wi-Fi7）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 4950,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 4950,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "最低利用期間24か月・中途解約金11,000円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "hi6",
          "name": "ギガらくWi-Fi ハイエンド6プラン（Wi-Fi6）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 4180,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 4180,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "最低利用期間24か月・中途解約金11,000円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "lite6",
          "name": "ギガらくWi-Fi ライト6プラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 2200,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 2200,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "最低利用期間24か月・中途解約金5,500円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "ex5",
          "name": "ギガらくWi-Fi ハイエンドExプラン 5年タイプ（屋外利用対応）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 6050,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 6050,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "最低利用期間24か月・中途解約金は残りの月数×3,740円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "ex2",
          "name": "ギガらくWi-Fi ハイエンドExプラン 2年タイプ（屋外利用対応）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 9350,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 9350,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "最低利用期間24か月・中途解約金は残りの月数×9,350円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "hi",
          "name": "ギガらくWi-Fi ハイエンドプラン",
          "segment": "biz",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 3630,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 3630,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "2025年5月30日に新規販売終了。最低利用期間24か月・中途解約金11,000円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "lite",
          "name": "ギガらくWi-Fi ライトプラン",
          "segment": "biz",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 2200,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 2200,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "2025年5月30日に新規販売終了。最低利用期間24か月・中途解約金5,500円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        },
        {
          "id": "basic",
          "name": "ギガらくWi-Fi ベーシックプラン",
          "segment": "biz",
          "status": "closed",
          "lines": [
            {
              "kind": "fixed",
              "label": "アクセスポイント1台目（月額）",
              "yen": 3278,
              "sourceIds": [
                "gigaraku"
              ]
            },
            {
              "kind": "per",
              "label": "2台目からのアクセスポイント（子機の台数として入れる）",
              "input": "sub",
              "yen": 3278,
              "sourceIds": [
                "gigaraku"
              ]
            }
          ],
          "note": "2021年3月31日に新規販売終了。中途解約金は残りの月数×3,278円。月額はアクセスポイント1台ごと。フレッツ光などの回線とプロバイダの契約が別に要る（入れていない）。インターネットにつながる環境があれば初期費用は不要、NTT東日本が設置・配線工事をするときは別に費用（額は別ページ・入れていない）",
          "sourceIds": [
            "gigaraku"
          ]
        }
      ]
    },
    {
      "id": "ntt-west",
      "name": "NTT西日本（ギガらくWi-Fi など）",
      "plans": [
        {
          "id": "gigaraku-west",
          "name": "ギガらくWi-Fi（NTT西日本）",
          "segment": "biz",
          "status": "open",
          "reason": "NTT西日本の公式ページが移転先で404になり、料金を確かめられなかった（NTT東日本の額と同じかは分からないので使っていない）",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "usen",
      "name": "USEN NETWORKS（U-SPOT biz）",
      "plans": [
        {
          "id": "uspot",
          "name": "U-SPOT biz（2026年12月15日以降の申し込み）",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-3",
            "planId": "base"
          },
          "sourceIds": [
            "uspot"
          ]
        },
        {
          "id": "uspot-old",
          "name": "U-SPOT biz（2026年12月14日までの申し込み）",
          "segment": "biz",
          "status": "closed",
          "reason": "公式ページには2026年12月14日以前の申し込みの人向けの約款・重要事項説明書があるだけで、その料金の額をページで確かめられなかった",
          "sourceIds": [
            "uspot"
          ]
        }
      ]
    },
    {
      "id": "softbank",
      "name": "ソフトバンク（店舗向けフリーWi-Fi）",
      "plans": [
        {
          "id": "simple-free",
          "name": "シンプルフリーWi-Fi・店舗／オフィス向けフリーWi-Fi",
          "segment": "biz",
          "status": "open",
          "reason": "公式ページに月額の記載がなく、問い合わせ・見積もりの案内",
          "sourceIds": []
        },
        {
          "id": "local-auth",
          "name": "ローカル認証Wi-Fi",
          "segment": "biz",
          "status": "open",
          "reason": "公式に個別見積もり（営業担当へ問い合わせ）",
          "sourceIds": []
        }
      ]
    }
  ],
  notes: [
    "ギガらくWi-Fi は光回線とプロバイダが別にかかります（U-SPOT biz は親機にプロバイダがつきます）。くらべるときはこの違いに注意してください。"
  ],
};

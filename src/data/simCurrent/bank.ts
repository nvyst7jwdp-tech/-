// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "bank",
  sources: [
    { id: "mufgfee", label: "三菱UFJ銀行 振込手数料（公式）", url: "https://www.bk.mufg.jp/tesuuryou/furikomi.html", checkedDate: "2026-12-18" },
    { id: "mufgbiz", label: "三菱UFJ銀行 BizSTATION ご利用料金（公式）", url: "https://www.bk.mufg.jp/houjin/mufgbiz/biz/servicein/ryoukin.html", checkedDate: "2026-12-18" },
    { id: "bizmo", label: "三菱UFJ銀行 法人口座 BizMO（公式）", url: "https://www.bk.mufg.jp/houjin/lp/bizmo_marketing/index.html", checkedDate: "2026-12-18" },
    { id: "trunk", label: "三井住友銀行 法人口座 Trunk（公式）", url: "https://www.smbc.co.jp/hojin/kouza/", checkedDate: "2026-12-18" },
    { id: "smbcfee", label: "三井住友銀行 為替手数料（振込手数料）（公式）", url: "https://www.smbc.co.jp/hojin/fee/furikomi.html", checkedDate: "2026-12-18" },
    { id: "yucho", label: "ゆうちょ銀行 料金（ゆうちょBizダイレクト）（公式）", url: "https://www.jp-bank.japanpost.jp/hojin/smart/bizdirect/hj_smt_bd_ryokin.html", checkedDate: "2026-12-18" },
    { id: "gmo", label: "GMOあおぞらネット銀行 法人口座の開設（公式）", url: "https://gmo-aozora.com/business/", checkedDate: "2026-12-18" },
    { id: "gmofee", label: "GMOあおぞらネット銀行 手数料（公式）", url: "https://gmo-aozora.com/business/contents/fee.html", checkedDate: "2026-12-18" },
    { id: "gmonews", label: "GMOあおぞらネット銀行 2026/04/28 他行宛て振込手数料の引き下げ（公式）", url: "https://gmo-aozora.com/news/2026/20260428-03.html", checkedDate: "2026-12-18" },
    { id: "gmobulk", label: "GMOあおぞらネット銀行 総合振込・一括振込（公式）", url: "https://gmo-aozora.com/business/service/bundle.html", checkedDate: "2026-12-18" },
    { id: "ppb", label: "PayPay銀行（ビジネス）振込手数料（公式）", url: "https://www.paypay-bank.co.jp/business/fee/transfer.html", checkedDate: "2026-12-18" },
    { id: "ppbbulk", label: "PayPay銀行（ビジネス）WEB総振（公式）", url: "https://www.paypay-bank.co.jp/business/payment/transfer-all/index.html", checkedDate: "2026-12-18" },
    { id: "ncb", label: "西日本シティ銀行 NCBビジネスダイレクト 手数料一覧（公式）", url: "https://www.ncbank.co.jp/hojin/business_direct/tesuryou/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "mufg",
      "name": "三菱UFJ銀行",
      "plans": [
        {
          "id": "bizstation",
          "name": "BizSTATION（法人向けインターネットバンキング）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "BizSTATION 基本料金",
              "yen": 1760,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（3万円未満484円）",
              "input": "other",
              "yen": 484,
              "sourceIds": [
                "mufgbiz",
                "mufgfee"
              ]
            },
            {
              "kind": "per",
              "label": "当行あて振込（3万円未満110円）",
              "input": "same",
              "yen": 110,
              "sourceIds": [
                "mufgbiz",
                "mufgfee"
              ]
            }
          ],
          "note": "3万円以上は他行あて660円・当行あて330円。総合振込は別契約（下のプラン）。利用者ID6件目から月220円。新規は最大3か月無料（入れていない）",
          "sourceIds": [
            "mufgbiz",
            "mufgfee"
          ]
        },
        {
          "id": "bizstation-bulk",
          "name": "BizSTATION ＋ 総合／給与振込サービス",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "BizSTATION 基本料金",
              "yen": 1760,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "fixed",
              "label": "総合振込の基本料金",
              "yen": 3300,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（3万円未満484円）",
              "input": "other",
              "yen": 484,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "per",
              "label": "当行あて振込（3万円未満110円）",
              "input": "same",
              "yen": 110,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "per",
              "label": "総合振込の他行あて（3万円未満484円）",
              "input": "bulk",
              "yen": 484,
              "sourceIds": [
                "mufgbiz"
              ]
            }
          ],
          "note": "総合振込の契約料金27,500円（初回）。3万円以上は他行あて660円",
          "sourceIds": [
            "mufgbiz"
          ]
        },
        {
          "id": "bizstation-light",
          "name": "BizSTATION Light",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "契約料金・基本料金（無料）",
              "yen": 0,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（3万円未満484円）",
              "input": "other",
              "yen": 484,
              "sourceIds": [
                "mufgbiz"
              ]
            },
            {
              "kind": "per",
              "label": "当行あて振込（3万円未満110円）",
              "input": "same",
              "yen": 110,
              "sourceIds": [
                "mufgbiz"
              ]
            }
          ],
          "note": "3万円以上は他行あて660円・当行あて330円。総合振込の扱いは料金ページに無く入れていない",
          "sourceIds": [
            "mufgbiz"
          ]
        },
        {
          "id": "bizmo",
          "name": "法人口座 BizMO（ビズモ）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "インターネットバンキング利用料",
              "yen": 0,
              "sourceIds": [
                "bizmo"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（95円）",
              "input": "other",
              "yen": 95,
              "sourceIds": [
                "bizmo"
              ]
            },
            {
              "kind": "per",
              "label": "当行あて振込（0円）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "bizmo"
              ]
            }
          ],
          "note": "本申込は2027年1月26日から（公式）。2027年12月31日まで振込手数料0円のキャンペーン（入れていない）。個人事業主は対象外。1年以上使っていない口座は年1,320円。総合振込の手数料は記載なし",
          "sourceIds": [
            "bizmo"
          ]
        },
        {
          "id": "direct",
          "name": "三菱UFJダイレクト（個人）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "他行あて振込（3万円未満154円）",
              "input": "other",
              "yen": 154,
              "sourceIds": [
                "mufgfee"
              ]
            },
            {
              "kind": "per",
              "label": "当行あて振込（0円）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "mufgfee"
              ]
            }
          ],
          "note": "3万円以上は他行あて220円。口座の維持の費用は確かめていない（入れていない）",
          "sourceIds": [
            "mufgfee"
          ]
        }
      ]
    },
    {
      "id": "smbc",
      "name": "三井住友銀行",
      "plans": [
        {
          "id": "trunk",
          "name": "法人口座 Trunk（トランク）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料・口座維持手数料",
              "yen": 0,
              "sourceIds": [
                "trunk"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（実質100円）",
              "input": "other",
              "yen": 100,
              "sourceIds": [
                "trunk"
              ]
            },
            {
              "kind": "per",
              "label": "三井住友銀行あて振込（0円）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "trunk"
              ]
            }
          ],
          "note": "振込のときは145円を引き落とし、差額45円を翌々月末までに返金（2026年7月28日以降の振込。解約すると返金なし）。個人事業主は対象外。総合振込の手数料は読み取れず入れていない。公式ページの文字が一部読み取れなかった",
          "sourceIds": [
            "trunk"
          ]
        },
        {
          "id": "web21-light",
          "name": "Web21 ライト",
          "segment": "biz",
          "status": "open",
          "reason": "振込手数料は公式の表で他行あて165円（3万円未満）・330円（3万円以上）と読めたが、月の基本料金を公式で確かめられなかった",
          "sourceIds": [
            "smbcfee"
          ]
        }
      ]
    },
    {
      "id": "mizuho",
      "name": "みずほ銀行",
      "plans": [
        {
          "id": "bizweb",
          "name": "みずほビジネスWEB",
          "segment": "biz",
          "status": "open",
          "reason": "みずほ銀行の法人向けページが開けず（403）、料金を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "upsider",
          "name": "UPSIDER BANK by MIZUHO",
          "segment": "biz",
          "status": "open",
          "reason": "みずほ銀行の法人向けページが開けず（403）、料金を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "resona",
      "name": "りそな銀行",
      "plans": [
        {
          "id": "bdirect",
          "name": "りそなビジネスダイレクト",
          "segment": "biz",
          "status": "open",
          "reason": "りそな銀行の手数料ページが開けず（403）、料金を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "bdirect-mini",
          "name": "りそなビジネスダイレクト（Mini）",
          "segment": "biz",
          "status": "open",
          "reason": "りそな銀行の手数料ページが開けず（403）、料金を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "yucho",
      "name": "ゆうちょ銀行",
      "plans": [
        {
          "id": "biz-std",
          "name": "ゆうちょBizダイレクト スタンダードプラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 1100,
              "sourceIds": [
                "yucho"
              ]
            },
            {
              "kind": "per",
              "label": "他金融機関あて振込（165円）",
              "input": "other",
              "yen": 165,
              "sourceIds": [
                "yucho"
              ]
            },
            {
              "kind": "per",
              "label": "ゆうちょ銀行あて振替（電信振替100円）",
              "input": "same",
              "yen": 100,
              "sourceIds": [
                "yucho"
              ]
            },
            {
              "kind": "per",
              "label": "総合振込の他金融機関あて（165円）",
              "input": "bulk",
              "yen": 165,
              "sourceIds": [
                "yucho"
              ]
            }
          ],
          "note": "契約料金5,500円（初回）。振替口座ごとに月額",
          "sourceIds": [
            "yucho"
          ]
        },
        {
          "id": "biz-exp",
          "name": "ゆうちょBizダイレクト エキスパートプラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金",
              "yen": 2200,
              "sourceIds": [
                "yucho"
              ]
            },
            {
              "kind": "per",
              "label": "他金融機関あて振込（165円）",
              "input": "other",
              "yen": 165,
              "sourceIds": [
                "yucho"
              ]
            },
            {
              "kind": "per",
              "label": "ゆうちょ銀行あて振替（電信振替100円）",
              "input": "same",
              "yen": 100,
              "sourceIds": [
                "yucho"
              ]
            },
            {
              "kind": "per",
              "label": "総合振込の他金融機関あて（165円）",
              "input": "bulk",
              "yen": 165,
              "sourceIds": [
                "yucho"
              ]
            }
          ],
          "note": "契約料金11,000円（初回）",
          "sourceIds": [
            "yucho"
          ]
        }
      ]
    },
    {
      "id": "gmoaozora",
      "name": "GMOあおぞらネット銀行",
      "plans": [
        {
          "id": "biz",
          "name": "法人・個人事業主口座",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "口座維持手数料",
              "yen": 0,
              "sourceIds": [
                "gmo"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（130円）",
              "input": "other",
              "yen": 130,
              "sourceIds": [
                "gmo",
                "gmonews"
              ]
            },
            {
              "kind": "per",
              "label": "当社あて振込（無料）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "gmofee"
              ]
            },
            {
              "kind": "per",
              "label": "総合振込の他行あて（100円）",
              "input": "bulk",
              "yen": 100,
              "sourceIds": [
                "gmobulk"
              ]
            }
          ],
          "note": "他行あて130円は2026年5月10日からの額（公式のお知らせ・口座開設ページ）。ただし公式の手数料ページ・総合振込ページは「一律100円」と書いており、公式の中で食い違う（要確認）。総合振込の月額は無料",
          "sourceIds": [
            "gmo",
            "gmonews",
            "gmofee",
            "gmobulk"
          ]
        },
        {
          "id": "biz-tokutoku",
          "name": "法人・個人事業主口座＋振込料金とくとく会員",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "とくとく会員の月額",
              "yen": 500,
              "sourceIds": [
                "gmo"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（とくとく会員121円）",
              "input": "other",
              "yen": 121,
              "sourceIds": [
                "gmo"
              ]
            },
            {
              "kind": "per",
              "label": "当社あて振込（無料）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "gmofee"
              ]
            }
          ],
          "note": "公式の手数料ページは99円と書いており食い違う（要確認）。総合振込はとくとく会員の手数料が当たる（公式）が額が食い違うので入れていない",
          "sourceIds": [
            "gmo",
            "gmofee"
          ]
        }
      ]
    },
    {
      "id": "docomosmtb",
      "name": "ドコモSMTBネット銀行（旧 住信SBIネット銀行）",
      "plans": [
        {
          "id": "hojin",
          "name": "法人口座",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-10-5",
            "planId": "hojin"
          },
          "sourceIds": []
        }
      ]
    },
    {
      "id": "paypaybank",
      "name": "PayPay銀行",
      "plans": [
        {
          "id": "biz",
          "name": "ビジネス用口座",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "他行あて振込（145円）",
              "input": "other",
              "yen": 145,
              "sourceIds": [
                "ppb"
              ]
            },
            {
              "kind": "per",
              "label": "PayPay銀行あて振込（0円）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "ppb"
              ]
            }
          ],
          "note": "2025年5月26日改定後の額。口座維持手数料は確かめたページに無く入れていない。前月末残高3,000万円以上は優遇あり",
          "sourceIds": [
            "ppb"
          ]
        },
        {
          "id": "biz-websoufuri",
          "name": "ビジネス用口座＋WEB総振",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "WEB総振の月額利用料",
              "yen": 1100,
              "sourceIds": [
                "ppbbulk"
              ]
            },
            {
              "kind": "per",
              "label": "他行あて振込（145円）",
              "input": "other",
              "yen": 145,
              "sourceIds": [
                "ppb"
              ]
            },
            {
              "kind": "per",
              "label": "PayPay銀行あて振込（0円）",
              "input": "same",
              "yen": 0,
              "sourceIds": [
                "ppb"
              ]
            },
            {
              "kind": "per",
              "label": "WEB総振の他の金融機関あて（145円）",
              "input": "bulk",
              "yen": 145,
              "sourceIds": [
                "ppbbulk"
              ]
            }
          ],
          "note": "新規申込は申込月と翌月の月額無料（入れていない）",
          "sourceIds": [
            "ppb",
            "ppbbulk"
          ]
        }
      ]
    },
    {
      "id": "rakutenbank",
      "name": "楽天銀行",
      "plans": [
        {
          "id": "biz",
          "name": "法人ビジネス口座",
          "segment": "biz",
          "status": "open",
          "reason": "楽天銀行の手数料ページが開けず（403）、料金を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "fukuoka",
      "name": "福岡銀行",
      "plans": [
        {
          "id": "ib",
          "name": "法人インターネットバンキング",
          "segment": "biz",
          "status": "open",
          "reason": "福岡銀行の法人向けページが開けず（403）、料金を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "ncb",
      "name": "西日本シティ銀行",
      "plans": [
        {
          "id": "free",
          "name": "NCBビジネスダイレクト 月額無料サービス",
          "segment": "biz",
          "status": "open",
          "reason": "NCBビジネスダイレクトの月額基本手数料は公式で確かめた（0円）が、表の他行あての振込手数料が読み取れず入れていない",
          "sourceIds": [
            "ncb"
          ]
        },
        {
          "id": "simple",
          "name": "NCBビジネスダイレクト 簡易サービス",
          "segment": "biz",
          "status": "open",
          "reason": "NCBビジネスダイレクトの月額基本手数料は公式で確かめた（1,430円）が、表の他行あての振込手数料が読み取れず入れていない",
          "sourceIds": [
            "ncb"
          ]
        },
        {
          "id": "full",
          "name": "NCBビジネスダイレクト フルサービス",
          "segment": "biz",
          "status": "open",
          "reason": "NCBビジネスダイレクトの月額基本手数料は公式で確かめた（3,630円）が、表の他行あての振込手数料が読み取れず入れていない",
          "sourceIds": [
            "ncb"
          ]
        }
      ]
    }
  ],
};

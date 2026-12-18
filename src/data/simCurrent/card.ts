// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "card",
  sources: [
    { id: "amexbiz", label: "アメリカン・エキスプレス ビジネス・カード（公式）", url: "https://www.americanexpress.com/ja-jp/business/", checkedDate: "2026-12-18" },
    { id: "amexall", label: "アメリカン・エキスプレス カード一覧（公式）", url: "https://www.americanexpress.com/ja-jp/credit-cards/all-cards/", checkedDate: "2026-12-18" },
    { id: "amexgold", label: "アメリカン・エキスプレス ゴールドカード一覧（公式）", url: "https://www.americanexpress.com/ja-jp/credit-cards/all-cards/compare-gold/", checkedDate: "2026-12-18" },
    { id: "amexgp", label: "アメリカン・エキスプレス ゴールド・プリファード発行開始とゴールド・カード新規受付終了のお知らせ（公式）", url: "https://www.americanexpress.com/jp/index/offers/Topics/2024/gold-preferred-card.html", checkedDate: "2026-12-18" },
    { id: "jcbcorp", label: "JCB 中小企業・個人事業主向け 法人カード比較（公式）", url: "https://www.jcb.co.jp/promotion/ordercard/corp/standard3/index.html", checkedDate: "2026-12-18" },
    { id: "jcbbog", label: "JCB Biz ONE ゴールド（公式）", url: "https://www.jcb.co.jp/promotion/ordercard/corp/bizonegold-h/index.html", checkedDate: "2026-12-18" },
    { id: "jcbgold", label: "JCBゴールド（公式）", url: "https://www.jcb.co.jp/ordercard/kojin_card/gold2.html", checkedDate: "2026-12-18" },
    { id: "jcbext", label: "JCB GOLD EXTAGE（公式）", url: "https://www.jcb.co.jp/promotion/ordercard/extagegold/", checkedDate: "2026-12-18" },
    { id: "saisonbiz", label: "セゾンカード ビジネスカード比較・一覧（公式）", url: "https://www.saisoncard.co.jp/creditcard/lineup/business-credit-card/", checkedDate: "2026-12-18" },
    { id: "sgold", label: "セゾンゴールド・ビジネス プロ・カード（公式）", url: "https://www.saisoncard.co.jp/business/creditcard/gold/", checkedDate: "2026-12-18" },
    { id: "splat", label: "セゾンプラチナ・ビジネス プロ・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/business/creditcard/platinum/", checkedDate: "2026-12-18" },
    { id: "sgoldamex", label: "セゾンゴールド・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/gold/", checkedDate: "2026-12-18" },
    { id: "spearl", label: "セゾンパール・アメリカン・エキスプレス・カード（公式）", url: "https://www.saisoncard.co.jp/amex/pearl/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "amex",
      "name": "アメリカン・エキスプレス",
      "plans": [
        {
          "id": "biz-green",
          "name": "アメリカン・エキスプレス・ビジネス・グリーン・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費13,200円の月の分",
              "yen": 1100.0,
              "sourceIds": [
                "amexbiz"
              ]
            },
            {
              "kind": "per",
              "label": "追加カード（付帯特典あり）年会費6,600円の月の分",
              "input": "extra",
              "yen": 550.0,
              "sourceIds": [
                "amexbiz"
              ]
            }
          ],
          "note": "年会費13,200円（税込）。付帯特典なしの追加カードは年会費無料（判定期間に利用が無いと管理手数料3,300円）",
          "sourceIds": [
            "amexbiz"
          ]
        },
        {
          "id": "biz-gold",
          "name": "アメリカン・エキスプレス・ビジネス・ゴールド・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費49,500円の月の分",
              "yen": 4125.0,
              "sourceIds": [
                "amexbiz"
              ]
            },
            {
              "kind": "per",
              "label": "追加カード（付帯特典あり）年会費13,200円の月の分",
              "input": "extra",
              "yen": 1100.0,
              "sourceIds": [
                "amexbiz"
              ]
            }
          ],
          "note": "年会費49,500円（税込）。付帯特典なしの追加カードは無料（利用が無いと管理手数料3,300円）",
          "sourceIds": [
            "amexbiz"
          ]
        },
        {
          "id": "biz-plat",
          "name": "アメリカン・エキスプレス・ビジネス・プラチナ・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費165,000円の月の分",
              "yen": 13750.0,
              "sourceIds": [
                "amexbiz"
              ]
            },
            {
              "kind": "tiered",
              "label": "追加カード（付帯特典あり）4人まで無料・5人目から13,200円の月の分",
              "input": "extra",
              "tiers": [
                {
                  "upTo": 4,
                  "yen": 0
                },
                {
                  "upTo": null,
                  "yen": 1100.0
                }
              ],
              "sourceIds": [
                "amexbiz"
              ]
            }
          ],
          "note": "年会費165,000円（税込）",
          "sourceIds": [
            "amexbiz"
          ]
        },
        {
          "id": "gold-pref",
          "name": "アメリカン・エキスプレス・ゴールド・プリファード・カード",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費39,600円の月の分",
              "yen": 3300.0,
              "sourceIds": [
                "amexall",
                "amexgold"
              ]
            },
            {
              "kind": "tiered",
              "label": "家族カード 2枚まで無料・3枚目から19,800円の月の分",
              "input": "family",
              "tiers": [
                {
                  "upTo": 2,
                  "yen": 0
                },
                {
                  "upTo": null,
                  "yen": 1650.0
                }
              ],
              "sourceIds": [
                "amexgold"
              ]
            }
          ],
          "note": "年会費39,600円（税込）",
          "sourceIds": [
            "amexall",
            "amexgold"
          ]
        },
        {
          "id": "platinum",
          "name": "プラチナ・カード",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費165,000円の月の分",
              "yen": 13750.0,
              "sourceIds": [
                "amexall"
              ]
            }
          ],
          "note": "年会費165,000円（税込）。家族カードの年会費は確かめたページに無く入れていない",
          "sourceIds": [
            "amexall"
          ]
        },
        {
          "id": "green",
          "name": "アメリカン・エキスプレス・グリーン・カード",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月会費",
              "yen": 1100,
              "sourceIds": [
                "amexall"
              ]
            }
          ],
          "note": "月会費1,100円（税込）。家族カードの会費は確かめたページに無く入れていない",
          "sourceIds": [
            "amexall"
          ]
        },
        {
          "id": "gold-old",
          "name": "アメリカン・エキスプレス・ゴールド・カード（従来）",
          "segment": "home",
          "status": "closed",
          "reason": "ゴールド・プリファード・カードの発行開始に伴い新規申込の受付は終了（公式）。今の会員の年会費は公式の FAQ ページが開けず確かめられなかった",
          "sourceIds": [
            "amexgp"
          ]
        }
      ]
    },
    {
      "id": "jcb",
      "name": "JCB",
      "plans": [
        {
          "id": "bizone",
          "name": "JCB Biz ONE 一般",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費（永年無料）",
              "yen": 0,
              "sourceIds": [
                "jcbcorp"
              ]
            },
            {
              "kind": "per",
              "label": "追加カード（無料）",
              "input": "extra",
              "yen": 0,
              "sourceIds": [
                "jcbcorp"
              ]
            }
          ],
          "sourceIds": [
            "jcbcorp"
          ]
        },
        {
          "id": "bizone-gold",
          "name": "JCB Biz ONE ゴールド",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費5,500円の月の分",
              "yen": 458.33,
              "sourceIds": [
                "jcbbog"
              ]
            },
            {
              "kind": "per",
              "label": "パートナーカード（無料）",
              "input": "extra",
              "yen": 0,
              "sourceIds": [
                "jcbbog"
              ]
            },
            {
              "kind": "discount",
              "label": "年100万円以上の利用で翌年度の年会費無料",
              "yen": 458.33,
              "optional": true,
              "condition": "年間100万円（税込）以上利用",
              "sourceIds": [
                "jcbbog"
              ]
            }
          ],
          "note": "初年度無料（入れていない）。パートナーカードは最大9枚・2026年10月6日から発行",
          "sourceIds": [
            "jcbbog"
          ]
        },
        {
          "id": "corp-ippan",
          "name": "JCB一般法人カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費1,375円の月の分",
              "yen": 114.58,
              "sourceIds": [
                "jcbcorp"
              ]
            },
            {
              "kind": "per",
              "label": "使用者カード年会費1,375円の月の分",
              "input": "extra",
              "yen": 114.58,
              "sourceIds": [
                "jcbcorp"
              ]
            }
          ],
          "note": "初年度無料（オンライン入会のみ。入れていない）",
          "sourceIds": [
            "jcbcorp"
          ]
        },
        {
          "id": "corp-gold",
          "name": "JCBゴールド法人カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費11,000円の月の分",
              "yen": 916.67,
              "sourceIds": [
                "jcbcorp"
              ]
            },
            {
              "kind": "per",
              "label": "使用者カード年会費3,300円の月の分",
              "input": "extra",
              "yen": 275.0,
              "sourceIds": [
                "jcbcorp"
              ]
            }
          ],
          "note": "初年度無料（オンライン入会のみ。入れていない）",
          "sourceIds": [
            "jcbcorp"
          ]
        },
        {
          "id": "corp-plat",
          "name": "JCBプラチナ法人カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費33,000円の月の分",
              "yen": 2750.0,
              "sourceIds": [
                "jcbcorp"
              ]
            },
            {
              "kind": "per",
              "label": "使用者カード年会費6,600円の月の分",
              "input": "extra",
              "yen": 550.0,
              "sourceIds": [
                "jcbcorp"
              ]
            }
          ],
          "sourceIds": [
            "jcbcorp"
          ]
        },
        {
          "id": "gold",
          "name": "JCBゴールド",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費11,000円の月の分",
              "yen": 916.67,
              "sourceIds": [
                "jcbgold"
              ]
            },
            {
              "kind": "tiered",
              "label": "家族カード 1名無料・2人目から1,100円の月の分",
              "input": "family",
              "tiers": [
                {
                  "upTo": 1,
                  "yen": 0
                },
                {
                  "upTo": null,
                  "yen": 91.67
                }
              ],
              "sourceIds": [
                "jcbgold"
              ]
            }
          ],
          "note": "初年度無料（入れていない）",
          "sourceIds": [
            "jcbgold"
          ]
        },
        {
          "id": "extage",
          "name": "JCB GOLD EXTAGE",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費3,300円の月の分",
              "yen": 275.0,
              "sourceIds": [
                "jcbext"
              ]
            },
            {
              "kind": "tiered",
              "label": "家族カード 1名無料・2人目から1,100円の月の分",
              "input": "family",
              "tiers": [
                {
                  "upTo": 1,
                  "yen": 0
                },
                {
                  "upTo": null,
                  "yen": 91.67
                }
              ],
              "sourceIds": [
                "jcbext"
              ]
            }
          ],
          "note": "初年度無料（入れていない）",
          "sourceIds": [
            "jcbext"
          ]
        }
      ]
    },
    {
      "id": "saison",
      "name": "セゾンカード（クレディセゾン）",
      "plans": [
        {
          "id": "platinum",
          "name": "セゾンプラチナ・アメリカン・エキスプレス・カード",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-6-1",
            "planId": "platinum"
          },
          "sourceIds": []
        },
        {
          "id": "platinum-business",
          "name": "セゾンプラチナ・ビジネス・アメリカン・エキスプレス・カード",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-6-2",
            "planId": "platinum-business"
          },
          "sourceIds": []
        },
        {
          "id": "cobalt",
          "name": "セゾンコバルト・ビジネス・アメリカン・エキスプレス・カード",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-6-3",
            "planId": "cobalt"
          },
          "sourceIds": []
        },
        {
          "id": "gold-amex",
          "name": "セゾンゴールド・アメリカン・エキスプレス・カード",
          "segment": "home",
          "status": "open",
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
          ],
          "note": "初年度無料（入れていない）",
          "sourceIds": [
            "sgoldamex"
          ]
        },
        {
          "id": "pearl",
          "name": "セゾンパール・アメリカン・エキスプレス・カード",
          "segment": "home",
          "status": "open",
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
          ],
          "note": "初年度無料",
          "sourceIds": [
            "spearl"
          ]
        },
        {
          "id": "gold-biz-pro",
          "name": "セゾンゴールド・ビジネス プロ・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費3,300円の月の分",
              "yen": 275.0,
              "sourceIds": [
                "sgold",
                "saisonbiz"
              ]
            },
            {
              "kind": "per",
              "label": "追加カード年会費1,100円の月の分",
              "input": "extra",
              "yen": 91.67,
              "sourceIds": [
                "sgold"
              ]
            }
          ],
          "sourceIds": [
            "sgold"
          ]
        },
        {
          "id": "plat-biz-pro",
          "name": "セゾンプラチナ・ビジネス プロ・アメリカン・エキスプレス・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費33,000円の月の分",
              "yen": 2750.0,
              "sourceIds": [
                "splat",
                "saisonbiz"
              ]
            },
            {
              "kind": "per",
              "label": "追加カード年会費3,300円の月の分",
              "input": "extra",
              "yen": 275.0,
              "sourceIds": [
                "splat"
              ]
            }
          ],
          "sourceIds": [
            "splat"
          ]
        },
        {
          "id": "purchasing",
          "name": "セゾン・アメリカン・エキスプレス・ビジネス プロ・パーチェシング・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費11,000円の月の分",
              "yen": 916.67,
              "sourceIds": [
                "saisonbiz"
              ]
            }
          ],
          "note": "特定加盟店での決済に限るカードレス型。追加カードの記載は一覧に無い",
          "sourceIds": [
            "saisonbiz"
          ]
        },
        {
          "id": "freee-plat",
          "name": "freeeセゾンプラチナ・ビジネス・アメリカン・エキスプレス・カード",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "年会費33,000円の月の分（次年度以降）",
              "yen": 2750.0,
              "sourceIds": [
                "saisonbiz"
              ]
            }
          ],
          "note": "初年度無料（入れていない）。追加カードの年会費は確かめていない",
          "sourceIds": [
            "saisonbiz"
          ]
        }
      ]
    },
    {
      "id": "smbc",
      "name": "三井住友カード",
      "plans": [
        {
          "id": "biz-owners",
          "name": "三井住友カード ビジネスオーナーズ",
          "segment": "biz",
          "status": "open",
          "reason": "三井住友カードの公式サイト（smbc-card.com）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "biz-owners-gold",
          "name": "三井住友カード ビジネスオーナーズ ゴールド",
          "segment": "biz",
          "status": "open",
          "reason": "三井住友カードの公式サイト（smbc-card.com）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "gold-nl",
          "name": "三井住友カード ゴールド（NL）",
          "segment": "home",
          "status": "open",
          "reason": "三井住友カードの公式サイト（smbc-card.com）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "nl",
          "name": "三井住友カード（NL）",
          "segment": "home",
          "status": "open",
          "reason": "三井住友カードの公式サイト（smbc-card.com）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "rakuten",
      "name": "楽天カード",
      "plans": [
        {
          "id": "business",
          "name": "楽天ビジネスカード",
          "segment": "biz",
          "status": "open",
          "reason": "楽天カードの公式サイト（rakuten-card.co.jp）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "premium",
          "name": "楽天プレミアムカード",
          "segment": "home",
          "status": "open",
          "reason": "楽天カードの公式サイト（rakuten-card.co.jp）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "gold",
          "name": "楽天ゴールドカード",
          "segment": "home",
          "status": "open",
          "reason": "楽天カードの公式サイト（rakuten-card.co.jp）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        },
        {
          "id": "card",
          "name": "楽天カード",
          "segment": "home",
          "status": "open",
          "reason": "楽天カードの公式サイト（rakuten-card.co.jp）が開けず（403）、年会費を確かめられなかった",
          "sourceIds": []
        }
      ]
    }
  ],
};

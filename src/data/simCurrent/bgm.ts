// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "bgm",
  sources: [
    { id: "usenYakkan", label: "株式会社USEN USEN MUSIC サービス契約約款（2026年11月25日版・公式PDF）", url: "https://usen.com/legal/service/umusic.pdf", checkedDate: "2026-12-18" },
    { id: "usenEnt", label: "株式会社USEN USEN MUSIC Entertainment（公式）", url: "https://usen.com/service/bgm/u-music/entertainment/", checkedDate: "2026-12-18" },
    { id: "usenEnterprise", label: "株式会社USEN U MUSIC Enterprise（公式）", url: "https://usen.com/service/bgm/u-music/enterprise/", checkedDate: "2026-12-18" },
    { id: "otoraku", label: "株式会社USEN OTORAKU -音・楽-（公式）", url: "https://otoraku.jp/", checkedDate: "2026-12-18" },
    { id: "monstar", label: "Monstarlab モンスター・チャンネル 料金・支払（公式）", url: "https://monstar.ch/price/", checkedDate: "2026-12-18" },
    { id: "simplebgm", label: "Worldscape Simple BGM（App Store の公式掲載）", url: "https://apps.apple.com/jp/app/id1231382088", checkedDate: "2026-12-18" },
    { id: "storesbgm", label: "STORES STORES BGM（旧 BGM Pro・App Store の公式掲載）", url: "https://apps.apple.com/jp/app/id6757076009", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "usen",
      "name": "USEN（USEN MUSIC）",
      "plans": [
        {
          "id": "usen-standard-wifi",
          "name": "USEN MUSIC スタンダード PLAN Wi-Fiモデル",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-5",
            "planId": "standard-wifi"
          },
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "id": "usen-standard-lte",
          "name": "USEN MUSIC スタンダード PLAN LTEモデル",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-6",
            "planId": "standard-lte"
          },
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "id": "usen-with-air-basic",
          "name": "USEN MUSIC with AIR ベーシック通信 PLAN",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-6",
            "planId": "with-air-basic"
          },
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "id": "usen-with-air-premium",
          "name": "USEN MUSIC with AIR プレミアム通信 PLAN",
          "segment": "biz",
          "status": "open",
          "from": {
            "productId": "prod-3-6",
            "planId": "with-air-premium"
          },
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "id": "usen-with-air-nolte",
          "name": "USEN MUSIC with AIR LTE 通信なし PLAN",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "基本利用料（with AIR LTE 通信なし PLAN）",
              "yen": 5830,
              "sourceIds": [
                "usenYakkan"
              ]
            },
            {
              "kind": "per",
              "label": "Bluetooth スピーカーのレンタル料",
              "input": "bt",
              "yen": 550,
              "sourceIds": [
                "usenYakkan"
              ]
            },
            {
              "kind": "per",
              "label": "BOX スピーカーのレンタル料",
              "input": "box",
              "yen": 440,
              "sourceIds": [
                "usenYakkan"
              ]
            }
          ],
          "note": "約款の料金表の税抜5,300円×1.1。どんな使い方のプランかは約款に書かれていないので、申し込めるかと中身は見積もりで確かめる",
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "id": "usen-with-air-bgm",
          "name": "USEN MUSIC with AIR BGM 専用 PLAN",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "基本利用料（with AIR BGM 専用 PLAN）",
              "yen": 6380,
              "sourceIds": [
                "usenYakkan"
              ]
            },
            {
              "kind": "per",
              "label": "Bluetooth スピーカーのレンタル料",
              "input": "bt",
              "yen": 550,
              "sourceIds": [
                "usenYakkan"
              ]
            },
            {
              "kind": "per",
              "label": "BOX スピーカーのレンタル料",
              "input": "box",
              "yen": 440,
              "sourceIds": [
                "usenYakkan"
              ]
            }
          ],
          "note": "約款の料金表の税抜5,800円×1.1。通信量の上限など中身は約款に書かれていないので見積もりで確かめる",
          "sourceIds": [
            "usenYakkan"
          ]
        },
        {
          "id": "usen-entertainment",
          "name": "USEN MUSIC Entertainment（スタンダードPLAN・ライトPLAN）",
          "segment": "biz",
          "status": "open",
          "reason": "公式ページの初期費用・月額は「お問い合わせ」で、金額が出ていない",
          "sourceIds": [
            "usenEnt"
          ]
        },
        {
          "id": "usen-enterprise",
          "name": "U MUSIC Enterprise（チェーン店向け）",
          "segment": "biz",
          "status": "open",
          "reason": "チェーン店向けで、料金は公式に出ていない（見積もり）",
          "sourceIds": [
            "usenEnterprise"
          ]
        }
      ]
    },
    {
      "id": "otoraku",
      "name": "USEN OTORAKU -音・楽-",
      "plans": [
        {
          "id": "otoraku-normal",
          "name": "通常プラン（利用期間6か月）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（通常プラン（利用期間6か月））",
              "yen": 4488,
              "sourceIds": [
                "otoraku"
              ]
            }
          ],
          "note": "税抜4,080円×1.1。利用期間6か月。途中でやめると残りの期間の利用料相当の解約違約金。初期費用の事務手数料は税抜3,000円（税込3,300円。2026年12月31日までの申し込みは無料のキャンペーン）。Android タブレットのレンタルは月額＋520円（税込か税抜かは公式に書かれていない）。スピーカーなど音響機器は入れていない",
          "sourceIds": [
            "otoraku"
          ]
        },
        {
          "id": "otoraku-2y",
          "name": "2年割プラン（利用期間2年）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（2年割プラン（利用期間2年））",
              "yen": 4048,
              "sourceIds": [
                "otoraku"
              ]
            }
          ],
          "note": "税抜3,680円×1.1。利用期間2年。途中でやめると残りの期間の利用料相当の解約違約金。初期費用の事務手数料は税抜3,000円（税込3,300円。2026年12月31日までの申し込みは無料のキャンペーン）。Android タブレットのレンタルは月額＋520円（税込か税抜かは公式に書かれていない）。スピーカーなど音響機器は入れていない",
          "sourceIds": [
            "otoraku"
          ]
        },
        {
          "id": "otoraku-3y",
          "name": "3年割プラン（利用期間3年）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額利用料（3年割プラン（利用期間3年））",
              "yen": 3608,
              "sourceIds": [
                "otoraku"
              ]
            }
          ],
          "note": "税抜3,280円×1.1。利用期間3年。途中でやめると残りの期間の利用料相当の解約違約金。初期費用の事務手数料は税抜3,000円（税込3,300円。2026年12月31日までの申し込みは無料のキャンペーン）。Android タブレットのレンタルは月額＋520円（税込か税抜かは公式に書かれていない）。スピーカーなど音響機器は入れていない",
          "sourceIds": [
            "otoraku"
          ]
        }
      ]
    },
    {
      "id": "monster",
      "name": "モンスター・チャンネル（Monstarlab）",
      "plans": [
        {
          "id": "monster-2y",
          "name": "2年プラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額（2年プラン）",
              "yen": 2068,
              "sourceIds": [
                "monstar"
              ]
            },
            {
              "kind": "discount",
              "label": "複数アカウント割引（すべてのアカウント10%OFF）",
              "yen": 206.8,
              "optional": true,
              "condition": "2アカウント以上契約するとき",
              "sourceIds": [
                "monstar"
              ]
            }
          ],
          "note": "税抜1,880円×1.1。1年ごとに1年分を請求。契約初月無料。初期費用0円。料金にJASRAC等への権利料を含む。コンビニ払込は1回220円（税込）の発行手数料",
          "sourceIds": [
            "monstar"
          ]
        },
        {
          "id": "monster-1y",
          "name": "1年プラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額（1年プラン）",
              "yen": 2618,
              "sourceIds": [
                "monstar"
              ]
            },
            {
              "kind": "discount",
              "label": "複数アカウント割引（すべてのアカウント10%OFF）",
              "yen": 261.8,
              "optional": true,
              "condition": "2アカウント以上契約するとき",
              "sourceIds": [
                "monstar"
              ]
            }
          ],
          "note": "税抜2,380円×1.1。1年ごとに1年分を請求。契約初月無料。初期費用0円。料金にJASRAC等への権利料を含む。コンビニ払込は1回220円（税込）の発行手数料",
          "sourceIds": [
            "monstar"
          ]
        },
        {
          "id": "monster-monthly",
          "name": "月額プラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額（月額プラン）",
              "yen": 3168,
              "sourceIds": [
                "monstar"
              ]
            },
            {
              "kind": "discount",
              "label": "複数アカウント割引（すべてのアカウント10%OFF）",
              "yen": 316.8,
              "optional": true,
              "condition": "2アカウント以上契約するとき",
              "sourceIds": [
                "monstar"
              ]
            }
          ],
          "note": "税抜2,880円×1.1。毎月払い。初期費用0円。料金にJASRAC等への権利料を含む。コンビニ払込は1回220円（税込）の発行手数料",
          "sourceIds": [
            "monstar"
          ]
        }
      ]
    },
    {
      "id": "simplebgm",
      "name": "Simple BGM（Worldscape）",
      "plans": [
        {
          "id": "simplebgm-unlimited",
          "name": "ずっと流し放題プラン",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額（ずっと流し放題プラン）",
              "yen": 880,
              "sourceIds": [
                "simplebgm"
              ]
            }
          ],
          "note": "公式の掲載に「改定前の価格：550円／月（税込）→改定後の価格：880円／月（税込）」、2026年12月22日から。改定後の額で入れた。無料プラン（4時間までの使用制限）もある",
          "sourceIds": [
            "simplebgm"
          ]
        }
      ]
    },
    {
      "id": "storesbgm",
      "name": "STORES BGM（旧 BGM Pro・STORES）",
      "plans": [
        {
          "id": "storesbgm",
          "name": "STORES BGM",
          "segment": "biz",
          "status": "open",
          "reason": "公式の掲載（App Store）に月額が出ておらず、料金のページを開けなかった",
          "sourceIds": [
            "storesbgm"
          ]
        }
      ]
    },
    {
      "id": "cansystem",
      "name": "キャンシステム（有線放送）",
      "plans": [
        {
          "id": "cansystem-bgm",
          "name": "キャンシステムの店舗BGM（有線放送）",
          "segment": "biz",
          "status": "open",
          "reason": "公式サイト（cansystem.co.jp）にこの環境からつながらず、料金を確かめられなかった（検索でも公式の料金表は見つからない）",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "soundtrack",
      "name": "Soundtrack Your Brand（Spotify 系の店舗向け）",
      "plans": [
        {
          "id": "soundtrack",
          "name": "Soundtrack（店舗向け音楽配信）",
          "segment": "biz",
          "status": "open",
          "reason": "公式の料金ページ（soundtrack.io/pricing）の中身が読めず、円の料金を確かめられなかった",
          "sourceIds": []
        }
      ]
    }
  ],
};

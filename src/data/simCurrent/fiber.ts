// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "fiber",
  sources: [
    { id: "sb-biz", label: "ソフトバンク SoftBank 光＋（法人向けページ・公式）", url: "https://www.softbank.jp/business/service/network/softbank-hikari/", checkedDate: "2026-12-18" },
    { id: "docomo", label: "NTTドコモ ドコモ光 料金プラン（公式）", url: "https://www.docomo.ne.jp/internet/hikari/charge/", checkedDate: "2026-12-18" },
    { id: "sb-price", label: "SoftBank 光＋ 料金（公式）", url: "https://www.softbank.jp/internet/sbhikari/price/", checkedDate: "2026-12-18" },
    { id: "sb-2026", label: "SoftBank 一部月額基本料金改定および「SoftBank 光」名称変更のお知らせ（公式）", url: "https://www.softbank.jp/internet/special/information2026/", checkedDate: "2026-12-18" },
    { id: "au-zutto", label: "auひかり ホーム1ギガ ずっとギガ得プラン（au 公式）", url: "https://www.au.com/internet/auhikari_1g/charge/zuttogigatoku/", checkedDate: "2026-12-18" },
    { id: "au-giga", label: "auひかり ホーム1ギガ ギガ得プラン（au 公式）", url: "https://www.au.com/internet/auhikari_1g/charge/gigatoku/", checkedDate: "2026-12-18" },
    { id: "au-std", label: "auひかり ホーム1ギガ 標準プラン（au 公式）", url: "https://www.au.com/internet/auhikari_1g/charge/standard/", checkedDate: "2026-12-18" },
    { id: "au-v16", label: "auひかり マンション タイプV 16契約以上（au 公式）", url: "https://www.au.com/internet/mansion/typeV/charge/typeV16-100m/", checkedDate: "2026-12-18" },
    { id: "au-v8", label: "auひかり マンション タイプV 8契約以上（au 公式）", url: "https://www.au.com/internet/mansion/typeV/charge/typeV8-100m/", checkedDate: "2026-12-18" },
    { id: "nuro-h", label: "NURO 光 戸建て 料金（公式）", url: "https://www.nuro.jp/hikari/house/price/", checkedDate: "2026-12-18" },
    { id: "nuro-m", label: "NURO 光 マンション 料金（公式）", url: "https://www.nuro.jp/hikari/mansion/price/", checkedDate: "2026-12-18" },
    { id: "biglobe", label: "BIGLOBE光 料金（公式）", url: "https://join.biglobe.ne.jp/ftth/hikari/price/", checkedDate: "2026-12-18" },
    { id: "sonet", label: "So-net 光 料金・特典（公式）", url: "https://www.so-net.ne.jp/access/hikari/", checkedDate: "2026-12-18" },
    { id: "nifty", label: "@nifty光 料金（公式）", url: "https://setsuzoku.nifty.com/niftyhikari/price/", checkedDate: "2026-12-18" },
    { id: "rakuten", label: "楽天ひかり 料金表（公式）", url: "https://network.mobile.rakuten.co.jp/hikari/fee/pricelist/", checkedDate: "2026-12-18" },
    { id: "commufa-h1", label: "コミュファ光 ホーム1G（公式）", url: "https://www.commufa.jp/services/home/home-1g/", checkedDate: "2026-12-18" },
    { id: "commufa-h10", label: "コミュファ光 ホーム10G（公式）", url: "https://www.commufa.jp/services/home/home-10g/", checkedDate: "2026-12-18" },
    { id: "commufa-m1", label: "コミュファ光 マンションF1G（公式）", url: "https://www.commufa.jp/services/mansion/mansionf-1g/", checkedDate: "2026-12-18" },
    { id: "pikara-h", label: "ピカラ光ねっと ホームタイプ（公式）", url: "https://www.pikara.jp/net/home.html", checkedDate: "2026-12-18" },
    { id: "pikara-m", label: "ピカラ光ねっと マンションタイプ（公式）", url: "https://www.pikara.jp/net/mansion.html", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "docomo",
      "name": "ドコモ光（NTTドコモ）",
      "plans": [
        {
          "id": "a-house-1g",
          "name": "戸建て 1ギガ タイプA（2年定期）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-5",
            "planId": "house-1g"
          },
          "note": "タイプAのプロバイダ（OCN インターネット・GMOとくとくBB など）。プロバイダ料金込み。1ギガはタイプCも同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "a-mansion-1g",
          "name": "マンション 1ギガ タイプA（2年定期）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-5",
            "planId": "mansion-1g"
          },
          "note": "タイプAのプロバイダ（OCN インターネット・GMOとくとくBB など）。プロバイダ料金込み。1ギガはタイプCも同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "a-house-1g-free",
          "name": "戸建て 1ギガ タイプA（定期契約なし）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-5",
            "planId": "house-1g-free"
          },
          "note": "タイプAのプロバイダ（OCN インターネット・GMOとくとくBB など）。プロバイダ料金込み。1ギガはタイプCも同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "a-mansion-1g-free",
          "name": "マンション 1ギガ タイプA（定期契約なし）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-5",
            "planId": "mansion-1g-free"
          },
          "note": "タイプAのプロバイダ（OCN インターネット・GMOとくとくBB など）。プロバイダ料金込み。1ギガはタイプCも同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "a-10g",
          "name": "10ギガ タイプA（2年定期）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-5",
            "planId": "10g"
          },
          "note": "タイプAのプロバイダ（OCN インターネット・GMOとくとくBB など）。プロバイダ料金込み。1ギガはタイプCも同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "b-house-1g",
          "name": "戸建て 1ギガ タイプB（2年定期）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ料金込み）",
              "yen": 5940,
              "sourceIds": [
                "docomo"
              ]
            }
          ],
          "note": "タイプBのプロバイダ。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "b-mansion-1g",
          "name": "マンション 1ギガ タイプB（2年定期）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ料金込み）",
              "yen": 4620,
              "sourceIds": [
                "docomo"
              ]
            }
          ],
          "note": "タイプBのプロバイダ。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "b-house-1g-free",
          "name": "戸建て 1ギガ タイプB（定期契約なし）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ料金込み）",
              "yen": 7590,
              "sourceIds": [
                "docomo"
              ]
            }
          ],
          "note": "タイプBのプロバイダ。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "b-mansion-1g-free",
          "name": "マンション 1ギガ タイプB（定期契約なし）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ料金込み）",
              "yen": 5720,
              "sourceIds": [
                "docomo"
              ]
            }
          ],
          "note": "タイプBのプロバイダ。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "b-10g",
          "name": "10ギガ タイプB（2年定期）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ料金込み）",
              "yen": 6600,
              "sourceIds": [
                "docomo"
              ]
            }
          ],
          "note": "タイプBのプロバイダ。戸建て・マンション同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "solo-house-1g",
          "name": "戸建て 1ギガ 単独タイプ（2年定期）",
          "segment": "home",
          "status": "open",
          "reason": "プロバイダの料金が別にかかるので、回線とプロバイダの請求額の合計を入れてくらべる",
          "note": "単独タイプはプロバイダを自分で別に契約する形で、プロバイダ料金はこの額に入っていない（今のプロバイダの請求額を足して比べる）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "solo-mansion-1g",
          "name": "マンション 1ギガ 単独タイプ（2年定期）",
          "segment": "home",
          "status": "open",
          "reason": "プロバイダの料金が別にかかるので、回線とプロバイダの請求額の合計を入れてくらべる",
          "note": "単独タイプはプロバイダを自分で別に契約する形で、プロバイダ料金はこの額に入っていない（今のプロバイダの請求額を足して比べる）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "solo-house-1g-free",
          "name": "戸建て 1ギガ 単独タイプ（定期契約なし）",
          "segment": "home",
          "status": "open",
          "reason": "プロバイダの料金が別にかかるので、回線とプロバイダの請求額の合計を入れてくらべる",
          "note": "単独タイプはプロバイダを自分で別に契約する形で、プロバイダ料金はこの額に入っていない（今のプロバイダの請求額を足して比べる）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "solo-mansion-1g-free",
          "name": "マンション 1ギガ 単独タイプ（定期契約なし）",
          "segment": "home",
          "status": "open",
          "reason": "プロバイダの料金が別にかかるので、回線とプロバイダの請求額の合計を入れてくらべる",
          "note": "単独タイプはプロバイダを自分で別に契約する形で、プロバイダ料金はこの額に入っていない（今のプロバイダの請求額を足して比べる）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        },
        {
          "id": "solo-10g",
          "name": "10ギガ 単独タイプ（2年定期）",
          "segment": "home",
          "status": "open",
          "reason": "プロバイダの料金が別にかかるので、回線とプロバイダの請求額の合計を入れてくらべる",
          "note": "単独タイプはプロバイダを自分で別に契約する形で、プロバイダ料金はこの額に入っていない（今のプロバイダの請求額を足して比べる）。戸建て・マンション同じ額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "docomo"
          ]
        }
      ]
    },
    {
      "id": "softbank",
      "name": "SoftBank 光＋（旧 SoftBank 光・ソフトバンク）",
      "plans": [
        {
          "id": "house-new",
          "name": "戸建て（ファミリー）1ギガ 2年自動更新",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-17",
            "planId": "house-new"
          },
          "note": "2026年12月の改定後の額（自動更新なしは2026年12月利用分から）。旧名「SoftBank 光」。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-price",
            "sb-2026",
            "sb-biz"
          ]
        },
        {
          "id": "mansion-new",
          "name": "マンション 1ギガ 2年自動更新",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-17",
            "planId": "mansion-new"
          },
          "note": "2026年12月の改定後の額（自動更新なしは2026年12月利用分から）。旧名「SoftBank 光」。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-price",
            "sb-2026",
            "sb-biz"
          ]
        },
        {
          "id": "house-free",
          "name": "戸建て（ファミリー）1ギガ 自動更新なし",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-17",
            "planId": "house-free"
          },
          "note": "2026年12月の改定後の額（自動更新なしは2026年12月利用分から）。旧名「SoftBank 光」。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-price",
            "sb-2026",
            "sb-biz"
          ]
        },
        {
          "id": "mansion-free",
          "name": "マンション 1ギガ 自動更新なし",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-17",
            "planId": "mansion-free"
          },
          "note": "2026年12月の改定後の額（自動更新なしは2026年12月利用分から）。旧名「SoftBank 光」。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-price",
            "sb-2026",
            "sb-biz"
          ]
        },
        {
          "id": "10g",
          "name": "10ギガ 2年自動更新",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-4-17",
            "planId": "10g"
          },
          "note": "2026年12月の改定後の額（自動更新なしは2026年12月利用分から）。旧名「SoftBank 光」。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-price",
            "sb-2026",
            "sb-biz"
          ]
        },
        {
          "id": "house-2y-before",
          "name": "戸建て（ファミリー）2年自動更新（改定前の額）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金（改定前）",
              "yen": 5720,
              "sourceIds": [
                "sb-2026"
              ]
            }
          ],
          "note": "2026年11月末時点で自動更新ありのプランを契約中の人は、12月以降に来る契約期間満了月の翌月利用分から改定後の6,050円になる。それまではこの額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-2026"
          ]
        },
        {
          "id": "mansion-2y-before",
          "name": "マンション 2年自動更新（改定前の額）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金（改定前）",
              "yen": 4180,
              "sourceIds": [
                "sb-2026"
              ]
            }
          ],
          "note": "契約期間満了月の翌月利用分から改定後の4,510円になる。それまではこの額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-2026"
          ]
        },
        {
          "id": "house-5y-tv",
          "name": "戸建て（ファミリー）5年自動更新プラン（TVセット）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金（改定後）",
              "yen": 5500,
              "sourceIds": [
                "sb-2026"
              ]
            }
          ],
          "note": "テレビのセットが条件のプラン（テレビの料金は入れていない）。改定前は5,170円で、契約期間満了月の翌月利用分から5,500円。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sb-2026"
          ]
        }
      ]
    },
    {
      "id": "au-hikari",
      "name": "auひかり（KDDI）",
      "plans": [
        {
          "id": "home-1g-zutto",
          "name": "ホーム1ギガ ずっとギガ得プラン（3年）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "ネット利用料（プロバイダ・機器レンタル込み・1年目）",
              "yen": 5610,
              "sourceIds": [
                "au-zutto"
              ]
            }
          ],
          "note": "今（2026年12月）の公式の額は1年目の5,610円だけが出ている。2027年1月から1年目5,940円・2年目5,830円・3年目以降5,720円に変わる。プロバイダは au one net（口座振替・クレジットカード割引110円を引いた額）。無線LANのレンタルは別。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "au-zutto"
          ]
        },
        {
          "id": "home-1g-giga",
          "name": "ホーム1ギガ ギガ得プラン（2年）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "ネット利用料（プロバイダ・機器レンタル込み）",
              "yen": 5720,
              "sourceIds": [
                "au-giga"
              ]
            }
          ],
          "note": "2027年1月から6,050円。au one net・口座振替／カード割引適用時の額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "au-giga"
          ]
        },
        {
          "id": "home-1g-std",
          "name": "ホーム1ギガ 標準プラン（契約期間なし）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "ネット利用料（プロバイダ・機器レンタル込み）",
              "yen": 6930,
              "sourceIds": [
                "au-std"
              ]
            }
          ],
          "note": "2027年1月から7,260円。au one net・口座振替／カード割引適用時の額。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "au-std"
          ]
        },
        {
          "id": "mansion-v16",
          "name": "マンション タイプV（16契約以上）お得プランA・標準プラン",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "ネット利用料（プロバイダ・機器レンタル込み）",
              "yen": 4180,
              "sourceIds": [
                "au-v16"
              ]
            }
          ],
          "note": "お得プランA（2年）と標準プランは同じ額。2027年1月から4,510円。最大100メガ。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "au-v16"
          ]
        },
        {
          "id": "mansion-v8",
          "name": "マンション タイプV（8契約以上）お得プランA・標準プラン",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "ネット利用料（プロバイダ・機器レンタル込み）",
              "yen": 4510,
              "sourceIds": [
                "au-v8"
              ]
            }
          ],
          "note": "2027年1月から4,840円。最大100メガ。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "au-v8"
          ]
        },
        {
          "id": "mansion-other",
          "name": "マンション（タイプE・F・ギガ・ミニギガ など）",
          "segment": "home",
          "status": "open",
          "reason": "建物のタイプ・契約数ごとに料金ページが分かれていて、今回はタイプVの2つしか確かめていない。請求額で比べる",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "au-hikari-plus",
      "name": "auひかりプラス（KDDI）",
      "plans": [
        {
          "id": "home-1g",
          "name": "ホーム 1ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-1",
            "planId": "home-1g"
          },
          "note": "プロバイダ料込み。ルーターのレンタル（申し込み必須）を含む。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "home-10g",
          "name": "ホーム 10ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-1",
            "planId": "home-10g"
          },
          "note": "プロバイダ料込み。ルーターのレンタル（申し込み必須）を含む。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "mansion-1g",
          "name": "マンション 1ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-1",
            "planId": "mansion-1g"
          },
          "note": "プロバイダ料込み。ルーターのレンタル（申し込み必須）を含む。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "mansion-10g",
          "name": "マンション 10ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-1",
            "planId": "mansion-10g"
          },
          "note": "プロバイダ料込み。ルーターのレンタル（申し込み必須）を含む。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "nuro",
      "name": "NURO 光（ソニーネットワークコミュニケーションズ）",
      "plans": [
        {
          "id": "h-2g",
          "name": "NURO 光(H)プラン（戸建て・39戸以下の集合住宅）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金",
              "yen": 5170,
              "sourceIds": [
                "nuro-h"
              ]
            },
            {
              "kind": "fixed",
              "label": "ホームゲートウェイ（Wi-Fiルーター）料金（必ずかかる）",
              "yen": 550,
              "sourceIds": [
                "nuro-h"
              ]
            }
          ],
          "note": "2年割（24か月）・U29応援割・ホームゲートウェイ料金割引・工事費相当割引は期間限定なので入れていない（25か月目以降の通常の額）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nuro-h",
            "nuro-m"
          ]
        },
        {
          "id": "h-10g",
          "name": "NURO 光 10ギガ(H)プラン",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金",
              "yen": 6050,
              "sourceIds": [
                "nuro-h"
              ]
            },
            {
              "kind": "fixed",
              "label": "ホームゲートウェイ（Wi-Fiルーター）料金（必ずかかる）",
              "yen": 550,
              "sourceIds": [
                "nuro-h"
              ]
            }
          ],
          "note": "2年割（24か月）・U29応援割・ホームゲートウェイ料金割引・工事費相当割引は期間限定なので入れていない（25か月目以降の通常の額）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nuro-h"
          ]
        },
        {
          "id": "m-2g",
          "name": "NURO 光(M)プラン（マンション）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金",
              "yen": 4180,
              "sourceIds": [
                "nuro-m"
              ]
            },
            {
              "kind": "fixed",
              "label": "ホームゲートウェイ（Wi-Fiルーター）料金（必ずかかる）",
              "yen": 550,
              "sourceIds": [
                "nuro-m"
              ]
            }
          ],
          "note": "(M)プランか(H)プランかは建物で自動で決まる。2年割（24か月）・U29応援割・ホームゲートウェイ料金割引・工事費相当割引は期間限定なので入れていない（25か月目以降の通常の額）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nuro-m"
          ]
        },
        {
          "id": "m-10g",
          "name": "NURO 光 10ギガ(M)プラン",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金",
              "yen": 5720,
              "sourceIds": [
                "nuro-m"
              ]
            },
            {
              "kind": "fixed",
              "label": "ホームゲートウェイ（Wi-Fiルーター）料金（必ずかかる）",
              "yen": 550,
              "sourceIds": [
                "nuro-m"
              ]
            }
          ],
          "note": "2年割（24か月）・U29応援割・ホームゲートウェイ料金割引・工事費相当割引は期間限定なので入れていない（25か月目以降の通常の額）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nuro-m"
          ]
        }
      ]
    },
    {
      "id": "biglobe",
      "name": "ビッグローブ光（BIGLOBE光）",
      "plans": [
        {
          "id": "family-1g-3y",
          "name": "ファミリー1ギガタイプ（3年プラン）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ込み）",
              "yen": 5478,
              "sourceIds": [
                "biglobe"
              ]
            }
          ],
          "note": "3年ごとの自動更新。違約金4,100円（不課税）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "biglobe"
          ]
        },
        {
          "id": "mansion-1g-3y",
          "name": "マンション1ギガタイプ（3年プラン）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ込み）",
              "yen": 4378,
              "sourceIds": [
                "biglobe"
              ]
            }
          ],
          "note": "3年ごとの自動更新。違約金3,000円（不課税）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "biglobe"
          ]
        },
        {
          "id": "10g-2y",
          "name": "10ギガタイプ（2年プラン）戸建て・マンション",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ込み）",
              "yen": 6270,
              "sourceIds": [
                "biglobe"
              ]
            }
          ],
          "note": "2年ごとの自動更新。違約金4,620円（不課税）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "biglobe"
          ]
        }
      ]
    },
    {
      "id": "sonet",
      "name": "So-net 光",
      "plans": [
        {
          "id": "1g-house",
          "name": "So-net 光 1ギガ（戸建て）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金（プロバイダ込み）",
              "yen": 5995,
              "sourceIds": [
                "sonet"
              ]
            }
          ],
          "note": "開通から一定の期間は特典で3,980円（期間限定なので入れていない）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sonet"
          ]
        },
        {
          "id": "1g-mansion",
          "name": "So-net 光 1ギガ（マンション）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金（プロバイダ込み）",
              "yen": 4895,
              "sourceIds": [
                "sonet"
              ]
            }
          ],
          "note": "開通から一定の期間は特典で3,980円（期間限定なので入れていない）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sonet"
          ]
        },
        {
          "id": "10g",
          "name": "So-net 光 10ギガ（戸建て・マンション）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料金（プロバイダ込み）",
              "yen": 6380,
              "sourceIds": [
                "sonet"
              ]
            }
          ],
          "note": "10ギガ対応ルーターのレンタル（880円/月）は別。開通から一定の期間の割引は入れていない。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "sonet"
          ]
        }
      ]
    },
    {
      "id": "nifty",
      "name": "@nifty光",
      "plans": [
        {
          "id": "1g-home",
          "name": "1ギガ ホームタイプ",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ込み）",
              "yen": 5720,
              "sourceIds": [
                "nifty"
              ]
            }
          ],
          "note": "3年プラン(N)・2年プラン(N)とも同じ額。22か月目以降の額（それまでの割引は期間限定なので入れていない）。2024年2月1日以降の申し込みの料金表。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nifty"
          ]
        },
        {
          "id": "1g-mansion",
          "name": "1ギガ マンションタイプ",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ込み）",
              "yen": 4378,
              "sourceIds": [
                "nifty"
              ]
            }
          ],
          "note": "3年プラン(N)・2年プラン(N)とも同じ額。22か月目以降の額（それまでの割引は期間限定なので入れていない）。2024年2月1日以降の申し込みの料金表。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nifty"
          ]
        },
        {
          "id": "10g",
          "name": "10ギガ（ホーム・マンション）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（プロバイダ込み）",
              "yen": 6380,
              "sourceIds": [
                "nifty"
              ]
            }
          ],
          "note": "3年プラン(N)・2年プラン(N)とも同じ額。22か月目以降の額（それまでの割引は期間限定なので入れていない）。2024年2月1日以降の申し込みの料金表。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "nifty"
          ]
        }
      ]
    },
    {
      "id": "rakuten",
      "name": "楽天ひかり（楽天モバイル）",
      "plans": [
        {
          "id": "family",
          "name": "ファミリープラン（戸建）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料（プロバイダ込み）",
              "yen": 5280,
              "sourceIds": [
                "rakuten"
              ]
            }
          ],
          "note": "税抜4,800円（公式に税込5,280円の記載あり）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "rakuten"
          ]
        },
        {
          "id": "mansion",
          "name": "マンションプラン（集合住宅）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額基本料（プロバイダ込み）",
              "yen": 4180,
              "sourceIds": [
                "rakuten"
              ]
            }
          ],
          "note": "税抜3,800円（公式に税込4,180円の記載あり）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "rakuten"
          ]
        }
      ]
    },
    {
      "id": "commufa",
      "name": "コミュファ光（中部テレコミュニケーション）",
      "plans": [
        {
          "id": "home-1g",
          "name": "ホーム1G",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "光ネット 月額料金（プロバイダ込み）",
              "yen": 5720,
              "sourceIds": [
                "commufa-h1"
              ]
            },
            {
              "kind": "discount",
              "label": "コミュファ光スタート割／長期継続割引",
              "yen": 550,
              "optional": true,
              "condition": "スタート割（2年・5年）で申し込んだとき。25か月目（5年は61か月目）から長期継続割引（同じ550円）に切り替わる。スタート割なしは長期継続割引も付かない",
              "sourceIds": [
                "commufa-h1"
              ]
            }
          ],
          "note": "東海エリア。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "commufa-h1"
          ]
        },
        {
          "id": "home-10g",
          "name": "ホーム10G",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "光ネット 月額料金（プロバイダ込み）",
              "yen": 6490,
              "sourceIds": [
                "commufa-h10"
              ]
            },
            {
              "kind": "discount",
              "label": "コミュファ光スタート割／長期継続割引",
              "yen": 550,
              "optional": true,
              "condition": "スタート割（2年・5年）で申し込んだとき。25か月目（5年は61か月目）から長期継続割引（同じ550円）に切り替わる。スタート割なしは長期継続割引も付かない",
              "sourceIds": [
                "commufa-h10"
              ]
            }
          ],
          "note": "東海エリア。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "commufa-h10"
          ]
        },
        {
          "id": "mansion-f-1g",
          "name": "マンションF1G",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "光ネット 月額料金（プロバイダ込み）",
              "yen": 4620,
              "sourceIds": [
                "commufa-m1"
              ]
            },
            {
              "kind": "discount",
              "label": "コミュファ光スタート割／長期継続割引",
              "yen": 550,
              "optional": true,
              "condition": "スタート割（2年・5年）で申し込んだとき。25か月目（5年は61か月目）から長期継続割引（同じ550円）に切り替わる。スタート割なしは長期継続割引も付かない",
              "sourceIds": [
                "commufa-m1"
              ]
            }
          ],
          "note": "マンションのほかのタイプ・セレクト（プロバイダ別契約）は入れていない。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "commufa-m1"
          ]
        }
      ]
    },
    {
      "id": "eo",
      "name": "eo光（オプテージ）",
      "plans": [
        {
          "id": "net-1g",
          "name": "eo光ネット 1ギガコース（即割あり）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-18",
            "planId": "net-1g"
          },
          "note": "戸建て向け（ホームタイプ・メゾンタイプ）。即割（2年）あり。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "net-5g",
          "name": "eo光ネット 5ギガコース（即割あり）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-18",
            "planId": "net-5g"
          },
          "note": "戸建て向け（ホームタイプ・メゾンタイプ）。即割（2年）あり。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "net-10g",
          "name": "eo光ネット 10ギガコース（即割あり）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-18",
            "planId": "net-10g"
          },
          "note": "戸建て向け（ホームタイプ・メゾンタイプ）。即割（2年）あり。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "mansion",
          "name": "eo光ネット マンションタイプ",
          "segment": "home",
          "status": "open",
          "reason": "マンションの料金は建物ごとにちがい、公式の料金ページに一つの額が出ていない。請求額で比べる",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "bbiq",
      "name": "BBIQ（QTnet）",
      "plans": [
        {
          "id": "home-1g",
          "name": "ホーム（戸建て）1ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-4",
            "planId": "home-1g"
          },
          "note": "13か月目以降の通常料金。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "home-6g",
          "name": "ホーム（戸建て）6ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-4",
            "planId": "home-6g"
          },
          "note": "13か月目以降の通常料金。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "home-10g",
          "name": "ホーム（戸建て）10ギガ",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-4",
            "planId": "home-10g"
          },
          "note": "13か月目以降の通常料金。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "mansion-1g-low",
          "name": "マンション 1ギガ（加入戸数が多い建物）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-4",
            "planId": "mansion-1g-low"
          },
          "note": "13か月目以降の通常料金。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "mansion-1g-high",
          "name": "マンション 1ギガ（加入戸数が少ない建物）",
          "segment": "home",
          "status": "open",
          "from": {
            "productId": "prod-4-4",
            "planId": "mansion-1g-high"
          },
          "note": "13か月目以降の通常料金。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "pikara",
      "name": "ピカラ光（STNet・四国）",
      "plans": [
        {
          "id": "home-1g",
          "name": "ピカラ光ねっと1G ホームタイプ（どなたでも使えるプラン）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線使用料＋プロバイダー料金）",
              "yen": 4950,
              "sourceIds": [
                "pikara-h"
              ]
            }
          ],
          "note": "税抜4,500円（公式に税込4,950円の記載あり）。公式に「長く使うほど料金が下がる」プランとあり、これは載っている額（下がったあとの額は入れていない）。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "pikara-h"
          ]
        },
        {
          "id": "home-1g-denki",
          "name": "ピカラ光ねっと1G ホームタイプ（四国電力のでんきとセット）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線使用料＋プロバイダー料金）",
              "yen": 4620,
              "sourceIds": [
                "pikara-h"
              ]
            }
          ],
          "note": "税抜4,200円。四国電力の「おトクeプラン」「でんかeプラン」「でんかeマンションプラン」「昼トクeプラン」の契約者が対象。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "pikara-h"
          ]
        },
        {
          "id": "mansion-1g",
          "name": "ピカラ光ねっと1G マンションタイプ（どなたでも使えるプラン）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線使用料＋プロバイダー料金）",
              "yen": 3740,
              "sourceIds": [
                "pikara-m"
              ]
            }
          ],
          "note": "税抜3,400円。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "pikara-m"
          ]
        },
        {
          "id": "mansion-1g-denki",
          "name": "ピカラ光ねっと1G マンションタイプ（四国電力のでんきとセット）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "fixed",
              "label": "月額料金（回線使用料＋プロバイダー料金）",
              "yen": 3520,
              "sourceIds": [
                "pikara-m"
              ]
            }
          ],
          "note": "税抜3,200円。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": [
            "pikara-m"
          ]
        }
      ]
    },
    {
      "id": "usen",
      "name": "USEN光 plus（USEN NETWORKS）",
      "plans": [
        {
          "id": "family-new",
          "name": "ファミリー（戸建て）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-3-2",
            "planId": "family-new"
          },
          "note": "プロバイダ USEN NET v6 を含む。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        },
        {
          "id": "mansion-new",
          "name": "マンション（ビル・集合住宅）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-3-2",
            "planId": "mansion-new"
          },
          "note": "プロバイダ USEN NET v6 を含む。光電話・テレビ・Wi-Fiルーターのレンタル・工事費の分割は入れていない。",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "gmo",
      "name": "GMOとくとくBB光",
      "plans": [
        {
          "id": "all",
          "name": "GMOとくとくBB光（戸建て・マンション）",
          "segment": "home",
          "status": "open",
          "reason": "公式ページ（gmobb.jp）がこの環境から開けず（自動の確認画面で止まる）、額を確かめられなかった。請求額で比べる",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "ocn",
      "name": "OCN 光（旧NTTレゾナント）",
      "plans": [
        {
          "id": "all",
          "name": "OCN 光（戸建て・マンション）",
          "segment": "home",
          "status": "open",
          "reason": "新規受付は2023年6月30日に終わったと報じられているが、公式（ocn.ne.jp・ntt.com）がこの環境から開けず（403）、受付終了の告知も契約中の人の料金表も公式で確かめられなかった（そのため status は closed にしていない）。請求額で比べる。今の OCN はドコモ光（OCN インターネット）",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "megaegg",
      "name": "メガ・エッグ（エネルギア・コミュニケーションズ・中国地方）",
      "plans": [
        {
          "id": "all",
          "name": "メガ・エッグ 光ネット（戸建て・マンション）",
          "segment": "home",
          "status": "open",
          "reason": "公式（megaegg.ne.jp）が2回とも開けなかった（接続が切られる・503）。請求額で比べる",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "biz-other",
      "name": "法人向けのほかの光（NTT東日本 オフィスタイプ・OCN 光 IPoE など）",
      "plans": [
        {
          "id": "east-office",
          "name": "フレッツ 光ネクスト オフィスタイプ（NTT東日本）",
          "segment": "biz",
          "status": "open",
          "reason": "NTT東日本のビジネス向けストアのページがこの環境から開けず、額を確かめられなかった。請求額で比べる",
          "sourceIds": []
        },
        {
          "id": "ocn-biz",
          "name": "OCN 光 IPoE サービス（法人）",
          "segment": "biz",
          "status": "open",
          "reason": "公式（ntt.com）がこの環境から開けず（403）、額を確かめられなかった。請求額で比べる",
          "sourceIds": []
        }
      ]
    }
  ],
  notes: [
    "フレッツ光とプロバイダを別々に契約している方は、「フレッツ光（回線だけ）」の種類で回線の料金をくらべるか、ここで「ほかの会社」を選んで回線とプロバイダの請求額の合計を入れてくらべてください。"
  ],
};

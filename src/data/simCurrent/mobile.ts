// 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（公式で確かめた税込の額・出典つき）。形は ../simTypes.ts の SimCurrentCatalog。
import type { SimCurrentCatalog } from "../simTypes";

export const CATALOG: SimCurrentCatalog = {
  category: "mobile",
  sources: [
    { id: "dc_voice", label: "NTTドコモ 音声オプション（5分通話無料オプション・かけ放題オプション）（公式）", url: "https://www.docomo.ne.jp/charge/onsei_option/", checkedDate: "2026-12-18" },
    { id: "dc_max", label: "NTTドコモ ドコモ MAX（公式）", url: "https://www.docomo.ne.jp/charge/docomo_max/", checkedDate: "2026-12-18" },
    { id: "dc_max_pdf", label: "NTTドコモ 提供条件書「料金プラン（ドコモ MAX）」（公式PDF）", url: "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomo_max.pdf", checkedDate: "2026-12-18" },
    { id: "dc_poimax", label: "NTTドコモ ドコモ ポイ活 MAX（公式）", url: "https://www.docomo.ne.jp/charge/docomo_poikatsu_max/", checkedDate: "2026-12-18" },
    { id: "dc_poi20", label: "NTTドコモ ドコモ ポイ活 20（公式）", url: "https://www.docomo.ne.jp/charge/docomo_poikatsu_20/", checkedDate: "2026-12-18" },
    { id: "dc_mini2", label: "NTTドコモ ドコモ mini2（公式）", url: "https://www.docomo.ne.jp/charge/docomo_mini2/", checkedDate: "2026-12-18" },
    { id: "dc_mini2_pdf", label: "NTTドコモ 提供条件書「料金プラン（ドコモ mini2）」（公式PDF）", url: "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomo_mini2.pdf", checkedDate: "2026-12-18" },
    { id: "dc_mini", label: "NTTドコモ ドコモ mini（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/docomo_mini/", checkedDate: "2026-12-18" },
    { id: "dc_eximo", label: "NTTドコモ eximo（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/eximo/", checkedDate: "2026-12-18" },
    { id: "dc_eximopoi", label: "NTTドコモ eximo ポイ活（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/eximo_poikatsu/", checkedDate: "2026-12-18" },
    { id: "dc_5gpre", label: "NTTドコモ 5Gギガホ プレミア（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/5g-gigaho-premier/", checkedDate: "2026-12-18" },
    { id: "dc_5glite", label: "NTTドコモ 5Gギガライト（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/5g-gigalite/", checkedDate: "2026-12-18" },
    { id: "dc_5gho", label: "NTTドコモ 5Gギガホ（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/5g-gigaho/", checkedDate: "2026-12-18" },
    { id: "dc_gpre", label: "NTTドコモ ギガホ プレミア（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/gigaho-premier/", checkedDate: "2026-12-18" },
    { id: "dc_glite", label: "NTTドコモ ギガライト（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/gigalite-2/", checkedDate: "2026-12-18" },
    { id: "dc_gho", label: "NTTドコモ ギガホ（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/gigaho-2/", checkedDate: "2026-12-18" },
    { id: "dc_kakeho", label: "NTTドコモ カケホーダイプラン（公式・新規受付終了）", url: "https://www.docomo.ne.jp/charge/kakeho/", checkedDate: "2026-12-18" },
    { id: "dc_keitai", label: "NTTドコモ ケータイプラン（公式）", url: "https://www.docomo.ne.jp/charge/keitaiplan-2/", checkedDate: "2026-12-18" },
    { id: "dc_closed", label: "NTTドコモ 新規申込み受付が終了の料金プラン・割引など（公式）", url: "https://www.docomo.ne.jp/charge/bill_plan/plan/", checkedDate: "2026-12-18" },
    { id: "dc_bizkake", label: "NTTドコモ 提供条件書「料金プラン（ドコモ Biz かけ放題）」（公式PDF）", url: "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomobiz_kakehodai.pdf", checkedDate: "2026-12-18" },
    { id: "irumo", label: "irumo 料金プラン（ドコモ公式）", url: "https://irumo.docomo.ne.jp/plan", checkedDate: "2026-12-18" },
    { id: "ahamo", label: "ahamo 料金プラン（公式）", url: "https://ahamo.com/plan/", checkedDate: "2026-12-18" },
    { id: "au_plans", label: "au スマートフォンの料金プラン一覧（公式）", url: "https://www.au.com/mobile/charge/smartphone/plan/", checkedDate: "2026-12-18" },
    { id: "au_vl", label: "au auバリューリンクプラン（公式）", url: "https://www.au.com/mobile/charge/smartphone/plan/auvaluelink/", checkedDate: "2026-12-18" },
    { id: "au_maxp", label: "au 使い放題MAX＋ 5G／4G（公式）", url: "https://www.au.com/mobile/charge/smartphone/plan/data-unlimited-plus/", checkedDate: "2026-12-18" },
    { id: "au_minip", label: "au スマホミニプラン＋ 5G／4G（公式）", url: "https://www.au.com/mobile/charge/smartphone/plan/sp-mini-plus/", checkedDate: "2026-12-18" },
    { id: "au_ended", label: "au 新規お申し込み受付を終了した料金プラン（公式）", url: "https://www.au.com/mobile/charge/application-ended/", checkedDate: "2026-12-18" },
    { id: "au_max", label: "au 使い放題MAX 5G／4G（公式・受付終了）", url: "https://www.au.com/mobile/charge/application-ended/data-unlimited/", checkedDate: "2026-12-18" },
    { id: "au_mini", label: "au スマホミニプラン 5G／4G（公式・受付終了）", url: "https://www.au.com/mobile/charge/application-ended/sp-mini/", checkedDate: "2026-12-18" },
    { id: "au_pit5g", label: "au ピタットプラン 5G（公式・受付終了）", url: "https://www.au.com/mobile/charge/application-ended/5g-pitatto/", checkedDate: "2026-12-18" },
    { id: "kddi_biz", label: "KDDI 法人向け 料金プラン一覧（公式）", url: "https://biz.kddi.com/service/mobile/charge/", checkedDate: "2026-12-18" },
    { id: "kddi_vl", label: "KDDI 法人向け auバリューリンクプラン（公式）", url: "https://biz.kddi.com/service/mobile/charge/value-link/", checkedDate: "2026-12-18" },
    { id: "povo_spec", label: "povo2.0 プラン詳細（公式）", url: "https://povo.jp/spec/", checkedDate: "2026-12-18" },
    { id: "povo_5k", label: "povo2.0 5分以内通話かけ放題（公式）", url: "https://povo.jp/spec/topping/5-kakeho/", checkedDate: "2026-12-18" },
    { id: "povo_k", label: "povo2.0 通話かけ放題（公式）", url: "https://povo.jp/spec/topping/kakeho/", checkedDate: "2026-12-18" },
    { id: "uq_plan", label: "UQ mobile 料金プラン（公式）", url: "https://www.uqwimax.jp/mobile/plan/", checkedDate: "2026-12-18" },
    { id: "uq_tt2", label: "UQ mobile トクトクプラン2（公式）", url: "https://www.uqwimax.jp/mobile/plan/tokutoku2/", checkedDate: "2026-12-18" },
    { id: "uq_kpv", label: "UQ mobile コミコミプランバリュー（公式）", url: "https://www.uqwimax.jp/mobile/plan/komikomi-pv/", checkedDate: "2026-12-18" },
    { id: "uq_mm", label: "UQ mobile ミニミニプラン（公式・新規受付終了）", url: "https://www.uqwimax.jp/mobile/plan/minimini/", checkedDate: "2026-12-18" },
    { id: "uq_tt", label: "UQ mobile トクトクプラン（公式・新規受付終了）", url: "https://www.uqwimax.jp/mobile/plan/tokutoku/", checkedDate: "2026-12-18" },
    { id: "uq_kp", label: "UQ mobile コミコミプラン＋（公式・新規受付終了）", url: "https://www.uqwimax.jp/mobile/plan/komikomi-plus/", checkedDate: "2026-12-18" },
    { id: "sb_plans", label: "ソフトバンク 料金プラン一覧（公式）", url: "https://www.softbank.jp/mobile/price_plan/", checkedDate: "2026-12-18" },
    { id: "sb_pt2", label: "ソフトバンク ペイトク２（公式）", url: "https://www.softbank.jp/mobile/price_plan/data/paytoku2/", checkedDate: "2026-12-18" },
    { id: "sb_teigaku", label: "ソフトバンク テイガク無制限（個人・公式）", url: "https://www.softbank.jp/mobile/price_plan/data/teigaku-museigen/", checkedDate: "2026-12-18" },
    { id: "sb_mf2", label: "ソフトバンク ミニフィット２（個人・公式）", url: "https://www.softbank.jp/mobile/price_plan/data/minifit2/", checkedDate: "2026-12-18" },
    { id: "sb_keitai", label: "ソフトバンク ケータイの料金プラン（個人・公式）", url: "https://www.softbank.jp/mobile/price_plan/keitai/", checkedDate: "2026-12-18" },
    { id: "sb_closed", label: "ソフトバンク 以前の料金プラン（公式）", url: "https://www.softbank.jp/mobile/price_plan/closed/", checkedDate: "2026-12-18" },
    { id: "sb_pt", label: "ソフトバンク ペイトク（公式・新規受付終了）", url: "https://www.softbank.jp/mobile/price_plan/data/paytoku/", checkedDate: "2026-12-18" },
    { id: "sb_mh", label: "ソフトバンク メリハリ無制限＋（個人・公式・新規受付終了）", url: "https://www.softbank.jp/mobile/price_plan/data/merihari-unlimited-plus/", checkedDate: "2026-12-18" },
    { id: "sb_mfp", label: "ソフトバンク ミニフィットプラン＋（個人・公式・新規受付終了）", url: "https://www.softbank.jp/mobile/price_plan/data/minifit-plan-plus/", checkedDate: "2026-12-18" },
    { id: "sbb_plans", label: "ソフトバンク 法人 料金プラン一覧（公式）", url: "https://www.softbank.jp/business/service/mobile/price-plan/", checkedDate: "2026-12-18" },
    { id: "sbb_mh", label: "ソフトバンク 法人 メリハリ無制限＋（公式・新規受付終了）", url: "https://www.softbank.jp/business/service/mobile/price-plan/merihari-unlimited-plus", checkedDate: "2026-12-18" },
    { id: "sbb_mfp", label: "ソフトバンク 法人 ミニフィットプラン＋（公式・新規受付終了）", url: "https://www.softbank.jp/business/service/mobile/price-plan/minifit-plan-plus", checkedDate: "2026-12-18" },
    { id: "sbb_suma", label: "ソフトバンク 法人 スマ放題（公式・新規受付終了）", url: "https://www.softbank.jp/biz/mobile/priceplan/sumahodai/", checkedDate: "2026-12-18" },
    { id: "linemo", label: "LINEMO 料金プラン（公式）", url: "https://www.linemo.jp/plan/", checkedDate: "2026-12-18" },
    { id: "ym", label: "ワイモバイル 料金プラン（公式）", url: "https://www.ymobile.jp/plan/", checkedDate: "2026-12-18" },
    { id: "rk", label: "楽天モバイル Rakuten最強プラン（公式）", url: "https://network.mobile.rakuten.co.jp/fee/saikyo-plan/", checkedDate: "2026-12-18" },
    { id: "rkb", label: "楽天モバイル 法人 料金プラン（公式）", url: "https://business.mobile.rakuten.co.jp/fee/", checkedDate: "2026-12-18" },
  ],
  companies: [
    {
      "id": "docomo",
      "name": "NTTドコモ",
      "plans": [
        {
          "id": "docomo-max-1",
          "name": "ドコモ MAX（1GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ MAX（1GBまで）（1回線）",
              "input": "lines",
              "yen": 5698,
              "sourceIds": [
                "dc_max",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。法人名義はビジネスメンバーズ割（税込275円／月）・6回線以上で社員割（税込275円／月）が当たるが、加入の条件があるので入れていない",
          "sourceIds": [
            "dc_max",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-max-3",
          "name": "ドコモ MAX（3GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ MAX（3GBまで）（1回線）",
              "input": "lines",
              "yen": 6798,
              "sourceIds": [
                "dc_max",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。法人名義はビジネスメンバーズ割（税込275円／月）・6回線以上で社員割（税込275円／月）が当たるが、加入の条件があるので入れていない",
          "sourceIds": [
            "dc_max",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-max-unl",
          "name": "ドコモ MAX（無制限）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ MAX（無制限）（1回線）",
              "input": "lines",
              "yen": 8448,
              "sourceIds": [
                "dc_max",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。法人名義はビジネスメンバーズ割（税込275円／月）・6回線以上で社員割（税込275円／月）が当たるが、加入の条件があるので入れていない",
          "sourceIds": [
            "dc_max",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-poimax",
          "name": "ドコモ ポイ活 MAX",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ ポイ活 MAX（1回線）",
              "input": "lines",
              "yen": 11748,
              "sourceIds": [
                "dc_poimax"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。ポイント還元は入れていない",
          "sourceIds": [
            "dc_poimax",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-poi20-20",
          "name": "ドコモ ポイ活 20（20GBまで）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ ポイ活 20（20GBまで）（1回線）",
              "input": "lines",
              "yen": 7898,
              "sourceIds": [
                "dc_poi20"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。ポイント還元は入れていない",
          "sourceIds": [
            "dc_poi20",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-poi20-unl",
          "name": "ドコモ ポイ活 20（20GB超〜無制限）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ ポイ活 20（20GB超〜無制限）（1回線）",
              "input": "lines",
              "yen": 9570,
              "sourceIds": [
                "dc_poi20"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "dc_poi20",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-mini2-6",
          "name": "ドコモ mini2（6GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ mini2（6GBまで）（1回線）",
              "input": "lines",
              "yen": 3278,
              "sourceIds": [
                "dc_mini2",
                "dc_mini2_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。法人名義はビジネスメンバーズ割（税込275円／月）・6回線以上で社員割（税込275円／月）が当たるが、加入の条件があるので入れていない。2026年12月1日提供開始",
          "sourceIds": [
            "dc_mini2",
            "dc_mini2_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-mini2-12",
          "name": "ドコモ mini2（12GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ mini2（12GBまで）（1回線）",
              "input": "lines",
              "yen": 4598,
              "sourceIds": [
                "dc_mini2",
                "dc_mini2_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。法人名義はビジネスメンバーズ割（税込275円／月）・6回線以上で社員割（税込275円／月）が当たるが、加入の条件があるので入れていない",
          "sourceIds": [
            "dc_mini2",
            "dc_mini2_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-keitai",
          "name": "ケータイプラン（ガラケー・定期契約なし）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ケータイプラン（ガラケー・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 1617,
              "sourceIds": [
                "dc_keitai"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_keitai"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_keitai"
              ]
            }
          ],
          "note": "データ100MB・家族間通話無料。2年定期契約あり（1,430円）は2021年10月1日以降新規加入不可。2019年9月30日以前の契約は額が異なる。通話オプションの額は2023年7月1日以降の申込み",
          "sourceIds": [
            "dc_keitai"
          ]
        },
        {
          "id": "docomo-bizkake",
          "name": "ドコモ Biz かけ放題（2GB・国内通話無料）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ Biz かけ放題（2GB・国内通話無料）（1回線）",
              "input": "lines",
              "yen": 3553,
              "sourceIds": [
                "dc_bizkake"
              ]
            }
          ],
          "note": "国内通話が無料（月額に込み）なので準定額・かけ放題の回線は足さない。指定ISP（spモード等330円）込みの額。ビジネスメンバーズ割（税込275円）は加入が条件なので入れていない。税抜3,230円（公式に税込3,553円とも記載）",
          "sourceIds": [
            "dc_bizkake"
          ]
        },
        {
          "id": "docomo-mini-4",
          "name": "ドコモ mini（4GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ mini（4GBまで）（1回線）",
              "input": "lines",
              "yen": 2750,
              "sourceIds": [
                "dc_mini"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）。2026年11月30日 新規受付終了（後継はドコモ mini2）",
          "sourceIds": [
            "dc_mini",
            "dc_voice"
          ]
        },
        {
          "id": "docomo-mini-10",
          "name": "ドコモ mini（10GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ドコモ mini（10GBまで）（1回線）",
              "input": "lines",
              "yen": 3850,
              "sourceIds": [
                "dc_mini"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（2回線550円・3回線以上1,210円）・dカードお支払割・ドコモ光／home 5G セット割（1,210円）・ドコモでんきセット割・長期利用割は、条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "dc_mini",
            "dc_voice"
          ]
        },
        {
          "id": "eximo-1",
          "name": "eximo（1GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "eximo（1GBまで）（1回線）",
              "input": "lines",
              "yen": 5115,
              "sourceIds": [
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。2025年6月4日 新規受付終了",
          "sourceIds": [
            "dc_eximo",
            "dc_voice"
          ]
        },
        {
          "id": "eximo-3",
          "name": "eximo（3GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "eximo（3GBまで）（1回線）",
              "input": "lines",
              "yen": 6215,
              "sourceIds": [
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_eximo",
            "dc_voice"
          ]
        },
        {
          "id": "eximo-unl",
          "name": "eximo（無制限）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "eximo（無制限）（1回線）",
              "input": "lines",
              "yen": 7865,
              "sourceIds": [
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_eximo",
            "dc_voice"
          ]
        },
        {
          "id": "eximo-poi",
          "name": "eximo ポイ活",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "eximo ポイ活（1回線）",
              "input": "lines",
              "yen": 11165,
              "sourceIds": [
                "dc_eximopoi"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "ISP料金330円込み。割引（みんなドコモ割・セット割・dカードお支払割187円）とポイントは入れていない。2025年6月4日 新規受付終了",
          "sourceIds": [
            "dc_eximopoi",
            "dc_voice"
          ]
        },
        {
          "id": "irumo-05",
          "name": "irumo（0.5GB）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "irumo（0.5GB）（1回線）",
              "input": "lines",
              "yen": 660,
              "sourceIds": [
                "irumo",
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "irumo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "irumo"
              ]
            }
          ],
          "note": "0.5GBはセット割・dカードお支払割の対象外。2025年6月4日 新規受付終了（eximo のページに記載）",
          "sourceIds": [
            "dc_eximo",
            "irumo"
          ]
        },
        {
          "id": "irumo-3",
          "name": "irumo（3GB）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "irumo（3GB）（1回線）",
              "input": "lines",
              "yen": 2497,
              "sourceIds": [
                "irumo",
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "irumo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "irumo"
              ]
            }
          ],
          "note": "セット割（1,100円）・dカードお支払割（187円）は入れていない",
          "sourceIds": [
            "dc_eximo",
            "irumo"
          ]
        },
        {
          "id": "irumo-6",
          "name": "irumo（6GB）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "irumo（6GB）（1回線）",
              "input": "lines",
              "yen": 3157,
              "sourceIds": [
                "irumo",
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "irumo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "irumo"
              ]
            }
          ],
          "note": "同上",
          "sourceIds": [
            "dc_eximo",
            "irumo"
          ]
        },
        {
          "id": "irumo-9",
          "name": "irumo（9GB）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "irumo（9GB）（1回線）",
              "input": "lines",
              "yen": 3707,
              "sourceIds": [
                "irumo",
                "dc_eximo"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "irumo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "irumo"
              ]
            }
          ],
          "note": "同上",
          "sourceIds": [
            "dc_eximo",
            "irumo"
          ]
        },
        {
          "id": "5g-gigaho-premier-3",
          "name": "5Gギガホ プレミア（3GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガホ プレミア（3GBまで）（1回線）",
              "input": "lines",
              "yen": 6215,
              "sourceIds": [
                "dc_5gpre",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。2023年6月30日 新規受付終了",
          "sourceIds": [
            "dc_5gpre",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "5g-gigaho-premier-unl",
          "name": "5Gギガホ プレミア（無制限）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガホ プレミア（無制限）（1回線）",
              "input": "lines",
              "yen": 7865,
              "sourceIds": [
                "dc_5gpre",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_5gpre",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "5g-gigalite-1",
          "name": "5Gギガライト（1GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガライト（1GBまで）（1回線）",
              "input": "lines",
              "yen": 3795,
              "sourceIds": [
                "dc_5glite",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。2023年6月30日 新規受付終了",
          "sourceIds": [
            "dc_5glite",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "5g-gigalite-3",
          "name": "5Gギガライト（3GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガライト（3GBまで）（1回線）",
              "input": "lines",
              "yen": 4895,
              "sourceIds": [
                "dc_5glite",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_5glite",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "5g-gigalite-5",
          "name": "5Gギガライト（5GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガライト（5GBまで）（1回線）",
              "input": "lines",
              "yen": 5995,
              "sourceIds": [
                "dc_5glite",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_5glite",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "5g-gigalite-7",
          "name": "5Gギガライト（7GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガライト（7GBまで）（1回線）",
              "input": "lines",
              "yen": 7095,
              "sourceIds": [
                "dc_5glite",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_5glite",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "5g-gigaho",
          "name": "5Gギガホ（100GB）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "5Gギガホ（100GB）（1回線）",
              "input": "lines",
              "yen": 8965,
              "sourceIds": [
                "dc_5gho",
                "dc_max_pdf"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。2021年3月31日 新規受付終了",
          "sourceIds": [
            "dc_5gho",
            "dc_max_pdf",
            "dc_voice"
          ]
        },
        {
          "id": "gigaho-premier-3",
          "name": "ギガホ プレミア（3GBまで・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガホ プレミア（3GBまで・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 6105,
              "sourceIds": [
                "dc_gpre"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。定期契約ありは3GBまで5,918円・60GBまで7,568円（2021年10月1日から定期契約は受付なし）。2023年6月30日 新規受付終了",
          "sourceIds": [
            "dc_gpre",
            "dc_voice"
          ]
        },
        {
          "id": "gigaho-premier-60",
          "name": "ギガホ プレミア（60GBまで・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガホ プレミア（60GBまで・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 7755,
              "sourceIds": [
                "dc_gpre"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_gpre",
            "dc_voice"
          ]
        },
        {
          "id": "gigalite-1",
          "name": "ギガライト（1GBまで・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガライト（1GBまで・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 3795,
              "sourceIds": [
                "dc_glite"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。2023年6月30日 新規受付終了",
          "sourceIds": [
            "dc_glite",
            "dc_voice"
          ]
        },
        {
          "id": "gigalite-3",
          "name": "ギガライト（3GBまで・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガライト（3GBまで・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 4895,
              "sourceIds": [
                "dc_glite"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_glite",
            "dc_voice"
          ]
        },
        {
          "id": "gigalite-5",
          "name": "ギガライト（5GBまで・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガライト（5GBまで・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 5995,
              "sourceIds": [
                "dc_glite"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_glite",
            "dc_voice"
          ]
        },
        {
          "id": "gigalite-7",
          "name": "ギガライト（7GBまで・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガライト（7GBまで・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 7095,
              "sourceIds": [
                "dc_glite"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）",
          "sourceIds": [
            "dc_glite",
            "dc_voice"
          ]
        },
        {
          "id": "gigaho",
          "name": "ギガホ（30GB・定期契約なし）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ギガホ（30GB・定期契約なし）（1回線）",
              "input": "lines",
              "yen": 8415,
              "sourceIds": [
                "dc_gho"
              ]
            },
            {
              "kind": "per",
              "label": "5分通話無料オプション（1回5分以内の国内通話が無料）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "dc_voice"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション（24時間国内通話が無料）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "dc_voice"
              ]
            }
          ],
          "note": "みんなドコモ割（3回線以上1,100円）・ドコモ光セット割・dカードお支払割（187円）は条件が契約ごとにちがうので入れていない（割引前の額）。通話オプションの額は2023年7月1日以降に申し込んだ場合（それより前は5分770円・かけ放題1,870円）。2021年3月31日 新規受付終了",
          "sourceIds": [
            "dc_gho",
            "dc_voice"
          ]
        },
        {
          "id": "kakeho",
          "name": "カケホーダイプラン（スマホ／タブ）",
          "segment": "home",
          "status": "closed",
          "reason": "月額基本使用料（2年定期あり3,300円・なし4,950円）にパケットパック（ベーシックパック 3,190円〜7,700円 など）と spモード（330円）を組み合わせる形で、組み合わせが契約ごとにちがうため1つの額にできない",
          "note": "2019年5月31日 新規受付終了。国内通話は基本使用料に込み",
          "sourceIds": [
            "dc_kakeho",
            "dc_closed"
          ]
        },
        {
          "id": "kakeho-light",
          "name": "カケホーダイライトプラン・シンプルプラン・Xi／FOMA の旧プラン",
          "segment": "home",
          "status": "closed",
          "reason": "パケットパックとの組み合わせで決まるうえ、各プランの額を1つずつ確かめていない",
          "sourceIds": [
            "dc_closed"
          ]
        },
        {
          "id": "docomo-biz-unl",
          "name": "ドコモBiz データ無制限（法人）",
          "segment": "biz",
          "status": "open",
          "reason": "法人向けの公式ページ（ntt.com）が開けず（403）、額を確かめられなかった",
          "sourceIds": []
        }
      ]
    },
    {
      "id": "ahamo",
      "name": "ahamo（ドコモ）",
      "plans": [
        {
          "id": "ahamo-40",
          "name": "ahamo（40GB）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ahamo（40GB）（1回線）",
              "input": "lines",
              "yen": 3135,
              "sourceIds": [
                "ahamo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1100,
              "sourceIds": [
                "ahamo"
              ]
            }
          ],
          "note": "1回5分以内の国内通話は料金に込み（準定額の回線は足さない）",
          "sourceIds": [
            "ahamo"
          ]
        },
        {
          "id": "ahamo-60",
          "name": "ahamo（60GB）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ahamo（60GB）（1回線）",
              "input": "lines",
              "yen": 4125,
              "sourceIds": [
                "ahamo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1100,
              "sourceIds": [
                "ahamo"
              ]
            }
          ],
          "note": "同上",
          "sourceIds": [
            "ahamo"
          ]
        },
        {
          "id": "ahamo-120",
          "name": "ahamo（120GB）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ahamo（120GB）（1回線）",
              "input": "lines",
              "yen": 5115,
              "sourceIds": [
                "ahamo"
              ]
            },
            {
              "kind": "per",
              "label": "かけ放題オプション",
              "input": "full",
              "yen": 1100,
              "sourceIds": [
                "ahamo"
              ]
            }
          ],
          "note": "同上",
          "sourceIds": [
            "ahamo"
          ]
        }
      ]
    },
    {
      "id": "au",
      "name": "au（KDDI）",
      "plans": [
        {
          "id": "au-valuelink",
          "name": "auバリューリンクプラン",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "auバリューリンクプラン（1回線）",
              "input": "lines",
              "yen": 8008,
              "sourceIds": [
                "au_vl",
                "kddi_vl"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額ライト2（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "au_plans"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額2（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "au_plans"
              ]
            }
          ],
          "note": "家族割プラス（3人以上1,210円・2人550円）・auスマートバリュー（1,100円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない（割引前の額）。法人は法人割プラス（3回線以上1,210円・2回線660円）",
          "sourceIds": [
            "au_plans",
            "au_vl",
            "kddi_vl"
          ]
        },
        {
          "id": "au-max-plus",
          "name": "使い放題MAX＋ 5G／4G",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "使い放題MAX＋ 5G／4G（1回線）",
              "input": "lines",
              "yen": 7788,
              "sourceIds": [
                "au_maxp",
                "kddi_biz"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額ライト2（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "au_plans"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額2（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "au_plans"
              ]
            }
          ],
          "note": "家族割プラス（3人以上1,210円・2人550円）・auスマートバリュー（1,100円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "au_maxp",
            "au_plans",
            "kddi_biz"
          ]
        },
        {
          "id": "au-mini-plus-1",
          "name": "スマホミニプラン＋ 5G／4G（1GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン＋ 5G／4G（1GBまで）（1回線）",
              "input": "lines",
              "yen": 4928,
              "sourceIds": [
                "au_minip",
                "kddi_biz"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額ライト2（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "au_plans"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額2（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "au_plans"
              ]
            }
          ],
          "note": "家族割プラス（3人以上1,210円・2人550円）・auスマートバリュー（1,100円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "au_minip",
            "au_plans",
            "kddi_biz"
          ]
        },
        {
          "id": "au-mini-plus-3",
          "name": "スマホミニプラン＋ 5G／4G（3GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン＋ 5G／4G（3GBまで）（1回線）",
              "input": "lines",
              "yen": 6578,
              "sourceIds": [
                "au_minip",
                "kddi_biz"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額ライト2（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "au_plans"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額2（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "au_plans"
              ]
            }
          ],
          "note": "家族割プラス（3人以上1,210円・2人550円）・auスマートバリュー（1,100円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "au_minip",
            "au_plans",
            "kddi_biz"
          ]
        },
        {
          "id": "au-mini-plus-5",
          "name": "スマホミニプラン＋ 5G／4G（5GBまで）",
          "segment": "both",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン＋ 5G／4G（5GBまで）（1回線）",
              "input": "lines",
              "yen": 8228,
              "sourceIds": [
                "au_minip",
                "kddi_biz"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額ライト2（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "au_plans"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額2（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "au_plans"
              ]
            }
          ],
          "note": "家族割プラス（3人以上1,210円・2人550円）・auスマートバリュー（1,100円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "au_minip",
            "au_plans",
            "kddi_biz"
          ]
        },
        {
          "id": "au-max",
          "name": "使い放題MAX 5G／4G",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "使い放題MAX 5G／4G（1回線）",
              "input": "lines",
              "yen": 7568,
              "sourceIds": [
                "au_max",
                "au_ended",
                "kddi_biz"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない。2024年12月2日 受付終了",
          "sourceIds": [
            "au_ended",
            "au_max",
            "kddi_biz"
          ]
        },
        {
          "id": "au-max-3gb",
          "name": "使い放題MAX 5G／4G（3GB以下の月）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "使い放題MAX 5G／4G（3GB以下の月）（1回線）",
              "input": "lines",
              "yen": 5918,
              "sourceIds": [
                "au_max"
              ]
            }
          ],
          "note": "7,568円から「3GB以下の月は1,650円割引」（自動）を引いた額。家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない",
          "sourceIds": [
            "au_max"
          ]
        },
        {
          "id": "au-mini-1",
          "name": "スマホミニプラン 5G／4G（1GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン 5G／4G（1GBまで）（1回線）",
              "input": "lines",
              "yen": 3685,
              "sourceIds": [
                "au_mini",
                "au_ended",
                "kddi_biz"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない。2024年12月2日 受付終了",
          "sourceIds": [
            "au_ended",
            "au_mini",
            "kddi_biz"
          ]
        },
        {
          "id": "au-mini-2",
          "name": "スマホミニプラン 5G／4G（2GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン 5G／4G（2GBまで）（1回線）",
              "input": "lines",
              "yen": 4785,
              "sourceIds": [
                "au_mini"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない",
          "sourceIds": [
            "au_mini"
          ]
        },
        {
          "id": "au-mini-3",
          "name": "スマホミニプラン 5G／4G（3GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン 5G／4G（3GBまで）（1回線）",
              "input": "lines",
              "yen": 5885,
              "sourceIds": [
                "au_mini"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない",
          "sourceIds": [
            "au_mini"
          ]
        },
        {
          "id": "au-mini-4",
          "name": "スマホミニプラン 5G／4G（4GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "スマホミニプラン 5G／4G（4GBまで）（1回線）",
              "input": "lines",
              "yen": 6435,
              "sourceIds": [
                "au_mini"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない",
          "sourceIds": [
            "au_mini"
          ]
        },
        {
          "id": "au-pitatto5g-1",
          "name": "ピタットプラン 5G（1GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ピタットプラン 5G（1GBまで）（1回線）",
              "input": "lines",
              "yen": 3685,
              "sourceIds": [
                "au_pit5g",
                "au_ended"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない。2023年1月31日 受付終了",
          "sourceIds": [
            "au_ended",
            "au_pit5g"
          ]
        },
        {
          "id": "au-pitatto5g-4",
          "name": "ピタットプラン 5G（4GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ピタットプラン 5G（4GBまで）（1回線）",
              "input": "lines",
              "yen": 5335,
              "sourceIds": [
                "au_pit5g"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない",
          "sourceIds": [
            "au_pit5g"
          ]
        },
        {
          "id": "au-pitatto5g-7",
          "name": "ピタットプラン 5G（7GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ピタットプラン 5G（7GBまで）（1回線）",
              "input": "lines",
              "yen": 6985,
              "sourceIds": [
                "au_pit5g"
              ]
            }
          ],
          "note": "家族割プラス・auスマートバリュー・au PAY カードお支払い割は条件が契約ごとにちがうので入れていない（割引前の額）。受付終了プランの通話オプションの額は公式で確かめていないので入れていない",
          "sourceIds": [
            "au_pit5g"
          ]
        },
        {
          "id": "au-pitatto4g",
          "name": "ピタットプラン 4G LTE・新auピタットプラン・auピタットプラン",
          "segment": "home",
          "status": "closed",
          "reason": "各プランの今の額を1つずつ確かめていない",
          "note": "受付終了：ピタットプラン 4G LTE 2023年1月31日、新auピタットプラン 2019年9月30日、auピタットプラン 2019年6月30日",
          "sourceIds": [
            "au_ended"
          ]
        },
        {
          "id": "au-flat",
          "name": "auフラットプラン（20N・25 NetflixパックN・7プラスN など）・auデータMAXプラン",
          "segment": "home",
          "status": "closed",
          "reason": "各プランの今の額を1つずつ確かめていない",
          "note": "2019〜2020年に受付終了",
          "sourceIds": [
            "au_ended"
          ]
        },
        {
          "id": "au-keitai",
          "name": "ケータイプラン（au VoLTE対応ケータイ）",
          "segment": "both",
          "status": "open",
          "reason": "公式の料金ページが開けず（404）額を確かめられなかった",
          "note": "通話定額（1,870円）・通話定額ライト（770円）がケータイ向けとして一覧に出ている",
          "sourceIds": [
            "au_plans",
            "kddi_biz"
          ]
        },
        {
          "id": "au-biz-closed",
          "name": "スマホスタートプラン・VKプラン・カケホ／スーパーカケホ（法人）など",
          "segment": "biz",
          "status": "closed",
          "reason": "各プランの今の額を確かめていない",
          "sourceIds": [
            "kddi_biz"
          ]
        }
      ]
    },
    {
      "id": "povo",
      "name": "povo2.0（KDDI）",
      "plans": [
        {
          "id": "povo-3gb",
          "name": "povo2.0（基本料0円＋データ追加3GB／30日を毎月）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "povo2.0（基本料0円＋データ追加3GB／30日を毎月）（1回線）",
              "input": "lines",
              "yen": 990,
              "sourceIds": [
                "povo_spec"
              ]
            },
            {
              "kind": "per",
              "label": "5分以内通話かけ放題",
              "input": "semi",
              "yen": 550,
              "sourceIds": [
                "povo_5k"
              ]
            },
            {
              "kind": "per",
              "label": "通話かけ放題",
              "input": "full",
              "yen": 1650,
              "sourceIds": [
                "povo_k"
              ]
            }
          ],
          "note": "基本料0円でトッピングを買う形。30日ごとのトッピングを毎月1回買うとした額（月と30日のずれは入れていない）",
          "sourceIds": [
            "povo_5k",
            "povo_k",
            "povo_spec"
          ]
        },
        {
          "id": "povo-120gb",
          "name": "povo2.0（データ追加120GB／365日を12で割った額）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "povo2.0（データ追加120GB／365日を12で割った額）（1回線）",
              "input": "lines",
              "yen": 1800,
              "sourceIds": [
                "povo_spec"
              ]
            },
            {
              "kind": "per",
              "label": "5分以内通話かけ放題",
              "input": "semi",
              "yen": 550,
              "sourceIds": [
                "povo_5k"
              ]
            },
            {
              "kind": "per",
              "label": "通話かけ放題",
              "input": "full",
              "yen": 1650,
              "sourceIds": [
                "povo_k"
              ]
            }
          ],
          "note": "120GB（365日間）21,600円を12か月で割った額。1年分を前払いする",
          "sourceIds": [
            "povo_5k",
            "povo_k",
            "povo_spec"
          ]
        }
      ]
    },
    {
      "id": "uqmobile",
      "name": "UQ mobile（KDDI）",
      "plans": [
        {
          "id": "uq-tt2-5",
          "name": "トクトクプラン2（5GB以下の月）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "トクトクプラン2（5GB以下の月）（1回線）",
              "input": "lines",
              "yen": 2948,
              "sourceIds": [
                "uq_tt2"
              ]
            },
            {
              "kind": "per",
              "label": "通話放題（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "uq_tt2"
              ]
            }
          ],
          "note": "割引前4,048円から「〜5GB利用時の割引」1,100円（5GB以下の月だけ自動）を引いた額。自宅セット割（1,100円）・家族セット割（550円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない。通話放題ライトの額は公式で確かめられなかったので準定額は入れていない",
          "sourceIds": [
            "uq_tt2"
          ]
        },
        {
          "id": "uq-tt2-30",
          "name": "トクトクプラン2（5GB超〜30GB）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "トクトクプラン2（5GB超〜30GB）（1回線）",
              "input": "lines",
              "yen": 4048,
              "sourceIds": [
                "uq_tt2"
              ]
            },
            {
              "kind": "per",
              "label": "通話放題（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "uq_tt2"
              ]
            }
          ],
          "note": "自宅セット割（1,100円）・家族セット割（550円）・au PAY カードお支払い割（220円）は条件が契約ごとにちがうので入れていない。通話放題ライトの額は公式で確かめられなかったので準定額は入れていない",
          "sourceIds": [
            "uq_tt2"
          ]
        },
        {
          "id": "uq-kpv",
          "name": "コミコミプランバリュー（35GB・10分かけ放題込み）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "コミコミプランバリュー（35GB・10分かけ放題込み）（1回線）",
              "input": "lines",
              "yen": 3828,
              "sourceIds": [
                "uq_kpv"
              ]
            }
          ],
          "note": "1回10分以内の国内通話は料金に込み（準定額の回線は足さない）。最初の13か月だけの UQコミコミおトク割（660円）は入れていない。24時間かけ放題の追加額はこのページで確かめていない",
          "sourceIds": [
            "uq_kpv"
          ]
        },
        {
          "id": "uq-minimini",
          "name": "ミニミニプラン（5GB）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ミニミニプラン（5GB）（1回線）",
              "input": "lines",
              "yen": 2475,
              "sourceIds": [
                "uq_mm"
              ]
            }
          ],
          "note": "2025年6月2日 新規受付終了。割引・通話オプションは入れていない",
          "sourceIds": [
            "uq_mm"
          ]
        },
        {
          "id": "uq-tt",
          "name": "トクトクプラン（〜17GB）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "トクトクプラン（〜17GB）（1回線）",
              "input": "lines",
              "yen": 3685,
              "sourceIds": [
                "uq_tt"
              ]
            }
          ],
          "note": "2025年6月2日 新規受付終了。1GB以下の月の割引の額はページで確かめられず入れていない",
          "sourceIds": [
            "uq_tt"
          ]
        },
        {
          "id": "uq-kp",
          "name": "コミコミプラン＋（35GB・10分かけ放題込み）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "コミコミプラン＋（35GB・10分かけ放題込み）（1回線）",
              "input": "lines",
              "yen": 3498,
              "sourceIds": [
                "uq_kp"
              ]
            }
          ],
          "note": "2025年6月2日 新規受付終了。10分以内の国内通話は料金に込み",
          "sourceIds": [
            "uq_kp"
          ]
        },
        {
          "id": "uq-old",
          "name": "コミコミプラン・くりこしプラン +5G・くりこしプランS/M/L・スマホプランS/R",
          "segment": "home",
          "status": "closed",
          "reason": "各プランの今の額を確かめていない",
          "note": "受付終了：コミコミプラン 2024年11月11日、くりこしプラン +5G 2023年5月31日、くりこしプランS/M/L 2021年9月1日、スマホプランS/R 2021年1月31日",
          "sourceIds": [
            "uq_plan"
          ]
        }
      ]
    },
    {
      "id": "softbank",
      "name": "ソフトバンク",
      "plans": [
        {
          "id": "sb-paytoku2",
          "name": "ペイトク２",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "ペイトク２（1回線）",
              "input": "lines",
              "yen": 10538,
              "sourceIds": [
                "sb_pt2",
                "sb_plans"
              ]
            },
            {
              "kind": "per",
              "label": "準定額オプション＋（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "sb_pt2"
              ]
            },
            {
              "kind": "per",
              "label": "定額オプション＋（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "sb_pt2"
              ]
            }
          ],
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "sb_plans",
            "sb_pt2"
          ]
        },
        {
          "id": "sb-teigaku",
          "name": "テイガク無制限",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-9-1",
            "planId": "teigaku"
          },
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "sb_teigaku",
            "sbb_plans"
          ]
        },
        {
          "id": "sb-minifit2-2",
          "name": "ミニフィット２（2GBまで）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-9-1",
            "planId": "minifit-2"
          },
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "sb_mf2",
            "sbb_plans"
          ]
        },
        {
          "id": "sb-minifit2-5",
          "name": "ミニフィット２（2GB超〜5GB）",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-9-1",
            "planId": "minifit-5"
          },
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "sb_mf2",
            "sbb_plans"
          ]
        },
        {
          "id": "sb-keitai",
          "name": "ケータイ通話プラン",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-9-1",
            "planId": "keitai"
          },
          "sourceIds": [
            "sb_keitai",
            "sbb_plans"
          ]
        },
        {
          "id": "sb-keitai100",
          "name": "ケータイ100MBプラン",
          "segment": "both",
          "status": "open",
          "from": {
            "productId": "prod-9-1",
            "planId": "keitai-100"
          },
          "sourceIds": [
            "sb_keitai",
            "sbb_plans"
          ]
        },
        {
          "id": "sb-paytoku-unl",
          "name": "ペイトク無制限",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ペイトク無制限（1回線）",
              "input": "lines",
              "yen": 10175,
              "sourceIds": [
                "sb_pt",
                "sb_closed"
              ]
            }
          ],
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）。データプラン9,097円＋基本プラン（音声）1,078円。通話オプションの額はこのページで確かめていない。2026年6月1日 新規受付終了",
          "sourceIds": [
            "sb_closed",
            "sb_pt"
          ]
        },
        {
          "id": "sb-paytoku-50",
          "name": "ペイトク50",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ペイトク50（1回線）",
              "input": "lines",
              "yen": 9075,
              "sourceIds": [
                "sb_pt"
              ]
            }
          ],
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）。2026年6月1日 新規受付終了",
          "sourceIds": [
            "sb_pt"
          ]
        },
        {
          "id": "sb-paytoku-30",
          "name": "ペイトク30",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ペイトク30（1回線）",
              "input": "lines",
              "yen": 7975,
              "sourceIds": [
                "sb_pt"
              ]
            }
          ],
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）。2026年6月1日 新規受付終了",
          "sourceIds": [
            "sb_pt"
          ]
        },
        {
          "id": "sb-merihari-plus",
          "name": "メリハリ無制限＋",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "メリハリ無制限＋（1回線）",
              "input": "lines",
              "yen": 7975,
              "sourceIds": [
                "sb_mh",
                "sbb_mh"
              ]
            },
            {
              "kind": "per",
              "label": "準定額オプション＋（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "sbb_mh"
              ]
            },
            {
              "kind": "per",
              "label": "定額オプション＋（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "sbb_mh"
              ]
            }
          ],
          "note": "新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）。法人ページは税抜7,250円（基本プラン（音声）980円＋データ6,270円）×1.1。2026年6月1日 新規受付終了",
          "sourceIds": [
            "sb_mh",
            "sbb_mh"
          ]
        },
        {
          "id": "sb-merihari-plus-2gb",
          "name": "メリハリ無制限＋（2GB以下の月）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "メリハリ無制限＋（2GB以下の月）（1回線）",
              "input": "lines",
              "yen": 6325,
              "sourceIds": [
                "sb_mh",
                "sbb_mh"
              ]
            },
            {
              "kind": "per",
              "label": "準定額オプション＋（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "sbb_mh"
              ]
            },
            {
              "kind": "per",
              "label": "定額オプション＋（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "sbb_mh"
              ]
            }
          ],
          "note": "2GB以下の月は1,650円割引（法人ページは税抜1,500円）を引いた額（税抜5,750円×1.1）。新みんな家族割・おうち割 光セット（1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "sb_mh",
            "sbb_mh"
          ]
        },
        {
          "id": "sb-minifit-plus-1",
          "name": "ミニフィットプラン＋（1GBまで）",
          "segment": "both",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ミニフィットプラン＋（1GBまで）（1回線）",
              "input": "lines",
              "yen": 3608,
              "sourceIds": [
                "sb_mfp",
                "sbb_mfp"
              ]
            },
            {
              "kind": "per",
              "label": "準定額オプション＋（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "sbb_mfp"
              ]
            },
            {
              "kind": "per",
              "label": "定額オプション＋（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "sbb_mfp"
              ]
            }
          ],
          "note": "データ2,530円＋基本プラン（音声）1,078円。法人ページは税抜3,280円〜（×1.1で同じ額）。2026年6月1日 新規受付終了",
          "sourceIds": [
            "sb_mfp",
            "sbb_mfp"
          ]
        },
        {
          "id": "sb-minifit-plus-2",
          "name": "ミニフィットプラン＋（2GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ミニフィットプラン＋（2GBまで）（1回線）",
              "input": "lines",
              "yen": 4708,
              "sourceIds": [
                "sb_mfp"
              ]
            }
          ],
          "note": "データ3,630円＋基本プラン（音声）1,078円（足し算は自分で行った）。法人の2GBの段は確かめていない",
          "sourceIds": [
            "sb_mfp"
          ]
        },
        {
          "id": "sb-minifit-plus-3",
          "name": "ミニフィットプラン＋（3GBまで）",
          "segment": "home",
          "status": "closed",
          "lines": [
            {
              "kind": "per",
              "label": "ミニフィットプラン＋（3GBまで）（1回線）",
              "input": "lines",
              "yen": 5808,
              "sourceIds": [
                "sb_mfp"
              ]
            }
          ],
          "note": "データ4,730円＋基本プラン（音声）1,078円（足し算は自分で行った）",
          "sourceIds": [
            "sb_mfp"
          ]
        },
        {
          "id": "sb-merihari",
          "name": "メリハリ無制限・ウルトラギガモンスター＋・通話基本プラン・ケータイ3GB／4GBプラン",
          "segment": "home",
          "status": "closed",
          "reason": "各プランの今の額を確かめていない",
          "sourceIds": [
            "sb_closed"
          ]
        },
        {
          "id": "sb-biz-sumahodai",
          "name": "スマ放題（法人）",
          "segment": "biz",
          "status": "closed",
          "reason": "2024年7月31日でサービス自体が終わっており、今は契約していないため",
          "note": "2019年9月12日 新規受付終了・2024年7月31日 提供終了",
          "sourceIds": [
            "sbb_suma"
          ]
        },
        {
          "id": "sb-biz-white",
          "name": "ホワイトプラン（法人）",
          "segment": "biz",
          "status": "closed",
          "reason": "今の額を確かめていない",
          "sourceIds": [
            "sbb_plans"
          ]
        }
      ]
    },
    {
      "id": "linemo",
      "name": "LINEMO（ソフトバンク）",
      "plans": [
        {
          "id": "linemo-best-3",
          "name": "LINEMOベストプラン（3GBまで）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "LINEMOベストプラン（3GBまで）（1回線）",
              "input": "lines",
              "yen": 990,
              "sourceIds": [
                "linemo"
              ]
            },
            {
              "kind": "per",
              "label": "通話準定額（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 550,
              "sourceIds": [
                "linemo"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額（24時間国内通話）",
              "input": "full",
              "yen": 1650,
              "sourceIds": [
                "linemo"
              ]
            }
          ],
          "note": "最初の7か月の通話オプションの割引は入れていない",
          "sourceIds": [
            "linemo"
          ]
        },
        {
          "id": "linemo-best-10",
          "name": "LINEMOベストプラン（10GBまで）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "LINEMOベストプラン（10GBまで）（1回線）",
              "input": "lines",
              "yen": 2090,
              "sourceIds": [
                "linemo"
              ]
            },
            {
              "kind": "per",
              "label": "通話準定額（1回5分以内の国内通話）",
              "input": "semi",
              "yen": 550,
              "sourceIds": [
                "linemo"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額（24時間国内通話）",
              "input": "full",
              "yen": 1650,
              "sourceIds": [
                "linemo"
              ]
            }
          ],
          "note": "同上",
          "sourceIds": [
            "linemo"
          ]
        },
        {
          "id": "linemo-bestv",
          "name": "LINEMOベストプランV（30GB・5分かけ放題込み）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "LINEMOベストプランV（30GB・5分かけ放題込み）（1回線）",
              "input": "lines",
              "yen": 2970,
              "sourceIds": [
                "linemo"
              ]
            },
            {
              "kind": "per",
              "label": "通話定額 for ベストプランV（24時間国内通話）",
              "input": "full",
              "yen": 1100,
              "sourceIds": [
                "linemo"
              ]
            }
          ],
          "note": "1回5分以内の国内通話は料金に込み（準定額の回線は足さない）。最初の7か月の割引は入れていない",
          "sourceIds": [
            "linemo"
          ]
        },
        {
          "id": "linemo-old",
          "name": "ミニプラン・スマホプラン",
          "segment": "home",
          "status": "closed",
          "reason": "新規受付終了の日と今の額を公式で確かめていない",
          "note": "今の料金ページに「スマホプラン、ミニプランは対象外」とだけ出る",
          "sourceIds": [
            "linemo"
          ]
        }
      ]
    },
    {
      "id": "ymobile",
      "name": "ワイモバイル（ソフトバンク）",
      "plans": [
        {
          "id": "ym-s3-s",
          "name": "シンプル3 S（5GB）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "シンプル3 S（5GB）（1回線）",
              "input": "lines",
              "yen": 3278,
              "sourceIds": [
                "ym"
              ]
            },
            {
              "kind": "per",
              "label": "だれとでも定額＋（1回10分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "ym"
              ]
            },
            {
              "kind": "per",
              "label": "スーパーだれとでも定額＋（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "ym"
              ]
            }
          ],
          "note": "おうち割 光セット（A）（1,650円）・家族割引サービス（2回線目以降1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "ym"
          ]
        },
        {
          "id": "ym-s3-m",
          "name": "シンプル3 M（30GB）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "シンプル3 M（30GB）（1回線）",
              "input": "lines",
              "yen": 4378,
              "sourceIds": [
                "ym"
              ]
            },
            {
              "kind": "per",
              "label": "だれとでも定額＋（1回10分以内の国内通話）",
              "input": "semi",
              "yen": 880,
              "sourceIds": [
                "ym"
              ]
            },
            {
              "kind": "per",
              "label": "スーパーだれとでも定額＋（24時間国内通話）",
              "input": "full",
              "yen": 1980,
              "sourceIds": [
                "ym"
              ]
            }
          ],
          "note": "おうち割 光セット（A）（1,650円）・家族割引サービス（2回線目以降1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "ym"
          ]
        },
        {
          "id": "ym-s3-l",
          "name": "シンプル3 L（35GB・10分かけ放題込み）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "シンプル3 L（35GB・10分かけ放題込み）（1回線）",
              "input": "lines",
              "yen": 5478,
              "sourceIds": [
                "ym"
              ]
            },
            {
              "kind": "per",
              "label": "スーパーだれとでも定額＋（L）（24時間国内通話）",
              "input": "full",
              "yen": 1100,
              "sourceIds": [
                "ym"
              ]
            }
          ],
          "note": "1回10分以内の国内通話は料金に込み（準定額の回線は足さない）。おうち割 光セット（A）（1,650円）・家族割引サービス（2回線目以降1,100円）・PayPayカード割は条件が契約ごとにちがうので入れていない（割引前の額）",
          "sourceIds": [
            "ym"
          ]
        },
        {
          "id": "ym-s2",
          "name": "シンプル2 S/M/L・シンプルS/M/L など",
          "segment": "home",
          "status": "closed",
          "reason": "今の額と受付終了の日を公式で確かめていない",
          "note": "料金ページの割引の説明にプラン名だけ出る",
          "sourceIds": [
            "ym"
          ]
        }
      ]
    },
    {
      "id": "rakuten",
      "name": "楽天モバイル",
      "plans": [
        {
          "id": "rk-3",
          "name": "Rakuten最強プラン（3GBまで）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "Rakuten最強プラン（3GBまで）（1回線）",
              "input": "lines",
              "yen": 1078,
              "sourceIds": [
                "rk"
              ]
            },
            {
              "kind": "per",
              "label": "15分（標準）通話かけ放題（1回15分以内・標準の電話アプリ）",
              "input": "semi",
              "yen": 1100,
              "sourceIds": [
                "rk"
              ]
            }
          ],
          "note": "最強家族割（110円）は条件があるので入れていない。Rakuten Link アプリからの国内通話は無料（24時間かけ放題のオプションは無い）。準定額は1回15分以内の「15分（標準）通話かけ放題」をあてた",
          "sourceIds": [
            "rk"
          ]
        },
        {
          "id": "rk-20",
          "name": "Rakuten最強プラン（20GBまで）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "Rakuten最強プラン（20GBまで）（1回線）",
              "input": "lines",
              "yen": 2178,
              "sourceIds": [
                "rk"
              ]
            },
            {
              "kind": "per",
              "label": "15分（標準）通話かけ放題（1回15分以内・標準の電話アプリ）",
              "input": "semi",
              "yen": 1100,
              "sourceIds": [
                "rk"
              ]
            }
          ],
          "note": "最強家族割（110円）は条件があるので入れていない。Rakuten Link アプリからの国内通話は無料（24時間かけ放題のオプションは無い）。準定額は1回15分以内の「15分（標準）通話かけ放題」をあてた",
          "sourceIds": [
            "rk"
          ]
        },
        {
          "id": "rk-unl",
          "name": "Rakuten最強プラン（無制限）",
          "segment": "home",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "Rakuten最強プラン（無制限）（1回線）",
              "input": "lines",
              "yen": 3278,
              "sourceIds": [
                "rk"
              ]
            },
            {
              "kind": "per",
              "label": "15分（標準）通話かけ放題（1回15分以内・標準の電話アプリ）",
              "input": "semi",
              "yen": 1100,
              "sourceIds": [
                "rk"
              ]
            }
          ],
          "note": "最強家族割（110円）は条件があるので入れていない。Rakuten Link アプリからの国内通話は無料（24時間かけ放題のオプションは無い）。準定額は1回15分以内の「15分（標準）通話かけ放題」をあてた",
          "sourceIds": [
            "rk"
          ]
        },
        {
          "id": "rkb-3",
          "name": "音声＋データ3GB（法人）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "音声＋データ3GB（法人）（1回線）",
              "input": "lines",
              "yen": 2178,
              "sourceIds": [
                "rkb"
              ]
            }
          ],
          "note": "税抜1,980円×1.1（公式に税込額も記載）。Rakuten Link Office どうしの通話は無料。通話オプションの額は確かめていない",
          "sourceIds": [
            "rkb"
          ]
        },
        {
          "id": "rkb-5",
          "name": "音声＋データ5GB（法人）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "音声＋データ5GB（法人）（1回線）",
              "input": "lines",
              "yen": 2618,
              "sourceIds": [
                "rkb"
              ]
            }
          ],
          "note": "税抜2,380円×1.1。同上",
          "sourceIds": [
            "rkb"
          ]
        },
        {
          "id": "rkb-30",
          "name": "音声＋データ30GB（法人）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "音声＋データ30GB（法人）（1回線）",
              "input": "lines",
              "yen": 3058,
              "sourceIds": [
                "rkb"
              ]
            }
          ],
          "note": "税抜2,780円×1.1。同上",
          "sourceIds": [
            "rkb"
          ]
        },
        {
          "id": "rkb-unl",
          "name": "音声＋データ無制限（Rakuten最強プラン ビジネス）",
          "segment": "biz",
          "status": "open",
          "lines": [
            {
              "kind": "per",
              "label": "音声＋データ無制限（Rakuten最強プラン ビジネス）（1回線）",
              "input": "lines",
              "yen": 3278,
              "sourceIds": [
                "rkb"
              ]
            }
          ],
          "note": "税抜2,980円×1.1。同上",
          "sourceIds": [
            "rkb"
          ]
        }
      ]
    }
  ],
};

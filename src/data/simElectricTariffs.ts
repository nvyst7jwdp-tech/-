// 電気の試算の単価（1つの設定ファイル）。すべて税込・公式で確かめた額で、出典（URL・確認日）つき。
// 今の契約（大手電力の規制料金）と電気の商材を同じ形で持つ。形は ./simElectricTypes.ts。
// 単価を直すときは、公式で確かめてから金額と出典の確認日（checkedDate）を直す。確認日から90日たつと画面に注意が出る（src/lib/priceStaleness.ts）。調整額の月が古くなると毎日の公式ページの見張りが知らせる。
import { FUEL_HISTORY, FUEL_HISTORY_SOURCES } from "./simElectricFuelHistory.ts";
import { withMorePlans } from "./simElectricMore.ts";
import { ELEC_OTHERS } from "./simElectricOthers.ts";
import { ELEC_OTHERS_MORE } from "./simElectricOthersMore.ts";
import { ELEC_MORE } from "./simElectricPlansMore.ts";
import type { ElecConfig } from "./simElectricTypes";

/** 規制料金（今の契約）と商材の料金。ほかのプランは下で足す */
const ELEC_BASE: ElecConfig = {
  levy: {
    yen: 4.18,
    period: "2026年5月分〜2027年4月分",
    sourceIds: ["gov-levy-tohoku"],
  },
  national: {
    month: "2027年1月検針分（国の言う2026年12月使用分＝12月中の検針日から1月中の検針日までの使用）",
    yen: 1,
    note: "2027年1月・2月使用分（2月・3月検針分）は4.5円/kWh。2027年2月使用分で終わる。申し込みはいらず、電力会社が料金から引く",
    sourceIds: ["gov-support", "docomo-subsidy"],
  },
  fuelHistory: FUEL_HISTORY,
  sources: [
    {
      id: "hepco-yakkan",
      label: "北海道電力 特定小売供給約款［2026年11月1日実施］（公式・PDF）",
      url: "https://www.hepco.co.jp/home/price/stipulation/pdf/ele_supply_agree_2611.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "hepco-juyo",
      label: "北海道電力 ご契約に関する重要事項のご案内（規制料金メニュー）【2026年11月1日以降】（公式・PDF）",
      url: "https://www.hepco.co.jp/home/price/stipulation/pdf/imp_regulationmenu_2611.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "hepco-fuel-2701",
      label: "北海道電力 燃料費等調整のお知らせ（低圧）2027年1月分（公式・PDF）",
      url: "https://www.hepco.co.jp/home/price/system/pdf/adjustmentprice_2701.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "tohoku-yakkan",
      label: "東北電力 特定小売供給約款（2026年11月1日実施）（公式・PDF）",
      url: "https://www.tohoku-epco.co.jp/dprivate/article/retail/pdf/r_00_2611.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "tohoku-lightb",
      label: "東北電力 従量電灯B 電気料金単価（公式）",
      url: "https://www.tohoku-epco.co.jp/dprivate/plan/home/lightb/",
      checkedDate: "2026-12-15",
    },
    {
      id: "tohoku-fuel-2701",
      label: "東北電力 2027年1月分の燃料費等調整単価について（低圧）（公式・PDF）",
      url: "https://www.tohoku-epco.co.jp/dprivate/attempt/adjust/adjust_value/pdf/202701.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "chubu-yakkan",
      label: "中部電力ミライズ 特定小売供給約款（2026年11月1日実施）（公式・PDF）",
      url: "https://miraiz.chuden.co.jp/common/relocation/resource/ryokin/yakkan_20191001_22.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "chubu-juryo",
      label: "中部電力ミライズ 従量電灯A・B・C 料金単価表（公式）",
      url: "https://miraiz.chuden.co.jp/home/electric/menu/basic/meterrate_hba/index.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "chubu-fuel-2701",
      label: "中部電力ミライズ 燃料費調整単価表【2027年1月分】（公式・PDF）",
      url: "https://miraiz.chuden.co.jp/home/electric/contract/fuelcost/unitprice/__icsFiles/afieldfile/2026/11/30/nen_price_202701.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "chubu-fuel-list",
      label: "中部電力ミライズ 燃料費調整単価推移（電気・ガス料金支援単価の再掲つき）（公式）",
      url: "https://miraiz.chuden.co.jp/home/electric/contract/fuelcost_transition/index.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "rikuden-yakkan",
      label: "北陸電力 特定小売供給約款（2025年4月1日実施）（公式・PDF）",
      url: "https://www.rikuden.co.jp/yakkan/attach/yakkan20250401.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "rikuden-fuel-2701",
      label: "北陸電力 燃料費調整単価および燃料費等調整単価のお知らせ 2027年1月分（公式・PDF）",
      url: "https://www.rikuden.co.jp/nencho/attach/202701_1127.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "energia-dento",
      label: "中国電力 電気料金単価表（電灯）2026年11月1日以降",
      url: "https://www.energia.co.jp/elec/h_menu/pricelist/pricelist1.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "energia-power",
      label: "中国電力 電気料金単価表（電力）2026年11月1日以降",
      url: "https://www.energia.co.jp/elec/h_menu/pricelist/pricelist3.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "energia-yakkan",
      label: "中国電力 電気特定小売供給約款（2026年11月1日実施）",
      url: "https://www.energia.co.jp/elec/pdf/20261101_yakkan.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "energia-fuel-202701",
      label: "中国電力 2027年1月分電気料金の燃料費等調整について（2026年11月27日）",
      url: "https://www.energia.co.jp/assets/press/2026/p20261127.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "energia-fuel",
      label: "中国電力 燃料費等調整制度のご案内（燃料費等調整単価一覧）",
      url: "https://www.energia.co.jp/elec/seido/nencho/index.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "yonden-kisei",
      label: "四国電力 規制料金単価一覧表（2026年11月1日実施）",
      url: "https://www.yonden.co.jp/assets/pdf/publish/page_37/20260929_kisei.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "yonden-dento-a",
      label: "四国電力 従量電灯A",
      url: "https://www.yonden.co.jp/customer/price/plan/juryo_a.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "yonden-dento-b",
      label: "四国電力 従量電灯B",
      url: "https://www.yonden.co.jp/customer/price/plan/juryo_b.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "yonden-fuel",
      label: "四国電力 燃料費調整単価（低圧）",
      url: "https://www.yonden.co.jp/customer/price/fuel_adjustments/",
      checkedDate: "2026-12-15",
    },
    {
      id: "kyuden-dento-b",
      label: "九州電力 従量電灯B",
      url: "https://customer.kyuden.co.jp/ja/electricity/home-plan/jyuryo-b.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "kyuden-dento-c",
      label: "九州電力 従量電灯C",
      url: "https://customer.kyuden.co.jp/ja/electricity/office-plan/jyuryo-c.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "kyuden-power",
      label: "九州電力 低圧電力",
      url: "https://customer.kyuden.co.jp/ja/electricity/office-plan/power.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "kyuden-fuel-202701",
      label: "九州電力 燃料費調整単価（低圧供給2027年1月分）",
      url: "https://customer.kyuden.co.jp/ja/electricity/system/adjustment-past/202701.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "kyuden-universal-202701",
      label: "九州電力 離島ユニバーサルサービス調整単価（低圧供給2027年1月分）",
      url: "https://customer.kyuden.co.jp/ja/electricity/system/past-universal-rate/202701.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-fee",
      label: "U-POWER 料金表［低圧］2026年11月1日改定（公式PDF）",
      url: "https://u-power.jp/files/20261101_L21_v2.0.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-jusetsu",
      label: "U-POWER 重要事項説明書［USENでんき 低圧］2026年11月1日（公式PDF）",
      url: "https://u-power.jp/files/20261101_L20_v2.1.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-teigi",
      label: "U-POWER 電気料金種別定義書【低圧法人】2026年11月1日（公式PDF）",
      url: "https://u-power.jp/files/20261101_L12_v2.3.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-yakkan-low",
      label: "U-POWER 電気需給約款（低圧）2026年7月1日（夏季の定義・公式PDF）",
      url: "https://u-power.jp/files/20260701_yakkan_low_L7_Ver.2.1.0.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-guide-houjin",
      label: "U-POWER 低圧法人 重要事項説明書 2026年7月1日（公式PDF）",
      url: "https://u-power.jp/files/20260701_guide_low_hojin_L9_Ver.2.1.0.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-faq",
      label: "U-POWER よくあるご質問（公式）",
      url: "https://u-power.jp/faq/",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-fuel",
      label: "U-POWER 燃料費等調整単価推移（公式）",
      url: "https://u-power.jp/fuelcost/",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-fuel-usen",
      label: "U-POWER 燃料費等調整単価 USENでんき（低圧）2026年分（公式PDF）",
      url: "https://u-power.jp/fuelcost/12_fuelcost_low_USEN.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "upower-fuel-houjin",
      label: "U-POWER 市場調整額単価 低圧法人プラン（基本料金制）（公式PDF）",
      url: "https://u-power.jp/fuelcost/09_mktadjust_low_new_corporation.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-hokkaido",
      label: "エネパル 北海道エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/hokkaido/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-tohoku",
      label: "エネパル 東北エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/tohoku/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-kanto",
      label: "エネパル 関東エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/kanto/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-chubu",
      label: "エネパル 中部エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/chubu/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-hokuriku",
      label: "エネパル 北陸エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/hokuriku/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-kansai",
      label: "エネパル 関西エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/kansai/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-chugoku",
      label: "エネパル 中国エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/chugoku/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-shikoku",
      label: "エネパル 四国エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/shikoku/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-kyusyu",
      label: "エネパル 九州エリア 料金（公式）",
      url: "https://enepal.co.jp/palpower-energy/area-price/kyusyu/",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-bessatsu",
      label: "エネパル 電気供給約款別冊 2026年12月1日改定版（公式PDF）",
      url: "https://enepal.co.jp/wp/wp-content/uploads/2026/11/enepal_yakkan_bessatsu_20261201-1.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-terms",
      label: "エネパル 電気供給約款【パルパワー】2026年11月1日改定（公式PDF）",
      url: "https://enepal.co.jp/wp/wp-content/uploads/2025/03/terms_palpower_20261101.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-ssc",
      label: "エネパル 電気サービス（安定供給維持費とは・公式）",
      url: "https://enepal.co.jp/palpower-energy",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-procurement",
      label: "エネパル 電源調達調整費とは（公式）",
      url: "https://enepal.co.jp/palpower-energy/power-procurument",
      checkedDate: "2026-12-15",
    },
    {
      id: "enepal-procurement-202611",
      label: "エネパル 2026年11月分 電源調達調整費のお知らせ（公式PDF）",
      url: "https://enepal.co.jp/wp/wp-content/uploads/2026/12/enepal_dengenchotatsuchousei_202611.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-hokkaido",
      label: "ドコモでんき ご契約に関する重要事項説明書 北海道電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_hokkaido_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-tohoku",
      label: "ドコモでんき ご契約に関する重要事項説明書 東北電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_tohoku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-tokyo",
      label: "ドコモでんき ご契約に関する重要事項説明書 東京電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kanto_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-chubu",
      label: "ドコモでんき ご契約に関する重要事項説明書 中部電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_chubu_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-hokuriku",
      label: "ドコモでんき ご契約に関する重要事項説明書 北陸電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_hokuriku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-kansai",
      label: "ドコモでんき ご契約に関する重要事項説明書 関西電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kansai_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-chugoku",
      label: "ドコモでんき ご契約に関する重要事項説明書 中国電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_chugoku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-shikoku",
      label: "ドコモでんき ご契約に関する重要事項説明書 四国電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_shikoku_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-kyushu",
      label: "ドコモでんき ご契約に関する重要事項説明書 九州電力エリア 2026年12月1日版（公式PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kyushu_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-fuel",
      label: "ドコモでんき 燃料費等調整単価（公式・2027年1月検針分。燃料費調整単価・離島ユニバーサルサービス調整単価・電力市場連動単価の合計）",
      url: "https://denki.docomo.ne.jp/fuel-cost/",
      checkedDate: "2026-12-15",
    },
    {
      id: "docomo-subsidy",
      label: "ドコモでんき お知らせ「電気・ガス料金負担軽減支援事業補助金」による値引きの実施について（2027年1月検針分 低圧1.0円/kWh）",
      url: "https://denki.docomo.ne.jp/notice/detail/297.html",
      checkedDate: "2026-12-15",
    },
    {
      id: "arcana-adj",
      label: "アルカナエナジー 調達調整額（公式・2027年1月・低圧・補助金適用前）",
      url: "https://arcana-energy.co.jp/fuel-cost-adjustment",
      checkedDate: "2026-12-15",
    },
    {
      id: "arcana-imp",
      label: "アルカナエナジー ご契約に関わる重要事項（低圧）2026年10月10日版（公式PDF）",
      url: "https://arcana-energy.co.jp/contract/ArcanaEnergy_ImportantInfo_Before_20261010_ja.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "gov-support",
      label: "経済産業省 資源エネルギー庁 電気・ガス料金支援（電気・都市ガスをご利用するみなさまへ）",
      url: "https://denkigas-gekihenkanwa.go.jp/",
      checkedDate: "2026-12-15",
    },
    {
      id: "gov-levy-tohoku",
      label: "東北電力 再生可能エネルギー発電促進賦課金単価の決定について（2026年3月19日。経済産業省が決めた単価）",
      url: "https://www.tohoku-epco.co.jp/news/normal/1248455_2558.html",
      checkedDate: "2026-12-15",
    },
    ...FUEL_HISTORY_SOURCES,
  ],
  offerings: [
    {
      id: "hepco",
      name: "北海道電力",
      utility: true,
      productIds: [],
      areas: {
        hokkaido: {
          light: [
            {
              id: "hepco-juryo-b",
              name: "従量電灯B",
              kva: {
                max: 6,
              },
              basePerKva: 572.1,
              tiers: [
                {
                  upTo: 120,
                  yen: 35.77,
                },
                {
                  upTo: 280,
                  yen: 42.06,
                },
                {
                  upTo: null,
                  yen: 45.78,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
                yen: -4.59,
                sourceIds: ["hepco-fuel-2701"],
              },
              sourceIds: ["hepco-yakkan", "hepco-juyo"],
            },
            {
              id: "hepco-juryo-c",
              name: "従量電灯C",
              kva: {
                min: 6,
              },
              basePerKva: 572.1,
              tiers: [
                {
                  upTo: 120,
                  yen: 35.77,
                },
                {
                  upTo: 280,
                  yen: 42.06,
                },
                {
                  upTo: null,
                  yen: 45.78,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
                yen: -4.59,
                sourceIds: ["hepco-fuel-2701"],
              },
              sourceIds: ["hepco-yakkan", "hepco-juyo"],
            },
          ],
          power: {
            id: "hepco-teiatsu",
            name: "低圧電力",
            basePerKw: 1681.02,
            summer: 29.03,
            other: 29.03,
            summerMonths: "季節の区別なし（通年同じ単価）",
            fuel: {
              label: "燃料費等調整額",
              month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
              yen: -4.59,
              sourceIds: ["hepco-fuel-2701"],
            },
            sourceIds: ["hepco-yakkan", "hepco-juyo"],
          },
        },
      },
      notes: [
        "電灯の段は120kWhまで・280kWhまで・それ以上（ほかの会社の300kWhと違う）",
        "従量電灯Bは基本料金と電力量料金の合計が505円72銭を下回ると、最低月額料金505円72銭になる",
        "燃料費等調整額は燃料費調整と離島ユニバーサルサービス調整（0円03銭）を合わせた単価で、国の値引き前（公式の【参考】欄）",
        "低圧電力の電力量料金は夏季とその他季の区別がない。基本料金は力率85%のときの額",
      ],
      excluded: ["まったく使わない月の基本料金半額は入れていない（試算は使う前提のため）", "口座振替割引などの割引は入れていない（契約ごとに違うため）"],
    },
    {
      id: "tohoku",
      name: "東北電力",
      utility: true,
      productIds: [],
      areas: {
        tohoku: {
          light: [
            {
              id: "tohoku-juryo-b",
              name: "従量電灯B",
              kva: {
                max: 6,
              },
              basePerKva: 410.71,
              tiers: [
                {
                  upTo: 120,
                  yen: 31.01,
                },
                {
                  upTo: 300,
                  yen: 37.76,
                },
                {
                  upTo: null,
                  yen: 41.71,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
                yen: -5.64,
                sourceIds: ["tohoku-fuel-2701"],
              },
              sourceIds: ["tohoku-yakkan", "tohoku-lightb"],
            },
            {
              id: "tohoku-juryo-c",
              name: "従量電灯C",
              kva: {
                min: 6,
              },
              basePerKva: 410.71,
              tiers: [
                {
                  upTo: 120,
                  yen: 31.01,
                },
                {
                  upTo: 300,
                  yen: 37.76,
                },
                {
                  upTo: null,
                  yen: 41.71,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
                yen: -5.64,
                sourceIds: ["tohoku-fuel-2701"],
              },
              sourceIds: ["tohoku-yakkan"],
            },
          ],
          power: {
            id: "tohoku-teiatsu",
            name: "低圧電力",
            basePerKw: 1400.9,
            summer: 28.44,
            other: 26.99,
            summerMonths: "7月1日〜9月30日",
            fuel: {
              label: "燃料費等調整額",
              month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
              yen: -5.64,
              sourceIds: ["tohoku-fuel-2701"],
            },
            sourceIds: ["tohoku-yakkan"],
          },
        },
      },
      notes: [
        "従量電灯Bは基本料金と電力量料金の合計が389円24銭を下回ると、最低月額料金389円24銭になる",
        "燃料費等調整額は、公式の燃料費調整単価（軽減措置適用前）▲5円67銭と離島ユニバーサルサービス調整単価0円03銭を足した額（国の値引き前）",
        "低圧電力の基本料金は力率85%のときの額（85%を上回れば5%割引、下回れば5%割増し）",
      ],
      excluded: ["まったく使わない月の基本料金半額は入れていない（試算は使う前提のため）", "口座振替割引などの割引は入れていない（契約ごとに違うため）"],
    },
    {
      id: "tepco",
      name: "東京電力エナジーパートナー",
      utility: true,
      productIds: [],
      areas: {},
      notes: ["公式ページが開けず単価を確かめられなかったため、東京エリアの規制料金はまだ入れていない（確かめてから足す）"],
      excluded: ["従量電灯B・C、低圧電力、燃料費調整（公式で確かめられなかったため）"],
    },
    {
      id: "chubu",
      name: "中部電力ミライズ",
      utility: true,
      productIds: [],
      areas: {
        chubu: {
          light: [
            {
              id: "chubu-juryo-b",
              name: "従量電灯B",
              kva: {
                max: 6,
              },
              basePerKva: 447.92,
              tiers: [
                {
                  upTo: 120,
                  yen: 21.25,
                },
                {
                  upTo: 300,
                  yen: 25.73,
                },
                {
                  upTo: null,
                  yen: 28.68,
                },
              ],
              fuel: {
                label: "燃料費調整額",
                month: "2027年1月分（2026年12月の使用分）",
                yen: 5.36,
                sourceIds: ["chubu-fuel-2701", "chubu-fuel-list"],
              },
              sourceIds: ["chubu-yakkan", "chubu-juryo"],
            },
            {
              id: "chubu-juryo-c",
              name: "従量電灯C",
              kva: {
                min: 6,
              },
              basePerKva: 447.92,
              tiers: [
                {
                  upTo: 120,
                  yen: 21.25,
                },
                {
                  upTo: 300,
                  yen: 25.73,
                },
                {
                  upTo: null,
                  yen: 28.68,
                },
              ],
              fuel: {
                label: "燃料費調整額",
                month: "2027年1月分（2026年12月の使用分）",
                yen: 5.36,
                sourceIds: ["chubu-fuel-2701", "chubu-fuel-list"],
              },
              sourceIds: ["chubu-yakkan", "chubu-juryo"],
            },
          ],
          power: {
            id: "chubu-teiatsu",
            name: "低圧電力",
            basePerKw: 1360.32,
            summer: 16.9,
            other: 15.35,
            summerMonths: "7月1日〜9月30日",
            fuel: {
              label: "燃料費調整額",
              month: "2027年1月分（2026年12月の使用分）",
              yen: 5.36,
              sourceIds: ["chubu-fuel-2701", "chubu-fuel-list"],
            },
            sourceIds: ["chubu-yakkan"],
          },
        },
      },
      notes: [
        "従量電灯Bは基本料金と電力量料金の合計が340円88銭を下回ると、最低月額料金340円88銭になる",
        "燃料費調整額は国の値引き前。公式の2027年1月分（特定小売供給約款）4円36銭は値引き1円00銭を引いた後の額なので、5円36銭にした（平均燃料価格の上限68,900円で決まる額で、2026年12月分と同じ）",
        "燃料費調整額はプラス（基準の燃料価格45,900円より高いため）",
        "低圧電力の基本料金は力率85%のときの額",
      ],
      excluded: ["まったく使わない月の基本料金半額は入れていない（試算は使う前提のため）", "口座振替割引などの割引は入れていない（契約ごとに違うため）"],
    },
    {
      id: "rikuden",
      name: "北陸電力",
      utility: true,
      productIds: [],
      areas: {
        hokuriku: {
          light: [
            {
              id: "rikuden-juryo-b",
              name: "従量電灯B",
              kva: {
                max: 6,
              },
              basePerKva: 302.5,
              tiers: [
                {
                  upTo: 120,
                  yen: 30.86,
                },
                {
                  upTo: 300,
                  yen: 34.75,
                },
                {
                  upTo: null,
                  yen: 36.46,
                },
              ],
              fuel: {
                label: "燃料費調整額",
                month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
                yen: -6.14,
                sourceIds: ["rikuden-fuel-2701"],
              },
              sourceIds: ["rikuden-yakkan"],
            },
            {
              id: "rikuden-juryo-c",
              name: "従量電灯C",
              kva: {
                min: 6,
              },
              basePerKva: 302.5,
              tiers: [
                {
                  upTo: 120,
                  yen: 30.86,
                },
                {
                  upTo: 300,
                  yen: 34.75,
                },
                {
                  upTo: null,
                  yen: 36.46,
                },
              ],
              fuel: {
                label: "燃料費調整額",
                month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
                yen: -6.14,
                sourceIds: ["rikuden-fuel-2701"],
              },
              sourceIds: ["rikuden-yakkan"],
            },
          ],
          power: {
            id: "rikuden-teiatsu",
            name: "低圧電力",
            basePerKw: 1226.5,
            summer: 26.12,
            other: 25.06,
            summerMonths: "7月1日〜9月30日",
            fuel: {
              label: "燃料費調整額",
              month: "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
              yen: -6.14,
              sourceIds: ["rikuden-fuel-2701"],
            },
            sourceIds: ["rikuden-yakkan"],
          },
        },
      },
      notes: [
        "従量電灯Bは基本料金と電力量料金の合計が302円50銭を下回ると、最低月額料金302円50銭になる",
        "燃料費調整額は国の値引き前。公式の2027年1月分（規制料金）▲7円14銭は値引き1円00銭を引いた後の額なので、▲6円14銭にした",
        "低圧電力の基本料金は力率85%のときの額",
      ],
      excluded: ["まったく使わない月の基本料金半額は入れていない（試算は使う前提のため）", "口座振替割引などの割引は入れていない（契約ごとに違うため）"],
    },
    {
      id: "energia",
      name: "中国電力",
      utility: true,
      productIds: [],
      areas: {
        chugoku: {
          light: [
            {
              id: "energia-dento-a",
              name: "従量電灯A",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 983.37,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 33.32,
                },
                {
                  upTo: 300,
                  yen: 40,
                },
                {
                  upTo: null,
                  yen: 42.12,
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整▲7.63円＋離島ユニバーサルサービス調整0.03円）",
                month: "2027年1月分（2026年12月使用分）",
                yen: -7.6,
                sourceIds: ["energia-fuel-202701", "energia-fuel"],
              },
              sourceIds: ["energia-dento", "energia-yakkan"],
            },
            {
              id: "energia-dento-b",
              name: "従量電灯B",
              kva: {
                min: 6,
              },
              basePerKva: 476.18,
              tiers: [
                {
                  upTo: 120,
                  yen: 30.63,
                },
                {
                  upTo: 300,
                  yen: 36.72,
                },
                {
                  upTo: null,
                  yen: 38.59,
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整▲7.63円＋離島ユニバーサルサービス調整0.03円）",
                month: "2027年1月分（2026年12月使用分）",
                yen: -7.6,
                sourceIds: ["energia-fuel-202701", "energia-fuel"],
              },
              sourceIds: ["energia-dento", "energia-yakkan"],
            },
          ],
          power: {
            id: "energia-power",
            name: "低圧電力",
            basePerKw: 1228.07,
            summer: 27.2,
            other: 25.91,
            summerMonths: "7月1日〜9月30日",
            fuel: {
              label: "燃料費等調整額（燃料費調整▲7.63円＋離島ユニバーサルサービス調整0.03円）",
              month: "2027年1月分（2026年12月使用分）",
              yen: -7.6,
              sourceIds: ["energia-fuel-202701", "energia-fuel"],
            },
            sourceIds: ["energia-power", "energia-yakkan"],
          },
        },
      },
      notes: [
        "2026年11月1日に見直した単価（託送料金の見直しの反映）。",
        "従量電灯Aの燃料費等調整は、公式では最初の15kWhまでを1契約の額で決めている。試算は1kWhあたりの単価で全部の使用量にかける。",
      ],
      excluded: ["国の値引き（2027年1月分は1kWhあたり▲1.00円）は燃料費等調整に入れていない（全体で別に扱う）。", "口座振替などの割引は入れていない。"],
    },
    {
      id: "yonden",
      name: "四国電力",
      utility: true,
      productIds: [],
      areas: {
        shikoku: {
          light: [
            {
              id: "yonden-dento-a",
              name: "従量電灯A",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 953.13,
                kwh: 11,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 31.42,
                },
                {
                  upTo: 300,
                  yen: 38.04,
                },
                {
                  upTo: null,
                  yen: 41.55,
                },
              ],
              fuel: {
                label: "燃料費調整額",
                month: "2027年1月分",
                yen: -5.24,
                sourceIds: ["yonden-fuel"],
              },
              sourceIds: ["yonden-kisei", "yonden-dento-a"],
            },
            {
              id: "yonden-dento-b",
              name: "従量電灯B",
              kva: {
                min: 6,
              },
              basePerKva: 444.88,
              tiers: [
                {
                  upTo: 120,
                  yen: 28.02,
                },
                {
                  upTo: 300,
                  yen: 33.55,
                },
                {
                  upTo: null,
                  yen: 36.47,
                },
              ],
              fuel: {
                label: "燃料費調整額",
                month: "2027年1月分",
                yen: -5.24,
                sourceIds: ["yonden-fuel"],
              },
              sourceIds: ["yonden-kisei", "yonden-dento-b"],
            },
          ],
          power: {
            id: "yonden-power",
            name: "低圧電力",
            basePerKw: 1282.52,
            summer: 26.51,
            other: 25.07,
            summerMonths: "7月1日〜9月30日",
            fuel: {
              label: "燃料費調整額",
              month: "2027年1月分",
              yen: -5.24,
              sourceIds: ["yonden-fuel"],
            },
            sourceIds: ["yonden-kisei"],
          },
        },
      },
      notes: [
        "2026年11月1日に見直した単価（託送料金の見直しの反映）。",
        "従量電灯Aの最低料金は最初の11kWhまで（四国電力の約款どおり）。",
        "従量電灯Aの燃料費調整は、公式では最初の11kWhまでを1契約の額で決めている。試算は1kWhあたりの単価で全部の使用量にかける。",
      ],
      excluded: ["国の値引き（2027年1月分は1kWhあたり▲1.0円）は燃料費調整に入れていない（全体で別に扱う）。", "口座振替などの割引は入れていない。"],
    },
    {
      id: "kyuden",
      name: "九州電力",
      utility: true,
      productIds: [],
      areas: {
        kyushu: {
          light: [
            {
              id: "kyuden-dento-b",
              name: "従量電灯B",
              kva: {
                max: 6,
              },
              basePerKva: 441.69,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.33,
                },
                {
                  upTo: 300,
                  yen: 23.93,
                },
                {
                  upTo: null,
                  yen: 26.93,
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整1.86円＋離島ユニバーサルサービス調整0.08円）",
                month: "2027年1月分（2026年12月使用分）",
                yen: 1.94,
                sourceIds: ["kyuden-fuel-202701", "kyuden-universal-202701"],
              },
              sourceIds: ["kyuden-dento-b"],
            },
            {
              id: "kyuden-dento-c",
              name: "従量電灯C",
              kva: {
                min: 6,
              },
              basePerKva: 441.69,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.33,
                },
                {
                  upTo: 300,
                  yen: 23.93,
                },
                {
                  upTo: null,
                  yen: 26.93,
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整1.86円＋離島ユニバーサルサービス調整0.08円）",
                month: "2027年1月分（2026年12月使用分）",
                yen: 1.94,
                sourceIds: ["kyuden-fuel-202701", "kyuden-universal-202701"],
              },
              sourceIds: ["kyuden-dento-c"],
            },
          ],
          power: {
            id: "kyuden-power",
            name: "低圧電力",
            basePerKw: 1164.92,
            summer: 17.38,
            other: 15.69,
            summerMonths: "7月1日〜9月30日",
            fuel: {
              label: "燃料費等調整額（燃料費調整1.86円＋離島ユニバーサルサービス調整0.08円）",
              month: "2027年1月分（2026年12月使用分）",
              yen: 1.94,
              sourceIds: ["kyuden-fuel-202701", "kyuden-universal-202701"],
            },
            sourceIds: ["kyuden-power"],
          },
        },
      },
      notes: [
        "2026年11月1日に見直した単価（託送料金の見直しの反映）。",
        "従量電灯Bは10A〜60Aのアンペア契約。10Aあたりの基本料金を1kVAあたりとして書いた。",
        "従量電灯Bには最低月額料金（397.58円）がある。基本料金と電力量料金の合計がこれを下回る月は最低月額料金になる（試算には入れていない）。",
      ],
      excluded: [
        "国の値引き（2027年1月分は1kWhあたり1.00円）は燃料費等調整に入れていない（全体で別に扱う）。",
        "口座振替割引（毎月55円）は入れていない。",
        "低圧電力の力率による基本料金の割引・割増（85%から上下で5%）は入れていない（力率85%の額）。",
      ],
    },
    {
      id: "upower",
      name: "U-POWER",
      productIds: ["prod-3-1"],
      areas: {
        hokkaido: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 575.3,
              tiers: [
                {
                  upTo: 280,
                  yen: 37.03,
                },
                {
                  upTo: null,
                  yen: 40.67,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 10.68,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1624.68,
            summer: 26.84,
            other: 26.84,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 10.68,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        tohoku: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 422.4,
              tiers: [
                {
                  upTo: 300,
                  yen: 34.53,
                },
                {
                  upTo: null,
                  yen: 39.73,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 9.94,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1352.16,
            summer: 28.62,
            other: 27.17,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 9.94,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        tokyo: {
          light: [
            {
              id: "upower-houjin-dento",
              name: "U-POWER 低圧法人 電灯プラン（アンペア・kVA・kW契約）",
              basePerKva: 361.03,
              tiers: [
                {
                  upTo: 120,
                  yen: 29.8,
                },
                {
                  upTo: 300,
                  yen: 36.4,
                },
                {
                  upTo: null,
                  yen: 40.49,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kva",
                  yen: 163,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気料金種別定義書 別紙4）。東京は契約電力1kWあたり163円（税込。10A・1kVAを1kWとみなす）。毎月見直す。払った総額と実際の容量拠出金に差が出たら調整金で請求・還元することがある",
                  sourceIds: ["upower-teigi", "upower-guide-houjin"],
                },
              ],
              fuel: {
                label: "市場調整額（公式の参考値）",
                month: "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
                yen: 17.23,
                sourceIds: ["upower-fuel", "upower-fuel-houjin"],
              },
              sourceIds: ["upower-teigi"],
            },
          ],
          power: {
            id: "upower-houjin-douryoku",
            name: "U-POWER 低圧法人 動力プラン",
            basePerKw: 1156.66,
            summer: 27.14,
            other: 25.57,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kw",
                yen: 163,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気料金種別定義書 別紙4）。東京は契約電力1kWあたり163円（税込。10A・1kVAを1kWとみなす）。毎月見直す。払った総額と実際の容量拠出金に差が出たら調整金で請求・還元することがある",
                sourceIds: ["upower-teigi", "upower-guide-houjin"],
              },
            ],
            fuel: {
              label: "市場調整額（公式の参考値）",
              month: "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
              yen: 17.23,
              sourceIds: ["upower-fuel", "upower-fuel-houjin"],
            },
            sourceIds: ["upower-teigi", "upower-yakkan-low"],
          },
          initial: [
            {
              label: "事務手数料などの初期費用",
              yen: 0,
              note: "公式のよくある質問で「発生いたしません」",
              sourceIds: ["upower-faq"],
            },
          ],
        },
        chubu: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 489.01,
              tiers: [
                {
                  upTo: 300,
                  yen: 23.96,
                },
                {
                  upTo: null,
                  yen: 26.32,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 12.45,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1274.19,
            summer: 17.18,
            other: 15.63,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 12.45,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        hokuriku: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 302.5,
              tiers: [
                {
                  upTo: 300,
                  yen: 29.69,
                },
                {
                  upTo: null,
                  yen: 32.21,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 10.37,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1147.83,
            summer: 21.82,
            other: 20.76,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 10.37,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        kansai: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 490.88,
              tiers: [
                {
                  upTo: 300,
                  yen: 24.03,
                },
                {
                  upTo: null,
                  yen: 23.63,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 10.18,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1116.2,
            summer: 14.77,
            other: 13.31,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 10.18,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        chugoku: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 644.22,
              tiers: [
                {
                  upTo: 300,
                  yen: 34.14,
                },
                {
                  upTo: null,
                  yen: 37.34,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 9.36,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1147.96,
            summer: 27.36,
            other: 26.07,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 9.36,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        shikoku: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 677.6,
              tiers: [
                {
                  upTo: 300,
                  yen: 31.2,
                },
                {
                  upTo: null,
                  yen: 35.25,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 9.08,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1233.44,
            summer: 26.56,
            other: 25.12,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 9.08,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
        kyushu: {
          light: [
            {
              id: "upower-usen-dento",
              name: "USENでんき 電灯プラン",
              basePerKva: 487.23,
              tiers: [
                {
                  upTo: 300,
                  yen: 21.46,
                },
                {
                  upTo: null,
                  yen: 23.84,
                },
              ],
              extras: [
                {
                  label: "その他調整額",
                  per: "kwh",
                  yen: 3.8,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                  sourceIds: ["upower-jusetsu"],
                },
              ],
              fuel: {
                label: "燃料費等調整額（燃料費調整＋市場価格調整）",
                month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
                yen: 9.12,
                sourceIds: ["upower-fuel", "upower-fuel-usen"],
              },
              sourceIds: ["upower-fee", "upower-jusetsu"],
            },
          ],
          power: {
            id: "upower-usen-douryoku",
            name: "USENでんき 動力プラン",
            basePerKw: 1131.36,
            summer: 17.29,
            other: 15.6,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "その他調整額",
                per: "kwh",
                yen: 3.8,
                group: "調整額",
                note: "容量市場における供給力の取引に関してＵＰＸが負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（重要事項説明書）。1kWhあたり3円80銭（税込）。会社が毎月見直すことがある",
                sourceIds: ["upower-jusetsu"],
              },
            ],
            fuel: {
              label: "燃料費等調整額（燃料費調整＋市場価格調整）",
              month: "2026年12月分（12月の料金に係る計量期間等。2027年1月分はまだ出ていない）",
              yen: 9.12,
              sourceIds: ["upower-fuel", "upower-fuel-usen"],
            },
            sourceIds: ["upower-fee", "upower-jusetsu"],
          },
        },
      },
      initial: [
        {
          label: "初回事務手数料",
          yen: 3850,
          note: "USENでんき 低圧。プランを初めて使うときだけ",
          sourceIds: ["upower-jusetsu"],
        },
      ],
      notes: [
        "東京以外の8エリアは USENでんき 低圧（料金表［低圧］2026年11月1日改定）。東京電力エリアは対象外のため、東京は U-POWER 低圧法人（法人・事業用の個人事業主だけ）",
        "USENでんきの電灯プランの基本料金は契約電力1kWあたり（契約電力は30分ごとの最大需要電力の2倍。その月と前11か月の大きいほう）。ここでは契約の大きさ1kVAを1kWとして計算する",
        "USENでんきの電灯プランは、基本料金と電力量料金の合計が最低月額料金を下回る月は最低月額料金になる。使わなかった月の基本料金は半額",
        "燃料費等調整額・市場調整額は燃料や市場の値段で毎月変わり、上限がない",
        "USENでんきの契約期間は1年。低圧法人は3年で、満了月とその翌月以外の解約は違約金9,800円（不課税）",
      ],
      excluded: [
        "非化石証書費（低圧法人で GREEN を選んだとき）は入れていない",
        "その他調整額の調整金（容量拠出金との差額の精算）は時期・額が決まっていないので入れていない",
        "電灯フラットプラン・低圧電力プランなど、ほかのプランは入れていない",
      ],
    },
    {
      id: "enepal",
      name: "エネパル",
      productIds: ["prod-7-1", "prod-7-2", "prod-7-3", "prod-7-4"],
      areas: {
        hokkaido: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B・C）",
              basePerKva: 341,
              tiers: [
                {
                  upTo: 120,
                  yen: 23.98,
                },
                {
                  upTo: 280,
                  yen: 30.27,
                },
                {
                  upTo: null,
                  yen: 32.8,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 13.2968,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-hokkaido"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B・C）",
              basePerKva: 303.49,
              tiers: [
                {
                  upTo: 120,
                  yen: 23.98,
                },
                {
                  upTo: 280,
                  yen: 30.27,
                },
                {
                  upTo: null,
                  yen: 33.99,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 13.2968,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-hokkaido"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1248.39,
            summer: 17.68,
            other: 17.68,
            summerMonths: "季節で同じ単価",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 13.2968,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-hokkaido"],
          },
        },
        tohoku: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B・C）",
              basePerKva: 330,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.58,
                },
                {
                  upTo: 300,
                  yen: 25.33,
                },
                {
                  upTo: null,
                  yen: 28.55,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 22.8668,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-tohoku"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B・C）",
              basePerKva: 293.7,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.58,
                },
                {
                  upTo: 300,
                  yen: 25.33,
                },
                {
                  upTo: null,
                  yen: 29.28,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 22.8668,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-tohoku"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1227.05,
            summer: 15.95,
            other: 14.5,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 22.8668,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-tohoku"],
          },
        },
        tokyo: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B・C）",
              basePerKva: 286,
              tiers: [
                {
                  upTo: 120,
                  yen: 19.88,
                },
                {
                  upTo: 300,
                  yen: 26.48,
                },
                {
                  upTo: null,
                  yen: 29.5,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 24.6664,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kanto"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B・C）",
              basePerKva: 254.54,
              tiers: [
                {
                  upTo: 120,
                  yen: 19.88,
                },
                {
                  upTo: 300,
                  yen: 26.48,
                },
                {
                  upTo: null,
                  yen: 30.57,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 24.6664,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kanto"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1088.34,
            summer: 17.37,
            other: 15.8,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 24.6664,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-kanto"],
          },
        },
        chubu: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B・C）",
              basePerKva: 286,
              tiers: [
                {
                  upTo: 120,
                  yen: 21.07,
                },
                {
                  upTo: 300,
                  yen: 25.54,
                },
                {
                  upTo: null,
                  yen: 27.49,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 23.7072,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-chubu"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B・C）",
              basePerKva: 254.54,
              tiers: [
                {
                  upTo: 120,
                  yen: 21.07,
                },
                {
                  upTo: 300,
                  yen: 25.54,
                },
                {
                  upTo: null,
                  yen: 28.49,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 23.7072,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-chubu"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1109.68,
            summer: 17.04,
            other: 15.49,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 23.7072,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-chubu"],
          },
        },
        hokuriku: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B・C）",
              basePerKva: 242,
              tiers: [
                {
                  upTo: 120,
                  yen: 17.85,
                },
                {
                  upTo: 300,
                  yen: 21.74,
                },
                {
                  upTo: null,
                  yen: 22.63,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 18.304,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-hokuriku"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B・C）",
              basePerKva: 215.38,
              tiers: [
                {
                  upTo: 120,
                  yen: 17.85,
                },
                {
                  upTo: 300,
                  yen: 21.74,
                },
                {
                  upTo: null,
                  yen: 23.45,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 18.304,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-hokuriku"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1131.02,
            summer: 12.16,
            other: 11.1,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 18.304,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-hokuriku"],
          },
        },
        kansai: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B（6kVA以上））",
              kva: {
                min: 6,
              },
              basePerKva: 396,
              tiers: [
                {
                  upTo: 120,
                  yen: 17.91,
                },
                {
                  upTo: 300,
                  yen: 21.12,
                },
                {
                  upTo: null,
                  yen: 23.04,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 17.49,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kansai"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B（6kVA以上））",
              kva: {
                min: 6,
              },
              basePerKva: 352.44,
              tiers: [
                {
                  upTo: 120,
                  yen: 17.91,
                },
                {
                  upTo: 300,
                  yen: 21.12,
                },
                {
                  upTo: null,
                  yen: 23.63,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 17.49,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kansai"],
            },
            {
              id: "enepal-standard-a",
              name: "スタンダード（従量電灯A）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 341.01,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.31,
                },
                {
                  upTo: 300,
                  yen: 25.71,
                },
                {
                  upTo: null,
                  yen: 27.98,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費（1件）",
                  per: "month",
                  yen: 396,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は最低料金のある契約（従量電灯A）は1件360円（税抜）＝396円（税込）。日割りしない。毎月1日に見直すことがある",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 17.49,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kansai"],
            },
            {
              id: "enepal-light-a",
              name: "ライト（従量電灯A）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 303.5,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.31,
                },
                {
                  upTo: 300,
                  yen: 25.71,
                },
                {
                  upTo: null,
                  yen: 28.7,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費（1件）",
                  per: "month",
                  yen: 396,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は最低料金のある契約（従量電灯A）は1件360円（税抜）＝396円（税込）。日割りしない。毎月1日に見直すことがある",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 17.49,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kansai"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1056.44,
            summer: 14.43,
            other: 12.95,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 17.49,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-kansai"],
          },
        },
        chugoku: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B（6kVA以上））",
              kva: {
                min: 6,
              },
              basePerKva: 407,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.1,
                },
                {
                  upTo: 300,
                  yen: 24.19,
                },
                {
                  upTo: null,
                  yen: 25.15,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 12.9316,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-chugoku"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B（6kVA以上））",
              kva: {
                min: 6,
              },
              basePerKva: 362.23,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.1,
                },
                {
                  upTo: 300,
                  yen: 24.19,
                },
                {
                  upTo: null,
                  yen: 26.06,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 12.9316,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-chugoku"],
            },
            {
              id: "enepal-standard-a",
              name: "スタンダード（従量電灯A）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 337.37,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.79,
                },
                {
                  upTo: 300,
                  yen: 27.47,
                },
                {
                  upTo: null,
                  yen: 28.55,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費（1件）",
                  per: "month",
                  yen: 396,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は最低料金のある契約（従量電灯A）は1件360円（税抜）＝396円（税込）。日割りしない。毎月1日に見直すことがある",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 12.9316,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-chugoku"],
            },
            {
              id: "enepal-light-a",
              name: "ライト（従量電灯A）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 300.26,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.79,
                },
                {
                  upTo: 300,
                  yen: 27.47,
                },
                {
                  upTo: null,
                  yen: 29.59,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費（1件）",
                  per: "month",
                  yen: 396,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は最低料金のある契約（従量電灯A）は1件360円（税抜）＝396円（税込）。日割りしない。毎月1日に見直すことがある",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 12.9316,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-chugoku"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1077.67,
            summer: 15.04,
            other: 13.75,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 12.9316,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-chugoku"],
          },
        },
        shikoku: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B（6kVA以上））",
              kva: {
                min: 6,
              },
              basePerKva: 374,
              tiers: [
                {
                  upTo: 120,
                  yen: 16.97,
                },
                {
                  upTo: 300,
                  yen: 22.5,
                },
                {
                  upTo: null,
                  yen: 24.53,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 6.3008,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-shikoku"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B（6kVA以上））",
              kva: {
                min: 6,
              },
              basePerKva: 332.86,
              tiers: [
                {
                  upTo: 120,
                  yen: 16.97,
                },
                {
                  upTo: 300,
                  yen: 22.5,
                },
                {
                  upTo: null,
                  yen: 25.42,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 6.3008,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-shikoku"],
            },
            {
              id: "enepal-standard-a",
              name: "スタンダード（従量電灯A）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 411.4,
                kwh: 11,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.37,
                },
                {
                  upTo: 300,
                  yen: 26.99,
                },
                {
                  upTo: null,
                  yen: 29.43,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費（1件）",
                  per: "month",
                  yen: 396,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は最低料金のある契約（従量電灯A）は1件360円（税抜）＝396円（税込）。日割りしない。毎月1日に見直すことがある",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 6.3008,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-shikoku"],
            },
            {
              id: "enepal-light-a",
              name: "ライト（従量電灯A）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 366.15,
                kwh: 11,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.37,
                },
                {
                  upTo: 300,
                  yen: 26.99,
                },
                {
                  upTo: null,
                  yen: 30.5,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費（1件）",
                  per: "month",
                  yen: 396,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は最低料金のある契約（従量電灯A）は1件360円（税抜）＝396円（税込）。日割りしない。毎月1日に見直すことがある",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 6.3008,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-shikoku"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 1083.01,
            summer: 15.8,
            other: 14.36,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 6.3008,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-shikoku"],
          },
        },
        kyushu: {
          light: [
            {
              id: "enepal-standard",
              name: "スタンダード（従量電灯B・C）",
              basePerKva: 297,
              tiers: [
                {
                  upTo: 120,
                  yen: 17.46,
                },
                {
                  upTo: 300,
                  yen: 23.06,
                },
                {
                  upTo: null,
                  yen: 25.41,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 11.0924,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kyusyu"],
            },
            {
              id: "enepal-light",
              name: "ライト（従量電灯B・C）",
              basePerKva: 264.33,
              tiers: [
                {
                  upTo: 120,
                  yen: 17.46,
                },
                {
                  upTo: 300,
                  yen: 23.06,
                },
                {
                  upTo: null,
                  yen: 26.06,
                },
              ],
              extras: [
                {
                  label: "安定供給維持費",
                  per: "kva",
                  yen: 121,
                  group: "調整額",
                  note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                  sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
                },
              ],
              fuel: {
                label: "電源調達調整費（調達調整費＋燃料費調整額）",
                month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
                yen: 11.0924,
                sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
              },
              sourceIds: ["enepal-kyusyu"],
            },
          ],
          power: {
            id: "enepal-douryoku-standard",
            name: "動力スタンダード",
            basePerKw: 981.64,
            summer: 17.12,
            other: 15.43,
            summerMonths: "7月1日〜9月30日",
            extras: [
              {
                label: "安定供給維持費",
                per: "kw",
                yen: 121,
                group: "調整額",
                note: "容量市場における供給力の取引に関して当社が負担する容量拠出金について、この容量拠出金に相当する額として当社が定める金額（電気供給約款 別表10）。2024年4月からの容量拠出金制度にもとづく費用。2026年4月の検針日以降は1kWあたり110円（税抜）＝121円（税込）。10A・1kVAを1kWとみなす。毎月1日に見直すことがあり、実際の負担額との差は調整金で請求・還元する",
                sourceIds: ["enepal-bessatsu", "enepal-terms", "enepal-ssc"],
              },
            ],
            fuel: {
              label: "電源調達調整費（調達調整費＋燃料費調整額）",
              month: "2026年11月分（11月の検針日から12月の検針日の前日までの使用分。12月分・2027年1月分はまだ出ていない）",
              yen: 11.0924,
              sourceIds: ["enepal-procurement", "enepal-procurement-202611", "enepal-bessatsu"],
            },
            sourceIds: ["enepal-kyusyu"],
          },
        },
      },
      initial: [
        {
          label: "初回事務手数料",
          yen: 0,
          note: "スタンダード・ライト・動力スタンダードは「なし」（各エリアの料金ページのプラン概要）",
          sourceIds: ["enepal-kanto"],
        },
      ],
      notes: [
        "エネパル「パルパワー」の単価。プレミアムはスタンダード、プレミアムライトはライト、動力プレミアムは動力スタンダードと同じ単価",
        "従量電灯B（アンペア契約）と従量電灯C（kVA契約）は1kVA（10A）あたり同じ単価。関西・中国・四国は6kVA未満が従量電灯A（最低料金つき）",
        "電源調達調整費の調達調整費は、JEPXエリアプライスの月平均×1.2が追加請求基準値を上回った分（下回れば還元基準値との差を還元）×使用量。燃料費調整額は燃料費調整適用係数が全エリア0のため0円",
        "調達単価が支払繰延の基準単価（税抜。北海道15円・ほか13円）を超えた分は、支払繰延で後の月の請求に回ることがある（なくなるわけではない）",
        "動力は力率85%として計算（上回ると基本料金5%割引、下回ると5%割増）。使用量0kWhの月は基本料金が半額",
        "契約期間は3年（36か月目とその翌月が更新月）。それ以外の解約は解約事務手数料3,850円（税込）と契約解除料9,800円（不課税）",
      ],
      excluded: [
        "送配電事業者託送料金改定分（2026年11月1日以降の使用分から。今の託送料金と基準の差で決まり、エリアごとの今の託送料金をここでは確かめていない）は入れていない",
        "名前に「SP」がつくプランのサポートパック月額（4か月目から4,378円・税込）、プレミアムの基本料金の無料・値引きの期間は入れていない",
        "動力ベーシック（1年契約・基本料金が高い）は入れていない",
        "安定供給維持費の調整金（実際の容量拠出金との差の精算）は時期・額が決まっていないので入れていない",
      ],
    },
    {
      id: "docomo",
      name: "ドコモでんき",
      productIds: ["prod-7-5"],
      areas: {
        hokkaido: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯B相当）",
              kva: {
                max: 6,
              },
              basePerKva: 572.1,
              tiers: [
                {
                  upTo: 120,
                  yen: 35.77,
                },
                {
                  upTo: 280,
                  yen: 42.06,
                },
                {
                  upTo: null,
                  yen: 45.78,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -2.44,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-hokkaido"],
              },
              sourceIds: ["docomo-hokkaido"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯C相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 572.1,
              tiers: [
                {
                  upTo: 120,
                  yen: 35.77,
                },
                {
                  upTo: 280,
                  yen: 42.06,
                },
                {
                  upTo: null,
                  yen: 45.78,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -2.44,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-hokkaido"],
              },
              sourceIds: ["docomo-hokkaido"],
            },
          ],
        },
        tohoku: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯B相当）",
              kva: {
                max: 6,
              },
              basePerKva: 410.71,
              tiers: [
                {
                  upTo: 120,
                  yen: 31.01,
                },
                {
                  upTo: 300,
                  yen: 37.76,
                },
                {
                  upTo: null,
                  yen: 41.71,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -3.6,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-tohoku"],
              },
              sourceIds: ["docomo-tohoku"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯C相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 410.71,
              tiers: [
                {
                  upTo: 120,
                  yen: 31.01,
                },
                {
                  upTo: 300,
                  yen: 37.76,
                },
                {
                  upTo: null,
                  yen: 41.71,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -3.6,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-tohoku"],
              },
              sourceIds: ["docomo-tohoku"],
            },
          ],
        },
        tokyo: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯B相当）",
              kva: {
                max: 6,
              },
              basePerKva: 392.06,
              tiers: [
                {
                  upTo: 120,
                  yen: 29.85,
                },
                {
                  upTo: 300,
                  yen: 36.45,
                },
                {
                  upTo: null,
                  yen: 40.54,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -1.64,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-tokyo"],
              },
              sourceIds: ["docomo-tokyo"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯C相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 392.06,
              tiers: [
                {
                  upTo: 120,
                  yen: 29.85,
                },
                {
                  upTo: 300,
                  yen: 36.45,
                },
                {
                  upTo: null,
                  yen: 40.54,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -1.64,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-tokyo"],
              },
              sourceIds: ["docomo-tokyo"],
            },
          ],
        },
        chubu: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯B相当）",
              kva: {
                max: 6,
              },
              basePerKva: 447.92,
              tiers: [
                {
                  upTo: 120,
                  yen: 21.25,
                },
                {
                  upTo: 300,
                  yen: 25.73,
                },
                {
                  upTo: null,
                  yen: 28.68,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: 11.1,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-chubu"],
              },
              sourceIds: ["docomo-chubu"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯C相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 447.92,
              tiers: [
                {
                  upTo: 120,
                  yen: 21.25,
                },
                {
                  upTo: 300,
                  yen: 25.73,
                },
                {
                  upTo: null,
                  yen: 28.68,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: 11.1,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-chubu"],
              },
              sourceIds: ["docomo-chubu"],
            },
          ],
        },
        hokuriku: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯B相当）",
              kva: {
                max: 6,
              },
              basePerKva: 302.5,
              tiers: [
                {
                  upTo: 120,
                  yen: 30.86,
                },
                {
                  upTo: 300,
                  yen: 34.75,
                },
                {
                  upTo: null,
                  yen: 36.46,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -2.89,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-hokuriku"],
              },
              sourceIds: ["docomo-hokuriku"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯C相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 302.5,
              tiers: [
                {
                  upTo: 120,
                  yen: 30.86,
                },
                {
                  upTo: 300,
                  yen: 34.75,
                },
                {
                  upTo: null,
                  yen: 36.46,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -2.89,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-hokuriku"],
              },
              sourceIds: ["docomo-hokuriku"],
            },
          ],
        },
        kansai: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯A相当・最低料金制）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 763.81,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 20.89,
                },
                {
                  upTo: 300,
                  yen: 26.29,
                },
                {
                  upTo: null,
                  yen: 29.27,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: 8.93,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-kansai"],
              },
              sourceIds: ["docomo-kansai"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯B相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 497.82,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.49,
                },
                {
                  upTo: 300,
                  yen: 21.7,
                },
                {
                  upTo: null,
                  yen: 24.2,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: 8.93,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-kansai"],
              },
              sourceIds: ["docomo-kansai"],
            },
          ],
        },
        chugoku: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯A相当・最低料金制）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 983.37,
                kwh: 15,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 33.32,
                },
                {
                  upTo: 300,
                  yen: 40,
                },
                {
                  upTo: null,
                  yen: 42.12,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -4.4,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-chugoku"],
              },
              sourceIds: ["docomo-chugoku"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯B相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 476.18,
              tiers: [
                {
                  upTo: 120,
                  yen: 30.63,
                },
                {
                  upTo: 300,
                  yen: 36.72,
                },
                {
                  upTo: null,
                  yen: 38.59,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -4.4,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-chugoku"],
              },
              sourceIds: ["docomo-chugoku"],
            },
          ],
        },
        shikoku: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯A相当・最低料金制）",
              kva: {
                max: 6,
              },
              minimum: {
                yen: 953.13,
                kwh: 11,
              },
              tiers: [
                {
                  upTo: 120,
                  yen: 31.42,
                },
                {
                  upTo: 300,
                  yen: 38.04,
                },
                {
                  upTo: null,
                  yen: 41.55,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -2.49,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-shikoku"],
              },
              sourceIds: ["docomo-shikoku"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯B相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 444.88,
              tiers: [
                {
                  upTo: 120,
                  yen: 28.02,
                },
                {
                  upTo: 300,
                  yen: 33.55,
                },
                {
                  upTo: null,
                  yen: 36.47,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: -2.49,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-shikoku"],
              },
              sourceIds: ["docomo-shikoku"],
            },
          ],
        },
        kyushu: {
          light: [
            {
              id: "docomo-m",
              name: "Mプラン（従量電灯B相当）",
              kva: {
                max: 6,
              },
              basePerKva: 441.69,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.33,
                },
                {
                  upTo: 300,
                  yen: 23.93,
                },
                {
                  upTo: null,
                  yen: 26.93,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: 6.58,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-kyushu"],
              },
              sourceIds: ["docomo-kyushu"],
            },
            {
              id: "docomo-l",
              name: "Lプラン（従量電灯C相当）",
              kva: {
                min: 6,
                max: 49,
              },
              basePerKva: 441.69,
              tiers: [
                {
                  upTo: 120,
                  yen: 18.33,
                },
                {
                  upTo: 300,
                  yen: 23.93,
                },
                {
                  upTo: null,
                  yen: 26.93,
                },
              ],
              fuel: {
                label: "燃料費等調整額",
                month: "2027年1月検針分（2026年12月の使用分）",
                yen: 6.58,
                sourceIds: ["docomo-fuel", "docomo-subsidy", "docomo-kyushu"],
              },
              sourceIds: ["docomo-kyushu"],
            },
          ],
        },
      },
      notes: [
        "ドコモでんき Basic の単価（税込・2026年12月検針分からの料金表）。Green は基本料金（または最低料金・最低月額料金）に月500円（税込）を足したプラン",
        "燃料費等調整額は2027年1月検針分から電力市場連動単価が加わる（上限なし）。公式の単価は国の値引き1.0円/kWhを引いた後の額なので、ここでは1.0円を足して値引きの前の単価にした",
        "関西・中国・四国のMプランは最低料金制。燃料費等調整額・再エネ賦課金は最初の15kWh（四国は11kWh）の分もかかる",
        "基本料金と電力量料金の合計が最低月額料金より少ない月や、まったく使わない月（基本料金が半額）は計算が違う",
        "重要事項説明書に始めるときの事務手数料・契約期間の定めはない",
      ],
      excluded: [
        "dポイントの還元（契約の状態やdカードで率が変わる）と、ドコモの携帯のセット割は入れていない",
        "払込票などで払うときの手数料・期日後料金回収事務手数料は入れていない",
      ],
    },
    {
      id: "arcana",
      name: "アルカナおうち電気",
      productIds: ["prod-7-6"],
      areas: {
        hokkaido: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 35.05,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 11.33,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        tohoku: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 31.95,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 14.86,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        tokyo: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 29.8,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 20.34,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        chubu: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 28.55,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 20.87,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        hokuriku: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 26.95,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 14.54,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        kansai: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 25.45,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 14.16,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        chugoku: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 28.05,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 11,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        shikoku: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 29.65,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 8.41,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
        kyushu: {
          light: [
            {
              id: "arcana-ouchi",
              name: "アルカナおうちでんき",
              basePerKva: 0,
              tiers: [
                {
                  upTo: null,
                  yen: 29.05,
                },
              ],
              fuel: {
                label: "調達調整額",
                month: "2027年1月分（公式の調達調整額のページの2027年1月。国の値引き1.0円/kWhの月）",
                yen: 10.72,
                sourceIds: ["arcana-adj", "arcana-imp"],
              },
              sourceIds: ["arcana-imp"],
            },
          ],
        },
      },
      initial: [
        {
          label: "初回事務手数料",
          yen: 3300,
          note: "契約が成り立ったとき1回（1契約につき）",
          sourceIds: ["arcana-imp"],
        },
      ],
      notes: [
        "基本料金は全エリア1契約0円で、電力量料金は1つの単価だけ（重要事項説明書の別表第2表）",
        "調達調整額は卸電力市場（JEPX）の値段で毎月変わり、上限はない（市場の値段が下がれば引かれる）。単価は公式ページの補助金適用前の額",
        "基本料金・電力量料金・調達調整額の合計が月500円（税込）に届かない月は、最低利用料金500円＋再エネ賦課金",
        "契約は1年の自動更新。供給開始から1年以内にお客さまの都合でやめると解約手数料22,000円（税込）",
      ],
      excluded: [
        "解約手数料（1年以内にやめたときだけ）は毎月の比べには入れていない",
        "コンビニ等支払手数料（1請求330円・税込）・再請求事務手数料（1回330円・税込）は入れていない",
        "アルカナしごとでんき・アルカナでんき低圧電力（動力）は、おまかせ・個人向けの計算には入れていない（法人向けを選んだときだけ。src/data/simElectricPlansMore.ts）",
      ],
    },
  ],
};

/** 電気の試算の設定（規制料金・商材に、今のプラン・受付が終わったプラン・法人向け・名前だけのプランと、今の契約として選べるだけのほかの新電力を足したもの） */
export const ELEC_CONFIG: ElecConfig = withMorePlans(withMorePlans(withMorePlans(ELEC_BASE, ELEC_MORE), ELEC_OTHERS), ELEC_OTHERS_MORE);

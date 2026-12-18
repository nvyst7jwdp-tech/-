// 電気の試算に足すプラン（大手電力の今のプラン・受付が終わったプラン・法人向け、名前だけのプラン）。
// すべて税込・公式で確かめた額で、出典（URL・確認日）つき。形は ./simElectricMore.ts と ./simElectricTypes.ts。
// 単価を直すときは、公式で確かめてから金額と出典の確認日（checkedDate）を直す。
import type { ElecMore } from "./simElectricMore.ts";

export const ELEC_MORE: ElecMore = {
  "sources": [
    {
      "id": "hepco-enetoku-point",
      "label": "北海道電力 エネとくポイントプラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_point.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-s",
      "label": "北海道電力 エネとくSプラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_s.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-m",
      "label": "北海道電力 エネとくMプラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_m.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-l",
      "label": "北海道電力 エネとくLプラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_l.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-seasonplus",
      "label": "北海道電力 エネとくシーズンプラス（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_seasonplus.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-end-reception",
      "label": "北海道電力 新規加入の受付を終了したメニュー（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/end_reception.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-webeplus",
      "label": "北海道電力 Web・eプラス（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/webeplus.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-douryoku",
      "label": "北海道電力 エネとく動力プラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_douryoku.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-smart",
      "label": "北海道電力 エネとくスマートプラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_smart.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-smartlife",
      "label": "北海道電力 エネとくスマートlifeプラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_smartlife.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-flatsolar",
      "label": "北海道電力 ふらっとソーラープラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/flatsolar.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-enetoku-snow",
      "label": "北海道電力 エネとくスノープラン（公式）",
      "url": "https://www.hepco.co.jp/home/price/ratemenu/enetoku_snow.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "hepco-fuel-2701",
      "label": "北海道電力 燃料費等調整のお知らせ（低圧）2027年1月分（公式・PDF）",
      "url": "https://www.hepco.co.jp/home/price/system/pdf/adjustmentprice_2701.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-plan-home",
      "label": "東北電力 一般のご家庭向けプラン（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/home/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-plan-customer",
      "label": "東北電力 商店や事務所向けプラン（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/customer/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-plan-snow",
      "label": "東北電力 融雪・深夜プラン（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/snow/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-yorisou-enet",
      "label": "東北電力 よりそう＋ｅねっとバリュー（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/home/yorisou_enet/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-yorisou-family",
      "label": "東北電力 よりそう＋ファミリーバリュー（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/home/yorisou_family/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-yorisou-saves",
      "label": "東北電力 よりそうＢ季節別電灯（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/customer/yorisou_saves/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-yorisou-low2",
      "label": "東北電力 よりそうＢ総合高稼動（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/customer/yorisou_low2/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-yorisou-low1",
      "label": "東北電力 よりそうＢ動力プラン（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/plan/customer/yorisou_low1/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-adjust",
      "label": "東北電力 燃料費調整制度（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/attempt/adjust/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-adjust-value",
      "label": "東北電力 燃料費調整単価等のお知らせ（公式）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/attempt/adjust/adjust_value/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "tohoku-fuel-2701",
      "label": "東北電力 2027年1月分の燃料費等調整単価について（低圧）（公式・PDF）",
      "url": "https://www.tohoku-epco.co.jp/dprivate/attempt/adjust/adjust_value/pdf/202701.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-menu-home",
      "label": "中部電力ミライズ 電気料金メニュー（個人のお客さま）（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-price-basic",
      "label": "中部電力ミライズ 料金単価表 基本メニュー（電灯契約）（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/pricelist/basic/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-price-closed",
      "label": "中部電力ミライズ 料金単価表 新規加入廃止メニュー（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/pricelist/ancillary/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-point",
      "label": "中部電力ミライズ ポイントプラン（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/basic/point/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-otoku",
      "label": "中部電力ミライズ おとくプラン（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/basic/otoku/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-tokutoku",
      "label": "中部電力ミライズ とくとくプラン（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/basic/tokutoku/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-biz-small",
      "label": "中部電力ミライズ 商店・小規模の工場向け（低圧で受電されるお客さま）（公式）",
      "url": "https://miraiz.chuden.co.jp/business/electric/menu/smallscale/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-biz-price",
      "label": "中部電力ミライズ 料金単価表 商店・小規模の工場向け（公式）",
      "url": "https://miraiz.chuden.co.jp/business/electric/menu/pricelist/smallscale/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-set-ap",
      "label": "中部電力ミライズ for APプラン（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/setmenu/for_ap/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-set-kurashi",
      "label": "中部電力ミライズ 暮らしサポートセット（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/setmenu/kurashisupport/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-set-rolling",
      "label": "中部電力ミライズ for 保存食ローリングストックプラン（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/menu/setmenu/rolling_stock/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-fuel-2701",
      "label": "中部電力ミライズ 燃料費調整単価表【2027年1月分】（公式・PDF）",
      "url": "https://miraiz.chuden.co.jp/home/electric/contract/fuelcost/unitprice/__icsFiles/afieldfile/2026/11/30/nen_price_202701.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "chubu-fuel-list",
      "label": "中部電力ミライズ 燃料費調整単価推移（電気・ガス料金支援単価の再掲つき）（公式）",
      "url": "https://miraiz.chuden.co.jp/home/electric/contract/fuelcost_transition/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-price-home",
      "label": "北陸電力 ご家庭でお使いいただくお客さま（電気料金単価）（公式）",
      "url": "https://www.rikuden.co.jp/ryokin/minsei.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-price-shop",
      "label": "北陸電力 商店・工場でお使いいただくお客さま（電気料金単価）（公式）",
      "url": "https://www.rikuden.co.jp/ryokin/syoutenkoujyou.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-price-other",
      "label": "北陸電力 その他のお客さま（電気料金単価）（公式）",
      "url": "https://www.rikuden.co.jp/ryokin/sonota.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-menu",
      "label": "北陸電力 ご家庭向けメニュー（電気料金メニュー）（公式）",
      "url": "https://www.rikuden.co.jp/ryokinmenu/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-next",
      "label": "北陸電力 従量電灯ネクスト（公式）",
      "url": "https://www.rikuden.co.jp/ryokinmenu/next.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-tokutoku",
      "label": "北陸電力 節電とくとく電灯（公式）",
      "url": "https://www.rikuden.co.jp/ryokinmenu/tokutokudentou.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-otoku-light",
      "label": "北陸電力 使っておとくライト（公式）",
      "url": "https://www.rikuden.co.jp/ryokinmenu/tsukatteotoku.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "rikuden-fuel-2701",
      "label": "北陸電力 燃料費調整単価および燃料費等調整単価のお知らせ 2027年1月分（公式・PDF）",
      "url": "https://www.rikuden.co.jp/nencho/attach/202701_1127.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-menulist",
      "label": "中国電力 料金メニュー一覧表（公式）",
      "url": "https://www.energia-support.com/pricemenu/menulist.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-household",
      "label": "中国電力 ご家庭向け料金メニュー（公式）",
      "url": "https://www.energia-support.com/pricemenu/household.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-biz",
      "label": "中国電力 商店・事務所向け料金メニュー（公式）",
      "url": "https://www.energia-support.com/pricemenu/biz.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-smart",
      "label": "中国電力 ぐっとずっと。プラン スマートコース（公式）",
      "url": "https://www.energia-support.com/pricemenu/smart.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-simple",
      "label": "中国電力 ぐっとずっと。プラン シンプルコース（公式）",
      "url": "https://www.energia-support.com/pricemenu/simple.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-biz-smart",
      "label": "中国電力 〔ビジネス〕スマートBコース（公式）",
      "url": "https://www.energia-support.com/pricemenu/biz_smart.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-biz-power",
      "label": "中国電力 〔ビジネス〕動力コース（公式）",
      "url": "https://www.energia-support.com/pricemenu/biz_power.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-sentaku",
      "label": "中国電力 新規加入受付を終了しているメニュー（公式）",
      "url": "https://www.energia-support.com/pricemenu/sentaku.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-fuel-202701",
      "label": "中国電力 2027年1月分電気料金の燃料費等調整について（2026年11月27日）",
      "url": "https://www.energia.co.jp/assets/press/2026/p20261127.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "energia-fuel",
      "label": "中国電力 燃料費等調整制度のご案内（燃料費等調整単価一覧）",
      "url": "https://www.energia.co.jp/elec/seido/nencho/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-plan-index",
      "label": "四国電力 料金プラン（個人のお客さま）（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-biz-index",
      "label": "四国電力 料金プラン（法人のお客さま 低圧100V・200V）（公式）",
      "url": "https://www.yonden.co.jp/business/price/200v/plan/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-otoku-e",
      "label": "四国電力 おトクeプラン（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/otoku_e.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-smile-ap",
      "label": "四国電力 スマイルAPプラン（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/smile_ap.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-business-std",
      "label": "四国電力 ビジネススタンダードプラン（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/business_std.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-teiatsu-std",
      "label": "四国電力 低圧スタンダードプラン（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/teiatsu_std.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-denka-e",
      "label": "四国電力 でんかeプラン（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/denka_e.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-hirutoku-e",
      "label": "四国電力 昼トクeプラン（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/hirutoku_e.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-smart-e-l",
      "label": "四国電力 スマートeプラン[タイプL]（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/smart_e_typel.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-smart-e-h",
      "label": "四国電力 スマートeプラン[タイプH]（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/smart_e_typeh.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-smart-e-l-plus",
      "label": "四国電力 スマートeプラン[タイプL+]（公式）",
      "url": "https://www.yonden.co.jp/customer/price/plan/smart_e_typel_plus.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "yonden-fuel",
      "label": "四国電力 燃料費調整単価（低圧）",
      "url": "https://www.yonden.co.jp/customer/price/fuel_adjustments/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-home-list",
      "label": "九州電力 ご家庭向けの料金プラン（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/home-plan.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-smartfamily",
      "label": "九州電力 スマートファミリープラン（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/home-plan/smartfamily.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-smartbusiness",
      "label": "九州電力 スマートビジネスプラン（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/office-plan/smartbusiness.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-jal",
      "label": "九州電力 JALでんきB、JALでんきC（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/home-plan/jal-denki.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-kofukaritsu",
      "label": "九州電力 高負荷率型電灯プラン（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/office-plan/kofukaritsu.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-ohisama",
      "label": "九州電力 おひさま昼トクプラン（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/home-plan/ohisama.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-denka",
      "label": "九州電力 電化でナイト・セレクト（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/home-plan/denka-de-night.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-kijibetsu-power",
      "label": "九州電力 低圧季時別電力プラン（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/office-plan/kijibetsu-power.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-fuel-202701",
      "label": "九州電力 燃料費調整単価 2027年1月分（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/system/adjustment-past/202701.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "kyuden-universal-202701",
      "label": "九州電力 離島ユニバーサルサービス調整単価 2027年1月分（公式）",
      "url": "https://customer.kyuden.co.jp/ja/electricity/system/past-universal-rate/202701.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-teigi",
      "label": "U-POWER 電気料金種別定義書【低圧法人】2026年11月1日（公式PDF）",
      "url": "https://u-power.jp/files/20261101_L12_v2.3.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-teigi-home",
      "label": "U-POWER 電気料金種別定義書【GREENホーム】2026年11月1日（公式PDF）",
      "url": "https://u-power.jp/files/20261101_L13_v2.3.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-teigi-family",
      "label": "U-POWER 電気料金種別定義書【GREENホーム ファミリー】2026年11月1日（公式PDF）",
      "url": "https://u-power.jp/files/20261101_L14_v2.1.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-jusetsu",
      "label": "U-POWER 重要事項説明書［USENでんき 低圧］2026年11月1日（公式PDF）",
      "url": "https://u-power.jp/files/20261101_L20_v2.1.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-terms-list",
      "label": "U-POWER 重要事項説明書・約款（交付書面一覧・公式）",
      "url": "https://u-power.jp/terms/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-fuel",
      "label": "U-POWER 燃料費等調整単価推移（公式）",
      "url": "https://u-power.jp/fuelcost/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-fuel-houjin",
      "label": "U-POWER 市場調整額単価 低圧法人プラン（基本料金制）（公式PDF）",
      "url": "https://u-power.jp/fuelcost/09_mktadjust_low_new_corporation.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-fuel-houjin-min",
      "label": "U-POWER 市場調整額単価 低圧法人プラン（最低料金制）（公式PDF）",
      "url": "https://u-power.jp/fuelcost/10_mktadjust_low_new_corporation_lowest.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-home-move",
      "label": "U-POWER GREENホーム（お引越し先の電気・公式）",
      "url": "https://u-power.jp/service/home/move/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-family-page",
      "label": "U-POWER GREENホーム ファミリープラン（公式）",
      "url": "https://u-power.jp/service/home/family/index.html",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "upower-yakkan-low",
      "label": "U-POWER 電気需給約款（低圧）2026年7月1日（夏季の定義。今回は開き直していない＝今あるデータの出典）",
      "url": "https://u-power.jp/files/20260701_yakkan_low_L7_Ver.2.1.0.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "enepal-kanto",
      "label": "エネパル 関東エリア 料金（公式）",
      "url": "https://enepal.co.jp/palpower-energy/area-price/kanto/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "enepal-terms",
      "label": "エネパル 電気供給約款【パルパワー】2026年11月1日改定（公式PDF）",
      "url": "https://enepal.co.jp/wp/wp-content/uploads/2025/03/terms_palpower_20261101.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "docomo-top",
      "label": "ドコモでんき 公式サイト（トップ）",
      "url": "https://denki.docomo.ne.jp/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "arcana-top",
      "label": "アルカナエナジー 公式サイト（料金プラン）",
      "url": "https://arcana-energy.co.jp/",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "arcana-imp",
      "label": "アルカナエナジー ご契約に関わる重要事項（低圧）2026年10月10日版（公式PDF）",
      "url": "https://arcana-energy.co.jp/contract/ArcanaEnergy_ImportantInfo_Before_20261010_ja.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "arcana-tc",
      "label": "アルカナエナジー 電気供給約款 2026年10月10日版（公式PDF）",
      "url": "https://arcana-energy.co.jp/contract/ArcanaEnergy_T&C_20261010_ja.pdf",
      "checkedDate": "2026-12-18"
    },
    {
      "id": "arcana-adj",
      "label": "アルカナエナジー 調達調整額（公式・低圧・補助金適用前）",
      "url": "https://arcana-energy.co.jp/fuel-cost-adjustment",
      "checkedDate": "2026-12-18"
    }
  ],
  "offerings": [],
  "plans": [
    {
      "offeringId": "hepco",
      "area": "hokkaido",
      "light": [
        {
          "id": "hepco-enetoku-point",
          "name": "エネとくポイントプラン",
          "segment": "both",
          "status": "open",
          "kva": {
            "max": 6
          },
          "basePerKva": 572.1,
          "tiers": [
            {
              "upTo": 120,
              "yen": 35.77
            },
            {
              "upTo": 280,
              "yen": 42.06
            },
            {
              "upTo": null,
              "yen": 45.78
            }
          ],
          "extras": [
            {
              "label": "基本料金の差（従量電灯Bより110円安い）",
              "per": "month",
              "yen": -110,
              "group": "基本料金",
              "note": "エネとくポイントプランの基本料金は、どの契約アンペアでも従量電灯Bの基本料金より1契約110円安い（公式の表の額＝572円10銭×kVA−110円）",
              "sourceIds": [
                "hepco-enetoku-point"
              ]
            }
          ],
          "fuel": {
            "label": "燃料費等調整額",
            "month": "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
            "yen": -4.59,
            "sourceIds": [
              "hepco-fuel-2701"
            ]
          },
          "sourceIds": [
            "hepco-enetoku-point",
            "hepco-fuel-2701"
          ]
        },
        {
          "id": "hepco-webeplus-b",
          "name": "Web・eプラスB",
          "segment": "both",
          "status": "closed",
          "kva": {
            "min": 3,
            "max": 6
          },
          "basePerKva": 572.1,
          "tiers": [
            {
              "upTo": 120,
              "yen": 35.77
            },
            {
              "upTo": 280,
              "yen": 42.06
            },
            {
              "upTo": null,
              "yen": 45.78
            }
          ],
          "extras": [
            {
              "label": "Web割引額",
              "per": "month",
              "yen": -110,
              "group": "基本料金",
              "note": "Web・eプラスの料金割引（ほくでんエネモールに登録し口座振替かクレジットカード払いにすると毎月110円を割引）",
              "sourceIds": [
                "hepco-webeplus"
              ]
            }
          ],
          "fuel": {
            "label": "燃料費等調整額",
            "month": "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
            "yen": -4.59,
            "sourceIds": [
              "hepco-fuel-2701"
            ]
          },
          "sourceIds": [
            "hepco-webeplus",
            "hepco-end-reception",
            "hepco-fuel-2701"
          ]
        }
      ],
      "listed": [
        {
          "id": "hepco-enetoku-seasonplus",
          "name": "エネとくシーズンプラス（B・C）",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "hepco-enetoku-seasonplus"
          ]
        },
        {
          "id": "hepco-enetoku-smart",
          "name": "エネとくスマートプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-enetoku-smart"
          ]
        },
        {
          "id": "hepco-enetoku-smartlife",
          "name": "エネとくスマートlifeプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-enetoku-smartlife"
          ]
        },
        {
          "id": "hepco-flatsolar",
          "name": "ふらっとソーラープラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "hepco-flatsolar"
          ]
        },
        {
          "id": "hepco-enetoku-snow",
          "name": "エネとくスノープラン",
          "segment": "biz",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "hepco-enetoku-snow"
          ]
        },
        {
          "id": "hepco-enetoku-douryoku",
          "name": "エネとく動力プラン",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "hepco-enetoku-douryoku"
          ]
        },
        {
          "id": "hepco-etime3plus",
          "name": "eタイム3プラス",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-dream8",
          "name": "時間帯別電灯（ドリーム8）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-dream8eco",
          "name": "ピーク抑制型時間帯別電灯（ドリーム8エコ）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-etime3",
          "name": "3時間帯別電灯（eタイム3）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-etime3-s",
          "name": "3時間帯別電灯（eタイム3）〔Sプラン〕",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-etime3-m",
          "name": "3時間帯別電灯（eタイム3）〔Mプラン〕",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-teiatsu-jikantai",
          "name": "低圧時間帯別電力",
          "segment": "biz",
          "status": "closed",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-teiatsu-chikunetsu",
          "name": "低圧蓄熱調整契約",
          "segment": "biz",
          "status": "closed",
          "part": "動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "hepco-end-reception"
          ]
        },
        {
          "id": "hepco-enetoku-s",
          "name": "エネとくSプラン",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "計算のしかたを公式で確かめきれていない",
          "sourceIds": [
            "hepco-enetoku-s",
            "hepco-fuel-2701"
          ]
        },
        {
          "id": "hepco-enetoku-m-b",
          "name": "エネとくMプランB",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "計算のしかたを公式で確かめきれていない",
          "sourceIds": [
            "hepco-enetoku-m",
            "hepco-fuel-2701"
          ]
        },
        {
          "id": "hepco-enetoku-m-c",
          "name": "エネとくMプランC",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "計算のしかたを公式で確かめきれていない",
          "sourceIds": [
            "hepco-enetoku-m",
            "hepco-fuel-2701"
          ]
        },
        {
          "id": "hepco-enetoku-l-b",
          "name": "エネとくLプランB",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "計算のしかたを公式で確かめきれていない",
          "sourceIds": [
            "hepco-enetoku-l",
            "hepco-fuel-2701"
          ]
        },
        {
          "id": "hepco-enetoku-l-c",
          "name": "エネとくLプランC",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "計算のしかたを公式で確かめきれていない",
          "sourceIds": [
            "hepco-enetoku-l",
            "hepco-fuel-2701"
          ]
        },
        {
          "id": "hepco-webeplus-c",
          "name": "Web・eプラスC",
          "segment": "both",
          "status": "closed",
          "part": "電灯",
          "reason": "計算のしかたを公式で確かめきれていない",
          "sourceIds": [
            "hepco-webeplus",
            "hepco-end-reception",
            "hepco-fuel-2701"
          ]
        }
      ]
    },
    {
      "offeringId": "tohoku",
      "area": "tohoku",
      "light": [
        {
          "id": "tohoku-yorisou-enet",
          "name": "よりそう＋ｅねっとバリュー",
          "segment": "home",
          "status": "open",
          "kva": {
            "max": 6
          },
          "basePerKva": 410.71,
          "tiers": [
            {
              "upTo": 120,
              "yen": 31.01
            },
            {
              "upTo": 300,
              "yen": 37.76
            },
            {
              "upTo": null,
              "yen": 41.71
            }
          ],
          "extras": [
            {
              "label": "基本料金の差（従量電灯Ｂより55円安い）",
              "per": "month",
              "yen": -55,
              "group": "基本料金",
              "note": "よりそう＋ｅねっとバリューの基本料金は、従量電灯Ｂと比べて1月につき55円（税込）安い（公式の表の額＝410円71銭×kVA−55円）",
              "sourceIds": [
                "tohoku-yorisou-enet"
              ]
            }
          ],
          "fuel": {
            "label": "燃料費等調整額",
            "month": "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
            "yen": -5.64,
            "sourceIds": [
              "tohoku-fuel-2701",
              "tohoku-adjust-value"
            ]
          },
          "sourceIds": [
            "tohoku-yorisou-enet",
            "tohoku-fuel-2701",
            "tohoku-adjust-value"
          ]
        },
        {
          "id": "tohoku-yorisou-family",
          "name": "よりそう＋ファミリーバリュー",
          "segment": "home",
          "status": "open",
          "kva": {
            "min": 3
          },
          "basePerKva": 410.71,
          "tiers": [
            {
              "upTo": 400,
              "yen": 35.46
            },
            {
              "upTo": null,
              "yen": 40.41
            }
          ],
          "fuel": {
            "label": "燃料費等調整額",
            "month": "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
            "yen": -5.64,
            "sourceIds": [
              "tohoku-fuel-2701",
              "tohoku-adjust-value"
            ]
          },
          "sourceIds": [
            "tohoku-yorisou-family",
            "tohoku-fuel-2701",
            "tohoku-adjust-value"
          ]
        }
      ],
      "listed": [
        {
          "id": "tohoku-yorisou-nh",
          "name": "よりそう＋ナイト＆ホリデー",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-smart",
          "name": "よりそう＋スマートタイム",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-sun",
          "name": "よりそう＋おひさまｅバリュー",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-saves",
          "name": "よりそうＢ季節別電灯",
          "segment": "biz",
          "status": "open",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "tohoku-yorisou-saves"
          ]
        },
        {
          "id": "tohoku-yorisou-low2",
          "name": "よりそうＢ総合高稼動",
          "segment": "biz",
          "status": "open",
          "part": "電灯と動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "tohoku-yorisou-low2"
          ]
        },
        {
          "id": "tohoku-yorisou-low1",
          "name": "よりそうＢ動力プラン",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "tohoku-yorisou-low1"
          ]
        },
        {
          "id": "tohoku-yorisou-low3",
          "name": "よりそうＢ季時別電力",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-customer"
          ]
        },
        {
          "id": "tohoku-yorisou-snowhome",
          "name": "よりそうＣスノー＆ホーム",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "tohoku-plan-snow"
          ]
        },
        {
          "id": "tohoku-yorisou-snow",
          "name": "よりそうＣスノー（Ａ・ＡII・Ｂ・ＢII）",
          "segment": "biz",
          "status": "open",
          "part": "電灯と動力",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "tohoku-plan-snow",
            "tohoku-adjust"
          ]
        },
        {
          "id": "tohoku-yorisou-night",
          "name": "よりそうＣパワーナイト",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-snow"
          ]
        },
        {
          "id": "tohoku-yorisou-night8",
          "name": "よりそう＋ナイト８",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-night10",
          "name": "よりそう＋ナイト１０",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-nights",
          "name": "よりそう＋ナイトＳ",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-season",
          "name": "よりそう＋シーズン＆タイム",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-night12",
          "name": "よりそう＋ナイト１２",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-yorisou-ss",
          "name": "よりそう＋サマーセーブ",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-toua",
          "name": "時間帯別電灯Ａ",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-toub",
          "name": "時間帯別電灯Ｂ",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-tous",
          "name": "時間帯別電灯Ｓ",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-ps",
          "name": "ピークシフト季節別時間帯別電灯",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-home"
          ]
        },
        {
          "id": "tohoku-saves",
          "name": "季節別高負荷率電灯",
          "segment": "biz",
          "status": "closed",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "tohoku-plan-customer"
          ]
        },
        {
          "id": "tohoku-low2",
          "name": "低圧高稼動契約",
          "segment": "biz",
          "status": "closed",
          "part": "電灯と動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "tohoku-plan-customer"
          ]
        },
        {
          "id": "tohoku-low3",
          "name": "低圧季節別時間帯別電力",
          "segment": "biz",
          "status": "closed",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "tohoku-plan-customer"
          ]
        },
        {
          "id": "tohoku-low4",
          "name": "低圧蓄熱調整契約",
          "segment": "biz",
          "status": "closed",
          "part": "動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "tohoku-plan-customer"
          ]
        }
      ]
    },
    {
      "offeringId": "chubu",
      "area": "chubu",
      "light": [
        {
          "id": "chubu-point",
          "name": "ポイントプラン",
          "segment": "home",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 1,
            "max": 3
          },
          "basePerKva": 447.92,
          "tiers": [
            {
              "upTo": 120,
              "yen": 21.25
            },
            {
              "upTo": 300,
              "yen": 25.73
            },
            {
              "upTo": null,
              "yen": 28.68
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分（2026年12月の使用分）",
            "yen": 5.89,
            "sourceIds": [
              "chubu-fuel-2701",
              "chubu-fuel-list"
            ]
          },
          "sourceIds": [
            "chubu-price-basic",
            "chubu-point"
          ]
        },
        {
          "id": "chubu-otoku",
          "name": "おとくプラン",
          "segment": "both",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 4,
            "max": 6
          },
          "basePerKva": 447.92,
          "tiers": [
            {
              "upTo": 120,
              "yen": 21.25
            },
            {
              "upTo": 300,
              "yen": 25.73
            },
            {
              "upTo": null,
              "yen": 28.68
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分（2026年12月の使用分）",
            "yen": 5.89,
            "sourceIds": [
              "chubu-fuel-2701",
              "chubu-fuel-list"
            ]
          },
          "sourceIds": [
            "chubu-price-basic",
            "chubu-otoku",
            "chubu-biz-price",
            "chubu-biz-small"
          ]
        },
        {
          "id": "chubu-tokutoku",
          "name": "とくとくプラン",
          "segment": "both",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 7
          },
          "basePerKva": 447.92,
          "tiers": [
            {
              "upTo": 120,
              "yen": 21.75
            },
            {
              "upTo": 300,
              "yen": 25.73
            },
            {
              "upTo": null,
              "yen": 27.25
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分（2026年12月の使用分）",
            "yen": 5.89,
            "sourceIds": [
              "chubu-fuel-2701",
              "chubu-fuel-list"
            ]
          },
          "sourceIds": [
            "chubu-price-basic",
            "chubu-tokutoku",
            "chubu-biz-price",
            "chubu-biz-small"
          ]
        }
      ],
      "listed": [
        {
          "id": "chubu-smartlife",
          "name": "スマートライフプラン",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "chubu-price-basic",
            "chubu-biz-price"
          ]
        },
        {
          "id": "chubu-hirutoku",
          "name": "昼とくプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "chubu-price-basic"
          ]
        },
        {
          "id": "chubu-for-ap",
          "name": "for APプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "chubu-menu-home",
            "chubu-set-ap"
          ]
        },
        {
          "id": "chubu-kurashi",
          "name": "暮らしサポートセット",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "chubu-menu-home",
            "chubu-set-kurashi"
          ]
        },
        {
          "id": "chubu-rolling",
          "name": "for 保存食ローリングストックプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "chubu-menu-home",
            "chubu-set-rolling"
          ]
        },
        {
          "id": "chubu-co2free",
          "name": "CO2フリーメニュー（標準・信州Greenでんき・ふるさと納税×Greenでんき など）",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "chubu-menu-home"
          ]
        },
        {
          "id": "chubu-elife",
          "name": "Eライフプラン（3時間帯別電灯）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "chubu-menu-home",
            "chubu-price-closed"
          ]
        },
        {
          "id": "chubu-timeplan",
          "name": "タイムプラン（時間帯別電灯）",
          "segment": "both",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "chubu-price-closed",
            "chubu-biz-small",
            "chubu-biz-price"
          ]
        },
        {
          "id": "chubu-peakshift",
          "name": "ピークシフト電灯",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "chubu-menu-home",
            "chubu-price-closed"
          ]
        },
        {
          "id": "chubu-wakuwaku",
          "name": "わくわくホット（沸増型電気温水器契約）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "chubu-menu-home",
            "chubu-price-closed"
          ]
        },
        {
          "id": "chubu-biztoku",
          "name": "ビジとくプラン",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "chubu-biz-small",
            "chubu-biz-price"
          ]
        },
        {
          "id": "chubu-timeplan-power",
          "name": "タイムプラン（低圧季節別時間帯別電力）",
          "segment": "biz",
          "status": "closed",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "chubu-biz-small",
            "chubu-biz-price"
          ]
        },
        {
          "id": "chubu-kouriyou",
          "name": "低圧高利用契約",
          "segment": "biz",
          "status": "closed",
          "part": "電灯と動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "chubu-biz-small",
            "chubu-biz-price"
          ]
        },
        {
          "id": "chubu-chikunetsu",
          "name": "低圧蓄熱調整契約",
          "segment": "biz",
          "status": "closed",
          "part": "電灯と動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "chubu-biz-small"
          ]
        }
      ]
    },
    {
      "offeringId": "rikuden",
      "area": "hokuriku",
      "light": [
        {
          "id": "rikuden-next-b",
          "name": "従量電灯ネクスト（契約電流10〜60アンペア）",
          "segment": "both",
          "status": "open",
          "kva": {
            "min": 1,
            "max": 6
          },
          "basePerKva": 302.5,
          "tiers": [
            {
              "upTo": 120,
              "yen": 30.82
            },
            {
              "upTo": 300,
              "yen": 34.71
            },
            {
              "upTo": null,
              "yen": 36.42
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
            "yen": -6.14,
            "sourceIds": [
              "rikuden-fuel-2701"
            ]
          },
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-next"
          ]
        },
        {
          "id": "rikuden-next-c",
          "name": "従量電灯ネクスト（契約容量6kVA以上）",
          "segment": "both",
          "status": "open",
          "kva": {
            "min": 6
          },
          "basePerKva": 302.5,
          "tiers": [
            {
              "upTo": 120,
              "yen": 30.82
            },
            {
              "upTo": 300,
              "yen": 34.71
            },
            {
              "upTo": null,
              "yen": 36.42
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分（2026年12月の検針日から2027年1月の検針日の前日までの使用分）",
            "yen": -6.14,
            "sourceIds": [
              "rikuden-fuel-2701"
            ]
          },
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-next"
          ]
        }
      ],
      "listed": [
        {
          "id": "rikuden-otoku-light",
          "name": "使っておとくライト",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-otoku-light"
          ]
        },
        {
          "id": "rikuden-tokutoku",
          "name": "需要抑制割引型電灯（節電とくとく電灯）",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-tokutoku"
          ]
        },
        {
          "id": "rikuden-kutsurogi12",
          "name": "季節別時間帯別電灯［夜間12時間型］（くつろぎナイト12）",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-menu"
          ]
        },
        {
          "id": "rikuden-eco-shift",
          "name": "ecoシフトチェンジ",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-menu"
          ]
        },
        {
          "id": "rikuden-aqua-eco",
          "name": "アクアＥＣＯプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "rikuden-price-home",
            "rikuden-menu"
          ]
        },
        {
          "id": "rikuden-elf8",
          "name": "時間帯別電灯（エルフナイト８）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "rikuden-price-home"
          ]
        },
        {
          "id": "rikuden-elf10",
          "name": "季節別時間帯別電灯Ⅰ（エルフナイト１０）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "rikuden-price-home"
          ]
        },
        {
          "id": "rikuden-elf10plus",
          "name": "季節別時間帯別電灯Ⅱ（エルフナイト１０プラス）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "rikuden-price-home"
          ]
        },
        {
          "id": "rikuden-koufuka",
          "name": "高負荷率電灯",
          "segment": "biz",
          "status": "open",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "rikuden-price-shop"
          ]
        },
        {
          "id": "rikuden-teiatsu-next",
          "name": "低圧電力ネクスト",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "rikuden-price-shop"
          ]
        },
        {
          "id": "rikuden-teiatsu-2",
          "name": "低圧電力Ⅱ",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "rikuden-price-shop"
          ]
        },
        {
          "id": "rikuden-teiatsu-kisetsu",
          "name": "低圧季節別時間帯別電力",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "rikuden-price-shop"
          ]
        },
        {
          "id": "rikuden-white-24",
          "name": "ホワイトプラン電力Ⅰ,Ⅱ,Ⅲ,Ⅳ（24時間通電型）",
          "segment": "both",
          "status": "closed",
          "part": "動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "rikuden-price-other"
          ]
        },
        {
          "id": "rikuden-white",
          "name": "ホワイトプラン電力Ⅰ,Ⅱ,Ⅲ,Ⅳ",
          "segment": "both",
          "status": "closed",
          "part": "動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "rikuden-price-other"
          ]
        }
      ]
    },
    {
      "offeringId": "energia",
      "area": "chugoku",
      "light": [
        {
          "id": "energia-smart",
          "name": "ぐっとずっと。プラン スマートコース",
          "segment": "both",
          "status": "open",
          "kva": {
            "max": 6
          },
          "minimum": {
            "yen": 893.61,
            "kwh": 15
          },
          "tiers": [
            {
              "upTo": 120,
              "yen": 32.58
            },
            {
              "upTo": 300,
              "yen": 40.0
            },
            {
              "upTo": null,
              "yen": 42.12
            }
          ],
          "fuel": {
            "label": "燃料費等調整額（燃料費調整▲7.63円＋離島ユニバーサルサービス調整0.03円）",
            "month": "2027年1月分（2026年12月使用分）",
            "yen": -7.6,
            "sourceIds": [
              "energia-fuel-202701",
              "energia-fuel"
            ]
          },
          "sourceIds": [
            "energia-smart",
            "energia-menulist"
          ]
        },
        {
          "id": "energia-biz-smart-b",
          "name": "〔ビジネス〕スマートBコース",
          "segment": "both",
          "status": "open",
          "kva": {
            "min": 6
          },
          "basePerKva": 476.18,
          "tiers": [
            {
              "upTo": 120,
              "yen": 29.61
            },
            {
              "upTo": 300,
              "yen": 36.72
            },
            {
              "upTo": null,
              "yen": 38.59
            }
          ],
          "fuel": {
            "label": "燃料費等調整額（燃料費調整▲7.63円＋離島ユニバーサルサービス調整0.03円）",
            "month": "2027年1月分（2026年12月使用分）",
            "yen": -7.6,
            "sourceIds": [
              "energia-fuel-202701",
              "energia-fuel"
            ]
          },
          "sourceIds": [
            "energia-biz-smart",
            "energia-biz"
          ]
        }
      ],
      "listed": [
        {
          "id": "energia-night-holiday",
          "name": "ぐっとずっと。プラン ナイトホリデーコース",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "energia-menulist",
            "energia-household"
          ]
        },
        {
          "id": "energia-denka-style",
          "name": "ぐっとずっと。プラン 電化Styleコース",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "energia-menulist",
            "energia-household"
          ]
        },
        {
          "id": "energia-hirueco-denka",
          "name": "ぐっとずっと。プラン ひるeco電化コース",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "energia-menulist",
            "energia-household"
          ]
        },
        {
          "id": "energia-biz-power",
          "name": "〔ビジネス〕動力コース",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "energia-biz-power",
            "energia-biz",
            "energia-fuel-202701"
          ]
        },
        {
          "id": "energia-jikantai",
          "name": "時間帯別電灯（エコノミーナイト）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "energia-sentaku",
            "energia-household"
          ]
        },
        {
          "id": "energia-familytime-1",
          "name": "ファミリータイム〔プランⅠ〕",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "energia-sentaku",
            "energia-household"
          ]
        },
        {
          "id": "energia-familytime-2",
          "name": "ファミリータイム〔プランⅡ〕",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "energia-sentaku",
            "energia-household"
          ]
        },
        {
          "id": "energia-teiatsu-kisetsu",
          "name": "低圧季節別時間帯別電力",
          "segment": "biz",
          "status": "closed",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "energia-sentaku",
            "energia-biz"
          ]
        },
        {
          "id": "energia-teiatsu-kofuka",
          "name": "低圧高負荷契約",
          "segment": "biz",
          "status": "closed",
          "part": "電灯と動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "energia-sentaku",
            "energia-biz"
          ]
        },
        {
          "id": "energia-simple",
          "name": "ぐっとずっと。プラン シンプルコース",
          "segment": "both",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "energia-simple",
            "energia-menulist"
          ]
        }
      ]
    },
    {
      "offeringId": "yonden",
      "area": "shikoku",
      "light": [
        {
          "id": "yonden-otoku-e",
          "name": "おトクeプラン",
          "segment": "both",
          "status": "open",
          "kva": {
            "max": 6
          },
          "minimum": {
            "yen": 953.13,
            "kwh": 11
          },
          "tiers": [
            {
              "upTo": 120,
              "yen": 31.42
            },
            {
              "upTo": 300,
              "yen": 38.04
            },
            {
              "upTo": null,
              "yen": 39.35
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分",
            "yen": -5.24,
            "sourceIds": [
              "yonden-fuel"
            ]
          },
          "sourceIds": [
            "yonden-otoku-e",
            "yonden-plan-index",
            "yonden-biz-index"
          ]
        },
        {
          "id": "yonden-smile-ap",
          "name": "スマイルAPプラン",
          "segment": "home",
          "status": "open",
          "kva": {
            "max": 6
          },
          "minimum": {
            "yen": 1303.13,
            "kwh": 11
          },
          "tiers": [
            {
              "upTo": 120,
              "yen": 31.42
            },
            {
              "upTo": 300,
              "yen": 38.04
            },
            {
              "upTo": null,
              "yen": 39.35
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分",
            "yen": -5.24,
            "sourceIds": [
              "yonden-fuel"
            ]
          },
          "sourceIds": [
            "yonden-smile-ap",
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-business-std",
          "name": "ビジネススタンダードプラン",
          "segment": "both",
          "status": "open",
          "kva": {
            "min": 6
          },
          "basePerKva": 444.88,
          "tiers": [
            {
              "upTo": 120,
              "yen": 28.02
            },
            {
              "upTo": 300,
              "yen": 33.55
            },
            {
              "upTo": null,
              "yen": 36.47
            }
          ],
          "fuel": {
            "label": "燃料費調整額",
            "month": "2027年1月分",
            "yen": -5.24,
            "sourceIds": [
              "yonden-fuel"
            ]
          },
          "sourceIds": [
            "yonden-business-std",
            "yonden-biz-index"
          ]
        }
      ],
      "listed": [
        {
          "id": "yonden-denka-e",
          "name": "でんかeプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-denka-e",
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-hirutoku-e",
          "name": "昼トクeプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-hirutoku-e",
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-teiatsu-std",
          "name": "低圧スタンダードプラン",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "季節で単価が変わる",
          "sourceIds": [
            "yonden-teiatsu-std",
            "yonden-biz-index",
            "yonden-fuel"
          ]
        },
        {
          "id": "yonden-kisetsu-jikantai",
          "name": "季節別時間帯別電灯",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-jikantai",
          "name": "時間帯別電灯",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-smart-e-l",
          "name": "スマートeプラン[タイプL]",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-smart-e-l",
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-smart-e-h",
          "name": "スマートeプラン[タイプH]",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-smart-e-h",
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-smart-e-l-plus",
          "name": "スマートeプラン[タイプL+]",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-smart-e-l-plus",
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-smart-e-h-plus",
          "name": "スマートeプラン[タイプH+]",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-jikantai-e",
          "name": "時間帯別eプラン",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "yonden-plan-index"
          ]
        },
        {
          "id": "yonden-denka-e-mansion",
          "name": "でんかeマンションプラン",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "yonden-plan-index"
          ]
        }
      ]
    },
    {
      "offeringId": "kyuden",
      "area": "kyushu",
      "light": [
        {
          "id": "kyuden-smartfamily",
          "name": "スマートファミリープラン",
          "segment": "home",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "max": 6
          },
          "basePerKva": 441.69,
          "tiers": [
            {
              "upTo": 120,
              "yen": 18.33
            },
            {
              "upTo": 300,
              "yen": 23.93
            },
            {
              "upTo": null,
              "yen": 25.83
            }
          ],
          "fuel": {
            "label": "燃料費等調整額（燃料費調整2.84円＋離島ユニバーサルサービス調整0.08円。自由料金＝需給契約条件の単価・上限なし）",
            "month": "2027年1月分（2026年12月使用分）",
            "yen": 2.92,
            "sourceIds": [
              "kyuden-fuel-202701",
              "kyuden-universal-202701"
            ]
          },
          "sourceIds": [
            "kyuden-smartfamily"
          ]
        },
        {
          "id": "kyuden-smartbusiness",
          "name": "スマートビジネスプラン",
          "segment": "both",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 50
          },
          "basePerKva": 441.69,
          "tiers": [
            {
              "upTo": null,
              "yen": 23.93
            }
          ],
          "fuel": {
            "label": "燃料費等調整額（燃料費調整2.84円＋離島ユニバーサルサービス調整0.08円。自由料金＝需給契約条件の単価・上限なし）",
            "month": "2027年1月分（2026年12月使用分）",
            "yen": 2.92,
            "sourceIds": [
              "kyuden-fuel-202701",
              "kyuden-universal-202701"
            ]
          },
          "sourceIds": [
            "kyuden-smartbusiness"
          ]
        },
        {
          "id": "kyuden-jal-b",
          "name": "JALでんきB",
          "segment": "home",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "max": 6
          },
          "basePerKva": 441.69,
          "tiers": [
            {
              "upTo": 120,
              "yen": 18.31
            },
            {
              "upTo": 300,
              "yen": 23.91
            },
            {
              "upTo": null,
              "yen": 26.83
            }
          ],
          "fuel": {
            "label": "燃料費等調整額（燃料費調整2.84円＋離島ユニバーサルサービス調整0.08円。自由料金＝需給契約条件の単価・上限なし）",
            "month": "2027年1月分（2026年12月使用分）",
            "yen": 2.92,
            "sourceIds": [
              "kyuden-fuel-202701",
              "kyuden-universal-202701"
            ]
          },
          "sourceIds": [
            "kyuden-jal"
          ]
        },
        {
          "id": "kyuden-jal-c",
          "name": "JALでんきC",
          "segment": "home",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 50
          },
          "basePerKva": 441.69,
          "tiers": [
            {
              "upTo": 120,
              "yen": 18.31
            },
            {
              "upTo": 300,
              "yen": 23.91
            },
            {
              "upTo": null,
              "yen": 26.83
            }
          ],
          "fuel": {
            "label": "燃料費等調整額（燃料費調整2.84円＋離島ユニバーサルサービス調整0.08円。自由料金＝需給契約条件の単価・上限なし）",
            "month": "2027年1月分（2026年12月使用分）",
            "yen": 2.92,
            "sourceIds": [
              "kyuden-fuel-202701",
              "kyuden-universal-202701"
            ]
          },
          "sourceIds": [
            "kyuden-jal"
          ]
        }
      ],
      "listed": [
        {
          "id": "kyuden-denka",
          "name": "電化でナイト・セレクト",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "kyuden-denka"
          ]
        },
        {
          "id": "kyuden-ohisama",
          "name": "おひさま昼トクプラン",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "kyuden-ohisama"
          ]
        },
        {
          "id": "kyuden-kofukaritsu",
          "name": "高負荷率型電灯プラン",
          "segment": "biz",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "kyuden-kofukaritsu"
          ]
        },
        {
          "id": "kyuden-kijibetsu-power",
          "name": "低圧季時別電力プラン",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "kyuden-kijibetsu-power"
          ]
        },
        {
          "id": "kyuden-kijibetsu",
          "name": "季時別電灯",
          "segment": "both",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "kyuden-home-list"
          ]
        },
        {
          "id": "kyuden-jikantaibetsu",
          "name": "時間帯別電灯",
          "segment": "both",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "kyuden-home-list"
          ]
        },
        {
          "id": "kyuden-peakshift",
          "name": "ピークシフト電灯",
          "segment": "both",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "kyuden-home-list"
          ]
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "hokkaido",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（アンペア・kVA・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "basePerKva": 526.49,
          "tiers": [
            {
              "upTo": 120,
              "yen": 35.69
            },
            {
              "upTo": 300,
              "yen": 41.98
            },
            {
              "upTo": null,
              "yen": 45.7
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 208,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。北海道エリアは契約電力1kWあたり208円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 9.74,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1494.15,
          "summer": 28.95,
          "other": 28.95,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 208,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。北海道エリアは契約電力1kWあたり208円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 9.74,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "tohoku",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（アンペア・kVA・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "basePerKva": 375.37,
          "tiers": [
            {
              "upTo": 120,
              "yen": 30.3
            },
            {
              "upTo": 300,
              "yen": 37.05
            },
            {
              "upTo": null,
              "yen": 41.0
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 112,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。東北エリアは契約電力1kWあたり112円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 10.38,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1290.3,
          "summer": 28.39,
          "other": 26.94,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 112,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。東北エリアは契約電力1kWあたり112円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 10.38,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "chubu",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（アンペア・kVA・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "basePerKva": 416.14,
          "tiers": [
            {
              "upTo": 120,
              "yen": 21.2
            },
            {
              "upTo": 300,
              "yen": 25.67
            },
            {
              "upTo": null,
              "yen": 28.62
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 124,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。中部エリアは契約電力1kWあたり124円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 26.17,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1258.17,
          "summer": 16.84,
          "other": 15.29,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 124,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。中部エリアは契約電力1kWあたり124円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 26.17,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "hokuriku",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（アンペア・kVA・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "basePerKva": 278.3,
          "tiers": [
            {
              "upTo": 120,
              "yen": 30.86
            },
            {
              "upTo": 300,
              "yen": 34.75
            },
            {
              "upTo": null,
              "yen": 36.46
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 154,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。北陸エリアは契約電力1kWあたり154円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 13.44,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1133.22,
          "summer": 26.12,
          "other": 25.06,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 154,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。北陸エリアは契約電力1kWあたり154円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 13.44,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "kansai",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（キロボルトアンペア・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6
          },
          "basePerKva": 461.93,
          "tiers": [
            {
              "upTo": 120,
              "yen": 18.44
            },
            {
              "upTo": 300,
              "yen": 21.65
            },
            {
              "upTo": null,
              "yen": 24.15
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 182,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。関西エリアは契約電力1kWあたり182円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 21.64,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        },
        {
          "id": "upower-houjin-dento-min",
          "name": "U-POWER 低圧法人 電灯プラン（最低料金契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "max": 6
          },
          "minimum": {
            "yen": 653.06,
            "kwh": 15
          },
          "tiers": [
            {
              "upTo": 120,
              "yen": 20.65
            },
            {
              "upTo": 300,
              "yen": 26.24
            },
            {
              "upTo": null,
              "yen": 29.22
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "month",
              "yen": 728,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。関西エリアは契約電力1kWあたり182円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある。最低料金契約は契約電力を4kWとみなす（1か月あたり 単価×4）",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 24.61,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin-min"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1134.17,
          "summer": 14.76,
          "other": 13.27,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 182,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。関西エリアは契約電力1kWあたり182円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 21.64,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "chugoku",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（キロボルトアンペア・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6
          },
          "basePerKva": 449.43,
          "tiers": [
            {
              "upTo": 120,
              "yen": 30.6
            },
            {
              "upTo": 300,
              "yen": 36.69
            },
            {
              "upTo": null,
              "yen": 38.56
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 181,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。中国エリアは契約電力1kWあたり181円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 9.45,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        },
        {
          "id": "upower-houjin-dento-min",
          "name": "U-POWER 低圧法人 電灯プラン（最低料金契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "max": 6
          },
          "minimum": {
            "yen": 933.28,
            "kwh": 15
          },
          "tiers": [
            {
              "upTo": 120,
              "yen": 33.29
            },
            {
              "upTo": 300,
              "yen": 39.97
            },
            {
              "upTo": null,
              "yen": 42.09
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "month",
              "yen": 724,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。中国エリアは契約電力1kWあたり181円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある。最低料金契約は契約電力を4kWとみなす（1か月あたり 単価×4）",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 11.23,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin-min"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1162.55,
          "summer": 27.17,
          "other": 25.88,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 181,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。中国エリアは契約電力1kWあたり181円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 9.45,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "shikoku",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（キロボルトアンペア・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6
          },
          "basePerKva": 441.1,
          "tiers": [
            {
              "upTo": 120,
              "yen": 27.97
            },
            {
              "upTo": 300,
              "yen": 33.5
            },
            {
              "upTo": null,
              "yen": 36.42
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 133,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。四国エリアは契約電力1kWあたり133円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 10.82,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        },
        {
          "id": "upower-houjin-dento-min",
          "name": "U-POWER 低圧法人 電灯プラン（最低料金契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "max": 6
          },
          "minimum": {
            "yen": 873.07,
            "kwh": 11
          },
          "tiers": [
            {
              "upTo": 120,
              "yen": 31.37
            },
            {
              "upTo": 300,
              "yen": 37.99
            },
            {
              "upTo": null,
              "yen": 41.5
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "month",
              "yen": 532,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。四国エリアは契約電力1kWあたり133円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある。最低料金契約は契約電力を4kWとみなす（1か月あたり 単価×4）",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 13.43,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin-min"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1227.38,
          "summer": 26.46,
          "other": 25.02,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 133,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。四国エリアは契約電力1kWあたり133円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 10.82,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "kyushu",
      "light": [
        {
          "id": "upower-houjin-dento",
          "name": "U-POWER 低圧法人 電灯プラン（アンペア・kVA・kW契約）",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "basePerKva": 408.54,
          "tiers": [
            {
              "upTo": 120,
              "yen": 18.3
            },
            {
              "upTo": 300,
              "yen": 23.9
            },
            {
              "upTo": null,
              "yen": 26.9
            }
          ],
          "extras": [
            {
              "label": "その他調整額",
              "per": "kva",
              "yen": 163,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。九州エリアは契約電力1kWあたり163円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 17.12,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "upower-houjin-douryoku",
          "name": "U-POWER 低圧法人 動力プラン",
          "segment": "biz",
          "ownFuel": true,
          "basePerKw": 1074.65,
          "summer": 17.35,
          "other": 15.66,
          "summerMonths": "7月1日〜9月30日",
          "extras": [
            {
              "label": "その他調整額",
              "per": "kw",
              "yen": 163,
              "group": "調整額",
              "note": "容量市場における供給力の取引に関して当社が負担する容量拠出金に相当する額として当社が定める金額（電気料金種別定義書【低圧法人】別紙4）。九州エリアは契約電力1kWあたり163円（税込。10A・1kVAを1kWとみなす）。毎月見直す。差額は調整金で請求・還元することがある",
              "sourceIds": [
                "upower-teigi"
              ]
            }
          ],
          "fuel": {
            "label": "市場調整額（公式の参考値）",
            "month": "2026年12月分（公式の参考値。2026年8月以降は料金の算定期間ごとに変わり、実際は請求書で確定。2027年1月分はまだ出ていない）",
            "yen": 17.12,
            "sourceIds": [
              "upower-fuel",
              "upower-fuel-houjin"
            ]
          },
          "sourceIds": [
            "upower-teigi",
            "upower-yakkan-low"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "upower",
      "area": "all",
      "listed": [
        {
          "id": "upower-greenhome-alldenka",
          "name": "GREENホーム オールでんか（時間帯別）",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "時間帯で単価が変わる",
          "sourceIds": [
            "upower-teigi-home"
          ]
        },
        {
          "id": "upower-greenhome-50",
          "name": "GREENホーム50（GREEN50）",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "upower-home-move",
            "upower-teigi-home"
          ]
        },
        {
          "id": "upower-greenhome-100",
          "name": "GREENホーム GREEN100",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "upower-teigi-home"
          ]
        },
        {
          "id": "upower-houjin-green",
          "name": "U-POWER 低圧法人 GREEN10／GREEN50／GREEN100",
          "segment": "biz",
          "status": "open",
          "part": "電灯と動力",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "upower-teigi"
          ]
        },
        {
          "id": "upower-houjin-old",
          "name": "低圧法人プラン（2023年10月31日以前にお申込み）＝旧法人プラン",
          "segment": "biz",
          "status": "closed",
          "part": "電灯と動力",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "upower-terms-list"
          ]
        },
        {
          "id": "upower-usen-flat",
          "name": "USENでんき 電灯フラットプラン／電灯フラットプランS／A／N",
          "segment": "biz",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "upower-jusetsu"
          ]
        },
        {
          "id": "upower-usen-teiatsu",
          "name": "USENでんき 低圧電力プラン",
          "segment": "biz",
          "status": "open",
          "part": "動力",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "upower-jusetsu"
          ]
        },
        {
          "id": "upower-greenhome",
          "name": "GREENホーム（電灯・GREEN10）アンペア・kVA・kW契約",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "upower-teigi-home"
          ]
        },
        {
          "id": "upower-greenhome-family",
          "name": "GREENホーム ファミリープラン（GREEN10）アンペア・kVA・kW契約",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "upower-teigi-family",
            "upower-family-page"
          ]
        },
        {
          "id": "upower-greenhome-min",
          "name": "GREENホーム（電灯・GREEN10）最低料金契約",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "upower-teigi-home"
          ]
        },
        {
          "id": "upower-greenhome-family-min",
          "name": "GREENホーム ファミリープラン（GREEN10）最低料金契約",
          "segment": "home",
          "status": "closed",
          "part": "電灯",
          "reason": "金額を公式で確かめていない",
          "sourceIds": [
            "upower-teigi-family",
            "upower-family-page"
          ]
        }
      ]
    },
    {
      "offeringId": "enepal",
      "area": "all",
      "listed": [
        {
          "id": "enepal-premium",
          "name": "プレミアム／プレミアムライト（従量電灯）・動力プレミアム",
          "segment": "both",
          "status": "open",
          "part": "電灯と動力",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "enepal-kanto"
          ]
        },
        {
          "id": "enepal-premium-s",
          "name": "プレミアムS／プレミアムライトS・動力プレミアムS",
          "segment": "both",
          "status": "open",
          "part": "電灯と動力",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "enepal-kanto",
            "enepal-terms"
          ]
        },
        {
          "id": "enepal-sp",
          "name": "オフィスSP／店舗SP／飲食店SP・オフィス補助金SP／店舗補助金SP つきの各プラン（例：スタンダード店舗SP、プレミアムライト飲食店SP）",
          "segment": "biz",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "enepal-kanto",
            "enepal-terms"
          ]
        }
      ]
    },
    {
      "offeringId": "docomo",
      "area": "all",
      "listed": [
        {
          "id": "docomo-green",
          "name": "ドコモでんき Green（Mプラン・Lプラン）",
          "segment": "home",
          "status": "open",
          "part": "電灯",
          "reason": "料金の形がちがう",
          "sourceIds": [
            "docomo-top"
          ]
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "hokkaido",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 167.5,
          "tiers": [
            {
              "upTo": null,
              "yen": 33.05
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 11.33,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 31.95,
          "other": 31.95,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 11.33,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "tohoku",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 162.0,
          "tiers": [
            {
              "upTo": null,
              "yen": 33.05
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 14.86,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 30.35,
          "other": 28.95,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 14.86,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "tokyo",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 140.0,
          "tiers": [
            {
              "upTo": null,
              "yen": 31.4
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 20.34,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 898.0,
          "summer": 28.3,
          "other": 26.7,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 20.34,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "chubu",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 140.0,
          "tiers": [
            {
              "upTo": null,
              "yen": 26.55
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 20.87,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 22.55,
          "other": 20.45,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 20.87,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "hokuriku",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 199.0,
          "tiers": [
            {
              "upTo": null,
              "yen": 30.85
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 14.54,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 29.35,
          "other": 28.35,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 14.54,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "kansai",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 195.0,
          "tiers": [
            {
              "upTo": null,
              "yen": 23.45
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 14.16,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 18.35,
          "other": 16.25,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 14.16,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "chugoku",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 200.5,
          "tiers": [
            {
              "upTo": null,
              "yen": 29.85
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 11.0,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 28.05,
          "other": 26.85,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 11.0,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "shikoku",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 184.0,
          "tiers": [
            {
              "upTo": null,
              "yen": 31.45
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 8.41,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 698.0,
          "summer": 28.85,
          "other": 27.45,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 8.41,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    },
    {
      "offeringId": "arcana",
      "area": "kyushu",
      "light": [
        {
          "id": "arcana-shigoto",
          "name": "アルカナしごとでんき",
          "segment": "biz",
          "status": "open",
          "ownFuel": true,
          "kva": {
            "min": 6,
            "max": 49
          },
          "basePerKva": 145.5,
          "tiers": [
            {
              "upTo": null,
              "yen": 27.05
            }
          ],
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 10.72,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ],
      "power": [
        {
          "id": "arcana-teiatsu",
          "name": "アルカナでんき低圧電力",
          "segment": "biz",
          "basePerKw": 898.0,
          "summer": 25.65,
          "other": 23.65,
          "summerMonths": "7月1日〜9月30日",
          "fuel": {
            "label": "調達調整額",
            "month": "2027年1月分（公式の調達調整額のページの低圧・補助金適用前。国の値引き1.0円/kWhの月）",
            "yen": 10.72,
            "sourceIds": [
              "arcana-adj",
              "arcana-imp"
            ]
          },
          "sourceIds": [
            "arcana-imp",
            "arcana-tc",
            "arcana-top"
          ],
          "pickOnly": true
        }
      ]
    }
  ],
  "segments": {
    "upower": {
      "upower-houjin-dento": "biz",
      "upower-houjin-douryoku": "biz"
    },
    "docomo": {
      "docomo-m": "home",
      "docomo-l": "home"
    },
    "arcana": {
      "arcana-ouchi": "home"
    }
  },
  "notes": {
    "hepco": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "tohoku": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "chubu": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "rikuden": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "energia": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "yonden": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "kyuden": [
      "規制料金のほかのプラン（自由料金）は、プランのページの料金表の基本料金・電力量料金と、そのプランに当たる燃料費調整の単価で計算している。自由料金の燃料費調整は上限がなく、規制料金と単価がちがう月がある"
    ],
    "upower": [
      "U-POWER 低圧法人（東京のほかのエリア）は、条件の「くらべるプラン」で法人向けを選んだときだけ計算に使う。法人か、個人事業主が事業のために使う場合だけ申し込める（電気料金種別定義書【低圧法人】）"
    ],
    "arcana": [
      "アルカナしごとでんき（6kVA以上）・アルカナでんき低圧電力（動力）は、条件の「くらべるプラン」で法人向けを選んだときだけ計算に使う"
    ],
    "docomo": [
      "ドコモでんきは家庭向けで、法人名義の申込みは受けないことがある（供給約款）。「くらべるプラン」で法人向けを選ぶとくらべない"
    ]
  },
  "excluded": {
    "hepco": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "tohoku": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "chubu": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "rikuden": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "energia": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "yonden": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "kyuden": [
      "規制料金のほかのプランの最低月額料金・契約年数の割引・ポイント・セット割引は入れていない（契約ごとに違うため）",
      "時間帯や季節で単価が変わるプラン・受付が終わったプランは金額を入れていない（名前で選んで、請求額で比べる）"
    ],
    "upower": [
      "個人向けの GREENホーム は金額を入れていない（名前で選んで、請求額で比べる）"
    ]
  }
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "auでんきは、地域ごとに大手電力などが小売をし、auが窓口になる電気。違約金は原則なし。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "小売電気事業者", value: "関西・四国は関西電力、中国は中国電力、北陸は北陸電力、中部は中部電力ミライズ、東京は東京電力エナジーパートナー、北海道は北海道電力、東北は東北電力フロンティア、沖縄は沖縄電力。それ以外の提供エリアはauエネルギー＆ライフ", sourceIds: ["top"] },
        { label: "東京エリア", value: "2019年2月21日以降の申し込みは東京電力エナジーパートナーが小売電気事業者。auエネルギー＆ライフとの協業で提供", sourceIds: ["plan"] },
        { label: "auの回線がなくても", value: "au携帯電話・UQ mobile・auひかりの契約がなくても利用できる", sourceIds: ["faq"] },
        { label: "法人", value: "法人も申し込める。法人・ビジネス向けのメニューがある（KDDIの法人向けサイト・担当営業）", sourceIds: ["faq", "biz"] },
      ],
    },
    {
      title: "料金・手数料",
      rows: [
        { label: "でんきM（東京D）基本料金", value: "30Aで1,069.25円（税込1,176.17円）、60Aで2,138.50円（税込2,352.35円）", sourceIds: ["plan"] },
        { label: "でんきM（東京D）電力量料金", value: "120kWhまで27.13円（税込29.84円）、120〜300kWh 33.13円（税込36.44円）、300kWh超 36.85円（税込40.53円）（1kWh）", sourceIds: ["plan"] },
        { label: "料金の組み立て", value: "基本料金＋電力量料金に、燃料費調整額・再エネ賦課金・消費税相当額が加わる", sourceIds: ["plan"] },
        { label: "燃料費調整", value: "燃料費調整制度を採用。単価は変動する", sourceIds: ["top"] },
        { label: "Pontaポイントの還元", value: "「auでんきポイントアップ」は対象回線数に応じてPontaポイント合計最大5％還元", sourceIds: ["top"] },
        { label: "ポイントでの割引の対象", value: "au携帯電話・UQ mobile・auひかりの利用者。法人契約は対象外。加入の費用はかからない", sourceIds: ["faq"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "違約金", value: "原則なし", sourceIds: ["faq"] },
        { label: "例外", value: "対象の施策（キャンペーン）を使った人が利用開始月を1か月目として12か月以内に解約すると、2,200円（税込）を請求することがある。引っ越しによる解約は対象外", sourceIds: ["faq"] },
        { label: "支払い方法", value: "クレジットカードか口座振替", sourceIds: ["faq"] },
        { label: "請求の時期", value: "利用月の翌々月が基本（検針日により前後・2か月分まとめての場合あり）", sourceIds: ["plan", "faq"] },
        { label: "契約の大きさ", value: "契約アンペア（容量）は今の電力会社の契約を引き継ぐ。契約後に変更できる", sourceIds: ["plan"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "必要なもの", value: "電気ご使用量のお知らせ（検針票）。名義人か配偶者であること。本人確認書類", sourceIds: ["faq"] },
        { label: "電話で申し込むとき", value: "検針票の「電力会社のお客さま番号」と「供給地点特定番号」が必要", sourceIds: ["faq"] },
        { label: "利用開始日", value: "申し込みから5営業日＋2日以降の最初の検針日。スマートメーターの取替が必要なら10営業日＋2日以降", sourceIds: ["faq"] },
        { label: "スマートメーター工事", value: "地域の電力会社が行う。取替費用は基本かからず、立ち会いも基本いらない", sourceIds: ["faq"] },
        { label: "停電のとき", value: "切りかえ後も地域の電力会社が対応する", sourceIds: ["faq"] },
      ],
    },
  ],
  toConfirm: [
    "お店の地域のプランと単価（エリアごとに小売電気事業者とプランが違う。東京以外は公式の料金表で確かめる）。",
    "店舗・事務所の動力（低圧電力）や高圧が対象か（家庭向けページに記載なし。法人向け窓口で確かめる）。",
    "法人契約の料金とポイントの扱い（法人はポイント割引の対象外。法人向けメニューの中身は公式に詳しい記載なし）。",
  ],
  sources: [
    { id: "top", label: "auでんき（au）", url: "https://www.au.com/energy/", checkedDate: "2026-12-15" },
    { id: "plan", label: "auでんき 料金表（au）", url: "https://www.au.com/energy/denki/merit/plan/", checkedDate: "2026-12-15" },
    { id: "faq", label: "auでんき よくあるご質問（au）", url: "https://www.au.com/energy/denki/faq/", checkedDate: "2026-12-15" },
    { id: "biz", label: "auでんき 法人向け（KDDI）", url: "https://biz.kddi.com/service/other-services/au-electricity/", checkedDate: "2026-12-15" },
  ],
};

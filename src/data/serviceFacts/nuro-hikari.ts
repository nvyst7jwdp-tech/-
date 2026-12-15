import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "NURO光は地域が限られる独自の光。3年の自動更新で、工事費55,000円は36か月使えば実質無料",
  groups: [
    {
      title: "料金（税込）",
      rows: [
        { label: "NURO 光(H)（戸建て）", value: "月額基本料金5,170円＋ホームゲートウェイ550円＝通常5,720円/月（税込）。2年割は開通月〜24か月目に最大1,190円/月の割引＋ホームゲートウェイ550円/月の割引", sourceIds: ["house"] },
        { label: "NURO 光 10ギガ(H)（戸建て）", value: "月額基本料金6,050円＋ホームゲートウェイ550円＝通常6,600円/月（税込）。2年割は最大2,070円/月の割引＋ホームゲートウェイ550円/月の割引", sourceIds: ["house"] },
        { label: "マンションの表示", value: "トップページでは通常5,720円/月・2年間最大2,740円/月割引（税込・2026年12月時点）と表示。くわしくはマンションの料金ページで確かめる", sourceIds: ["top"] },
        { label: "U29応援割", value: "29歳以下限定。3年間の割引で、ホームゲートウェイは開通月〜36か月目まで0円", sourceIds: ["house"] },
        { label: "ホームゲートウェイ（Wi-Fiルーター）", value: "550円/月（税込）が別にかかる。2年割なら開通月〜24か月目は0円（25か月目から発生）", sourceIds: ["top", "house"] },
        { label: "開通月", value: "日割り。開通の翌月にまとめて請求", sourceIds: ["house"] },
        { label: "支払いの手数料", value: "口座振替は請求ごとに220円、払込票は請求ごとに330円", sourceIds: ["top"] },
      ],
    },
    {
      title: "初期費用・工事（税込）",
      rows: [
        { label: "契約事務手数料", value: "3,300円（通常6,050円に2,750円の割引特典を当てた額）", sourceIds: ["top", "house"] },
        { label: "基本工事費", value: "55,000円を36回の分割（1か月目1,555円、2〜36か月目1,527円）。同じ額を毎月割り引くので、36か月使えば実質無料", sourceIds: ["top", "house"] },
        { label: "無派遣工事になったとき", value: "条件を満たし前のNUROの線が残っていれば、立ち会いなしの工事で9,900円（6回分割、同じ額を割引）", sourceIds: ["top", "house"] },
        { label: "乗りかえ前の解約金の補てん", value: "前の回線などの解約違約金・工事費残り・機器残りを最大60,000円までキャッシュバック（証明書類が必要）", sourceIds: ["house"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "契約期間", value: "36か月。3年ごとに自動更新", sourceIds: ["house"] },
        { label: "契約解除料", value: "NURO 光(H) 3,643円、10ギガ(H) 4,523円、NURO 光(M) 2,653円、10ギガ(M) 4,193円", sourceIds: ["house"] },
        { label: "無料で解約できる時期", value: "契約期間が満了する月を含む3か月間", sourceIds: ["house"] },
        { label: "工事費の残り", value: "36か月目より前に解約すると、残りを一括で請求（引っ越しが理由でも発生）", sourceIds: ["house"] },
        { label: "2か月目までの解約", value: "利用開始月を含む2か月目の末日までの解約は、工事費の残りと契約解除料を無償にする（回線撤去は別費用）", sourceIds: ["top", "house"] },
        { label: "レンタル機器の返却", value: "2026年9月以降の解約は自分で発送（送料は自分持ち、平均1,450円）", sourceIds: ["top"] },
      ],
    },
    {
      title: "使える地域・しくみ",
      rows: [
        { label: "NURO 光の提供エリア", value: "北海道・東京・神奈川・埼玉・千葉・茨城・栃木・群馬・愛知・静岡・岐阜・三重・大阪・兵庫・京都・滋賀・奈良・広島・岡山・福岡・佐賀（一部を除く）", sourceIds: ["house"] },
        { label: "NURO 光 10ギガの提供エリア", value: "上に加えて宮城・福島・山形・熊本（一部を除く）", sourceIds: ["house"] },
        { label: "最大の速さ", value: "NURO 光は下り最大2.5Gbps、10ギガは最大10Gbps（技術規格上の最大で、実際の速さではない）", sourceIds: ["top", "house"] },
        { label: "住宅タイプ", value: "まちがえた住宅タイプで申しこむと再申しこみになり、開通が遅れる", sourceIds: ["top"] },
        { label: "設定サポート", value: "接続やメールなどの設定サポートが1回無料", sourceIds: ["house"] },
      ],
    },
  ],
  notes: [
    { text: "公式は「2026年 オリコン顧客満足度調査 インターネット回線 関東 通信速度・安定性 第1位」と出典つきで示している（地域と項目が限られた結果）。", sourceIds: ["top"] },
  ],
  toConfirm: [
    "お店・法人の名義で使う料金：今回は個人向けのページを確かめたため。法人は NURO Biz の窓口で確かめる。",
    "お店の住所が提供エリアか・建物で引けるか：住所と建物ごとに決まるため、申しこみ前に公式のエリア確認で確かめる。",
    "マンション（M）プランの細かい月額：今回は戸建てのページを中心に確かめたため。",
    "キャッシュバックの金額と締め切り：期間限定で変わるため、申しこむ日に確かめる。",
  ],
  sources: [
    { id: "top", label: "NURO 光 トップ（公式）", url: "https://www.nuro.jp/", checkedDate: "2026-12-15" },
    { id: "house", label: "NURO 光 戸建ての料金（公式）", url: "https://www.nuro.jp/hikari/house/price/", checkedDate: "2026-12-15" },
  ],
};

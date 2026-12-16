import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "BIGLOBE光は光コラボ。1ギガは3年・10ギガは2年の自動更新で、新規工事費は特典で実質0円",
  groups: [
    {
      title: "料金（税込）",
      rows: [
        { label: "ファミリー1ギガタイプ（3年プラン）", value: "5,478円/月（税込）", sourceIds: ["price", "top"] },
        { label: "マンション1ギガタイプ（3年プラン）", value: "4,378円/月（税込）", sourceIds: ["price", "top"] },
        { label: "ファミリー・マンション10ギガタイプ（2年プラン）", value: "6,270円/月（税込）", sourceIds: ["price", "top"] },
        { label: "月額に含まれないもの", value: "手数料・工事費・対応ルーターは別", sourceIds: ["price"] },
        { label: "BIGLOBE光電話", value: "550円/月（税込・基本プラン）。通話料やユニバーサルサービス料などは別", sourceIds: ["price"] },
        { label: "BIGLOBE光テレビ", value: "990円/月（税込）。初期費用・工事費・有料チャンネルは別", sourceIds: ["price"] },
      ],
    },
    {
      title: "初期費用・工事費（税込）",
      rows: [
        { label: "申込手数料（回線新規）", value: "10ギガ 1,100円、1ギガ 3,300円", sourceIds: ["price"] },
        { label: "転用のとき", value: "10ギガ 2,200円、1ギガ 3,300円", sourceIds: ["price"] },
        { label: "事業者変更のとき", value: "10ギガ・1ギガとも3,300円", sourceIds: ["price"] },
        { label: "新規工事費（派遣工事あり）", value: "28,600円（10ギガは24回、1ギガは36回の分割もある）。設置先によって違う", sourceIds: ["price"] },
        { label: "新規工事費（ほかの例）", value: "18,260円の場合、派遣工事なしは3,300円", sourceIds: ["price"] },
        { label: "新規工事費実質無料特典", value: "工事費の分割相当分を利用料金から値引き（10ギガは24か月、1ギガは36か月）。分割の途中で解約すると残りを一括で払う", sourceIds: ["price", "cp"] },
        { label: "10ギガの特典の対象期間", value: "2025年1月6日〜（予告なく変更・終了することがある）。申しこみから6か月以内に契約開始した人が対象", sourceIds: ["cp"] },
        { label: "乗りかえ（転用・事業者変更）", value: "工事費は不要。回線タイプの変更があるとタイプ変更工事費がかかることがある。1ギガから10ギガへの乗りかえはタイプ変更工事費が無料", sourceIds: ["price"] },
        { label: "土日休日の工事", value: "3,300円が加わる", sourceIds: ["price"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "10ギガタイプ（2年プラン）", value: "課金開始月を1か月目に24か月、以降24か月ごとに自動更新。違約金4,620円（不課税）", sourceIds: ["price", "top"] },
        { label: "1ギガタイプ（3年プラン）", value: "36か月、以降36か月ごとに自動更新。違約金はファミリー4,100円・マンション3,000円（不課税）", sourceIds: ["price", "top"] },
        { label: "違約金がかからない時期", value: "更新月（定期利用期間の最終月）とその翌月・翌々月", sourceIds: ["price"] },
        { label: "転用でフレッツ光を解約するとき", value: "NTT東日本・西日本の解約金はかからない。フレッツ光の特典や割引は終わる", sourceIds: ["price"] },
      ],
    },
    {
      title: "支払い・しくみ",
      rows: [
        { label: "支払い方法", value: "「KDDI請求」（クレジットカード・口座振替・まとめて請求）。口座振替は手数料220円/回", sourceIds: ["price"] },
        { label: "請求のタイミング", value: "その月の利用料金は翌月に確定し、翌々月に請求", sourceIds: ["price"] },
        { label: "最大の速さ", value: "10ギガタイプ最大10Gbps、1ギガタイプ最大1Gbps（マンション1ギガは最大200Mbpsか100Mbpsになることがある）", sourceIds: ["top"] },
        { label: "開通までの目安", value: "転用・事業者変更で最短9日、新規は2か月ほどかかる場合がある", sourceIds: ["top"] },
        { label: "携帯とのセット割", value: "「auスマートバリュー」「UQ自宅セット割」がある（BIGLOBE光電話などの申しこみが必要）", sourceIds: ["top"] },
        { label: "法人向け", value: "法人向けの料金は「法人向け光回線BIGLOBE光」の専用ページで確かめる", sourceIds: ["top"] },
      ],
    },
  ],
  toConfirm: [
    "お店名義（法人）の料金と契約期間：法人向けは別のページ・別の料金のため。",
    "18,260円になる工事の条件：料金表に金額はあるが、どの建物の場合かはお店の設備で決まるため。",
    "セット割の割引額と条件：今回は割引の名前だけ確かめたため、au・UQの公式で確かめる。",
  ],
  sources: [
    { id: "top", label: "BIGLOBE光 トップ（公式）", url: "https://join.biglobe.ne.jp/ftth/hikari/", checkedDate: "2026-12-15" },
    { id: "price", label: "BIGLOBE光 料金（公式）", url: "https://join.biglobe.ne.jp/ftth/hikari/price/", checkedDate: "2026-12-15" },
    { id: "cp", label: "BIGLOBE光 特典・キャンペーン（公式）", url: "https://join.biglobe.ne.jp/ftth/hikari/campaign/", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "Rakuten Turboは工事なしのホームルーター。月4,840円（税込）で縛りなし、登録した住所でだけ使える",
  groups: [
    {
      title: "料金（税込）",
      rows: [
        { label: "プラン料金", value: "4,840円/月（税込）", sourceIds: ["fee", "top"] },
        { label: "製品（Rakuten Turbo 5G）代金", value: "41,580円（税込・一括）。48回払いは866円/回（初回878円・楽天カードのみ）、24回払いは1,732円/回（初回1,744円）", sourceIds: ["fee"] },
        { label: "製品との同時契約", value: "Rakuten Turboは Rakuten Turbo 5G（製品）との同時契約が必要", sourceIds: ["fee"] },
        { label: "契約事務手数料", value: "3,300円（税込）", sourceIds: ["fee"] },
        { label: "製品代金実質0円キャンペーン", value: "48か月目までプラン料金から867円/月を割引。48か月未満で解約すると解約月以降の割引はなく、製品代の支払いは残る", sourceIds: ["fee", "top"] },
        { label: "ユニバーサルサービス料など", value: "電話・ブロードバンドのユニバーサルサービス料と電話リレーサービス料が別にかかる（2026年3月利用分から合算して請求）", sourceIds: ["fee"] },
        { label: "税の表示", value: "表記の金額は特に記載のある場合をのぞきすべて税込", sourceIds: ["fee"] },
      ],
    },
    {
      title: "契約",
      rows: [
        { label: "契約期間・最低利用期間", value: "契約期間の縛りや最低利用期間はない", sourceIds: ["top"] },
        { label: "課金開始前の解約", value: "契約事務手数料などは解約から2か月以内を目安に請求", sourceIds: ["fee"] },
        { label: "在庫", value: "在庫に限りがあり、申しこみから発送まで時間がかかる場合がある", sourceIds: ["fee"] },
      ],
    },
    {
      title: "しくみ・使える条件",
      rows: [
        { label: "工事", value: "回線工事はいらない", sourceIds: ["top"] },
        { label: "使える場所", value: "日本国内の楽天回線エリア内で、登録した設置先住所のみ。「Rakuten最強プラン」のエリアとは違う", sourceIds: ["top"] },
        { label: "置き場所のすすめ", value: "窓際など電波を受けやすい所、電子レンジなどから離れた所、高層階（およそ16階以上）ではない所", sourceIds: ["top"] },
        { label: "つなげる台数", value: "Wi-Fi機器を最大128台。LANの差込口は2つ", sourceIds: ["top"] },
        { label: "速さ", value: "ベストエフォート。場所・環境・混雑・製品で変わる", sourceIds: ["top"] },
      ],
    },
    {
      title: "楽天ポイント",
      rows: [
        { label: "月々の支払い", value: "100円（税別）ごとに1ポイント。ポイントは支払いや楽天市場で使える", sourceIds: ["top"] },
        { label: "SPU（楽天市場）", value: "Rakuten Turboか楽天ひかりの利用で+2倍（エントリーが必要。毎月の上限はRakuten Turbo・楽天ひかりで1,000ポイント、期間限定ポイント）", sourceIds: ["top"] },
        { label: "楽天モバイルとセット", value: "ポイントは、Rakuten Turboと「Rakuten最強プラン」などの両方の利用が確認された月の翌々月末ごろに進呈", sourceIds: ["top"] },
      ],
    },
  ],
  toConfirm: [
    "お店の住所が楽天回線エリアか：住所ごとに違うため、公式のエリアページで確かめる。",
    "お店・法人名義で申しこめるか：今回の個人向けページに記載がなかったため。",
    "キャンペーンの締め切り：ページに終わりの日の記載がなかったため、申しこむ日に確かめる。",
  ],
  sources: [
    { id: "top", label: "Rakuten Turbo トップ（公式）", url: "https://network.mobile.rakuten.co.jp/internet/turbo/", checkedDate: "2026-12-15" },
    { id: "fee", label: "Rakuten Turbo 料金（公式）", url: "https://network.mobile.rakuten.co.jp/internet/turbo/fee/", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "ENEOSでんき（ENEOS Power）は店舗向けに動力プランがある。解約手数料は原則なし。燃料費調整額に上限はない。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "会社", value: "ENEOS Power株式会社が運営する「ENEOSでんき」", sourceIds: ["top"] },
        { label: "プランの種類", value: "Vプラン・オール電化プラン・EV夜とくプラン・自家消費応援プラン・動力プラン", sourceIds: ["top"] },
        { label: "動力プラン", value: "契約電力0.5kW以上、原則50kW未満（例：東京動力プランは東京電力エナジーパートナーの低圧電力に相当するエリア向け）", sourceIds: ["dou"] },
        { label: "法人の契約", value: "法人利用の契約ではVポイントはたまらない。ENEOSカードは法人名義では契約できない", sourceIds: ["dou"] },
      ],
    },
    {
      title: "料金・手数料（税込）",
      rows: [
        { label: "東京動力プラン 基本料金", value: "契約電力1kWにつき1,138.62円", sourceIds: ["dou"] },
        { label: "東京動力プラン 電力量料金", value: "夏季27.19円、その他季25.62円（1kWh）。夏季は7月1日〜9月30日", sourceIds: ["dou"] },
        { label: "関西動力プラン", value: "基本料金1kWにつき1,103.81円。電力量料金 夏季14.81円・その他季13.32円（1kWh）", sourceIds: ["dou"] },
        { label: "公式の試算（店舗）", value: "東京電力EPの低圧電力から東京動力プランへ、契約電力5kWの店舗で年間約3,130円安くなる試算（燃料費調整額・再エネ賦課金を含まない、2026年12月時点、ENEOS独自の前提）", sourceIds: ["dou"] },
        { label: "燃料費調整額", value: "上限がないため、燃料が高いときは大手電力の規制料金より高くなる場合がある", sourceIds: ["top", "dou"] },
        { label: "使わなかった月", value: "まったく使わない月は基本料金が半額", sourceIds: ["dou"] },
        { label: "にねん とく2割", value: "動力プランは対象外", sourceIds: ["dou"] },
      ],
    },
    {
      title: "割引・特典",
      rows: [
        { label: "ENEOSカード割引", value: "電気料金をENEOSカードで払い、ENEOSのSSで給油してカードで払うとガソリン・灯油・軽油が値引き（本人・家族カード合算で月150リットルまで）", sourceIds: ["card"] },
        { label: "ENEOSカード（CB）", value: "電気料金（再エネ賦課金を除く）から月100円（税込）割引", sourceIds: ["card"] },
        { label: "ポイントの上乗せ", value: "提携カード払いでポイント・マイルが上乗せ（例：ANAカードは200円（税込）で1マイル）", sourceIds: ["disc"] },
        { label: "併用", value: "ENEOSカード割引・特別提携カードのポイント・Vポイントは2つ以上の併用不可", sourceIds: ["card", "disc"] },
      ],
    },
    {
      title: "契約・解約・始め方",
      rows: [
        { label: "解約手数料", value: "原則不要（一部の割引の契約では別途かかる場合がある）", sourceIds: ["kirikae"] },
        { label: "切りかえの工事・費用", value: "電線を引く工事や費用はなく、切りかえ手数料もかからない。スマートメーターがなければ交換（原則無償・手続き不要）", sourceIds: ["kirikae"] },
        { label: "今の会社への連絡", value: "不要。手続きはENEOSでんきが行う", sourceIds: ["kirikae"] },
        { label: "停電・保安", value: "同じ送電網で届けるので、電気の供給や保安は変わらない", sourceIds: ["top"] },
        { label: "契約電力の見直し", value: "最大需要電力が契約電力を超えた場合などは契約電力を変更。その費用はお客さま負担", sourceIds: ["dou"] },
      ],
    },
  ],
  toConfirm: [
    "ENEOSカード割引の1リットルあたりの値引き額（公式ページの本文に記載なし）。",
    "東京・関西以外のエリアの動力プランの単価（エリアごとの公式ページで確かめる）。",
    "契約1年未満の解約で送配電会社から工事費などの精算がある場合の扱い（お店ごとに違う）。",
  ],
  sources: [
    { id: "top", label: "ENEOSでんき（ENEOS Power）", url: "https://www.eneos-power.co.jp/denki/", checkedDate: "2026-12-15" },
    { id: "dou", label: "動力プラン（ENEOSでんき）", url: "https://www.eneos-power.co.jp/denki/plan/douryoku/", checkedDate: "2026-12-15" },
    { id: "card", label: "ENEOSカード割引（ENEOSでんき）", url: "https://www.eneos-power.co.jp/denki/benefit/card.html", checkedDate: "2026-12-15" },
    { id: "disc", label: "おトクな割引・特典（ENEOSでんき）", url: "https://www.eneos-power.co.jp/denki/benefit/discount.html", checkedDate: "2026-12-15" },
    { id: "kirikae", label: "乗り換えのギモンを解決！（ENEOSでんき）", url: "https://www.eneos-power.co.jp/denki/kirikae/", checkedDate: "2026-12-15" },
  ],
};

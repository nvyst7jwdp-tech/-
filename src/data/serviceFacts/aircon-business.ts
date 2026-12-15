import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "業務用エアコンはフロン排出抑制法で点検が義務。入れかえは購入のほかリースでも始められる。",
  groups: [
    {
      title: "制度・決まり（フロン排出抑制法）",
      rows: [
        { label: "だれの義務か", value: "業務用の空調機器・冷凍冷蔵機器の持ち主など（管理者）。点検・記録、整備、充塡・回収の委託、捨てるときのフロンの引き渡しなどが必要", sourceIds: ["env-outline"] },
        { label: "簡易点検", value: "すべての業務用エアコンで3か月に1回以上（だれが行うかの限定なし）", sourceIds: ["env-outline"] },
        { label: "定期点検（エアコン）", value: "圧縮機の定格出力7.5kW以上50kW未満＝3年に1回以上、50kW以上＝1年に1回以上。十分な知見のある人が行う", sourceIds: ["env-outline"] },
        { label: "記録の保存", value: "点検・整備の記録は、機器を捨ててフロンの引き渡しが終わった日から3年間保存。整備業者に求められたら見せる", sourceIds: ["env-outline"] },
        { label: "フロンの充塡・回収", value: "都道府県に登録された第一種フロン類充塡回収業者に頼まなければならない。充塡証明書・回収証明書が出る", sourceIds: ["env-outline"] },
        { label: "漏れたとき", value: "漏れが見つかったら、直さないままの充塡は原則禁止", sourceIds: ["env-outline"] },
        { label: "捨てるとき", value: "フロンを充塡回収業者に引き渡す。引取証明書（原本）を3年間保存。フロンを回収しないで捨てると罰則の対象", sourceIds: ["env-outline"] },
        { label: "漏えい量の報告", value: "算定漏えい量が年間1,000t-CO2以上の事業者は国に報告", sourceIds: ["env-outline"] },
      ],
    },
    {
      title: "機種・選び方（ダイキンの例）",
      rows: [
        { label: "室内機の形", value: "天井埋込カセット形・天井吊形・天井埋込ダクト形など", sourceIds: ["dk-shop"] },
        { label: "能力の選び方", value: "同じ広さでも業種・在室人数・使い方で合う能力が違う（一般商店・理美容院・飲食店・一般事務所で選ぶ）", sourceIds: ["dk-shop"] },
      ],
    },
    {
      title: "リース（ダイキンの例）",
      rows: [
        { label: "初期費用", value: "0円。機器代・工事代込みの月額定額", sourceIds: ["dk-lease"] },
        { label: "ビジネスリース", value: "契約期間4〜9年。故障の修理は有償。途中解約できない", sourceIds: ["dk-lease"] },
        { label: "安心保証リース", value: "契約期間4〜10年。通常の使用での故障の修理は無償（上限はリース物件の金額）。途中解約できない", sourceIds: ["dk-lease"] },
        { label: "終わったとき", value: "再リースか機器の返却", sourceIds: ["dk-lease"] },
        { label: "保証で無料にならないもの", value: "消耗品の交換や洗浄などの保守は有償", sourceIds: ["dk-lease"] },
        { label: "サブスク", value: "途中で解約できるサブスクのサービスもある（別の案内）", sourceIds: ["dk-lease", "dk-shop"] },
        { label: "経費・税", value: "月額は経費にできると案内。税務・会計は税理士などに確かめるよう注記", sourceIds: ["dk-lease"] },
      ],
    },
  ],
  toConfirm: [
    "本体・工事の金額：機種・能力・設置場所でお店ごとに見積り。",
    "いまのエアコンの電源（単相・三相）と定格出力：室外機の銘板で確かめる（定期点検が必要かもここでわかる）。",
    "借りている物件の設備かどうか：持ち主によって入れかえの相談先が変わるため、契約書・管理会社で確かめる。",
    "リースの月額：機器と工事で変わるため見積り。",
  ],
  sources: [
    { id: "env-outline", label: "フロン排出抑制法の概要【機器ユーザー編】（環境省・経済産業省）", url: "https://www.env.go.jp/earth/furon/files/outline_02.pdf", checkedDate: "2026-12-15" },
    { id: "dk-shop", label: "ダイキン 店舗・オフィス用エアコン（公式）", url: "https://www.ac.daikin.co.jp/shopoffice", checkedDate: "2026-12-15" },
    { id: "dk-lease", label: "ダイキン 業務用エアコンのリース（公式）", url: "https://www.ac.daikin.co.jp/lease", checkedDate: "2026-12-15" },
  ],
};

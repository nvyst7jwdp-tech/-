import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "レジは10%と8%を分けて記録し、インボイスの形のレシートを出せることが大事。2027年4月から税率変更の予定。",
  groups: [
    {
      title: "制度・決まり（消費税）",
      rows: [
        { label: "税率", value: "標準10%、軽減8%（酒類を除く飲食料品・週2回以上発行の新聞の定期購読）", sourceIds: ["nta-kei"] },
        { label: "外食とテイクアウト", value: "店内での食事（外食）とケータリングは10%。持ち帰りの飲食料品は8%", sourceIds: ["nta-kei"] },
        { label: "税率を決めるとき", value: "飲食料品を渡す時点で決める", sourceIds: ["nta-kei"] },
        { label: "区分経理", value: "税率ごとに分けて記帳する必要がある", sourceIds: ["nta-kei"] },
        { label: "一体資産（おもちゃ付きお菓子など）", value: "税抜1万円以下で食品の割合が3分の2以上なら全体が8%", sourceIds: ["nta-kei"] },
      ],
    },
    {
      title: "レシート（インボイス）",
      rows: [
        { label: "インボイスの記載事項", value: "相手の名前、売手の名前と登録番号、取引の日、内容（軽減税率の対象である旨）、税率ごとの合計と税率、税率ごとの消費税額", sourceIds: ["nta-inv"] },
        { label: "簡易インボイス", value: "小売業・飲食店業・タクシー業などは、宛名を省き、税率か税額のどちらかだけ書けばよい", sourceIds: ["nta-inv"] },
      ],
    },
    {
      title: "これからの変更（予定）",
      rows: [
        { label: "飲食料品の税率引き下げ", value: "2027年4月1日〜2029年3月31日の2年間、飲食料品は1%（国・地方合計）、新聞の定期購読は8%、そのほかは10%（法案が成立した場合）", sourceIds: ["nta-hiki"] },
        { label: "対象の範囲", value: "今8%になっている飲食料品と同じ範囲（外食は入らない）", sourceIds: ["nta-hiki", "nta-kei"] },
        { label: "値札の特例", value: "2027年2月1日〜5月31日は、飲食料品の総額表示を8%か1%のどちらかで出しておけば認められる（実際の支払額と誤解させない掲示が条件）", sourceIds: ["nta-hiki"] },
      ],
    },
    {
      title: "補助金（デジタル化・AI導入補助金）",
      rows: [
        { label: "レジ・券売機など", value: "〜20万円、補助率1/2（インボイス枠インボイス対応類型）", sourceIds: ["nta-inv"] },
        { label: "PC・タブレットなど", value: "〜10万円、補助率1/2", sourceIds: ["nta-inv"] },
        { label: "インボイス対応の会計・受発注・決済ソフト", value: "〜50万円は補助率3/4（小規模事業者は4/5）、50〜350万円は2/3", sourceIds: ["nta-inv"] },
        { label: "対象の費用", value: "ソフトの購入費、クラウド利用料（最大2年分）、ハードウェア購入費など", sourceIds: ["nta-inv"] },
      ],
    },
    {
      title: "アプリ型レジの費用の例",
      rows: [
        { label: "Airレジ", value: "初期・月額・サポート0円（一部有料機能あり）。iPad などは別", sourceIds: ["airregi"] },
        { label: "スマレジ", value: "1店舗だけなら月0円のプランから。有料は1店舗あたり月5,500円（税込）から", sourceIds: ["smaregi"] },
        { label: "周辺機器", value: "iPad・据え置き型プリンター・ドロアで合計130,680円（税込）〜（Airレジの公式。2026年7月2日時点の市場参考価格）", sourceIds: ["airregi"] },
      ],
    },
  ],
  toConfirm: [
    "2027年4月からの税率引き下げ：国税庁は「法案が成立した場合」の内容としているので、成立したかを国税庁の特設サイトで確かめる。",
    "お店のレジが新しい税率に対応できるか・費用：レジの会社ごとに違う（各社の公式で確かめる）。",
    "補助金の公募の時期・締め切り：国税庁のページに記載なし。補助金の事務局の公式で確かめる。",
  ],
  sources: [
    { id: "nta-kei", label: "国税庁 タックスアンサー No.6102 消費税の軽減税率制度", url: "https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6102.htm", checkedDate: "2026-12-15" },
    { id: "nta-inv", label: "国税庁 インボイス制度について", url: "https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice_about.htm", checkedDate: "2026-12-15" },
    { id: "nta-hiki", label: "国税庁 リーフレット「飲食料品に係る２年間の消費税率引下げについて」（令和8年9月）", url: "https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/pdf/0026008-127_leaflet.pdf", checkedDate: "2026-12-15" },
    { id: "airregi", label: "Airレジ 費用（公式）", url: "https://airregi.jp/jp/cost/", checkedDate: "2026-12-15" },
    { id: "smaregi", label: "スマレジ 料金プラン（公式）", url: "https://smaregi.jp/price/", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "光回線（FTTH）は約4,167万契約。半分以上はNTTなどの設備を借りた卸（光コラボなど）で売られている",
  groups: [
    {
      title: "国のデータで見る光回線",
      rows: [
        { label: "FTTHの契約数", value: "4,167万（2026年6月末。前年同期比+1.3%）", sourceIds: ["q"] },
        { label: "固定系ブロードバンド全体", value: "5,257万（FTTH・DSL・CATV・ワイヤレス固定の合計。2026年6月末）", sourceIds: ["q"] },
        { label: "設備を持つ会社別のシェア", value: "NTT東西56.2%、KDDIグループ10.7%、ソニーネットワークコミュニケーションズ4.2%（卸を含む。2026年6月末）", sourceIds: ["q"] },
        { label: "売っている会社別のシェア", value: "NTTドコモ17.7%、NTT東西14.4%、ソフトバンク12.1%、KDDIグループ9.8%（2026年6月末）", sourceIds: ["q"] },
        { label: "卸を使って売られている契約", value: "2,269万（FTTHの54.5%）。そのうちNTT東西のサービス卸（光コラボ）は1,750万（42.0%）", sourceIds: ["q"] },
        { label: "光ファイバの世帯カバー率", value: "97.09%（2024年3月末）。2028年3月末までに99.9%を目標", sourceIds: ["wp"] },
      ],
    },
    {
      title: "しくみ（回線とプロバイダ）",
      rows: [
        { label: "フレッツ光と光コラボ", value: "フレッツ光は回線だけの契約で、ネットを使うにはプロバイダとの契約が別に必要", sourceIds: ["east"] },
        { label: "光コラボ", value: "NTT東西から光回線を借りた会社が、自社のサービスとして売る形（転用で契約先がNTTから光コラボの会社に変わる）", sourceIds: ["westt"] },
        { label: "速さの表示", value: "「最大概ね10Gbps」などは技術規格上の最大値で、実際の速さではない。利用環境や混雑で大きく下がることがある", sourceIds: ["east"] },
        { label: "ブロードバンドのユニバーサルサービス制度", value: "2023年6月16日施行の改正法でブロードバンドをユニバーサルサービスに位置づけ。FTTHなどが対象で、2026年度から交付金の運用を始める", sourceIds: ["univ"] },
        { label: "ユニバーサルサービス料", value: "光回線の月額とは別に、1回線ごとにブロードバンドユニバーサルサービス料がかかる（NTT東日本の例）", sourceIds: ["east"] },
      ],
    },
    {
      title: "契約のきまり（消費者保護）",
      rows: [
        { label: "契約書面", value: "契約が成立したら、事業者は契約内容を書いた書面を遅れずに渡さなければならない（2016年5月21日施行）", sourceIds: ["kokusen"] },
        { label: "初期契約解除制度", value: "契約書面を受け取った日を1日目として8日が過ぎるまで、事業者の合意なく契約を解除できる。光回線サービスが対象", sourceIds: ["kokusen"] },
        { label: "初期契約解除で払うもの", value: "解除までの利用料・工事費・事務手数料は請求されることがある（工事費・事務手数料は上限あり）。一緒に買った端末は対象外", sourceIds: ["kokusen"] },
        { label: "解約の違約金の上限", value: "2022年7月から、一般消費者向けの期間拘束契約の違約金は月額利用料相当額が上限（2022年6月30日までの契約などは当分の間は対象外）", sourceIds: ["rule"] },
        { label: "工事費の残り", value: "固定インターネットの工事費は、利用期間に応じて減らした残りだけ請求できる。契約期間のあとは請求できない", sourceIds: ["rule"] },
      ],
    },
  ],
  notes: [
    { text: "国民生活センターは、光回線やスマホなどの契約書面をよく確かめ、問題があれば早めに契約先の事業者に申し出るよう呼びかけている。", sourceIds: ["kokusen"] },
  ],
  toConfirm: [
    "お店の名義（法人）の契約が初期契約解除制度・違約金の上限の対象になるか：国の資料は「一般消費者向け」が中心のため、契約先の書面で確かめる。",
    "お店の住所で光回線が引けるか：世帯カバー率は推計で、住所ごとの提供は各社のエリア確認で確かめる。",
    "ブロードバンドユニバーサルサービス料の額：時期と会社で違うため、契約先の案内で確かめる。",
  ],
  sources: [
    { id: "q", label: "総務省 電気通信サービスの契約数及びシェアに関する四半期データ（令和8年度第1四半期）", url: "https://www.soumu.go.jp/main_content/001093189.pdf", checkedDate: "2026-12-15" },
    { id: "wp", label: "総務省 令和8年版 情報通信白書 光ファイバ整備の推進", url: "https://www.soumu.go.jp/johotsusintokei/whitepaper/ja/r08/html/nd222420.html", checkedDate: "2026-12-15" },
    { id: "univ", label: "総務省 令和8年版 情報通信白書 ブロードバンドサービス提供の維持確保", url: "https://www.soumu.go.jp/johotsusintokei/whitepaper/ja/r08/html/nd222440.html", checkedDate: "2026-12-15" },
    { id: "kokusen", label: "国民生活センター 電気通信事業法が改正されました（初期契約解除制度）", url: "https://www.kokusen.go.jp/news/data/n-20160519_2.html", checkedDate: "2026-12-15" },
    { id: "rule", label: "総務省 消費者保護ルールの在り方に関する検討会報告書2021を踏まえた制度改正（資料）", url: "https://www.soumu.go.jp/main_content/000798159.pdf", checkedDate: "2026-12-15" },
    { id: "east", label: "NTT東日本 フレッツ光 プラン一覧（公式）", url: "https://flets.com/flets-hikari/priceplan/", checkedDate: "2026-12-15" },
    { id: "westt", label: "NTT西日本 転用について（公式）", url: "https://flets-w.com/collabo/tenyou/", checkedDate: "2026-12-15" },
  ],
};

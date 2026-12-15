import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "Indeed は無料で求人を載せられ、目立たせたいときだけクリック課金のスポンサー求人を使う。",
  groups: [
    {
      title: "料金・費用",
      rows: [
        { label: "無料でできること", value: "求人掲載・企業ページ・採用管理（応募者とのやりとり）。初期費用・掲載費用・採用成功報酬はかからない", sourceIds: ["in-hire"] },
        { label: "契約の長さ", value: "長期契約は不要", sourceIds: ["in-hire"] },
        { label: "有料になるとき", value: "管理画面から自分で「スポンサー求人」を始めたときだけ。自動で有料にはならない", sourceIds: ["in-hire"] },
        { label: "スポンサー求人の課金", value: "求人が求職者にクリックされたときにだけ請求金額が足される「クリック課金型」", sourceIds: ["in-price"] },
        { label: "予算の決め方", value: "日額予算で決める（月額では決められない）。固定の価格表はなく、市場の上限と下限の中から選ぶ", sourceIds: ["in-budget"] },
        { label: "使いすぎの上限", value: "終了日なし＝1週間あたり日額予算×7.5まで。期間を決めた場合＝日額予算×日数まで", sourceIds: ["in-budget"] },
        { label: "請求のタイミング", value: "クリック金額が2,000円に届いたときに初回の請求。そのあとは100,000円に届くたびに請求", sourceIds: ["in-price"] },
        { label: "止めどき", value: "採用が決まったら有料オプションを止められる", sourceIds: ["in-hire"] },
      ],
    },
    {
      title: "始め方",
      rows: [
        { label: "1. アカウントを作る", value: "「求人を掲載」からメールアドレスとパスワード（または SNS 連携）で作成し、会社の情報を入れてメールで認証", sourceIds: ["in-hire"] },
        { label: "2. 求人を入れる", value: "基本の情報を入れ、スポンサー求人を使うか選ぶ。無料なら「無料で投稿する」。あとからスポンサー求人に変えられる", sourceIds: ["in-hire"] },
        { label: "3. 掲載開始", value: "内容に問題がなければ掲載され、掲載開始のメールが届く", sourceIds: ["in-hire"] },
        { label: "投稿の数・変更", value: "求人は無制限に投稿でき、いつでも変えられる。変更は最短1時間以内に反映（投稿方法による）", sourceIds: ["in-hire"] },
        { label: "企業ページ", value: "求人の投稿が終わると企業ページが自動で作られる。もっと作りこめる企業ページプレミアムは有料", sourceIds: ["in-hire"] },
      ],
    },
    {
      title: "しくみ・機能",
      rows: [
        { label: "スポンサー求人の効果", value: "検索結果に出る回数が増える。公式は「通常の求人に比べて採用につながる可能性が95%高くなる」と案内（注記つき）", sourceIds: ["in-hire"] },
        { label: "Indeed PLUS", value: "スポンサー求人で使える求人配信のしくみ。一度の投稿で連携する求人サイトに載り、公式は「国内主要求人サイト利用者の最大約7割に届く」と案内（注記つき）", sourceIds: ["in-hire"] },
        { label: "自動アプローチ機能", value: "条件に合いそうな人に直接アプローチを送る機能（スポンサー求人で使える）", sourceIds: ["in-hire"] },
        { label: "Web面接", value: "管理画面の無料の Web面接機能で、日程の調整から面接までできる", sourceIds: ["in-hire"] },
        { label: "分析", value: "有料オプションの「Indeedアナリティクス」で求人ごとのクリック数などを見られる", sourceIds: ["in-hire"] },
        { label: "問い合わせ", value: "ログイン後、管理画面のお問い合わせフォームから", sourceIds: ["in-hire"] },
      ],
    },
  ],
  toConfirm: [
    "1クリックの値段：固定の価格表がなく、市場と予算で変わるため公式に記載なし。採用予算お見積りツールで試算する。",
    "請求額（2,000円・100,000円）が税込か税抜か：公式のページに記載なし。",
    "Indeed PLUS の連携先の求人サイト：予告なく変わると公式に書かれているため、その時点の一覧で確かめる。",
  ],
  sources: [
    { id: "in-hire", label: "Indeed 求人掲載（採用企業向け・公式）", url: "https://jp.indeed.com/hire", checkedDate: "2026-12-15" },
    { id: "in-price", label: "Indeed 料金・有料オプションでの掲載について（公式）", url: "https://jp.indeed.com/%E6%B1%82%E4%BA%BA%E5%BA%83%E5%91%8A/%E4%BE%A1%E6%A0%BC", checkedDate: "2026-12-15" },
    { id: "in-budget", label: "Indeed スポンサー求人予算の管理（採用企業ヘルプ・公式）", url: "https://jp.indeed.com/help/employers/articles/360026629712", checkedDate: "2026-12-15" },
  ],
};

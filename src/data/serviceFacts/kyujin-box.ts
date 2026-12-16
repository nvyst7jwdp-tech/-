import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "求人ボックスは採用ボードで無料掲載でき、上に出したいときだけクリック課金（1日500円〜）を使う。",
  groups: [
    {
      title: "料金・費用",
      rows: [
        { label: "無料掲載（採用ボード）", value: "初期費用・掲載費用・応募や採用ごとの成果報酬はかからない。掲載から採用まで無料", sourceIds: ["kb-free"] },
        { label: "有料オプションの課金", value: "クリック課金。求人がクリックされた分だけ費用がかかる", sourceIds: ["kb-paid"] },
        { label: "有料の予算", value: "1日あたり500円から（税込・税抜の記載なし）。固定費はない", sourceIds: ["kb-paid"] },
        { label: "クリック単価", value: "用途に合わせて自分で決められる。予算に合わせて自動で運用する機能もある", sourceIds: ["kb-paid"] },
        { label: "有料の支払い", value: "利用にはクレジットカードの登録が必要", sourceIds: ["kb-paid"] },
        { label: "有料の期間", value: "掲載期間の決まりはなく、いつでも始めていつでもやめられる。1日だけも使える", sourceIds: ["kb-paid", "kb-free"] },
        { label: "有料で変わること", value: "検索結果の上位など、無料では出せない位置に求人が出る", sourceIds: ["kb-free"] },
      ],
    },
    {
      title: "始め方・審査",
      rows: [
        { label: "流れ", value: "アカウント作成と求人票の入力（約5分）→ 審査のあと掲載（最短当日）→ 応募者の管理", sourceIds: ["kb-free"] },
        { label: "審査", value: "求人と事業の中身に応じて会社の決まりの審査がある。目安は1日〜3日（連休は別）", sourceIds: ["kb-paid"] },
        { label: "個人事業主", value: "使える。開業届の確認などの審査がある場合がある", sourceIds: ["kb-paid"] },
        { label: "掲載期限", value: "なし。採用が決まったら自分で公開を止める。長く更新がない求人は自動で止まることがある", sourceIds: ["kb-paid"] },
        { label: "サポート", value: "問い合わせはメールで回答（数営業日かかることがある）。電話・訪問・操作の代行はしない", sourceIds: ["kb-paid"] },
      ],
    },
    {
      title: "機能",
      rows: [
        { label: "応募の知らせ", value: "応募があるとメールで知らせ、管理画面で応募者の情報・連絡先を確かめる", sourceIds: ["kb-free"] },
        { label: "求人の複製・写真", value: "作った求人票を複製できる。求人票の上に写真を載せられる", sourceIds: ["kb-free"] },
        { label: "自社評価グラフ", value: "職場や仕事の特徴をボタンを選ぶだけでグラフにできる", sourceIds: ["kb-free"] },
        { label: "応募の項目", value: "メールアドレスと名前だけで応募を受け付けることもできる", sourceIds: ["kb-free"] },
      ],
    },
    {
      title: "飲食店向け：食べログ連携",
      rows: [
        { label: "しくみ", value: "採用ボードに出した求人を、食べログの店舗ページで PR できる。利用はすべて無料", sourceIds: ["kb-tabelog"] },
        { label: "やり方", value: "採用ボードに登録（メールアドレス・パスワード・店舗名）→ 求人を投稿 → 連携コードを発行し、食べログ店舗管理画面の求人投稿に貼る", sourceIds: ["kb-tabelog"] },
        { label: "出るまで", value: "求人ボックスの掲載審査のあと。掲載開始の連絡から最大1日ほどかかることがある", sourceIds: ["kb-tabelog"] },
        { label: "複数店舗", value: "食べログの店舗ページに出せる枠は1つ。店舗ごとに別の求人を連携できる", sourceIds: ["kb-tabelog"] },
      ],
    },
    {
      title: "運営",
      rows: [
        { label: "運営会社", value: "株式会社カカクコム（価格.com・食べログ・キナリノも運営。東証プライム上場）", sourceIds: ["kb-free"] },
        { label: "公式が示す評価", value: "「2026年 オリコン顧客満足度®調査 求人情報サービス 第1位」と案内", sourceIds: ["kb-free"] },
      ],
    },
  ],
  toConfirm: [
    "1クリックの値段の幅：公式のページに数字の記載なし。管理画面で確かめる。",
    "1日500円が税込か税抜か：公式のページに記載なし。",
  ],
  sources: [
    { id: "kb-free", label: "求人ボックス 無料で求人広告掲載（採用ボード・公式）", url: "https://xn--pckua2a7gp15o89zb.com/%E7%84%A1%E6%96%99%E6%B1%82%E4%BA%BA%E6%8E%B2%E8%BC%89", checkedDate: "2026-12-15" },
    { id: "kb-paid", label: "求人ボックス 有料求人掲載（公式）", url: "https://xn--pckua2a7gp15o89zb.com/%E6%9C%89%E6%96%99%E6%B1%82%E4%BA%BA%E6%8E%B2%E8%BC%89", checkedDate: "2026-12-15" },
    { id: "kb-tabelog", label: "求人ボックス 食べログ連携 無料求人広告掲載（公式）", url: "https://xn--pckua2a7gp15o89zb.com/%E7%84%A1%E6%96%99%E6%B1%82%E4%BA%BA%E6%8E%B2%E8%BC%89-%E9%A3%9F%E3%81%B9%E3%83%AD%E3%82%B0%E9%80%A3%E6%90%BA", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "月額0円から。対面カードは条件を満たす中小のお店で2.5%、ほかは3.25%。入金は最短翌営業日。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "対面のカード決済（Visa・Mastercard・JCB・AMEX・Diners・Discover）", value: "2.5%（日本政府の「中小企業」の定義にあてはまる・上場企業や企業グループと関係がない・年間キャッシュレス決済額3,000万円未満、の条件を満たし、Square データから申し込んだ場合）。それ以外は3.25%", sourceIds: ["sq-fee", "sq-price"] },
        { label: "2.5%になった時期", value: "Visa・Mastercard は2024年11月1日から、JCB・AMEX・Diners・Discover は2025年1月16日から", sourceIds: ["sq-fee"] },
        { label: "電子マネー・QRコード", value: "3.25%", sourceIds: ["sq-fee"] },
        { label: "非対面（カード番号の手入力・保存済みカード・ブラウザ決済）", value: "3.75%（Square ターミナルとつないだ対面のブラウザ決済は3.25%）", sourceIds: ["sq-price"] },
        { label: "オンライン決済（オンラインストア・リンク決済など）", value: "3.6%", sourceIds: ["sq-price"] },
        { label: "請求書決済", value: "3.25%", sourceIds: ["sq-price"] },
        { label: "年間キャッシュレス決済額3,000万円以上", value: "カスタム手数料の対象になる場合がある（率は営業チームに問い合わせ）", sourceIds: ["sq-price", "sq-fee"] },
        { label: "現金", value: "手数料はかからない", sourceIds: ["sq-fee"] },
        { label: "月額", value: "フリープランは0円（決済手数料だけ）。アカウントの作成・維持・解約に手数料はかからない", sourceIds: ["sq-price"] },
      ],
    },
    {
      title: "入金",
      rows: [
        { label: "入金のタイミング", value: "みずほ銀行・三井住友銀行は翌営業日、そのほかの金融機関は毎週金曜日", sourceIds: ["sq-price"] },
        { label: "振込手数料", value: "Square が負担（お店の負担なし）", sourceIds: ["sq-price"] },
        { label: "即時入金", value: "送金額の1.5%。2026年12月17日から1.95%に上がる", sourceIds: ["sq-fee"] },
      ],
    },
    {
      title: "機械（端末）の値段",
      rows: [
        { label: "Square リーダー（第2世代）", value: "4,980円（税込）", sourceIds: ["sq-hw"] },
        { label: "Square ターミナル", value: "39,980円（税込）。月3,332円の12回払いもあり", sourceIds: ["sq-hw"] },
        { label: "Square スタンド", value: "29,980円（税込）。月2,499円の12回払いもあり", sourceIds: ["sq-hw"] },
        { label: "Square ハンディ", value: "44,980円（税込）。月3,749円の12回払いもあり", sourceIds: ["sq-hw"] },
        { label: "Square レジスター（第2世代）", value: "99,980円（税込）。分割払いもあり", sourceIds: ["sq-hw"] },
        { label: "分割払いの条件", value: "対象のクレジットカードでのみ分割払いができる", sourceIds: ["sq-price"] },
      ],
    },
    {
      title: "そのほかのサービス",
      rows: [
        { label: "0円から使える機能", value: "請求書・オンラインビジネス・リンク決済・顧客リスト・ブラウザ決済・ギフトカード・POSレジ", sourceIds: ["sq-price"] },
        { label: "プラスプラン・プレミアムプラン", value: "使うサービスに応じた月額＋決済手数料（金額は公式の料金ページに記載なし）", sourceIds: ["sq-price"] },
      ],
    },
  ],
  toConfirm: [
    "決済手数料が税込か税抜か：公式の料金ページに書き分けがない。",
    "POSレジの有料プラン（飲食・小売・予約）の月額：公式の料金ページに具体的な金額の記載なし。",
    "2.5%の条件（中小企業の定義など）にお店があてはまるか：お店ごとに違うので、Square データからの申込みの前に確かめる。",
    "ブランドごとの細かい手数料の表：公式ヘルプでは画像で出ていて、文字では確かめられなかった。",
  ],
  sources: [
    { id: "sq-price", label: "Square 料金（公式）", url: "https://squareup.com/jp/ja/pricing", checkedDate: "2026-12-15" },
    { id: "sq-fee", label: "Square ヘルプ「Squareの手数料」（公式）", url: "https://squareup.com/help/jp/ja/article/5068-what-are-square-s-fees", checkedDate: "2026-12-15" },
    { id: "sq-hw", label: "Square ハードウェアショップ（公式）", url: "https://squareup.com/shop/hardware/jp/ja", checkedDate: "2026-12-15" },
  ],
};

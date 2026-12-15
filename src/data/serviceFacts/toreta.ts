import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "iPadで使う予約・顧客管理。料金は基本料金＋オプションでお店ごとの提案、申込みから最短2週間で使える。",
  groups: [
    {
      title: "料金・プラン",
      rows: [
        { label: "料金の形", value: "基本料金（予約・顧客管理・集計分析・ネット予約・グルメサイト連携）とオプション（POS連携・電話の機能・LINE通知連携など）。お店に合わせて提案する（金額は問い合わせ）", sourceIds: ["price"] },
        { label: "スタンダードプラン（基本料金）に入るもの", value: "つなぐ端末数・ユーザー数は無制限。予約台帳・顧客台帳・ネット予約・集計分析・グルメサイト連携（公式連携サイトのみ）・SMS送信・Fax送信・CSVの書き出し・経路別の集計", sourceIds: ["price"] },
        { label: "ネット予約ページ", value: "作成無料・送客手数料0円", sourceIds: ["price"] },
        { label: "初期設定", value: "サポートを頼むこともできる（くわしくは料金の問い合わせで）", sourceIds: ["price"] },
      ],
    },
    {
      title: "オプション",
      rows: [
        { label: "グルメサイト予約取込", value: "20以上のグルメサイトの予約を台帳に取り込める", sourceIds: ["price", "renkei"] },
        { label: "レスラク連携", value: "主要4グルメサイトの予約・在庫の管理をまとめられる", sourceIds: ["price"] },
        { label: "トレタフォンボックス", value: "お客さんに合わせた電話の対応（電話の着信と台帳の連携）", sourceIds: ["price"] },
        { label: "トレタPOSコネクト", value: "10メーカー以上のPOSレジとつながり、注文・会計の情報がお客さんの記録に結びつく", sourceIds: ["price", "renkei"] },
        { label: "トレタ予約番", value: "忙しいときの予約の電話を AI が受ける", sourceIds: ["price"] },
        { label: "LINE通知連携", value: "予約の確認を LINE で自動で送る", sourceIds: ["price"] },
        { label: "Reservation API", value: "自社サイトに API を使った予約フォームを作れる", sourceIds: ["price"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "流れ", value: "フォームで資料請求 → 担当から連絡・提案 → 申込み後に席のレイアウトなどを設定 → 運用テストとオンラインの導入サポート → 運用開始", sourceIds: ["price"] },
        { label: "使い始めるまで", value: "申込みから最短2週間前後", sourceIds: ["price"] },
        { label: "必要な機材", value: "iPad（iPadOS 15以上）", sourceIds: ["price"] },
        { label: "iPad 以外", value: "ブラウザ版なら PC やスマホでも操作できる。ただし一部の設定は iPad が必要", sourceIds: ["price"] },
        { label: "トライアル", value: "導入の相談・見積・トライアルを受け付けている", sourceIds: ["top"] },
      ],
    },
    {
      title: "しくみ・関連サービス",
      rows: [
        { label: "グルメサイトとのつながり", value: "大手を含む20以上のグルメサイトとつながり、予約を自動で台帳に取り込むので書き写しがいらない", sourceIds: ["renkei"] },
        { label: "LINEで予約", value: "「LINEで予約」「LINE AI予約」とつながる。2026年12月3日の発表でコースの予約にも対応", sourceIds: ["top"] },
        { label: "ネット予約 3.0", value: "お店専用の予約ページを全面的に新しくした「トレタ ネット予約 3.0」を2026年10月26日の発表で提供開始", sourceIds: ["top"] },
        { label: "ブラウザでの設定", value: "2026年12月11日のお知らせで、お店の設定を Web ブラウザから変えられるようになった", sourceIds: ["top"] },
        { label: "同じ会社のサービス", value: "モバイルオーダー「トレタO/X」、スタンプカード「トレタスタンプ」", sourceIds: ["top"] },
      ],
    },
  ],
  toConfirm: [
    "基本料金・オプションの金額・契約期間・解約の決まり：公式の料金ページは「問い合わせ」の形で、金額の記載なし。見積と契約書で確かめる。",
    "お店が使っているグルメサイト・POS がつながるか：公式に「対象かどうかは問い合わせ」と書かれている。",
    "iPad の用意（買う・借りる）の費用：公式に記載なし。",
  ],
  sources: [
    { id: "price", label: "トレタ予約台帳 料金（トレタ公式）", url: "https://toreta.in/jp/price/", checkedDate: "2026-12-15" },
    { id: "renkei", label: "グルメサイト・POS連携（トレタ公式）", url: "https://toreta.in/toreta-daicho/feature/system-renkei/", checkedDate: "2026-12-15" },
    { id: "top", label: "トレタ 公式サイト トップ", url: "https://toreta.in/jp/", checkedDate: "2026-12-15" },
  ],
};

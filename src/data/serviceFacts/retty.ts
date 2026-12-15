import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "無料のお店会員でページを直せる。ネット予約やGoogle・SNSの対策は有料のお店会員で、料金は相談で決まる。",
  groups: [
    {
      title: "料金・会員の種類",
      rows: [
        { label: "無料のお店会員", value: "営業時間・住所・お知らせなどお店の公式情報を無料で載せられる。写真・メニュー・お店の魅力を自分で編集でき、かんたんなアクセス解析も見られる", sourceIds: ["lp"] },
        { label: "有料のお店会員", value: "ネット予約の受付・人気店ページへの掲載・Googleマップ・SNS・ホームページの対策は有料の機能", sourceIds: ["lp"] },
        { label: "費用", value: "使う機能で料金が変わる。お店の状況を聞いてプランと料金を案内する形（公式のよくある質問。金額の記載なし）", sourceIds: ["lp"] },
        { label: "お店のホームページ", value: "有料のお店会員は、公式ホームページを追加費用なしで持てる", sourceIds: ["lp"] },
      ],
    },
    {
      title: "始め方",
      rows: [
        { label: "相談から利用開始", value: "4ステップ。問い合わせフォームから相談し、プラン・料金・機能の案内を受ける", sourceIds: ["lp"] },
        { label: "まず無料から", value: "無料会員から始めることもできる", sourceIds: ["lp"] },
        { label: "問い合わせ先", value: "運営会社のサイトの「お店会員のご案内」・飲食店関係者向けの問い合わせから", sourceIds: ["corp", "lp"] },
      ],
    },
    {
      title: "しくみ・できること（有料）",
      rows: [
        { label: "Retty の検索", value: "「新宿 個室 居酒屋」のように目的で探すお客さんの検索結果に、お店が上のほうに並ぶ", sourceIds: ["lp"] },
        { label: "Googleマップ", value: "Retty から店舗情報の更新・最新情報の投稿・予約ボタンの設置をまとめて行える", sourceIds: ["lp"] },
        { label: "SNS", value: "1回の投稿で Instagram・Facebook・X と Google・Retty にまとめて出せる。投稿の予約もできる", sourceIds: ["lp"] },
        { label: "LINE", value: "公式LINEのリッチメニューに予約の入口を置ける", sourceIds: ["lp"] },
        { label: "外国語", value: "お店のページ・予約画面・メニュー表を4言語（英語・韓国語・中国語の簡体・繁体）で出せる", sourceIds: ["lp"] },
        { label: "PayPayポイント", value: "お客さんが Retty で予約すると PayPayポイントがたまる", sourceIds: ["lp"] },
        { label: "キャンセル料", value: "無断キャンセルのキャンセル料の請求を代行し、回収までサポートする", sourceIds: ["lp"] },
        { label: "ニュース配信", value: "お店を訪れた Retty ユーザーなどのファンに、新メニューなどの最新情報を届けられる", sourceIds: ["lp"] },
        { label: "アクセス解析", value: "見られた数・予約につながった数・エリア内のランキングを確かめられる", sourceIds: ["lp"] },
      ],
    },
    {
      title: "予約台帳とのつながり",
      rows: [
        { label: "つながる予約台帳", value: "Resty・ebica・レスラク・RESZAIKO・レストランボード・食べログノート・テーブルチェックの7サービス（公式のよくある質問）", sourceIds: ["lp"] },
      ],
    },
    {
      title: "サービスの特ちょう",
      rows: [
        { label: "どんなサービス", value: "実名のグルメサービス。信頼できる友だちや好みの合う人のおすすめからお店を探すことをめざしている", sourceIds: ["corp", "lp"] },
        { label: "利用者の規模", value: "月間利用者数2,600万人（公式の案内。時点の記載なし）", sourceIds: ["lp", "corp"] },
      ],
    },
  ],
  toConfirm: [
    "有料のお店会員の金額・契約期間・解約の決まり：公式ページは相談で案内する形で、記載なし。見積と契約書で確かめる。",
    "ネット予約の手数料（1人・1件ごと）があるか：公式ページに記載なし。",
    "月間利用者数2,600万人の時点：公式ページに時点の記載なし。",
    "店舗ページそのものを消せるか：公式ページに記載なし。",
  ],
  sources: [
    { id: "lp", label: "Retty 飲食店の集客サービスのご案内（お店会員・公式）", url: "https://omise.retty.me/", checkedDate: "2026-12-15" },
    { id: "corp", label: "Retty株式会社 サービス", url: "https://corp.retty.me/service/", checkedDate: "2026-12-15" },
  ],
};

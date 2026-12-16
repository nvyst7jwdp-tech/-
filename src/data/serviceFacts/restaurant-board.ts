import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "リクルートの予約台帳アプリ。基本料金0円でiPadから始められ、一部の機能はホットペッパーグルメとの契約が必要。",
  groups: [
    {
      title: "料金",
      rows: [
        { label: "基本料金", value: "0円（無料のアカウントを作ればすぐ使える）", sourceIds: ["top"] },
        { label: "ホットペッパーグルメとあわせて", value: "ホットペッパーグルメのネット予約とつながる予約台帳アプリ「レストランボード」は無料で使える（ホットペッパーグルメの案内）", sourceIds: ["hp"] },
        { label: "オプション機能", value: "メッセージ配信・ホームページ作成・ネット広告配信はオプション（申込み・問い合わせは電話窓口。金額の記載なし）", sourceIds: ["entry", "top"] },
        { label: "メールのサポート", value: "設定・操作の問い合わせは、だれでも無料でメールで受け付けている", sourceIds: ["top"] },
      ],
    },
    {
      title: "始め方",
      rows: [
        { label: "必要なもの", value: "iPad（アプリを入れて初期設定をするだけで始められる）", sourceIds: ["entry"] },
        { label: "手順", value: "アプリをダウンロード → メールアドレスで無料アカウントを登録してログイン → テーブルとコースの情報を入れて利用開始", sourceIds: ["entry"] },
        { label: "オプションの窓口", value: "電話 0120-035-329（10:00〜13:00／14:00〜18:00。GW・夏・年末年始は休みのことあり）", sourceIds: ["entry"] },
      ],
    },
    {
      title: "できること（基本）",
      rows: [
        { label: "予約台帳", value: "予約の登録・変更ができ、グルメサイトの予約は自動で入る。ネット予約も電話予約もまとめて管理", sourceIds: ["fn", "top"] },
        { label: "顧客台帳", value: "来店の履歴や予約の情報をお店の全員で共有できる。過去に来たお客さんを呼び出せる", sourceIds: ["fn"] },
        { label: "スマホから", value: "お店の外でも iPhone から予約の確認・登録ができる", sourceIds: ["fn"] },
        { label: "複数店の管理", value: "系列店の予約を1つの端末でまとめて見られ、満席のとき近くの系列店に案内できる", sourceIds: ["fn", "top"] },
        { label: "集計", value: "日ごと・月ごとの予約数・来客数を集計できる", sourceIds: ["fn", "top"] },
        { label: "Airレジとの連携", value: "無料の POS レジアプリ「Airレジ」とつながり、会計の情報も顧客台帳にためられる", sourceIds: ["fn", "top"] },
        { label: "Airレジ オーダーとの連携", value: "オーダーシステムとつなげて、テーブルの管理をかんたんにできる", sourceIds: ["top"] },
      ],
    },
    {
      title: "ホットペッパーグルメとの契約が必要な機能",
      rows: [
        { label: "PC版・印刷", value: "PC版と印刷機能は、ホットペッパーグルメ連携が必要", sourceIds: ["fn"] },
        { label: "テーブルレイアウト", value: "テーブルレイアウトは、ホットペッパーグルメ連携が必要", sourceIds: ["fn"] },
        { label: "手書きメモ", value: "手書きメモは、ホットペッパーグルメ連携が必要", sourceIds: ["fn"] },
        { label: "メッセージ配信", value: "ホットペッパーグルメの掲載情報を使って、台帳にあるお客さんのメールアドレスへかんたんに配信できる", sourceIds: ["fn", "entry"] },
      ],
    },
    {
      title: "オプション機能の中身",
      rows: [
        { label: "ホームページ作成", value: "テンプレートを選ぶだけで、ネット予約を受けやすいお店のホームページをブログ感覚で作れる", sourceIds: ["fn", "entry"] },
        { label: "ネット広告配信", value: "機械学習でシステムが自動で広告を出し、Google・Yahoo! の検索からお店のホームページを見つけやすくする", sourceIds: ["fn"] },
      ],
    },
  ],
  toConfirm: [
    "オプション機能（メッセージ配信・ホームページ作成・ネット広告配信）の金額：公式ページに記載なし。電話窓口の見積で確かめる。",
    "ホットペッパーグルメ以外のグルメサイト（食べログなど）の予約が自動で入るか：公式ページに対応サイトの一覧なし。",
    "電話の予約を自動で取り込む機能があるか：公式ページで確かめられなかった。",
  ],
  sources: [
    { id: "top", label: "レストランボード 公式トップ（リクルート）", url: "https://airregi.jp/restaurant-board/", checkedDate: "2026-12-15" },
    { id: "fn", label: "レストランボード 機能（公式）", url: "https://airregi.jp/restaurant-board/function/", checkedDate: "2026-12-15" },
    { id: "entry", label: "レストランボード ご利用の流れ（公式）", url: "https://airregi.jp/restaurant-board/entry/", checkedDate: "2026-12-15" },
    { id: "hp", label: "ネット予約プラン（掲載料無料）｜ホットペッパーグルメ（公式）", url: "https://www.hotpepper.jp/lcp_keisai/", checkedDate: "2026-12-15" },
  ],
};

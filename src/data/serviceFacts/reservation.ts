import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "予約台帳は無料から有料までいろいろ。キャンセル料は「平均的な損害」まで、お客さんの情報は個人情報保護法のルールで扱う。",
  groups: [
    {
      title: "制度・決まり（キャンセル料）",
      rows: [
        { label: "キャンセル料の上限（消費者契約法 第9条）", value: "解除のときの違約金・損害賠償の決まりは、同じ種類の契約でお店に生じる「平均的な損害」を超える部分が無効になる", sourceIds: ["law"] },
        { label: "説明の努力（同じ条文の2項）", value: "キャンセル料を請求するとき、お客さんから求められたら、金額の根拠の概要を説明するよう努めなければならない", sourceIds: ["law"] },
        { label: "無断キャンセルの被害", value: "経済産業省の委託調査「No show（飲食店における無断キャンセル）対策レポート」（2018年）の推計で年間約2,000億円", sourceIds: ["meti"] },
        { label: "無断キャンセルの影響", value: "コース料理は人数分を用意しているので当日捨てるしかなく、食品ロスと廃棄費用が出る。席のみの予約でも、ほかのお客さんを案内できず空席が埋まらない（経済産業省の解説）", sourceIds: ["meti"] },
      ],
    },
    {
      title: "制度・決まり（お客さんの情報）",
      rows: [
        { label: "対象", value: "個人情報保護法のルールは、平成29年5月30日から、すべての事業者に当てはまる（お店も含む）", sourceIds: ["ppc"] },
        { label: "使う目的", value: "何に使うかを具体的に決めて、その範囲で使う。目的は本人に知らせるか公表する（店内の掲示・ホームページ・申込書への記載など）", sourceIds: ["ppc"] },
        { label: "ほかの会社に渡すとき", value: "前もって本人の同意を得る", sourceIds: ["ppc"] },
        { label: "安全な管理", value: "漏れないように管理し、スタッフや委託先にも管理を徹底する", sourceIds: ["ppc"] },
      ],
    },
    {
      title: "主な予約台帳（公式で確かめた料金のしくみ）",
      rows: [
        { label: "レストランボード（リクルート）", value: "基本料金0円。iPad で始められる。PC版・印刷・テーブルレイアウトなどはホットペッパーグルメとの契約が必要", sourceIds: ["rb"] },
        { label: "食べログノート（カカクコム）", value: "食べログネット予約を使うと無料で使える。電話予約・ウォークインもまとめられ、自社サイト・SNSの予約は人数ごとの料金なし", sourceIds: ["tabelog"] },
        { label: "トレタ", value: "基本料金＋オプションでお店ごとに提案（金額は問い合わせ）。iPad（iPadOS 15以上）が必要。申込みから最短2週間前後", sourceIds: ["toreta"] },
        { label: "TableCheck", value: "公式ウェブ予約は送客手数料なし。システムの料金は問い合わせ", sourceIds: ["tablecheck"] },
        { label: "ぐるなび台帳", value: "ぐるなびネット予約とつながり、予約が自動で入る。POS とつなげると会計データもためられる", sourceIds: ["gnavi"] },
      ],
    },
    {
      title: "しくみ（予約をまとめる・キャンセル対策）",
      rows: [
        { label: "グルメサイトの予約の取り込み", value: "トレタは20以上のグルメサイトの予約を自動で台帳に取り込める（オプション）", sourceIds: ["toreta"] },
        { label: "いくつものサイトの空席をまとめる", value: "一休の RESZAIKO は、一休・食べログ・ぐるなび・OZmall・HOT PEPPER・Retty・ヒトサラの空席（在庫）をまとめて管理し、予約が入ると自動で調整する", sourceIds: ["reszaiko"] },
        { label: "カードを先に預かる", value: "TableCheck は予約のときにクレジットカード情報を預かり、無断キャンセルの損失に備える（電話の予約にも使える）", sourceIds: ["tablecheck"] },
        { label: "予約確認の自動送信", value: "TableCheck は来店前に SMS・メールで予約確認を自動で送る", sourceIds: ["tablecheck"] },
        { label: "キャンセル料の請求", value: "食べログノートでキャンセル料を請求できる（回収はお店が行う）。Retty は請求を代行し回収までサポートする", sourceIds: ["tabelog", "retty"] },
      ],
    },
  ],
  toConfirm: [
    "お店ごとの「平均的な損害」の額：法律は上限の考え方だけで金額は決めていない。お店の原価・席の状況で変わる。",
    "経済産業省の No show 対策レポート本文（キャンセル料の目安など）：経済産業省の発表ページが見つからず（削除・移動）、本文は確かめられなかった。",
    "各台帳の月額料金：トレタ・TableCheck は公式に金額の記載なし。見積で確かめる。",
  ],
  sources: [
    { id: "law", label: "消費者契約法 第9条（e-Gov 法令検索）", url: "https://laws.e-gov.go.jp/law/412AC0000000061", checkedDate: "2026-12-15" },
    { id: "meti", label: "無断キャンセルが引き起こす負のスパイラル（経済産業省 METI Journal ONLINE）", url: "https://journal.meti.go.jp/60sec/8662/", checkedDate: "2026-12-15" },
    { id: "ppc", label: "はじめての個人情報保護法～シンプルレッスン～（個人情報保護委員会）", url: "https://www.ppc.go.jp/files/pdf/1711_simple_lesson.pdf", checkedDate: "2026-12-15" },
    { id: "rb", label: "レストランボード 機能（リクルート公式）", url: "https://airregi.jp/restaurant-board/function/", checkedDate: "2026-12-15" },
    { id: "tabelog", label: "食べログネット予約（食べログ公式・店舗向け）", url: "https://owner.tabelog.com/home/net_reservation/", checkedDate: "2026-12-15" },
    { id: "toreta", label: "トレタ予約台帳 料金（トレタ公式）", url: "https://toreta.in/jp/price/", checkedDate: "2026-12-15" },
    { id: "tablecheck", label: "効果的なキャンセル対策（TableCheck 公式）", url: "https://www.tablecheck.com/ja/join/features/cancel-and-no-show-protection/", checkedDate: "2026-12-15" },
    { id: "gnavi", label: "ぐるなびPRO 予約管理（ぐるなび台帳）", url: "https://pro.gnavi.co.jp/service/management/", checkedDate: "2026-12-15" },
    { id: "reszaiko", label: "RESZAIKO 特徴と機能（運営：一休）", url: "https://reszaiko.com/about", checkedDate: "2026-12-15" },
    { id: "retty", label: "Retty 飲食店の集客サービスのご案内（お店会員・公式）", url: "https://omise.retty.me/", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "バイトルはディップが運営するアルバイト・パートの求人サイト。動画やスカウトメールなどの機能がある。",
  groups: [
    {
      title: "運営・サービスの形",
      rows: [
        { label: "運営会社", value: "ディップ株式会社（東京都港区）", sourceIds: ["dip-co", "dip-bt"] },
        { label: "サービスの種類", value: "アルバイト・パートの求人情報サイト（公式は「日本最大級」と案内）", sourceIds: ["dip-bt"] },
        { label: "情報の更新", value: "掲載情報は毎時間更新", sourceIds: ["dip-bt"] },
        { label: "アプリ", value: "バイトル公式アプリがある", sourceIds: ["dip-bt"] },
        { label: "掲載の申しこみ", value: "公式の「求人情報掲載のお問い合わせ」から", sourceIds: ["dip-bt"] },
      ],
    },
    {
      title: "しくみ・機能",
      rows: [
        { label: "動画", value: "職場の様子を動画で見られる機能", sourceIds: ["dip-bt"] },
        { label: "応募のバロメーター", value: "応募の状況がひと目でわかる機能", sourceIds: ["dip-bt"] },
        { label: "しごと体験・職場見学", value: "働いたあとのミスマッチを減らすための機能", sourceIds: ["dip-bt"] },
        { label: "スカウトメール", value: "求職者の行動の中身とタイミングでマッチングできる", sourceIds: ["dip-bt"] },
      ],
    },
    {
      title: "同じ会社の求人サービス",
      rows: [
        { label: "スポットバイトル", value: "スキマ時間の「働きたい」と「働いてほしい」をつなぐスポットのバイト。バイトルからもスポットの仕事を探せる", sourceIds: ["dip-spot"] },
        { label: "Good Job ボーナス", value: "スポットバイトルで、勤務のあと企業の評価に応じて時給に上乗せのボーナスが出るしくみ", sourceIds: ["dip-spot"] },
        { label: "バイトルNEXT", value: "正社員・契約社員を目指す人向けの求人サイト", sourceIds: ["dip-next"] },
        { label: "バイトルPRO", value: "医療・介護・美容・保育・飲食などの資格や経験がある人向けの専門職の求人サイト", sourceIds: ["dip-pro"] },
      ],
    },
  ],
  toConfirm: [
    "掲載料金（プラン・枠・期間・地域ごとの金額）：料金表のある公式ページ（baitoru.com）がこちらからの接続を断ったため確かめられなかった。地域で変わると案内されているので、ディップの見積りで確かめる。",
    "契約・解約の決まり：公式で確かめられなかった。",
  ],
  sources: [
    { id: "dip-bt", label: "バイトル（ディップ株式会社・公式）", url: "https://www.dip-net.co.jp/service/baitoru", checkedDate: "2026-12-15" },
    { id: "dip-spot", label: "スポットバイトル（ディップ株式会社・公式）", url: "https://www.dip-net.co.jp/service/spotbaitoru", checkedDate: "2026-12-15" },
    { id: "dip-next", label: "バイトルNEXT（ディップ株式会社・公式）", url: "https://www.dip-net.co.jp/service/baitorunext", checkedDate: "2026-12-15" },
    { id: "dip-pro", label: "バイトルPRO（ディップ株式会社・公式）", url: "https://www.dip-net.co.jp/service/baitorupro", checkedDate: "2026-12-15" },
    { id: "dip-co", label: "ディップ 会社概要（公式）", url: "https://www.dip-net.co.jp/company/overview", checkedDate: "2026-12-15" },
  ],
};

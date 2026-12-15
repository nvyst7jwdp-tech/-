import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "ビジネスアカウントは無料。使える音楽は「商用音楽ライブラリ」に限られ、広告は最低予算（米ドル）がある。",
  groups: [
    {
      title: "料金・使える条件",
      rows: [
        { label: "ビジネスアカウント", value: "無料で設定できる", sourceIds: ["ba"] },
        { label: "年齢", value: "13歳以上（地域によって追加の制限あり）", sourceIds: ["terms"] },
        { label: "広告の最低予算（キャンペーン）", value: "50米ドル以上（日予算・通算予算とも。税の扱いは記載なし）", sourceIds: ["budget"] },
        { label: "広告の最低予算（広告セット）", value: "日予算 20米ドル以上。通算予算は 20米ドル×日数以上（例：31日なら620米ドル以上）", sourceIds: ["budget"] },
        { label: "予算を使い切ったとき", value: "広告の配信は自動で止まる。予算を増やすか期間を延ばすと再開できる", sourceIds: ["budget"] },
      ],
    },
    {
      title: "始め方（ビジネスアカウント）",
      rows: [
        { label: "手順1", value: "App Store か Google Play で TikTok アプリを入れ、プロフィールから登録する", sourceIds: ["ba"] },
        { label: "手順2", value: "プロフィール右上の「…」→「設定とプライバシー」→「アカウント管理」→「ビジネスアカウントに切り替える」", sourceIds: ["ba"] },
        { label: "手順3", value: "広告を出すときは広告アカウント（TikTok広告マネージャー）を作る", sourceIds: ["ba", "budget"] },
        { label: "できること", value: "分析（アカウントの伸び・見ている人の年代などのデータ・動画ごとの成績）やクリエイティブツール、アカウント限定の機能が使える", sourceIds: ["ba"] },
      ],
    },
    {
      title: "音楽（商用音楽ライブラリ）",
      rows: [
        { label: "商用音楽ライブラリとは", value: "商業利用できる楽曲を集めたライブラリ。100万曲の規模（2026年7月更新のヘルプ）", sourceIds: ["cml"] },
        { label: "ビジネスアカウントの場合", value: "「サウンドの追加」を押すと、商用音楽ライブラリ（商業利用可能な音楽）の曲だけが出る", sourceIds: ["cml"] },
        { label: "個人アカウントの場合", value: "すべてのサウンドが出る。商用音楽ライブラリから選ぶこともできる", sourceIds: ["cml"] },
        { label: "使える範囲", value: "商用音楽ライブラリの曲は、ふつうの投稿にも広告にも使える", sourceIds: ["cml"] },
        { label: "サービス上の音楽の権利", value: "TikTok 上の音声に入っている音楽作品について、利用者に権利は与えられない（利用規約）", sourceIds: ["terms"] },
      ],
    },
    {
      title: "決まり（利用規約）",
      rows: [
        { label: "商用の利用", value: "TikTok の書面の同意なく、商用の広告・勧誘・スパムなどの目的で使うことは禁止（規約の文言。お店の宣伝はビジネスアカウント・広告の決まりに沿って行う）", sourceIds: ["terms", "ba"] },
        { label: "アカウント", value: "正確な情報で作る。パスワードは人に教えない。アカウントで起きたことは自分の責任", sourceIds: ["terms"] },
        { label: "人の権利", value: "他人の著作権などを侵害するコンテンツや、差別的な内容は投稿できない", sourceIds: ["terms"] },
      ],
    },
  ],
  toConfirm: [
    "広告費の日本円での支払い・消費税の扱い：最低予算は米ドルの書き方で、日本円・税の記載はヘルプのこのページになし。広告マネージャーの画面で確かめる。",
    "利用規約の最新の版：日本語の規約ページは「最終更新日：2020年2月」の表示。商用の利用の扱いは、TikTok for Business の決まりと合わせて確かめる。",
    "動画の長さ・ライブの条件などの仕様：変わることが多いので、アプリの最新の画面で確かめる。",
  ],
  sources: [
    { id: "ba", label: "TikTokビジネスアカウント（TikTok for Business 公式）", url: "https://www.tiktok.com/business/ja/solutions/business-account", checkedDate: "2026-12-15" },
    { id: "cml", label: "商用音楽ライブラリの使用方法（TikTok ビジネスヘルプセンター）", url: "https://ads.tiktok.com/help/article/how-to-use-the-commercial-music-library?lang=ja", checkedDate: "2026-12-15" },
    { id: "budget", label: "TikTok広告マネージャーでの広告予算について（TikTok ビジネスヘルプセンター）", url: "https://ads.tiktok.com/help/article/budget?lang=ja", checkedDate: "2026-12-15" },
    { id: "terms", label: "TikTokサービス規約（日本語）", url: "https://www.tiktok.com/legal/page/row/terms-of-service/ja-JP", checkedDate: "2026-12-15" },
  ],
};

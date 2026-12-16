import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "LINEは9割、Instagramは5割、TikTokは4割近くが利用（総務省・令和7年度）。お店の宣伝はステマ規制に気をつける。",
  groups: [
    {
      title: "どれだけ使われているか（総務省の調査）",
      rows: [
        { label: "調査", value: "総務省情報通信政策研究所「令和7年度 情報通信メディアの利用時間と情報行動に関する調査」（13〜79歳の1,800人、令和7年12月1日〜7日）", sourceIds: ["somu"] },
        { label: "LINE", value: "全年代の利用率 92.9%", sourceIds: ["somu"] },
        { label: "Instagram", value: "全年代 54.8%。20代で 82.6% と最も高く、女性の利用率が高い", sourceIds: ["somu"] },
        { label: "TikTok", value: "全年代 36.7%。10代で 67.9% と最も高い", sourceIds: ["somu"] },
        { label: "そのほか", value: "X（旧Twitter）44.7%（20代 73.4%）、Facebook 27.0%、YouTube 81.5%", sourceIds: ["somu"] },
      ],
    },
    {
      title: "お店向けアカウントの料金（各社公式）",
      rows: [
        { label: "Instagram", value: "無料。ビジネスアカウント（プロアカウント）への切り替えも無料で、インサイトが見られる。広告は別に費用がかかる", sourceIds: ["ig", "ig-terms"] },
        { label: "TikTok", value: "ビジネスアカウントは無料。広告は最低予算あり（キャンペーン 50米ドル以上、広告セット 1日20米ドル以上）", sourceIds: ["tt", "tt-budget"] },
        { label: "LINE公式アカウント", value: "コミュニケーション 0円（200通）・ライト 5,000円（5,000通）・スタンダード 15,000円（30,000通）。金額は月額・税別", sourceIds: ["line"] },
        { label: "TikTok の音楽", value: "ビジネスアカウントで使えるのは商用音楽ライブラリ（商業利用できる曲）の曲だけ", sourceIds: ["tt-cml"] },
      ],
    },
    {
      title: "制度・決まり（ステルスマーケティング規制）",
      rows: [
        { label: "いつから", value: "令和5年（2023年）10月1日から、広告なのに広告と分からない表示は景品表示法違反", sourceIds: ["caa"] },
        { label: "対象", value: "お店（広告主）。インフルエンサーに頼んだ投稿も、お店の広告に含まれる", sourceIds: ["caa"] },
        { label: "分かるようにする書き方", value: "「広告」「宣伝」「プロモーション」「PR」などと書く。ほかの書き方でも、全体からお店の表示と分かればよい", sourceIds: ["caa-faq"] },
        { label: "スタッフの投稿", value: "スタッフが自分のSNSで感想を書くだけで直ちに違反ではない。お店の宣伝として投稿するなら「広告」などと分かるように", sourceIds: ["caa-faq"] },
        { label: "ハッシュタグのキャンペーン", value: "感想の投稿を応募条件にするだけならふつうは対象外。ただし「#毎日食べたい美味しさ！」のように中身まで指定するとお店の表示になる", sourceIds: ["caa-faq"] },
        { label: "違反したとき", value: "消費者庁が措置命令（行政処分）。違反のおそれの段階でも指導がある", sourceIds: ["caa-faq"] },
      ],
    },
    {
      title: "決まり（各サービスの規約）",
      rows: [
        { label: "人の権利", value: "Instagram は、他人の個人情報を無断で載せることや著作権・商標の侵害を禁止。投稿に必要な権利を持っている必要がある", sourceIds: ["ig-terms"] },
        { label: "年齢", value: "Instagram・TikTok とも13歳以上", sourceIds: ["ig-terms", "tt-terms"] },
      ],
    },
  ],
  toConfirm: [
    "広告の費用の目安（1日いくら出せば何人に届くか）：どのサービスも公式に目安の記載なし。広告の管理画面で確かめる。",
    "LINE公式アカウントのスタンダードプランの追加メッセージの単価：送る数で変わり、公式の表で確かめる。",
    "お客さんの顔が写った写真を載せるときの同意の取り方：法律で決まった方法はなく、お店ごとに決める（各サービスの規約も確かめる）。",
  ],
  sources: [
    { id: "somu", label: "令和7年度 情報通信メディアの利用時間と情報行動に関する調査報告書（概要）（総務省情報通信政策研究所）", url: "https://www.soumu.go.jp/main_content/001079136.pdf", checkedDate: "2026-12-15" },
    { id: "ig", label: "Instagramプロアカウントを設定する（Instagram ヘルプセンター）", url: "https://help.instagram.com/502981923235522", checkedDate: "2026-12-15" },
    { id: "ig-terms", label: "Instagram 利用規約（Instagram ヘルプセンター）", url: "https://help.instagram.com/581066165581870", checkedDate: "2026-12-15" },
    { id: "tt", label: "TikTokビジネスアカウント（TikTok for Business 公式）", url: "https://www.tiktok.com/business/ja/solutions/business-account", checkedDate: "2026-12-15" },
    { id: "tt-budget", label: "TikTok広告マネージャーでの広告予算について（TikTok ビジネスヘルプセンター）", url: "https://ads.tiktok.com/help/article/budget?lang=ja", checkedDate: "2026-12-15" },
    { id: "tt-cml", label: "商用音楽ライブラリの使用方法（TikTok ビジネスヘルプセンター）", url: "https://ads.tiktok.com/help/article/how-to-use-the-commercial-music-library?lang=ja", checkedDate: "2026-12-15" },
    { id: "tt-terms", label: "TikTokサービス規約（日本語）", url: "https://www.tiktok.com/legal/page/row/terms-of-service/ja-JP", checkedDate: "2026-12-15" },
    { id: "line", label: "LINE公式アカウント 料金プラン（LINEヤフー for Business 公式）", url: "https://www.lycbiz.com/jp/service/line-official-account/plan/", checkedDate: "2026-12-15" },
    { id: "caa", label: "令和5年10月1日からステルスマーケティングは景品表示法違反となります（消費者庁）", url: "https://www.caa.go.jp/policies/policy/representation/fair_labeling/stealth_marketing/", checkedDate: "2026-12-15" },
    { id: "caa-faq", label: "ステルスマーケティングに関するQ&A（消費者庁）", url: "https://www.caa.go.jp/policies/policy/representation/fair_labeling/faq/stealth_marketing/", checkedDate: "2026-12-15" },
  ],
};

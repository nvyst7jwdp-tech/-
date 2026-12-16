import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "コミュファ光は東海・長野などの独自の光。スタート割で550円引き、期間内の解約は工事費の残りに注意",
  groups: [
    {
      title: "料金（戸建て・税込）",
      rows: [
        { label: "ホーム10G（最大10Gbps・プロバイダ込み）", value: "6,490円/月、スタート割適用で5,940円/月（税込）", sourceIds: ["svc"] },
        { label: "ホーム1G（最大1Gbps・プロバイダ込み）", value: "5,720円/月、スタート割適用で5,170円/月（税込）", sourceIds: ["svc"] },
        { label: "ホーム30M（最大30Mbps）", value: "4,741円/月、スタート割適用で4,191円/月（税込）", sourceIds: ["svc"] },
        { label: "ホーム・セレクト（プロバイダを選ぶ）", value: "1G 4,620円・30M 3,641円/月（税込）＋プロバイダ利用料。スタート割で各550円引き", sourceIds: ["svc"] },
        { label: "ホーム・セレクト10G", value: "5,390円/月（税込）＋プロバイダ利用料。プロバイダはエディオンネットだけで、申しこみはエディオンの店舗", sourceIds: ["svc"] },
        { label: "税の表示", value: "表記の金額は一部を除きすべて税込。別にブロードバンドユニバーサルサービス料がかかる", sourceIds: ["svc"] },
      ],
    },
    {
      title: "初期費用・工事（税込）",
      rows: [
        { label: "契約事務手数料", value: "770円", sourceIds: ["svc"] },
        { label: "光ネット工事費", value: "47,520円。スタート割の対象メニューと「安心サポートPlus」を同時に申しこむと無料", sourceIds: ["svc"] },
        { label: "工事費が無料にならない条件", value: "12月29日〜1月3日は対象外。午前9時〜午後5時に工事をする必要がある。追加工事は別料金", sourceIds: ["svc"] },
        { label: "土日祝の工事", value: "土日祝工事派遣料3,300円（工事費が無料のときもかかる）", sourceIds: ["svc", "disc"] },
        { label: "光電話工事費", value: "3,300円（番号ポータビリティは別に費用）", sourceIds: ["svc"] },
        { label: "光テレビ工事費", value: "37,950円（条件を満たすと無料）", sourceIds: ["svc"] },
      ],
    },
    {
      title: "スタート割・契約・解約",
      rows: [
        { label: "スタート割（2年）", value: "対象メニューの契約で、開通翌月から24か月目まで月額から550円引き", sourceIds: ["disc"] },
        { label: "スタート割（5年）", value: "光テレビも同時に契約すると、開通翌月から60か月目まで550円引き", sourceIds: ["disc"] },
        { label: "期間が終わったあと", value: "自動で「長期継続割引」（月額から550円引き）に切りかわる", sourceIds: ["disc"] },
        { label: "スタート割期間内の解約", value: "契約解除料として光ネット・光テレビの月額料金1か月分", sourceIds: ["svc", "disc"] },
        { label: "工事費の請求（スタート割あり）", value: "期間満了前に解約すると、光ネット工事費（最大47,520円）から期間に応じて減らした額を一括で請求", sourceIds: ["svc", "disc"] },
        { label: "スタート割なしのとき", value: "契約解除料・工事費の残りは0円", sourceIds: ["disc"] },
      ],
    },
    {
      title: "使える地域・しくみ",
      rows: [
        { label: "10ギガの提供エリア", value: "愛知・岐阜・三重・静岡・長野の一部の市町村（2026年12月時点。一部提供しない地域がある）", sourceIds: ["svc"] },
        { label: "Wi-Fi", value: "無線LANルーターを標準で提供（機器でWi-Fiの規格が違う）", sourceIds: ["svc"] },
        { label: "セット割", value: "auスマートバリューの対象（ホーム・セレクトは一部のプロバイダを除く）", sourceIds: ["svc"] },
        { label: "メール", value: "コミュファ光のプロバイダならメールアドレス標準5個・1アドレス5GB", sourceIds: ["svc"] },
      ],
    },
  ],
  toConfirm: [
    "集合住宅の料金：今回は戸建ての料金ページを確かめたため、集合住宅のページで確かめる。",
    "お店・法人の名義の料金：個人向けの料金のため、法人窓口で確かめる。",
    "「1年目月額980円」などのキャンペーンの条件と期間：今回開いたページに期間の記載がなかったため。",
    "解約のときの工事費の残りの細かい額：公式の「解約時における工事費請求額一覧」で月ごとに確かめる。",
  ],
  sources: [
    { id: "svc", label: "コミュファ光 料金・サービス内容（戸建て・公式）", url: "https://www.commufa.jp/services", checkedDate: "2026-12-15" },
    { id: "disc", label: "コミュファ光 スタート割（公式）", url: "https://www.commufa.jp/services/discount/internet", checkedDate: "2026-12-15" },
  ],
};

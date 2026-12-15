import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "楽天でんきの小売電気事業者は楽天モバイル株式会社。動力プランもある。契約年数の縛り・解約金なし。料金は市場価格で調整あり。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "事業者", value: "楽天モバイル株式会社（小売電気事業者登録番号 A0388）。サイトの名前は「楽天エナジー」", sourceIds: ["menu", "tokusho"] },
        { label: "プランS", value: "契約電流10A以上60A以下、または契約容量3kVA以上5kVA未満。家庭や小規模な事務所向け", sourceIds: ["menu", "fee"] },
        { label: "プランM", value: "契約容量6kVA以上。事務所・商店・飲食店など電気を多く使うお客さま向け", sourceIds: ["menu", "fee"] },
        { label: "動力プラン", value: "動力を使い、契約電力が原則50kW未満。大型エアコン・業務用冷蔵庫など", sourceIds: ["menu", "fee"] },
        { label: "申し込み", value: "Webのみ。支払いはクレジットカード", sourceIds: ["top", "fee"] },
      ],
    },
    {
      title: "料金・手数料（料金メニュー表・2026年11月1日実施）",
      rows: [
        { label: "プランS・プランMの基本料金", value: "0円（使った量の従量料金＋再エネ賦課金）", sourceIds: ["menu", "fee"] },
        { label: "プランSの従量料金（東京エリア）", value: "1kWhにつき38.00円（消費税相当額を含む）", sourceIds: ["menu"] },
        { label: "プランMの従量料金（東京エリア）", value: "1kWhにつき38.96円（消費税相当額を含む）", sourceIds: ["menu"] },
        { label: "動力プラン", value: "基本料金 契約電力1kWにつき695.00円。従量料金（東京エリア）1kWhにつき30.50円（消費税相当額を含む）", sourceIds: ["menu"] },
        { label: "市場価格調整", value: "エリアの平均市場価格（税抜）が7円未満なら差し引き、13円を超えると加算。平均市場価格は30円を上限として計算", sourceIds: ["menu", "ml"] },
        { label: "ポイント", value: "クレジットカード払いの料金が楽天ポイントの対象。電気・ガス料金のポイントは税抜金額で計算。毎月の上限は1,000ポイント", sourceIds: ["top"] },
        { label: "ポイントで支払い", value: "期間限定ポイントも電気料金の支払いに使える（マイページで設定。翌月請求分から）", sourceIds: ["top"] },
        { label: "新規加入キャンペーン", value: "2026年12月2日10:00〜12月25日9:59。対象の人に楽天ポイント3,000ポイント（期間限定ポイント・有効6か月）。毎月開催", sourceIds: ["top"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "契約年数の縛り", value: "なし。解約手数料・違約金はかからない", sourceIds: ["top", "fee"] },
        { label: "切りかえの費用", value: "他社からの切替手続き・工事費用はかからない", sourceIds: ["top"] },
        { label: "他社へ切りかえるとき", value: "楽天側の手続きは原則不要。他社に申し込めば自動で解約", sourceIds: ["fee"] },
        { label: "今の会社の解約金", value: "今の電力会社・プランによっては解約手数料がかかる場合がある", sourceIds: ["top"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "必要な情報", value: "今の電力会社名・供給地点特定番号・お客様番号・契約容量（検針票などで確認）", sourceIds: ["top"] },
        { label: "今の会社への連絡", value: "不要。楽天側で解約手続きをする", sourceIds: ["top"] },
        { label: "初回の支払い", value: "利用開始から約3か月以降", sourceIds: ["top"] },
        { label: "契約容量を変えたいとき", value: "申し込む前に今の電力会社で変更してから申し込む", sourceIds: ["fee"] },
        { label: "停電・電気の質", value: "電線などは変わらないので停電が起こりやすくなることはない", sourceIds: ["fee"] },
      ],
    },
  ],
  toConfirm: [
    "お店のエリアの従量料金単価（エリアごとに違う。料金メニュー表で確かめる）。",
    "動力プランの基本料金695円が税込かどうか（料金メニュー表は従量料金単価のみ消費税相当額を含むと明記）。",
    "ポイントの付き方の率（公式ページの率は画像のみで本文に記載なし）。",
    "法人名義での申し込みができるか（公式に記載なし）。",
  ],
  sources: [
    { id: "top", label: "楽天でんき（楽天エナジー）", url: "https://energy.rakuten.co.jp/electricity/", checkedDate: "2026-12-15" },
    { id: "fee", label: "電気料金プラン・オプション（楽天でんき）", url: "https://energy.rakuten.co.jp/electricity/fee/", checkedDate: "2026-12-15" },
    { id: "menu", label: "電気料金メニュー表［低圧］2026年11月1日実施（楽天モバイル）", url: "https://energy.rakuten.co.jp/inc/electricity/terms/fee.pdf", checkedDate: "2026-12-15" },
    { id: "ml", label: "市場価格調整単価（楽天でんき）", url: "https://energy.rakuten.co.jp/electricity/fee/market_linked/", checkedDate: "2026-12-15" },
    { id: "tokusho", label: "特定商取引法に基づく表示（楽天でんき）", url: "https://energy.rakuten.co.jp/electricity/commerce/", checkedDate: "2026-12-15" },
  ],
};

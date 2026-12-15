import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "プレミアムウォーターの法人プランは月額5,280円（税込）から、契約は2年・途中解約は15,000円。",
  groups: [
    {
      title: "料金（プレミアムウォーター 法人プラン・税込）",
      rows: [
        { label: "月額基本料金", value: "サーバーで違う：amadana スタンダードサーバー5,280円／月、スリムサーバー4（ロングタイプ）5,720円／月", sourceIds: ["pw-corp"] },
        { label: "月額に含まれるもの", value: "サーバーのレンタル料（1台）と、お水2セット（12.5L ボトル×4本）まで", sourceIds: ["pw-corp"] },
        { label: "お水の追加", value: "1セット（12.5L×2本）4,190円（軽減税率8%）", sourceIds: ["pw-corp"] },
        { label: "初回登録事務手数料", value: "3,300円", sourceIds: ["pw-corp"] },
        { label: "設置サービス", value: "有料設置サービス8,800円のところ、法人プランは無料", sourceIds: ["pw-corp"] },
        { label: "送料", value: "無料。北海道・青森・秋田・岩手は追加送料220円／1セット。沖縄県全域は対象外", sourceIds: ["pw-corp"] },
        { label: "ほかのプランとの差（公式の案内）", value: "「ずっとPREMIUMプラン」より毎月3,100円安い（12.5L×2本を毎月2セット頼んだ場合・amadana スタンダードサーバー）", sourceIds: ["pw-corp"] },
        { label: "7.2L ボトル", value: "法人プランは対象外", sourceIds: ["pw-corp"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "契約期間", value: "初回配送予定日から2年間（ずっとPREMIUMプランは最低利用期間3年）", sourceIds: ["pw-faq-term", "pw-corp"] },
        { label: "途中で解約したとき", value: "契約解除料15,000円（不課税）", sourceIds: ["pw-faq-term"] },
        { label: "お水の配送を休む", value: "できる。休止手数料はかからない（マイページ・アプリで次の配送日を後ろにずらす）", sourceIds: ["pw-faq-stop"] },
        { label: "複数台", value: "2台以上の契約ができる", sourceIds: ["pw-faq-multi"] },
        { label: "申しこめる人", value: "法人。法人でない人・対象エリア外の法人は別のプラン", sourceIds: ["pw-corp"] },
      ],
    },
    {
      title: "始め方・支払い",
      rows: [
        { label: "申しこみ", value: "Web か電話（新規専用 10:00〜18:00、年末年始を除く）", sourceIds: ["pw-corp"] },
        { label: "届くまで", value: "申しこみ日から最短11日後。11日以降なら希望の日時を選べる", sourceIds: ["pw-faq-ship"] },
        { label: "クレジットカード払い", value: "手数料無料（VISA・Mastercard・JCB・Diners Club・American Express）", sourceIds: ["pw-corp"] },
        { label: "口座振替（後払いドットコム）", value: "決済のあった月にサーバー1台につき220円の手数料。1〜15日締めは翌月26日、16日〜末日締めは翌々月26日に引き落とし", sourceIds: ["pw-corp"] },
        { label: "請求書払い", value: "送付先1か所につき1枚330円の事務手数料", sourceIds: ["pw-corp"] },
        { label: "お手入れ", value: "専門のメンテナンスは不要で、日々のお手入れで使えると案内", sourceIds: ["pw-corp"] },
      ],
    },
  ],
  notes: [
    { text: "公式は「業界シェアNo.1」を「日本流通産業新聞社調べ（2025年12月末時点）」として示している。", sourceIds: ["pw-corp"] },
  ],
  toConfirm: [
    "サーバーの電気代：機種や置き場所で変わるため、機種ごとの公式の案内で確かめる。",
    "水道直結型サーバーの料金：今回は公式で確かめていない。会社ごとに見積り。",
    "キャンペーン（プレゼント・乗り換えのキャッシュバック）：変わることがあるので申しこみの時点で確かめる。",
  ],
  sources: [
    { id: "pw-corp", label: "プレミアムウォーター 法人プラン（公式）", url: "https://premium-water.net/price/corporate-plan/", checkedDate: "2026-12-15" },
    { id: "pw-faq-term", label: "プレミアムウォーター よくあるご質問：法人プランに最低利用期間はありますか？（公式）", url: "https://faq.premium-water.net/answer/642b831be1a7e5dabdccc44f/", checkedDate: "2026-12-15" },
    { id: "pw-faq-stop", label: "プレミアムウォーター よくあるご質問：法人プランの配送休止（公式）", url: "https://faq.premium-water.net/answer/642d4b3be98a2e57af5673ee/", checkedDate: "2026-12-15" },
    { id: "pw-faq-multi", label: "プレミアムウォーター よくあるご質問：法人プランで複数台（公式）", url: "https://faq.premium-water.net/answer/642d4c111dff57edd86181d9/", checkedDate: "2026-12-15" },
    { id: "pw-faq-ship", label: "プレミアムウォーター よくあるご質問：法人プランはいつ届くか（公式）", url: "https://faq.premium-water.net/answer/642d4d445faa0c777cbb8585/", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "楽天モバイルの法人は「Rakuten最強プラン ビジネス」。Web申し込みは登記済みの法人か官公庁が対象で、開業届だけでは契約できない。",
  groups: [
    {
      title: "料金・手数料（税込）",
      rows: [
        { label: "音声＋データ無制限", value: "月3,278円。データ無制限＋海外データ2GB", sourceIds: ["fee"] },
        { label: "音声＋データ30GB", value: "月3,058円。海外データ2GB", sourceIds: ["fee"] },
        { label: "音声＋データ5GB", value: "月2,618円。海外データ1.5GB", sourceIds: ["fee"] },
        { label: "音声＋データ3GB", value: "月2,178円。海外データ1GB", sourceIds: ["fee"] },
        { label: "データ専用プラン", value: "30GB 月2,618円、7GB 月1,628円、3GB 月1,078円（SMSも使える）", sourceIds: ["fee"] },
        { label: "容量を超えたあと", value: "国内データは最大200kbps、国際データは最大128kbpsで使い放題", sourceIds: ["fee"] },
        { label: "通話", value: "Rakuten Link Officeアプリを使うと国内通話が無料（0570など一部の番号は対象外）。アプリを使わないと30秒22円", sourceIds: ["fee"] },
        { label: "別にかかるもの", value: "端末代・事務手数料・オプション料金・通話料・ユニバーサルサービス料など", sourceIds: ["fee"] },
      ],
    },
    {
      title: "使える条件・対象（Web申し込み）",
      rows: [
        { label: "対象", value: "商業登記が済んだ法人か官公庁で、その法人が業務で直接使う回線", sourceIds: ["on"] },
        { label: "Webの対象外", value: "101回線以上、グループ会社や委託先の人が使う、福利厚生など業務以外、認可地縁団体など", sourceIds: ["on"] },
        { label: "少ない回線数", value: "10回線以下は一部断る可能性がある", sourceIds: ["on"] },
        { label: "開業届", value: "開業届だけでの契約はしていない。「開業届で差し支えない」という勧誘に注意するよう呼びかけている", sourceIds: ["warn"] },
        { label: "プランの変更", value: "個人向け「Rakuten最強プラン」と法人向け「Rakuten最強プラン ビジネス」の間のプラン変更は、どちらの向きもできない", sourceIds: ["fee"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "法人確認書類", value: "登記事項証明書（履歴事項全部・現在事項全部）か印鑑証明書。法務局発行、発行日から3か月以内の原本", sourceIds: ["on", "ver"] },
        { label: "端末を分割で買うとき", value: "登記事項証明書が必ず必要", sourceIds: ["on"] },
        { label: "手続きの流れ", value: "Webで見積書を作成→申込書の作成と担当者の本人確認・書類のアップロード→審査のあと最短4日でお届け", sourceIds: ["fee", "on"] },
        { label: "担当者の本人確認", value: "アプリで完結できる。住民票の写しを送る方法を選んだ場合は申請後に住民票の送付が必要", sourceIds: ["fee", "on"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "利用実態のない回線の解約", value: "申し込み後1年以内に解約し、利用実態がない場合は解約事務手数料1,078円（税込）を請求する場合がある（2024年6月1日から）", sourceIds: ["fee", "on"] },
        { label: "長く使わない回線", value: "一定時間以上使われない回線は、利用停止や解約をする場合がある", sourceIds: ["fee"] },
        { label: "法人の本人確認（法律）", value: "携帯電話不正利用防止法で、法人は名称・所在地を確かめ、契約担当者の本人確認も行う", sourceIds: ["soumu"] },
      ],
    },
  ],
  toConfirm: [
    "契約事務手数料の金額（料金ページに「別費用」とあるだけで金額の記載なし）。",
    "法人格のない個人事業主が契約できるか（Webの対象は登記済みの法人・官公庁。窓口で確かめる）。",
    "お店の住所で楽天回線の電波が入るか（場所ごとに違う。公式の通信エリアで確かめる）。",
  ],
  sources: [
    { id: "fee", label: "法人携帯・法人スマホの料金プラン（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/fee/", checkedDate: "2026-12-15" },
    { id: "on", label: "お見積もり・お申し込み（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/onboarding/", checkedDate: "2026-12-15" },
    { id: "ver", label: "確認書類（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/support/application/verification/guide-verify/", checkedDate: "2026-12-15" },
    { id: "warn", label: "当社サービスを装う契約締結の勧誘にご注意ください（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/information/details/2024/1218/001/", checkedDate: "2026-12-15" },
    { id: "soumu", label: "携帯電話不正利用防止法 Q＆A（携帯音声通信事業者向け）（総務省）", url: "https://www.soumu.go.jp/main_sosiki/joho_tsusin/d_syohi/050526_1.files/Page444.html", checkedDate: "2026-12-15" },
  ],
};

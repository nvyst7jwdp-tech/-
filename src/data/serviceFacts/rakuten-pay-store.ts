import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "カード3.24%（新規の中小は2.20%〜のプランあり）、QRは2.95%〜。楽天銀行なら365日最短翌日入金・振込無料。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "クレジットカード（Visa・Mastercard・American Express・JCB・Diners Club・Discover）", value: "3.24%（手数料は非課税）", sourceIds: ["rp-svc"] },
        { label: "新規加盟店の手数料", value: "新規加盟店限定で2.20%〜（公式の表記）", sourceIds: ["rp-svc"] },
        { label: "最強プラン（2024年12月2日開始・中小事業者が対象）", value: "「スタンダードプラン」は月額費用を払うと楽天ペイ（コード決済）とカードが2.20%。「ライトプラン」は月額費用なしで2.48%。適用には条件あり", sourceIds: ["rp-news"] },
        { label: "2.20%・2.48%の税の扱い", value: "クレジットカードは非課税、楽天ペイは税込の表記", sourceIds: ["rp-news"] },
        { label: "QRコード（楽天ペイ・au PAY）", value: "2.95%（税別）", sourceIds: ["rp-svc"] },
        { label: "楽天Edy・交通系・nanaco・WAON", value: "2.95%（税別）", sourceIds: ["rp-svc"] },
        { label: "QUICPay・iD", value: "3.24%（非課税）", sourceIds: ["rp-svc"] },
        { label: "Apple Pay", value: "お客さんが Apple Pay に設定しているブランドの手数料になる", sourceIds: ["rp-svc"] },
      ],
    },
    {
      title: "入金",
      rows: [
        { label: "楽天銀行を振込先にした場合", value: "土日祝も含め365日、最短翌日に自動入金（毎日、前日分の売上）。毎日の振込手数料は無料", sourceIds: ["rp-svc"] },
        { label: "はじめの入金サイクル", value: "審査が終わった直後は月1回。管理画面から変えられる", sourceIds: ["rp-svc"] },
        { label: "楽天銀行以外の金融機関", value: "使えるが振込手数料がかかる。入金は最短3日後", sourceIds: ["rp-svc", "rp-news"] },
      ],
    },
    {
      title: "機械（端末）",
      rows: [
        { label: "楽天ペイ ターミナル", value: "カード・電子マネー・QR・レシートプリンター・モバイル通信（4G LTE）・Wi-Fi をそなえたオールインワン端末。2023年7月27日に取り扱い開始", sourceIds: ["rp-news"] },
        { label: "楽天ペイ ターミナルの導入費用", value: "通常38,280円（税込）。新規申込みの加盟店は「導入0円キャンペーン」で0円", sourceIds: ["rp-news", "rp-term"] },
        { label: "楽天ペイ加盟店優待SIM", value: "モバイル通信が必要な加盟店に、月額0円（条件あり）で提供", sourceIds: ["rp-term"] },
        { label: "楽天ペイ カードリーダー", value: "お店のスマホ・タブレットに「楽天ペイ 店舗アプリ」を入れて使う（対応機種あり）", sourceIds: ["rp-reader"] },
      ],
    },
    {
      title: "始め方・審査",
      rows: [
        { label: "流れの目安", value: "申込み最短5分 → 加盟店審査 最短3日 → 端末の購入・発送 最短3日 → 利用開始", sourceIds: ["rp-svc"] },
        { label: "カードの審査", value: "2段階。Visa・Mastercard は楽天・楽天カード、JCB・AMEX・Diners・Discover はジェーシービーが審査。結果によって使えるのが Visa・Mastercard・楽天カードだけになることがある", sourceIds: ["rp-svc"] },
        { label: "使えない業種の例", value: "タクシー・ハイヤーでは今は電子マネー決済を使えない", sourceIds: ["rp-svc"] },
        { label: "問い合わせ", value: "楽天ペイ加盟店サービスセンターは9:30〜23:00、土日祝も対応", sourceIds: ["rp-svc"] },
        { label: "対応ブランド数", value: "合計65種（2024年12月2日の発表時点）", sourceIds: ["rp-news"] },
      ],
    },
  ],
  toConfirm: [
    "最強プラン「スタンダードプラン」の月額費用の金額と、いまの適用条件：公式の発表に金額の記載なし。月額無料キャンペーンは2025年12月31日までで終わっている。",
    "「新規加盟店限定 2.20%〜」の条件：公式のサービスページに条件の記載なし。",
    "楽天銀行以外への振込手数料の額：公式は「かかる」とだけ書き、額は別ページ。",
    "楽天ペイ ターミナル導入0円キャンペーンの終わる日：開けた公式ページに期間の記載なし。",
  ],
  sources: [
    { id: "rp-svc", label: "楽天ペイ（実店舗決済）店舗決済サービス（公式）", url: "https://pay.rakuten.co.jp/business/service/", checkedDate: "2026-12-15" },
    { id: "rp-news", label: "楽天ペイメント 最強プラン開始の発表（2024年12月2日・公式）", url: "https://payment.rakuten.co.jp/news/2024120200/", checkedDate: "2026-12-15" },
    { id: "rp-term", label: "楽天ペイ ターミナル（公式）", url: "https://pay.rakuten.co.jp/business/service/terminal/", checkedDate: "2026-12-15" },
    { id: "rp-reader", label: "楽天ペイ カードリーダー（公式）", url: "https://pay.rakuten.co.jp/business/service/cardreader/", checkedDate: "2026-12-15" },
  ],
};

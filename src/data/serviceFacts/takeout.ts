import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "テイクアウトの事前注文は、月額0円で手数料だけの形と、月額を払って率を下げる形がある。",
  groups: [
    {
      title: "Airレジ オーダー モバイルオーダー 店外版（テイクアウト）",
      rows: [
        { label: "しくみ", value: "お客さんが来店前にネットで事前注文・事前決済する。お店の「事前注文サイト」を作れ、iPad でテイクアウトの注文をまとめて管理", sourceIds: ["ar-out"] },
        { label: "初期費用・月額", value: "初期導入サポート費用0円・月額固定費0円（機器の費用は別）", sourceIds: ["ar-plan", "ar-out"] },
        { label: "手数料", value: "注文手数料3%・オンライン決済手数料3.24%（税込・税抜の記載なし）", sourceIds: ["ar-plan"] },
        { label: "使えるカード", value: "Visa・Mastercard・JCB・American Express（Airペイとは別の決済サービス）", sourceIds: ["ar-out"] },
        { label: "支払い方", value: "事前決済だけ。無断キャンセルのリスクをおさえられる", sourceIds: ["ar-out"] },
        { label: "受け取り時刻", value: "お客さんが受け取りの時刻を指定できる", sourceIds: ["ar-out"] },
        { label: "振込の事務手数料", value: "お店の負担", sourceIds: ["ar-out"] },
      ],
    },
    {
      title: "Airレジ オーダー（店内の注文・参考）",
      rows: [
        { label: "モバイルオーダー 店内版＋キッチンモニター", value: "初期導入サポート費用0円・月額17,600円（税込・ハンディ1台まで）、ハンディの追加1台 月額1,650円（税込）", sourceIds: ["ar-plan"] },
        { label: "モバイルオーダー 店内版＋キッチンプリンター", value: "初期導入サポート費用110,000円（税込）・月額17,600円（税込）", sourceIds: ["ar-plan"] },
        { label: "キッチンモニターだけ", value: "初期導入サポート費用0円・月額6,600円（税込）。Airレジからの先会計注文向け", sourceIds: ["ar-plan"] },
        { label: "店内版の決まり", value: "来店登録などのため、ハンディ1台は必須", sourceIds: ["ar-plan"] },
        { label: "公式の調査", value: "「モバイルオーダーシステム導入店舗数におけるシェアNo.1（推計）」（調査時期 2026年1〜3月・調査主体 リクルート）", sourceIds: ["ar-top"] },
      ],
    },
    {
      title: "Square オンラインビジネス（事前注文サイト）",
      rows: [
        { label: "フリー", value: "月額0円・決済手数料3.6%", sourceIds: ["sq-plan"] },
        { label: "プラス", value: "月額3,375円（年1回の一括払い）／毎月払いは3,780円・決済手数料3.6%", sourceIds: ["sq-plan"] },
        { label: "プレミアム", value: "月額9,180円（年1回の一括払い）／毎月払いは10,125円・決済手数料3.3%", sourceIds: ["sq-plan"] },
        { label: "受け取り・デリバリー", value: "どのプランも店頭などでの受け取りができ、自分のお店のスタッフでのデリバリーも追加できる", sourceIds: ["sq-plan", "sq-store"] },
        { label: "有料プランの特典", value: "通常3,025円/年のカスタムドメインが無料", sourceIds: ["sq-store"] },
      ],
    },
    {
      title: "デリバリーアプリのお持ち帰り（参考）",
      rows: [
        { label: "Uber Eats のお持ち帰り", value: "手数料12%（バーチャルレストランでは使えない）", sourceIds: ["ue-price"] },
      ],
    },
  ],
  toConfirm: [
    "Airレジ オーダー店外版の注文手数料3%・決済手数料3.24%、Square の月額が税込か税抜か：公式のページに記載なし。",
    "iPad などの機器の費用：お店がすでに持っているかで変わる（公式も「別途」）。",
    "入金のタイミング：各社の決済サービスの決まりによるため、申しこみのときに確かめる。",
  ],
  sources: [
    { id: "ar-out", label: "Airレジ オーダー モバイルオーダー 店外版（公式）", url: "https://airregi.jp/order/mobileorder_outsidethestore/", checkedDate: "2026-12-15" },
    { id: "ar-plan", label: "Airレジ オーダー プラン選びガイド（公式）", url: "https://airregi.jp/order/plan_guide/", checkedDate: "2026-12-15" },
    { id: "ar-top", label: "Airレジ オーダー（公式）", url: "https://airregi.jp/order/", checkedDate: "2026-12-15" },
    { id: "sq-plan", label: "Square オンラインビジネス 料金プラン（公式）", url: "https://squareup.com/jp/ja/online-store/plans", checkedDate: "2026-12-15" },
    { id: "sq-store", label: "Square オンラインビジネス（公式）", url: "https://squareup.com/jp/ja/online-store", checkedDate: "2026-12-15" },
    { id: "ue-price", label: "Uber Eats 加盟店 料金（公式）", url: "https://merchants.ubereats.com/jp/ja/pricing/", checkedDate: "2026-12-15" },
  ],
};

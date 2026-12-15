import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "レジアプリは初期・月額・サポートとも0円（一部有料機能あり）。iPadなどの機械代は別にかかる。",
  groups: [
    {
      title: "料金",
      rows: [
        { label: "初期費用・月額費用・サポート費用", value: "0円（契約料や月ごとの利用料もかからない）", sourceIds: ["ar-cost"] },
        { label: "0円で使える範囲", value: "レジ機能を含むさまざまな機能を利用制限なく0円で使える。ただし一部に有料機能があり、Airレジ オーダー（オーダーシステム）は有料", sourceIds: ["ar-cost", "ar-top"] },
      ],
    },
    {
      title: "機械（周辺機器）",
      rows: [
        { label: "使う機械", value: "iPad または iPhone とインターネット環境", sourceIds: ["ar-top"] },
        { label: "iPad の参考価格", value: "74,800円（税込）〜", sourceIds: ["ar-cost"] },
        { label: "レシートプリンターの参考価格", value: "据え置き型46,310円（税込）〜、モバイル型26,800円（税込）〜", sourceIds: ["ar-cost"] },
        { label: "キャッシュドロアの参考価格", value: "9,020円（税込）〜", sourceIds: ["ar-cost"] },
        { label: "一式の参考価格", value: "iPad・据え置き型プリンター・ドロアを買うと合計130,680円（税込）〜（2026年7月2日時点の市場参考価格）", sourceIds: ["ar-cost"] },
        { label: "手持ちの機械", value: "対応プリンター・対応ドロアの一覧で使えるか確かめられる", sourceIds: ["ar-cost"] },
        { label: "周辺機器セット", value: "iPad ありとなしのセットがある。iPad ありはオンライン導入相談・周辺機器購入ページ・ビックカメラ店舗で扱う", sourceIds: ["ar-dev"] },
      ],
    },
    {
      title: "できること・つながるサービス",
      rows: [
        { label: "主な機能", value: "注文入力・会計・点検・精算・商品登録・販売設定・割引設定・売上管理・在庫管理・棚卸・顧客管理・店舗管理", sourceIds: ["ar-top"] },
        { label: "小売向け", value: "バーコード読み取り・在庫管理・部門打ちなど", sourceIds: ["ar-top"] },
        { label: "Airペイとつなぐ", value: "専用カードリーダー1台でカード・交通系電子マネー・QRを受けられ、会計の金額を打ち直さずにすむ", sourceIds: ["ar-top"] },
        { label: "ほかのサービス", value: "クラウド会計ソフトなどと連携できる。本部システムとの連携も始まった", sourceIds: ["ar-top"] },
        { label: "モバイルオーダー", value: "お客さんのスマホから注文できる Airレジ オーダー（有料）と一緒に使える", sourceIds: ["ar-top"] },
      ],
    },
    {
      title: "相談・キャンペーン",
      rows: [
        { label: "導入の相談", value: "全国のビックカメラ店頭などの Airレジ サービスカウンター、電話とパソコンでのオンライン相談。サポートは電話・チャット・メール", sourceIds: ["ar-cost"] },
        { label: "周辺機器セットの無償提供", value: "Airレジ オーダー（有料）を新規で申し込んだお店に、導入に必要な機器セットを無償で提供（数に限りあり・条件あり・予告なく変更や終了あり）", sourceIds: ["ar-cost"] },
      ],
    },
  ],
  toConfirm: [
    "有料機能の中身と金額：公式は「一部、有料機能がございます」とだけ書く。",
    "Airレジ オーダーの月額と、機器セット無償提供の条件・終わる日：Airレジ オーダーのページで確かめる（開いたページに記載なし）。",
    "周辺機器の値段：公式の数字は2026年7月2日時点の市場参考価格なので、買う時の値段は販売店で確かめる。",
  ],
  sources: [
    { id: "ar-top", label: "Airレジ 公式トップ", url: "https://airregi.jp/", checkedDate: "2026-12-15" },
    { id: "ar-cost", label: "Airレジ 費用（公式）", url: "https://airregi.jp/jp/cost/", checkedDate: "2026-12-15" },
    { id: "ar-dev", label: "Airレジ 周辺機器（公式）", url: "https://airregi.jp/jp/device/", checkedDate: "2026-12-15" },
  ],
};

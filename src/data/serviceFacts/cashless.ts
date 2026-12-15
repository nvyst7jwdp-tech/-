import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "2025年のキャッシュレス決済比率は58.0%（経済産業省）。カード加盟店には法律でIC対応などの義務がある。",
  groups: [
    {
      title: "国の数字・目標",
      rows: [
        { label: "2025年のキャッシュレス決済比率", value: "58.0%（162.7兆円）。2026年3月31日に経済産業省が公表", sourceIds: ["meti-ratio"] },
        { label: "内訳（キャッシュレス決済額のうち）", value: "クレジットカード82.7%（134.6兆円）、デビットカード3.4%（5.5兆円）、電子マネー3.7%（6.0兆円）、コード決済10.2%（16.6兆円）", sourceIds: ["meti-ratio"] },
        { label: "国の目標", value: "将来は国内指標で80%。中間目標は2030年までに国内指標で65%（国際比較指標で55%）", sourceIds: ["meti-ratio"] },
        { label: "指標の見直し", value: "2025年12月のとりまとめで「国内指標」に見直し。前の指標（国際比較指標）より8〜9%程度高く出る", sourceIds: ["meti-ratio"] },
        { label: "前の目標", value: "2025年までに4割程度、という政府目標は達成した", sourceIds: ["meti-ratio"] },
      ],
    },
    {
      title: "払い方のしくみ",
      rows: [
        { label: "iD", value: "クレジットカード（後払い）・デビットカード・プリペイドカードのどれにもつなげられる", sourceIds: ["id"] },
        { label: "QUICPay", value: "クレジットカード・デビットカード・プリペイドカードの3つから選べる", sourceIds: ["qp"] },
        { label: "コード決済の数え方", value: "国の数字では、カードにつないだコード決済やカードからのチャージ分はコード決済から除いて数える", sourceIds: ["meti-ratio"] },
      ],
    },
    {
      title: "制度・決まり（割賦販売法）",
      rows: [
        { label: "加盟店の義務", value: "クレジットカード番号などの適切な管理と、IC対応などによる不正利用の防止が、加盟店に義務付けられている", sourceIds: ["meti-kappu"] },
        { label: "対面のお店の不正利用防止", value: "クレジットカード・決済端末のIC化など", sourceIds: ["meti-kappu"] },
        { label: "カード番号の管理", value: "加盟店はカード情報を「非保持化」。持つ場合は「PCI DSS」に準拠", sourceIds: ["meti-kappu"] },
        { label: "カード会社側の加盟店調査", value: "加盟店契約を結ぶ会社（アクワイアラー等）は加盟店調査が義務。初期調査で管理が不十分なら契約してはいけない", sourceIds: ["meti-kappu"] },
      ],
    },
    {
      title: "手数料の税の扱い（各社の公式の表記）",
      rows: [
        { label: "クレジットカードの決済手数料", value: "非課税と表記している会社がある（例：Airペイ・楽天ペイ）", sourceIds: ["airpay", "rakuten"] },
        { label: "QRコード・交通系などの決済手数料", value: "課税（税別・税抜で表記）としている会社がある（例：Airペイは2.95%税抜＝3.24%税込）", sourceIds: ["airpay", "rakuten"] },
      ],
    },
  ],
  toConfirm: [
    "お店が使う決済サービスの手数料・入金：会社・プラン・業種で違うので、その会社の公式と契約書で確かめる（国の決まった率はない）。",
    "お店の業種のキャッシュレスの割合：国の数字は全体の平均で、業種ごとの数字は今回の公表に記載なし。",
  ],
  sources: [
    { id: "meti-ratio", label: "経済産業省「2025年のキャッシュレス決済比率を算出しました」", url: "https://www.meti.go.jp/press/2025/03/20260331006/20260331006.html", checkedDate: "2026-12-15" },
    { id: "meti-kappu", label: "経済産業省「割賦販売法（後払分野）の概要・FAQ」", url: "https://www.meti.go.jp/policy/economy/consumer/credit/kappuhanbaihoatobaraibunyanogaiyofaq.html", checkedDate: "2026-12-15" },
    { id: "id", label: "iD とは（公式）", url: "https://id-credit.com/about/", checkedDate: "2026-12-15" },
    { id: "qp", label: "QUICPay とは（公式）", url: "https://www.quicpay.jp/about/", checkedDate: "2026-12-15" },
    { id: "airpay", label: "Airペイ 公式（手数料）", url: "https://airregi.jp/payment/", checkedDate: "2026-12-15" },
    { id: "rakuten", label: "楽天ペイ（実店舗決済）店舗決済サービス（公式）", url: "https://pay.rakuten.co.jp/business/service/", checkedDate: "2026-12-15" },
  ],
};

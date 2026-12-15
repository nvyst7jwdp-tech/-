import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "auの法人携帯は小規模事業者や個人事業主も契約できる。事務手数料は3,850円（税込）。料金は2025年8月に改定。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "契約できる人", value: "企業の大きさに関わらず、小規模事業者・個人事業主も契約できる（必要書類が違う）", sourceIds: ["te"] },
        { label: "審査", value: "法人の所在地確認や担当者の在籍確認を含め、KDDIで数日間審査する", sourceIds: ["te"] },
        { label: "届くまで", value: "最終確認から発送まで約2週間前後が目安（オンライン申し込みの流れ）", sourceIds: ["te"] },
      ],
    },
    {
      title: "料金・手数料",
      rows: [
        { label: "料金改定", value: "2025年8月1日にauの料金を改定", sourceIds: ["charge", "te"] },
        { label: "使い放題MAX＋ 5G／4G", value: "データ容量無制限。月5,478円（税込。「法人割プラス」3回線以上＋auスマートバリュー適用時）", sourceIds: ["te", "charge"] },
        { label: "スマホミニプラン＋ 5G／4G", value: "1〜5GBで料金が3段階。月2,618円から（税込。「法人割プラス」3回線以上＋auスマートバリュー適用時）", sourceIds: ["te", "charge"] },
        { label: "auバリューリンクプラン", value: "データ容量無制限。月5,698円から（公式の法人向け料金一覧の表示。税込の明記はページ本文になし）", sourceIds: ["charge"] },
        { label: "法人に使えない特典", value: "「au PAY カード支払い割」は法人には適用されない。「サブスクぷらすポイント」は法人は使えない", sourceIds: ["charge"] },
        { label: "事務手数料", value: "3,850円（税込。初回請求に合算）。端末を分割にすると申し込み時の支払いはなし", sourceIds: ["te"] },
        { label: "通話のキャンペーン", value: "「トクトクプラン2」を法人契約で「通話放題」を追加すると、最大12か月「通話定額」の月額が220円割引（税込かは記載なし）", sourceIds: ["charge"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "法人の書類", value: "法人確認書類（登記簿謄本・印鑑証明書・履歴事項全部証明書など。発行3か月以内の原本）", sourceIds: ["te"] },
        { label: "法人の手続きする人", value: "本人確認書類（運転免許証・マイナンバーカードなど）と在籍が分かる書類（名刺・社員証など）。法人印か来店者のフルネームのサイン", sourceIds: ["te"] },
        { label: "個人事業主の書類", value: "代表者の本人確認書類と、屋号と代表者名がのった事業確認書類（商号登記簿謄本・公共料金の領収証・NTT東西の領収書・納税証明書など）", sourceIds: ["te"] },
        { label: "支払い", value: "クレジットカード、または口座振替（金融機関届出印と口座番号の控え）", sourceIds: ["te"] },
        { label: "番号を持ってくるとき", value: "今の会社でMNP予約番号を取る", sourceIds: ["te"] },
      ],
    },
    {
      title: "制度・決まり",
      rows: [
        { label: "法人の本人確認（法律）", value: "携帯電話不正利用防止法で、法人は名称・所在地を確かめ、契約担当者の本人確認も行う", sourceIds: ["soumu"] },
      ],
    },
  ],
  toConfirm: [
    "「法人割プラス」やauスマートバリューが使えない場合の料金（条件ごとに違う。料金プランのページで確かめる）。",
    "auひかりなどとのセット割の条件（時期・プランで変わる）。",
    "解約・契約期間の条件（今のプランの公式ページで確かめる。法人向けまとめページに記載なし）。",
  ],
  sources: [
    { id: "te", label: "au法人携帯の契約手順は？（KDDI 法人向け）", url: "https://biz.kddi.com/content/column/smb/houjin-au-tejyun/", checkedDate: "2026-12-15" },
    { id: "charge", label: "モバイル 料金プラン（KDDI 法人向け）", url: "https://biz.kddi.com/service/mobile/charge/", checkedDate: "2026-12-15" },
    { id: "soumu", label: "携帯電話不正利用防止法 Q＆A（携帯音声通信事業者向け）（総務省）", url: "https://www.soumu.go.jp/main_sosiki/joho_tsusin/d_syohi/050526_1.files/Page444.html", checkedDate: "2026-12-15" },
  ],
};

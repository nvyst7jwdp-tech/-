import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "メルペイと共通のQRで、1回の申込みでd払いも使える。月額なし、手数料は2.6%（d払いは無料キャンペーン中）。",
  groups: [
    {
      title: "料金・手数料（メルペイとの共通QR）",
      rows: [
        { label: "初期費用", value: "0円（専用端末はいらず、スマホがあれば始められる）", sourceIds: ["mp-lp"] },
        { label: "月額利用料", value: "なし。かかるのは決済ごとの手数料だけ", sourceIds: ["mp-price"] },
        { label: "d払いの加盟店手数料", value: "2.6%。2023年12月1日以降にWebで申し込んだ加盟店は、キャンペーン期間中はd払いの手数料を請求しない（終了日は決まり次第告知）", sourceIds: ["mp-lp", "mp-price"] },
        { label: "メルペイの加盟店手数料", value: "2.6%（2021年7月1日以降の利用分から。メルペイの無料キャンペーンは2021年6月30日で終了）", sourceIds: ["mp-lp", "mp-price"] },
        { label: "手数料の条件", value: "諸条件によって異なる場合がある（公式の注記）", sourceIds: ["mp-price"] },
      ],
    },
    {
      title: "入金",
      rows: [
        { label: "入金サイクル", value: "「月末締め・翌月10日入金」か「15日締め・25日入金＋月末締め・翌月10日入金」の2つから選ぶ", sourceIds: ["mp-price"] },
        { label: "入金手数料", value: "200円。1万円以上をまとめて入金するなら無料（自動おまとめ設定もある）", sourceIds: ["mp-price"] },
        { label: "少ない売上", value: "売上が200円以下なら次の入金日に自動で繰り越し", sourceIds: ["mp-price"] },
        { label: "入金日が休みのとき", value: "金融機関の休みの日なら、前の営業日に入金", sourceIds: ["mp-price"] },
      ],
    },
    {
      title: "始め方・使い方",
      rows: [
        { label: "申込み", value: "Webで最短5分（5〜10分程度）。メルペイの加盟店フォームから", sourceIds: ["mp-price"] },
        { label: "審査", value: "最短2日でメールで結果が届く。内容が足りないと追加の情報を求められることがある", sourceIds: ["mp-price"] },
        { label: "スタートキット", value: "審査のあと、説明書や店舗用ステッカーが入ったキットが届く", sourceIds: ["mp-price"] },
        { label: "払い方の形", value: "お客さんが店頭のQRを読む形と、お店のスマホ・タブレットでお客さんのQRを読む形（店舗読み取り式）から選べる", sourceIds: ["mp-lp", "mp-price"] },
        { label: "すでにメルペイ加盟店のお店", value: "今のQRのままで、d払いも使える", sourceIds: ["mp-lp"] },
      ],
    },
    {
      title: "お客さんの広がり（公式の数字）",
      rows: [
        { label: "dポイントクラブ会員", value: "約1億人（2025年3月末時点）", sourceIds: ["mp-lp"] },
        { label: "メルカリの月間利用者数", value: "2,368万人（メルカリの決算説明資料 FY2026.6 2Q より）", sourceIds: ["mp-lp"] },
      ],
    },
  ],
  toConfirm: [
    "d払い公式の加盟店ページ（ドコモ）の料金・キャンペーン：今回は開けなかった（通信の方式が合わず読み込めない）。メルペイ経由の共通QRの条件と同じかを確かめる。",
    "手数料2.6%が税込か税抜か：開けた公式ページに記載なし。",
    "d払いの無料キャンペーンの終わる日：公式は「決まり次第告知」。",
    "カードなどもまとめて受ける決済サービス経由でd払いを受ける場合の手数料：その決済会社ごとに違う。",
  ],
  sources: [
    { id: "mp-price", label: "メルペイ 加盟店向け 費用と手数料（公式。d払いとの共通QR）", url: "https://www.merpay.com/merchant/price/", checkedDate: "2026-12-15" },
    { id: "mp-lp", label: "メルペイ・d払い 加盟店募集ページ（公式）", url: "https://www.merpay.com/merchant/lp/", checkedDate: "2026-12-15" },
  ],
};

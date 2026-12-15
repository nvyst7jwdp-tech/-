import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "加盟の費用は0円。手数料は2.6%（税別）。月1回か月2回の入金なら入金手数料は無料。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "加盟店に入る費用", value: "かからない", sourceIds: ["au-faq"] },
        { label: "決済手数料", value: "2.6%（税別）。取引金額×2.6%に消費税10%を足した額（1円未満切り捨て）", sourceIds: ["au-faq", "au-top"] },
        { label: "計算の例（公式）", value: "取引1,000円 → 手数料26円＋消費税2円 → 入金972円", sourceIds: ["au-faq"] },
        { label: "au PAY グロースパック クーポン", value: "月額500円（税込550円）＋お客さんのクーポン利用1回ごとに20円（税込22円）。新規申込みは初月の月額が無料（申込日からその月の末日まで）", sourceIds: ["au-top"] },
      ],
    },
    {
      title: "入金",
      rows: [
        { label: "入金サイクル", value: "月1回（末日締め・翌月末日払い）か、月2回（15日締め・翌月15日払い／末日締め・翌月末日払い）", sourceIds: ["au-faq", "au-top"] },
        { label: "入金手数料", value: "月1回・月2回なら無料（どの金融機関でも）", sourceIds: ["au-faq", "au-top"] },
        { label: "少ない入金", value: "月1回・月2回で1回の入金が10,000円に満たないときは次回に繰り越し", sourceIds: ["au-faq"] },
        { label: "早期振込サービス", value: "売上が設定額（10,000円か30,000円）を超えると最短翌々営業日に入金。入金ごとに210円（税込）の事務手数料がかかる決まりだが、有料化の開始時期は当面未定（開始の6か月前に告知）", sourceIds: ["au-faq"] },
        { label: "早期振込の上限（2025年4月1日から）", value: "早期振込は月ごとの累計100万円まで。超えた分は月末締め・翌々営業日に振込", sourceIds: ["au-faq"] },
      ],
    },
    {
      title: "始め方・審査",
      rows: [
        { label: "使い始めまで", value: "申込みに不備がなければ、審査完了後7〜10日前後で au PAY 導入ツールが届く", sourceIds: ["au-faq"] },
        { label: "アプリの「使えるお店」への掲載", value: "利用開始の設定依頼メールが届いてから7日後", sourceIds: ["au-faq"] },
        { label: "審査", value: "審査の内容・結果の理由は答えられない（公式）", sourceIds: ["au-faq"] },
        { label: "WeChat Pay・Alipay も同時に申し込む場合", value: "通帳（表紙）、法人は登記簿謄本（3か月以内）、個人は営業許可書などのうち1点、店舗内と外観の写真（各1枚・1か月以内に撮影）が追加で必要", sourceIds: ["au-top"] },
      ],
    },
    {
      title: "使い方の決まり",
      rows: [
        { label: "お客さんの支払い上限", value: "1回30万円、1人1日50万円、1か月200万円", sourceIds: ["au-faq"] },
        { label: "返金できる期間", value: "決済した日（当日を含む）から90日前までの取引", sourceIds: ["au-faq"] },
        { label: "解約", value: "管理サイトから。解約希望月は当月を含む3か月の月末から選ぶ。一度解約すると取り消せない", sourceIds: ["au-faq"] },
        { label: "会員数", value: "3,000万人超（2022年6月末時点・公式の表記）", sourceIds: ["au-faq"] },
      ],
    },
  ],
  notes: [
    { text: "公式の紹介ページには「2022年9月30日まで手数料0%」「2021年7月31日まで0円」など、終わった古いキャンペーンの注記が残っている。いまの手数料は2.6%（税別）。", sourceIds: ["au-top"] },
  ],
  toConfirm: [
    "カード・電子マネーも1台で受けたい場合の手段：au PAY の加盟店ページはコード決済だけの案内なので、ほかの決済サービス経由の条件は各社で確かめる。",
    "早期振込の事務手数料（210円）がいつ有料になるか：公式は「当面未定」。",
  ],
  sources: [
    { id: "au-top", label: "au PAY 加盟店向け（公式）", url: "https://biz.aupay.wallet.auone.jp/", checkedDate: "2026-12-15" },
    { id: "au-faq", label: "au PAY 加盟店向け よくあるご質問（公式）", url: "https://biz.aupay.wallet.auone.jp/faq/", checkedDate: "2026-12-15" },
  ],
};

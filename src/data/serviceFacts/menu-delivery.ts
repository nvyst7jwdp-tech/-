import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "menu は2026年9月30日でサービスを終える予定と発表された。いまは新しく出店をすすめられない。",
  groups: [
    {
      title: "いまの状況",
      rows: [
        { label: "発表", value: "KDDI が「フードデリバリーサービス『menu』の提供終了およびmenu株式会社の解散・清算について」を発表（2026年8月19日）", sourceIds: ["kddi-end"] },
        { label: "サービス終了", value: "2026年9月30日（発表時点の予定）", sourceIds: ["kddi-end"] },
        { label: "そのあと", value: "サービス終了後に menu株式会社を解散・清算する予定", sourceIds: ["kddi-end"] },
        { label: "2026年11月6日時点", value: "KDDI の決算説明資料で「2026年9月30日サービス終了（清算手続き中）」", sourceIds: ["kddi-ir"] },
        { label: "終える理由（公式の説明）", value: "フードデリバリー市場の競争環境の変化や今後の事業見通しを総合的に検討し、経営資源の最適配分の観点から", sourceIds: ["kddi-end"] },
      ],
    },
    {
      title: "会社・しくみ（終わる前）",
      rows: [
        { label: "運営会社", value: "menu株式会社（東京都新宿区）", sourceIds: ["kddi-end"] },
        { label: "事業の中身", value: "フードデリバリー＆テイクアウトアプリ「menu」の運営", sourceIds: ["kddi-end"] },
        { label: "運営の体制", value: "KDDI とレアゾン・ホールディングスの共同運営。終了の手続きのため KDDI がレアゾンの持つ全株式を取得し完全子会社にする方針（取得完了は2026年8月31日の予定）", sourceIds: ["kddi-end"] },
        { label: "お店・配送員への対応", value: "お客さま・加盟店さま・配送員さまへの対応を、影響を考えながら順に進めると案内", sourceIds: ["kddi-end"] },
      ],
    },
  ],
  notes: [
    { text: "お店で「menu は？」と聞かれたら、2026年9月30日で終わる予定と発表されたことを伝え、続いているデリバリーアプリの公式の案内を一緒に見る。", sourceIds: ["kddi-end"] },
  ],
  toConfirm: [
    "menu を使っていたお店の精算・端末などの手続き：menu の公式サイト（service.menu.inc）を開けず、お店向けの案内を確かめられなかった。お店に届いた案内で確かめる。",
    "終わる前の手数料や料金：公式サイトを開けず確かめられなかった（もう新しく申しこめないため、研修で数字は使わない）。",
  ],
  sources: [
    { id: "kddi-end", label: "「menu」の提供終了および menu株式会社の解散・清算について（KDDI ニュースルーム・公式）", url: "https://newsroom.kddi.com/news/detail/kddi_nr_s-75_4679.html", checkedDate: "2026-12-15" },
    { id: "kddi-ir", label: "KDDI 2027年3月期 2Q 決算説明資料（2026年11月6日・公式）", url: "https://newsroom.kddi.com/ir-news/assets/2026/kddi_ir-1251_4778/kddi_261106_main_X5IBau.pdf", checkedDate: "2026-12-15" },
  ],
};

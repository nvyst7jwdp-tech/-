import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "Wolt は2026年3月4日で日本でのサービスを終えた。いまは新しく出店をすすめられない。",
  groups: [
    {
      title: "いまの状況",
      rows: [
        { label: "日本でのサービス", value: "終了。運営会社が「日本におけるサービスの終了について」を発表（2026年2月25日）", sourceIds: ["wolt-end"] },
        { label: "使えた最後の日", value: "2026年3月4日まで通常どおり利用できると案内", sourceIds: ["wolt-end"] },
        { label: "終える理由（公式の説明）", value: "国際事業ポートフォリオ全体の見直しの一環", sourceIds: ["wolt-end"] },
        { label: "公式サイトの国の一覧", value: "Wolt の公式サイトの「国を選ぶ」一覧に日本はない（2026年12月15日に確認）", sourceIds: ["wolt-top"] },
        { label: "日本向けのページ", value: "日本向けのページ（wolt.com/ja/jpn）は開けず、エラーのページになる（2026年12月15日に確認）", sourceIds: ["wolt-top"] },
      ],
    },
    {
      title: "会社・成り立ち",
      rows: [
        { label: "始まった国・年", value: "2014年にフィンランド・ヘルシンキでサービス開始", sourceIds: ["wolt-tokyo"] },
        { label: "日本で始めた時期", value: "2020年3月に広島から。札幌・仙台と広げ、東京は2020年10月22日から", sourceIds: ["wolt-tokyo"] },
        { label: "日本の運営会社", value: "Wolt Japan株式会社", sourceIds: ["wolt-tokyo"] },
      ],
    },
    {
      title: "終わる前の取り組み（参考）",
      rows: [
        { label: "店頭と同じ値段", value: "「デリバリーなのに店頭価格」として、Wolt での値段を店頭と同じにするお店があった（例：大戸屋75店舗・2026年2月4日から）", sourceIds: ["wolt-about"] },
        { label: "ほかの国のしくみ（参考）", value: "公式サイト（英語）では、加盟の費用はなく、いつでもやめられ、売れたときに Wolt が受け取る形と案内（日本ではもう使えない）", sourceIds: ["wolt-top"] },
      ],
    },
  ],
  notes: [
    { text: "お店で「Wolt は？」と聞かれたら、日本では終わったことを伝え、続いているデリバリーアプリ（出前館・Uber Eats・Rocket Now など）の公式の案内を一緒に見る。", sourceIds: ["wolt-end"] },
  ],
  toConfirm: [
    "Wolt を使っていたお店の売上の精算・端末の返却などの手続き：お店向けの終了の案内は公式の公開ページで確かめられなかったため、お店に届いた案内で確かめる。",
  ],
  sources: [
    { id: "wolt-end", label: "Wolt の日本におけるサービスの終了について（Wolt ニュースルーム・公式）", url: "https://press.wolt.com/ja-JP/262095-wolt/", checkedDate: "2026-12-15" },
    { id: "wolt-about", label: "Wolt について（Wolt ニュースルーム・公式）", url: "https://press.wolt.com/ja-JP/about/", checkedDate: "2026-12-15" },
    { id: "wolt-top", label: "Wolt 公式サイト（英語）", url: "https://wolt.com/", checkedDate: "2026-12-15" },
    { id: "wolt-tokyo", label: "Wolt 東京でのサービス開始（Wolt Japan の発表・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000008.000051508.html", checkedDate: "2026-12-15" },
  ],
};

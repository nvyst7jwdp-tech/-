import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "タウンワークはいま Indeed PLUS の連携サイト。有料広告はクリック課金で3,000円から使える。",
  groups: [
    {
      title: "料金・費用",
      rows: [
        { label: "課金の形", value: "Indeed PLUS のクリック課金。求人がクリックされた分しか費用はかからない", sourceIds: ["tw-price"] },
        { label: "始められる金額", value: "求人の有料広告掲載は3,000円から（税込・税抜の記載なし）", sourceIds: ["tw-price"] },
        { label: "予算の上限", value: "自分で上限を決められ、想定以上の費用はかからない", sourceIds: ["tw-price"] },
        { label: "止めるとき", value: "いつでも止められ、その時点までの費用だけ。使った金額はいつでも確かめられる", sourceIds: ["tw-price"] },
        { label: "予算の単位", value: "求人ごとに予算を決められる", sourceIds: ["tw-gate"] },
      ],
    },
    {
      title: "しくみ・載り方",
      rows: [
        { label: "タウンワークの位置づけ", value: "Indeed PLUS の連携求人サイトの1つ", sourceIds: ["tw-price"] },
        { label: "投稿のしかた", value: "タウンワークへの投稿は Indeed PLUS 連携の採用管理（ATS）から。Airワーク 採用管理はその1つ", sourceIds: ["tw-price"] },
        { label: "どこに載るか", value: "連携サイトの中から、Indeed がその求人に合うと判断したサイトに自動で載る。1つのサイトだけに載ることもあり、タウンワークに必ず載るとは限らない", sourceIds: ["tw-price"] },
        { label: "届く範囲（公式の案内）", value: "「国内主要求人サイト利用者の最大約7割」（出典：ヴァリューズ シェア調査 2024年6月）", sourceIds: ["tw-price"] },
        { label: "審査", value: "求人は審査に通ったときだけ公開", sourceIds: ["tw-gate"] },
        { label: "決まり", value: "Indeed PLUS を使うときは Indeed の利用規約・掲載基準・使用制限が適用される", sourceIds: ["tw-price"] },
      ],
    },
    {
      title: "始め方・相談",
      rows: [
        { label: "流れ", value: "問い合わせ → ヒアリング（採用の悩み）→ 求人作成・公開のサポート → 応募管理・採用", sourceIds: ["tw-gate"] },
        { label: "求人の作り方", value: "Airワーク 採用管理で作れる。困ったときは無料で相談・サポート", sourceIds: ["tw-price"] },
        { label: "問い合わせ", value: "フォームで24時間受付", sourceIds: ["tw-price"] },
        { label: "前に載せたことがあるお店", value: "過去にタウンワークに載せたことがあるお客さまは、担当の代理店に問い合わせる", sourceIds: ["tw-price"] },
      ],
    },
    {
      title: "運営会社",
      rows: [
        { label: "提供会社", value: "2025年4月1日から株式会社リクルートから Indeed Japan株式会社に変わった", sourceIds: ["rc-change"] },
        { label: "同じく Indeed Japan に移ったもの", value: "リクナビNEXT・とらばーゆ・はたらいく・フロム・エー ナビ・Airワーク 採用管理 など", sourceIds: ["rc-change"] },
      ],
    },
  ],
  toConfirm: [
    "1クリックの値段：公式に記載なし（Indeed PLUS の予算と市場で変わる）。",
    "3,000円が税込か税抜か：公式のページに記載なし。",
    "初期費用：公式は「初期費用の問い合わせ」としていて金額の記載なし。",
  ],
  sources: [
    { id: "tw-price", label: "タウンワーク 料金の仕組み（公式）", url: "https://townwork.net/assets/twc/jobpost/price/index.html", checkedDate: "2026-12-15" },
    { id: "tw-gate", label: "タウンワークに求人広告の掲載をご検討中の方へ（公式）", url: "https://townwork.net/assets/twc/jobpost/gatepage/index.html", checkedDate: "2026-12-15" },
    { id: "rc-change", label: "2025年4月1日より提供会社が変更となるサービス（リクルート・公式）", url: "https://www.recruit.co.jp/privacy/notice/250303_list/", checkedDate: "2026-12-15" },
  ],
};

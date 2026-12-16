import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "マップの並びは「関連性・距離・知名度」で決まり、お金では上がらない。管理は無料のビジネスプロフィールで行う。",
  groups: [
    {
      title: "しくみ（マップと検索に出るお店の情報）",
      rows: [
        { label: "管理の道具", value: "Google ビジネス プロフィールで、マップと検索でのお店の見え方を無料で管理できる", sourceIds: ["start"] },
        { label: "情報の出どころ", value: "Google は、利用者からの報告や使用許諾を受けた情報など、いろいろな情報源でプロフィールを更新する（オーナーでなくても情報が出ることがある）", sourceIds: ["start"] },
        { label: "オーナー確認", value: "お店の情報を直したりお客さんとやり取りしたりするには、オーナー確認が必要。審査は5営業日ほど", sourceIds: ["verify"] },
        { label: "使えるお店", value: "営業時間中にお客さんと対面でやり取りするお店。ネットだけのお店は対象外", sourceIds: ["start"] },
      ],
    },
    {
      title: "並び順（ローカル検索）のしくみ",
      rows: [
        { label: "お金と順位", value: "Google はランキングを上げるための依頼やお金の受け取りには一切応じていない。仕組みの細かいところは公開していない", sourceIds: ["rank"] },
        { label: "関連性", value: "探した言葉とプロフィールがどれだけ合うか。お店の情報をくわしく正しく入れると高めやすい", sourceIds: ["rank"] },
        { label: "距離", value: "探している人からお店までの距離", sourceIds: ["rank"] },
        { label: "知名度", value: "どれだけ広く知られているか。お店にリンクしているサイトの数やクチコミの数なども使う。クチコミが多く評価が高いと順位が高くなる", sourceIds: ["rank"] },
        { label: "公式のヒント", value: "オーナー確認・住所と営業時間（特別営業時間も）・業種・駐車場や Wi-Fi などの情報を入れる・クチコミに返信・写真と動画を足す", sourceIds: ["rank"] },
      ],
    },
    {
      title: "クチコミの決まり（Google のポリシー）",
      rows: [
        { label: "見返りの禁止", value: "クチコミを書いてもらう・変えてもらう・悪いクチコミを消してもらうかわりに、お金・割引・無料の商品などを出すのは禁止（違反のクチコミは消される）", sourceIds: ["policy", "reviews"] },
        { label: "選んで頼むのは禁止", value: "よいクチコミだけを選んで頼む・悪いクチコミを書かせないようにするのは禁止", sourceIds: ["policy"] },
        { label: "頼み方", value: "見返りなしで、実際の体験のクチコミを頼むのはよい。リンクや QR コードで頼める", sourceIds: ["policy", "reviews"] },
        { label: "悪いクチコミ", value: "ポリシー違反と思うものは報告できる。返信では個人情報を出さず、誠実に、必要なら謝る（公式のヒント）", sourceIds: ["reviews"] },
      ],
    },
    {
      title: "制度・決まり（国のルール）",
      rows: [
        { label: "ステルスマーケティング規制", value: "令和5年10月1日から、広告なのに広告と分からない表示は景品表示法違反。対象はお店（広告主）", sourceIds: ["caa"] },
        { label: "星の数を指定する依頼", value: "「星5を付ける」ことを条件にした口コミは、お店の表示（広告）に当たり、広告と分かるようにしないと違反（消費者庁Q&A）", sourceIds: ["caa-faq"] },
        { label: "法律とGoogleの決まり", value: "割引つきの口コミ依頼は、法律ではふつう違反にならない場合でも、Google の決まりでは禁止", sourceIds: ["caa-faq", "policy"] },
      ],
    },
    {
      title: "店名の決まり",
      rows: [
        { label: "店名", value: "看板などで使っている本当の店名にする。宣伝文句・店舗コード・営業時間などを店名に足すと、プロフィールが止められることがある", sourceIds: ["guidelines"] },
        { label: "営業時間", value: "ふだんの営業時間を入れ、祝日や特別な日は特別営業時間で設定する", sourceIds: ["guidelines"] },
      ],
    },
  ],
  toConfirm: [
    "MEO対策の代行会社の料金・効果：Google の公式ではない。Google は順位のためのお金を受け取らないので、「お金を払えば上がる」と言う業者には注意。",
    "このお店のプロフィールが今どうなっているか（オーナー確認ずみか・営業時間が正しいか）：実際にマップで開いて確かめる。",
  ],
  sources: [
    { id: "start", label: "Google ビジネス プロフィールのスタートガイド（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/7039811?hl=ja", checkedDate: "2026-12-15" },
    { id: "verify", label: "Google でビジネスのオーナー確認を行う（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/7107242?hl=ja", checkedDate: "2026-12-15" },
    { id: "rank", label: "Google のローカル検索結果のランキングを改善するヒント（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/7091?hl=ja", checkedDate: "2026-12-15" },
    { id: "policy", label: "マップユーザーの投稿コンテンツに関するポリシー（Google 公式）", url: "https://support.google.com/contributionpolicy/answer/7400114?hl=ja", checkedDate: "2026-12-15" },
    { id: "reviews", label: "クチコミを増やすためのヒント（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/3474122?hl=ja", checkedDate: "2026-12-15" },
    { id: "guidelines", label: "Google に掲載するビジネス情報のガイドライン（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/3038177?hl=ja", checkedDate: "2026-12-15" },
    { id: "caa", label: "令和5年10月1日からステルスマーケティングは景品表示法違反となります（消費者庁）", url: "https://www.caa.go.jp/policies/policy/representation/fair_labeling/stealth_marketing/", checkedDate: "2026-12-15" },
    { id: "caa-faq", label: "ステルスマーケティングに関するQ&A（消費者庁）", url: "https://www.caa.go.jp/policies/policy/representation/fair_labeling/faq/stealth_marketing/", checkedDate: "2026-12-15" },
  ],
};

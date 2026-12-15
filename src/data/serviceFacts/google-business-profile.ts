import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "無料。オーナー確認をすると、マップと検索に出るお店の情報を自分で直し、クチコミに返信できる。",
  groups: [
    {
      title: "料金・使える条件",
      rows: [
        { label: "料金", value: "無料。マップと検索でお店をどう見せるかを無料で管理できる", sourceIds: ["start"] },
        { label: "使えるお店", value: "営業時間中にお客さんと対面でやり取りするお店（実店舗・出張型）。ネットだけのお店は対象外", sourceIds: ["start"] },
        { label: "必要なもの", value: "Google アカウント（Gmail でも、ほかのメールアドレスでも作れる）", sourceIds: ["start", "verify"] },
        { label: "広告", value: "もっと広く見せたいときは、位置情報を使った広告（Google 広告）を別に使うこともできる（有料）", sourceIds: ["start"] },
      ],
    },
    {
      title: "始め方・オーナー確認",
      rows: [
        { label: "オーナー確認がいる理由", value: "お店の名前・営業時間などを直したり、お客さんとやり取りしたりするには、オーナー確認が必要", sourceIds: ["verify"] },
        { label: "確認の方法", value: "電話・SMS・メール・ライブビデオ通話・動画の録画・ハガキなど。使える方法は Google が自動で決め、変えられない", sourceIds: ["verify"] },
        { label: "電話で確認するとき", value: "お店の電話で直接出られること（自動音声の IVR ではコードを受け取れない）", sourceIds: ["verify"] },
        { label: "ビデオ通話で確認するとき", value: "営業時間内だけ。お店の場所（外の目印・看板）と、お店の人であること（レジ・厨房・鍵を開ける様子など）を映して見せる", sourceIds: ["verify"] },
        { label: "ハガキで確認するとき", value: "コードはふつう14日以内に届く。コードの有効期限は30日。待っている間に店名・住所・業種を変えたり、新しいコードを頼んだりしない", sourceIds: ["verify"] },
        { label: "審査の日数", value: "手続きのあと、審査に5営業日ほどかかる（もっと長くかかることもまれにある）", sourceIds: ["verify"] },
        { label: "すでにほかの人が確認していたら", value: "オーナー権限をリクエストできる", sourceIds: ["start"] },
        { label: "管理者を増やす", value: "オーナー確認のあと、ほかのオーナー・管理者や代行の会社を追加できる", sourceIds: ["start", "verify"] },
      ],
    },
    {
      title: "できること",
      rows: [
        { label: "お店の情報", value: "営業時間・ウェブサイト・電話番号・住所を、マップと検索に出す情報として直せる", sourceIds: ["start"] },
        { label: "特別営業時間", value: "祝日や特別な日だけの営業時間を設定できる", sourceIds: ["guidelines", "rank"] },
        { label: "写真・動画", value: "お店・商品・サービスの写真と動画を載せられる", sourceIds: ["start"] },
        { label: "クチコミ", value: "クチコミを集めて返信できる。リンクや QR コードでお客さんにクチコミを頼める", sourceIds: ["start", "reviews"] },
        { label: "リンク", value: "ウェブサイト・SNS・予約のリンクへお客さんを案内できる", sourceIds: ["start"] },
        { label: "閉店したとき", value: "Google アカウントからお店のプロフィールを削除する手順がある", sourceIds: ["start"] },
      ],
    },
    {
      title: "決まり（ガイドライン・ポリシー）",
      rows: [
        { label: "店名", value: "看板などでいつも使っている本当の店名にする。宣伝文句・店舗コードなどを足すと、プロフィールが止められることがある", sourceIds: ["guidelines"] },
        { label: "見返りつきのクチコミ", value: "クチコミの投稿・書きかえ・悪いクチコミの削除と引きかえに、お金・割引・無料の商品などを出すのは禁止", sourceIds: ["policy", "reviews"] },
        { label: "よいクチコミだけ頼む", value: "よいクチコミだけを選んで頼むことや、悪いクチコミを書かせないようにすることは禁止", sourceIds: ["policy"] },
        { label: "その場で書かせる", value: "その場で評価やクチコミを書くよう求めたり、決まった内容を書くよう頼んだりするのは禁止", sourceIds: ["policy"] },
        { label: "見返りなしで頼む", value: "見返りを出さず、内容に口を出さずに、実際の体験のクチコミを頼むのはよい", sourceIds: ["policy"] },
        { label: "決まりに反するクチコミ", value: "お店からポリシー違反として報告できる", sourceIds: ["reviews"] },
      ],
    },
    {
      title: "並び順のしくみ",
      rows: [
        { label: "お金と順位", value: "Google はランキングを上げるための依頼やお金の受け取りには一切応じていない", sourceIds: ["rank"] },
        { label: "並び順の決まり方", value: "主に「関連性」（探した言葉と合うか）・「距離」・「知名度」（リンクの数やクチコミの数など）で決まる", sourceIds: ["rank"] },
        { label: "見つけてもらう工夫（公式のヒント）", value: "オーナー確認をする・情報を正確にたくさん入れる・クチコミに返信する・写真や動画を足す", sourceIds: ["rank"] },
      ],
    },
  ],
  toConfirm: [
    "このお店で使えるオーナー確認の方法：業種・地域・営業時間で変わり、Google が自動で決めるので、実際の画面で確かめる。",
    "MEO の代行会社の料金：Google の公式ではなく各社の見積。Google は順位のためのお金を受け取らないので、「お金で順位が上がる」と言う業者に注意。",
  ],
  sources: [
    { id: "start", label: "Google ビジネス プロフィールのスタートガイド（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/7039811?hl=ja", checkedDate: "2026-12-15" },
    { id: "verify", label: "Google でビジネスのオーナー確認を行う（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/7107242?hl=ja", checkedDate: "2026-12-15" },
    { id: "guidelines", label: "Google に掲載するビジネス情報のガイドライン（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/3038177?hl=ja", checkedDate: "2026-12-15" },
    { id: "policy", label: "マップユーザーの投稿コンテンツに関するポリシー：禁止または制限されているコンテンツ（Google 公式）", url: "https://support.google.com/contributionpolicy/answer/7400114?hl=ja", checkedDate: "2026-12-15" },
    { id: "reviews", label: "クチコミを増やすためのヒント（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/3474122?hl=ja", checkedDate: "2026-12-15" },
    { id: "rank", label: "Google のローカル検索結果のランキングを改善するヒント（Google 公式ヘルプ）", url: "https://support.google.com/business/answer/7091?hl=ja", checkedDate: "2026-12-15" },
  ],
};

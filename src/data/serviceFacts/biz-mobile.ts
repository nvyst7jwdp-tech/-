import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "法人携帯は会社名義で契約し、法人の名称・所在地の確認と担当者の本人確認がいる。個人事業主の扱いは会社ごとに違う。",
  groups: [
    {
      title: "制度・決まり",
      rows: [
        { label: "法律", value: "携帯電話不正利用防止法（携帯音声通信事業者による契約者等の本人確認等…に関する法律）", sourceIds: ["soumu"] },
        { label: "確かめること", value: "個人は氏名・住居・生年月日、法人は名称・所在地を確かめる", sourceIds: ["soumu"] },
        { label: "担当者の確認", value: "法人と契約するときは、契約担当者の本人確認も一緒に行う", sourceIds: ["soumu"] },
        { label: "2026年4月1日からの変更", value: "法人の本人確認書類の写しを送る方法は廃止。名称・所在地の申告と登記情報・公表事項の確認による方法ができた", sourceIds: ["soumu"] },
        { label: "国・自治体など", value: "登記事項証明書のような証明書がないため、契約担当者の本人確認だけでよい", sourceIds: ["soumu"] },
      ],
    },
    {
      title: "始め方・必要なもの（大手3社の例）",
      rows: [
        { label: "法人の書類", value: "登記事項証明書（登記簿謄本）か印鑑証明書。発行3か月以内の原本（ドコモ・au・楽天モバイル）", sourceIds: ["dcdocs", "aute", "rmver"] },
        { label: "担当者の書類", value: "本人確認書類（運転免許証・マイナンバーカードなど）と、在籍が分かるもの（名刺・社員証など。ドコモは委任状も可）", sourceIds: ["dcdocs", "aute", "rmon"] },
        { label: "個人事業主（au）", value: "代表者の本人確認書類と、屋号と代表者名がのった事業確認書類（公共料金の領収証・納税証明書など）で契約できる", sourceIds: ["aute"] },
        { label: "個人事業主（ドコモ）", value: "法人番号のない個人事業主は法人専用プランに申し込めず、個人名義の契約になる", sourceIds: ["dcplan"] },
        { label: "開業届（楽天モバイル）", value: "開業届だけでの契約はしていない。Web申し込みの対象は登記済みの法人か官公庁", sourceIds: ["rmwarn", "rmon"] },
        { label: "番号を持ってくるとき", value: "今の会社でMNP予約番号を取る", sourceIds: ["aute"] },
      ],
    },
    {
      title: "料金・手数料（税込・例）",
      rows: [
        { label: "契約事務手数料", value: "ドコモ 1回線4,950円（NTTドコモビジネスオンラインショップなら無料）、au 3,850円", sourceIds: ["dcdocs", "aute"] },
        { label: "ドコモBiz かけ放題", value: "2GB。ビジネスメンバーズ割適用で月3,278円", sourceIds: ["dcplan"] },
        { label: "auの例", value: "使い放題MAX＋ 月5,478円、スマホミニプラン＋ 月2,618円から（法人割プラス3回線以上＋auスマートバリュー適用時）", sourceIds: ["aute"] },
        { label: "楽天モバイルの例", value: "音声＋データ3GB 月2,178円〜音声＋データ無制限 月3,278円。Rakuten Link Officeで国内通話無料", sourceIds: ["rmfee"] },
      ],
    },
    {
      title: "使える条件・対象",
      rows: [
        { label: "台数", value: "ドコモは1台から契約できる", sourceIds: ["dcplan"] },
        { label: "小規模の会社", value: "auは小規模事業者・個人事業主も契約できる", sourceIds: ["aute"] },
        { label: "審査", value: "所在地や担当者の在籍の確認を含めて数日かかる（auの例）", sourceIds: ["aute"] },
      ],
    },
  ],
  toConfirm: [
    "お店が法人か個人事業主か、法人番号があるか（会社ごとに契約の形が変わる）。",
    "ソフトバンクの法人携帯の条件（勉強タブの資料で確かめる。ここでは調べていない）。",
    "割引の条件（回線数・光回線とのセットなど、会社とプランで違う）。",
  ],
  sources: [
    { id: "soumu", label: "携帯電話不正利用防止法 Q＆A（携帯音声通信事業者向け）（総務省）", url: "https://www.soumu.go.jp/main_sosiki/joho_tsusin/d_syohi/050526_1.files/Page444.html", checkedDate: "2026-12-15" },
    { id: "dcdocs", label: "法人名義における新規契約のお手続き（NTTドコモビジネス）", url: "https://support.ntt.com/business/f/detail/documentverifying/", checkedDate: "2026-12-15" },
    { id: "dcplan", label: "法人専用料金プラン（ドコモBiz）（NTTドコモビジネスオンラインショップ）", url: "https://www.onlineshop.docomobusiness.ntt.com/service/mobile/plan-biz", checkedDate: "2026-12-15" },
    { id: "aute", label: "au法人携帯の契約手順は？（KDDI 法人向け）", url: "https://biz.kddi.com/content/column/smb/houjin-au-tejyun/", checkedDate: "2026-12-15" },
    { id: "rmfee", label: "法人携帯・法人スマホの料金プラン（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/fee/", checkedDate: "2026-12-15" },
    { id: "rmon", label: "お見積もり・お申し込み（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/onboarding/", checkedDate: "2026-12-15" },
    { id: "rmver", label: "確認書類（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/support/application/verification/guide-verify/", checkedDate: "2026-12-15" },
    { id: "rmwarn", label: "当社サービスを装う契約締結の勧誘にご注意ください（楽天モバイル 法人）", url: "https://business.mobile.rakuten.co.jp/information/details/2024/1218/001/", checkedDate: "2026-12-15" },
  ],
};

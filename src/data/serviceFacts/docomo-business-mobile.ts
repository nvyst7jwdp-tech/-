import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "ドコモの法人携帯は1台から契約できる。法人専用の「ドコモBiz」プランがあり、法人番号のない個人事業主は個人名義になる。",
  groups: [
    {
      title: "使える条件・対象",
      rows: [
        { label: "台数", value: "1台から契約できる。台数に関わらず申し込める", sourceIds: ["plan"] },
        { label: "個人事業主", value: "法人番号のない個人事業主は法人専用プランに申し込めない。開業届を出していても種別番号「04」なら個人名義の契約（ドコモオンラインショップから）", sourceIds: ["plan"] },
        { label: "提供の形", value: "モバイルサービスは株式会社NTTドコモが提供元。NTTドコモビジネス株式会社が代理として販売", sourceIds: ["plan"] },
      ],
    },
    {
      title: "料金・手数料（ドコモBiz・税込）",
      rows: [
        { label: "ドコモBiz かけ放題", value: "2GB。基本料3,553円、ビジネスメンバーズ割（275円引き）適用で3,278円。国内通話かけ放題つき", sourceIds: ["plan"] },
        { label: "ドコモBiz データ無制限（割引前）", value: "〜1GB 5,313円、1〜3GB 6,413円、無制限 8,063円", sourceIds: ["plan"] },
        { label: "データ無制限の割引", value: "ビジネスメンバーズ割275円、みんなドコモ割1,210円、ドコモ光セット割／home 5Gセット割1,210円、長期利用割（20年以上220円・10年以上110円）、社員割（6回線以上）275円", sourceIds: ["plan"] },
        { label: "データ無制限の通話料", value: "30秒22円。かけ放題オプション＋1,980円、5分通話無料オプション＋880円", sourceIds: ["plan"] },
        { label: "国際ローミング", value: "データ無制限は30GBまで追加料金なし（200以上の国・地域）", sourceIds: ["plan"] },
        { label: "契約事務手数料", value: "1回線4,950円。NTTドコモビジネスオンラインショップで手続きを終えれば無料", sourceIds: ["docs", "plan"] },
        { label: "ビジネスメンバーズ割", value: "月末時点でドコモビジネスメンバーズに入っていれば自動で割引。申し込み不要", sourceIds: ["plan"] },
      ],
    },
    {
      title: "始め方・必要なもの（法人名義）",
      rows: [
        { label: "法人の確認書類", value: "登記簿謄（抄）本（現在（履歴）事項証明書）か印鑑証明書。発行3か月以内の原本", sourceIds: ["docs"] },
        { label: "来店者の本人確認書類", value: "運転免許証かマイナンバーカード（ほかは補助書類が必要）。原本", sourceIds: ["docs"] },
        { label: "法人との関係が分かるもの", value: "社員証・名刺・代表者からの委任状のどれか（原本）", sourceIds: ["docs"] },
        { label: "支払いの手続き", value: "法人名義のクレジットカード・キャッシュカード・預金通帳と印鑑のどれか", sourceIds: ["docs"] },
        { label: "申し込み先", value: "ドコモショップ、ドコモの法人営業、NTTドコモビジネスオンラインショップ（24時間受付）", sourceIds: ["docs"] },
      ],
    },
    {
      title: "制度・決まり",
      rows: [
        { label: "法人の本人確認（法律）", value: "携帯電話不正利用防止法で、法人は名称・所在地を確かめ、契約担当者の本人確認も行う", sourceIds: ["soumu"] },
        { label: "2026年4月からの変更", value: "法人の本人確認書類の写しを送る方法は廃止。名称・所在地の申告と登記情報・公表事項の確認による方法が新しくできた", sourceIds: ["soumu"] },
      ],
    },
  ],
  toConfirm: [
    "お店の回線数で使える割引（みんなドコモ割・社員割などは条件と回線数で違う）。",
    "機種代金とキャンペーン（時期で変わる）。",
    "今の個人契約の番号を法人名義に移す手続き（公式の法人向けページに詳しい記載なし）。",
  ],
  sources: [
    { id: "plan", label: "法人専用料金プラン（ドコモBiz）（NTTドコモビジネスオンラインショップ）", url: "https://www.onlineshop.docomobusiness.ntt.com/service/mobile/plan-biz", checkedDate: "2026-12-15" },
    { id: "docs", label: "法人名義における新規契約のお手続き（NTTドコモビジネス）", url: "https://support.ntt.com/business/f/detail/documentverifying/", checkedDate: "2026-12-15" },
    { id: "soumu", label: "携帯電話不正利用防止法 Q＆A（携帯音声通信事業者向け）（総務省）", url: "https://www.soumu.go.jp/main_sosiki/joho_tsusin/d_syohi/050526_1.files/Page444.html", checkedDate: "2026-12-15" },
  ],
};

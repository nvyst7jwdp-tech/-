import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "一休（LINEヤフーの子会社）のレストラン予約サイト。掲載の費用・手数料は公式で公開されておらず見積で確かめる。",
  groups: [
    {
      title: "サービスの中身",
      rows: [
        { label: "どんなサービス", value: "記念日や接待などの特別な日から普段の食事まで、選んだ上質なレストランをWEBでいつでも予約できる", sourceIds: ["svc"] },
        { label: "載っているお店", value: "一休.comが選んだ「ワンランク上」のレストラン。一休だけのお得なコース（限定メニュー）があるお店も多い", sourceIds: ["app"] },
        { label: "予約のしかた", value: "名前・電話番号・来店人数などを入れるだけ。電話なしで即時に予約が完了する", sourceIds: ["app"] },
        { label: "お客さんの探し方", value: "エリア・来店日時・料理ジャンル・予算・個室・子どもの利用などの条件や、レストラン名で探せる", sourceIds: ["app"] },
        { label: "ページに出るもの", value: "限定メニュー・お店と料理の写真・利用者のクチコミ", sourceIds: ["app"] },
        { label: "予約のあと", value: "予約の情報を LINE やメールで同席する人に送れる。来店日の前日にプッシュ通知で知らせる", sourceIds: ["app"] },
        { label: "会員の特典", value: "会員登録するとクーポンが使え、ポイントもたまる", sourceIds: ["app"] },
        { label: "アプリ", value: "一休.comレストランのアプリは無料（iPhone）", sourceIds: ["app"] },
      ],
    },
    {
      title: "運営会社",
      rows: [
        { label: "会社", value: "株式会社一休（1998年7月30日設立）", sourceIds: ["company"] },
        { label: "親会社", value: "LINEヤフー株式会社", sourceIds: ["company"] },
        { label: "事業", value: "宿泊予約事業・レストラン予約事業など（宿泊の一休.com、スパ、海外宿泊、お取り寄せ、ふるさと納税も運営）", sourceIds: ["company", "svc"] },
        { label: "インボイスの番号", value: "適格請求書発行事業者番号 T9010401053430", sourceIds: ["company"] },
      ],
    },
    {
      title: "飲食店向けの関連サービス（一休）",
      rows: [
        { label: "RESZAIKO（サイトコントローラー）", value: "いくつものグルメサイトの席の空き（Web在庫）をまとめて管理し、予約が入ると各サイトの在庫を自動で調整する", sourceIds: ["reszaiko", "svc"] },
        { label: "RESZAIKO の対応サイト", value: "一休.comレストラン・食べログ・ぐるなび・OZmall・HOT PEPPER・Retty・ヒトサラ", sourceIds: ["reszaiko"] },
        { label: "RESZAIKO の始め方", value: "申込み後にスタッフが案内し、初期設定も手伝う。「まずは無料でお試し」と案内している", sourceIds: ["reszaiko"] },
        { label: "公式予約ページ", value: "カード決済や多言語に対応した、お店の公式予約ページを無料で使える（一休の案内）", sourceIds: ["svc"] },
        { label: "予約・顧客管理ツール", value: "予約と顧客の情報を管理するデジタル台帳。サイトコントローラーとつながり、在庫の管理まで行う", sourceIds: ["svc"] },
      ],
    },
  ],
  toConfirm: [
    "掲載の費用・予約ごとの手数料・契約期間：一休.comレストランのサイトはこちらからの読み込みを断られて開けず、公式の会社サイトにも記載なし。一休の担当に見積・契約書で確かめる。",
    "掲載の審査・基準（どんなお店が載せられるか）：公式に記載なし（「厳選」とだけ書かれている）。",
    "事前のカード決済・キャンセル料のしくみ：一休.comレストランのサイトが開けず確かめられなかった。",
    "RESZAIKO の料金・台帳とのつながり：対応台帳は「問い合わせください」とあり、料金の記載なし。",
  ],
  sources: [
    { id: "svc", label: "一休のサービス（株式会社一休 公式）", url: "https://www.ikyu.co.jp/service", checkedDate: "2026-12-15" },
    { id: "company", label: "会社概要（株式会社一休 公式）", url: "https://www.ikyu.co.jp/company", checkedDate: "2026-12-15" },
    { id: "app", label: "一休.comレストラン 公式アプリの説明（App Store）", url: "https://apps.apple.com/jp/app/id1001399742", checkedDate: "2026-12-15" },
    { id: "reszaiko", label: "RESZAIKO 特徴と機能（運営：一休）", url: "https://reszaiko.com/about", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "予約・顧客管理のシステム。公式ウェブ予約は送客手数料なし。月額の料金は公開されておらず問い合わせで決まる。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "公式ウェブ予約の手数料", value: "送客手数料なし（無料）の公式ウェブ予約で、24時間365日自動で受け付ける", sourceIds: ["join", "about"] },
        { label: "TableCheck 経由の予約", value: "送客手数料 0円（会社案内の記載）", sourceIds: ["about"] },
        { label: "TableCheck Channels", value: "国内外のパートナーの予約チャンネルや提携イベントから、無料でお客さんを集めるしくみ", sourceIds: ["join"] },
        { label: "システムの月額料金", value: "公式サイトに金額の記載なし。「資料請求・お問い合わせ」から", sourceIds: ["join"] },
      ],
    },
    {
      title: "予約の管理",
      rows: [
        { label: "フロア画面", value: "お店のレイアウトをそのまま出して空席が一目で分かる。料理の進み具合（メインが出た・会計中など）も管理できる", sourceIds: ["mgmt"] },
        { label: "自動配席", value: "ネット予約は、決めておいたルールに合わせて自動で席に割り当てられる", sourceIds: ["mgmt"] },
        { label: "チャート画面", value: "時間ごとの予約を並べて見られ、ドラッグで席を変えられる。予約ブロックで売り止めもできる", sourceIds: ["mgmt"] },
        { label: "レポート", value: "予約表・日ごとのレポート・月間レポートをボタン1つで印刷できる", sourceIds: ["mgmt"] },
        { label: "テイクアウト・デリバリー", value: "テイクアウト・デリバリーの受付も24時間自動で受けてまとめて管理できる", sourceIds: ["join"] },
      ],
    },
    {
      title: "キャンセル対策・支払い",
      rows: [
        { label: "キャンセルプロテクション", value: "予約のときにクレジットカードの情報を預かり、ドタキャンや無断キャンセルの損失に備える。電話の予約にも使える", sourceIds: ["cancel", "join"] },
        { label: "設定のしかた", value: "団体予約・海外のお客さん・期間限定メニューなど、お店の希望で対象を決められる", sourceIds: ["cancel"] },
        { label: "予約確認の自動送信", value: "来店前に SMS やメールで予約確認を自動で送る。SMS なら電話予約のお客さんにも送れる", sourceIds: ["cancel"] },
        { label: "TableCheck Pay", value: "店頭でのお会計のやりとりがいらない非接触型の決済（旧：コンタクトレス決済）", sourceIds: ["join"] },
      ],
    },
    {
      title: "集客・連携",
      rows: [
        { label: "予約がつながるサービス（2026年3月時点）", value: "Instagram / Facebook・LINEで予約・Googleプロフィール / マップ（Googleで予約）・ミシュランガイド公式サイト / アプリ", sourceIds: ["channels"] },
        { label: "外部からの予約", value: "外部のメディアで受けた予約は、自動で予約管理システムに入る", sourceIds: ["channels"] },
        { label: "多言語", value: "予約の受付は23言語に対応", sourceIds: ["join"] },
        { label: "カード会社の会員向け企画", value: "VISA・DinersClub などの会員向けプログラムに参加して集客できる", sourceIds: ["channels"] },
        { label: "顧客管理", value: "来店の履歴・使った金額・好み・アレルギーなどを記録できる", sourceIds: ["join"] },
      ],
    },
    {
      title: "規模（公式の数字）",
      rows: [
        { label: "使っている店舗", value: "約15,000店舗以上（公式サイトの記載。時点の記載なし）", sourceIds: ["join"] },
        { label: "累計予約人数", value: "1億人以上（公式サイトの記載）", sourceIds: ["join"] },
      ],
    },
  ],
  toConfirm: [
    "月額料金・初期費用・契約期間：公式サイトに記載なし。見積と契約書で確かめる。",
    "キャンセル料の回収にかかる手数料（カード決済の手数料など）：公式サイトに記載なし。",
    "グルメサイト（食べログ・ホットペッパーなど）の予約の取り込みができるか・その費用：公式の機能ページで確かめられなかった。",
    "TableCheck Pay の決済手数料：公式サイトに記載なし。",
  ],
  sources: [
    { id: "join", label: "【飲食店向け】TableCheck 予約・顧客管理システム（公式）", url: "https://www.tablecheck.com/ja/join/", checkedDate: "2026-12-15" },
    { id: "mgmt", label: "直感的な予約管理（TableCheck 公式）", url: "https://www.tablecheck.com/ja/join/features/reservation-management/", checkedDate: "2026-12-15" },
    { id: "cancel", label: "効果的なキャンセル対策（TableCheck 公式）", url: "https://www.tablecheck.com/ja/join/features/cancel-and-no-show-protection/", checkedDate: "2026-12-15" },
    { id: "channels", label: "TableCheck Channels（TableCheck 公式）", url: "https://www.tablecheck.com/ja/join/features/tablecheck-channels/", checkedDate: "2026-12-15" },
    { id: "about", label: "企業情報（TableCheck 公式）", url: "https://www.tablecheck.com/ja/join/about-us/", checkedDate: "2026-12-15" },
  ],
};

import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "防犯カメラは個人情報保護法の決まりに沿って使う。クラウド録画は月額と回線の上りの速さを確かめる。",
  groups: [
    {
      title: "制度・決まり（個人情報保護法）",
      rows: [
        { label: "カメラの映像は個人情報", value: "特定の人を見分けられる画像を撮ると個人情報を扱うことになる。利用目的をできるだけはっきりさせ、その範囲で使う", sourceIds: ["ppc-q113"] },
        { label: "利用目的の通知・公表", value: "設置の様子から防犯目的とわかる場合は不要と考えられる（法第21条第4項第4号）", sourceIds: ["ppc-q113"] },
        { label: "撮っていることを知らせる", value: "撮られているとすぐわからない場合は、入口やカメラの場所に「防犯カメラ作動中」と掲示するなどの措置が必要（法第20条第1項）。カメラとわかる場合も掲示が望ましい", sourceIds: ["ppc-q113"] },
        { label: "対象のカメラ", value: "上の Q&A は、顔の特徴のデータを取り出さない「従来型防犯カメラ」の場合", sourceIds: ["ppc-q113"] },
        { label: "くわしい資料", value: "個人情報保護委員会が民間事業者向けの「カメラと個人情報保護法」パンフレットを出している", sourceIds: ["ppc-pamph"] },
      ],
    },
    {
      title: "料金の例（Safie のクラウド録画・税込）",
      rows: [
        { label: "かかるお金の形", value: "初期費用（カメラ本体・周辺機器・設置工事）＋カメラごとの月額", sourceIds: ["sf-plan"] },
        { label: "7日間録画", value: "1,320円／月", sourceIds: ["sf-plan"] },
        { label: "30日間録画", value: "2,200円／月", sourceIds: ["sf-plan"] },
        { label: "90日間録画", value: "3,300円／月", sourceIds: ["sf-plan"] },
        { label: "365日間録画", value: "7,700円／月", sourceIds: ["sf-plan"] },
        { label: "カメラ本体", value: "27,500円〜", sourceIds: ["sf-plan"] },
        { label: "工事の目安（事例）", value: "150,000円〜。設置場所や難しさで変わる", sourceIds: ["sf-plan"] },
      ],
    },
    {
      title: "しくみ・必要なもの（クラウド録画）",
      rows: [
        { label: "クラウド録画", value: "映像をネットの向こう（クラウド）に保存。スマホ・パソコンでライブと録画を見られる", sourceIds: ["sf-plan"] },
        { label: "録画の日数", value: "カメラごとに選べ、契約後も変えられる", sourceIds: ["sf-plan"] },
        { label: "回線", value: "インターネットが必須。光回線をすすめる。モバイルルーター・ADSL・VDSL・CATV は使えないことが多い", sourceIds: ["sf-faq"] },
        { label: "上りの速さ", value: "カメラ1台あたり上り500Kbps〜1Mbps。1日の通信量は約5GB", sourceIds: ["sf-faq"] },
        { label: "ネットがない場所", value: "カメラ・ルーター・30日録画・LTE 通信料がセットのレンタルプランもある", sourceIds: ["sf-plan"] },
      ],
    },
  ],
  toConfirm: [
    "顔を見分ける機能（AI）を使うカメラ：決まりが従来型と違うため、個人情報保護委員会の資料で確かめる。",
    "設置工事の費用・カメラの台数：お店の広さ・配線で変わるため見積り。",
    "お店の回線の上りの速さ：速度を測って確かめる。",
    "借りている物件での工事：管理会社・大家さんの許可が要るかを確かめる。",
  ],
  sources: [
    { id: "ppc-q113", label: "従来型防犯カメラと個人情報保護法（個人情報保護委員会 Q&A 1-13）", url: "https://www.ppc.go.jp/all_faq_index/faq1-q1-13_/", checkedDate: "2026-12-15" },
    { id: "ppc-pamph", label: "民間事業者向け カメラと個人情報保護法パンフレット（個人情報保護委員会）", url: "https://www.ppc.go.jp/files/pdf/camera_utilize_handbook202312.pdf", checkedDate: "2026-12-15" },
    { id: "sf-plan", label: "Safie 料金プラン（公式）", url: "https://safie.jp/plan/", checkedDate: "2026-12-15" },
    { id: "sf-faq", label: "Safie よくあるご質問（公式）", url: "https://safie.jp/faq/", checkedDate: "2026-12-15" },
  ],
};

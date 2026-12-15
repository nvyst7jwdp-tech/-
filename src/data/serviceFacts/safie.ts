import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "Safie はカメラを買い、録画の日数で月額を選ぶクラウド録画。月額は1台1,320円（税込）から。",
  groups: [
    {
      title: "料金・月額（クラウド録画プラン）",
      rows: [
        { label: "かかるお金の形", value: "初期費用（カメラ本体・周辺機器・現地調査と設置工事）＋月々のクラウド利用料", sourceIds: ["sf-plan"] },
        { label: "7日間録画", value: "1,320円／月（税込・カメラ1台ごと）", sourceIds: ["sf-plan"] },
        { label: "14日間録画", value: "1,815円／月（税込）", sourceIds: ["sf-plan"] },
        { label: "30日間録画", value: "2,200円／月（税込）", sourceIds: ["sf-plan"] },
        { label: "60日間録画", value: "2,750円／月（税込）", sourceIds: ["sf-plan"] },
        { label: "90日間録画", value: "3,300円／月（税込）", sourceIds: ["sf-plan"] },
        { label: "180日間録画", value: "4,950円／月（税込）", sourceIds: ["sf-plan"] },
        { label: "365日間録画", value: "7,700円／月（税込）", sourceIds: ["sf-plan"] },
        { label: "もっと長い録画", value: "1年をこえる録画は低ビットレート長期録画プラン（最大5年）。問い合わせ", sourceIds: ["sf-plan"] },
        { label: "カメラ本体の目安", value: "27,500円（税込）〜。例：Safie One 60,500円（税込）", sourceIds: ["sf-plan"] },
        { label: "設置工事の目安（事例）", value: "150,000円〜（税込）。設置場所や難しさで変わる", sourceIds: ["sf-plan"] },
      ],
    },
    {
      title: "オプション（月額・税込）",
      rows: [
        { label: "シェア上限アップ", value: "330円（最大100人まで映像をシェア）", sourceIds: ["sf-plan"] },
        { label: "AI People Count（人数の見える化）", value: "3,300円", sourceIds: ["sf-plan"] },
        { label: "オートスナップショット", value: "1,650円", sourceIds: ["sf-plan"] },
        { label: "データ無制限ダウンロード", value: "3,300円", sourceIds: ["sf-plan"] },
      ],
    },
    {
      title: "しくみ・仕様",
      rows: [
        { label: "録画の日数", value: "カメラごとに選べる（例：入口は30日、レジ上は60日）。契約のあとでも変えられる", sourceIds: ["sf-plan"] },
        { label: "見られる範囲", value: "ライブ映像と、選んだ日数ぶんの録画。残したい映像は期間内にムービークリップで保存・ダウンロード", sourceIds: ["sf-plan"] },
        { label: "ほかのプラン", value: "多台数向けのハイブリッド録画（カメラ内のメモリに保存・256GB＝約30日間）、ネットがない現場向けのレンタルプラン（カメラ・ルーター・30日録画・LTE通信料のセット）", sourceIds: ["sf-plan"] },
        { label: "カメラの種類", value: "200種類以上（屋内・屋外・Wi-Fi・PoE・360度など）", sourceIds: ["sf-faq"] },
        { label: "カメラの買い先", value: "セーフィー（または販売代理店）から買ったカメラだけ使える。ほかで買った対応カメラは使えない", sourceIds: ["sf-faq"] },
      ],
    },
    {
      title: "必要なもの（ネット回線）",
      rows: [
        { label: "インターネット", value: "必須。光回線をすすめている", sourceIds: ["sf-faq"] },
        { label: "使えないことが多い回線", value: "WiMAX などのモバイルルーター、ADSL、VDSL、CATV", sourceIds: ["sf-faq"] },
        { label: "必要な速さ", value: "カメラ1台あたり上り500Kbps〜1Mbps。1日の通信量は約5GB", sourceIds: ["sf-faq"] },
      ],
    },
    {
      title: "支払い・始め方",
      rows: [
        { label: "クレジットカード払い", value: "オンラインストアで購入。月額は初月無料、翌月分が翌々月に決済", sourceIds: ["sf-faq"] },
        { label: "口座振替", value: "商品代は請求書払いのみ。月額は利用月の翌月26日に振替（依頼書の提出が必要）", sourceIds: ["sf-faq"] },
        { label: "請求書払い", value: "商品代は購入月の翌月初めに、月額は利用料が発生した月の翌月初めに請求書を送付", sourceIds: ["sf-faq"] },
        { label: "Web で買ったとき", value: "Web 限定でクラウド録画プランが初月無料。最短翌営業日に発送", sourceIds: ["sf-faq"] },
        { label: "導入の流れ", value: "設置環境の確認 → カメラと録画プランを選ぶ → 設置 → 利用開始", sourceIds: ["sf-faq"] },
      ],
    },
  ],
  toConfirm: [
    "解約のときの決まり（いつ止まるか・違約金の有無）：公式のヘルプのページを開けず、確かめられなかった。契約の形で違うので申しこみの前に確かめる。",
    "設置工事の費用：設置場所や難しさで変わるため、お店ごとの見積り。",
    "お店の回線の上りの速さ：カメラの台数×500Kbps〜1Mbps が出るか、速度の測定で確かめる。",
  ],
  sources: [
    { id: "sf-plan", label: "Safie 料金プラン（公式）", url: "https://safie.jp/plan/", checkedDate: "2026-12-15" },
    { id: "sf-faq", label: "Safie よくあるご質問（公式）", url: "https://safie.jp/faq/", checkedDate: "2026-12-15" },
  ],
};

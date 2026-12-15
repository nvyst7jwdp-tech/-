import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "お店で CD や配信の曲を流すには JASRAC の手続きがいる。業務用 BGM はその手続きを代わりにしている。",
  groups: [
    {
      title: "制度・決まり（著作権）",
      rows: [
        { label: "手続きがいる流し方", value: "お店で市販の CD やインターネット配信の音源などを BGM として流すとき（JASRAC の管理楽曲）", sourceIds: ["js-pdf"] },
        { label: "契約の名義", value: "お店の経営者。原則1つの施設ごと。チェーン店はまとめて契約できる（担当支部に相談）", sourceIds: ["js-pdf", "js-fac"] },
        { label: "申しこみ", value: "BGM だけならオンライン申請できる。BGM 以外（カラオケ・生演奏など）は書類で", sourceIds: ["js-fac", "js-bgm"] },
        { label: "支払い・証明", value: "許諾書とステッカーが届き、請求書か口座振替で払う", sourceIds: ["js-fac"] },
        { label: "コピーした音源", value: "CD や配信の音源をスマホ・CD-R などにコピーして流すときは、別に複製の許諾がいる。レコード会社などの著作隣接権の許諾がいることもある", sourceIds: ["js-bgm", "js-pdf"] },
        { label: "個人向けの聴き放題サービス", value: "お店の BGM に使うときは、申しこむ前にそのサービスの利用規約を確かめるよう JASRAC が案内", sourceIds: ["js-bgm"] },
        { label: "手続きがいらない例", value: "テレビ・ラジオの放送をそのまま流す（インターネットラジオ・録音した放送・家庭用でない受信装置は原則いる）", sourceIds: ["js-bgm"] },
        { label: "業務用 BGM を使うとき", value: "JASRAC と契約している音源の提供会社（有線音楽放送など）から音源を受けていれば、お店の個別の手続きはいらない", sourceIds: ["js-bgm"] },
      ],
    },
    {
      title: "JASRAC の BGM 使用料（自分で手続きするとき）",
      rows: [
        { label: "年額（500㎡まで）", value: "6,000円（別に消費税相当額を足す）", sourceIds: ["js-pdf"] },
        { label: "年額（1,000㎡まで）", value: "10,000円（別に消費税相当額）", sourceIds: ["js-pdf"] },
        { label: "年額（3,000㎡まで）", value: "20,000円（別に消費税相当額）", sourceIds: ["js-pdf"] },
        { label: "月額（500㎡まで）", value: "1,200円（別に消費税相当額）。1か月だけの利用", sourceIds: ["js-pdf"] },
        { label: "1曲1回（500㎡まで・5分まで）", value: "2円（別に消費税相当額）", sourceIds: ["js-pdf"] },
      ],
    },
    {
      title: "USEN MUSIC（業務用 BGM の例）",
      rows: [
        { label: "著作権の手続き", value: "USEN がお店に代わって JASRAC へ手続き・支払い。加入店には JASRAC の契約店を示すステッカーが交付される", sourceIds: ["us-copy"] },
        { label: "店舗 BGM の月額・初期費用", value: "LTE モデル・Wi-Fi モデルとも「お問い合わせください」（公式に金額の記載なし）", sourceIds: ["us-price"] },
        { label: "モデルの違い", value: "LTE モデルは SIM 内蔵。Wi-Fi モデルは通信回線と Wi-Fi が別に必要", sourceIds: ["us-price"] },
        { label: "BGM×映像（USEN MUSIC Entertainment）", value: "通常 PLAN：スタンダード月額11,480円〜・ライト月額7,980円、初期費用100,000円（税抜）", sourceIds: ["us-price"] },
        { label: "スピーカーなどのレンタル（月額・税抜）", value: "Bluetooth スピーカー500円・BOX スピーカー400円・Bluetooth アンプ1,000円。自然故障なら無償交換", sourceIds: ["us-price"] },
        { label: "使い方", value: "回線工事なしで、PC・スマホから操作できる。AI の自動編成やプレイリストを作れる", sourceIds: ["us-std"] },
        { label: "店内アナウンス", value: "プロのナレーターのアナウンスを、時刻を決めて流す・その場で流すの2通り", sourceIds: ["us-std"] },
      ],
    },
  ],
  notes: [
    { text: "USEN の料金ページは「本サイトの表記は全て税抜き表示です」と書いている。", sourceIds: ["us-price"] },
    { text: "USEN は「業界シェアNo.1」（2025年1月インターネット調査／店舗従事者対象）と示している。", sourceIds: ["us-price"] },
  ],
  toConfirm: [
    "USEN MUSIC の店舗 BGM だけの月額・初期費用：公式は「お問い合わせください」。見積りで確かめる。",
    "キャンシステム・OTORAKU など他社の料金：今回は公式で確かめていない。",
    "契約の期間・解約金：公式の料金ページに記載なし。",
  ],
  sources: [
    { id: "js-fac", label: "JASRAC 各種営業施設・教室等での演奏・上映（公式）", url: "https://www.jasrac.or.jp/users/facilities/", checkedDate: "2026-12-15" },
    { id: "js-bgm", label: "JASRAC BGM オンライン申請（公式）", url: "https://www.jasrac.or.jp/users/facilities/bgm.html", checkedDate: "2026-12-15" },
    { id: "js-pdf", label: "JASRAC 各種施設での BGM（使用料の案内 PDF・公式）", url: "https://www.jasrac.or.jp/users/facilities/pdf/facility12.pdf", checkedDate: "2026-12-15" },
    { id: "us-copy", label: "USEN 著作権について（公式）", url: "https://usen.com/service/bgm/copyright/", checkedDate: "2026-12-15" },
    { id: "us-price", label: "USEN MUSIC 料金（公式）", url: "https://usen.com/service/bgm/u-music/price/", checkedDate: "2026-12-15" },
    { id: "us-std", label: "USEN MUSIC（公式）", url: "https://usen.com/service/bgm/u-music/standard/", checkedDate: "2026-12-15" },
  ],
};

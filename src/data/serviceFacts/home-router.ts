import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "ホームルーターは工事なしで使えるが、本体代金と通信料の2つの契約。登録住所・電波・速度制限を先に確かめる",
  groups: [
    {
      title: "国のデータ・注意喚起",
      rows: [
        { label: "ワイヤレス固定ブロードバンドの契約数", value: "497万（2026年6月末。前年同期比+3.5%）", sourceIds: ["q"] },
        { label: "よくあるトラブル", value: "「実質無料」と言われ契約したが、解約したらルーター本体の代金を請求された。電波が悪くつながらない、など", sourceIds: ["kokusen"] },
        { label: "国民生活センターのアドバイス", value: "契約前に、月の合計だけでなく通信料金・ルーター本体代金・解約時の料金をそれぞれ確かめる", sourceIds: ["kokusen"] },
        { label: "相談先", value: "消費者ホットライン「188」", sourceIds: ["kokusen"] },
        { label: "確認措置（移動通信）", value: "電波のつながりや説明が不十分なときは、端末も含めて違約金なしで解除できる制度。期間は最低8日で事業者が決め、対象は総務大臣が認定したサービス", sourceIds: ["kokusen2"] },
      ],
    },
    {
      title: "主なサービスの料金（税込）",
      rows: [
        { label: "docomo home 5G", value: "home 5G プラン 5,280円/月（税込）。端末代は別", sourceIds: ["docomo"] },
        { label: "UQ WiMAX ギガ放題プラスS", value: "5,280円/月（税込・割引前）。登録料3,300円（税込）", sourceIds: ["uq"] },
        { label: "Rakuten Turbo", value: "4,840円/月（税込）。製品代41,580円（税込）、契約期間の縛りなし", sourceIds: ["turbo", "turbotop"] },
      ],
    },
    {
      title: "使える場所・しくみ",
      rows: [
        { label: "工事", value: "回線工事はいらない。コンセントに挿すだけ（docomo home 5G・Rakuten Turbo）", sourceIds: ["docomo", "turbotop"] },
        { label: "使える住所", value: "docomo home 5G・Rakuten Turbo は登録した設置先の住所でしか使えない", sourceIds: ["docomo", "turbotop"] },
        { label: "置き場所", value: "窓際など電波を受けやすい所、電子レンジなどから離れた所、高層階（およそ16階以上）ではない所をすすめる（Rakuten Turbo）", sourceIds: ["turbotop"] },
        { label: "速さが落ちるとき", value: "混雑する時間帯や、直近3日間のデータ量が特に多い人は遅くなることがある（docomo home 5G）", sourceIds: ["docomo"] },
        { label: "速度の制限（WiMAX）", value: "一定期間に大量のデータ通信をすると、混雑する時間帯に速度を制限することがある", sourceIds: ["uq"] },
        { label: "速さの表示", value: "ベストエフォート。場所・環境・混雑・製品で変わる", sourceIds: ["turbotop"] },
      ],
    },
  ],
  toConfirm: [
    "お店で電波が十分か：建物・階・周りで変わるため、各社のエリアマップと実際の電波で確かめる。",
    "持ち歩き（キッチンカー・イベント）に使えるか：ホームルーターは登録住所で使うものが多く、持ち歩くならモバイルWi-Fiの条件を各社で確かめる。",
    "ソフトバンクエアーなど今回確かめていない会社の料金と条件：各社の公式で確かめる。",
    "レジ・決済をホームルーターだけに頼ってよいか：電波で速さが変わるため、決済端末の会社の推奨環境を確かめる。",
  ],
  sources: [
    { id: "q", label: "総務省 電気通信サービスの契約数及びシェアに関する四半期データ（令和8年度第1四半期）", url: "https://www.soumu.go.jp/main_content/001093189.pdf", checkedDate: "2026-12-15" },
    { id: "kokusen", label: "国民生活センター 据置型Wi-Fiルーターが“実質無料”？（2025年11月19日）", url: "https://www.kokusen.go.jp/news/data/n-20251119_1.html", checkedDate: "2026-12-15" },
    { id: "kokusen2", label: "国民生活センター 電気通信事業法が改正されました（確認措置）", url: "https://www.kokusen.go.jp/news/data/n-20160519_2.html", checkedDate: "2026-12-15" },
    { id: "docomo", label: "docomo home 5G（公式）", url: "https://www.docomo.ne.jp/home_5g/", checkedDate: "2026-12-15" },
    { id: "uq", label: "UQ WiMAX ギガ放題プラスS（公式）", url: "https://www.uqwimax.jp/wimax/plan/gigahodai_plus_s/", checkedDate: "2026-12-15" },
    { id: "turbo", label: "Rakuten Turbo 料金（公式）", url: "https://network.mobile.rakuten.co.jp/internet/turbo/fee/", checkedDate: "2026-12-15" },
    { id: "turbotop", label: "Rakuten Turbo トップ（公式）", url: "https://network.mobile.rakuten.co.jp/internet/turbo/", checkedDate: "2026-12-15" },
  ],
};

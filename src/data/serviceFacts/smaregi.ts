import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "1店舗だけなら0円のプランから。有料プランは1店舗あたり月5,500円（税込）から。",
  groups: [
    {
      title: "料金プラン（1店舗あたり・月額・税込）",
      rows: [
        { label: "スタンダード", value: "0円（1店舗のみ）。基本のレジ機能・商品管理1,000件まで・メールサポート", sourceIds: ["sm"] },
        { label: "プレミアム", value: "5,500円（月別の売上分析はプレミアム以上）", sourceIds: ["sm"] },
        { label: "プレミアムプラス", value: "8,800円。顧客管理10万件・ポイント管理・電話サポートがつく", sourceIds: ["sm"] },
        { label: "フードビジネス（飲食向け）", value: "15,400円。モバイルオーダーなど飲食向けの機能が多い", sourceIds: ["sm"] },
        { label: "リテールビジネス（小売向け）", value: "15,400円。高度な在庫管理など", sourceIds: ["sm"] },
        { label: "フードビジネスとリテールビジネスの併用", value: "1店舗につき月22,000円（税込）", sourceIds: ["sm"] },
        { label: "有料プランの支払い方法", value: "クレジットカード決済のみ", sourceIds: ["sm"] },
        { label: "プランの変更", value: "無料のスタンダードから始めて、あとから管理画面で変えられる", sourceIds: ["sm"] },
      ],
    },
    {
      title: "台数・件数の決まり",
      rows: [
        { label: "レジ端末の台数", value: "1店舗につき3台まで。追加は1台月1,540円（税込）。スタンダードは追加できない", sourceIds: ["sm"] },
        { label: "ハンディ端末（フードビジネス）", value: "1店舗につき5台まで。追加は1台月1,540円（税込）", sourceIds: ["sm"] },
        { label: "商品点数・会員数", value: "10万点・10万人以上は従量課金（問い合わせ）", sourceIds: ["sm"] },
        { label: "セルフレジ", value: "スタンダード・プレミアムでは使えない。プレミアムプラス以上で、1台月1,320円（税込）", sourceIds: ["sm"] },
      ],
    },
    {
      title: "オプション（税込）",
      rows: [
        { label: "受注管理（リテールビジネスのオプション）", value: "受注店舗ごとに月11,000円。月1,001件目から1件33円の従量課金", sourceIds: ["sm"] },
        { label: "ネットあんしんBOX（回線が止まったときの予備）", value: "1台月2,200円（上限5GB）・月3,300円（上限20GB）。導入サポート（セットアップ）22,000円（1回）。機器はレンタル", sourceIds: ["sm"] },
        { label: "CAT端末・決済端末との連携", value: "1台月1,320円", sourceIds: ["sm"] },
        { label: "テーブルオーダー（フードビジネスのオプション）", value: "1台月440円〜1,320円（初期費用・機器代は別）", sourceIds: ["sm"] },
        { label: "スマレジ・タイムカード", value: "月0円〜。スマレジと連携する機能は月2,420円〜", sourceIds: ["sm"] },
        { label: "多店舗の本部用アカウント", value: "発行手数料1アカウント88,000円", sourceIds: ["sm"] },
      ],
    },
    {
      title: "機械の値段の例（税込）",
      rows: [
        { label: "iPad（11インチ A16 Wi-Fi 128GB）", value: "74,800円", sourceIds: ["sm"] },
        { label: "レシートプリンター（TM-m30Ⅲ-H）", value: "53,460円", sourceIds: ["sm"] },
        { label: "キャッシュドロア（DM-D30）", value: "31,240円", sourceIds: ["sm"] },
        { label: "セットの例", value: "公式の例は合計274,560円〜339,570円（組み合わせで変わる）", sourceIds: ["sm"] },
        { label: "キャッシュレス決済", value: "スマレジの決済サービスは手数料1.98%〜（公式の表記）", sourceIds: ["sm"] },
      ],
    },
  ],
  toConfirm: [
    "月額以外の初期費用・導入費用：公式は「詳しい費用は問い合わせ」としている。",
    "決済手数料1.98%〜がどのブランド・条件の率か：料金ページに条件の記載なし。",
    "周辺機器の組み合わせとサブスク（月額）の金額：公式は「組み合わせにより異なる」。",
  ],
  sources: [{ id: "sm", label: "スマレジ 料金プラン（公式）", url: "https://smaregi.jp/price/", checkedDate: "2026-12-15" }],
};

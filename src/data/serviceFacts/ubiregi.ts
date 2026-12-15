import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "プレミアムプランは月6,900円〜（税抜）。ハンディ・QRオーダー・在庫管理は月額のオプションで足す。",
  groups: [
    {
      title: "料金（すべて税抜）",
      rows: [
        { label: "ユビレジ プレミアムプラン", value: "月6,900円〜。レジ会計＋管理・分析", sourceIds: ["ub-price"] },
        { label: "飲食向け（＋ハンディ）", value: "月8,400円〜", sourceIds: ["ub-price"] },
        { label: "飲食向け（＋ハンディ・QRオーダー）", value: "月15,000円〜", sourceIds: ["ub-price"] },
        { label: "小売向け（＋在庫管理）", value: "月11,400円〜", sourceIds: ["ub-price"] },
        { label: "エンタープライズ（大規模導入）", value: "問い合わせ", sourceIds: ["ub-price"] },
        { label: "そのほかにかかるもの", value: "機器購入費・導入サポート・導入後サポートは希望に応じて別にかかる", sourceIds: ["ub-price"] },
      ],
    },
    {
      title: "オプション（税抜）",
      rows: [
        { label: "ユビレジ ハンディ", value: "端末1台あたり月1,500円（年払いは5%OFFで月換算1,425円）", sourceIds: ["ub-price"] },
        { label: "ユビレジ QRオーダー&決済", value: "月6,600円（年払いは月換算6,270円）", sourceIds: ["ub-price"] },
        { label: "ユビレジ 在庫管理", value: "月4,500円（年払いは月換算4,275円）", sourceIds: ["ub-price"] },
        { label: "オプションの条件", value: "使うには「ユビレジ プレミアムプラン」の契約が必要", sourceIds: ["ub-price"] },
        { label: "ユビレジ 回線 Connect+（回線が止まったときの予備）", value: "年払い18,000円・月払い1,500円（年間契約）。初期費用は別", sourceIds: ["ub-price"] },
        { label: "支払い方", value: "月額払いか年額払い。年額払いは月額払いより5%お得", sourceIds: ["ub-steps"] },
      ],
    },
    {
      title: "始め方・サポート",
      rows: [
        { label: "お試し", value: "1か月間のお試しができる", sourceIds: ["ub-price"] },
        { label: "使い始めまで", value: "申込み・入金のあと約2週間（サービス・機器・ネット環境で前後）", sourceIds: ["ub-steps"] },
        { label: "流れ", value: "問い合わせ・見積もり → 申込み・契約 → 機器の納品・設置 → 設定・電話講習", sourceIds: ["ub-steps"] },
        { label: "標準のサポート", value: "プレミアムプランに標準電話サポート（平日10:00〜18:00）が含まれる", sourceIds: ["ub-price"] },
        { label: "上のサポート", value: "電話サポートプレミアム（365日10:00〜22:00）・オンサイト保守は別に申込み", sourceIds: ["ub-price"] },
        { label: "店舗での訪問講習", value: "相談できる。費用は形式・内容で変わる", sourceIds: ["ub-steps"] },
        { label: "使う機械", value: "iPad のアプリ。メニューはWebの管理画面で作り、iPad にすぐ反映", sourceIds: ["ub-steps"] },
      ],
    },
    {
      title: "キャッシュレス決済との連携",
      rows: [
        { label: "連携できる決済会社の例", value: "Square・楽天ペイメント・NTTデータ・SMBC GMO PAYMENT・東芝テック（CARDNET）・キャナルペイメントサービス・ネットスターズ など", sourceIds: ["ub-cash"] },
        { label: "連携のよいところ", value: "レジで入れた金額が決済側にも反映され、二度打ちがいらない", sourceIds: ["ub-cash"] },
        { label: "決済の手数料・入金", value: "選んだ決済サービスや端末の台数で変わる（ユビレジが案内）", sourceIds: ["ub-cash"] },
        { label: "決済の導入期間", value: "申込みから運用開始まで通常1か月〜1か月半程度（決済会社で違う）", sourceIds: ["ub-cash"] },
      ],
    },
  ],
  toConfirm: [
    "機器購入費・導入サポートの金額：公式は見積もり（店の規模・構成による）。",
    "「〜」付きの月額の上限：プランの「〜」がどの条件で上がるか料金ページに記載なし。",
    "決済の手数料率：連携先の決済会社ごとに違うので、その会社の公式で確かめる。",
  ],
  sources: [
    { id: "ub-price", label: "ユビレジ 料金・導入プラン（公式）", url: "https://ubiregi.jp/pricing", checkedDate: "2026-12-15" },
    { id: "ub-steps", label: "ユビレジ 導入の流れ（公式）", url: "https://ubiregi.jp/price", checkedDate: "2026-12-15" },
    { id: "ub-cash", label: "ユビレジ キャッシュレス決済（公式）", url: "https://ubiregi.jp/functions/cashless-payment", checkedDate: "2026-12-15" },
  ],
};

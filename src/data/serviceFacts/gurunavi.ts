import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "サイト名は「楽天ぐるなび」。月0円のスタートから月33,000円のベーシックまで3つの販促プランがある。",
  groups: [
    {
      title: "料金・手数料",
      rows: [
        { label: "販促プラン", value: "ベーシックプラン 33,000円／月、ライトプラン 11,000円／月、スタートプラン 0円／月 の3つ（公式のよくある質問。税込・税抜の記載なし）", sourceIds: ["kamei"] },
        { label: "スタートプランのネット予約", value: "席のみの予約が対象。手数料はランチ 41円×予約人数、ディナー 205円×予約人数（税込・税抜の記載なし）", sourceIds: ["kamei"] },
        { label: "店舗ページの掲載", value: "楽天ぐるなびの店舗ページに無料で載せられる（月額固定費無料の加盟プランがある）", sourceIds: ["kamei"] },
        { label: "無断キャンセル保険", value: "一定の加盟条件を満たせば無料で使える", sourceIds: ["kamei"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "契約期間", value: "年間契約。解約の申し出がない限り自動で更新", sourceIds: ["kamei"] },
        { label: "途中解約の違約金", value: "かからない（公式のよくある質問）", sourceIds: ["kamei"] },
        { label: "申込み・相談の窓口", value: "ぐるなびPRO（お店向けサイト）の問い合わせから。加盟店とそうでないお店で窓口が分かれている", sourceIds: ["kamei", "promo"] },
      ],
    },
    {
      title: "しくみ・できること",
      rows: [
        { label: "店舗ページ", value: "当日の空席情報・最新情報・予約情報など、お店の「今」をリアルタイムに出せる", sourceIds: ["promo"] },
        { label: "ネット予約", value: "24時間365日受付。「即時予約」や「ポイント付与」で予約数を増やすねらいの機能がある", sourceIds: ["promo"] },
        { label: "管理画面", value: "加盟店は「加盟店管理画面」で店舗ページと予約を管理する", sourceIds: ["pro"] },
        { label: "予約台帳", value: "「ぐるなび台帳」はぐるなびネット予約とつながり、予約が自動で入る。POSとつなげると会計データも顧客情報としてためられる", sourceIds: ["mgmt"] },
        { label: "電話予約の自動受付", value: "ぐるなび台帳のオプションで、電話の予約を自動で受ける機能がある", sourceIds: ["mgmt"] },
        { label: "事前決済", value: "予約のときにクレジットカードで先に払ってもらう機能があり、無断キャンセルの対策になる", sourceIds: ["kamei"] },
      ],
    },
    {
      title: "海外のお客さん・ほかのサービス",
      rows: [
        { label: "外国語版", value: "楽天ぐるなび外国語版は4言語で情報を出す。事前決済の予約や、コンシェルジュの電話仲介がある", sourceIds: ["promo"] },
        { label: "外国語版の管理", value: "日本語の管理画面（PRO for 飲食店）でまとめて管理。海外からの予約もいつもの予約管理画面に自動で入る", sourceIds: ["kamei"] },
        { label: "海外のサービスとの連携", value: "外国語版に載せると、Google や Tripadvisor などへ予約の空き（在庫）が自動で連携される", sourceIds: ["kamei"] },
        { label: "Googleマップの運用代行", value: "「GBPまるごとサポート」でGoogleビジネスプロフィールの更新・投稿を代行。運用の実績は13,000店舗以上（公式の記載）", sourceIds: ["kamei"] },
        { label: "代行の条件", value: "インバウンド対策は「GBPまるごとサポート」＋「インバウンド定期商品」の契約が必要。口コミへの返信の代行はMプラン以上", sourceIds: ["kamei"] },
      ],
    },
  ],
  notes: [
    { text: "お店を探す人向けのサイトの名前は「楽天ぐるなび」。お店向けの案内サイトは「ぐるなびPRO」（運営は株式会社ぐるなび）。", sourceIds: ["promo", "pro"] },
  ],
  toConfirm: [
    "販促プランの金額とスタートプランの手数料が税込か税抜か：公式のよくある質問に記載なし。見積・契約書で確かめる。",
    "ベーシック・ライトの中身の違い（上に出る・写真の数など）：公式のよくある質問に記載なし。資料請求・見積で確かめる。",
    "初期費用：公式ページに記載なし。",
    "無断キャンセル保険の「一定の加盟条件」：公式ページに中身の記載なし。",
    "GBPまるごとサポートの料金・Mプランの中身：公式ページに金額の記載なし。",
  ],
  sources: [
    { id: "kamei", label: "ぐるなび掲載・ネット予約利用のご案内（ぐるなびPRO 公式）", url: "https://lp.pro.gnavi.co.jp/kamei/", checkedDate: "2026-12-15" },
    { id: "promo", label: "ぐるなびPRO 販促・集客サービス", url: "https://pro.gnavi.co.jp/service/promotion/", checkedDate: "2026-12-15" },
    { id: "mgmt", label: "ぐるなびPRO 予約管理（ぐるなび台帳）", url: "https://pro.gnavi.co.jp/service/management/", checkedDate: "2026-12-15" },
    { id: "pro", label: "ぐるなびPRO トップ", url: "https://pro.gnavi.co.jp/", checkedDate: "2026-12-15" },
  ],
};

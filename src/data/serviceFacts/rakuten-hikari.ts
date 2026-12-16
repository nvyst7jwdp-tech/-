import type { ServiceFacts } from "../serviceFactsTypes.ts";

export const FACTS: ServiceFacts = {
  conclusion: "楽天ひかりは光コラボ。月額は集合4,180円・戸建5,280円（税込）で、ルーターは自分で用意する",
  groups: [
    {
      title: "料金（税込）",
      rows: [
        { label: "マンションプラン（集合住宅）", value: "3,800円（税込4,180円）/月", sourceIds: ["price", "top"] },
        { label: "ファミリープラン（戸建）", value: "4,800円（税込5,280円）/月", sourceIds: ["price", "top"] },
        { label: "申しこんだ月", value: "月の途中の申しこみでも日割りせず、初月は無料", sourceIds: ["price"] },
        { label: "ブロードバンドユニバーサルサービス料", value: "料金表に別の項目として記載（2026年3月利用分のみ 2円〈税込2.2円〉/月と記載）", sourceIds: ["price"] },
        { label: "IPv6（クロスパス）", value: "追加料金なし。データ量の上限なし", sourceIds: ["ipv6"] },
      ],
    },
    {
      title: "初期費用・工事費（税込）",
      rows: [
        { label: "初期登録費", value: "新規（フレッツ光の利用なし）880円、転用・事業者変更 1,980円", sourceIds: ["price"] },
        { label: "標準工事費（新規）", value: "派遣工事あり 22,000円（24回なら916円/月）、派遣なし・配線調整あり 11,660円、派遣なし・配線調整なし 3,300円", sourceIds: ["price"] },
        { label: "転用・事業者変更の工事費", value: "基本は工事なしで0円。回線の種類や端末を変えるときは11,660円（派遣あり）か3,300円（派遣なし）", sourceIds: ["price"] },
        { label: "土日・祝日の工事", value: "3,300円が加わる", sourceIds: ["price"] },
        { label: "時間帯を指定する工事", value: "昼間（9:00〜16:00）12,100円。夜間・深夜は東西で金額が違う", sourceIds: ["price"] },
        { label: "工事費の実質0円の特典", value: "工事費22,000円までの24回払い分（最大916円/月）を24か月ポイントで返す。楽天ひかりと「Rakuten最強プラン」など対象の楽天モバイルを両方使っている月が対象。途中で解約すると残りは出ない", sourceIds: ["top"] },
      ],
    },
    {
      title: "契約・解約",
      rows: [
        { label: "契約解除料", value: "マンション 3,800円（税込4,180円）、ファミリー 4,800円（税込5,280円）", sourceIds: ["price"] },
        { label: "契約期間・無料で解約できる時期", value: "適用されているキャンペーンで違う。「ご契約内容のお知らせ」かメンバーズステーションで確かめる", sourceIds: ["price"] },
        { label: "NTTのレンタル機器を返さないとき", value: "請求の上限は回線終端装置（ONU）14,000円、VDSL宅内装置3,000円など（不課税）", sourceIds: ["price"] },
      ],
    },
    {
      title: "始め方・必要なもの",
      rows: [
        { label: "開通までの目安", value: "申しこんだ日から、最短で申しこみの翌月に開通", sourceIds: ["flow"] },
        { label: "転用・事業者変更", value: "今の回線から「承諾番号」を取ってから申しこむ", sourceIds: ["flow", "price"] },
        { label: "ルーター", value: "開通工事か利用開始日の当日までに、IPv6（クロスパス）対応ルーターを用意する", sourceIds: ["flow"] },
        { label: "派遣工事の立ち会い", value: "1時間程度。壁に1cmほどの穴をあける場合があり、建物の持ち主の承諾を先にとる", sourceIds: ["flow"] },
        { label: "派遣工事がないとき", value: "利用開始日に自分で機器をつなぐ。NTTの機器が必要なら利用開始日の2日前までに届く", sourceIds: ["flow"] },
      ],
    },
    {
      title: "楽天のサービスとのつながり",
      rows: [
        { label: "SPU（楽天市場のポイントアップ）", value: "Rakuten Turboか楽天ひかりを契約中で+2倍（エントリーが必要）", sourceIds: ["top"] },
        { label: "楽天モバイルと一緒に使う特典", value: "楽天ひかりを初めて申しこみ＋楽天モバイル利用で1,000ポイント（期間限定ポイント・進呈日を含め6か月有効）の「最強おうちプログラム」を案内。くわしい条件は公式のページで確かめる", sourceIds: ["top"] },
      ],
    },
  ],
  toConfirm: [
    "お店・法人の名義で申しこめるか：今回開いた楽天ひかりのページには記載が見当たらなかったため。",
    "キャンペーン（工事費実質0円・最強おうちプログラム）の受付期間：ページに終わりの日の記載がなく、変わることがあるため、申しこむ日に確かめる。",
    "契約期間と、今の契約者の解除料：キャンペーンや申しこみ時期で違うため。",
  ],
  sources: [
    { id: "top", label: "楽天ひかり トップ（公式）", url: "https://network.mobile.rakuten.co.jp/hikari/", checkedDate: "2026-12-15" },
    { id: "price", label: "楽天ひかり 料金表（公式）", url: "https://network.mobile.rakuten.co.jp/hikari/fee/pricelist/", checkedDate: "2026-12-15" },
    { id: "flow", label: "楽天ひかり お申し込みの流れ（公式）", url: "https://network.mobile.rakuten.co.jp/hikari/flow/", checkedDate: "2026-12-15" },
    { id: "ipv6", label: "楽天ひかり IPv6通信（公式）", url: "https://network.mobile.rakuten.co.jp/hikari/internet/", checkedDate: "2026-12-15" },
  ],
};

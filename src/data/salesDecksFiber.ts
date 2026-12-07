// 商談モード：光回線・Wi-Fi の商材。出典はすべて公式サイト（2026-12-07 確認）。
// 申込区分（新規・転用・事業者変更）だけが違う商材は、1つの資料を共有する。
import { src, yen } from "./salesDeckKit";
import type { SalesDeck } from "./salesDeckKit";

// ---- BBIQ（prod-4-4／prod-4-6 取次）----
const BQ_PRICE = "bbiq-price";
const BQ_START = "bbiq-start";

export const BBIQ_DECK: SalesDeck = {
  productIds: ["prod-4-4", "prod-4-6"],
  productName: "BBIQ光",
  slides: [
    {
      kind: "cover",
      title: "BBIQ光 のご案内",
      catch: "九電グループ QTnet の光インターネット。プロバイダー料金込みで、九州全県に対応しています。",
      points: ["プロバイダー料金込み", "1ギガ・6ギガ・10ギガから選べる", "標準工事費 実質無料"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "回線とプロバイダーの請求が別々で分かりにくい",
        "開店・移転に合わせて、新しく光回線を引きたい",
        "レジ・決済・Wi-Fiを安定してつなぎたい",
      ],
    },
    {
      kind: "solution",
      title: "BBIQ光 でできること",
      items: [
        {
          head: "請求がひとつにまとまる",
          body: "プロバイダー料金込みの月額です。回線とプロバイダーを別々に契約する必要がありません。",
          sourceIds: [BQ_PRICE],
        },
        {
          head: "速さを選べる",
          body: "1ギガコース（九州全県）、6ギガ・10ギガコース（福岡県・長崎県・宮崎県・熊本県御船町）から選べます。",
          sourceIds: [BQ_PRICE],
        },
        {
          head: "はじめやすい初期費用",
          body: "標準工事費43,560円は「標準工事費相当割」で実質無料。契約事務手数料は880円です。",
          sourceIds: [BQ_PRICE],
        },
      ],
    },
    {
      kind: "priceList",
      title: "料金（ホームタイプ・プロバイダー料金込み）",
      plans: [
        {
          name: "1ギガコース",
          sub: "開通月 0円",
          items: [
            { label: "2〜12か月目", money: yen(2970, "月", [BQ_PRICE]) },
            { label: "13か月目以降", money: yen(5500, "月", [BQ_PRICE]) },
          ],
        },
        {
          name: "6ギガコース",
          sub: "開通月 0円",
          items: [
            { label: "2〜12か月目", money: yen(3740, "月", [BQ_PRICE]) },
            { label: "13か月目以降", money: yen(6270, "月", [BQ_PRICE]) },
          ],
        },
        {
          name: "10ギガコース",
          sub: "開通月 0円",
          items: [
            { label: "2〜12か月目", money: yen(3960, "月", [BQ_PRICE]) },
            { label: "13か月目以降", money: yen(6490, "月", [BQ_PRICE]) },
          ],
        },
        {
          name: "初期費用",
          items: [
            { label: "標準工事費（分割払い）", text: "43,560円 → 実質無料" },
            { label: "契約事務手数料", money: yen(880, "一括", [BQ_PRICE]) },
          ],
        },
      ],
      notes: [
        "Web・電話申込限定の料金で、2027年1月28日までのキャンペーン（月1,100円割引）・ギガスタート割（初年度 月1,430円割引）・BBIQつづけて割（月550円割引）・九電グループまとめてあんしん割（最大 月330円割引）を適用した場合です。",
        "マンションタイプは同じ建物の加入戸数で変わります（1ギガ・棟内LAN方式：2〜12か月目 月1,980〜3,080円、13か月目以降 月4,180〜5,280円）。",
        "最低利用期間（24か月）内の解約は1か月分の月額基本料相当、引込線を撤去する場合は11,000円がかかります。",
      ],
      sourceIds: [BQ_PRICE],
    },
    {
      kind: "flow",
      title: "開通までの流れ",
      routes: [
        {
          name: "BBIQ光",
          steps: ["エリアチェック", "お申し込み", "「登録内容のお知らせ」が届く", "開通工事の日程調整", "開通工事（立ち会い・約2時間）"],
        },
      ],
      notes: ["賃貸の戸建てや3階以下のアパート等は、オーナー・管理会社への光ケーブル引き込みの許可が必要です。"],
      sourceIds: [BQ_START],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の住所でエリアを確認します", "コース（1ギガ・6ギガ・10ギガ）を決めます", "お申し込みと工事日の調整を一緒に進めます"],
    },
  ],
  sources: [
    src(BQ_PRICE, "BBIQ 料金（公式）", "https://www.bbiq.jp/hikari/internet/price/"),
    src(BQ_START, "BBIQ 開通までの流れ（公式）", "https://www.bbiq.jp/hikari/start/"),
  ],
};

// ---- SoftBank 光＋（旧 SoftBank 光）（prod-4-17）----
const SBH_PRICE = "sbh-price";
const SBH_FLOW = "sbh-flow";

export const SOFTBANK_HIKARI_DECK: SalesDeck = {
  productIds: ["prod-4-17"],
  productName: "SoftBank 光＋",
  slides: [
    {
      kind: "cover",
      title: "SoftBank 光＋ のご案内",
      catch: "ソフトバンクの光回線。フレッツ光・光コラボからの乗り換えは工事不要です。",
      points: ["1ギガ・10ギガ", "フレッツ光・光コラボからは工事費0円", "ソフトバンク・ワイモバイルのスマホとセット割"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "お店やスタッフのスマホがソフトバンク・ワイモバイルで、通信費をまとめて下げたい",
        "今の光回線の料金を、工事なしで見直したい",
        "新しく光回線を引きたい",
      ],
    },
    {
      kind: "solution",
      title: "SoftBank 光＋ でできること",
      items: [
        {
          head: "工事なしで乗り換え",
          body: "フレッツ光・光コラボ（ドコモ光など）をお使いなら、転用・事業者変更の手続きで開通工事費は0円です（10ギガは新規契約・工事が必要）。",
          sourceIds: [SBH_PRICE, SBH_FLOW],
        },
        {
          head: "スマホとのセット割",
          body: "「おうち割 光セット」で、ソフトバンク・ワイモバイルのスマホ代が割引になります（指定オプション月550円〜が必要）。",
          sourceIds: [SBH_PRICE],
        },
        {
          head: "工事日はその場で決まる",
          body: "ウェブ・電話・ソフトバンクショップで申し込めて、工事日は最短その場で決まります。",
          sourceIds: [SBH_FLOW],
        },
      ],
    },
    {
      kind: "priceList",
      title: "料金（2年自動更新プラン）",
      plans: [
        {
          name: "1ギガ",
          items: [
            { label: "戸建て（ファミリー）", money: yen(6050, "月", [SBH_PRICE]) },
            { label: "マンション", money: yen(4510, "月", [SBH_PRICE]) },
          ],
        },
        {
          name: "10ギガ",
          sub: "ホームゲートウェイ（S）月550円が別途必要",
          items: [
            { label: "戸建て", money: yen(6380, "月", [SBH_PRICE]) },
            { label: "マンション", money: yen(6380, "月", [SBH_PRICE]) },
          ],
        },
        {
          name: "初期費用",
          items: [
            { label: "契約事務手数料", money: yen(4950, "一括", [SBH_PRICE]) },
            { label: "開通工事費（転用・事業者変更）", text: "0円" },
            { label: "開通工事費（新規・立ち会いあり）", money: yen(47520, "一括", [SBH_PRICE]) },
            { label: "開通工事費（新規・立ち会いなし）", money: yen(5280, "一括", [SBH_PRICE]) },
          ],
        },
      ],
      notes: [
        "工事費は2026年6月1日お申し込み分からの金額です。分割払い（立ち会いありは24回で月1,980円）も選べます。新規申込の回線工事費割引キャンペーンがあります。",
        "契約期間満了月の当月・翌月・翌々月以外の解約は、割引前の月額相当の解除料がかかります。自動更新なしプランは1ギガ戸建て月7,260円・マンション月5,720円です。",
      ],
      sourceIds: [SBH_PRICE],
    },
    {
      kind: "flow",
      title: "ご利用までの流れ",
      routes: [
        { name: "フレッツ光から乗り換え（転用）", steps: ["NTTで転用承諾番号を取得", "お申し込み", "本人確認書類の提出", "機器の接続・設定", "ご利用開始"] },
        { name: "新しく引く（新規）", steps: ["お申し込み（工事日を決める）", "本人確認書類の提出", "開通工事", "機器の接続・設定", "ご利用開始"] },
      ],
      notes: ["ウェブ・電話で申し込み、本人確認審査が終わっていれば、工事日は申込日の約6日後から選べます（店頭は約10日後から）。"],
      sourceIds: [SBH_FLOW],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今の回線（フレッツ光・光コラボかどうか）を確認します", "スマホのキャリアを確認して、セット割の金額をお出しします", "お申し込みと工事日の調整を一緒に進めます"],
    },
  ],
  sources: [
    src(SBH_PRICE, "SoftBank 光＋ 料金（公式）", "https://www.softbank.jp/internet/sbhikari/price/"),
    src(SBH_FLOW, "SoftBank 光＋ ご利用までの流れ（公式）", "https://www.softbank.jp/internet/sbhikari/order-flow/"),
  ],
};

// ---- SoftBank Air（prod-4-15）----
const SBA_PRICE = "sba-price";
const SBA_TOP = "sba-top";

export const SOFTBANK_AIR_DECK: SalesDeck = {
  productIds: ["prod-4-15"],
  productName: "SoftBank Air",
  slides: [
    {
      kind: "cover",
      title: "SoftBank Air のご案内",
      catch: "コンセントにさすだけ。工事がいらない、すぐにつながるインターネットです。",
      points: ["工事不要", "4G/5G 共通プラン", "ソフトバンク・ワイモバイルのスマホとセット割"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "建物の都合で光回線の工事ができない",
        "開店までに、すぐにインターネットを使いたい",
        "工事の立ち会いや初期費用をおさえたい",
      ],
    },
    {
      kind: "solution",
      title: "SoftBank Air でできること",
      items: [
        { head: "工事がいらない", body: "専用端末（Airターミナル）をコンセントにさすだけで使えます。だから初期費用も安くおさえられます。", sourceIds: [SBA_TOP] },
        { head: "スマホとのセット割", body: "「おうち割 光セット」で、ソフトバンク・ワイモバイルのスマホ代が割引になります。", sourceIds: [SBA_PRICE] },
        { head: "5Gエリアならもっと快適", body: "5G対象エリアに加えて、4Gエリアでも使えます（5Gエリアは限られます）。", sourceIds: [SBA_PRICE] },
      ],
    },
    {
      kind: "priceList",
      title: "料金",
      plans: [
        {
          name: "Airターミナル6を購入（48回払い）",
          items: [
            { label: "基本料金", money: yen(5698, "月", [SBA_PRICE]) },
            { label: "端末代（48回払い）", money: yen(1980, "月", [SBA_PRICE]) },
            { label: "月月割（2〜49か月目）", text: "−1,980円/月" },
          ],
        },
        {
          name: "Airターミナルをレンタル",
          sub: "5G対応機種はレンタルなし",
          items: [{ label: "基本料金＋レンタル料", money: yen(6237, "月", [SBA_PRICE]) }],
        },
        {
          name: "初期費用",
          items: [{ label: "契約事務手数料", money: yen(4950, "一括", [SBA_PRICE]) }],
        },
      ],
      notes: [
        "端末代は95,040円（2026年7月15日お申し込み分から）。月月割は基本料金からの割引で、解約すると終わります。",
        "このほかBBユニバーサルサービス料などがかかります。",
      ],
      sourceIds: [SBA_PRICE],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の場所が5G・4Gのエリアか確認します", "購入かレンタルかを決めます", "お申し込みをして端末を受け取ります"],
    },
  ],
  sources: [
    src(SBA_TOP, "SoftBank Air 公式", "https://www.softbank.jp/internet/air/"),
    src(SBA_PRICE, "SoftBank Air 料金（公式）", "https://www.softbank.jp/internet/air/price/"),
  ],
};

// ---- au光（auひかりプラス）（prod-4-1）----
// 公式の料金例はプロバイダ BIGLOBE・2年契約。ここでは公式に載っている内訳（ネット＋ルーター）だけを使う。
const AU_HOME = "au-plus-home";
const AU_MAN = "au-plus-mansion";

export const AU_HIKARI_DECK: SalesDeck = {
  productIds: ["prod-4-1"],
  productName: "auひかりプラス",
  slides: [
    {
      kind: "cover",
      title: "auひかりプラス のご案内",
      catch: "光回線の工事を待たずにすぐつながる。ルーターが届いたその日から5G通信で使えます。",
      points: ["工事前から5Gで使える", "1ギガ（全国）・10ギガ（一部エリア）", "工事費は実質0円"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "開店や移転に合わせてネットを使いたいのに、光回線の工事が間に合わない",
        "レジ・決済・Wi-Fiを光回線で安定してつなぎたい",
        "スマホがau・UQ mobileで、まとめて見直したい",
      ],
    },
    {
      kind: "solution",
      title: "auひかりプラス でできること",
      items: [
        {
          head: "届いた日から使える",
          body: "ハイブリッドホームルーターが届いたその日から5G通信でつながり、光回線の開通後は光回線で使えます。",
          sourceIds: [AU_HOME],
        },
        {
          head: "工事前の期間は0円",
          body: "「ひかり準備割」で、5G通信の利用開始から光回線開通まで、初月無料＋最大3か月 月5,500円割引（ネット＋ルーター分）になります。",
          sourceIds: [AU_HOME],
        },
        {
          head: "初期費用をおさえられる",
          body: "工事費（戸建て39,600円・マンション26,400円）は、初期費用相当額割で最大24か月かけて同じ額が割り引かれます。",
          sourceIds: [AU_HOME, AU_MAN],
        },
      ],
    },
    {
      kind: "priceList",
      title: "料金（光回線開通後・2年契約）",
      plans: [
        {
          name: "ホーム（戸建て）1ギガ",
          items: [
            { label: "ネット（プロバイダ料込み）", money: yen(5720, "月", [AU_HOME]) },
            { label: "ルーターレンタル（必須）", money: yen(858, "月", [AU_HOME]) },
          ],
        },
        {
          name: "マンション 1ギガ",
          items: [
            { label: "ネット（プロバイダ料込み）", money: yen(4642, "月", [AU_MAN]) },
            { label: "ルーターレンタル（必須）", money: yen(858, "月", [AU_MAN]) },
          ],
        },
        {
          name: "10ギガ（ホーム・マンション）",
          sub: "一部エリア",
          items: [
            { label: "ネット（プロバイダ料込み）", money: yen(6380, "月", [AU_HOME]) },
            { label: "ルーターレンタル（必須）", money: yen(858, "月", [AU_HOME]) },
          ],
        },
        {
          name: "初期費用",
          items: [
            { label: "サービス登録料", money: yen(4950, "一括", [AU_HOME]) },
            { label: "工事費（戸建て）", text: "39,600円 → 割引で相殺" },
            { label: "工事費（マンション）", text: "26,400円 → 割引で相殺" },
          ],
        },
      ],
      notes: [
        "公式の料金例（プロバイダ BIGLOBE・2年契約）の内訳です。プロバイダによって内容が変わります。Wi-Fiパック（月770円）は別です。",
        "2年契約の満了月とその翌月・翌々月以外の解約は、契約解除料3,102円がかかります。",
        "フレッツ光からの転用・事業者変更（タイプ3）は、登録料4,950円＋工事費3,300円です（初期費用相当額割はありません）。",
      ],
      sourceIds: [AU_HOME, AU_MAN],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の住所でエリア（1ギガ・10ギガ）を確認します", "建物のタイプ（戸建て・マンション）を確認します", "お申し込み後、ルーターが届いた日から使えます"],
    },
  ],
  sources: [
    src(AU_HOME, "auひかりプラス ホーム（公式）", "https://www.au.com/internet/auhikari_plus-home/"),
    src(AU_MAN, "auひかりプラス マンション（公式）", "https://www.au.com/internet/auhikari_plus-mansion/"),
  ],
};

// ---- eo光（prod-4-18／prod-4-11 トスアップ）----
// 月額の料金表は公式ページで画像・計算表示のため、文字で確認できた金額だけを使う。
const EO_NET = "eo-net";
const EO_LONG = "eo-long";
const EO_FLOW = "eo-flow";

export const EO_HIKARI_DECK: SalesDeck = {
  productIds: ["prod-4-18", "prod-4-11"],
  productName: "eo光",
  slides: [
    {
      kind: "cover",
      title: "eo光ネット のご案内",
      catch: "他社の影響を受けない「eo独自」の光回線とプロバイダー。いつでも快適に使えます。",
      points: ["独自回線で安定", "10ギガ・5ギガ・1ギガ", "標準工事費 実質無料（平日）"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "混み合う時間帯にネットが遅くなる",
        "ネット・電話・テレビの請求をまとめたい",
        "スマホがau・UQ mobile・mineoで、通信費をまとめて下げたい",
      ],
    },
    {
      kind: "solution",
      title: "eo光 でできること",
      items: [
        {
          head: "独自回線で混雑しにくい",
          body: "独自の光ファイバー網で提供し、地域ごとの混雑状況を見て自社で回線を増強しています。",
          sourceIds: [EO_NET],
        },
        {
          head: "電話・テレビ・スマホとセット",
          body: "電話・テレビとセットでおトクに。auスマートバリュー・UQ mobile 自宅セット割は、eo光ネットとeo光電話の契約で使えます。",
          sourceIds: [EO_NET],
        },
        {
          head: "長く使うほどおトク",
          body: "「長割」を申し込むと、3年目以降の月額が最大5%、6年目以降は最大10%割引。初期設定サポートは初回1回無料です。",
          sourceIds: [EO_NET, EO_LONG],
        },
      ],
    },
    {
      kind: "priceList",
      title: "費用について（ホームタイプ・メゾンタイプ）",
      plans: [
        {
          name: "月額料金",
          items: [
            { label: "10ギガ・5ギガ・1ギガ", text: "お見積り（コース・キャンペーンで変わります）" },
          ],
        },
        {
          name: "初期費用",
          items: [
            { label: "契約事務手数料", money: yen(3300, "一括", [EO_NET]) },
            { label: "標準工事費（24回払い）", text: "29,700円 → 同額を毎月割引" },
            { label: "土日祝日の工事", money: yen(3300, "回", [EO_NET]) },
          ],
        },
        {
          name: "長割の解約精算金（最低利用期間3年）",
          items: [
            { label: "10ギガコース", money: yen(5350, "回", [EO_LONG]) },
            { label: "5ギガコース", money: yen(4660, "回", [EO_LONG]) },
            { label: "1ギガコース", money: yen(4030, "回", [EO_LONG]) },
          ],
        },
      ],
      notes: [
        "標準工事費は、2か月目1,249円、3〜25か月目1,237円を毎月割引します。分割払いの途中で解約すると、残りを一括で支払います。",
        "月額料金は「即割」（2年間の利用が条件）を適用した料金が基本です。ブロードバンドユニバーサルサービス料が別途かかります。",
      ],
      sourceIds: [EO_NET, EO_LONG],
    },
    {
      kind: "flow",
      title: "ご利用までの流れ",
      routes: [{ name: "eo光ネット", steps: ["お申し込み", "宅内工事のご連絡", "開通工事", "ご利用開始"] }],
      notes: [],
      sourceIds: [EO_NET, EO_FLOW],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の住所が提供エリアか確認します", "コースと電話・テレビのセットを決めます", "料金シミュレーションで月額をお出しします"],
    },
  ],
  sources: [
    src(EO_NET, "eo光ネット 料金・特長（公式）", "https://eonet.jp/home/service/net/"),
    src(EO_LONG, "eo光ネット 長割（公式）", "https://eonet.jp/home/service/net/longplan/"),
    src(EO_FLOW, "eo光 ご利用までの流れ（公式）", "https://eonet.jp/home/flow/"),
  ],
};

// ---- コミュファじたくWi-Fi by au 5G（prod-4-19）----
const CF = "commufa-jitaku";

export const COMMUFA_WIFI_DECK: SalesDeck = {
  productIds: ["prod-4-19"],
  productName: "コミュファじたくWi-Fi",
  slides: [
    {
      kind: "cover",
      title: "コミュファじたくWi-Fi by au 5G のご案内",
      catch: "コンセントに挿すだけ。工事いらずの高速ネット（5G・Wi-Fi 7対応）です。",
      points: ["工事不要", "データ容量無制限", "月額3,580円（税込・2年間）"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["賃貸や集合住宅で、光回線の工事の許可が取れない", "すぐにWi-Fi環境を用意したい", "データ容量を気にせず使いたい"],
    },
    {
      kind: "solution",
      title: "コミュファじたくWi-Fi でできること",
      items: [
        { head: "コンセントに挿すだけ", body: "ルーターが届いたらコンセントにつなぐだけ。工事がいらないので、住まいや建物を選ばず導入できます。", sourceIds: [CF] },
        { head: "データ容量無制限", body: "月間のデータ量は無制限（スタンダードモード）。混雑時間帯は速度が制限される場合があります。", sourceIds: [CF] },
        { head: "乗りかえ費用の還元", body: "他社回線の契約解除料・撤去工事費相当分を最大50,000円分還元するキャンペーンがあります。", sourceIds: [CF] },
      ],
    },
    {
      kind: "priceList",
      title: "料金（ルーターレンタル料858円を含む）",
      plans: [
        {
          name: "自動更新あり（3年単位）",
          items: [
            { label: "2年間", money: yen(3580, "月", [CF]) },
            { label: "3年目以降", money: yen(5170, "月", [CF]) },
          ],
        },
        {
          name: "自動更新なし",
          items: [{ label: "月額料金", money: yen(5500, "月", [CF]) }],
        },
        {
          name: "初期費用",
          items: [{ label: "契約事務手数料", money: yen(5500, "一括", [CF]) }],
        },
      ],
      notes: [
        "自動更新ありは「じたくWi-Fi2年間割引キャンペーン」適用の料金です。更新期間（満了月とその翌月・翌々月）以外の解約は、1か月分の月額料金が契約解除料としてかかります。",
        "「じたくWi-Fi事務手数料24カ月割」で、月額から230円×24か月が割り引かれます。U29割引・光セット割引（どちらか1つ）で月330円割引。",
        "支払いにはクレジットカードの登録が必要です。",
      ],
      sourceIds: [CF],
    },
    {
      kind: "flow",
      title: "ご利用までの流れ",
      routes: [{ name: "コミュファじたくWi-Fi", steps: ["お申し込み", "ルーターを受け取る", "コンセントに挿して利用開始"] }],
      notes: ["住所によっては使えない場合があります。先に提供エリアを確認します。多数の端末を常時つなぐ使い方には、光回線（コミュファ光）が向いています。"],
      sourceIds: [CF],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の住所が提供エリアか確認します", "自動更新あり・なしを決めます", "お申し込み後、届いたルーターを挿して使い始めます"],
    },
  ],
  sources: [src(CF, "コミュファじたくWi-Fi by au 5G（公式）", "https://www.commufa.jp/services/information_jitakuwifi/")],
};

// ---- ドコモ光（prod-4-5 新規・OCN／prod-4-7 新規・GMO／prod-4-10 事業者変更／prod-4-14 転用）----
// 月額は公式の料金表（画像の代替テキスト）で確認。OCN・GMOとくとくBB はタイプA。
const DK_CHARGE = "docomo-hikari-charge";
const DK_TENYOU = "docomo-hikari-tenyou";
const DK_CHANGE = "docomo-hikari-change";
const DK_FREE = "docomo-hikari-koujiryo-free";

export const DOCOMO_HIKARI_DECK: SalesDeck = {
  productIds: ["prod-4-5", "prod-4-7", "prod-4-10", "prod-4-14"],
  productName: "ドコモ光",
  slides: [
    {
      kind: "cover",
      title: "ドコモ光 のご案内",
      catch: "プロバイダ料金込みの光回線。ドコモのスマホとセットで、毎月の通信費をおトクに。",
      points: ["プロバイダ料金込み（タイプA）", "ドコモ光セット割 スマホ1回線ごとに最大1,210円割引", "フレッツ光・光コラボからは工事なし"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: [
        "お店や家族のスマホがドコモで、通信費をまとめて下げたい",
        "回線とプロバイダの請求が別々で分かりにくい",
        "今の光回線から、工事なしで乗り換えたい",
      ],
    },
    {
      kind: "solution",
      title: "ドコモ光 でできること",
      items: [
        {
          head: "スマホ代がずっと割引",
          body: "同じ「ファミリー割引」グループに「ドコモ光」の契約者がいれば、スマホ1回線ごとに永年最大1,210円（税込）割引されます。",
          sourceIds: [DK_CHARGE],
        },
        {
          head: "工事なしで切り替え",
          body: "フレッツ光からは「転用」、他社の光コラボからは「事業者変更」で、回線をそのまま切り替えられます（契約事務手数料4,950円）。",
          sourceIds: [DK_TENYOU, DK_CHANGE],
        },
        {
          head: "新規工事料は実質0円",
          body: "新規のお申し込みは、工事料相当のdポイント（期間・用途限定）を24か月に分けてプレゼント。土日祝日の追加工事料などは対象外です。",
          sourceIds: [DK_FREE],
        },
      ],
    },
    {
      kind: "priceList",
      title: "料金（1ギガ タイプA・2年定期契約）",
      plans: [
        {
          name: "1ギガ",
          items: [
            { label: "マンション", money: yen(4400, "月", [DK_CHARGE]) },
            { label: "戸建て", money: yen(5720, "月", [DK_CHARGE]) },
          ],
        },
        {
          name: "10ギガ（タイプA）",
          sub: "戸建て・マンション同額",
          items: [{ label: "月額", money: yen(6380, "月", [DK_CHARGE]) }],
        },
        {
          name: "初期費用（1ギガ）",
          items: [
            { label: "契約事務手数料", money: yen(4950, "一括", [DK_CHARGE]) },
            { label: "工事料（新規・代表例）", money: yen(28600, "一括", [DK_CHARGE]) },
            { label: "工事料（転用・事業者変更）", text: "0円（速度そのまま）" },
          ],
        },
      ],
      notes: [
        "2年定期契約は自動更新です。更新期間（満了月とその翌月・翌々月）以外の解約は、戸建て5,500円・マンション4,180円（10ギガは5,500円）の解約金がかかります。",
        "定期契約なしは、1ギガでマンション5,500円・戸建て7,370円です。ブロードバンドユニバーサルサービス料が別途かかります。",
        "フレッツ光の割引サービス（にねん割など）の中途解約金はかかりません。",
      ],
      sourceIds: [DK_CHARGE],
    },
    {
      kind: "flow",
      title: "お申し込みの種類",
      routes: [
        { name: "フレッツ光から（転用）", steps: ["NTTで転用承諾番号を取得", "お申し込み", "切り替え（工事なし）", "ご利用開始"] },
        { name: "他社の光コラボから（事業者変更）", steps: ["今の事業者で事業者変更承諾番号を取得（有効15日間）", "お申し込み", "切り替え（工事なし）", "ご利用開始"] },
      ],
      notes: ["新しく光回線を引く場合は、お申し込みのあと開通工事があります。"],
      sourceIds: [DK_TENYOU, DK_CHANGE],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今の回線（フレッツ光・光コラボ・それ以外）を確認します", "ドコモのスマホの回線数を確認して、セット割の金額をお出しします", "承諾番号の取得からお申し込みまで一緒に進めます"],
    },
  ],
  sources: [
    src(DK_CHARGE, "ドコモ光 料金プラン（公式）", "https://www.docomo.ne.jp/internet/hikari/charge/"),
    src(DK_TENYOU, "ドコモ光 転用（公式）", "https://www.docomo.ne.jp/internet/hikari/tenyou/"),
    src(DK_CHANGE, "ドコモ光 事業者変更（公式）", "https://www.docomo.ne.jp/internet/hikari/collabo_change/"),
    src(DK_FREE, "ドコモ光 新規工事料実質0円特典（公式）", "https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/"),
  ],
};

// ---- フレッツ 光ネクスト（prod-4-16 ファミリー／prod-4-9 マンション）----
// プロバイダは別契約・別料金。東西で料金が違うところは分けて書く。
const FL_E_FAM = "flets-east-next";
const FL_E_MN = "flets-east-next-mansion";
const FL_W = "flets-west-price";

export const FLETS_NEXT_DECK: SalesDeck = {
  productIds: ["prod-4-16", "prod-4-9"],
  productName: "フレッツ 光ネクスト",
  slides: [
    {
      kind: "cover",
      title: "フレッツ 光ネクスト のご案内",
      catch: "NTT東日本・西日本の光回線。プロバイダを選んで組み合わせて使います。",
      points: ["最大概ね1Gbps（ギガラインタイプ）", "戸建て・マンションに対応", "ひかり電話も使える"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["開店・移転に合わせて、NTTの光回線を新しく引きたい", "プロバイダを自分で選んで契約したい", "固定電話もひかり電話でまとめたい"],
    },
    {
      kind: "solution",
      title: "フレッツ 光ネクスト でできること",
      items: [
        { head: "NTTの光回線を直接契約", body: "回線はNTT東日本・西日本と契約し、プロバイダは別に選んで契約します。", sourceIds: [FL_E_FAM, FL_W] },
        { head: "ひかり電話", body: "ひかり電話 基本プランは月550円です。", sourceIds: [FL_E_FAM] },
        { head: "Web申込で工事費がおトク", body: "公式サイトからのお申し込みは、工事費が電話からのお申し込みより1,100円安くなります。", sourceIds: [FL_E_FAM, FL_W] },
      ],
    },
    {
      kind: "priceList",
      title: "料金（回線のみ・プロバイダ料金は別）",
      plans: [
        {
          name: "戸建て（ファミリー）",
          sub: "東日本・西日本とも",
          items: [{ label: "基本料金", money: yen(5940, "月", [FL_E_FAM, FL_W]) }],
        },
        {
          name: "マンション（東日本）",
          sub: "建物で見込める契約数によって変わります",
          items: [
            { label: "16契約以上（プラン2）", money: yen(3355, "月", [FL_E_MN]) },
            { label: "8契約以上（プラン1）", money: yen(3795, "月", [FL_E_MN]) },
            { label: "4契約以上（ミニ）", money: yen(4455, "月", [FL_E_MN]) },
          ],
        },
        {
          name: "初期費用（公式サイトから新規申込）",
          items: [
            { label: "契約料", money: yen(880, "一括", [FL_E_FAM, FL_W]) },
            { label: "工事費（標準的な工事・戸建て）", money: yen(22000, "一括", [FL_E_FAM, FL_W]) },
          ],
        },
      ],
      notes: [
        "西日本のマンションは料金が異なります（例：プラン1 月4,070円・プラン2 月3,520円）。",
        "西日本は2027年4月1日のお申し込み分から工事費が改定されます（戸建て標準 27,500円）。公式サイト以外からの申込は工事費が1,100円高くなります。",
        "このほかプロバイダ料金・ブロードバンドユニバーサルサービス料がかかります。",
      ],
      sourceIds: [FL_E_FAM, FL_E_MN, FL_W],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["お店の住所が東日本・西日本のどちらか、提供エリアかを確認します", "建物のタイプ（戸建て・マンション）を確認します", "組み合わせるプロバイダを一緒に選びます"],
    },
  ],
  sources: [
    src(FL_E_FAM, "フレッツ 光ネクスト（NTT東日本・公式）", "https://flets.com/flets-hikari/next/"),
    src(FL_E_MN, "フレッツ 光ネクスト 集合住宅向け（NTT東日本・公式）", "https://flets.com/flets-hikari/next/mn_index.html"),
    src(FL_W, "フレッツ光 料金（NTT西日本・公式）", "https://flets-w.com/price/"),
  ],
};

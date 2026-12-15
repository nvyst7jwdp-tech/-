// 業務用エアコン（prod-5-1〜5-4）の研修スライド（資料型）で共通に使う部品。
// 入れ替えの流れ・法律（フロン排出抑制法）・補助金の考え方・4社の比べ表・商談の流れなど。
// 数字は各社の公式サイト・公式の発表資料で 2026-12-14 に確かめたものだけ。確かめられないものは「要確認」。
import type { DeckBlock, DeckChapter, DeckSource } from "./trainingDeckTypes";

export const AC_D = "2026-12-14";

/** 4社の資料で使う出典（比べ表で他社の公式も指すので、どの資料にも全部入れる） */
export const AIRCON_SOURCES: DeckSource[] = [
  // 日立
  { id: "hi-office", label: "日立 店舗・オフィス用エアコン（公式）", url: "https://www.hitachi-gls.co.jp/products/office/index.html", checkedDate: AC_D },
  { id: "hi-premium", label: "日立 省エネの達人プレミアム 特長（公式）", url: "https://www.hitachi-gls.co.jp/products/office/premium/", checkedDate: AC_D },
  { id: "hi-eco", label: "日立 省エネ性（公式）", url: "https://www.hitachi-gls.co.jp/products/office/premium/01.html", checkedDate: AC_D },
  { id: "hi-freeze", label: "日立 凍結洗浄（公式）", url: "https://www.hitachi-gls.co.jp/products/office/premium/08.html", checkedDate: AC_D },
  { id: "hi-exiida", label: "日立 exiida遠隔監視・予兆診断（公式）", url: "https://www.hitachi-gls.co.jp/products/office/premium/09.html", checkedDate: AC_D },
  { id: "hi-renewal", label: "日立 リニューアル（既設配管・配線の利用）（公式）", url: "https://www.hitachi-gls.co.jp/products/office/outunit/renewal.html", checkedDate: AC_D },
  { id: "hi-samusa", label: "日立 寒さ知らず 主な特長（公式）", url: "https://www.hitachi-gls.co.jp/products/office/samusa/features.html", checkedDate: AC_D },
  { id: "hi-lineup", label: "日立 室内ユニット ラインアップ（公式）", url: "https://www.hitachi-gls.co.jp/products/office/lineup/index.html", checkedDate: AC_D },
  { id: "hi-power", label: "日立 必要な馬力（目安）（公式）", url: "https://www.hitachi-gls.co.jp/products/office/knowledge/power_01.html", checkedDate: AC_D },
  { id: "hi-lease", label: "日立 リース＆ローン購入（公式）", url: "https://www.hitachi-gls.co.jp/solution/lease/", checkedDate: AC_D },
  { id: "hi-lease-finance", label: "日立 ファイナンスリース（月額料金例）（公式）", url: "https://www.hitachi-gls.co.jp/solution/lease/finance/", checkedDate: "2026-12-15" },
  { id: "hi-lease-support", label: "日立 サポートリース（月額料金例）（公式）", url: "https://www.hitachi-gls.co.jp/solution/lease/support/", checkedDate: "2026-12-15" },
  { id: "hi-lease-loan", label: "日立 ローン購入（支払額例）（公式）", url: "https://www.hitachi-gls.co.jp/solution/lease/purchase/", checkedDate: "2026-12-15" },
  { id: "hi-comfort", label: "日立 快適性（定格能力キープ・運転温度範囲・除霜）（公式）", url: "https://www.hitachi-gls.co.jp/products/office/premium/07.html", checkedDate: "2026-12-15" },
  { id: "hi-compact", label: "日立 コンパクト（室外ユニットの高さ・質量）（公式）", url: "https://www.hitachi-gls.co.jp/products/office/premium/05.html", checkedDate: "2026-12-15" },
  { id: "hi-reorg", label: "日立製作所・日立GLS 空調事業合弁会社の資本再編を完了（公式ニュースリリース 2025年8月1日）", url: "https://www.hitachi.com/ja-jp/press/articles/2025/08/0801/", checkedDate: "2026-12-15" },
  // 三菱電機
  { id: "me-slim", label: "三菱電機 Mr.SLIM（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/", checkedDate: AC_D },
  { id: "me-zr", label: "三菱電機 スリムZR（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/outdoorunit/zr/", checkedDate: AC_D },
  { id: "me-er", label: "三菱電機 スリムER（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/outdoorunit/er/", checkedDate: AC_D },
  { id: "me-zuba", label: "三菱電機 ズバ暖スリム（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/outdoorunit/zuba/", checkedDate: AC_D },
  { id: "me-kitchen", label: "三菱電機 厨房用天吊形（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/indoorunit/kitchen/", checkedDate: AC_D },
  { id: "me-rpfit", label: "三菱電機 リプレースFitマルチ（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/outdoorunit/rpfit/", checkedDate: AC_D },
  { id: "me-industry", label: "三菱電機 業種と広さで選ぶ（公式）", url: "https://www.mitsubishielectric.co.jp/ldm/slim/industry/", checkedDate: AC_D },
  { id: "me-melcool", label: "三菱電機 MELく～るLINK for スリム（公式）", url: "https://www.mitsubishielectric.co.jp/ldg/ja/air/guide/solution/melcool/slim/index.html", checkedDate: AC_D },
  { id: "me-pr2026", label: "三菱電機 2026年度 店舗・事務所用パッケージエアコン新製品発売（公式発表資料）", url: "https://www.mitsubishielectric.co.jp/ja/pr/2026/pdf/0121.pdf", checkedDate: AC_D },
  { id: "me-melcool-terms", label: "三菱電機 MELく～るLINK for スリム 重要事項説明・利用規約（公式PDF）", url: "https://www.mitsubishielectric.co.jp/ldg/ja/air/guide/solution/melcool/slim/pdf/melcool.pdf", checkedDate: "2026-12-15" },
  { id: "me-pr2025", label: "三菱電機 2025年度 店舗・事務所用パッケージエアコン新製品発売（公式発表資料）", url: "https://www.mitsubishielectric.co.jp/ja/pr/2025/pdf/0214.pdf", checkedDate: AC_D },
  // ダイキン
  { id: "dk-shop", label: "ダイキン スカイエア（店舗・オフィスエアコン）（公式）", url: "https://www.ac.daikin.co.jp/shopoffice", checkedDate: AC_D },
  { id: "dk-fsz", label: "ダイキン FIVE STAR ZEAS（公式）", url: "https://www.ac.daikin.co.jp/shopoffice/products/fivestarzeas", checkedDate: AC_D },
  { id: "dk-sugodan", label: "ダイキン スゴ暖ZEAS（公式）", url: "https://www.ac.daikin.co.jp/shopoffice/products/sugodanzeas", checkedDate: AC_D },
  { id: "dk-saving", label: "ダイキン 店舗・オフィスエアコンの省エネ（公式）", url: "https://www.ac.daikin.co.jp/shopoffice/products/energy_saving", checkedDate: AC_D },
  { id: "dk-pw", label: "ダイキン 馬力の選び方（公式）", url: "https://www.ac.daikin.co.jp/shopoffice/info/pw", checkedDate: AC_D },
  { id: "dk-price", label: "ダイキン 業務用エアコン ご購入価格の目安（公式）", url: "https://www.ac.daikin.co.jp/customercenter/price/sa", checkedDate: AC_D },
  { id: "dk-lease", label: "ダイキン リース・サブスク（公式）", url: "https://www.ac.daikin.co.jp/customercenter/lease", checkedDate: AC_D },
  { id: "dk-zc", label: "ダイキン ZEAS Connect（公式）", url: "https://www.ac.daikin.co.jp/shopoffice/zeas_connect", checkedDate: AC_D },
  { id: "dk-after", label: "ダイキン アフターサービス（公式）", url: "https://www.ac.daikin.co.jp/shopoffice/info/after_service", checkedDate: AC_D },
  { id: "dk-subsidy", label: "ダイキン 補助金情報検索（公式）", url: "https://www.ac.daikin.co.jp/customercenter/useful/subsidy", checkedDate: AC_D },
  { id: "dk-furon", label: "ダイキン フロン排出抑制法について（公式）", url: "https://www.ac.daikin.co.jp/furon", checkedDate: AC_D },
  { id: "dk-lease-business", label: "ダイキン ビジネスリース（料率）（公式）", url: "https://www.ac.daikin.co.jp/lease/business", checkedDate: "2026-12-15" },
  { id: "dk-lease-warranty", label: "ダイキン 安心保証リース（料率）（公式）", url: "https://www.ac.daikin.co.jp/lease/warranty", checkedDate: "2026-12-15" },
  { id: "dk-about", label: "ダイキン 空調専門メーカー ダイキンの製品が選ばれる理由（公式）", url: "https://www.ac.daikin.co.jp/customercenter/about/product", checkedDate: "2026-12-15" },
  { id: "dk-oilmist", label: "ダイキン 工場用ZEAS（オイルミスト・粉塵環境向け）（公式）", url: "https://www.ac.daikin.co.jp/setubi/products/lampblack", checkedDate: "2026-12-15" },
  { id: "dk-furon-check", label: "ダイキン フロン排出抑制法の点検の解説（公式）", url: "https://www.ac.daikin.co.jp/customercenter/useful/article/16", checkedDate: AC_D },
  // 東芝（日本キヤリア）
  { id: "tc-office", label: "日本キヤリア 店舗・オフィス用エアコン（公式）", url: "https://www.toshiba-carrier.co.jp/products/office/index_j.htm", checkedDate: AC_D },
  { id: "tc-plasma", label: "日本キヤリア プラズマ空清（公式）", url: "https://www.toshiba-carrier.co.jp/products/office/plasma_air_purifier.htm", checkedDate: AC_D },
  { id: "tc-warranty", label: "日本キヤリア 店舗・オフィス用カスタムエアコン長期保証制度（公式）", url: "https://www.toshiba-carrier.co.jp/support/extended_warranty/index_j.htm", checkedDate: AC_D },
  { id: "tc-update", label: "日本キヤリア 機器更新（公式）", url: "https://www.toshiba-carrier.co.jp/support/maintenance/update/index_j.htm", checkedDate: AC_D },
  { id: "tc-support", label: "日本キヤリア サポート（公式）", url: "https://www.toshiba-carrier.co.jp/support/index_j.htm", checkedDate: AC_D },
  { id: "tc-catalog", label: "日本キヤリア 店舗・オフィス用カスタムエアコン 総合カタログ2026年9月（公式デジタルカタログ）", url: "https://cjc.icata.net/iportal/oc.do?v=CJC00001&d=CJCD01&c=090_90_9999_1&p=1", checkedDate: "2026-12-15" },
  { id: "tc-company", label: "日本キヤリア 企業情報（公式）", url: "https://www.toshiba-carrier.co.jp/company/index_j.htm", checkedDate: AC_D },
  // 国
  { id: "env-furon", label: "環境省 フロン排出抑制法の概要（第一種特定製品の管理者向け説明会資料 令和5年度）", url: "https://www.env.go.jp/earth/furon/files/r05_kanrisya.pdf", checkedDate: "2026-12-15" },
];

/** 商談前にどの社でも確かめること（toConfirm に足す） */
export const AC_TO_CONFIRM_COMMON = [
  "自社（ぐるポ）で取り次ぐときのリースの会社・期間・審査・月額の出し方（基本の資料にも「要確認」とある）",
  "現地調査と工事をどの販売店・工事会社が行うか、工事の日数（台数・建物で変わる）",
  "その地域・その年度に使える補助金と、申請の時期（工事の前か後か）",
];

// ===== 法律・補助金（お店に見せる） =====
export function acRulesChapter(prefix: string, makerNote: DeckBlock): DeckChapter {
  return {
    id: `${prefix}-rules`,
    audience: "store",
    kind: "overview",
    title: "古いエアコンを使い続けるときの注意と、決まりごと",
    shortLabel: "法律・補助金",
    conclusion: "業務用エアコンは法律で点検と記録が決まっている。古い冷媒の機械ほど修理が難しくなる",
    blocks: [
      {
        type: "cards",
        title: "古い機械で起きやすいこと",
        tone: "caution",
        items: [
          {
            icon: "clock",
            title: "使って5年ほどから不具合が出ることも",
            body: "使い方によっては、5年ほどで不具合が出ることがあるとメーカーが案内している。定期的な点検が大事",
            sourceIds: ["dk-after"],
          },
          {
            icon: "x",
            title: "古い冷媒「R22」は手に入りにくい",
            body: "20年以上前の機械はR22という冷媒が主流だった。R22は2019年に生産が終わり、2020年に実質全廃。修理で足すガスが手に入りにくく、高くなる見込み",
            sourceIds: ["tc-update"],
          },
          {
            icon: "yen",
            title: "古い機械は電気代の差が出やすい",
            body: "15年前のモデルと最新のモデルでは電気代に大きな差が出るとメーカーが案内している（金額はお店の使い方で違うので、試算はメーカーの道具や見積で出す）",
            sourceIds: ["dk-saving"],
          },
        ],
      },
      {
        type: "table",
        title: "フロン排出抑制法で、お店（管理者）がすること",
        lead: "業務用エアコンを使うお店・会社は「管理者」として、点検と記録が決まっている",
        columns: ["すること", "中身", "守らないと"],
        rows: [
          { head: "簡易点検", cells: ["すべての機器で3か月に1回以上。お店の人が自分で見てよい", "指導・勧告・命令に従わないと罰金の対象"] },
          { head: "定期点検", cells: ["圧縮機の定格出力でエアコンは50kW以上が1年に1回以上、7.5kW以上50kW未満が3年に1回以上（冷凍冷蔵機器は7.5kW以上で1年に1回以上）。十分な知見を持つ人が行う", "命令に違反すると50万円以下の罰金"] },
          { head: "記録の保存", cells: ["点検・修理・ガスの補充・回収の記録を、設置から廃棄まで残し、廃棄後も3年間保存", "命令に違反すると罰金の対象"] },
          { head: "捨てるとき", cells: ["フロンの回収が必要。廃棄のときの書類も廃棄後3年間保存", "回収を怠ると50万円以下の罰金、書類の保存違反は30万円以下の罰金（行政指導を経ずに罰の対象）"] },
          { head: "点検の自動化", cells: ["2022年8月の改正で、冷媒漏えい検知サービスによる簡易点検の自動化が認められた", { text: "—", tone: "muted" }] },
        ],
        checked: [{ label: "ダイキンの法律の解説", date: AC_D }, { label: "環境省の説明資料", date: "2026-12-15" }],
        sourceIds: ["dk-furon", "dk-furon-check", "env-furon"],
        latestNotice: true,
        notes: [
          "定期点検の頻度の分かれ目は、環境省の説明資料（令和5年度）で確かめた。お店の機械の定格出力は銘板・仕様書で見る",
          "法律の中身は、メーカーの公式の解説で確かめたもの。くわしくは国の資料や工事会社に確かめる",
        ],
      },
      {
        type: "points",
        title: "補助金の考え方",
        items: [
          "国や市区町村に、空調の新設・入れ替えに使える補助金があることがある。地域と設備から探せる",
          "同じ「空調」でも、機種によっては対象外。要件（省エネの基準など）を必ず確かめる",
          "公募の状況は随時変わる。最新の公募要領と申請窓口で確かめる",
          "申請の時期（工事の前に申し込む必要があるか）は補助金ごとに違うので、契約や工事の日を決める前に確かめる",
          "営業から「必ずもらえます」とは言わない。「使えるものがないか一緒に調べます」と言う",
        ],
        sourceIds: ["dk-subsidy"],
      },
      makerNote,
    ],
  };
}

// ===== 入れ替え工事の日のお店の動き（お店に見せる） =====
export function acStoreFlowChapter(prefix: string, makerBlock: DeckBlock): DeckChapter {
  return {
    id: `${prefix}-store-flow`,
    audience: "store",
    kind: "store_flow",
    title: "入れ替え工事の前・当日・あと",
    shortLabel: "工事の流れ",
    conclusion: "お店がすることは、日にちを決めて場所をあけること。撤去・ガスの回収・据付・試運転は工事会社が行う",
    blocks: [
      {
        type: "steps",
        title: "工事の前",
        steps: [
          { title: "日にちを決める", body: "定休日や空いている時間に合わせられるか、工事会社と相談する。日数は台数・建物で変わる", who: "お店・工事会社", days: "要確認" },
          { title: "場所をあける", body: "室内機の下の席・棚、室外機のまわり、搬入の通り道をあけておく", who: "お店" },
          { title: "大家・管理会社に伝える", body: "テナントなら、工事の許可と、共用部（屋上・廊下）を使う連絡をしておく", who: "お店" },
        ],
      },
      {
        type: "steps",
        title: "工事の当日",
        steps: [
          { title: "古い機械のガスを回収", body: "捨てる前にフロンを回収するのは法律の決まり。回収の書類は廃棄後3年間保存する", who: "工事会社", say: "「ガスの回収の書類は、あとでお渡しするので保管してください」" },
          { title: "撤去・据付", body: "室内機・室外機を外して新しい機械を付ける。配管・配線が使えるかは事前の調査で決める", who: "工事会社" },
          { title: "試運転・使い方の説明", body: "冷房・暖房が動くかを確かめ、リモコンの使い方とお手入れを説明する", who: "工事会社・お店" },
        ],
        sourceIds: ["dk-furon"],
      },
      {
        type: "steps",
        title: "使い始めてから",
        steps: [
          { title: "3か月に1回の簡易点検", body: "すべての機器で決まっている。目で見て異常がないかを確かめ、記録する", who: "お店" },
          { title: "フィルターのお手入れ", body: "汚れると効きが落ちる。お手入れの間隔は機種の説明書で確かめる", who: "お店" },
          { title: "調子が悪いとき", body: "買った販売店か、メーカーの修理窓口に連絡する", who: "お店" },
        ],
        sourceIds: ["dk-furon-check"],
      },
      makerBlock,
    ],
  };
}

// ===== 相談から使い始めるまで（お店に見せる） =====
export function acFlowChapter(prefix: string, makerPoints: string[], makerSources: string[]): DeckChapter {
  return {
    id: `${prefix}-apply`,
    audience: "store",
    kind: "flow",
    title: "相談から使い始めるまで",
    shortLabel: "相談〜開始",
    conclusion: "今の機械を聞く → 持ち主を確かめる → 現地調査 → 見積・審査 → 工事。日数は現地調査のあとに決まる",
    keep: { kinds: ["flow"] },
    blocks: [
      {
        type: "steps",
        steps: [
          { title: "今の機械を聞く", body: "メーカー・型番・製造年（室外機・室内機の銘板）、台数、困っていること", who: "営業・お店", say: "「室外機の横に貼ってある銘板の写真を撮らせてもらえますか？」" },
          { title: "持ち主を確かめる", body: "テナントの設備か、大家・ビルの設備か。大家の設備ならお店だけでは決められない", who: "営業・お店" },
          { title: "現地調査", body: "広さ・天井の形・室外機の置き場・電源（動力200Vなど）・配管・搬入の通り道を見る", who: "販売店・工事会社", days: "要確認" },
          { title: "機種選び・見積", body: "広さと業種から馬力を選び、機器と工事の見積を出す。買い方（購入・リース・ローン）も決める", who: "販売店・工事会社" },
          { title: "申込・審査", body: "リース・ローンは事前の審査がある", who: "お店", days: "要確認" },
          { title: "工事・使い始め", body: "撤去・ガスの回収・据付・試運転。使い始めたら3か月に1回の簡易点検", who: "工事会社・お店", days: "要確認" },
        ],
        note: "申込から工事までの日数は、機種・台数・建物・時期で変わる（要確認）。夏・冬の前は工事が混みやすいので早めに相談する",
      },
      { type: "points", title: "このメーカーで確かめること", items: makerPoints, sourceIds: makerSources },
      {
        type: "points",
        title: "準備するもの",
        items: [
          "今のエアコンの銘板の写真（室外機・室内機）",
          "お店の図面か、広さの分かるもの",
          "大家・管理会社の工事の許可（テナントのとき）",
          "リース・ローンの審査に要る書類（各社の公式に一覧がない。要確認）",
          "工事に立ち会える日の候補",
        ],
      },
    ],
  };
}

// ===== 4社の比べ表（どちらにも） =====
export function acCompareChapter(prefix: string, highlightCol: number, makerNote: string): DeckChapter {
  return {
    id: `${prefix}-compare`,
    audience: "both",
    kind: "comparison",
    title: "4つのメーカーを比べる",
    shortLabel: "他社との比較",
    conclusion: "どのメーカーも寒冷地向け・省エネの上位機・遠隔監視がある。違いは得意な機能と、価格の出し方",
    keep: { kinds: ["comparison"] },
    blocks: [
      {
        type: "table",
        title: "日立・三菱電機・ダイキン・東芝（日本キヤリア）",
        lead: "各社の公式サイト・公式の発表資料に書かれていることだけを並べた",
        columns: ["項目", "日立", "三菱電機", "ダイキン", "東芝（日本キヤリア）"],
        rows: [
          {
            head: "主なシリーズ",
            cells: [
              "省エネの達人プレミアム／省エネの達人",
              "スリムZR（上位）／スリムER（標準）",
              "FIVE STAR ZEAS（上位）／Eco-ZEAS（標準）",
              "ウルトラパワーエコ／スーパーパワーエコゴールド／スマートエコneo",
            ],
          },
          {
            head: "寒い地域向け",
            cells: ["寒さ知らず（80〜160型）", "ズバ暖スリム（DH・Hシリーズ）", "スゴ暖ZEAS", "暖太郎"],
          },
          {
            head: "暑さへの強さ",
            cells: [
              "省エネの達人プレミアム（40〜160型）：外気温43℃まで定格冷房能力、52℃まで冷房運転",
              "スリムZR：外気温43℃まで定格冷房能力、52℃まで冷房運転",
              "FIVE STAR ZEAS：外気温43℃でも定格能力、50℃でも運転",
              "ウルトラパワーエコ：外気温43〜46℃まで定格冷房能力（形で違う）、52℃まで冷房運転",
            ],
          },
          {
            head: "寒さへの強さ",
            cells: [
              "寒さ知らず：外気温-15℃（湿球）で業界トップクラスの暖房能力（てんかせ4方向と組み合わせ）",
              "ズバ暖：-15℃まで定格暖房能力（ピーク時）、-25℃まで暖房運転",
              "スゴ暖ZEAS：外気温-25℃でもOK",
              "暖太郎：外気温-20℃まで定格暖房能力（ピーク時）、-27℃（湿球）まで暖房運転",
            ],
          },
          {
            head: "清潔さ・空気",
            cells: [
              "凍結洗浄（熱交換器に霜を付けて溶かし汚れを落とす）",
              "厨房用天吊形（ステンレス・使い捨てのオイルミストフィルター）",
              "ドレン詰まりを取る運転・天井裏の結露を抑えるキット",
              "プラズマ空清（天井カセット4方向・天井吊に標準搭載）",
            ],
          },
          {
            head: "遠隔で見守る",
            cells: ["exiida遠隔監視・予兆診断（有料の契約）", "MELく～るLINK for スリム／Lite", "ZEAS Connect に空調管理サポート", "冷媒漏えい検知システム（対象機種あり）"],
          },
          {
            head: "価格の出し方",
            cells: [
              { text: "公式サイトに機器の価格の一覧なし（見積）", tone: "check" },
              "新製品の事業者向け積算見積価格（税抜）を発表資料に掲載",
              "機器＋工事の目安価格を掲載（3馬力以下で50〜60万円など）",
              "総合カタログに機器の希望小売価格（税・工事費などは別）",
            ],
          },
          {
            head: "買い方・保証",
            cells: [
              "リース4〜10年・ローン2〜7年（事業者向け・提携リース会社）",
              { text: "メーカーとしてのリースは公式に記載なし（要確認）", tone: "check" },
              "ビジネスリース・安心保証リース・ZEAS Connect（月額の利用サービス）",
              "長期保証5・7・10年（有料・設置から3か月以内に申込）、保証延長リース4〜10年（みずほ東芝リース）",
            ],
          },
        ],
        highlightCol,
        checked: [
          { label: "日立", date: AC_D },
          { label: "三菱電機", date: AC_D },
          { label: "ダイキン", date: AC_D },
          { label: "日本キヤリア", date: AC_D },
        ],
        sourceIds: [
          "hi-office",
          "hi-samusa",
          "hi-premium",
          "hi-freeze",
          "hi-exiida",
          "hi-lease",
          "me-zr",
          "me-zuba",
          "me-kitchen",
          "me-melcool",
          "me-pr2026",
          "dk-fsz",
          "dk-sugodan",
          "dk-price",
          "dk-lease",
          "dk-zc",
          "tc-office",
          "tc-plasma",
          "tc-warranty",
          "tc-support",
          "hi-comfort",
          "tc-catalog",
        ],
        latestNotice: true,
        notes: [
          "「業界トップクラス」などは、各社が条件つきで書いている言葉。条件（組み合わせる室内機・時点）を落として言わない",
          "空いているマスは公式で確かめられなかったところ。「ない」という意味ではない",
        ],
      },
      { type: "note", tone: "info", body: makerNote },
      {
        type: "points",
        title: "比べるときの話し方",
        items: [
          "「どこが一番いいか」ではなく、お店の困りごと（暑い・寒い・油・電気代・管理の手間）に合う機能で選ぶ",
          "今と同じメーカーにすると、操作や点検の窓口が変わらず、お店が慣れやすい（配管が使えるかは調査で決まる）",
          "価格はメーカーより、機種・台数・工事の中身で大きく変わる。見積を並べて比べる",
        ],
      },
    ],
  };
}

// ===== 商談の流れ（営業） =====
export function acSalesFlowChapter(prefix: string, proposeSay: string): DeckChapter {
  return {
    id: `${prefix}-sales-flow`,
    audience: "sales",
    kind: "sales_flow",
    title: "商談の流れ",
    shortLabel: "商談の流れ",
    conclusion: "銘板で年数を確かめ、持ち主を聞いてから、困りごとに合う機能と買い方を出す",
    blocks: [
      {
        type: "steps",
        steps: [
          { title: "最初の一言", body: "エアコンの年数と困りごとを聞く許可をもらう", say: "「エアコン、夏や冬に効きが悪いことはありませんか？2分だけお話しさせてください」" },
          { title: "年数を確かめる", body: "室外機の銘板で製造年と型番を見る。10年をこえていれば入れ替えの話がしやすい", say: "「室外機の横の銘板を見てもいいですか？何年に作られたものか分かります」" },
          { title: "持ち主を聞く", body: "テナントの設備か、大家・ビルの設備か。大家のものなら大家への相談から", say: "「このエアコンはお店のものですか？大家さんのものですか？」" },
          { title: "提案", body: "困りごとに合う機能と、メーカーの公式に書いてある特長で話す", say: proposeSay },
          { title: "買い方と次の一歩", body: "購入・リース・ローンの違いを話し、現地調査の日を決める", say: "「まずは無料の現地調査で、機種と工事の中身を決めましょう」" },
        ],
        note: "現地調査が無料かどうかは取次先・地域で違う（ダイキンの相談窓口経由は無料、一部地域は別途費用と公式にある）",
        sourceIds: ["dk-lease"],
      },
    ],
  };
}

/** 断り文句（どのメーカーでも使うもの） */
export const AC_COMMON_OBJECTIONS: Extract<DeckBlock, { type: "objections" }>["items"] = [
  {
    say: "まだ動いているので、壊れてから考えます。",
    answer: "壊れてからだと、夏や冬は工事が混んで、しばらく使えないことがあります。古い冷媒の機械は修理のガスも手に入りにくくなっています。動いているうちに、調査と見積だけでもしておくと安心です。",
    check: "銘板の製造年・冷媒の種類（R22か）",
    sourceIds: ["tc-update"],
  },
  {
    say: "大家さんの設備なので、勝手に替えられません。",
    answer: "おっしゃる通りです。大家さん・管理会社への相談が先になります。相談に使える資料（年数・困りごと・見積）をそろえるお手伝いをします。",
    check: "大家・管理会社の連絡先、契約の原状回復の決まり",
  },
  {
    say: "工事でお店を何日も休めません。",
    answer: "定休日や営業時間外に合わせられるか、現地調査のときに工事会社と相談します。日数は台数と建物で変わるので、調査のあとにお伝えします。",
    check: "定休日・営業時間外の工事ができるか（工事会社に確認）",
  },
  {
    say: "点検とか法律の話は面倒です。",
    answer: "業務用エアコンは、3か月に1回の簡易点検と記録が法律で決まっています。遠隔で見守るサービスを使うと、簡易点検を自動にできるものもあります。",
    check: "そのメーカーの遠隔監視の対象機種・費用",
    sourceIds: ["dk-furon-check", "dk-furon"],
  },
  {
    say: "補助金は使えますか？",
    answer: "地域と機種によって使えるものがあります。一緒に探して、申請の時期も確かめます。必ず使えるとは言えないので、使えない場合の金額もお見せします。",
    check: "公募要領・申請の時期（工事の前か）",
    sourceIds: ["dk-subsidy"],
  },
];

/** 言ってはいけないこと（どのメーカーでも） */
export const AC_COMMON_DONTS: Extract<DeckBlock, { type: "donts" }>["items"] = [
  { text: "「一番安い」「業界No.1」「必ず電気代が下がる」", why: "根拠がない。電気代は使い方・建物・料金のプランで変わる", instead: "「メーカーの試算の道具や見積で、お店の場合を出しましょう」" },
  { text: "「補助金で必ずタダになります」", why: "補助金は地域・機種・時期で違い、使えないこともある", instead: "「使える補助金がないか一緒に調べます」" },
  { text: "「工事は1日で終わります」と約束する", why: "日数は台数・建物・配管で変わり、現地調査のあとに決まる", instead: "「調査のあとに、工事の日数をお伝えします」" },
  { text: "大家の設備なのに、お店だけで契約を進める", why: "持ち主でない人は交換もリースも決められない", instead: "「まず大家さんに相談しましょう。資料をそろえます」" },
  { text: "「今の配管はそのまま使えます」と言い切る", why: "配管が使えるかは、配管の種類・長さ・状態を調査して決まる", instead: "「使えるかどうかは調査で確かめます」" },
  { text: "「業界トップクラス」を条件なしで言う", why: "メーカーは組み合わせる室内機・時点などの条件つきで書いている", instead: "条件（例：てんかせ4方向と組み合わせたとき）とセットで言う" },
];

/** 商談前の確認リスト（どのメーカーでも） */
export function acPrepChapter(prefix: string, makerGroup: { title: string; items: string[] }): DeckChapter {
  return {
    id: `${prefix}-prep`,
    audience: "sales",
    kind: "prep",
    title: "商談前の確認リスト",
    shortLabel: "商談前の確認",
    conclusion: "年数・持ち主・広さ・電源・工事の日を聞き、メーカーの最新の公式情報を見てから行く",
    blocks: [
      {
        type: "checklist",
        groups: [
          {
            title: "今の機械",
            items: ["メーカー・型番・製造年（室外機・室内機の銘板）", "台数と室内機の形（天井カセット・天吊・壁掛など）", "冷媒の種類（R22かどうか）", "困っていること（効かない・音・水もれ・におい・電気代）"],
          },
          {
            title: "お店と建物",
            items: ["持ち主（テナント・大家・ビル）", "広さと業種（飲食・美容・物販・事務所）", "厨房の熱や油、客席との近さ", "室外機の置き場・搬入の通り道・電源（動力200Vなど）"],
          },
          {
            title: "お金と日にち",
            items: ["買い方（購入・リース・ローン）の希望", "リースの審査に要るもの（公式に一覧なし。要確認）", "使える補助金と申請の時期", "定休日・営業時間外に工事できるか"],
          },
          makerGroup,
        ],
      },
    ],
  };
}

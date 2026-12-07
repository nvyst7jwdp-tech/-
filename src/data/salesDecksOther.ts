// 商談モード：紹介系（保険・不動産）、法人携帯、その他（PC・ネット銀行・ウォーターサーバー）。
// 出典は各社の公式サイト（2026-12-07 確認）。
import { src, yen } from "./salesDeckKit";
import type { SalesDeck } from "./salesDeckKit";

// ---- 保険マンモス（prod-8-1）----
const HM = "hoken-mammoth";

export const HOKEN_MAMMOTH_DECK: SalesDeck = {
  productIds: ["prod-8-1"],
  productName: "保険マンモス",
  slides: [
    {
      kind: "cover",
      title: "保険マンモス 無料保険相談のご案内",
      catch: "お金と保険の相談に強いFP（ファイナンシャルプランナー）を無料でご紹介するサービスです。",
      points: ["相談は何度でも無料", "選ばれ続けて20年・累計お申込み57万件突破", "FPの交代を頼める「イエローカード制」"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["今の保険が家計に合っているかわからない", "結婚・出産・住宅購入などで保障を見直したい", "保険の営業に押し切られないか心配"],
    },
    {
      kind: "solution",
      title: "保険マンモスでできること",
      items: [
        { head: "相談に強いFPをご紹介", body: "独自のFP評価を行い、お金と保険の相談に強いFPをご紹介します。オンラインでも、ご自宅などへの訪問でも相談できます。", sourceIds: [HM] },
        { head: "なぜ無料なのか", body: "FPが広告料を支払うしくみのため、相談するお客さまには費用がかかりません。", sourceIds: [HM] },
        { head: "安心の「イエローカード制」", body: "FPの対応に不満があるときは、カスタマーサービスに伝えるだけでFPを交代できます。", sourceIds: [HM] },
      ],
    },
    {
      kind: "priceList",
      title: "ご利用料金",
      plans: [{ name: "保険相談", items: [{ label: "相談料（何度でも）", text: "無料" }] }],
      notes: ["保険に加入するかどうかは、相談したうえでご自身で決められます。"],
      sourceIds: [HM],
    },
    {
      kind: "flow",
      title: "お申し込みの流れ",
      routes: [{ name: "無料保険相談", steps: ["フォームまたはお電話でお申し込み", "日時・場所（オンライン／訪問）を決める", "FPと面談"] }],
      notes: [],
      sourceIds: [HM],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今の保険や気になっていることをお聞きします", "相談の日時と方法（オンライン／訪問）を決めます", "お申し込みをお手伝いします"],
    },
  ],
  sources: [src(HM, "保険マンモス（公式）", "https://hoken-mammoth.com/leads/")],
};

// ---- 不動産の一括査定（prod-8-2〜8-5）----
const REALESTATE_PROBLEMS = {
  kind: "problems" as const,
  title: "こんなお悩みはありませんか？",
  items: ["家・土地・お店の建物を売りたいが、いくらになるかわからない", "1社ずつ不動産会社を回るのは手間がかかる", "相続や住み替えで、早めに売却を考えたい"],
};

const IK = "iekatu-life";

export const IEKATU_DECK: SalesDeck = {
  productIds: ["prod-8-2"],
  productName: "いえカツLIFE",
  slides: [
    {
      kind: "cover",
      title: "いえカツLIFE 不動産一括査定のご案内",
      catch: "売りたい物件と、実績のある厳選800社の不動産会社をマッチング。最大6社の査定額を比べられます。",
      points: ["完全無料", "最大6社で比較", "弁護士への初回法律相談も無料"],
    },
    REALESTATE_PROBLEMS,
    {
      kind: "solution",
      title: "いえカツLIFEでできること",
      items: [
        { head: "厳選800社から比較", body: "物件に合った不動産会社を選び、最大6社の査定額を比べて最高価格がわかります。", sourceIds: [IK] },
        { head: "売り方を選べる", body: "高く売りたいなら「仲介」、早く確実に売りたいなら「業者買取」、売ったあとも住み続けたいなら「リースバック」から選べます。", sourceIds: [IK] },
        { head: "むずかしい物件も相談", body: "相続した物件や共有持分なども相談できます。弁護士への初回法律相談は無料です。", sourceIds: [IK] },
      ],
    },
    {
      kind: "priceList",
      title: "ご利用料金と売却方法",
      plans: [
        { name: "一括査定", items: [{ label: "利用料", text: "完全無料" }] },
        {
          name: "売却方法ごとの費用",
          items: [
            { label: "仲介", text: "仲介手数料（法定上限：3%＋6万円＋消費税）" },
            { label: "業者買取", text: "仲介手数料なし" },
          ],
        },
      ],
      notes: ["リースバックは、売却価格が住宅ローンの残りより高いことが条件で、賃料が周りの相場より高くなることがあります。"],
      sourceIds: [IK],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["売りたい物件の種類と場所をお聞きします", "売り方（仲介・買取・リースバック）の希望を確認します", "無料査定のお申し込みをお手伝いします"],
    },
  ],
  sources: [src(IK, "いえカツLIFE（公式）", "https://iekatu-life.com/")],
};

const LV = "livin-match";

export const LIVIN_MATCH_DECK: SalesDeck = {
  productIds: ["prod-8-3"],
  productName: "リビンマッチ",
  slides: [
    {
      kind: "cover",
      title: "リビンマッチ のご案内",
      catch: "東証グロース上場のリビン・テクノロジーズが運営。複数の不動産会社に無料で一括査定を依頼できます。",
      points: ["完全無料", "売却・買取・賃料査定・土地活用まで", "不動産査定サイト認知度No.1"],
    },
    REALESTATE_PROBLEMS,
    {
      kind: "solution",
      title: "リビンマッチでできること",
      items: [
        { head: "まとめて査定依頼", body: "物件に合う不動産会社が見つかり、複数の会社にまとめて無料で査定を依頼できます。", sourceIds: [LV] },
        { head: "目的に合わせて選べる", body: "売却・買取・任意売却・リースバック・賃料査定・土地活用など、目的に合わせて相談先を探せます。", sourceIds: [LV] },
        { head: "上場企業が運営", body: "運営は株式会社リビン・テクノロジーズ（東証グロース、証券コード4445）です。", sourceIds: [LV] },
      ],
    },
    {
      kind: "priceList",
      title: "ご利用料金",
      plans: [{ name: "一括査定", items: [{ label: "利用料", text: "完全無料" }] }],
      notes: ["「不動産査定サイト認知度No.1」：調査実施主体 株式会社マーケティング アンド アソシエイツ（2026年9月18日〜23日）。"],
      sourceIds: [LV],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["売る・貸す・活用するなど、目的をお聞きします", "物件の種類と場所を確認します", "無料査定のお申し込みをお手伝いします"],
    },
  ],
  sources: [src(LV, "リビンマッチ（公式）", "https://www.lvnmatch.jp/")],
};

const ZB = "zubat-baikyaku";

export const ZUBAT_DECK: SalesDeck = {
  productIds: ["prod-8-4"],
  productName: "ズバット不動産売却",
  slides: [
    {
      kind: "cover",
      title: "ズバット不動産売却 のご案内",
      catch: "マンション・戸建て・土地などの査定額を、無料で比べられる一括査定サービスです。",
      points: ["無料で査定", "入力はカンタン58秒", "最大6社に一括で依頼"],
    },
    REALESTATE_PROBLEMS,
    {
      kind: "solution",
      title: "ズバット不動産売却でできること",
      items: [
        { head: "全国の不動産会社と提携", body: "全国の優良不動産会社と提携しています。物件に合わせて、複数の会社にまとめて査定を依頼できます。", sourceIds: [ZB] },
        { head: "相場も調べられる", body: "全国の都道府県・市区町村ごとの売却事例から、不動産売却の相場を調べられます。", sourceIds: [ZB] },
        { head: "初めてでも安心", body: "売却の流れや基礎知識をまとめた「不動産売却ガイド」があります。", sourceIds: [ZB] },
      ],
    },
    {
      kind: "priceList",
      title: "ご利用料金",
      plans: [{ name: "一括査定", items: [{ label: "利用料", text: "無料" }] }],
      notes: [],
      sourceIds: [ZB],
    },
    {
      kind: "flow",
      title: "ご利用の流れ（3ステップ）",
      routes: [{ name: "一括査定", steps: ["物件情報とご連絡先を入力（58秒）", "最大6社に査定を依頼", "各社からメールや電話で査定結果が届く"] }],
      notes: [],
      sourceIds: [ZB],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["売りたい物件の種類と場所をお聞きします", "相場を一緒に確認します", "無料査定のお申し込みをお手伝いします"],
    },
  ],
  sources: [src(ZB, "ズバット不動産売却（公式）", "https://sumikamatch.jp/")],
};

const RG = "re-guide";

export const RE_GUIDE_DECK: SalesDeck = {
  productIds: ["prod-8-5"],
  productName: "RE-Guide",
  slides: [
    {
      kind: "cover",
      title: "RE-Guide 不動産一括査定のご案内",
      catch: "21年目の不動産査定サイト（旧SBI不動産一括査定）。独自審査を通った会社の査定額を無料で比べられます。",
      points: ["無料で一括査定", "独自審査を通過した900社以上が参加", "最大10社に査定"],
    },
    REALESTATE_PROBLEMS,
    {
      kind: "solution",
      title: "RE-Guideでできること",
      items: [
        { head: "審査を通った会社だけ", body: "独自の審査を通過した会社だけが参加しています（900社以上）。", sourceIds: [RG] },
        { head: "かんたん一括依頼", body: "1度の入力で複数の会社にまとめて依頼できます。Yahoo! JAPAN IDからユーザー情報を引き継ぐこともできます。", sourceIds: [RG] },
        { head: "お店の物件も", body: "マンション・一戸建て・土地のほか、アパート一棟や事務所・店舗ビルの査定も依頼できます。", sourceIds: [RG] },
      ],
    },
    {
      kind: "priceList",
      title: "ご利用料金",
      plans: [{ name: "一括査定", items: [{ label: "利用料", text: "無料" }, { label: "依頼できる会社", text: "最大10社" }] }],
      notes: [],
      sourceIds: [RG],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["売りたい物件の種類と場所をお聞きします", "最大10社の中から依頼先を選びます", "無料査定のお申し込みをお手伝いします"],
    },
  ],
  sources: [src(RG, "RE-Guide 不動産一括査定（公式）", "https://www.re-guide.jp/assess/")],
};

// ---- ソフトバンク 法人携帯（prod-9-1）----
const SB_T = "sb-teigaku-unlimited";
const SB_M = "sb-minifit-plan2";

export const SOFTBANK_BIZ_MOBILE_DECK: SalesDeck = {
  productIds: ["prod-9-1"],
  productName: "ソフトバンク 法人携帯",
  slides: [
    {
      kind: "cover",
      title: "ソフトバンク 法人向け携帯のご案内",
      catch: "お店や会社の電話を、使い方に合った料金プランで。データ無制限と、使った分だけの2つから選べます。",
      points: ["データ無制限「テイガク無制限」", "使った分だけ「ミニフィット2」", "通話オプションで通話も定額に"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["スタッフの個人携帯で仕事の連絡をしている", "仕事の電話代とプライベートを分けたい", "スマホのデータをたくさん使う／あまり使わない"],
    },
    {
      kind: "solution",
      title: "ソフトバンク法人携帯でできること",
      items: [
        { head: "データを気にせず", body: "テイガク無制限は、データ容量が無制限の定額プランです（混雑時などは速度制限の場合あり）。", sourceIds: [SB_T] },
        { head: "使わない月は安く", body: "ミニフィット2は、データも通話も使った分だけお支払いするプランです。", sourceIds: [SB_M] },
        { head: "通話も選べる", body: "1回5分以内の国内通話が無料の「準定額オプション＋」、24時間国内通話が無料の「定額オプション＋」を付けられます。", sourceIds: [SB_T, SB_M] },
      ],
    },
    {
      kind: "priceList",
      title: "料金例（月額・税抜）",
      plans: [
        {
          name: "テイガク無制限",
          items: [
            { label: "基本プラン（音声）", money: yen(980, "月", [SB_T], { tax: "税抜" }) },
            { label: "データテイガク無制限", money: yen(6300, "月", [SB_T], { tax: "税抜" }) },
            { label: "月額利用料", money: yen(7280, "月", [SB_T], { tax: "税抜" }) },
          ],
        },
        {
          name: "ミニフィット2",
          items: [
            { label: "基本プラン（音声）", money: yen(980, "月", [SB_M], { tax: "税抜" }) },
            { label: "データプランミニフィット2", money: yen(3800, "月", [SB_M], { tax: "税抜", minimum: true }) },
            { label: "月額利用料", money: yen(4780, "月", [SB_M], { tax: "税抜", minimum: true }) },
          ],
        },
      ],
      notes: [
        "国内通話は20円（税抜）／30秒です（通話オプションなしの場合）。",
        "2026年7月1日以降に新規契約・のりかえで加入し、12カ月以内に解約すると契約解除料1,000円（税抜）がかかります。",
      ],
      sourceIds: [SB_T, SB_M],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["必要な台数と、データ・通話の使い方をお聞きします", "プランと通話オプションを選びます", "お申し込みをお手伝いします"],
    },
  ],
  sources: [
    src(SB_T, "テイガク無制限（ソフトバンク法人 公式）", "https://www.softbank.jp/business/service/mobile/price-plan/teigaku-unlimited"),
    src(SB_M, "ミニフィット2（ソフトバンク法人 公式）", "https://www.softbank.jp/business/service/mobile/price-plan/minifit-plan2"),
  ],
};

// ---- Lenovo Pro 法人会員登録（prod-10-1）----
const LN = "lenovo-pro";

export const LENOVO_PRO_DECK: SalesDeck = {
  productIds: ["prod-10-1"],
  productName: "Lenovo Pro",
  slides: [
    {
      kind: "cover",
      title: "Lenovo Pro 法人専用ストアのご案内",
      catch: "中小企業のための法人会員サービス。1台から会員限定の特別価格でパソコンを購入できます。",
      points: ["会員登録は無料", "初回購入 1台あたり5,000円OFF", "後払い・リースにも対応"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["お店や事務所のパソコンが古くなってきた", "1台だけでも、法人向けの価格で買いたい", "導入費用をまとめて払うのは負担"],
    },
    {
      kind: "solution",
      title: "Lenovo Proでできること",
      items: [
        { head: "法人限定の特別価格", body: "1台からでも、会員限定の特別価格で購入できます。", sourceIds: [LN] },
        { head: "1対1のサポート", body: "中小企業向けスペシャリストによる1対1のアドバイスと、IT資産管理ツールを使えるプレミアムサポートがあります。", sourceIds: [LN] },
        { head: "支払い方法を選べる", body: "後払い・リースなど、ニーズに合わせた支払い方法に対応しています。", sourceIds: [LN] },
      ],
    },
    {
      kind: "priceList",
      title: "会員特典",
      plans: [
        {
          name: "Lenovo Pro 会員",
          items: [
            { label: "会員登録", text: "無料" },
            { label: "初回購入", text: "1台あたり5,000円OFF" },
            { label: "購入ごと", text: "次の購入に使えるポイントを付与" },
          ],
        },
        { name: "中古PCの買取", items: [{ label: "買取額", text: "1台につき5,000円増額" }] },
      ],
      notes: ["パソコン本体の価格は機種・構成で変わります。お見積り・ご相談は電話・チャットで受け付けています。"],
      sourceIds: [LN],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["今のパソコンの台数と使い方をお聞きします", "Lenovo Pro の無料会員登録をお手伝いします", "必要な機種のお見積りを取ります"],
    },
  ],
  sources: [src(LN, "Lenovo Pro 法人専用ストア（公式）", "https://www.lenovo.com/jp/ja/business/benefits/")],
};

// ---- プレミアムウォーター 法人プラン（prod-10-3）----
const PW = "pw-corporate";

export const PREMIUM_WATER_DECK: SalesDeck = {
  productIds: ["prod-10-3"],
  productName: "プレミアムウォーター 法人プラン",
  slides: [
    {
      kind: "cover",
      title: "プレミアムウォーター 法人プランのご案内",
      catch: "オフィスや店舗に、非加熱の天然水ウォーターサーバーを。法人様専用のおトクなプランです。",
      points: ["お水2セット（12.5L×4本）込み", "サーバーレンタル料込み", "有料設置サービスが無料"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["来店されたお客さまに、おいしいお水をお出ししたい", "スタッフの福利厚生を充実させたい", "ペットボトルの買い出しや片付けが手間"],
    },
    {
      kind: "solution",
      title: "法人プランでできること",
      items: [
        { head: "月額にお水とサーバー込み", body: "月額基本料金にサーバー1台のレンタル料と、お水2セット（12.5Lボトル×4本）が含まれます。", sourceIds: [PW] },
        { head: "メンテナンスはかんたん", body: "専門のメンテナンスは不要で、日々のお手入れだけで衛生的に使えます。", sourceIds: [PW] },
        { head: "請求書払いもOK", body: "クレジットカードのほか、口座振替や請求書払いにも対応しています。", sourceIds: [PW] },
      ],
    },
    {
      kind: "compare",
      title: "一般プランとのくらべ（amadana スタンダードサーバー・月2セットの場合）",
      columns: ["ずっとPREMIUMプラン", "法人プラン"],
      rows: [
        { label: "天然水2セット（12.5L×4本）", values: ["8,380円（税込）", "5,280円（税込）"] },
        { label: "サーバーレンタル料", values: ["—", "0円（月額に含む）"] },
        { label: "有料設置サービス", values: ["8,800円（税込）", "無料"] },
        { label: "追加注文 1セット", values: ["4,190円（税込）", "2,160円（税込）"] },
        { label: "最低利用期間", values: ["3年", "2年"] },
      ],
      note: "毎月3,100円おトク（公式の比較）。お水の料金は軽減税率8%を適用しています。",
      sourceIds: [PW],
    },
    {
      kind: "priceList",
      title: "月額基本料金（サーバー別）",
      plans: [
        { name: "amadana スタンダードサーバー", items: [{ label: "月額", money: yen(5280, "月", [PW]) }] },
        { name: "スリムサーバー4（ロング／ショート）", items: [{ label: "月額", money: yen(5720, "月", [PW]) }] },
        { name: "AURA／famfit2／amadana グランデ", items: [{ label: "月額", money: yen(6160, "月", [PW]) }] },
      ],
      notes: [
        "初回登録事務手数料として別途3,300円（税込）がかかります。最低利用期間は2年です。",
        "送料は無料（北海道・青森・秋田・岩手は1セット220円（税込）。沖縄県は対象外）。",
        "口座振替はサーバー1台につき220円（税込）、請求書払いは送付先1か所につき330円（税込）／枚の手数料がかかります。",
      ],
      sourceIds: [PW],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["設置する場所と、1か月に使うお水の量をお聞きします", "サーバーの機種を選びます", "Webまたはお電話でのお申し込みをお手伝いします"],
    },
  ],
  sources: [src(PW, "プレミアムウォーター 法人プラン（公式）", "https://premium-water.net/price/corporate-plan/")],
};

// ---- ドコモSMTBネット銀行 法人口座（prod-10-5）----
const NB = "netbk-hojin";

export const DOCOMO_SMTB_BANK_DECK: SalesDeck = {
  productIds: ["prod-10-5"],
  productName: "ドコモSMTBネット銀行 法人口座",
  slides: [
    {
      kind: "cover",
      title: "ドコモSMTBネット銀行 法人口座のご案内",
      catch: "2026年8月3日、住信SBIネット銀行は「ドコモSMTBネット銀行」になりました。法人口座の開設はオンラインで完結します。",
      points: ["必要書類は代表者の運転免許証だけ", "最短翌日から利用可能", "他行宛振込手数料 1件100円"],
    },
    {
      kind: "problems",
      title: "こんなお悩みはありませんか？",
      items: ["開業したばかりで、法人口座をすぐに作りたい", "振込手数料などの銀行コストを下げたい", "銀行の窓口に行く時間がない"],
    },
    {
      kind: "solution",
      title: "法人口座でできること",
      items: [
        { head: "最短翌日に口座が使える", body: "創業直後でも開設できます。オンライン口座開設の必要書類は、代表者さまの運転免許証だけです。", sourceIds: [NB] },
        { head: "手数料をおさえる", body: "他行宛振込手数料は1件100円（税込）。口座維持手数料・インターネットバンキング利用料はかかりません。", sourceIds: [NB] },
        { head: "デビット付キャッシュカード", body: "口座開設でデビット付キャッシュカードがついてきます。利用金額に応じて最大1.0%のポイント還元です。", sourceIds: [NB] },
      ],
    },
    {
      kind: "priceList",
      title: "主な手数料",
      plans: [
        {
          name: "法人口座",
          items: [
            { label: "他行宛振込手数料（1件）", money: yen(100, "回", [NB]) },
            { label: "口座維持手数料", text: "0円" },
            { label: "インターネットバンキング利用料", text: "0円" },
          ],
        },
      ],
      notes: ["口座開設には当社所定の審査があります。"],
      sourceIds: [NB],
    },
    {
      kind: "flow",
      title: "口座開設の流れ",
      routes: [
        { name: "オンライン口座開設（おすすめ）", steps: ["申込フォームに入力し、スマホで運転免許証と顔を撮影（5〜10分）", "審査・初期設定（最短翌日）", "デビット付キャッシュカードが届く（4〜5営業日）"] },
        { name: "郵送口座開設", steps: ["申込フォームに入力・本人確認", "必要書類を郵送", "書類審査（4〜5営業日）", "初期設定・ご利用開始"] },
      ],
      notes: ["郵送の場合は、書類が届いてから2〜3週間ほどで口座開設となります。来店は不要です。"],
      sourceIds: [NB],
    },
    {
      kind: "next",
      title: "次のステップ",
      steps: ["代表者さまの運転免許証をご用意ください", "スマホでオンライン申し込みをお手伝いします", "開設後の初期設定を一緒に確認します"],
    },
  ],
  sources: [src(NB, "ドコモSMTBネット銀行 法人のお客さま（公式）", "https://www.netbk.co.jp/contents/hojin/")],
};

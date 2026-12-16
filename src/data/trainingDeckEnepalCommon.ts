// エネパル「パルパワー」（prod-7-1〜7-4）の研修スライド（資料型）で共通に使う部品と組み立て。
// 数字はすべて株式会社エネパルの公式サイト（各エリアの料金ページ・料金表・電気供給約款・約款別冊）で 2026-12-14 に確かめたもの。
// 「〜500／〜1000／〜1500KWH以上」は社内の区分名で、エネパルの公式の料金表に使用量ごとのプランはない。
// 区分ごとの向いているお店・確かめること・話し方は、各資料（trainingDeckEnepal1500.ts など）に書く。
import type { DeckBlock, DeckChapter, DeckSource, TrainingDeck } from "./trainingDeckTypes";

export const EP_D = "2026-12-14";

const AREA = "https://enepal.co.jp/palpower-energy/area-price";

export const EP_SOURCES: DeckSource[] = [
  { id: "ep-top", label: "エネパル 電気サービス パルパワー（公式）", url: "https://enepal.co.jp/palpower-energy/", checkedDate: EP_D },
  { id: "ep-hokkaido", label: "エネパル 北海道エリア 料金（公式）", url: `${AREA}/hokkaido/`, checkedDate: EP_D },
  { id: "ep-tohoku", label: "エネパル 東北エリア 料金（公式）", url: `${AREA}/tohoku/`, checkedDate: EP_D },
  { id: "ep-kanto", label: "エネパル 関東エリア 料金（公式）", url: `${AREA}/kanto/`, checkedDate: EP_D },
  { id: "ep-chubu", label: "エネパル 中部エリア 料金（公式）", url: `${AREA}/chubu/`, checkedDate: EP_D },
  { id: "ep-hokuriku", label: "エネパル 北陸エリア 料金（公式）", url: `${AREA}/hokuriku/`, checkedDate: EP_D },
  { id: "ep-kansai", label: "エネパル 関西エリア 料金（公式）", url: `${AREA}/kansai/`, checkedDate: EP_D },
  { id: "ep-chugoku", label: "エネパル 中国エリア 料金（公式）", url: `${AREA}/chugoku/`, checkedDate: EP_D },
  { id: "ep-shikoku", label: "エネパル 四国エリア 料金（公式）", url: `${AREA}/shikoku/`, checkedDate: EP_D },
  { id: "ep-kyushu", label: "エネパル 九州エリア 料金（公式）", url: `${AREA}/kyusyu/`, checkedDate: EP_D },
  { id: "ep-procure", label: "エネパル 電源調達調整費とは（公式）", url: "https://enepal.co.jp/palpower-energy/power-procurument/", checkedDate: EP_D },
  { id: "ep-defer", label: "エネパル 支払繰延規定とは（公式）", url: "https://enepal.co.jp/palpower-energy/flat-regulations/", checkedDate: EP_D },
  { id: "ep-faq", label: "エネパル よくあるご質問（公式）", url: "https://enepal.co.jp/faq/", checkedDate: EP_D },
  { id: "ep-apply", label: "エネパル お申し込み・ご利用開始までの流れ（公式）", url: "https://enepal.co.jp/apply/", checkedDate: EP_D },
  { id: "ep-company", label: "エネパル 会社情報（公式）", url: "https://enepal.co.jp/company/", checkedDate: EP_D },
  { id: "ep-solution", label: "エネパル ソリューション（サポートパックなど・公式）", url: "https://enepal.co.jp/solution/", checkedDate: EP_D },
  { id: "ep-yakkan", label: "エネパル 約款・重要事項説明書の一覧（公式）", url: "https://enepal.co.jp/yakkan_list/", checkedDate: EP_D },
  {
    id: "ep-fare",
    label: "パルパワー 料金表 2026年9月1日改定版（公式PDF）",
    url: "https://enepal.co.jp/wp/wp-content/uploads/2025/03/farelist_enepal_20260901.pdf",
    checkedDate: EP_D,
  },
  {
    id: "ep-terms",
    label: "パルパワー 電気供給約款 2026年11月1日改定（公式PDF）",
    url: "https://enepal.co.jp/wp/wp-content/uploads/2025/03/terms_palpower_20261101.pdf",
    checkedDate: EP_D,
  },
  {
    id: "ep-bessatsu",
    label: "エネパル 電気供給約款別冊 2026年12月1日改定版（公式PDF）",
    url: "https://enepal.co.jp/wp/wp-content/uploads/2026/11/enepal_yakkan_bessatsu_20261201-1.pdf",
    checkedDate: EP_D,
  },
  {
    id: "ep-confirm",
    label: "パルパワー 重要事項説明書 2026年11月1日改定（公式PDF）",
    url: "https://enepal.co.jp/wp/wp-content/uploads/2025/03/confirm_enepal_palpower_20261101.pdf",
    checkedDate: "2026-12-15",
  },
  {
    id: "ep-gas-kanto",
    label: "パルパワー ガス 料金表（関東）2026年11月27日改定（公式PDF）",
    url: "https://enepal.co.jp/wp/wp-content/uploads/2026/11/%E3%80%90%E3%82%A8%E3%83%8D%E3%83%91%E3%83%AB%E3%80%91%E6%96%99%E9%87%91%E8%A1%A8%EF%BC%88%E9%96%A2%E6%9D%B1%EF%BC%8920261127.pdf",
    checkedDate: "2026-12-15",
  },
];

export const EP_AREA_IDS = ["ep-hokkaido", "ep-tohoku", "ep-kanto", "ep-chubu", "ep-hokuriku", "ep-kansai", "ep-chugoku", "ep-shikoku", "ep-kyushu"];

const CHECKED = [{ label: "エネパル 公式", date: EP_D }];

// ===== 料金表（電灯：スタンダード・ライト） =====
export const EP_LIGHTING_TABLE: DeckBlock = {
  type: "table",
  title: "電灯（照明・コンセント）の料金：スタンダードとライト（税込）",
  lead: "基本料金はスタンダードが高く、使用量が多いときの単価（第3段階）はスタンダードが安い。使う量でどちらが合うかが変わる",
  columns: ["地域", "スタンダード 基本料金", "スタンダード 第3段階", "ライト 基本料金", "ライト 第3段階"],
  rows: [
    { head: "北海道", cells: ["341.00円／1kVA", "32.80円／kWh（280kWh超）", "303.49円／1kVA", "33.99円／kWh（280kWh超）"] },
    { head: "東北", cells: ["330.00円／1kVA", "28.55円／kWh", "293.70円／1kVA", "29.28円／kWh"] },
    { head: "関東", cells: ["286.00円／1kVA", "29.50円／kWh", "254.54円／1kVA", "30.57円／kWh"] },
    { head: "中部", cells: ["286.00円／1kVA", "27.49円／kWh", "254.54円／1kVA", "28.49円／kWh"] },
    { head: "北陸", cells: ["242.00円／1kVA", "22.63円／kWh", "215.38円／1kVA", "23.45円／kWh"] },
    { head: "関西（従量電灯B）", cells: ["396.00円／1kVA", "23.04円／kWh", "352.44円／1kVA", "23.63円／kWh"] },
    { head: "中国（従量電灯B）", cells: ["407.00円／1kVA", "25.15円／kWh", "362.23円／1kVA", "26.06円／kWh"] },
    { head: "四国（従量電灯B）", cells: ["374.00円／1kVA", "24.53円／kWh", "332.86円／1kVA", "25.42円／kWh"] },
    { head: "九州", cells: ["297.00円／1kVA", "25.41円／kWh", "264.33円／1kVA", "26.06円／kWh"] },
  ],
  checked: CHECKED,
  sourceIds: EP_AREA_IDS,
  latestNotice: true,
  notes: [
    "関西・中国・四国以外の基本料金は従量電灯C（6kVA〜50kVA未満）の1kVAあたり。従量電灯B（30A〜60A）は10Aごとに同じ額（関東のスタンダード30Aなら858.00円）",
    "関西・中国・四国は従量電灯B（6kVA以上）の1kVAあたり。小さな契約の従量電灯Aは基本料金ではなく最低料金（関西のスタンダードは15kWhまで341.01円）",
    "第3段階は300kWhを超えた分（北海道は280kWhを超えた分）。プレミアムはスタンダードと、プレミアムライトはライトと同じ単価",
    "まったく電気を使わない月は、基本料金が半額（料金表より）",
  ],
};

export const EP_TIER_TABLE: DeckBlock = {
  type: "table",
  title: "電力量料金の第1段階・第2段階（スタンダード・ライト共通、税込）",
  lead: "300kWhまでの単価は2つのプランで同じ。差が出るのは基本料金と、300kWhを超えた分の単価",
  columns: ["地域", "第1段階（120kWhまで）", "第2段階（120〜300kWh）"],
  rows: [
    { head: "北海道", cells: ["23.98円／kWh", "30.27円／kWh（120〜280kWh）"] },
    { head: "東北", cells: ["18.58円／kWh", "25.33円／kWh"] },
    { head: "関東", cells: ["19.88円／kWh", "26.48円／kWh"] },
    { head: "中部", cells: ["21.07円／kWh", "25.54円／kWh"] },
    { head: "北陸", cells: ["17.85円／kWh", "21.74円／kWh"] },
    { head: "関西（従量電灯B）", cells: ["17.91円／kWh", "21.12円／kWh"] },
    { head: "中国（従量電灯B）", cells: ["18.10円／kWh", "24.19円／kWh"] },
    { head: "四国（従量電灯B）", cells: ["16.97円／kWh", "22.50円／kWh"] },
    { head: "九州", cells: ["17.46円／kWh", "23.06円／kWh"] },
  ],
  checked: CHECKED,
  sourceIds: EP_AREA_IDS,
  latestNotice: true,
};

// ===== 料金表（動力） =====
export const EP_POWER_TABLE: DeckBlock = {
  type: "table",
  title: "動力（低圧電力・三相200V）の料金（税込）",
  lead: "電力量料金はどのプランも同じ。違うのは1kWあたりの基本料金で、スタンダード・プレミアムはベーシックより安い",
  columns: ["地域", "動力ベーシック 基本料金", "動力スタンダード・プレミアム 基本料金", "電力量料金（夏季）", "電力量料金（その他季）"],
  rows: [
    { head: "北海道", cells: ["1,287.00円／kW", "1,248.39円／kW", "17.68円／kWh", "17.68円／kWh（季節で同じ）"] },
    { head: "東北", cells: ["1,265.00円／kW", "1,227.05円／kW", "15.95円／kWh", "14.50円／kWh"] },
    { head: "関東", cells: ["1,122.00円／kW", "1,088.34円／kW", "17.37円／kWh", "15.80円／kWh"] },
    { head: "中部", cells: ["1,144.00円／kW", "1,109.68円／kW", "17.04円／kWh", "15.49円／kWh"] },
    { head: "北陸", cells: ["1,166.00円／kW", "1,131.02円／kW", "12.16円／kWh", "11.10円／kWh"] },
    { head: "関西", cells: ["1,078.00円／kW", "1,056.44円／kW", "14.43円／kWh", "12.95円／kWh"] },
    { head: "中国", cells: ["1,111.00円／kW", "1,077.67円／kW", "15.04円／kWh", "13.75円／kWh"] },
    { head: "四国", cells: ["1,116.50円／kW", "1,083.01円／kW", "15.80円／kWh", "14.36円／kWh"] },
    { head: "九州", cells: ["1,012.00円／kW", "981.64円／kW", "17.12円／kWh", "15.43円／kWh"] },
  ],
  highlightCol: 2,
  checked: CHECKED,
  sourceIds: [...EP_AREA_IDS, "ep-fare"],
  latestNotice: true,
  notes: [
    "夏季は7月1日〜9月30日、その他季はそれ以外。北海道は季節で単価が同じ",
    "動力プレミアム S もスタンダードと同じ単価（値引の期間が違う）",
    "契約電力が0.5kWなら基本料金は1kWの半額。使用量が0kWhの月は基本料金が半額",
    "力率が85%を上回ると基本料金を5%割引、85%を下回ると5%割増",
  ],
};

// ===== 契約の条件（期間・手数料・解除料・無料や値引） =====
export const EP_CONTRACT_TABLE: DeckBlock = {
  type: "table",
  title: "プランごとの契約の条件",
  lead: "単価だけでなく、契約期間と途中でやめたときの費用をセットで伝える",
  columns: ["項目", "スタンダード・ライト（動力スタンダード）", "プレミアム・プレミアムライト（動力プレミアム）", "動力ベーシック"],
  rows: [
    { head: "契約期間", cells: ["3年", "5年", "1年"] },
    { head: "更新月", cells: ["36か月目とその翌月", "60か月目とその翌月", "12か月目とその翌月"] },
    { head: "初回事務手数料", cells: [{ text: "なし", tone: "good" }, { text: "なし", tone: "good" }, "3,850円（税込）"] },
    { head: "解約事務手数料", cells: ["3,850円（税込）", "3,850円（税込）", { text: "なし", tone: "good" }] },
    { head: "更新月以外でやめたとき", cells: ["契約解除料 9,800円（不課税）", "契約解除料 9,800円（不課税）＋無料・値引にした基本料金の全額", { text: "契約解除料なし", tone: "good" }] },
    {
      head: "基本料金の無料・値引",
      cells: [
        { text: "なし", tone: "muted" },
        "電灯：1〜6か月目の基本料金（最低料金）が無料／動力：1〜6か月目の基本料金から100円／kWを値引",
        { text: "なし", tone: "muted" },
      ],
    },
  ],
  checked: CHECKED,
  sourceIds: ["ep-kanto", "ep-fare", "ep-bessatsu"],
  latestNotice: true,
  notes: [
    "プレミアム S（プレミアムライト S・動力プレミアム S）は契約期間5年で、無料・値引は1〜3か月目",
    "初回の料金が日割りになる月は、無料・値引の1か月目に数えず、翌月から数える",
    "料金表（2026年9月版）には、1年契約で契約解除料なしの電灯プラン「パルベーシック」（初回事務手数料3,850円）もある",
  ],
};

// ===== 店舗向けサポートパック（SP） =====
export const EP_SP_CARDS: DeckBlock = {
  type: "cards",
  title: "名前に「SP」がつくプラン（サポートパックつき）",
  items: [
    {
      icon: "yen",
      title: "月額の利用料",
      body: "3か月目までは無料。4か月目から月額4,378円（税込）が電気料金に加算される",
      sourceIds: ["ep-kanto", "ep-fare"],
    },
    {
      icon: "phone",
      title: "専門家への相談",
      body: "5つの専門家に電話で何度でも無料で相談できる（1回30分まで、土日祝も10時〜18時）",
      sourceIds: ["ep-solution"],
    },
    {
      icon: "shield",
      title: "設備の事故の補償",
      body: "店舗サポートパックは対象20品目の什器・機器の事故で上限100万円、飲食店・オフィスは対象14品目で上限50万円",
      sourceIds: ["ep-solution"],
    },
    {
      icon: "tablet",
      title: "訪問サポート",
      body: "通信端末の設定などを専門スタッフが訪問して手伝う（割引価格）",
      sourceIds: ["ep-solution"],
    },
  ],
};

// ===== 料金のしくみ（基本料金以外にかかるもの） =====
export const EP_CHARGE_CARDS: DeckBlock = {
  type: "cards",
  title: "電気代の中身（どの電気の会社でも見るところ）",
  items: [
    { icon: "yen", title: "基本料金（または最低料金）", body: "使った量に関わらず毎月かかる。契約の大きさ（A・kVA・kW）で決まる", sourceIds: ["ep-top"] },
    { icon: "chart", title: "電力量料金", body: "使った量（kWh）×単価。電灯は使うほど単価が上がる3段階、動力は夏季とその他季の2つ", sourceIds: ["ep-kanto"] },
    { icon: "check", title: "再エネ賦課金", body: "再生可能エネルギーを買い取る費用を、使った量に応じて負担する。国が単価を決める", sourceIds: ["ep-top"] },
    {
      icon: "shield",
      title: "安定供給維持費",
      body: "2024年4月に始まった容量拠出金のための費用。2026年4月の検針日以降は1kWあたり110円（税抜）、最低料金の契約は1件360円（税抜）",
      sourceIds: ["ep-top", "ep-bessatsu"],
    },
    {
      icon: "clock",
      title: "電源調達調整費",
      body: "燃料費調整額・調達調整費・託送料金の改定分の合計。調達調整費は電気の市場価格（JEPX）で毎月変わる",
      sourceIds: ["ep-procure"],
    },
    {
      icon: "moon",
      title: "支払繰延",
      body: "市場価格が基準を超えた分の支払いを3か月後に回して、夏・冬の請求をならす。手数料はなし",
      sourceIds: ["ep-defer"],
    },
  ],
};

// ===== 市場価格で変わる部分（調達調整費・支払繰延） =====
export const EP_ADJUST_TABLE: DeckBlock = {
  type: "table",
  title: "調達調整費と支払繰延の基準（税抜・1kWhあたり）",
  lead: "調達単価（その月の市場価格の平均×1.2）が還元基準値より低いと値引き、追加請求基準値より高いと追加の請求になる",
  columns: ["地域", "還元基準値", "追加請求基準値", "支払繰延の基準単価"],
  rows: [
    { head: "北海道", cells: ["8.50円", "12.50円", "15.0円"] },
    { head: "東北", cells: ["4.00円", "8.00円", "13.0円"] },
    { head: "関東", cells: ["6.00円", "10.00円", "13.0円"] },
    { head: "中部", cells: ["5.00円", "9.00円", "13.0円"] },
    { head: "北陸", cells: ["3.00円", "7.00円", "13.0円"] },
    { head: "関西", cells: ["3.50円", "7.50円", "13.0円"] },
    { head: "中国", cells: ["3.00円", "7.00円", "13.0円"] },
    { head: "四国", cells: ["4.00円", "8.00円", "13.0円"] },
    { head: "九州", cells: ["4.00円", "8.00円", "13.0円"] },
  ],
  checked: CHECKED,
  sourceIds: ["ep-procure", "ep-bessatsu", "ep-defer"],
  latestNotice: true,
  notes: [
    "追加請求：（調達単価−追加請求基準値）×使用量×（1＋消費税率）。還元：（還元基準値−調達単価）×使用量×（1＋消費税率）",
    "燃料費調整額の燃料費調整適用係数は全エリア0（2026年12月1日の約款別冊）",
    "支払繰延：使用量×（市場価格の平均−基準単価）×（1＋消費税率）を3か月後の請求に回す。解約するときは、まだ請求していない繰延分を最後の月にまとめて請求",
    "基準の値は毎月1日に見直されることがある。毎月の調達単価は公式ページで公表",
  ],
};

// ===== 申込から使い始めるまで =====
export const EP_APPLY_STEPS: DeckBlock = {
  type: "steps",
  title: "申込から使い始めるまで",
  steps: [
    { title: "検針票を用意", body: "当月を含む12か月以内に届いた「電気ご使用量のお知らせ（検針票）」を用意する", who: "お店", days: "その場" },
    { title: "申込", body: "申込フォーム（24時間受付）か電話（カスタマーセンター 平日10時〜18時）。申込用紙への記入でも申し込める", who: "お店・営業", days: "その場" },
    { title: "契約の確認", body: "エネパルから連絡があり、契約の中身を確かめる", who: "エネパル", days: "申込のあと" },
    { title: "切り替え", body: "申込の受付のあと、メーターの取り替えなど必要な手続きが終わってから、エネパルが決めた日（供給開始予定日）から電気が届く。工事費・立ち会いは原則なし", who: "エネパル", days: "手続きが終わったあと" },
    { title: "使い始め", body: "契約後に届く「申込確認書」でマイページに登録し、料金・使用量を確かめる", who: "お店", days: "開始後" },
  ],
  note: "申込から切り替わるまでの日数は公式に書かれていない（要確認：重要事項説明書は「手続きが完了した後の日であって、当社が定める日」とだけ書いている）。スマートメーターでない場合はメーターの交換作業がある（原則無料）",
  sourceIds: ["ep-apply", "ep-faq", "ep-top", "ep-terms", "ep-confirm"],
};

export const EP_PREPARE_POINTS: DeckBlock = {
  type: "split",
  left: [
    {
      type: "points",
      title: "申込で使うもの",
      items: [
        "12か月以内の検針票（電気ご使用量のお知らせ）",
        "メールアドレス",
        "請求書を送る先の情報",
        "毎月の支払いに使う口座またはクレジットカードの情報",
      ],
      sourceIds: ["ep-apply"],
    },
  ],
  right: [
    {
      type: "points",
      title: "検針票で見るところ",
      items: [
        "① 供給地点特定番号（22桁）",
        "② お客様番号",
        "③ 契約種別（従量電灯B・C、低圧電力など）",
        "④ 契約容量（A・kVA・kW）",
        "あわせて：その月の使用量（kWh）と、去年の同じ月の使用量",
      ],
      sourceIds: ["ep-apply"],
    },
  ],
};

// ===== 切り替えで変わること・変わらないこと =====
export const EP_CHANGE_PAIR: DeckBlock = {
  type: "stepsPair",
  left: {
    title: "変わらないこと",
    steps: [
      "電気を届ける電線・メーター（地域の送配電の会社のまま）",
      "電気の品質（公式に「品質は変わらず」）",
      "停電したときの復旧の手配（送配電の会社が行う）",
      "お店の配線・コンセント・機器",
    ],
  },
  right: {
    title: "変わること",
    steps: [
      "電気代の請求先がエネパルになる",
      "単価・契約期間・解約の条件がパルパワーのものになる",
      "明細はマイページで見る（郵送は有料）",
      "スマートメーターでなければメーターを交換（原則無料）",
    ],
  },
  sourceIds: ["ep-top", "ep-terms", "ep-faq"],
};

// ===== 他の電気の選び方との比較 =====
export const EP_COMPARE_TABLE: DeckBlock = {
  type: "table",
  title: "今の電気とパルパワー：比べるところ",
  lead: "他社の単価はその会社の公式と、お店の検針票で確かめる。ここでは比べ方だけを並べる",
  columns: ["項目", "パルパワー", "地域の大手電力（今の契約）", "ポイントがつく電気"],
  rows: [
    { head: "電気を届ける線", cells: ["地域の送配電の会社", "地域の送配電の会社", "地域の送配電の会社"] },
    { head: "単価", cells: ["地域・プランごとに公開（料金表）", { text: "検針票と大手電力の公式で確認", tone: "check" }, { text: "その会社の公式で確認", tone: "check" }] },
    { head: "毎月変わる部分", cells: ["電源調達調整費（市場価格で変わる調達調整費を含む）", { text: "燃料費調整額など（検針票と公式で確認）", tone: "check" }, { text: "その会社の公式で確認", tone: "check" }] },
    { head: "契約期間・解約", cells: ["1年・3年・5年（プランで違う）", { text: "今の契約を確認", tone: "check" }, { text: "その会社の公式で確認", tone: "check" }] },
    { head: "動力（低圧電力）", cells: ["あり（基本料金を割引）", "今の契約を確認", { text: "家庭向けで動力がない会社もある（その会社の公式で確認）", tone: "check" }] },
    { head: "電気以外", cells: ["ガスとセットでガスの基本料金を値引き（電気セット割）、店舗向けサポートパック", { text: "今の契約を確認", tone: "check" }, { text: "ポイント還元など（その会社の公式で確認）", tone: "check" }] },
  ],
  highlightCol: 1,
  checked: CHECKED,
  sourceIds: ["ep-top", "ep-kanto", "ep-procure", "ep-gas-kanto"],
  notes: ["ほかの電気の会社の数字は、この資料では公式で確かめていないので書いていない"],
};

// ===== 強み（共通） =====
export type EpStrength = { what: string; why: string; pitch: string; evidence: string; sourceIds: string[] };

export const EP_STRENGTH_QUALITY: EpStrength = {
  what: "品質は変わらず、手続きが軽い",
  why: "電線・メーターは今の送配電の会社のまま。申込用紙に書くだけで、工事費や立ち会いは原則いらない",
  pitch: "「電気の線はそのままなので、明るさも止まりやすさも変わりません。書類だけで切り替わります」",
  evidence: "電気サービスのページ「品質は変わらず」「工事費や立ち合いも原則必要ありません」",
  sourceIds: ["ep-top"],
};
export const EP_STRENGTH_PLANS: EpStrength = {
  what: "使う量に合わせてプランを選べる",
  why: "基本料金が安いライトと、多く使う分の単価が安いスタンダードがあり、店舗向けにサポートパックつきもある",
  pitch: "「使う量に合わせて、基本料金重視か単価重視かを選べます。検針票を見て合う方をお出しします」",
  evidence: "各エリアの料金ページ（スタンダード・ライトの単価、SPプラン）",
  sourceIds: ["ep-kanto", "ep-top"],
};
export const EP_STRENGTH_POWER: EpStrength = {
  what: "動力の基本料金を割引",
  why: "動力は電力量料金が安い分、基本料金が高め。パルパワーはその基本料金を割り引く。ガス（パルパワーガス T）もセットにすると、ガスの基本料金が「電気セット割」の料金になる",
  pitch: "「業務用エアコンや冷蔵庫の動力は基本料金が大きいので、そこを下げられます」",
  evidence: "電気サービスのページ「基本料金の割引でおトク」「セットでさらにおトクに」、各エリアの料金ページ、ガス料金表（関東）の電気セット割",
  sourceIds: ["ep-top", "ep-kanto", "ep-gas-kanto"],
};
export const EP_STRENGTH_DEFER: EpStrength = {
  what: "夏・冬の請求をならす支払繰延",
  why: "市場価格が基準を超えた分の支払いを3か月後に回すので、使用量が増える季節の請求が一度に重くなりにくい。手数料はない",
  pitch: "「電気の値段が上がった月の一部は3か月後の請求に回るので、夏や冬の請求が急に重くなりにくい仕組みです」",
  evidence: "支払繰延規定のページ（3か月後にスキップ・手数料なし。解約時は未請求分を最後の月に合算）",
  sourceIds: ["ep-defer"],
};

// ===== 言ってはいけない（共通） =====
export const EP_DONTS: { text: string; why: string; instead?: string }[] = [
  {
    text: "「必ず安くなります」「一番安い電気です」",
    why: "公式に「現在の電力使用料金よりお安くならない場合がございます」とある。根拠のない言い切りになる",
    instead: "「検針票で同じ使用量の計算を出して、比べてから決めていただけます」",
  },
  {
    text: "「いつやめても無料です」",
    why: "スタンダード・ライトは3年、プレミアムは5年。更新月以外は契約解除料9,800円、プレミアムは無料にした基本料金も返す",
    instead: "契約期間・更新月・やめたときの費用を表で見せる",
  },
  {
    text: "「市場の値段が上がっても関係ありません」",
    why: "調達調整費は市場価格で変わり、基準を超えると追加の請求になる。支払繰延は「払う時期を後ろにずらす」もので、なくなるわけではない",
    instead: "「市場で変わる部分があり、急に上がった分は3か月後に回る仕組みです」",
  },
  {
    text: "「基本料金がずっと無料です」",
    why: "無料はプレミアムの1〜6か月目（プレミアム S は1〜3か月目）だけ。5年より前にやめると無料分を払う",
    instead: "「最初の◯か月だけ無料で、その代わり5年契約です」と期間と条件をセットで言う",
  },
  {
    text: "「電力会社の者です」「今の電気の会社から来ました」と名乗る",
    why: "今の電気の会社の人だと思わせる言い方は、お店に誤解を与える",
    instead: "会社名と、エネパルの電気の案内であることを最初に言う",
  },
  {
    text: "お客様番号・供給地点特定番号を許可なく撮る・控える",
    why: "契約に使う大事な番号。お店の了承なく持ち帰らない",
    instead: "「お見積りのために検針票を撮らせてもらってもよいですか？」と先に聞く",
  },
];

// ===== 断り文句（共通） =====
export type EpObjection = { say: string; answer: string; check?: string; sourceIds?: string[] };

export const EP_OBJECTIONS: EpObjection[] = [
  {
    say: "エネパルって聞いたことがない。電気が止まったりしない？",
    answer: "電気を届ける電線やメーターは、今と同じ地域の送配電の会社のものを使います。公式にも「品質は変わらず」とあります。エネパルは小売電気事業者として登録されている会社です（登録番号 A0517）。",
    check: "会社情報のページを見せる",
    sourceIds: ["ep-top", "ep-company"],
  },
  {
    say: "工事や立ち会いで店を閉めたくない。",
    answer: "工事費や立ち会いは原則いりません。スマートメーターでない場合はメーターの交換作業がありますが、原則無料です。",
    check: "メーターがスマートメーターか",
    sourceIds: ["ep-top"],
  },
  {
    say: "途中でやめたら違約金がかかるんでしょ？",
    answer: "プランで違います。スタンダード・ライトは3年契約で、更新月以外は契約解除料9,800円です。1年契約で解除料がない動力ベーシックもあります。表で全部お見せします。",
    check: "プレミアムなら無料にした基本料金も返すことを言う",
    sourceIds: ["ep-kanto", "ep-fare"],
  },
  {
    say: "電気の値段が上がったら、結局高くなるんじゃない？",
    answer: "市場の値段で毎月変わる部分（調達調整費）はあります。基準より高い月は追加、低い月は値引きです。急に上がった分は3か月後の請求に回す支払繰延の仕組みもあります。",
    check: "「絶対上がらない」とは言わない",
    sourceIds: ["ep-procure", "ep-defer"],
  },
  {
    say: "いくら安くなるの？今ここで言って。",
    answer: "使う量と契約の大きさで変わるので、検針票の数字で同じ使用量の計算をしてお出しします。安くならない場合はそうお伝えします。",
    check: "12か月以内の検針票があるか",
    sourceIds: ["ep-faq", "ep-kanto"],
  },
  {
    say: "明細が紙で来ないと困る。",
    answer: "明細はマイページで見られます。郵送も有料でできます（1契約330円、まとめて550円・税込）。",
    check: "経理の担当がどう確認しているか",
    sourceIds: ["ep-faq"],
  },
];

// ===== 商談前の確認（共通の部分） =====
export const EP_PREP_COMMON: { title: string; items: string[] }[] = [
  {
    title: "検針票で確かめる",
    items: [
      "12か月以内の検針票があるか（ない月はWeb明細）",
      "供給地点特定番号（22桁）・お客様番号",
      "契約種別（従量電灯B・C／低圧電力）と契約容量（A・kVA・kW）",
      "その月の使用量と、夏・冬の多い月の使用量",
      "契約の名義（お店・会社・ビルのオーナー）",
    ],
  },
  {
    title: "切り替えられるか",
    items: [
      "ビルの一括受電でなく、お店が電気の会社と直接契約しているか",
      "沖縄・離島でないか",
      "高圧（契約電力50kW以上）でないか（パルパワーは低圧の電気）",
      "今の契約の解約金・更新月（今の電気の会社に確かめてもらう）",
    ],
  },
  {
    title: "行く前に公式で最新を確認",
    items: ["その地域の料金ページの単価", "契約期間・契約解除料", "調達調整費の基準と毎月の調達単価", "プレミアムの無料期間（プレミアム S かどうか）"],
  },
];

// ===== 区分ごとの資料の組み立て =====
export interface EnepalDeckConfig {
  productId: string;
  /** 章の id の接頭辞（例："ep15"） */
  prefix: string;
  /** 電灯（従量電灯）か動力か */
  kind: "lighting" | "power";
  /** 見出しに使う名前（例：「月1,500kWh前後のお店」） */
  bandName: string;
  overview: { conclusion: string; kpis: DeckBlock; bandPoints: string[] };
  storeFlow: { conclusion: string; extra: DeckBlock[] };
  plans: { conclusion: string; extra: DeckBlock[] };
  fit: { conclusion: string; blocks: DeckBlock[] };
  flow: { conclusion: string; extra: DeckBlock[] };
  compare: { conclusion: string; blocks: DeckBlock[] };
  comparison: { conclusion: string; extra: DeckBlock[] };
  strengths: { conclusion: string; items: EpStrength[] };
  salesFlow: { conclusion: string; block: DeckBlock };
  talks: { conclusion: string; block: DeckBlock };
  objections: { conclusion: string; items: EpObjection[] };
  donts: { conclusion: string; items: { text: string; why: string; instead?: string }[] };
  prep: { conclusion: string; groups: { title: string; items: string[] }[] };
  summary: string[];
  toConfirm: string[];
  checklistLabels: { overview: string; fit: string; price: string; flow: string; cautions: string; counter: string };
}

export function buildEnepalDeck(c: EnepalDeckConfig): TrainingDeck {
  const id = (s: string) => `${c.prefix}-${s}`;
  const planTables: DeckBlock[] = c.kind === "power" ? [EP_POWER_TABLE] : [EP_LIGHTING_TABLE, EP_TIER_TABLE];
  const chapters: DeckChapter[] = [
    {
      id: id("overview"),
      audience: "both",
      kind: "overview",
      title: `パルパワーをひと目で（${c.bandName}）`,
      shortLabel: "概要",
      conclusion: c.overview.conclusion,
      keep: { kinds: ["overview"] },
      blocks: [
        c.overview.kpis,
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "株式会社エネパルの、事務所・店舗・飲食店向けの電気「パルパワー」",
                "沖縄・離島を除く全国9エリアで、エリアごとの料金表を公開している",
                "照明や一般的な電化製品は「スタンダード・プレミアム・ライト」、店舗用エアコン・業務用冷蔵庫・自動ドアなどは「動力」",
                "申込用紙に記入するだけで、工事費や立ち会いは原則いらない",
                "ガスと電気をセットで申し込むと、ガスの基本料金が「電気セット割」の料金になる（例：関東の料金表A 863円55銭→772円65銭。ガスは関東・中部・関西）",
              ],
              sourceIds: ["ep-top", "ep-bessatsu", "ep-gas-kanto"],
            },
          ],
          right: [{ type: "points", title: `${c.bandName}で押さえること`, items: c.overview.bandPoints, sourceIds: ["ep-kanto", "ep-fare"] }],
        },
        {
          type: "points",
          title: "会社のこと",
          items: ["株式会社エネパル（東京都豊島区）", "2024年6月設立", "小売電気事業者 登録番号 A0517", "カスタマーセンター：平日10時〜18時（土日祝は休み）"],
          sourceIds: ["ep-company", "ep-faq"],
        },
      ],
    },
    {
      id: id("store-flow"),
      audience: "store",
      kind: "store_flow",
      title: "切り替えると、お店で何が変わる？",
      shortLabel: "切り替えで変わること",
      conclusion: c.storeFlow.conclusion,
      blocks: [EP_CHANGE_PAIR, ...c.storeFlow.extra],
    },
    {
      id: id("plans"),
      audience: "store",
      kind: "plans",
      title: c.kind === "power" ? "動力の料金（全エリア）" : "電灯の料金（全エリア）",
      shortLabel: "料金表",
      conclusion: c.plans.conclusion,
      keep: { kinds: ["plans"] },
      blocks: [...planTables, EP_CHARGE_CARDS, ...c.plans.extra],
    },
    {
      id: id("fit"),
      audience: "store",
      kind: "fit_and_pitch",
      title: `向いているお店・確かめること（${c.bandName}）`,
      shortLabel: "向いているお店",
      conclusion: c.fit.conclusion,
      keep: { kinds: ["fit_and_pitch"] },
      blocks: c.fit.blocks,
    },
    {
      id: id("apply"),
      audience: "store",
      kind: "flow",
      title: "申込から切り替わるまで",
      shortLabel: "申込〜切り替え",
      conclusion: c.flow.conclusion,
      keep: { kinds: ["flow"] },
      blocks: [EP_APPLY_STEPS, EP_PREPARE_POINTS, ...c.flow.extra],
    },
    {
      id: id("plan-compare"),
      audience: "both",
      kind: "plan_compare",
      title: "プランと契約の条件を比べる",
      shortLabel: "プランの比較",
      conclusion: c.compare.conclusion,
      keep: { kinds: ["initial_campaign"] },
      blocks: [...c.compare.blocks, EP_CONTRACT_TABLE, EP_SP_CARDS],
    },
    {
      id: id("compare"),
      audience: "both",
      kind: "comparison",
      title: "今の電気と比べる・毎月変わる部分",
      shortLabel: "他との違い",
      conclusion: c.comparison.conclusion,
      keep: { kinds: ["comparison"] },
      blocks: [
        EP_COMPARE_TABLE,
        EP_ADJUST_TABLE,
        ...c.comparison.extra,
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どちらが安いか」を言い切らず、同じ使用量で基本料金・電力量料金・毎月変わる部分を並べて、お店に決めてもらう。",
        },
      ],
    },
    {
      id: id("strengths"),
      audience: "both",
      kind: "strengths",
      title: "パルパワーの強み",
      shortLabel: "強み",
      conclusion: c.strengths.conclusion,
      blocks: [{ type: "strengths", items: c.strengths.items }],
    },
    {
      id: id("sales-flow"),
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: c.salesFlow.conclusion,
      blocks: [c.salesFlow.block],
    },
    {
      id: id("talks"),
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: c.talks.conclusion,
      blocks: [c.talks.block],
    },
    {
      id: id("objections"),
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: c.objections.conclusion,
      keep: { kinds: ["objections"] },
      blocks: [{ type: "objections", items: [...c.objections.items, ...EP_OBJECTIONS] }],
    },
    {
      id: id("donts"),
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: c.donts.conclusion,
      blocks: [{ type: "donts", items: [...c.donts.items, ...EP_DONTS] }],
    },
    {
      id: id("prep"),
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: c.prep.conclusion,
      blocks: [{ type: "checklist", groups: [...c.prep.groups, ...EP_PREP_COMMON] }],
    },
  ];
  const L = c.checklistLabels;
  return {
    productId: c.productId,
    sources: EP_SOURCES,
    summary: c.summary,
    toConfirm: c.toConfirm,
    checklist: [
      { id: "overview", label: L.overview, chapterId: id("overview") },
      { id: "fit", label: L.fit, chapterId: id("fit") },
      { id: "price", label: L.price, chapterId: id("plan-compare") },
      { id: "flow", label: L.flow, chapterId: id("apply") },
      { id: "cautions", label: L.cautions, chapterId: id("donts") },
      { id: "counter", label: L.counter, chapterId: id("objections") },
    ],
    chapters,
  };
}

/** どの区分でも商談前に確かめること（公式で確かめられなかったもの） */
export const EP_TO_CONFIRM_COMMON = [
  "申込から切り替わるまでの日数（公式に記載なし。重要事項説明書は「手続きが完了した後の、当社が定める日」とだけ書いている）",
  "社内の区分名（〜500／〜1000／〜1500KWH以上・動力：一律）の決め方（社内。エネパルの公式の料金表に使用量ごとのプランはない）",
  "ガスとセットにするときは、お店のエリアのガス料金表（関東・中部・関西）で「電気セット割適用後料金表②」の基本料金を確かめる（セット割は契約のときにしか申し込めない）",
  "今の電気の会社の単価・解約金（お店の検針票と、その会社の公式で確かめる）",
];

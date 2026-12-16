// 光回線の研修グラフ（公式以外のデータ・公式の金額からの計算）。
// 数字は出典ページに載っている値をそのまま使う。計算したものは notes に式を書く。
// 新しい値に更新するときは、出典の確認日（checkedDate）も必ず書き換えること。
import { FIBER_LESSONS } from "./fiberLessonContent.generated";
import type { Block, ChapterKind, ChartItem, ChartSource, Money, TrainingChart } from "./trainingLessonTypes";

/* ---------- 料金の比較（各商材の料金表の確認済みの金額をそのまま読む） ---------- */

interface PriceCell {
  label: string;
  productId: string;
  group: number;
  row: number;
  col: string;
  /** 足す金額（必須の機器代など）の列 */
  plusCol?: string;
  sub: string;
}

function readMoney(productId: string, group: number, row: number, col: string): Money | undefined {
  const table = FIBER_LESSONS[productId]?.chapters.plans?.find((b) => b.type === "planTable");
  if (!table || table.type !== "planTable") return undefined;
  const v = table.table.groups[group]?.rows[row]?.cells[col];
  if (!v || typeof v !== "object") return undefined;
  return v.status === "confirmed" && typeof v.amountYen === "number" ? v : undefined;
}

function sourcesOf(productId: string, moneys: Money[]): ChartSource[] {
  const list = FIBER_LESSONS[productId]?.sources ?? [];
  const ids = new Set(moneys.flatMap((m) => m.sourceIds));
  return list
    .filter((s) => ids.has(s.id))
    .map((s) => ({ label: s.label, url: s.url, checkedDate: s.checkedDate }));
}

/** 料金のグラフ。確認済みの金額が読めない商材は入れない（推測で埋めない） */
function priceChart(title: string, cells: PriceCell[], highlight: string[], extraNotes: string[] = []): TrainingChart {
  const items: ChartItem[] = [];
  const sources: ChartSource[] = [];
  for (const c of cells) {
    const base = readMoney(c.productId, c.group, c.row, c.col);
    const plus = c.plusCol ? readMoney(c.productId, c.group, c.row, c.plusCol) : undefined;
    if (!base || (c.plusCol && !plus)) continue;
    const value = (base.amountYen as number) + (plus ? (plus.amountYen as number) : 0);
    items.push({ label: c.label, value, highlight: highlight.includes(c.label), sub: c.sub });
    for (const s of sourcesOf(c.productId, plus ? [base, plus] : [base])) {
      if (!sources.some((x) => x.url === s.url)) sources.push(s);
    }
  }
  items.sort((a, b) => a.value - b.value);
  return {
    title,
    origin: "official",
    unit: "円",
    digits: 0,
    showDiff: true,
    caption: "割引をのせる前の月額（税込）。数字が小さいほど安い。",
    items,
    notes: [
      "各商材の「基本料金」の表にある確認済みの金額をそのまま並べている。キャンペーンやセット割の割引は入れていない。",
      ...extraNotes,
    ],
    sources,
  };
}

const L = {
  bbiq: "BBIQ",
  docomo: "ドコモ光",
  sb: "ソフトバンク光",
  au: "auひかり（auひかりプラス）",
  tcom: "@T COMヒカリ・TNCヒカリ",
  eo: "eo光",
  flets: "フレッツ光ネクスト",
};

const HOME_1G: PriceCell[] = [
  { label: L.bbiq, productId: "prod-4-4", group: 0, row: 0, col: "base", sub: "通常料金（13カ月目以降）・プロバイダー込み" },
  { label: L.docomo, productId: "prod-4-7", group: 0, row: 0, col: "y2", sub: "タイプA・2年定期・プロバイダー込み" },
  { label: L.sb, productId: "prod-4-17", group: 1, row: 0, col: "price", sub: "2年自動更新・プロバイダー込み" },
  { label: L.au, productId: "prod-4-1", group: 0, row: 0, col: "net", plusCol: "router", sub: "ネット利用料＋必須のルーター代（BIGLOBE・2年）" },
  { label: L.tcom, productId: "prod-4-3", group: 0, row: 0, col: "value2y", sub: "2年バリューパック・プロバイダー込み" },
  { label: L.eo, productId: "prod-4-18", group: 0, row: 2, col: "soku", sub: "即割あり・プロバイダー込み" },
  { label: L.flets, productId: "prod-4-16", group: 0, row: 0, col: "price", sub: "回線だけの料金。プロバイダー料金が別にかかる" },
];

const MANSION_1G: PriceCell[] = [
  { label: L.docomo, productId: "prod-4-7", group: 0, row: 4, col: "y2", sub: "タイプA・2年定期・プロバイダー込み" },
  { label: L.sb, productId: "prod-4-17", group: 1, row: 3, col: "price", sub: "2年自動更新・プロバイダー込み" },
  { label: L.au, productId: "prod-4-1", group: 0, row: 2, col: "net", plusCol: "router", sub: "ネット利用料＋必須のルーター代（BIGLOBE・2年）" },
  { label: L.tcom, productId: "prod-4-3", group: 0, row: 1, col: "value2y", sub: "2年バリューパック・プロバイダー込み" },
];

const HOME_10G: PriceCell[] = [
  { label: L.bbiq, productId: "prod-4-4", group: 0, row: 2, col: "base", sub: "通常料金（13カ月目以降）・プロバイダー込み" },
  { label: L.docomo, productId: "prod-4-7", group: 1, row: 0, col: "y2", sub: "タイプA・2年定期・プロバイダー込み" },
  { label: L.sb, productId: "prod-4-17", group: 0, row: 0, col: "price", sub: "2年自動更新・プロバイダー込み" },
  { label: L.au, productId: "prod-4-1", group: 0, row: 1, col: "net", plusCol: "router", sub: "ネット利用料＋必須のルーター代（BIGLOBE・2年）" },
  { label: L.tcom, productId: "prod-4-12", group: 0, row: 0, col: "value2y", sub: "2年バリューパック・プロバイダー込み" },
  { label: L.eo, productId: "prod-4-18", group: 0, row: 0, col: "soku", sub: "即割あり・プロバイダー込み" },
];

function priceCharts(highlight: string[]): TrainingChart[] {
  return [
    priceChart("戸建て・1ギガの月額", HOME_1G, highlight, [
      "フレッツ光ネクストは回線だけの料金で、プロバイダー料金が別にかかるため、ほかより安く見える。",
      "ソフトバンク光は料金表の「ファミリー・ギガスピード（東日本）」の行の金額。",
    ]),
    priceChart("マンション・1ギガの月額", MANSION_1G, highlight, [
      "BBIQ・eo光・フレッツ光ネクストのマンションは、建物の契約数で料金が変わるため入れていない。",
    ]),
    priceChart("戸建て・10ギガの月額", HOME_10G, highlight, ["10ギガは提供エリアが一部の地域だけ。"]),
  ];
}

/* ---------- 実測速度（みんなのネット回線速度） ---------- */

const SPEED_SOURCE = {
  label: "みんなのネット回線速度「光回線の回線別の平均速度一覧」",
  url: "https://minsoku.net/speeds/optical/services",
  checkedDate: "2026-12-02",
};

/** [回線名, 下り Mbps, 上り Mbps, Ping ms] */
const SPEED_ROWS: [string, number, number, number][] = [
  ["NURO光", 981.97, 795.95, 11.46],
  ["eo光", 975.04, 867.84, 16.16],
  ["コミュファ光", 943.36, 920.29, 16.77],
  ["BBIQ", 708.93, 579.26, 24.93],
  ["auひかり", 701.33, 620.12, 16.45],
  ["ソフトバンク光", 580.28, 471.99, 17.22],
  ["ドコモ光", 572.16, 459.54, 21.61],
  ["TNCヒカリ", 535.42, 374.96, 18.59],
  ["@T COMヒカリ", 490.16, 355.67, 20.86],
  ["フレッツ光ネクスト", 409.27, 301.83, 23.67],
];

function speedChart(highlight: string[]): TrainingChart {
  const items: ChartItem[] = SPEED_ROWS.map(([label, down, up, ping]) => ({
    label,
    value: down,
    highlight: highlight.includes(label),
    sub: `上り ${up.toLocaleString("ja-JP")}Mbps・Ping ${ping}ms`,
  }));
  return {
    title: "利用者が測った実際の速さ（下りの平均）",
    origin: "third_party",
    unit: "Mbps",
    digits: 0,
    caption: "数字が大きいほど速い。Pingは小さいほど反応が速い（ゲーム・ビデオ会議で効く）。",
    items,
    notes: [
      "利用者が自分で測った結果の平均。使う機器、Wi-Fiか有線か、時間帯で大きく変わるため、「この速さが出ます」とは言わない。",
      "BBIQのページでは、平均は直近3カ月の測定から計算と書かれている。",
    ],
    sources: [SPEED_SOURCE],
  };
}

/* ---------- 満足度（オリコン顧客満足度 2026年） ---------- */

const ORICON_KYUSHU = {
  label: "オリコン顧客満足度 2026年 インターネット回線 九州・沖縄",
  url: "https://life.oricon.co.jp/rank_internet/kyusyu-okinawa/",
  checkedDate: "2026-12-08",
};
const ORICON_KINKI = {
  label: "オリコン顧客満足度 2026年 インターネット回線 近畿",
  url: "https://life.oricon.co.jp/rank_internet/kinki/",
  checkedDate: "2026-12-08",
};

const KYUSHU_ROWS: [string, number][] = [
  ["ドコモ光", 68.3],
  ["auひかり", 67.4],
  ["SoftBank 光", 67.2],
  ["J:COM NET", 67.0],
  ["BBIQ（QTnet）", 67.0],
  ["NURO 光", 66.9],
  ["ビッグローブ光", 65.7],
];

const KINKI_ROWS: [string, number][] = [
  ["eo光（オプテージ）", 68.7],
  ["KCN（近鉄ケーブルネットワーク）", 67.7],
  ["ドコモ光", 66.6],
];

function satisfactionChart(region: "kyushu" | "kinki", highlight: string[]): TrainingChart {
  const kyushu = region === "kyushu";
  const rows = kyushu ? KYUSHU_ROWS : KINKI_ROWS;
  return {
    title: kyushu ? "利用者の満足度（九州・沖縄、総合得点）" : "利用者の満足度（近畿、総合得点）",
    origin: "third_party",
    unit: "点",
    digits: 1,
    caption: "利用者アンケートの総合得点。数字が大きいほど満足度が高い。",
    items: rows.map(([label, value]) => ({ label, value, highlight: highlight.includes(label) })),
    notes: kyushu
      ? [
          "調査期間 2026/1/22〜2/9、九州・沖縄の利用者1,857人。掲載されている上位だけを載せている（20社を調査）。",
          "J:COM NET と BBIQ は同点（67.0点）で4位。",
        ]
      : ["近畿の利用者5,151人の調査。上位3社だけを載せている（26社を調査）。eo光は6年連続の総合1位。"],
    sources: [kyushu ? ORICON_KYUSHU : ORICON_KINKI],
  };
}

/* ---------- 市場シェア（総務省） ---------- */

const SHARE_CHART: TrainingChart = {
  title: "光回線（FTTH）の会社別シェア（2026年6月末）",
  origin: "third_party",
  unit: "%",
  kind: "donut",
  centerLabel: "4,167万契約",
  digits: 1,
  caption: "全国の光回線 4,167万契約のうち、どの会社の設備かの割合。",
  items: [
    { label: "NTT東日本・西日本", value: 56.2 },
    { label: "KDDIグループ", value: 10.7 },
    { label: "ソニーネットワークコミュニケーションズ", value: 4.2 },
    { label: "そのほか（電力系・ケーブルテレビなど）", value: 28.9 },
  ],
  notes: [
    "ドコモ光・ソフトバンク光などの光コラボはNTTの回線を借りているため「NTT東日本・西日本」に入る（総務省：卸電気通信役務の提供に係るものを含む）。",
    "「そのほか」は 100% から3社を引いた計算値（BBIQ・eo光・コミュファ光などはここに入る）。",
  ],
  sources: [
    {
      label: "総務省「電気通信サービスの契約数及びシェアに関する四半期データ」令和8年度第1四半期",
      url: "https://www.soumu.go.jp/main_content/001093189.pdf",
      checkedDate: "2026-12-07",
    },
  ],
};

/* ---------- BBIQ：2年間の月額の合計（公式の金額から計算） ---------- */

const BBIQ_TWO_YEARS: TrainingChart = {
  title: "BBIQ ホーム1ギガ：2年間（24カ月）の月額の合計",
  origin: "official_calc",
  unit: "円",
  digits: 0,
  caption: "数字が小さいほど安い。税込。",
  items: [
    { label: "割引なし（通常料金のまま）", value: 153120 },
    { label: "Web・電話限定の1,100円割引が使えない場合", value: 110770 },
    { label: "公式サイト・電話で申し込み、割引をすべて使う", value: 98670 },
  ],
  notes: [
    "割引なし＝6,380円×24カ月。",
    "1,100円割引なし＝開通月0円＋4,070円×11カ月＋5,500円×12カ月。",
    "割引をすべて使う＝開通月0円＋2,970円×11カ月＋5,500円×12カ月（公式の割引適用後の表示）。",
    "事務手数料880円・オプションは入れていない。工事費は分割額と同じ額を月額から割り引く仕組みのため入れていない。",
  ],
  sources: [
    { label: "BBIQ 料金・初期費用（公式）", url: "https://www.bbiq.jp/hikari/internet/price/", checkedDate: "2026-12-05" },
    { label: "BBIQ キャンペーンページ（公式）", url: "https://www.bbiq.jp/hikari/recommend/start/", checkedDate: "2026-12-05" },
  ],
};

/* ---------- 商材ごとの割り当て ---------- */

type ChartPlan = Partial<Record<ChapterKind, TrainingChart[]>>;

const BBIQ_PLAN: ChartPlan = {
  plans: priceCharts([L.bbiq]),
  initial_campaign: [BBIQ_TWO_YEARS],
  comparison: [speedChart(["BBIQ"]), satisfactionChart("kyushu", ["BBIQ（QTnet）"])],
};
const DOCOMO_PLAN: ChartPlan = {
  plans: priceCharts([L.docomo]),
  comparison: [speedChart(["ドコモ光"]), satisfactionChart("kyushu", ["ドコモ光"])],
};
const TCOM_PLAN: ChartPlan = { plans: priceCharts([L.tcom]), comparison: [speedChart(["TNCヒカリ", "@T COMヒカリ"])] };
const EO_PLAN: ChartPlan = { plans: priceCharts([L.eo]), comparison: [speedChart(["eo光"]), satisfactionChart("kinki", ["eo光（オプテージ）"])] };
const FLETS_PLAN: ChartPlan = { plans: priceCharts([L.flets]), comparison: [speedChart(["フレッツ光ネクスト"])] };

const CHARTS_BY_PRODUCT: Record<string, ChartPlan> = {
  "overview-fiber": { plans: priceCharts([]), comparison: [SHARE_CHART, speedChart([]), satisfactionChart("kyushu", [])] },
  "prod-4-4": BBIQ_PLAN, // BBIQ
  "prod-4-6": BBIQ_PLAN, // BBIQ（T）取次
  "prod-4-17": { plans: priceCharts([L.sb]), comparison: [speedChart(["ソフトバンク光"]), satisfactionChart("kyushu", ["SoftBank 光"])] }, // SB光
  "prod-4-1": { plans: priceCharts([L.au]), comparison: [speedChart(["auひかり"]), satisfactionChart("kyushu", ["auひかり"])] }, // au光
  "prod-4-18": EO_PLAN, // eo光
  "prod-4-11": EO_PLAN, // eo光（トスアップ）
  "prod-4-10": DOCOMO_PLAN, // ドコモ光（T）事業者変更
  "prod-4-7": DOCOMO_PLAN, // ドコモ光（T）新規・ペアあり
  "prod-4-5": DOCOMO_PLAN, // ドコモ光（T）新規・ペアなし
  "prod-4-14": DOCOMO_PLAN, // ドコモ光（T）転用
  "prod-4-8": TCOM_PLAN, // TCOM光・TNC光 事業者変更
  "prod-4-12": TCOM_PLAN, // TCOM光・TNC光 新規（10G）
  "prod-4-3": TCOM_PLAN, // TCOM光・TNC光 新規（1G）
  "prod-4-2": TCOM_PLAN, // TCOM光・TNC光 転用（1G）
  "prod-4-16": FLETS_PLAN, // 光ネクスト（ファミリー）
  "prod-4-9": FLETS_PLAN, // 光ネクスト（マンション）
};

/** その商材・その章に足すグラフ（無ければ空） */
export function chartBlocksFor(productId: string, kind: ChapterKind): Block[] {
  return (CHARTS_BY_PRODUCT[productId]?.[kind] ?? []).map((chart) => ({ type: "chart", chart }));
}

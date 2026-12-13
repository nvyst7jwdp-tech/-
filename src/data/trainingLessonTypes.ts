// 研修タブ：レッスン（章立て）のデータの形。
// 既存の ProductTrainingMaterial は書き換えず、そこから章を組み立てる（trainingLessons.ts）。

/** 金額。確かめられないときは amountYen を null にして status を "official_check" にする（画面では「公式で確認」） */
export interface Money {
  amountYen: number | null;
  tax: "税込" | "税抜" | "非課税" | "不明";
  unit?: "月" | "年" | "回" | "一括";
  status: "confirmed" | "official_check";
  /** 最低の金額（画面では「4,780円〜」）。使った量などで上がる料金に付ける */
  minimum?: boolean;
  note?: string; // 例：「2年定期」「13ヵ月目以降」「割引適用後」
  sourceIds: string[]; // Source.id
  checkedDate: string; // YYYY-MM-DD
}

export interface Source {
  id: string;
  label: string;
  url: string;
  checkedDate: string;
}

export type ChapterKind =
  | "overview" // 1 概要
  | "fit_and_pitch" // 2 向いている人・提案
  | "plans" // 3 基本料金の全プラン
  | "initial_campaign" // 4 初期費用とキャンペーン後の実際の金額
  | "bundle_discount" // 5 セット割
  | "comparison" // 6 他との違い
  | "flow" // 7 申込の流れ
  | "objections" // 8 断り文句と返し方・注意点
  | "summary" // まとめ・振り返り（研修資料の型：本題のあとに要点とクイズ・実践チェック）
  | "quiz_sources" // クイズと出典
  // ↓ 資料型の研修スライド（trainingDeckTypes.ts）で使う章
  | "store_flow" // お店：注文から売上まで
  | "plan_compare" // プラン・費用の比較
  | "strengths" // 強み
  | "sales_flow" // 営業：商談の流れ
  | "sales_talk" // 営業：場面ごとの一言
  | "donts" // 営業：言ってはいけないこと
  | "prep"; // 営業：商談前の確認リスト

/** 基本料金の全プラン表 */
export interface PlanTable {
  columns: { key: string; label: string; align?: "left" | "right" }[];
  groups: {
    label: string;
    rows: { cells: Record<string, string | Money> }[];
  }[];
  footnotes?: string[];
}

/** 初期費用・月額の「通常」と「キャンペーン適用後」 */
export interface CostCompareRow {
  item: string;
  normal: Money;
  afterCampaign: Money | { text: string; status: "confirmed" | "official_check" };
  campaign?: {
    name: string;
    kind: "point_refund" | "monthly_discount" | "cashback" | "fee_waiver" | "other";
    period?: string;
    endDate?: string; // 終了日（YYYY-MM-DD）。分からなければ書かない（画面では「—」）
    timing?: string;
    conditions?: string[];
  };
}

/** 基本料金の比較表の1行（プラン1つ）。数字は Money のみ。未確認なら amountYen: null / official_check */
export interface PlanPriceRow {
  name: string;
  monthly?: Money;
  initial?: Money;
  construction?: Money;
  perk?: string; // 特典（文章）
}

/**
 * 商材ごとの構造化した料金データ（任意）。無い商材は「料金の表は準備中です」を出す。
 * 登録先：trainingLessonExtras.ts。金額は公式で確認した値だけを Money として入れる。
 */
export interface LessonExtras {
  plans: PlanPriceRow[];
  /** 基本料金の表の列名を商材に合わせて変える（例：月額→「年会費」、工事費→「設置サービス」）。データの無い列は出さない */
  labels?: Partial<Record<"monthly" | "initial" | "construction" | "perk", string>>;
  /** 導入後の概算の表を出すか（既定 true）。年会費など「初月の支払い」が当てはまらない商材は false */
  estimate?: boolean;
  costCompare?: CostCompareRow[]; // キャンペーン表・導入後の概算表に使う
  sources: Source[]; // 表の下の出典リンク
}

/** セット割 */
export interface BundleDiscount {
  exists: "yes" | "no" | "official_check";
  name?: string;
  targetMobiles?: string[];
  discount?: Money;
  appliesTo: "mobile_bill" | "line_bill" | "other";
  conditions?: string[];
}

/** 導入イメージの1件（spec §6） */
export interface BeforeAfterItem {
  before: string; // 40字まで
  after: string; // 40字まで
  caseStudy?: { body: string; meta?: string }; // body 120字まで、meta 例「居酒屋／導入3か月」
}

/** 他との違い（観点別）の他社。最大2社 */
export interface CompareRival {
  id: string;
  name: string;
}
/** 観点1行。verdict は ◎ win（自社が強い）／○ even（同程度）／△ lose（他社が強い） */
export interface CompareAngle {
  label: string; // 観点名 8字まで
  self: string; // 30字まで
  rivals: Record<string, string>; // 他社 id ごと 30字まで
  verdict: "win" | "even" | "lose";
}

/** 縦ステップの1段（spec §9） */
export interface FlowStep {
  title: string; // 20字まで
  who: "お店" | "営業" | "営業＋お店" | "商材会社" | "ぐるポ事務";
  prepare?: string; // 40字まで
  days?: string; // 10字まで 例「1〜3営業日」
}

/**
 * 章の中の部品。章ごとに自由に並べる（枚数は固定しない）。
 * material を参照する部品（fit / faq / quiz / references など）は、実践チェック欄と同じ描画を使う。
 */
/**
 * 研修のグラフ（横棒）。公式以外のデータ（実測速度・満足度調査・市場シェアなど）や、
 * 公式の金額から計算した比較を出す。数字は出典と確認日を必ず付け、公式の数字と区別して表示する。
 */
export interface ChartItem {
  label: string;
  value: number;
  /** この商材を強調する */
  highlight?: boolean;
  /** 棒の右の補足（例：「上り 579Mbps・Ping 24.9ms」） */
  sub?: string;
}
export interface ChartSource {
  label: string;
  url: string;
  checkedDate: string; // YYYY-MM-DD
}
export interface TrainingChart {
  title: string;
  /** third_party = 公式以外のデータ、official_calc = 公式の金額から計算、official = 各社の公式料金を並べたもの */
  origin: "third_party" | "official_calc" | "official";
  unit: string; // 例：Mbps、点、%、円
  /** bar = 横棒（比較に使う。既定）、donut = ドーナツ型の円グラフ（全体の中の割合だけに使う） */
  kind?: "bar" | "donut";
  /** 強調した項目との差（例：「この商材より＋330円」）を各棒のそばに出す（料金の比較用） */
  showDiff?: boolean;
  /** ドーナツの真ん中に出す文字（例：「4,167万契約」） */
  centerLabel?: string;
  /** 数字の小数の桁数（例：満足度は1） */
  digits?: number;
  /** 何を表すか（例：「下りの平均速度。数字が大きいほど速い」） */
  caption?: string;
  items: ChartItem[];
  notes?: string[];
  sources: ChartSource[];
}

export type Block =
  | { type: "text"; body: string }
  | { type: "bullets"; title?: string; items: string[]; tone?: "default" | "warning"; previewCount?: number; caseStyle?: boolean }
  | { type: "goal"; what: string; why: string[]; how: string[] } // この研修のゴール（何を・なぜ・研修後にできること）
  | { type: "keypoint"; items: string[] } // 要点ボックス（1章に1つ・3行まで）。文字の ==語== はマーカーになる
  | { type: "talk"; speaker?: string; body: string }
  | { type: "planTable"; table: PlanTable }
  | { type: "costCompare"; rows: CostCompareRow[] }
  | { type: "pricingTables"; extras: LessonExtras } // 基本料金・キャンペーン・導入後の概算の3表
  | { type: "bundle"; bundle: BundleDiscount }
  | { type: "image"; slideNo: number } // 公式ビジュアル manifest の旧スライド番号の画像をまとめて出す
  | { type: "callout"; tone: "info" | "warning" | "check"; body: string }
  | { type: "pending"; label: string } // 中身がまだない部分（「準備中」と出す）
  | { type: "overview" }
  | { type: "genreSummary"; body: string } // ジャンル全体の課題解決まとめ（概要章の先頭）
  | { type: "fit" }
  | { type: "differentiation" } // 旧形式（rival / difference / winPoint）。compareAngles が無い商材だけ
  | { type: "compareAngles"; rivals: CompareRival[]; angles: CompareAngle[] } // 他との違い（観点別。spec §8 案A）
  | { type: "requirements" }
  | { type: "flowSteps"; steps: FlowStep[]; totalNote?: string } // 縦ステップ。who / days がそろった商材だけ
  | { type: "beforeAfter"; items?: BeforeAfterItem[] } // items が無い従来データは先頭の1組を出す
  | { type: "faq" }
  | { type: "quiz" }
  | { type: "references"; fromMaterial?: boolean } // fromMaterial：資料型でも商材データの参考リンク（YouTube・検索など）を出す
  | { type: "needsConfirmation" }
  | { type: "chart"; chart: TrainingChart } // 横棒グラフ（公式以外のデータ・公式の金額からの計算）
  | { type: "deck"; block: import("./trainingDeckTypes").DeckBlock }; // 資料型の研修スライドの部品

export interface Chapter {
  id: string;
  kind: ChapterKind;
  title: string; // 画面の見出し
  shortLabel: string; // 章の帯・目次用の短い名前
  /** この章で伝えること（1章1メッセージ）。見出しの下に1行で出す */
  lead?: string;
  /** この章の結論（1行）。資料型の研修スライドだけ。章の頭に出す */
  conclusion?: string;
  /** だれに見せる章か（資料型の研修スライドだけ）。お店用・営業用の切り替えでしぼる */
  audience?: import("./trainingDeckTypes").DeckAudience;
  blocks: Block[];
}

/** 実践チェックのチェックリスト項目 */
export interface PracticeCheckItem {
  id: string;
  label: string;
  relatedChapterId?: string; // タップで移動する章
}

export interface PracticePanel {
  checklist: PracticeCheckItem[];
}

/** 商材1件のレッスン */
export interface TrainingLesson {
  productId: string;
  chapters: Chapter[]; // 枚数は可変
  practice: PracticePanel;
  sources: Source[];
  quizzes?: import("./trainingTypes").TrainingQuizQuestion[];
}

// 研修スライドの「資料型」データ（商材ごとに中身だけ書けば、同じ表示で出せる）。
// 表示は src/components/TrainingDeckBlocks.tsx。組み立ては trainingLessons.ts の buildTrainingLesson。
// 決まり：数字は公式で確かめたものだけ書き、sourceIds で出典を指す。確かめられないものは「要確認」と書く。
import type { ChapterKind } from "./trainingLessonTypes";

/** だれに見せる章か。store＝お店に見せる資料、sales＝営業マン用、both＝どちらにも出す */
export type DeckAudience = "store" | "sales" | "both";

/** 表のマス。tone で目印を付ける（good＝よいところ、check＝要確認、muted＝なし・対象外） */
export type DeckCell = string | { text: string; tone?: "good" | "check" | "muted" };

/** 表の上に出す「確認日」（会社ごとに違うときは複数並べる） */
export interface DeckChecked {
  label: string;
  date: string; // YYYY-MM-DD
}

/** 料金の試算。計算は src/lib/trainingDeckSim.ts で行う（データには前提だけ書く） */
export interface DeckSimFee {
  label: string;
  /** 0.1 なら 10%。売上にかける率 */
  rate: number;
  /** net＝商品代金（税抜）にかける、cashless＝注文金額（税込）のうちキャッシュレスの分にかける */
  base: "net" | "cashless";
  /** 率が「〜3%」のように上限のとき true（上限で計算し「最大」と出す） */
  upTo?: boolean;
}
export interface DeckSimPlan {
  name: string;
  fees: DeckSimFee[];
  /** 毎月決まってかかるもの（円・税抜）。0 のものは書かない */
  fixed: { label: string; yen: number; optional?: boolean }[];
  note?: string;
}
export interface DeckSimulation {
  title: string;
  /** 月の売上（税込・円）の候補。押して切り替える */
  salesLevels: number[];
  /** 商品代金（税抜）を出すときの税率（0.08 など） */
  taxRate: number;
  /** 売上のうちキャッシュレス決済の割合（0.8 など） */
  cashlessRatio: number;
  plans: DeckSimPlan[];
  /** 表の上に書く前提（計算の決めごと） */
  assumptions: string[];
  sourceIds: string[];
}

export type DeckIcon =
  | "store"
  | "bike"
  | "tablet"
  | "yen"
  | "users"
  | "clock"
  | "map"
  | "menu"
  | "shield"
  | "chart"
  | "megaphone"
  | "moon"
  | "x"
  | "check"
  | "doc"
  | "phone";

export type DeckBlock =
  /** 大きな数字（1商材で最大3つ。テストで確かめる） */
  | { type: "kpis"; items: { value: string; unit?: string; label: string; note?: string; sourceIds: string[] }[] }
  /** 表。latestNotice を付けると「商談前に公式ページで最新を確認してください」を表のすぐそばに出す */
  | {
      type: "table";
      title: string;
      lead?: string;
      columns: string[];
      rows: { head: string; cells: DeckCell[] }[];
      /** 強調する列（0 始まり、columns の位置） */
      highlightCol?: number;
      checked: DeckChecked[];
      sourceIds: string[];
      latestNotice?: boolean;
      notes?: string[];
    }
  /** 番号つきの手順（横に並ぶ。スマホは縦） */
  | {
      type: "steps";
      title?: string;
      steps: { title: string; body: string; who?: string; days?: string; say?: string }[];
      note?: string;
      sourceIds?: string[];
    }
  /** 2つの手順を左右に並べる（配達代行と自社配達など） */
  | { type: "stepsPair"; left: { title: string; steps: string[] }; right: { title: string; steps: string[] }; sourceIds: string[] }
  /** 小さなカードを2〜3列で並べる */
  | {
      type: "cards";
      title?: string;
      tone?: "default" | "caution";
      items: { icon: DeckIcon; title: string; body: string; sourceIds?: string[] }[];
    }
  /** 文と図を左右に並べる（右が空かないように）。スマホは縦 */
  | { type: "split"; left: DeckBlock[]; right: DeckBlock[] }
  /** 箇条書き */
  | { type: "points"; title?: string; items: string[]; sourceIds?: string[] }
  /** 横棒グラフ（年と出典を必ず付ける） */
  | {
      type: "bars";
      title: string;
      unit: string;
      items: { label: string; value: number; sub?: string; estimate?: boolean }[];
      sourceIds: string[];
      notes?: string[];
    }
  /** 画像を同じ大きさで2〜3列（スマホ1列）。1枚ごとに一言と出典 */
  | { type: "images"; items: { src: string; caption: string; sourceUrl: string; sourceLabel: string }[] }
  /** 場面ごとの一言 */
  | { type: "talks"; items: { scene: string; line: string; point?: string }[] }
  /** 断り文句と返し方 */
  | { type: "objections"; items: { say: string; answer: string; check?: string; sourceIds?: string[] }[] }
  /** 言ってはいけない・聞いてはいけない */
  | { type: "donts"; items: { text: string; why: string; instead?: string }[] }
  /** 確認リスト（グループごと） */
  | { type: "checklist"; groups: { title: string; items: string[] }[] }
  /** 強み（何が・なぜ強いか・営業でどう言うか・根拠） */
  | { type: "strengths"; items: { what: string; why: string; pitch: string; evidence: string; sourceIds: string[] }[] }
  /** 月の売上ごとの試算（計算はコードで行う） */
  | { type: "simulation"; sim: DeckSimulation }
  /** 出典の一覧（この資料の sources を確認日つきで並べる） */
  | { type: "sources" }
  /** 補足（info＝ふつう、warning＝注意） */
  | { type: "note"; tone: "info" | "warning"; body: string; sourceIds?: string[] };

export interface DeckChapter {
  /** 章の id（実践チェックの行き先にも使う） */
  id: string;
  audience: DeckAudience;
  /** 見出しのアイコン（章の種類） */
  kind: ChapterKind;
  title: string;
  shortLabel: string;
  /** この章の結論（1行）。章の頭に出す */
  conclusion: string;
  blocks: DeckBlock[];
  /**
   * 今までの研修スライドの章（ChapterKind）の中身（画像・表・グラフ・リスト・FAQ など）を、この章にそのまま残す。
   * 消さない・置き換えないため。at が "start" なら新しい部品の前、"end"（既定）なら後ろに置く。
   */
  keep?: { kinds: ChapterKind[]; at?: "start" | "end" };
}

export interface DeckSource {
  id: string;
  label: string;
  url: string;
  checkedDate: string; // YYYY-MM-DD
}

export interface TrainingDeck {
  productId: string;
  chapters: DeckChapter[];
  /** まとめの章の要点（3行まで） */
  summary: string[];
  /** 商談の前に確かめること（公式で確かめられなかったもの） */
  toConfirm: string[];
  /** 実践チェック。id は今までの保存と合わせる（保存済みのチェックを消さないため） */
  checklist: { id: string; label: string; chapterId: string }[];
  sources: DeckSource[];
}

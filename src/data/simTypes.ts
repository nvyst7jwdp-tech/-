/**
 * シミュレーションタブ：お店の今の料金と、商材に替えたときの月の料金を比べる試算の形。
 * 商材ごとに src/data/simModels/<商材の id>.ts に `export const MODEL: SimModel` で書き、開いたときだけ読み込む。
 * 決まり（scripts/sim.test.ts で確かめる）：
 * - 金額はどれも税込みの円。公式（会社の公式・約款・料金表・国の機関）で確かめた数字だけを書き、行ごとに出典を付ける。
 * - 公式に出ていない金額（見積もり・お店ごとに違うもの）は入れず、excluded か assumptions に理由つきで書く。
 * - 「一番安い」「必ず安くなる」などの言い切りは書かない。「準備中」は書かない。
 */

export interface SimSource {
  id: string;
  label: string;
  url: string;
  /** YYYY-MM-DD */
  checkedDate: string;
}

/** 量を入れる欄（使う電気の量・台数・本数など） */
export interface SimInput {
  id: string;
  label: string;
  unit: string;
  default: number;
  min: number;
  max: number;
  step: number;
  help?: string;
}

export type SimLine =
  /** 毎月決まった額 */
  | { kind: "fixed"; label: string; yen: number; sourceIds: string[] }
  /** 入れた量 × 1つあたりの額（小数の円もよい） */
  | { kind: "per"; label: string; input: string; yen: number; sourceIds: string[] }
  /** 入れた量を段ごとの単価で計算（upTo はその段の上限、最後は null） */
  | { kind: "tiered"; label: string; input: string; tiers: { upTo: number | null; yen: number }[]; sourceIds: string[] }
  /** 割引（yen は引く額。optional は画面で付ける・付けないを選べる） */
  | { kind: "discount"; label: string; yen: number; optional?: boolean; condition?: string; sourceIds: string[] };

export interface SimInitial {
  label: string;
  yen: number;
  note?: string;
  sourceIds: string[];
}

/** 個人向け・法人（事業者）向け・どちらも */
export type SimSegment = "home" | "biz" | "both";

export interface SimPlan {
  id: string;
  /** プラン・エリア・契約の形など */
  name: string;
  /** 申し込める名義（書いていなければ どちらも） */
  segment?: SimSegment;
  note?: string;
  lines: SimLine[];
  /** 始めるときにかかるもの（工事費・事務手数料など） */
  initial?: SimInitial[];
}

export interface SimModel {
  productId: string;
  /** 例：今の月の電気代 */
  currentLabel: string;
  currentDefault: number;
  /** 今の料金の入れ方の説明（例：検針票の「ご請求金額」） */
  currentHelp?: string;
  /** プランの選び方の名前（例：エリア・プラン） */
  planLabel: string;
  plans: SimPlan[];
  inputs: SimInput[];
  /** 試算の前提（2〜6） */
  assumptions: string[];
  /** 試算に入れていないもの（燃料費調整額・オプション・見積もりのもの など） */
  excluded: string[];
  sources: SimSource[];
}

/**
 * 試算タブの電気以外：お店の「いまの契約」として選べる会社とプラン（種類ごとに src/data/simCurrent/<種類の id>.ts の CATALOG）。
 * 料金は商材と同じ書き方（lines）で、公式で確かめた税込の額だけ。今アプリにある商材のプランと同じなら from で指す。
 * どちらも書けないプラン（見積もり・使った分で大きく変わる など）は名前だけで、選ぶと今の料金を入れてくらべる（reason に理由）。
 */
export interface SimCurrentPlan {
  id: string;
  name: string;
  segment: SimSegment;
  /** open＝いま申し込める、closed＝新規の受付が終わった（契約中の方は続く） */
  status: "open" | "closed";
  lines?: SimLine[];
  from?: { productId: string; planId: string };
  reason?: string;
  note?: string;
  sourceIds: string[];
}

export interface SimCurrentCompany {
  id: string;
  name: string;
  plans: SimCurrentPlan[];
}

export interface SimCurrentCatalog {
  /** simCategories の種類の id */
  category: string;
  sources: SimSource[];
  companies: SimCurrentCompany[];
  /** 試算に入れていないもの（端末代・オプション など） */
  notes?: string[];
}

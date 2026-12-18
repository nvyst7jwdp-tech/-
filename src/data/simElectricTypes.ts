// 電気の試算の単価の形。単価はすべて税込・公式で確かめたものだけ（推測しない）。
// 設定は src/data/simElectricTariffs.ts の1つにまとめ、出典（URL・確認日）を必ず持たせる。

export type AreaId = "hokkaido" | "tohoku" | "tokyo" | "chubu" | "hokuriku" | "kansai" | "chugoku" | "shikoku" | "kyushu";

export const AREAS: { id: AreaId; label: string }[] = [
  { id: "hokkaido", label: "北海道" },
  { id: "tohoku", label: "東北" },
  { id: "tokyo", label: "東京" },
  { id: "chubu", label: "中部" },
  { id: "hokuriku", label: "北陸" },
  { id: "kansai", label: "関西" },
  { id: "chugoku", label: "中国" },
  { id: "shikoku", label: "四国" },
  { id: "kyushu", label: "九州" },
];

export interface ElecSource {
  id: string;
  label: string;
  url: string;
  /** 公式で確かめた日（YYYY-MM-DD） */
  checkedDate: string;
}

/** 電力量料金の段。upTo は月の使用量の累計（kWh）。最後の段は null */
export interface ElecTier {
  upTo: number | null;
  yen: number;
}

/**
 * 基本料金・電力量料金のほかに足すもの（その他調整額・安定供給維持費など）。
 * note には中身（例：容量拠出金相当額）を必ず書く。画面の注記にも出す。
 */
export interface ElecExtra {
  label: string;
  /** kwh＝使用量あたり、kva＝電灯の契約（kVA）あたり、kw＝動力の契約（kW）あたり、month＝1か月に1回 */
  per: "kwh" | "kva" | "kw" | "month";
  yen: number;
  group: "基本料金" | "調整額";
  note: string;
  sourceIds: string[];
}

/** 燃料費調整（または市場の値段による調整）の単価。1kWhあたり、マイナスもある */
export interface ElecFuel {
  /** 例：燃料費調整額、燃料費等調整額、調達調整額 */
  label: string;
  /** どの月の分か（例：2027年1月分） */
  month: string;
  yen: number;
  sourceIds: string[];
}

/**
 * 調整額の月ごとの単価（過去12か月の平均で比べるとき用）。キーは "YYYY-MM"（会社の「◯月分」）、値は1kWhあたり・税込・国の値引きの前。
 * 電灯と動力で同じ単価の会社だけ（会社・エリアごとに1つ）。
 */
export interface ElecFuelHistory {
  months: Record<string, number>;
  /**
   * 調整額の決まり（計算のしかた・基準の値）が今と同じになった最初の月（"YYYY-MM"）。
   * これより前の月は今の料金と決まりがちがうので平均に入れない（12か月に足りなくなることがある）
   */
  since?: string;
  sourceIds: string[];
  /** 読み方の注記（値引きを足し戻した など） */
  note?: string;
}

/** 電灯（家庭・お店の100V/200V）のプラン */
export interface LightPlan {
  id: string;
  name: string;
  /** 使える契約の大きさ（kVA。10A＝1kVA）。書かないときは制限なし */
  kva?: { min?: number; max?: number };
  /** 基本料金（1kVA＝10A あたり） */
  basePerKva?: number;
  /** 最低料金（最初の kwh までの額）。従量電灯A など */
  minimum?: { yen: number; kwh: number };
  /** 電力量料金の段（minimum があるときは、その kwh をこえた分に当てる） */
  tiers: ElecTier[];
  extras?: ElecExtra[];
  /** 燃料費調整。公式に単価がないときは null（画面に「公式の単価なし」と出す） */
  fuel: ElecFuel | null;
  sourceIds: string[];
}

/** 動力（低圧電力・200V）のプラン */
export interface PowerPlan {
  id: string;
  name: string;
  /** 基本料金（1kW あたり。力率85%のときの額） */
  basePerKw: number;
  /** 電力量料金（1kWhあたり） */
  summer: number;
  other: number;
  /** 夏季の月（例：7月1日〜9月30日） */
  summerMonths: string;
  extras?: ElecExtra[];
  fuel: ElecFuel | null;
  sourceIds: string[];
}

export interface ElecAreaTariff {
  /** 電灯のプラン（契約の大きさで使えるものを選ぶ）。この会社のこのエリアに電灯がないときは書かない */
  light?: LightPlan[];
  /** 動力のプラン。ないときは書かない */
  power?: PowerPlan;
  /** このエリアだけ始める費用が違うとき（書くと ElecOffering.initial より先に使う） */
  initial?: ElecInitial[];
}

export interface ElecInitial {
  label: string;
  yen: number;
  note?: string;
  sourceIds: string[];
}

/** 1つの会社（または商材）の料金。大手電力（今の契約）も商材も同じ形 */
export interface ElecOffering {
  id: string;
  /** 画面の名前（例：九州電力、U-POWER） */
  name: string;
  /** 大手電力の規制料金（今の契約として選ぶもの）なら true */
  utility?: boolean;
  /** この料金で試算する商材の id（PRODUCT_MASTER）。大手電力は空 */
  productIds: string[];
  areas: Partial<Record<AreaId, ElecAreaTariff>>;
  initial?: ElecInitial[];
  /** 試算の前提・注意（短く） */
  notes: string[];
  /** 試算に入れていないもの（理由つき） */
  excluded: string[];
}

export interface ElecConfig {
  /** 再エネ賦課金（国が決める。どの会社も同じ） */
  levy: { yen: number; period: string; sourceIds: string[] };
  /** 国の値引き（電気・ガス料金支援）。低圧の1kWhあたり。燃料費調整と同じ月 */
  national: { month: string; yen: number; note: string; sourceIds: string[] } | null;
  /** 調整額の月ごとの単価（会社の id → エリア → 月ごと）。過去12か月の平均で比べるときに使う */
  fuelHistory?: Record<string, Partial<Record<AreaId, ElecFuelHistory>>>;
  sources: ElecSource[];
  offerings: ElecOffering[];
}

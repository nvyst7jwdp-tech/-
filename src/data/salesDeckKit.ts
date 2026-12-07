// 商談モード（お店に見せる営業資料）の型と、資料を書くための小さな道具。
// お店に見せる文だけを書く（社内メモ・「要確認」・営業トークの言い回しは書かない）。
// 金額・事例・比較は公式で確認したものだけ。出典（sourceIds）を付ける。研修データの文章から読み取って書かない。
import type { Money, Source } from "./trainingLessonTypes";

export type SalesSlide =
  | { kind: "cover"; title: string; catch: string; points: string[] }
  | { kind: "problems"; title: string; items: string[] }
  | { kind: "solution"; title: string; items: { head: string; body: string; sourceIds: string[] }[] }
  | {
      kind: "compare";
      title: string;
      columns: [string, string]; // [比べる相手, この商材]
      rows: { label: string; values: [string, string] }[];
      note?: string;
      sourceIds: string[];
    }
  | {
      kind: "cases";
      title: string;
      items: { who: string; head: string; before: string; after: string; result: string; note?: string }[];
      note?: string;
      sourceIds: string[];
    }
  | {
      kind: "price";
      title: string;
      /** 月額の合計の表。parts を足した額を「月額の合計」として出す */
      rows: { name: string; parts: { label: string; money: Money }[] }[];
      /** 初期費用など（表の下に並べる） */
      extras: { label: string; money: Money }[];
      notes: string[];
      sourceIds: string[];
    }
  | {
      kind: "simulation";
      title: string;
      /** 乗り換えたあとの月額（にねん割など）。キーは選択肢の名前 */
      plans: { name: string; line: Money; provider: Money }[];
      /** 乗り換えにかかる初期費用（回線） */
      lineInitial: Money;
      /** プロバイダもまとめるときの初期費用 */
      providerInitial: Money;
      months: number; // 比べる期間（例：24）
      notes: string[];
      sourceIds: string[];
    }
  | {
      kind: "priceList";
      title: string;
      /** プランごとの料金。money は公式で確認した金額だけ。金額でない条件は text に書く */
      plans: { name: string; sub?: string; items: { label: string; money?: Money; text?: string }[] }[];
      notes: string[];
      sourceIds: string[];
    }
  | { kind: "flow"; title: string; routes: { name: string; steps: string[] }[]; notes: string[]; sourceIds: string[] }
  | { kind: "faq"; title: string; items: { q: string; a: string }[]; sourceIds: string[] }
  | { kind: "next"; title: string; steps: string[] };

export interface SalesDeck {
  /** この資料を使う商材（同じ商品の申込区分違いは1つの資料を共有する） */
  productIds: string[];
  productName: string;
  slides: SalesSlide[];
  sources: Source[];
}

export const CHECKED = "2026-12-07";

/** 公式で確認した金額（既定は税込） */
export function yen(
  amountYen: number,
  unit: Money["unit"],
  sourceIds: string[],
  opts: { tax?: Money["tax"]; minimum?: boolean; note?: string } = {},
): Money {
  return {
    amountYen,
    tax: opts.tax ?? "税込",
    unit,
    status: "confirmed",
    sourceIds,
    checkedDate: CHECKED,
    ...(opts.minimum ? { minimum: true } : {}),
    ...(opts.note ? { note: opts.note } : {}),
  };
}

/** 出典（確認日は CHECKED） */
export function src(id: string, label: string, url: string): Source {
  return { id, label, url, checkedDate: CHECKED };
}

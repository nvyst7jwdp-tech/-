// 勉強の一覧で、同じ会社の商材を続けて並べるための分け方（研修の側だけ）。
// 商材の id とお客さま側のジャンル（PRODUCT_MASTER の genre）は変えない。会社の分け方を変えるときは、このファイルだけを直す。
// ここに無い商材は「その商材だけの会社」として、今の並びの場所にそのまま出す。

/** 会社の名前（一覧の小さな見出しに出す）→ その会社の商材の id */
export const STUDY_COMPANIES: Record<string, string[]> = {
  USEN: ["prod-3-1", "prod-3-2", "prod-3-3", "prod-3-4", "prod-3-5", "prod-3-6"],
  "TCOM光・TNC光": ["prod-4-2", "prod-4-3", "prod-4-8", "prod-4-12"],
  BBIQ: ["prod-4-4", "prod-4-6"],
  ドコモ: ["prod-4-5", "prod-4-7", "prod-4-10", "prod-4-14", "prod-7-5", "prod-10-5"],
  "フレッツ光（NTT）": ["prod-4-9", "prod-4-16"],
  "eo光": ["prod-4-11", "prod-4-18"],
  ソフトバンク: ["prod-4-15", "prod-4-17", "prod-9-1"],
  エネパル: ["prod-7-1", "prod-7-2", "prod-7-3", "prod-7-4"],
  セゾンカード: ["prod-6-1", "prod-6-2", "prod-6-3"],
};

const COMPANY_OF: Record<string, string> = Object.fromEntries(
  Object.entries(STUDY_COMPANIES).flatMap(([name, ids]) => ids.map((id) => [id, name])),
);

/** 商材の id → 会社の名前（分け方に無い商材は undefined） */
export function studyCompanyOf(productId: string): string | undefined {
  return COMPANY_OF[productId];
}

export type CompanyGroup = {
  /** 見出しに出す会社の名前。その中に商材が1つだけのまとまりは null（見出しを出さない） */
  company: string | null;
  ids: string[];
};

/**
 * 1つのジャンルの商材（今の並び）を、同じ会社が続くように並べ直す。
 * 会社の順は、その会社の商材が今の並びで最初に出てくる順。会社の中の並びは今のまま。
 * 2つ以上ある会社には見出しを付け、1つだけの商材は見出しなしで、続いているものを1つのまとまりにする。
 */
export function groupByCompany(ids: string[]): CompanyGroup[] {
  const order: string[] = [];
  const members = new Map<string, string[]>();
  for (const id of ids) {
    const key = COMPANY_OF[id] ?? `only:${id}`;
    if (!members.has(key)) {
      members.set(key, []);
      order.push(key);
    }
    members.get(key)?.push(id);
  }
  const out: CompanyGroup[] = [];
  for (const key of order) {
    const list = members.get(key) ?? [];
    if (list.length >= 2 && !key.startsWith("only:")) {
      out.push({ company: key, ids: list });
      continue;
    }
    const last = out[out.length - 1];
    if (last && last.company === null) last.ids.push(...list);
    else out.push({ company: null, ids: [...list] });
  }
  return out;
}

/** 見出しを使わない所（検索の結果など）で、同じ会社を続けて並べた id の列 */
export function orderByCompany(ids: string[]): string[] {
  return groupByCompany(ids).flatMap((g) => g.ids);
}

// 顧客の「このお店に次に勧める商材」：契約済みの商材の分野から、まだ話していない分野と商材を選ぶ。
// 理由は「話のつなげ方」だけを書き、数字や効果の言い切りは書かない。
import { PRODUCT_MASTER, normalizeProductName } from "../data/productMaster.ts";
import { FIELD_PRODUCTS, PRODUCT_FIELD, STUDY_FIELDS } from "../data/studyFields.ts";
import type { ServiceCategory } from "../data/trainingServices";

/** 飲食店で話を始めやすい順（つながりがないときの並び） */
export const BASE_ORDER: ServiceCategory[] = ["集客・予約", "デリバリー", "お金・決済", "回線・ネット", "電気・ガス", "お店の設備", "電話・携帯", "人・運営"];

/** 契約済みの分野 → 次につなげやすい分野と、話のつなげ方 */
export const FIELD_LINKS: Partial<Record<ServiceCategory, { to: ServiceCategory; why: string }[]>> = {
  デリバリー: [
    { to: "集客・予約", why: "デリバリーで知ってもらったお客さんに、お店へ来てもらう話につなげやすい" },
    { to: "お金・決済", why: "デリバリーの売上の話から、店頭の支払いの受け方の話につなげやすい" },
  ],
  "集客・予約": [
    { to: "デリバリー", why: "来店の集客の話から、お店の外の売上の話につなげやすい" },
    { to: "お金・決済", why: "お客さんが増えたあとの、支払いの受け方の話につなげやすい" },
  ],
  "回線・ネット": [
    { to: "お店の設備", why: "回線の話から、店内のBGMや機器の話につなげやすい" },
    { to: "電話・携帯", why: "回線の話から、お店の電話や携帯の話につなげやすい" },
  ],
  "電気・ガス": [
    { to: "お店の設備", why: "電気代の話から、エアコンなど電気を使う設備の話につなげやすい" },
    { to: "回線・ネット", why: "毎月の固定費の見直しとして、回線もあわせて話しやすい" },
  ],
  "お金・決済": [{ to: "回線・ネット", why: "レジまわりの話から、回線の見直しの話につなげやすい" }],
  "お店の設備": [{ to: "電気・ガス", why: "設備の話から、電気代の見直しの話につなげやすい" }],
  "電話・携帯": [{ to: "回線・ネット", why: "携帯の話から、お店の回線の話につなげやすい" }],
};

export interface NextField {
  field: ServiceCategory;
  /** 話のつなげ方（つながりがないときは「まだ話していない分野」） */
  why: string;
  /** その分野の商材（契約済みは除く） */
  productIds: string[];
}

/** 商材の名前 → id（商材マスタにあるものだけ） */
export function productIdsFromNames(names: string[]): string[] {
  const out: string[] = [];
  for (const raw of names) {
    const name = normalizeProductName(raw.trim());
    const hit = PRODUCT_MASTER.find((p) => p.name === name);
    if (hit && !out.includes(hit.id)) out.push(hit.id);
  }
  return out;
}

export function coveredFields(contractIds: string[]): ServiceCategory[] {
  const set = new Set(contractIds.map((id) => PRODUCT_FIELD[id]).filter((f): f is ServiceCategory => !!f));
  return STUDY_FIELDS.filter((f) => set.has(f));
}

/** 次に勧める分野（多くて limit 件）。契約済みの分野からのつながりを先に、ほかは BASE_ORDER の順 */
export function nextFields(contractIds: string[], limit = 3): NextField[] {
  const covered = coveredFields(contractIds);
  const reason = new Map<ServiceCategory, string>();
  for (const f of covered) for (const l of FIELD_LINKS[f] ?? []) if (!covered.includes(l.to) && !reason.has(l.to)) reason.set(l.to, l.why);
  const rest = BASE_ORDER.filter((f) => !covered.includes(f));
  const ordered = [...rest.filter((f) => reason.has(f)), ...rest.filter((f) => !reason.has(f))];
  return ordered.slice(0, limit).map((field) => ({
    field,
    why: reason.get(field) ?? "まだこのお店と話していない分野",
    productIds: FIELD_PRODUCTS[field].filter((id) => !contractIds.includes(id)),
  }));
}

// 試算タブで「同じ種類の商材どうし」を並べて比べるための分け方。
// 電気は大手電力の料金表から今の契約も計算する（src/data/simElectricTariffs.ts）。
// ほかの種類は商材ごとの料金データ（src/data/simModels/<id>.ts）を、同じ条件で並べる。
// 並びと見出しは研修の「その他サービス」と同じ分野（src/data/studyFields.ts）にそろえる。

import type { ServiceCategory } from "./trainingServices";

export interface SimCategory {
  id: string;
  label: string;
  /** 研修と同じ分野（切り替えの見出しに出す） */
  field: ServiceCategory;
  kind: "electric" | "generic";
  productIds: string[];
  /** 比べ方の一言（条件カードの下に出す） */
  hint?: string;
}

const SIM_CATEGORY_LIST: SimCategory[] = [
  {
    id: "electric",
    field: "電気・ガス",
    label: "電気",
    kind: "electric",
    productIds: ["prod-3-1", "prod-7-1", "prod-7-2", "prod-7-3", "prod-7-4", "prod-7-5", "prod-7-6"],
  },
  {
    id: "fiber",
    field: "回線・ネット",
    label: "光回線",
    kind: "generic",
    productIds: [
      "prod-3-2",
      "prod-4-1",
      "prod-4-2",
      "prod-4-3",
      "prod-4-8",
      "prod-4-12",
      "prod-4-4",
      "prod-4-6",
      "prod-4-5",
      "prod-4-7",
      "prod-4-10",
      "prod-4-14",
      "prod-4-11",
      "prod-4-18",
      "prod-4-17",
    ],
    hint: "回線とプロバイダの合計で比べます。",
  },
  {
    id: "flets",
    field: "回線・ネット",
    label: "フレッツ光（回線だけ）",
    kind: "generic",
    productIds: ["prod-4-16", "prod-4-9"],
    hint: "プロバイダ代は今も替えたあとも外して比べます。",
  },
  {
    id: "router",
    field: "回線・ネット",
    label: "ホームルーター・モバイルWi-Fi",
    kind: "generic",
    productIds: ["prod-4-19", "prod-4-15", "prod-4-13"],
  },
  { id: "shopwifi", field: "回線・ネット", label: "お店のWi-Fi", kind: "generic", productIds: ["prod-3-3"] },
  { id: "payment", field: "お金・決済", label: "決済", kind: "generic", productIds: ["prod-3-4"] },
  { id: "bgm", field: "お店の設備", label: "BGM", kind: "generic", productIds: ["prod-3-5", "prod-3-6"] },
  { id: "mobile", field: "電話・携帯", label: "携帯", kind: "generic", productIds: ["prod-9-1"] },
  { id: "water", field: "お店の設備", label: "ウォーターサーバー", kind: "generic", productIds: ["prod-10-3"] },
  { id: "card", field: "お金・決済", label: "カード", kind: "generic", productIds: ["prod-6-1", "prod-6-2", "prod-6-3"] },
  { id: "bank", field: "お金・決済", label: "銀行", kind: "generic", productIds: ["prod-10-5"] },
];

const FIELD_ORDER: ServiceCategory[] = ["回線・ネット", "電気・ガス", "お金・決済", "集客・予約", "デリバリー", "お店の設備", "電話・携帯", "人・運営"];

/** 種類の一覧（分野の順。同じ分野の中は上に書いた順） */
export const SIM_CATEGORIES: SimCategory[] = [...SIM_CATEGORY_LIST].sort((a, b) => FIELD_ORDER.indexOf(a.field) - FIELD_ORDER.indexOf(b.field));

/** 分野ごとにまとめた種類（切り替えの見出し用） */
export const SIM_CATEGORY_GROUPS: { field: ServiceCategory; categories: SimCategory[] }[] = FIELD_ORDER.map((field) => ({
  field,
  categories: SIM_CATEGORIES.filter((c) => c.field === field),
})).filter((g) => g.categories.length > 0);

export function categoryOf(productId: string): SimCategory | undefined {
  return SIM_CATEGORIES.find((c) => c.productIds.includes(productId));
}

/** 試算できる商材の id（どこかの種類に入っているもの） */
export const SIM_CATEGORY_PRODUCT_IDS: string[] = SIM_CATEGORIES.flatMap((c) => c.productIds);

/** 試算タブで比べられる商材か（研修カンペの「試算する」を出すか） */
export function canSimulate(productId: string): boolean {
  return SIM_CATEGORY_PRODUCT_IDS.includes(productId);
}

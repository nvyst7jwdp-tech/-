// 試算タブで「同じ種類の商材どうし」を並べて比べるための分け方。
// 電気は大手電力の料金表から今の契約も計算する（src/data/simElectricTariffs.ts）。
// ほかの種類は商材ごとの料金データ（src/data/simModels/<id>.ts）を、同じ条件で並べる。

export interface SimCategory {
  id: string;
  label: string;
  kind: "electric" | "generic";
  productIds: string[];
  /** 比べ方の一言（条件カードの下に出す） */
  hint?: string;
}

export const SIM_CATEGORIES: SimCategory[] = [
  {
    id: "electric",
    label: "電気",
    kind: "electric",
    productIds: ["prod-3-1", "prod-7-1", "prod-7-2", "prod-7-3", "prod-7-4", "prod-7-5", "prod-7-6"],
  },
  {
    id: "fiber",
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
    label: "フレッツ光（回線だけ）",
    kind: "generic",
    productIds: ["prod-4-16", "prod-4-9"],
    hint: "プロバイダ代は今も替えたあとも外して比べます。",
  },
  {
    id: "router",
    label: "ホームルーター・モバイルWi-Fi",
    kind: "generic",
    productIds: ["prod-4-19", "prod-4-15", "prod-4-13"],
  },
  { id: "shopwifi", label: "お店のWi-Fi", kind: "generic", productIds: ["prod-3-3"] },
  { id: "payment", label: "決済", kind: "generic", productIds: ["prod-3-4"] },
  { id: "bgm", label: "BGM", kind: "generic", productIds: ["prod-3-5", "prod-3-6"] },
  { id: "mobile", label: "携帯", kind: "generic", productIds: ["prod-9-1"] },
  { id: "water", label: "ウォーターサーバー", kind: "generic", productIds: ["prod-10-3"] },
  { id: "card", label: "カード", kind: "generic", productIds: ["prod-6-1", "prod-6-2", "prod-6-3"] },
  { id: "bank", label: "銀行", kind: "generic", productIds: ["prod-10-5"] },
];

export function categoryOf(productId: string): SimCategory | undefined {
  return SIM_CATEGORIES.find((c) => c.productIds.includes(productId));
}

/** 試算できる商材の id（どこかの種類に入っているもの） */
export const SIM_CATEGORY_PRODUCT_IDS: string[] = SIM_CATEGORIES.flatMap((c) => c.productIds);

/** 試算タブで比べられる商材か（研修カンペの「試算する」を出すか） */
export function canSimulate(productId: string): boolean {
  return SIM_CATEGORY_PRODUCT_IDS.includes(productId);
}

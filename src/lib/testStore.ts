// 取材タブの動作確認用のテスト店（管理者がメニューから作る）を、集計・書き出し・ホームから外すための見分け方。
// 店の isTest、作ったときの印（placeId）、決まった店名のどれかで見分ける（前に作ったテスト店も外れるように）。
// 顧客タブの一覧には今までどおり出す（取材タブの動作確認に使うため）。

export const TEST_CUSTOMER_MARKER = "gurupo-testcust";
export const TEST_CUSTOMER_NAME = "【テスト】ぐるポ試験店";

export interface TestStoreLike {
  isTest?: unknown;
  placeId?: unknown;
  name?: unknown;
  storeName?: unknown;
}

/** テスト店（またはテスト店の記録）なら true */
export function isTestStore(x: TestStoreLike | null | undefined): boolean {
  if (!x) return false;
  if (x.isTest === true) return true;
  if (x.placeId === TEST_CUSTOMER_MARKER) return true;
  const name = typeof x.name === "string" ? x.name : typeof x.storeName === "string" ? x.storeName : "";
  return name.trim() === TEST_CUSTOMER_NAME;
}

/** 店のつながった記録（訪問の結果・取材記録・予定）がテスト店のものか。店の id か店名で見分ける */
export function isTestStoreRecord(
  rec: { storeId?: unknown; storeName?: unknown; isTest?: unknown },
  testStoreIds: ReadonlySet<string>
): boolean {
  if (rec.isTest === true) return true;
  if (typeof rec.storeId === "string" && rec.storeId && testStoreIds.has(rec.storeId)) return true;
  return typeof rec.storeName === "string" && rec.storeName.trim() === TEST_CUSTOMER_NAME;
}

/** テスト店の id の集まり */
export function testStoreIdsOf(stores: ReadonlyArray<TestStoreLike & { id: string }>): Set<string> {
  return new Set(stores.filter((s) => isTestStore(s)).map((s) => s.id));
}

/** テスト店を外す */
export function withoutTestStores<T extends TestStoreLike>(stores: ReadonlyArray<T>): T[] {
  return stores.filter((s) => !isTestStore(s));
}

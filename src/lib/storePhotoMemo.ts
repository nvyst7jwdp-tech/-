// お店の写真の場所を、アプリを開いている間だけ覚える（端末には残さない）。
// 顧客タブでお店を開いて写真が取れたときに入れ、ホームの「今週の取材・アポ」が読む。
// ホームからは写真を取りに行かない（検索や AI の回数を増やさないため）。
const memo = new Map<string, string>();

/** 顧客タブと同じ鍵（お店のID、なければ store:顧客ID） */
export function storePhotoKey(store: { id: string; placeId?: string }): string {
  return store.placeId || `store:${store.id}`;
}

export function rememberStorePhoto(key: string, url: string | undefined): void {
  if (key && url) memo.set(key, url);
}

export function storePhotoOf(store: { id: string; placeId?: string } | undefined): string | undefined {
  return store ? memo.get(storePhotoKey(store)) : undefined;
}

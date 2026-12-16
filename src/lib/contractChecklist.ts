// 契約の日の確認リスト。研修の資料（勉強）に書いてある確認リストを商材ごとに集め、
// 書類や用意してもらうものを先に、どの商材でも聞いておくことを最後に並べる。
// チェックは端末にユーザー・お店・商材ごとに残す（その場で出直しを防ぐためのメモ。アカウントには保存しない）。
import type { TrainingDeck } from "../data/trainingDeckTypes.ts";

export interface CheckGroup {
  title: string;
  items: string[];
  /** 書類・検針票など、その日に用意してもらうもの */
  bring: boolean;
  /** どの商材でも聞いておくこと（資料ではなくアプリの共通） */
  common?: boolean;
}

/** どの商材でも契約の日に確かめておくこと（金額や会社ごとの決まりは書かない） */
export const COMMON_GROUP: CheckGroup = {
  title: "どの商材でも確かめること",
  bring: false,
  common: true,
  items: [
    "契約するかたの名義（個人か法人か）と、その場で決められる人がいるか",
    "連絡のつく電話番号とメールアドレス",
    "支払いの方法と名義（口座・カードなど）",
    "印鑑・サイン・本人確認書類が要るかを先に伝えておく",
  ],
};

const BRING = /書類|検針票|転用承諾|必要なもの|求められること/;

/** 資料の中の確認リストを、書類や用意するものを先にして集める */
export function checklistFromDeck(deck: TrainingDeck | undefined): CheckGroup[] {
  if (!deck) return [];
  const groups: CheckGroup[] = [];
  const seen = new Set<string>();
  for (const ch of deck.chapters) {
    for (const b of ch.blocks) {
      if (b.type !== "checklist") continue;
      for (const g of b.groups) {
        const items = g.items.filter((t) => {
          const k = `${g.title}::${t}`;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        if (items.length > 0) groups.push({ title: g.title, items, bring: BRING.test(g.title) });
      }
    }
  }
  return [...groups.filter((g) => g.bring), ...groups.filter((g) => !g.bring)];
}

/** 資料型のない商材（光回線）の確認リストを、用意してもらうものを先にして並べる */
export function checklistFromGroups(groups: { title: string; items: string[]; bring: boolean }[] | undefined): CheckGroup[] {
  if (!groups) return [];
  const list = groups.filter((g) => g.items.length > 0).map((g) => ({ title: g.title, items: [...g.items], bring: g.bring }));
  return [...list.filter((g) => g.bring), ...list.filter((g) => !g.bring)];
}

/** 画面に出す一覧（資料の確認リスト、なければ光回線の確認リスト＋どの商材でも確かめること） */
export function contractChecklist(
  deck: TrainingDeck | undefined,
  fallback?: { title: string; items: string[]; bring: boolean }[]
): CheckGroup[] {
  const own = deck ? checklistFromDeck(deck) : checklistFromGroups(fallback);
  return [...own, COMMON_GROUP];
}

/** チェックの印（見出しと項目の組。資料の並びが変わっても残る） */
export const checkKey = (group: string, item: string) => `${group}::${item}`;

/** いまの一覧にある印だけ数える（資料から消えた項目は数えない） */
export function progressOf(groups: CheckGroup[], checked: string[]): { done: number; total: number } {
  const set = new Set(checked);
  let done = 0;
  let total = 0;
  for (const g of groups) {
    for (const t of g.items) {
      total += 1;
      if (set.has(checkKey(g.title, t))) done += 1;
    }
  }
  return { done, total };
}

const storageKey = (uid: string, storeId: string, productId: string) =>
  `gurupo_contract_check_v1:${uid}:${storeId}:${productId}`;

export function loadChecked(uid: string, storeId: string, productId: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey(uid, storeId, productId));
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveChecked(uid: string, storeId: string, productId: string, checked: string[]): void {
  try {
    if (checked.length === 0) localStorage.removeItem(storageKey(uid, storeId, productId));
    else localStorage.setItem(storageKey(uid, storeId, productId), JSON.stringify(checked));
  } catch {
    // 保存できない端末では、開いている間だけ覚える
  }
}

// 研修の資料の「読んだ章」。端末にユーザーごとに保存する（「済」や自己ベストと同じ。アカウントには保存しない）。
const KEY = "gurupo_training_read_v1";
const keyOf = (uid: string) => `${KEY}:${uid}`;

export type ReadMap = Record<string, string[]>;

export function loadReadChapters(uid: string): ReadMap {
  try {
    const raw = localStorage.getItem(keyOf(uid));
    const v: unknown = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: ReadMap = {};
    for (const [k, list] of Object.entries(v as Record<string, unknown>)) {
      if (Array.isArray(list)) out[k] = list.filter((x): x is string => typeof x === "string");
    }
    return out;
  } catch {
    return {};
  }
}

/** その商材の章を「読んだ」にする（すでに入っていれば何も変えない） */
export function addReadChapter(map: ReadMap, productId: string, chapterId: string): ReadMap {
  const cur = map[productId] ?? [];
  if (cur.includes(chapterId)) return map;
  return { ...map, [productId]: [...cur, chapterId] };
}

export function saveReadChapters(uid: string, map: ReadMap): void {
  try {
    localStorage.setItem(keyOf(uid), JSON.stringify(map));
  } catch {
    // 保存できなくても画面は止めない
  }
}

/** つぎに読む章（まだ読んでいない最初の章）。全部読んでいれば -1 */
export function nextUnreadIndex(chapterIds: string[], read: string[]): number {
  return chapterIds.findIndex((id) => !read.includes(id));
}

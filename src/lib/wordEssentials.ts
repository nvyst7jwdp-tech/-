// ワードの「まず押さえる◯語」の選び方（利用者の依頼。自動で選ぶ）。
// そのジャンルの商材にいちばん多く出てくる言葉（言葉の products のうち、そのジャンルの商材の数）を多い順に。
// 同じ数のときは今の並び順のまま。上から 10 語まで。1つの商材にしか出てこない言葉は、6語に足りない分だけ入れる。

export const ESSENTIAL_MAX = 10;
export const ESSENTIAL_MIN = 6;

type WordLike = { id: string; products?: string[] };

/** その言葉が、そのジャンルの商材のうちいくつに出てくるか */
export function fieldProductCount(word: WordLike, fieldProducts: ReadonlySet<string>): number {
  let n = 0;
  for (const p of new Set(word.products ?? [])) if (fieldProducts.has(p)) n += 1;
  return n;
}

/**
 * まず押さえる言葉。words は今の並び順、fieldProductIds はそのジャンルの商材の id。
 * そのジャンルの商材に1つも出てこない言葉は選ばない（言葉が少ないジャンルでは 6 語より少なくなる）。
 */
export function essentialWords<W extends WordLike>(words: readonly W[], fieldProductIds: readonly string[]): W[] {
  const set = new Set(fieldProductIds);
  const ranked = words
    .map((w, i) => ({ w, i, n: fieldProductCount(w, set) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, ESSENTIAL_MAX);
  // 2つ以上の商材に出てくる言葉は全部（10語まで）。1つだけの言葉は 6 語に届くまで
  let keep = ranked.filter((x) => x.n >= 2).length;
  if (keep < ESSENTIAL_MIN) keep = Math.min(ESSENTIAL_MIN, ranked.length);
  return ranked.slice(0, keep).map((x) => x.w);
}

import { normalizeJa, scoreSnsCandidate, splitStoreName } from "./snsSearch.js";

// 検索や AI で見つけた Instagram の候補を、アカウントのページ（表示名・フォロワー数・投稿数）で確かめて選び直す（AI を使わない）。
// 公式サイト・グルメサイトのお店のページに載っていたアカウントは、お店のものなので確かめない（ここには渡さない）。
// ページが読めない（ログインを求められる）ときは、今までの選び方のまま。

/** 表示名などがお店と合っているかの点数（店名の全部 +5・店名の本体 +3・支店名 +2・地域 +1・電話番号 +5・アカウント名に店名の英数字 +3） */
export function profileScore(handle, profile, store) {
  if (!profile || !profile.name) return null;
  return scoreSnsCandidate(handle, [profile.name, profile.text || ""], store);
}

/** はっきりお店のもの（表示名に店名の全部、または店名の本体と地域・支店名・アカウント名のどれか） */
export const STRONG = 5;
/** 表示名に店名の言葉（2文字以上）が1つでも入っているか。入っていなければお店の手がかりが無いとみなす */
export function nameHint(profile, store) {
  if (!profile || !profile.name) return true;
  const text = normalizeJa(`${profile.name} ${profile.text || ""}`);
  const { core } = splitStoreName(store.name || "");
  const words = String(core || store.name || "")
    .split(/[\s　・／/|｜()（）「」【】]+/)
    .map((w) => normalizeJa(w))
    .filter((w) => w.length >= 2);
  return words.some((w) => text.includes(w));
}

/**
 * picked：今までの選び方で選んだもの（無ければ ""）。pool：確かめる候補（picked を含む、点数の高い順）。
 * checks：handle → { state: "yes"|"no"|"unknown", profile }。
 * 返す：{ ig, candidates }（candidates は確かめてほしい候補。最大3つ）。
 */
export function chooseVerified(picked, pool, checks, store) {
  const alive = pool.filter((h) => checks.get(h)?.state !== "no");
  const scored = alive.map((h) => {
    const c = checks.get(h);
    const s = profileScore(h, c?.profile, store);
    // 投稿もフォロワーも0のアカウントはお店として動いていないので、はっきりお店とはしない
    const empty = c?.profile && c.profile.posts === 0 && (c.profile.followers ?? 0) === 0;
    return { h, s, empty };
  });
  const strong = scored.filter((x) => x.s !== null && x.s >= STRONG && !x.empty).sort((a, b) => b.s - a.s);
  let ig = "";
  if (strong.length > 0 && (strong.length === 1 || strong[0].s > strong[1].s)) ig = strong[0].h;
  else if (strong.length > 1) ig = strong.some((x) => x.h === picked) ? picked : "";
  else if (picked && alive.includes(picked)) {
    const p = scored.find((x) => x.h === picked);
    // 表示名が読めて、お店の手がかりが1つもないときは選ばず、確かめてほしい候補に回す
    const c = checks.get(picked);
    if (!(p && p.s !== null && p.s < 1 && !nameHint(c?.profile, store))) ig = picked;
  }
  const candidates = alive.filter((h) => h !== ig).slice(0, 3);
  return { ig, candidates };
}

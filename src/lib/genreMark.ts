/** 店舗のジャンルから目印の絵文字を決める（店舗タブの地図と取材タブの店舗の札で共通） */
export function getGenreMark(genre?: string): string {
  const g = genre || "";
  if (g.includes("カフェ") || g.includes("スイーツ") || g.includes("パン") || g.includes("ベーカリー") || g.includes("アイスクリーム")) return "☕";
  if (g.includes("居酒屋") || g.includes("バー") || g.includes("ダイニングバー") || g.includes("焼き鳥")) return "🍺";
  if (g.includes("ラーメン") || g.includes("うどん") || g.includes("そば")) return "🍜";
  if (g.includes("焼肉") || g.includes("ステーキ")) return "🥩";
  if (g.includes("和食") || g.includes("寿司") || g.includes("海鮮") || g.includes("天ぷら") || g.includes("とんかつ") || g.includes("丼") || g.includes("定食")) return "🍣";
  if (g.includes("イタリアン") || g.includes("フレンチ") || g.includes("ピザ")) return "🍝";
  if (g.includes("中華") || g.includes("韓国") || g.includes("タイ") || g.includes("アジア")) return "🥟";
  if (g.includes("カレー")) return "🍛";
  if (g.includes("ハンバーガー") || g.includes("ファストフード")) return "🍔";
  return "🍽";
}

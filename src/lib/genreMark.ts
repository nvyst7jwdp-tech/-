import type { LucideIcon } from "lucide-react";
import { Beef, Beer, CakeSlice, Coffee, CookingPot, Croissant, Fish, Pizza, Sandwich, Soup, Utensils } from "lucide-react";

/** 店舗のジャンルから目印の絵文字を決める（店舗タブの地図と取材タブの店舗の札で共通） */
export function getGenreMark(genre?: string): string {
  const g = genre || "";
  // 「バーガー」が「バー」（居酒屋・バー）に当たらないよう先に見る
  if (g.includes("ハンバーガー") || g.includes("ファストフード")) return "🍔";
  if (g.includes("カフェ") || g.includes("スイーツ") || g.includes("パン") || g.includes("ベーカリー") || g.includes("アイスクリーム")) return "☕";
  if (g.includes("居酒屋") || g.includes("バー") || g.includes("ダイニングバー") || g.includes("焼き鳥")) return "🍺";
  if (g.includes("ラーメン") || g.includes("うどん") || g.includes("そば")) return "🍜";
  if (g.includes("焼肉") || g.includes("ステーキ")) return "🥩";
  if (g.includes("和食") || g.includes("寿司") || g.includes("海鮮") || g.includes("天ぷら") || g.includes("とんかつ") || g.includes("丼") || g.includes("定食")) return "🍣";
  if (g.includes("イタリアン") || g.includes("フレンチ") || g.includes("ピザ")) return "🍝";
  if (g.includes("中華") || g.includes("韓国") || g.includes("タイ") || g.includes("アジア")) return "🥟";
  if (g.includes("カレー")) return "🍛";
  return "🍽";
}

/**
 * 画面の札に出すジャンルの絵（線のイラスト）と色。絵文字だと画面から浮くため、アプリのほかのアイコンと同じ線の絵にする。
 * ジャンルの分け方は getGenreMark（店舗タブの地図）と同じ。
 */

export function getGenreIllust(genre?: string): { Icon: LucideIcon; tint: string } {
  const g = genre || "";
  if (g.includes("ハンバーガー") || g.includes("ファストフード")) return { Icon: Sandwich, tint: "bg-warning-soft text-warning-text" };
  if (g.includes("スイーツ") || g.includes("アイスクリーム")) return { Icon: CakeSlice, tint: "bg-main-soft text-main-text" };
  if (g.includes("パン") || g.includes("ベーカリー")) return { Icon: Croissant, tint: "bg-warning-soft text-warning-text" };
  if (g.includes("カフェ")) return { Icon: Coffee, tint: "bg-warning-soft text-warning-text" };
  if (g.includes("居酒屋") || g.includes("バー") || g.includes("ダイニングバー") || g.includes("焼き鳥")) return { Icon: Beer, tint: "bg-accent-soft text-accent-text" };
  if (g.includes("ラーメン") || g.includes("うどん") || g.includes("そば")) return { Icon: Soup, tint: "bg-progress-soft text-progress-text" };
  if (g.includes("焼肉") || g.includes("ステーキ")) return { Icon: Beef, tint: "bg-main-soft text-main-text" };
  if (g.includes("和食") || g.includes("寿司") || g.includes("海鮮") || g.includes("天ぷら") || g.includes("とんかつ") || g.includes("丼") || g.includes("定食")) return { Icon: Fish, tint: "bg-appo-soft text-appo-text" };
  if (g.includes("イタリアン") || g.includes("フレンチ") || g.includes("ピザ")) return { Icon: Pizza, tint: "bg-contract-soft text-contract-text" };
  if (g.includes("中華") || g.includes("韓国") || g.includes("タイ") || g.includes("アジア")) return { Icon: CookingPot, tint: "bg-main-soft text-main-text" };
  if (g.includes("カレー")) return { Icon: CookingPot, tint: "bg-warning-soft text-warning-text" };
  return { Icon: Utensils, tint: "bg-surface-2 text-sub" };
}

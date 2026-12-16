import { getGenreIllust } from "../lib/genreMark";

/** 店舗のジャンルの線のイラスト（未登録なら店名から推し量る）。取材タブの札と同じ見た目 */
export function GenreTile({ genre, name, size = "md" }: { genre?: string; name?: string; size?: "sm" | "md" }) {
  const { Icon, tint } = getGenreIllust(genre, name);
  const box = size === "sm" ? "h-10 w-10 rounded-xl" : "h-12 w-12 rounded-2xl";
  const icon = size === "sm" ? "h-5 w-5" : "h-6 w-6";
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center ${box} ${tint}`}>
      <Icon className={icon} strokeWidth={1.75} />
    </span>
  );
}

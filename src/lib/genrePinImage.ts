import { getGenreIllust } from "./genreMark";

/**
 * 地図の店舗候補ピン：取材タブの札と同じ線のイラストを、白い丸に入れた画像にする（gurupo-mappin）。
 * 色は src/index.css の @theme の色を読み取って使う（値を直接書かない）。
 */

export interface GenrePinImage {
  url: string;
  width: number;
  height: number;
  /** 地図上の地点に合わせる位置（しっぽの先） */
  anchorX: number;
  anchorY: number;
}

const cache = new Map<string, GenrePinImage>();

function themeColor(name: string): string {
  if (typeof document === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
}

/** tint（例 "bg-warning-soft text-warning-text"）から、面の色と線の色の名前を取り出す */
function tintNames(tint: string): { soft: string; ink: string } {
  const soft = tint.match(/bg-([\w-]+)/)?.[1] ?? "surface-2";
  const ink = tint.match(/text-([\w-]+)/)?.[1] ?? "sub";
  return { soft, ink };
}

/** ジャンルのイラストの線（lucide-react 0.460.0 の同じ名前のアイコンから書き写したもの。ISC ライセンス） */
const ICON_SHAPES: Record<string, string> = {
  Beef: "<circle cx=\"12.5\" cy=\"8.5\" r=\"2.5\"/><path d=\"M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z\"/><path d=\"m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5\"/>",
  Beer: "<path d=\"M17 11h1a3 3 0 0 1 0 6h-1\"/><path d=\"M9 12v6\"/><path d=\"M13 12v6\"/><path d=\"M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z\"/><path d=\"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/>",
  CakeSlice: "<circle cx=\"9\" cy=\"7\" r=\"2\"/><path d=\"M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6\"/><path d=\"M16 13H3\"/><path d=\"M16 17H3\"/>",
  ChefHat: "<path d=\"M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z\"/><path d=\"M6 17h12\"/>",
  Coffee: "<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/><path d=\"M6 2v2\"/>",
  CookingPot: "<path d=\"M2 12h20\"/><path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"m4 8 16-4\"/><path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\"/>",
  Croissant: "<path d=\"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z\"/><path d=\"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83\"/><path d=\"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4\"/><path d=\"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2\"/><path d=\"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5\"/>",
  Fish: "<path d=\"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z\"/><path d=\"M18 12v.5\"/><path d=\"M16 17.93a9.77 9.77 0 0 1 0-11.86\"/><path d=\"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33\"/><path d=\"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4\"/><path d=\"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98\"/>",
  Pizza: "<path d=\"m12 14-1 1\"/><path d=\"m13.75 18.25-1.25 1.42\"/><path d=\"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12\"/><path d=\"M18.8 9.3a1 1 0 0 0 2.1 7.7\"/><path d=\"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z\"/>",
  Sandwich: "<path d=\"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777\"/><path d=\"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25\"/><path d=\"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9\"/><path d=\"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2\"/><rect width=\"20\" height=\"4\" x=\"2\" y=\"11\" rx=\"1\"/>",
  Soup: "<path d=\"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z\"/><path d=\"M7 21h10\"/><path d=\"M19.5 12 22 6\"/><path d=\"M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62\"/><path d=\"M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62\"/><path d=\"M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62\"/>",
  Store: "<path d=\"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7\"/><path d=\"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8\"/><path d=\"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4\"/><path d=\"M2 7h20\"/><path d=\"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7\"/>",
  Utensils: "<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/><path d=\"M7 2v20\"/><path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\"/>",
};

/** イラストを SVG の文字にする（地図のピンの画像の中に入れる） */
function iconSvg(iconName: string, color: string, size: number, x: number, y: number): string {
  const shape = ICON_SHAPES[iconName] ?? ICON_SHAPES.Utensils;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shape}</svg>`;
}

/**
 * mine: 顧客タブの「自分の店舗」。丸のふちを主な色（オレンジ）にして、ほかの人の店舗と見分ける。
 */
export function genrePinImage(
  genre: string | undefined,
  name: string | undefined,
  selected: boolean,
  mine = false
): GenrePinImage {
  const { Icon, tint } = getGenreIllust(genre, name);
  const key = `${Icon.displayName ?? "icon"}|${tint}|${selected ? 1 : 0}|${mine ? 1 : 0}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const { soft, ink } = tintNames(tint);
  const softColor = themeColor(soft);
  const inkColor = themeColor(ink);
  const white = themeColor("surface");
  const edge = selected ? themeColor("ink") : mine ? themeColor("main") : themeColor("line-strong");
  const edgeWidth = selected ? 2.5 : mine ? 3 : 1;
  const shadow = themeColor("ink");

  // 丸の直径：ふだん38px、選んだとき48px（前のピンより大きく、押しやすく）
  const d = selected ? 48 : 38;
  const pad = 3;
  const w = d + pad * 2;
  const cx = w / 2;
  const cy = pad + d / 2;
  const r = d / 2;
  const tail = selected ? 9 : 7;
  const h = Math.round(cy + r + tail + pad);
  const iconSize = selected ? 26 : 21;
  const icon = iconSvg(Icon.displayName ?? "Utensils", inkColor, iconSize, cx - iconSize / 2, cy - iconSize / 2);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-color="${shadow}" flood-opacity="0.3"/></filter></defs>
<g filter="url(#s)">
<path d="M${cx - 6} ${cy + r - 4} L${cx} ${h - pad} L${cx + 6} ${cy + r - 4} Z" fill="${white}" stroke="${edge}" stroke-width="${edgeWidth}" stroke-linejoin="round"/>
<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="${white}" stroke="${edge}" stroke-width="${edgeWidth}"/>
<path d="M${cx - 5.5} ${cy + r - 5} L${cx + 5.5} ${cy + r - 5} L${cx} ${cy + r + 1} Z" fill="${white}"/>
</g>
<circle cx="${cx}" cy="${cy}" r="${r - 4.5}" fill="${softColor}"/>
${icon}
</svg>`;

  const img: GenrePinImage = {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    width: w,
    height: h,
    anchorX: cx,
    anchorY: h - pad,
  };
  cache.set(key, img);
  return img;
}

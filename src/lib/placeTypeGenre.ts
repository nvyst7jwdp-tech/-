// Google の新しい検索（Places API (New)）が返すお店の種類（primaryType）から、アプリのジャンルを決める（gurupo-placetype）。
// 種類の表に無いときは、Google の日本語の種類名（primaryTypeDisplayName。例「焼き鳥店」）、その次に店名から推し量る。
import { guessGenreFromName } from "./genreMark";

const TYPE_TO_GENRE: Record<string, string> = {
  hamburger_restaurant: "ハンバーガー",
  fast_food_restaurant: "ファストフード",
  sandwich_shop: "ハンバーガー",
  cafe: "カフェ",
  coffee_shop: "カフェ",
  tea_house: "カフェ",
  cat_cafe: "カフェ",
  breakfast_restaurant: "カフェ",
  brunch_restaurant: "カフェ",
  bakery: "ベーカリー",
  dessert_shop: "スイーツ",
  dessert_restaurant: "スイーツ",
  confectionery: "スイーツ",
  donut_shop: "スイーツ",
  chocolate_shop: "スイーツ",
  ice_cream_shop: "アイスクリーム",
  bar: "居酒屋",
  pub: "居酒屋",
  wine_bar: "居酒屋",
  cocktail_bar: "居酒屋",
  bar_and_grill: "居酒屋",
  japanese_izakaya_restaurant: "居酒屋",
  izakaya_restaurant: "居酒屋",
  ramen_restaurant: "ラーメン",
  noodle_shop: "ラーメン",
  sushi_restaurant: "寿司",
  japanese_restaurant: "和食",
  seafood_restaurant: "海鮮",
  yakiniku_restaurant: "焼肉",
  korean_barbecue_restaurant: "焼肉",
  barbecue_restaurant: "焼肉",
  steak_house: "ステーキ",
  italian_restaurant: "イタリアン",
  pizza_restaurant: "ピザ",
  french_restaurant: "フレンチ",
  chinese_restaurant: "中華",
  korean_restaurant: "韓国料理",
  thai_restaurant: "タイ料理",
  vietnamese_restaurant: "アジア料理",
  indonesian_restaurant: "アジア料理",
  asian_restaurant: "アジア料理",
  indian_restaurant: "カレー",
  buffet_restaurant: "ビュッフェ",
};

/** 「その他」になるまで、種類 → 日本語の種類名 → 店名 の順に見る */
export function genreFromPlaceType(params: {
  primaryType?: string | null;
  primaryTypeDisplayName?: string | null;
  types?: string[] | null;
  name: string;
}): string {
  const primary = params.primaryType ?? "";
  if (TYPE_TO_GENRE[primary]) return TYPE_TO_GENRE[primary];
  // 日本語の種類名（例「焼き鳥店」「うどん店」「しゃぶしゃぶ店」）は、表に無い種類でも手がかりになる
  const fromDisplay = guessGenreFromName(params.primaryTypeDisplayName ?? "");
  if (fromDisplay) return fromDisplay;
  const fromName = guessGenreFromName(params.name);
  if (fromName) return fromName;
  // 主な種類が「restaurant」などでも、ほかの種類に細かいものが入っていることがある
  for (const t of params.types ?? []) if (TYPE_TO_GENRE[t]) return TYPE_TO_GENRE[t];
  return "その他";
}

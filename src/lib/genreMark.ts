import type { LucideIcon } from "lucide-react";
import { Beef, Beer, CakeSlice, ChefHat, Coffee, CookingPot, Croissant, Fish, Pizza, Sandwich, Soup, Store, Utensils } from "lucide-react";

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

/** ジャンルとして中身を表さない値（店名から推し量る） */
const UNSPECIFIC_GENRES = new Set(["その他", "すべて", "飲食店", "レストラン"]);

/**
 * ジャンルの区分。どの店もこのどれかに入れる（AI の判定もこの名前から選ばせる）。
 * 並びは判定の順。「バーガー」が「バー」に当たらないよう、ハンバーガーを先に見る。
 */
export interface GenreBucket {
  label: string;
  Icon: LucideIcon;
  tint: string;
  words: string[];
}

export const GENRE_BUCKETS: GenreBucket[] = [
  { label: "ハンバーガー", Icon: Sandwich, tint: "bg-warning-soft text-warning-text", words: ["ハンバーガー", "ファストフード"] },
  { label: "スイーツ", Icon: CakeSlice, tint: "bg-main-soft text-main-text", words: ["スイーツ", "アイスクリーム", "和菓子", "洋菓子"] },
  { label: "パン", Icon: Croissant, tint: "bg-warning-soft text-warning-text", words: ["パン", "ベーカリー"] },
  { label: "カフェ・喫茶", Icon: Coffee, tint: "bg-warning-soft text-warning-text", words: ["カフェ", "喫茶"] },
  // 「ハンバーグ」が「バー」に当たらないよう、洋食を居酒屋より先に見る
  { label: "イタリアン・洋食", Icon: Pizza, tint: "bg-contract-soft text-contract-text", words: ["イタリアン", "フレンチ", "ピザ", "パスタ", "洋食", "ビストロ", "ハンバーグ"] },
  { label: "居酒屋・バー", Icon: Beer, tint: "bg-accent-soft text-accent-text", words: ["居酒屋", "バー", "ダイニングバー", "焼き鳥", "焼鳥", "スナック"] },
  { label: "ラーメン・麺類", Icon: Soup, tint: "bg-progress-soft text-progress-text", words: ["ラーメン", "うどん", "そば", "麺"] },
  { label: "鍋", Icon: CookingPot, tint: "bg-main-soft text-main-text", words: ["鍋", "しゃぶしゃぶ", "すき焼"] },
  { label: "焼肉・ステーキ", Icon: Beef, tint: "bg-main-soft text-main-text", words: ["焼肉", "ステーキ", "ホルモン"] },
  { label: "ファミレス・食堂", Icon: ChefHat, tint: "bg-progress-soft text-progress-text", words: ["ファミレス", "ファミリーレストラン", "食堂"] },
  { label: "和食・寿司", Icon: Fish, tint: "bg-appo-soft text-appo-text", words: ["和食", "寿司", "海鮮", "天ぷら", "とんかつ", "丼", "定食", "お好み焼", "割烹"] },
  { label: "中華・アジア", Icon: CookingPot, tint: "bg-main-soft text-main-text", words: ["中華", "韓国", "タイ", "アジア", "エスニック", "ベトナム"] },
  { label: "カレー", Icon: CookingPot, tint: "bg-warning-soft text-warning-text", words: ["カレー", "インド", "ネパール"] },
  { label: "飲食以外", Icon: Store, tint: "bg-accent-soft text-accent-text", words: ["飲食以外"] },
];

/** 区分が決まらない店の札（判定待ち） */
export const UNKNOWN_GENRE_ILLUST = { Icon: Utensils, tint: "bg-surface-2 text-sub" };

/** ジャンルの文字から区分を選ぶ。当てはまらなければ null */
export function genreBucketOf(genre?: string): GenreBucket | null {
  const g = (genre || "").trim();
  if (!g || UNSPECIFIC_GENRES.has(g)) return null;
  return GENRE_BUCKETS.find((b) => b.words.some((w) => g.includes(w))) ?? null;
}

/** AI が判定したジャンル（店名ごと）。画面を開いたときに端末の保存から読み込む */
const aiGenreByName = new Map<string, string>();

export function storeNameKey(name?: string): string {
  return (name || "").toLowerCase().normalize("NFKC").replace(/\s+/g, "");
}

export function rememberAiGenres(entries: Iterable<[string, string]>): void {
  for (const [nameKey, label] of entries) {
    if (nameKey && GENRE_BUCKETS.some((b) => b.label === label)) aiGenreByName.set(nameKey, label);
  }
}

export type GenreSource = "registered" | "name" | "ai" | "";

/**
 * 店のジャンルを決める（データは書き換えない）。
 * 登録されたジャンル → 店名から推し量ったもの → AI の判定、の順。どれも無ければ空。
 */
export function resolveStoreGenre(genre?: string, name?: string): { genre: string; bucket: GenreBucket | null; source: GenreSource } {
  const registered = (genre || "").trim();
  const regBucket = genreBucketOf(registered);
  if (regBucket) return { genre: registered, bucket: regBucket, source: "registered" };
  const guessed = guessGenreFromName(name);
  const guessBucket = genreBucketOf(guessed);
  if (guessBucket) return { genre: guessBucket.label, bucket: guessBucket, source: "name" };
  const ai = aiGenreByName.get(storeNameKey(name));
  const aiBucket = genreBucketOf(ai);
  if (aiBucket) return { genre: aiBucket.label, bucket: aiBucket, source: "ai" };
  // 登録はあるが区分の言葉が無いジャンル（例：「もんじゃ」以外の珍しい名前）はそのまま出す
  if (registered && !UNSPECIFIC_GENRES.has(registered)) return { genre: registered, bucket: null, source: "registered" };
  return { genre: "", bucket: null, source: "" };
}

/**
 * 画面の札に出すジャンルの絵（線のイラスト）と色。絵文字だと画面から浮くため、アプリのほかのアイコンと同じ線の絵にする。
 * ジャンルが未登録（空・「その他」）や、検索の「すべて」のときは、店名や AI の判定から選ぶ。
 */
export function getGenreIllust(genre?: string, name?: string): { Icon: LucideIcon; tint: string } {
  const { bucket } = resolveStoreGenre(genre, name);
  return bucket ? { Icon: bucket.Icon, tint: bucket.tint } : UNKNOWN_GENRE_ILLUST;
}

/**
 * 店名からジャンルを推し量る（表示の札だけに使う。保存はしない）。当てはまらなければ空文字。
 * 「バーガー」が「バー」に当たらないよう、ハンバーガーを先に見る。
 */
/** よくあるチェーン店の名前（NFKC・小文字にした店名で見る） */
const CHAIN_RULES: [RegExp, string][] = [
  [/マクドナルド|マック|モスバーガー|ロッテリア|フレッシュネス|バーガーキング|ケンタッキー|kfc|ドムドム|ウェンディーズ|サブウェイ|subway/, "ハンバーガー"],
  [/スターバックス|スタバ|starbucks|ドトール|タリーズ|コメダ|星乃珈琲|サンマルク|上島珈琲|エクセルシオール|ベローチェ|プロント|ミスタードーナツ|ミスド|ブルーボトル/, "カフェ"],
  [/サーティワン|コールドストーン/, "スイーツ"],
  [/丸亀製麺|はなまる|資さん|牧のうどん|ウエスト|一蘭|一風堂|天下一品|幸楽苑|日高屋|リンガーハット|ちゃんぽん|スガキヤ|山岡家|博多一幸舎|ずんどう屋/, "ラーメン"],
  [/吉野家|すき家|松屋|なか卯|天丼てんや|てんや|かつや|くら寿司|かっぱ寿司|はま寿司|スシロー|魚べい|元気寿司|がってん寿司|大起水産|やよい軒|大戸屋|宮本むなし|ほっともっと|ほっかほっか亭|オリジン|さぼてん|まいどおおきに|銀だこ/, "和食"],
  [/牛角|焼肉きんぐ|安楽亭|叙々苑|ワンカルビ|あみやき亭|ステーキガスト|いきなりステーキ|ペッパーランチ|ステーキ宮|ブロンコビリー|やっぱりステーキ/, "焼肉"],
  [/鳥貴族|鳥二郎|塚田農場|白木屋|魚民|笑笑|和民|ワタミ|磯丸水産|串カツ田中|とりいちず|八剣伝|庄や|天狗|甘太郎|はなの舞|鳥メロ|ミライザカ|一軒め酒場/, "居酒屋"],
  [/サイゼリヤ|サイゼ|ピザーラ|ドミノ|ピザハット|ナポリの窯|鎌倉パスタ|ジョリーパスタ|五右衛門|カプリチョーザ/, "イタリアン"],
  [/バーミヤン|王将|大阪王将|紅虎|陳建一|ぎょうざの満洲/, "中華"],
  [/coco壱|ココイチ|ゴーゴーカレー|カレーハウス|cocoichi/, "カレー"],
  [/ガスト|ジョイフル|デニーズ|ロイヤルホスト|ココス|ジョナサン|びっくりドンキー|ビッグボーイ|ジョリーパスタ|夢庵|藍屋|和食さと|華屋与兵衛|ステーキのどん/, "ファミリーレストラン"],
  [/しゃぶ葉|温野菜|木曽路|ゆず庵|すたみな太郎|しゃぶしゃぶ/, "鍋"],
];

export function guessGenreFromName(name?: string): string {
  const n = (name || "").toLowerCase().normalize("NFKC");
  if (!n) return "";
  // はっきりジャンルが分かる言葉
  const rules: [RegExp, string][] = [
    [/バーガー|burger/, "ハンバーガー"],
    [/パティスリー|patisserie|ケーキ|cake|スイーツ|sweet|洋菓子|菓子|パフェ|クレープ|ドーナツ|donut|ジェラート|gelato|アイス|かき氷|たい焼|大福|和菓子/, "スイーツ"],
    [/ベーカリー|bakery|ブーランジェリー|boulangerie|パン屋|ぱん|ベーグル|bagel|トースト|toast/, "パン"],
    [/カフェ|cafe|café|coffee|コーヒー|珈琲|喫茶|茶房|甘味|ティー|tea|roast/, "カフェ"],
    // 「ハンバーグ」が「バー」に当たらないよう、居酒屋より先に見る
    [/ハンバーグ|オムライス|洋食/, "イタリアン"],
    [/焼鳥|焼き鳥|やきとり|鳥貴族|串|居酒屋|酒場|大衆|立ち飲み|立呑|バル|bar\b|バー\b|呑|飲み|izakaya|ホルモン酒|炉端|ろばた|スナック|ラウンジ|パブ|pub\b|酒房|酒処/, "居酒屋"],
    [/ラーメン|らーめん|拉麺|中華そば|つけ麺|麺|うどん|饂飩|そば|蕎麦|ramen|noodle/, "ラーメン"],
    // 「もつ鍋」が「肉」「ホルモン」に当たらないよう、焼肉より先に見る
    [/鍋|しゃぶしゃぶ|すき焼|すきやき|水炊き|ちゃんこ|もつ/, "鍋"],
    [/焼肉|焼き肉|やきにく|ホルモン|カルビ|ステーキ|steak|肉|牛たん|牛タン|ジンギスカン|bbq|バーベキュー/, "焼肉"],
    [/寿司|鮨|すし|スシロー|sushi|海鮮|天ぷら|天麩羅|とんかつ|かつ|丼|定食|和食|割烹|料亭|食堂|おでん|お好み焼|もんじゃ|たこ焼|うなぎ|鰻|ふぐ|河豚|懐石|惣菜|弁当|おにぎり|むすび/, "和食"],
    [/イタリアン|italian|trattoria|osteria|パスタ|pasta|ピザ|pizza|ピッツァ|ピッツェリア|フレンチ|french|ビストロ|bistro/, "イタリアン"],
    [/バーミヤン|王将|中華|餃子|ぎょうざ|ギョーザ|飯店|酒家|菜館|麻婆|小籠包|点心|韓国|サムギョプサル|タイ料理|ベトナム|フォー|アジア|エスニック|台湾|四川|担々/, "中華"],
    [/カレー|curry|スパイス|インド|ネパール/, "カレー"],
  ];
  // 手がかりの弱い言葉（上のどれにも当たらないときだけ見る）
  const weakRules: [RegExp, string][] = [
    [/とり|鶏|鳥|唐揚|からあげ|チキン|ダイニング|dining|蔵/, "居酒屋"],
    [/魚|旬|鉄板|そうざい/, "和食"],
    [/グリル|grill|キッチン|kitchen|ダイナー|diner/, "イタリアン"],
  ];
  // 店名にジャンルの言葉が無いチェーン店（先に見る）
  for (const [re, g] of CHAIN_RULES) if (re.test(n)) return g;
  for (const [re, g] of rules) if (re.test(n)) return g;
  for (const [re, g] of weakRules) if (re.test(n)) return g;
  return "";
}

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

/** ジャンルとして中身を表さない値（店名から推し量る） */
const UNSPECIFIC_GENRES = new Set(["その他", "すべて", "飲食店", "レストラン"]);

export function getGenreIllust(genre?: string, name?: string): { Icon: LucideIcon; tint: string } {
  // ジャンルが未登録（空・「その他」）や、検索の「すべて」のときは、店名からジャンルを推し量る（データは書き換えない）
  const registered = (genre || "").trim();
  const g = registered && !UNSPECIFIC_GENRES.has(registered) ? registered : guessGenreFromName(name);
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
  if (g.includes("鍋")) return { Icon: CookingPot, tint: "bg-main-soft text-main-text" };
  return { Icon: Utensils, tint: "bg-surface-2 text-sub" };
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
  const rules: [RegExp, string][] = [
    [/バーガー|burger/, "ハンバーガー"],
    [/パティスリー|patisserie|ケーキ|cake|スイーツ|sweet|洋菓子|菓子|パフェ|クレープ|ドーナツ|donut|ジェラート|gelato|アイス|かき氷|たい焼|大福|和菓子/, "スイーツ"],
    [/ベーカリー|bakery|ブーランジェリー|boulangerie|パン屋|ぱん|ベーグル|bagel|トースト|toast/, "パン"],
    [/カフェ|cafe|café|coffee|コーヒー|珈琲|喫茶|茶房|甘味|ティー|tea|roast/, "カフェ"],
    [/焼鳥|焼き鳥|やきとり|鳥貴族|串|居酒屋|酒場|大衆|立ち飲み|立呑|バル|bar\b|バー\b|ビストロ|bistro|呑|飲み|izakaya|ホルモン酒/, "居酒屋"],
    [/ラーメン|らーめん|拉麺|中華そば|つけ麺|麺|うどん|饂飩|そば|蕎麦|ramen|noodle/, "ラーメン"],
    // 「もつ鍋」が「肉」「ホルモン」に当たらないよう、焼肉より先に見る
    [/鍋|しゃぶしゃぶ|すき焼|すきやき|水炊き|ちゃんこ/, "鍋"],
    [/焼肉|焼き肉|やきにく|ホルモン|カルビ|ステーキ|steak|肉/, "焼肉"],
    [/寿司|鮨|すし|スシロー|sushi|海鮮|魚|天ぷら|天麩羅|とんかつ|かつ|丼|定食|和食|割烹|料亭|食堂|おでん|お好み焼|もんじゃ|たこ焼/, "和食"],
    [/イタリアン|italian|trattoria|osteria|パスタ|pasta|ピザ|pizza|ピッツァ|フレンチ|french|ビストロ/, "イタリアン"],
    [/バーミヤン|王将|中華|餃子|ぎょうざ|ギョーザ|飯店|酒家|菜館|麻婆|小籠包|点心|韓国|サムギョプサル|チキン|タイ料理|ベトナム|アジア|エスニック/, "中華"],
    [/カレー|curry|スパイス|インド|ネパール/, "カレー"],
  ];
  // 店名にジャンルの言葉が無いチェーン店（先に見る）
  for (const [re, g] of CHAIN_RULES) if (re.test(n)) return g;
  for (const [re, g] of rules) if (re.test(n)) return g;
  return "";
}

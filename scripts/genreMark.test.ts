import { guessGenreFromName, getGenreIllust } from "../src/lib/genreMark.ts";

let passed = 0;
let failed = 0;
function check(name: string, want: string) {
  const got = guessGenreFromName(name);
  if (got === want) { passed += 1; console.log("ok ", name, "→", got); }
  else { failed += 1; console.error("NG ", name, "→", got, "（期待：", want, "）"); }
}

check("もつ鍋 たま木", "鍋");
check("ガスト 太宰府店", "ファミリーレストラン");
check("ステーキガスト 筑紫野店", "焼肉");
check("吉野家 3号線筑紫野店", "和食");
check("マクドナルド 太宰府店", "ハンバーガー");
check("スターバックス コーヒー", "カフェ");
check("くら寿司 太宰府店", "和食");
check("鳥貴族 二日市店", "居酒屋");
check("サイゼリヤ 筑紫野店", "イタリアン");
check("CoCo壱番屋 太宰府店", "カレー");
check("牧のうどん 筑紫野店", "ラーメン");
check("バーミヤン 太宰府店", "中華");
check("Bar Moon", "居酒屋");
check("たま木", "");
// 「すべて」で探した候補も店名から選ぶ
const ill = getGenreIllust("すべて", "マクドナルド");
if (ill.Icon.displayName === "Sandwich") { passed += 1; console.log("ok  すべて→店名から選ぶ"); } else { failed += 1; console.error("NG すべて", ill.Icon.displayName); }

console.log(`${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

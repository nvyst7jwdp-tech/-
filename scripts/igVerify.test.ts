import { chooseVerified, profileScore } from "../api/_lib/igVerify.js";
import { judgeInstagramPage, parseInstagramProfile } from "../api/_lib/profileCheck.js";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

const store = { name: "炭火焼鳥 たなか 春日店", address: "日本、〒816-0811 福岡県春日市春日公園3丁目", phone: "092-111-2222" };
type Check = { state: string; profile: null | { name: string; followers: number | null; posts: number | null; text: string } };
const prof = (name: string, posts = 100, followers = 500, text = ""): Check => ({ state: "yes", profile: { name, posts, followers, text } });
const unknown: Check = { state: "unknown", profile: null };
const gone: Check = { state: "no", profile: null };

// アカウントのページの読み取り
const html = `<html><head><meta property="og:title" content="炭火焼鳥 たなか 春日店 (&#064;sumibi_tanaka) &#x2022; Instagram photos and videos" />
<meta property="og:description" content="1,234 Followers, 56 Following, 321 Posts - See Instagram photos and videos from 炭火焼鳥 たなか 春日店 (&#064;sumibi_tanaka)" /></head></html>`;
const p = parseInstagramProfile(html);
ok("表示名を読む", p?.name === "炭火焼鳥 たなか 春日店", p);
ok("フォロワー数と投稿数を読む", p?.followers === 1234 && p?.posts === 321, p);
ok("読めるページは「ある」", judgeInstagramPage(200, html, "sumibi_tanaka") === "yes");
ok("表示名がお店と合えば高い点", (profileScore("sumibi_tanaka", p, store) ?? 0) >= 5, profileScore("sumibi_tanaka", p, store));
ok("読めないときは点を付けない", profileScore("x", null, store) === null);

// 選び直し
const r1 = chooseVerified("foodie_x", ["foodie_x", "sumibi_tanaka"], new Map([["foodie_x", prof("福岡グルメ日記")], ["sumibi_tanaka", prof("炭火焼鳥 たなか 春日店")]]), store);
ok("表示名が合う候補に選び直す", r1.ig === "sumibi_tanaka" && r1.candidates.includes("foodie_x"), r1);

const r2 = chooseVerified("foodie_x", ["foodie_x"], new Map([["foodie_x", prof("福岡グルメ日記")]]), store);
ok("表示名にお店の手がかりが無いものは選ばず候補へ", r2.ig === "" && r2.candidates[0] === "foodie_x", r2);

const r3 = chooseVerified("tanaka_kasuga", ["tanaka_kasuga"], new Map([["tanaka_kasuga", unknown]]), store);
ok("ページが読めないときは今までどおり選ぶ", r3.ig === "tanaka_kasuga", r3);

const r4 = chooseVerified("old_acc", ["old_acc", "cand"], new Map([["old_acc", gone], ["cand", unknown]]), store);
ok("無いアカウントは選ばず候補からも外す", r4.ig === "" && !r4.candidates.includes("old_acc") && r4.candidates[0] === "cand", r4);

const r5 = chooseVerified("", ["a", "b"], new Map([["a", prof("たなか 春日")], ["b", prof("炭火焼鳥 たなか 春日店")]]), store);
ok("はっきり選べなかった候補も、表示名で強く合えば選ぶ", r5.ig === "b", r5);

const r6 = chooseVerified("", ["a", "b"], new Map([["a", prof("炭火焼鳥 たなか 春日店")], ["b", prof("炭火焼鳥 たなか 春日店")]]), store);
ok("同じくらい合う候補が2つなら決めずに候補へ", r6.ig === "" && r6.candidates.length === 2, r6);

const r7 = chooseVerified("", ["a"], new Map([["a", prof("炭火焼鳥 たなか 春日店", 0, 0)]]), store);
ok("投稿もフォロワーも0のアカウントはお店と決めない", r7.ig === "" && r7.candidates[0] === "a", r7);

const r8 = chooseVerified("tanaka_x", ["tanaka_x"], new Map([["tanaka_x", prof("たなか")]]), store);
ok("表示名に店名の一部があれば今までどおり選ぶ", r8.ig === "tanaka_x", r8);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

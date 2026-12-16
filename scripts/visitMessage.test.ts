// 訪問のあとの連絡文の確かめ
import { VISIT_RESULTS } from "../src/lib/visitLog.ts";
import { buildVisitMessage, dateWithWeekday, lineShareUrl, mailtoUrl } from "../src/lib/visitMessage.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

check(dateWithWeekday("2026-12-19") === "12月19日（土）" && dateWithWeekday("") === "", "曜日つきの日付");

const base = { storeName: "焼肉たろう", repName: "山田", nextDate: "2026-12-19", signature: { url: "https://example.jp", contact: "" } };
for (const r of VISIT_RESULTS) {
  for (const ch of ["line", "mail"] as const) {
    const m = buildVisitMessage({ ...base, result: r, reason: r === "断られた" ? "費用が気になる" : undefined }, ch);
    check(m.body.includes("焼肉たろう") && m.body.includes("山田"), `${r}・${ch}：店名と名前`);
    // 次の連絡の日以外に数字（料金・率・効果）を書かない
    check(!/[0-9０-９]/.test(m.body.replace(/12月19日/g, "").replace(/https:\/\/example\.jp/g, "")), `${r}・${ch}：数字を書かない`);
    check(!/円|％|%|必ず|絶対|一番/.test(m.body), `${r}・${ch}：料金や言い切りを書かない`);
    if (r !== "断られた") check(m.body.includes("12月19日（土）"), `${r}・${ch}：次の連絡の日`);
  }
}
const line = buildVisitMessage({ ...base, result: "会えた" }, "line");
check(line.subject === "" && !line.body.includes("――"), "LINE は署名の線を付けない");
const mail = buildVisitMessage({ ...base, result: "会えた" }, "mail");
check(mail.subject === "【ぐるポ】本日のお礼（焼肉たろう様）" && mail.body.includes("URL：https://example.jp") && !mail.body.includes("連絡先："), "メールの件名と署名（空の連絡先は出さない）");
check(buildVisitMessage({ ...base, result: "不在" }, "mail").subject.includes("うかがいました"), "不在の件名");
const noDate = buildVisitMessage({ ...base, nextDate: "", result: "また来て" }, "line");
check(noDate.body.includes("日をあらためて") && !/undefined|（）/.test(noDate.body), "日を決めていないとき");
check(buildVisitMessage({ ...base, repName: " ", storeName: "", result: "会えた" }, "line").body.startsWith("お店さま\n「ぐるポ」編集部の営業担当です。"), "名前が空のとき");

check(mailtoUrl("件名", "a\nb") === "mailto:?subject=%E4%BB%B6%E5%90%8D&body=a%0D%0Ab", "メールのリンク");
check(lineShareUrl("a b") === "https://line.me/R/share?text=a%20b", "LINE のリンク");

console.log(`訪問のあとの連絡文: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

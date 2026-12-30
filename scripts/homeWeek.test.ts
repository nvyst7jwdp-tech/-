// ホームの「今週の取材・アポ」の並べ方の確かめ
import { daysWithAppointments, fullDateLabel, kindOf, myAppointments, weekAhead, weekWhenLabel } from "../src/lib/homeWeek.ts";

let passed = 0;
let failed = 0;
function ok(name: string, cond: boolean) {
  if (cond) passed++;
  else {
    failed++;
    console.error(`失敗: ${name}`);
  }
}

const TODAY = "2026-12-30";
const stores = [
  { id: "a", name: "ジェラートカフェ茶茶", status: "アポ獲得", appointmentDate: "2026-12-30", appointmentTime: "11:00", interviewerUid: "me", ownerUid: "x", genre: "カフェ" },
  { id: "b", name: "Mana Cafe", status: "アポ獲得", appointmentDate: "2026-12-31", appointmentTime: "13:00", interviewerUid: "", ownerUid: "me" },
  { id: "c", name: "よその店", status: "アポ獲得", appointmentDate: "2026-12-31", appointmentTime: "10:00", interviewerUid: "other", ownerUid: "me" },
  { id: "d", name: "契約の店", status: "契約済み", appointmentDate: "2026-12-31", appointmentTime: "10:00", interviewerUid: "me", ownerUid: "me" },
  { id: "e", name: "食堂カフェ コーヒー畑", status: "アポ獲得", appointmentDate: "2027-01-05", appointmentTime: "16:00", interviewerUid: "me", ownerUid: "me" },
  { id: "f", name: "先すぎる店", status: "アポ獲得", appointmentDate: "2027-01-07", appointmentTime: "", interviewerUid: "me", ownerUid: "me" },
  { id: "g", name: "焼肉 梨翔", status: "キック", ownerUid: "me", genre: "焼肉" },
  { id: "h", name: "日付なし", status: "アポ獲得", appointmentDate: "", interviewerUid: "me" },
];
const schedules = [
  { storeName: "焼肉　梨翔", date: "2026-12-30", time: "15:00", purpose: "商談" },
  { storeName: "ジェラートカフェ茶茶", date: "2026-12-30", time: "11:00", purpose: "取材" },
  { storeName: "社内の打ち合わせ", date: "2026-12-29", time: "09:00", purpose: "" },
  { storeName: "名前のない予定", date: "こわれた日付", time: "", purpose: "" },
];

const all = myAppointments(stores, schedules, "me");
ok("自分の担当・登録のアポだけ（よその担当・契約済み・日付なしは入れない）", !all.some((i) => ["c", "d", "h"].includes(i.storeId)));
ok("取材担当が空なら登録した人", all.some((i) => i.storeId === "b"));
ok("同じ店・同じ日・同じ時刻はお店のアポを残して1つ", all.filter((i) => i.name.includes("茶茶")).length === 1 && all.find((i) => i.name.includes("茶茶"))?.key === "appt-a");
ok("予定は同じ名前の顧客につなぐ（全角の空白の違いはならす）", all.find((i) => i.kind === "商談")?.storeId === "g");
ok("つないだ顧客のジャンルを持つ", all.find((i) => i.kind === "商談")?.genre === "焼肉");
ok("こわれた日付の予定は入れない", !all.some((i) => i.name === "名前のない予定"));
ok("日付 → 時刻の早い順", all.map((i) => i.date + i.time).join() === [...all].map((i) => i.date + i.time).sort().join());

const week = weekAhead(all, TODAY);
ok("今日から7日先まで・4件まで", week.length === 4 && week[0].storeId === "a" && week[3].storeId === "e");
ok("きのうの予定は入れない", !week.some((i) => i.name === "社内の打ち合わせ"));
ok("8日先は入れない", !weekAhead(all, TODAY, 99).some((i) => i.storeId === "f"));
ok("7日先ちょうどは入る", weekAhead(all, "2026-12-31", 99).some((i) => i.storeId === "f"));
ok("0件なら空", weekAhead([], TODAY).length === 0);

const dots = daysWithAppointments(all);
ok("予定のある日の点", dots.has("2026-12-30") && dots.has("2026-12-29") && !dots.has("2026-12-28"));

ok("札：空は「予定」", kindOf("") === "予定" && kindOf("  ") === "予定");
ok("札：長い内容は切る", kindOf("とても長い内容の予定です") === "とても長い内容の…");
ok("きょうの書き方", weekWhenLabel(TODAY, "11:00", TODAY) === "きょう 11:00");
ok("ほかの日の書き方", weekWhenLabel("2026-12-31", "13:00", TODAY) === "12/31 木 13:00");
ok("時刻がないとき", weekWhenLabel("2027-01-05", "", TODAY) === "1/5 火 時刻未定");
ok("日付の見出し", fullDateLabel("2026-12-30") === "12月30日（水）" && fullDateLabel("x") === "");

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

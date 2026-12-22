// 取材タブの見た目のための計算の確かめ
import {
  dayHeading, dayItems, daysWithItems, groupByDay, headDateLabel, mdLabel, prevLine, recTime, remainLabel,
  scoreFlow, upcomingAfter, weekDays,
} from "../src/lib/shuzaiView.ts";

let passed = 0;
let failed = 0;
function eq(a: unknown, b: unknown, name: string) {
  if (JSON.stringify(a) === JSON.stringify(b)) passed++;
  else { failed++; console.log(`NG: ${name}\n  期待 ${JSON.stringify(b)}\n  実際 ${JSON.stringify(a)}`); }
}

const w = weekDays("2027-01-18");
eq(w.length, 7, "週は7日");
eq(w.map((d) => d.day), [16, 17, 18, 19, 20, 21, 22], "今日の2日前から4日先");
eq(w[2], { ymd: "2027-01-18", day: 18, wd: "月" }, "今日は3つ目");
eq(weekDays("2027-01-01")[0].ymd, "2026-12-30", "月をまたぐ");
eq(mdLabel("2026-12-08"), "12/8", "月/日");
eq(mdLabel("2026-12-08T10:00:00.000Z"), "12/8", "日時からも月/日");
eq(headDateLabel("2027-01-18"), "1.18 Mon", "見出しの日付");
eq(dayHeading("2027-01-18", "2027-01-18"), "きょうの取材", "今日");
eq(dayHeading("2027-01-19", "2027-01-18"), "1月19日の取材", "ほかの日");

const appts = [
  { id: "c", appointmentDate: "2027-01-19", appointmentTime: "15:00" },
  { id: "a", appointmentDate: "2027-01-18", appointmentTime: "18:30" },
  { id: "x", appointmentDate: "2027-01-18", appointmentTime: "" },
  { id: "b", appointmentDate: "2027-01-18", appointmentTime: "16:00" },
  { id: "d", appointmentDate: "2027-01-19", appointmentTime: "11:00" },
  { id: "e", appointmentDate: "2027-01-21", appointmentTime: "13:00" },
  { id: "p", appointmentDate: "2027-01-10", appointmentTime: "13:00" },
];
eq(dayItems(appts, "2027-01-18").map((s) => s.id), ["b", "a", "x"], "その日は時刻順・時刻未定は後ろ");
eq(dayItems(appts, "2027-01-20"), [], "0件の日");
eq(upcomingAfter(appts, "2027-01-18").map((s) => s.id), ["d", "c", "e"], "このあとは近い順");
eq(upcomingAfter(appts, "2027-01-18", 2).length, 2, "件数の上限");
eq(daysWithItems(appts).has("2027-01-21"), true, "取材のある日");
eq(daysWithItems(appts).has("2027-01-20"), false, "取材のない日");

const now = new Date(2027, 0, 18, 14, 0).getTime();
eq(remainLabel("2027-01-18", "16:00", "2027-01-18", now), "あと2時間", "あと2時間");
eq(remainLabel("2027-01-18", "14:35", "2027-01-18", now), "あと35分", "あと35分");
eq(remainLabel("2027-01-18", "15:50", "2027-01-18", now), "あと1時間", "1時間台は切り捨て");
eq(remainLabel("2027-01-18", "13:00", "2027-01-18", now), "", "過ぎた取材は出さない");
eq(remainLabel("2027-01-19", "16:00", "2027-01-18", now), "", "今日以外は出さない");
eq(remainLabel("2027-01-18", "", "2027-01-18", now), "", "時刻未定は出さない");

const recs = [
  { id: "r1", storeId: "s1", storeName: "かど家", recordedAt: "2026-12-08T11:40:00", interviewDate: "2026-12-08", outcome: "掲載のみ", scoreCard: { totalScore: 76, maxScore: 100 } },
  { id: "r0", storeId: "s1", storeName: "かど家", recordedAt: "2026-11-01T11:40:00", interviewDate: "2026-11-01", outcome: "掲載のみ", scoreCard: { totalScore: 10, maxScore: 100 } },
  { id: "r2", storeId: "s2", storeName: "焼肉", recordedAt: "2026-12-14T10:00:00", interviewDate: "2026-12-14", outcome: "再対応", scoreCard: null },
  { id: "r3", storeId: "", storeName: "名前だけ", recordedAt: "2026-12-15T10:00:00", interviewDate: "2026-12-15", outcome: "掲載のみ", scoreCard: { totalScore: 45, maxScore: 90 } },
  { id: "r4", storeId: "s4", storeName: "点なし", recordedAt: "2026-12-16T09:05:00", interviewDate: "2026-12-16", outcome: "掲載のみ", scoreCard: null },
];
eq(prevLine({ id: "s1", name: "かど家" }, recs), "前回 12/8 ・ 76点", "いちばん新しい記録の点");
eq(prevLine({ id: "s2", name: "焼肉" }, recs), "再対応 ・ 前回 12/14", "再対応");
eq(prevLine({ id: "", name: "名前だけ" }, recs), "前回 12/15 ・ 50点", "店名でつなぐ・100点満点に直す");
eq(prevLine({ id: "s4", name: "点なし" }, recs), "前回 12/16", "点のない記録");
eq(prevLine({ id: "s9", name: "新しい店" }, recs), "はじめての取材", "記録なし");
eq(prevLine({ id: "s9", name: "" }, recs), "はじめての取材", "店名が空でもほかの記録につながない");

eq(scoreFlow(recs).map((b) => [b.id, b.score, b.md]), [["r0", 10, "11/1"], ["r1", 76, "12/8"], ["r3", 50, "12/15"]], "点のある記録を古い順に");
eq(scoreFlow(recs, 2).map((b) => b.id), ["r1", "r3"], "新しいほうから2件");
eq(scoreFlow([]), [], "0件");

eq(recTime("2026-12-16T09:05:00"), "09:05", "時刻");
eq(recTime(""), "", "空の時刻");
const g = groupByDay(
  [
    { id: "a", recordedAt: "2026-12-08T18:38:00", interviewDate: "2026-12-08" },
    { id: "b", recordedAt: "2026-12-18T15:15:00", interviewDate: "2026-12-18" },
    { id: "c", recordedAt: "2026-12-08T19:54:00", interviewDate: "2026-12-08" },
    { id: "d", recordedAt: "2026-12-20T10:00:00", interviewDate: "" },
  ],
  "2026-12-22"
);
eq(g.map((x) => [x.ymd, x.items.map((i) => i.id)]), [["2026-12-22", ["d"]], ["2026-12-18", ["b"]], ["2026-12-08", ["c", "a"]]], "新しい日付が上・その中は新しい時刻の順");

console.log(`shuzaiView: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

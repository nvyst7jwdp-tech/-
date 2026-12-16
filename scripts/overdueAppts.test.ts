// アポの日を過ぎて結果が入っていない店の確かめ
import { apptLabel, overdueAppointments } from "../src/lib/overdueAppts.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};

const list = overdueAppointments(
  [
    { id: "a", name: "昨日の店", status: "アポ獲得", appointmentDate: "2026-12-15", appointmentTime: "13:00", interviewerName: "山田" },
    { id: "b", name: "先週の店", status: "アポ獲得", appointmentDate: "2026-12-08", appointmentTime: "", ownerName: "佐藤" },
    { id: "c", name: "今日の店", status: "アポ獲得", appointmentDate: "2026-12-16", appointmentTime: "09:00" },
    { id: "d", name: "あしたの店", status: "アポ獲得", appointmentDate: "2026-12-17" },
    { id: "e", name: "結果を入れた店", status: "契約済み", appointmentDate: "2026-12-10" },
    { id: "f", name: "日のない店", status: "アポ獲得", appointmentDate: "" },
    { id: "g", name: "昨日の朝の店", status: "アポ獲得", appointmentDate: "2026-12-15", appointmentTime: "10:00", interviewerName: "", ownerName: "鈴木" },
  ],
  "2026-12-16"
);
check(list.map((x) => x.id).join() === "b,g,a", "昨日より前のアポ獲得だけを古い順に");
check(list[0].daysAgo === 8 && list[2].daysAgo === 1, "何日前か");
check(list[0].staff === "佐藤" && list[1].staff === "鈴木" && list[2].staff === "山田", "担当は取材担当、なければ登録した人");
check(overdueAppointments([], "2026-12-16").length === 0, "ないとき空");
check(overdueAppointments(list.map((x) => ({ ...x, status: "アポ獲得", appointmentDate: x.date })), "こわれ").length === 0, "今日の日付が読めないとき空");
check(apptLabel("2026-12-14", "13:00") === "12/14(月) 13:00", "日付と曜日と時刻");
check(apptLabel("2026-12-08", "") === "12/8(火)", "時刻なし");

console.log(`過ぎたアポ: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

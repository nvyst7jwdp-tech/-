import { isLostStatus, nextStepOf, stageOf, daysBetween, lastActivityDate } from "../src/lib/customerNextStep.ts";

let passed = 0;
let failed = 0;
function eq<T>(a: T, b: T, msg: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    failed += 1;
    console.error("NG ", msg, JSON.stringify(a), "!==", JSON.stringify(b));
  } else {
    passed += 1;
    console.log("ok ", msg);
  }
}
const T = "2026-12-12";
eq(stageOf("キック"), 0, "キックは0段");
eq(stageOf("対応中"), 0, "対応中は0段");
eq(stageOf("アポ獲得"), 1, "アポは1段");
eq(stageOf("掲載のみ"), 2, "掲載は2段");
eq(stageOf("契約済み"), 3, "契約は3段");
eq(isLostStatus("失注"), true, "失注は見送り");
eq(isLostStatus("再訪問"), false, "再訪問は見送りではない");
eq(isLostStatus("キック"), false, "キックは見送りではない");
eq(daysBetween("2026-12-12", "2026-12-15"), 3, "日数");
eq(daysBetween("2026-12-31", "2027-01-01"), 1, "年をまたぐ日数");
eq(daysBetween("", "2026-12-15"), null, "空の日付");
const a = nextStepOf({ status: "アポ獲得", appointmentDate: "2026-12-15" }, T);
eq([a.label, a.days, a.tone, a.urgent], ["アポまで", 3, "main", true], "アポまで3日は急ぎ");
const a2 = nextStepOf({ status: "アポ獲得", appointmentDate: "2026-12-22" }, T);
eq([a2.days, a2.tone, a2.urgent], [10, "appo", false], "アポまで10日");
const a3 = nextStepOf({ status: "アポ獲得", appointmentDate: "2026-12-10" }, T);
eq([a3.label, a3.days, a3.tone], ["アポから", 2, "error"], "アポが過ぎた");
const a4 = nextStepOf({ status: "アポ獲得", appointmentDate: "2026-12-12" }, T);
eq([a4.label, a4.days], ["アポは今日", 0], "アポは今日");
const c = nextStepOf({ status: "契約済み", contractDate: "2026-11-12" }, T);
eq([c.label, c.days, c.tone], ["契約から", 30, "contract"], "契約から30日");
eq(lastActivityDate({ status: "キック", createdAt: "2026-11-01T00:00:00Z", lastInterviewDate: "2026-11-20", memos: [{ createdAt: "2026-12-01T09:00:00Z" }] }), "2026-12-01", "いちばん新しい動き");
const k = nextStepOf({ status: "キック", createdAt: "2026-11-01T00:00:00Z", memos: [{ createdAt: "2026-12-02T00:00:00Z" }] }, T);
eq([k.label, k.days, k.tone, k.urgent], ["最後の動きから", 10, "kick", false], "キックは最後の動きから");
const k2 = nextStepOf({ status: "掲載のみ", createdAt: "2026-10-01" }, T);
eq([k2.days, k2.tone, k2.urgent], [72, "main", true], "30日以上動きがないと急ぎ");
const k3 = nextStepOf({ status: "キック" }, T);
eq([k3.days, k3.fill], [null, 0], "日付が何もない");
console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

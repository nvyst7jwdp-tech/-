import { isEssentialTask, deadlineOf, deadlineText, INTERVIEW_TASK_DAYS, CONTACT_WAIT_DAYS } from "../src/lib/taskDeadline.ts";

let passed = 0;
let failed = 0;
function ok(label: string, cond: boolean, info?: unknown) {
  if (cond) { passed += 1; console.log("ok ", label); }
  else { failed += 1; console.error("NG ", label, info ?? ""); }
}

// 必ずやること／やった方がよいこと
ok("お礼は必須", isEssentialTask("オーナー様への感謝挨拶・お礼メッセージを伝える"));
ok("写真の提供は必須", isEssentialTask("撮影した写真・素材をオーナー様へ提供する"));
ok("ストーリー投稿は必須", isEssentialTask("今日中にストーリーを投稿し、オーナー様へ投稿完了を報告する"));
ok("「〜した場合」は外す", !isEssentialTask("商材を獲得した場合、各商材に必要な準備物のご案内をする"));
ok("「次回の訪問時」は外す", !isEssentialTask("完成したぐるポのアプリ画面を次回の訪問時に必ず提示する"));
ok("「できれば」は外す", !isEssentialTask("できれば口コミの依頼もする"));
ok("空は外す", !isEssentialTask("  "));

// 期限（日本時間の日で数える）
const rec = "2026-12-10T05:00:00Z"; // 12/10 14:00（日本時間）
const d0 = deadlineOf(rec, INTERVIEW_TASK_DAYS, Date.parse("2026-12-10T10:00:00Z"));
ok("取材は2日後が期限", d0?.dueLabel === "12/12" && d0?.daysLeft === 2, d0);
const d1 = deadlineOf(rec, INTERVIEW_TASK_DAYS, Date.parse("2026-12-12T01:00:00Z"));
ok("期限の日は「今日まで」", d1?.daysLeft === 0 && deadlineText(d1!).startsWith("今日まで"), d1);
const d2 = deadlineOf(rec, INTERVIEW_TASK_DAYS, Date.parse("2026-12-14T01:00:00Z"));
ok("過ぎたら期限切れ", d2?.daysLeft === -2 && deadlineText(d2!) === "期限切れ（2日）", d2);
const late = deadlineOf("2026-12-10T16:00:00Z", INTERVIEW_TASK_DAYS, Date.parse("2026-12-11T01:00:00Z"));
ok("日本時間の夜中を超えたら次の日として数える", late?.dueLabel === "12/13", late);
const mail = deadlineOf("2026-12-10T05:00:00Z", CONTACT_WAIT_DAYS, Date.parse("2026-12-11T05:00:00Z"));
ok("メールは3日後が期限", mail?.dueLabel === "12/13" && mail?.daysLeft === 2, mail);
ok("日時が読めなければ無し", deadlineOf("", 2) === null && deadlineOf("でたらめ", 2) === null);

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);

// 顧客のステータス・アポ・担当の変更履歴の確かめ
import { buildStatusHistoryEntry, describeChanges, normalizeStatusHistory } from "../src/lib/statusHistory.ts";

let ok = 0;
let ng = 0;
const check = (c: boolean, m: string) => {
  if (c) ok++;
  else {
    ng++;
    console.error("NG", m);
  }
};
const by = { uid: "u1", name: "山田" };

const e1 = buildStatusHistoryEntry({
  before: { status: "アポ獲得", appointmentDate: "2026-12-10", appointmentTime: "13:00", interviewerName: "山田" },
  after: { status: "再訪問", appointmentDate: "", appointmentTime: "", interviewerName: "" },
  by,
  reason: " 失注（断られた） ",
  at: "2026-12-16T03:00:00.000Z",
});
check(!!e1 && e1.reason === "失注（断られた）" && e1.byName === "山田", "変わったら1件作り、理由の空白を取る");
const lines = e1 ? describeChanges(e1) : [];
check(lines[0] === "ステータス：アポ獲得 → 再訪問", "ステータスの変わり方");
check(lines[1] === "アポの日時：2026-12-10 13:00 → なし", "アポの日時の変わり方");
check(lines[2] === "担当：山田 → なし", "担当の変わり方");
check(
  buildStatusHistoryEntry({ before: { status: "キック" }, after: { status: "キック", appointmentDate: "" }, by, at: "x" }) === null,
  "何も変わらなければ作らない"
);
const e2 = buildStatusHistoryEntry({
  before: { status: "アポ獲得", appointmentDate: "2026-12-10", appointmentTime: "13:00", interviewerName: "山田" },
  after: { status: "アポ獲得", appointmentDate: "2026-12-20", appointmentTime: "13:00", interviewerName: "佐藤" },
  by,
  at: "2026-12-16T04:00:00.000Z",
});
check(!!e2 && describeChanges(e2).join("|") === "アポの日時：2026-12-10 13:00 → 2026-12-20 13:00|担当：山田 → 佐藤", "再調整は日時と担当だけ出す");
check(buildStatusHistoryEntry({ before: {}, after: { status: "対応中" }, by, reason: "あ".repeat(300), at: "y" })!.reason.length === 200, "理由は200字まで");
const list = normalizeStatusHistory([e1, null, { at: "" }, "x", e2]);
check(list.length === 2 && list[0].at === "2026-12-16T04:00:00.000Z", "形のちがうものを外して新しい順");
check(normalizeStatusHistory(undefined).length === 0, "ないときは空");

console.log(`変更履歴: OK ${ok} / NG ${ng}`);
if (ng > 0) process.exit(1);

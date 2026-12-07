import {
  GURUPO_NEXT_PICK2,
  appointmentSortKey,
  clearProposedNext,
  clearStartedInterview,
  compareAppointments,
  isInterviewHeroSchedule,
  getJstYmdHm,
  isLateAppointment,
  orderInterviewsTodayFirst,
  pickCurrentAndNextInterview,
  proposedNextStorageKey,
  readProposedNextId,
  readStartedInterviewId,
  rememberProposedNext,
  rememberStartedInterview,
  startedInterviewStorageKey,
  type PickableInterview,
} from "../src/lib/interviewNextPick.ts";

let passed = 0;
let failed = 0;
function test(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log("ok ", name);
    })
    .catch((e) => {
      failed += 1;
      console.error("NG ", name, e instanceof Error ? e.message : e);
    });
}
function assert(cond: unknown, msg = "assert"): asserts cond {
  if (!cond) throw new Error(msg);
}
function eq<T>(a: T, b: T, msg?: string) {
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    throw new Error(`${msg ?? "eq"}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
  }
}

type Store = PickableInterview & { name: string };

const get = (s: Store): PickableInterview => ({
  id: s.id,
  appointmentDate: s.appointmentDate,
  appointmentTime: s.appointmentTime,
  storeName: s.storeName ?? s.name,
});

const yesterday: Store = {
  id: "eve-yest",
  name: "夜の店",
  storeName: "夜の店",
  appointmentDate: "2026-12-03",
  appointmentTime: "18:00",
};
const morning: Store = {
  id: "morning",
  name: "朝の店",
  storeName: "朝の店",
  appointmentDate: "2026-12-04",
  appointmentTime: "09:00",
};
const noon: Store = {
  id: "noon",
  name: "昼の店",
  storeName: "昼の店",
  appointmentDate: "2026-12-04",
  appointmentTime: "13:00",
};
const evening: Store = {
  id: "evening",
  name: "夕方の店",
  storeName: "夕方の店",
  appointmentDate: "2026-12-04",
  appointmentTime: "16:00",
};

const qaSet = [evening, noon, yesterday, morning];

await test("目印 gurupo-next-pick2 がある", () => {
  eq(GURUPO_NEXT_PICK2, "gurupo-next-pick2");
});

await test("開始前はいちばん早い未完了が current で、次は出さない", () => {
  const pick = pickCurrentAndNextInterview(qaSet, get);
  eq(pick.current?.id, "eve-yest");
  eq(pick.next, null);
  eq(pick.started, false);
});

await test("QA: 13時の昼の店を開始すると、次は昨日18時（いちばん早い未完了）", () => {
  const pick = pickCurrentAndNextInterview(qaSet, get, { startedId: "noon" });
  eq(pick.current?.id, "noon");
  eq(pick.next?.id, "eve-yest", "開始より前の未完了を飛ばしてはいけない");
  eq(pick.started, true);
});

await test("QA: 完了後の proposeNextAfter も開始中と同じくいちばん早い残り", () => {
  const remaining = qaSet.filter((s) => s.id !== "noon");
  const after = pickCurrentAndNextInterview(remaining, get, { startedId: "noon" });
  const during = pickCurrentAndNextInterview(qaSet, get, { startedId: "noon" });
  eq(after.current?.id, "eve-yest");
  eq(after.next?.id, "eve-yest");
  eq(during.next?.id, after.next?.id, "開始中と完了後で次の店が食い違ってはいけない");
});

await test("昨日が無いとき、開始中も完了後も次は朝の店（16時ではない）", () => {
  const todayOnly = [evening, noon, morning];
  const during = pickCurrentAndNextInterview(todayOnly, get, { startedId: "noon" });
  const after = pickCurrentAndNextInterview(
    todayOnly.filter((s) => s.id !== "noon"),
    get,
    { startedId: "noon" }
  );
  eq(during.current?.id, "noon");
  eq(during.next?.id, "morning");
  eq(after.next?.id, "morning");
  eq(during.next?.id, after.next?.id);
});

await test("QA: ホーム最上部は取材アポと再対応だけ。手動の訪問は対象外", () => {
  const items = [
    { id: "manual-1", purpose: "訪問", time: "07:30", name: "手動訪問" },
    { id: "appt-morning", purpose: "取材アポ", time: "09:00", name: "朝の店" },
    { id: "appt-noon", purpose: "取材アポ", time: "13:00", name: "昼の店" },
    { id: "appt-evening", purpose: "取材アポ", time: "16:00", name: "夕方の店" },
    { id: "follow-1", purpose: "再対応", time: "18:00", name: "再対応店" },
  ];
  const heroPool = items.filter((x) => isInterviewHeroSchedule(x.id, x.purpose));
  assert(!heroPool.some((x) => x.purpose === "訪問"));
  eq(
    heroPool.map((x) => x.name),
    ["朝の店", "昼の店", "夕方の店", "再対応店"]
  );
  const pick = pickCurrentAndNextInterview(
    heroPool,
    (x) => ({
      id: x.id.startsWith("appt-") ? x.id.slice(5) : x.id,
      appointmentDate: "2026-12-04",
      appointmentTime: x.time,
      storeName: x.name,
    })
  );
  eq(pick.current?.name, "朝の店", "12:30でも未開始の9時が最上部（手動の7:30ではない）");
  eq(pick.next, null);
});

await test("同じ時刻は店名順、店名も同じなら id 順", () => {
  const a: Store = {
    id: "z-id",
    name: "A店",
    storeName: "A店",
    appointmentDate: "2026-12-04",
    appointmentTime: "09:00",
  };
  const b: Store = {
    id: "a-id",
    name: "B店",
    storeName: "B店",
    appointmentDate: "2026-12-04",
    appointmentTime: "09:00",
  };
  const c: Store = {
    id: "m-id",
    name: "A店",
    storeName: "A店",
    appointmentDate: "2026-12-04",
    appointmentTime: "09:00",
  };
  assert(compareAppointments(get(a), get(b)) < 0, "A店 が B店 より前");
  assert(compareAppointments(get(c), get(a)) < 0, "同じ店名なら id 昇順");
  const pick = pickCurrentAndNextInterview([b, a, c], get);
  eq(pick.current?.id, "m-id");
});

await test("遅れ：ちょうどの時刻では出ず、1分後と前日は出る。時刻未定は出ない", () => {
  const today = "2026-12-04";
  eq(isLateAppointment(today, "12:30", today, "12:30"), false);
  eq(isLateAppointment(today, "12:30", today, "12:31"), true);
  eq(isLateAppointment("2026-12-03", "18:00", today, "12:30"), true);
  eq(isLateAppointment(today, "", today, "12:30"), false);
  eq(isLateAppointment(today, "時間未定", today, "12:30"), false);
});

await test("空の日付・時刻は並びの末尾", () => {
  eq(appointmentSortKey("", ""), "9999-99-99T99:99");
  const empty: Store = {
    id: "empty",
    name: "未定店",
    storeName: "未定店",
    appointmentDate: "",
    appointmentTime: "",
  };
  const pick = pickCurrentAndNextInterview([empty, morning], get);
  eq(pick.current?.id, "morning");
});

function installMemoryStorage(): void {
  const map = new Map<string, string>();
  const storage = {
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
    clear: () => {
      map.clear();
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    get length() {
      return map.size;
    },
  };
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis as unknown as { localStorage: unknown }).localStorage = storage;
  (window as unknown as { localStorage: unknown }).localStorage = storage;
}

await test("開始キーはユーザーごとに分かれる", () => {
  installMemoryStorage();
  rememberStartedInterview("noon", "2026-12-04", "uid-a");
  rememberStartedInterview("morning", "2026-12-04", "uid-b");
  eq(readStartedInterviewId("2026-12-04", "uid-a"), "noon");
  eq(readStartedInterviewId("2026-12-04", "uid-b"), "morning");
  eq(readStartedInterviewId("2026-12-04", "uid-c"), null);
  assert(startedInterviewStorageKey("uid-a").includes("uid-a"));
  clearStartedInterview("uid-a");
  eq(readStartedInterviewId("2026-12-04", "uid-a"), null);
  eq(readStartedInterviewId("2026-12-04", "uid-b"), "morning");
});

await test("完了後の次は日付付きで保存し、翌日は消える", () => {
  installMemoryStorage();
  rememberProposedNext("morning", "2026-12-04", "uid-a");
  eq(readProposedNextId("2026-12-04", "uid-a"), "morning");
  eq(readProposedNextId("2026-12-04", "uid-b"), null);
  eq(readProposedNextId("2026-12-05", "uid-a"), null, "翌日は出さない");
  assert(!window.localStorage.getItem(proposedNextStorageKey("uid-a")), "日付が変わったらキーを消す");
  rememberProposedNext("evening", "2026-12-05", "uid-a");
  eq(readProposedNextId("2026-12-05", "uid-a"), "evening");
  clearProposedNext("uid-a");
  eq(readProposedNextId("2026-12-05", "uid-a"), null);
});

await test("QA: ホームの「次は」も全日付の未完了一覧を使う（当日の日付で上書きしない）", () => {
  // バグ再現：ホームが当日分だけを渡し、appointmentDate を selectedDate で上書きすると「朝の店」になる
  const todayOnlyForced = [morning, noon, evening].map((s) => ({
    ...s,
    appointmentDate: "2026-12-04",
  }));
  const homeWrong = pickCurrentAndNextInterview(todayOnlyForced, get, { startedId: "noon" });
  eq(homeWrong.next?.id, "morning", "当日分だけだと次は朝の店になってしまう");

  // 修正後：取材タブと同じ全日付の未完了一覧を渡すと、開始中も完了後も「昨日の店」
  const allDates = qaSet;
  const homeRight = pickCurrentAndNextInterview(allDates, get, { startedId: "noon" });
  const tabRight = pickCurrentAndNextInterview(allDates, get, { startedId: "noon" });
  const afterRight = pickCurrentAndNextInterview(
    allDates.filter((s) => s.id !== "noon"),
    get,
    { startedId: "noon" }
  );
  eq(homeRight.next?.id, "eve-yest");
  eq(homeRight.next?.appointmentDate, "2026-12-03");
  eq(tabRight.next?.id, homeRight.next?.id, "ホームと取材タブの「次は」が同じ店になる");
  eq(afterRight.next?.id, homeRight.next?.id, "完了後も同じ店");
});

await test("QA: 完了後は開始フラグが消えても、readProposedNextId と同じ店をホームに出す", () => {
  installMemoryStorage();
  const during = pickCurrentAndNextInterview(qaSet, get, { startedId: "noon" });
  eq(during.next?.id, "eve-yest");

  // 「結果だけ保存」後：開始キーは消え、pick の next も出ない
  const remaining = qaSet.filter((s) => s.id !== "noon");
  const afterPick = pickCurrentAndNextInterview(remaining, get);
  eq(afterPick.started, false);
  eq(afterPick.next, null, "開始フラグなしでは pick の next は出ない");

  // 取材タブと同じ日付付きキーから、ホームも同じ店を出す
  rememberProposedNext(during.next!.id, "2026-12-04", "uid-a");
  const proposedId = readProposedNextId("2026-12-04", "uid-a");
  const homeAfter = remaining.find((s) => s.id === proposedId) ?? null;
  eq(homeAfter?.id, "eve-yest");
  eq(homeAfter?.appointmentDate, "2026-12-03");
  eq(homeAfter?.id, during.next?.id, "ホーム完了後も取材タブと同じ店");
  eq(readProposedNextId("2026-12-04", "uid-b"), null, "uid ごとに分かれる");
  eq(readProposedNextId("2026-12-05", "uid-a"), null, "翌日は出さない");
});

const T = "2026-12-07";
const mk = (id: string, date: string, time: string): Store => ({
  id,
  name: id,
  storeName: id,
  appointmentDate: date,
  appointmentTime: time,
});
const old1124 = mk("old1124", "2026-11-24", "14:00");
const old1126 = mk("old1126", "2026-11-26", "10:00");
const t10 = mk("t10", T, "10:00");
const t14 = mk("t14", T, "14:00");
const tomorrow = mk("tomorrow", "2026-12-08", "09:00");
const later = mk("later", "2026-12-10", "09:00");
const ids = (r: { ordered: Store[] }) => r.ordered.map((s) => s.id);

await test("今日優先：12:59 は10時が今の取材、13:01 は14時が今の取材で10時は一覧に残る", () => {
  const all = [old1124, old1126, later, t14, tomorrow, t10];
  const a = orderInterviewsTodayFirst(all, get, { todayYmd: T, nowHm: "12:59" });
  eq(a.current?.id, "t10");
  eq(ids(a), ["t10", "t14", "tomorrow", "later", "old1126", "old1124"]);
  const edge = orderInterviewsTodayFirst(all, get, { todayYmd: T, nowHm: "13:00" });
  eq(edge.current?.id, "t10");
  const b = orderInterviewsTodayFirst(all, get, { todayYmd: T, nowHm: "13:01" });
  eq(b.current?.id, "t14");
  eq(ids(b), ["t14", "t10", "tomorrow", "later", "old1126", "old1124"]);
  assert(isLateAppointment(T, "10:00", T, "13:01"), "10時は遅れのまま");
});

await test("今日の最後の予定は時刻を過ぎても今の取材", () => {
  const r = orderInterviewsTodayFirst([t14], get, { todayYmd: T, nowHm: "18:00" });
  eq(r.current?.id, "t14");
});

await test("過去日だけ／今日の予定なしなら今の取材は出ない", () => {
  const r = orderInterviewsTodayFirst([old1124, old1126], get, { todayYmd: T, nowHm: "09:00" });
  eq(r.current, null);
  eq(ids(r), ["old1126", "old1124"]);
  const r2 = orderInterviewsTodayFirst([tomorrow, old1124], get, { todayYmd: T, nowHm: "09:00" });
  eq(r2.current, null);
  eq(ids(r2), ["tomorrow", "old1124"]);
});

await test("開始済み（今日の取材記録あり）は今の取材にしない", () => {
  const r = orderInterviewsTodayFirst([t10, t14], get, {
    todayYmd: T,
    nowHm: "09:00",
    startedIds: new Set(["t10"]),
  });
  eq(r.current?.id, "t14");
  const all = orderInterviewsTodayFirst([t10], get, {
    todayYmd: T,
    nowHm: "09:00",
    startedIds: new Set(["t10"]),
  });
  eq(all.current, null);
});

await test("日本時間で日付と時刻を出す（UTC 15:30 は翌日 00:30）", () => {
  const r = getJstYmdHm(new Date("2026-12-06T15:30:00Z"));
  eq(r.ymd, "2026-12-07");
  eq(r.hm, "00:30");
});

console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
if (failed) process.exit(1);

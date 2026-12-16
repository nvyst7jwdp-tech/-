// 訪問の結果の記録（Firestore の visits に足すだけ。書き換え・削除はしない＝ルールでも管理者だけ）。
// 結果を1回押して残し、「次の連絡」の日をホームのタスクに出す。ここは画面や通信を持たない計算だけ。

export const VISIT_RESULTS = ["会えた", "不在", "また来て", "断られた"] as const;
export type VisitResult = (typeof VISIT_RESULTS)[number];

/** 断られた理由（選ぶだけ。研修の断り文句を強くするために集める） */
export const DECLINE_REASONS = ["今の契約で満足", "費用が気になる", "忙しい・時間がない", "決める人がいない", "前に嫌な思いをした", "そのほか"] as const;

/** 次の連絡の選び方（日数。0 は「決めない」） */
export const NEXT_OPTIONS: { days: number; label: string }[] = [
  { days: 1, label: "明日" },
  { days: 3, label: "3日後" },
  { days: 7, label: "1週間後" },
  { days: 14, label: "2週間後" },
  { days: 30, label: "1か月後" },
  { days: 0, label: "決めない" },
];

/** 結果ごとの最初の次の連絡 */
export function defaultNextDays(result: VisitResult): number {
  if (result === "不在") return 3;
  if (result === "また来て") return 7;
  if (result === "断られた") return 30;
  return 3;
}

export interface VisitLog {
  id: string;
  ownerUid: string;
  ownerName: string;
  storeId: string;
  storeName: string;
  storePhone?: string;
  /** YYYY-MM-DD */
  date: string;
  /** YYYY-MM（ホームの月の集計と同じ形） */
  month: string;
  result: string;
  reason?: string;
  memo?: string;
  /** 次の連絡の日（YYYY-MM-DD） */
  nextDate?: string;
  createdAt: string;
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

/** 日付の差（b − a の日数） */
export function daysBetween(a: string, b: string): number {
  const t = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1);
  };
  return Math.round((t(b) - t(a)) / 86_400_000);
}

export interface FollowUp {
  log: VisitLog;
  /** 今日から見た日数（マイナスは過ぎている） */
  daysLeft: number;
}

/**
 * 次の連絡の一覧。お店ごとに一番新しい記録だけを見て、次の連絡の日があり、
 * 「済」にしていないものを、今日から within 日先までの近い順に返す（過ぎたものも含む）。
 */
export function followUpsFrom(logs: VisitLog[], today: string, done: Set<string>, within = 7): FollowUp[] {
  const latest = new Map<string, VisitLog>();
  for (const l of logs) {
    const key = l.storeId || l.storeName;
    const cur = latest.get(key);
    if (!cur || `${l.date}${l.createdAt}` > `${cur.date}${cur.createdAt}`) latest.set(key, l);
  }
  return [...latest.values()]
    .filter((l) => l.nextDate && !done.has(l.id))
    .map((log) => ({ log, daysLeft: daysBetween(today, log.nextDate!) }))
    .filter((f) => f.daysLeft <= within)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export function daysLeftText(daysLeft: number): string {
  if (daysLeft < 0) return `${-daysLeft}日過ぎ`;
  if (daysLeft === 0) return "今日";
  if (daysLeft === 1) return "明日";
  return `${daysLeft}日後`;
}

export function monthDay(dateStr: string): string {
  const [, m, d] = dateStr.split("-").map(Number);
  return `${m}/${d}`;
}

/** 「済」にした記録（端末に保存。記録そのものは書き換えない） */
export const FOLLOW_DONE_KEY = (uid: string) => `gurupo_followup_done_v1:${uid}`;

export function loadFollowDone(uid: string): Set<string> {
  try {
    const raw = localStorage.getItem(FOLLOW_DONE_KEY(uid));
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
  } catch {
    return new Set();
  }
}

export function saveFollowDone(uid: string, done: Set<string>): void {
  try {
    localStorage.setItem(FOLLOW_DONE_KEY(uid), JSON.stringify([...done].slice(-300)));
  } catch {
    // 保存できなくても画面は動く
  }
}

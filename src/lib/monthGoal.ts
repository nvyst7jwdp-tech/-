// 月の目標。契約・掲載・アポの件数を月ごとに自分で決め、ホームの成績（月間）と比べて進み具合を出す。
// 目標は端末にユーザーごとに保存する（今のルールでは本人がアカウントに書ける項目が決まっているため）。

export type GoalKey = "contract" | "listingOnly" | "appointment";
export type MonthGoal = Partial<Record<GoalKey, number>>;

export const GOAL_ITEMS: { key: GoalKey; label: string }[] = [
  { key: "contract", label: "契約" },
  { key: "listingOnly", label: "掲載" },
  { key: "appointment", label: "アポ" },
];

export const GOAL_MAX = 99;

export const goalStorageKey = (uid: string) => `gurupo_month_goal_v1:${uid}`;

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** 保存されている形をそろえる（0〜99の整数だけ残す） */
export function normalizeGoals(raw: unknown): Record<string, MonthGoal> {
  const out: Record<string, MonthGoal> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [month, g] of Object.entries(raw as Record<string, unknown>)) {
    if (!MONTH.test(month) || !g || typeof g !== "object") continue;
    const goal: MonthGoal = {};
    for (const { key } of GOAL_ITEMS) {
      const v = (g as Record<string, unknown>)[key];
      if (typeof v === "number" && Number.isInteger(v) && v > 0 && v <= GOAL_MAX) goal[key] = v;
    }
    if (Object.keys(goal).length > 0) out[month] = goal;
  }
  return out;
}

export function loadGoals(uid: string): Record<string, MonthGoal> {
  try {
    return normalizeGoals(JSON.parse(localStorage.getItem(goalStorageKey(uid)) ?? "{}"));
  } catch {
    return {};
  }
}

export function saveGoal(uid: string, month: string, goal: MonthGoal): Record<string, MonthGoal> {
  const all = { ...loadGoals(uid), [month]: goal };
  const clean = normalizeGoals(all);
  // 古い月は24か月分まで残す
  const keep = Object.keys(clean).sort().slice(-24);
  const trimmed = Object.fromEntries(keep.map((k) => [k, clean[k]]));
  try {
    localStorage.setItem(goalStorageKey(uid), JSON.stringify(trimmed));
  } catch {
    // 保存できない端末では、開いている間だけ覚える
  }
  return trimmed;
}

export function daysInMonth(month: string): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

export interface GoalPace {
  /** 目標に届いた */
  done: boolean;
  /** あと何件 */
  remain: number;
  /** その月の残りの日数（今日を入れる）。過ぎた月は0、先の月はその月の日数 */
  daysLeft: number;
  /** 今日までに来ていたい件数との差（+は先、-はおくれ）。今月だけ */
  lead: number | null;
  /** 進み具合（0〜1） */
  ratio: number;
}

/** 進み具合。today は YYYY-MM-DD、month は YYYY-MM */
export function goalPace(goal: number, actual: number, month: string, today: string): GoalPace {
  const total = daysInMonth(month);
  const thisMonth = today.slice(0, 7);
  const day = Number(today.slice(8, 10));
  const daysLeft = month < thisMonth ? 0 : month > thisMonth ? total : total - day + 1;
  const lead = month === thisMonth ? actual - Math.round((goal * day) / total) : null;
  return {
    done: actual >= goal,
    remain: Math.max(0, goal - actual),
    daysLeft,
    lead,
    ratio: goal > 0 ? Math.min(1, actual / goal) : 0,
  };
}

/** 1行の言葉（数字はすべて目標と実績から出したもの） */
export function paceText(p: GoalPace): string {
  if (p.done) return "達成";
  if (p.daysLeft === 0) return `あと${p.remain}件で届かず`;
  if (p.lead === null) return `あと${p.remain}件`;
  const where = p.lead > 0 ? `予定より${p.lead}件先` : p.lead < 0 ? `予定より${-p.lead}件おくれ` : "予定どおり";
  return `残り${p.daysLeft}日であと${p.remain}件・${where}`;
}

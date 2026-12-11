/**
 * やることの期限（利用者の決まり）
 * - 取材のあとのタスク：取材した日から2日
 * - メール・DM などで「対応中」にしたお店：送った日から3日。返事がなければ追いメールなどで対応する
 * 日付は日本時間の「日」で数える。記録は書き換えず、表示のときに計算する。
 */

/** 取材のあとのタスクの期限（日） */
export const INTERVIEW_TASK_DAYS = 2;
/** メール・DM で対応中にしてから、返事を待つ日数 */
export const CONTACT_WAIT_DAYS = 3;

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function jstDayIndex(ms: number): number {
  return Math.floor((ms + JST_OFFSET_MS) / DAY_MS);
}

/**
 * 取材のあと、必ずやることか。
 * 「〜した場合」「〜するとよい」「できれば」のような、やった方がよいくらいのことは外す（取材タブの決まりと同じ）。
 */
const OPTIONAL_PATTERNS: RegExp[] = [
  /した場合/,
  /する場合/,
  /の場合[、,]/,
  /とよい|といい|と良い/,
  /できれば|可能であれば|可能なら|余裕があれば|必要に応じて/,
  /検討する$/,
  /次回の?訪問時/,
];

export function isEssentialTask(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  return !OPTIONAL_PATTERNS.some((re) => re.test(t));
}

export interface Deadline {
  /** 期限の日（M/D） */
  dueLabel: string;
  /** 期限まであと何日か（0 = 今日まで、マイナス = 期限切れ） */
  daysLeft: number;
}

/** start（ISO）から days 日後を期限にする。読めなければ null */
export function deadlineOf(startIso: string | undefined, days: number, now: number = Date.now()): Deadline | null {
  if (!startIso) return null;
  const started = Date.parse(startIso);
  if (Number.isNaN(started)) return null;
  const dueDay = jstDayIndex(started) + days;
  const due = new Date(dueDay * DAY_MS);
  return {
    dueLabel: `${due.getUTCMonth() + 1}/${due.getUTCDate()}`,
    daysLeft: dueDay - jstDayIndex(now),
  };
}

/** 期限の言葉（例：「期限 12/14・あと2日」「今日まで」「期限切れ（3日）」） */
export function deadlineText(d: Deadline): string {
  if (d.daysLeft < 0) return `期限切れ（${-d.daysLeft}日）`;
  if (d.daysLeft === 0) return `今日まで（${d.dueLabel}）`;
  return `期限 ${d.dueLabel}・あと${d.daysLeft}日`;
}

/** 期限の札の色（テーマの名前） */
export function deadlineTone(d: Deadline): string {
  if (d.daysLeft < 0) return "bg-error-soft text-error-text";
  if (d.daysLeft === 0) return "bg-warning-soft text-warning-text";
  return "bg-surface-2 text-sub";
}

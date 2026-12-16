// アポの日を過ぎたのに結果が入っていない店（ステータスがアポ獲得のまま、アポの日が昨日より前）を見つける。
// ホームに店名・アポの日・担当つきで並べ、押すと顧客タブでステータス（結果）を入れる画面を開く。
// 読むだけ。今日のアポは「時間を過ぎたアポ」の知らせで出しているので、ここには入れない。

export interface OverdueApptStoreLike {
  id: string;
  name: string;
  status: string;
  appointmentDate?: string;
  appointmentTime?: string;
  interviewerName?: string;
  ownerName?: string;
}

export interface OverdueAppt {
  id: string;
  name: string;
  date: string;
  time: string;
  /** 担当（取材担当、なければ登録した人） */
  staff: string;
  /** 何日前か（1以上） */
  daysAgo: number;
}

function ymdToUtc(ymd: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

/** アポの日が今日より前で、ステータスがアポ獲得のままの店を、古い順に */
export function overdueAppointments(stores: ReadonlyArray<OverdueApptStoreLike>, todayYmd: string): OverdueAppt[] {
  const today = ymdToUtc(todayYmd);
  if (today === null) return [];
  const out: (OverdueAppt & { sortKey: string })[] = [];
  for (const s of stores) {
    if (s.status !== "アポ獲得") continue;
    const date = (s.appointmentDate ?? "").trim();
    const d = ymdToUtc(date);
    if (d === null || d >= today) continue;
    const time = (s.appointmentTime ?? "").trim();
    out.push({
      id: s.id,
      name: s.name,
      date,
      time,
      staff: (s.interviewerName || s.ownerName || "").trim(),
      daysAgo: Math.round((today - d) / 86400000),
      sortKey: `${date} ${time || "99:99"}`,
    });
  }
  return out
    .sort((a, b) => (a.sortKey < b.sortKey ? -1 : a.sortKey > b.sortKey ? 1 : a.name.localeCompare(b.name, "ja")))
    .map(({ sortKey: _k, ...rest }) => rest);
}

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

/** 「12/14(月) 13:00」 */
export function apptLabel(date: string, time: string): string {
  const d = ymdToUtc(date);
  if (d === null) return date;
  const dt = new Date(d);
  return `${dt.getUTCMonth() + 1}/${dt.getUTCDate()}(${WEEK[dt.getUTCDay()]})${time ? ` ${time}` : ""}`;
}

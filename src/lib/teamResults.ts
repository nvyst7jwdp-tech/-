/**
 * チーム成績：店舗をメンバー（登録者）ごとに分け、キック・アポ・掲載・契約を数える。
 * 数え方はホームの「実績」と同じ（契約済みは契約日、それ以外は登録日で期間に入れる）。
 */
export type TeamStoreRow = { uid: string; name: string; status: string; kpiDate: string };

export type TeamMemberResult = {
  uid: string;
  name: string;
  kick: number;
  appointment: number;
  listingOnly: number;
  contract: number;
  total: number;
  rank: number;
};

const STATUS_KEY: Record<string, "kick" | "appointment" | "listingOnly" | "contract"> = {
  キック: "kick",
  アポ獲得: "appointment",
  掲載のみ: "listingOnly",
  契約済み: "contract",
};

/** 並び順：契約 → 掲載 → アポ → キック の多い順。すべて同じなら同じ順位。 */
function compare(a: TeamMemberResult, b: TeamMemberResult): number {
  return (
    b.contract - a.contract ||
    b.listingOnly - a.listingOnly ||
    b.appointment - a.appointment ||
    b.kick - a.kick
  );
}

export function aggregateTeamResults(
  rows: TeamStoreRow[],
  inRange: (kpiDate: string) => boolean
): TeamMemberResult[] {
  const byUid = new Map<string, TeamMemberResult>();
  for (const r of rows) {
    const key = STATUS_KEY[r.status];
    if (!key || !r.uid || !r.kpiDate || !inRange(r.kpiDate)) continue;
    const cur =
      byUid.get(r.uid) ??
      { uid: r.uid, name: r.name || "メンバー", kick: 0, appointment: 0, listingOnly: 0, contract: 0, total: 0, rank: 0 };
    cur[key] += 1;
    cur.total += 1;
    if (!cur.name || cur.name === "メンバー") cur.name = r.name || cur.name;
    byUid.set(r.uid, cur);
  }
  const list = Array.from(byUid.values()).sort((a, b) => compare(a, b) || a.name.localeCompare(b.name, "ja"));
  list.forEach((row, i) => {
    row.rank = i > 0 && compare(list[i - 1], row) === 0 ? list[i - 1].rank : i + 1;
  });
  return list;
}

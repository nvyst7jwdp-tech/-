// 顧客のステータス・アポの日時・担当の変更履歴（お店の statusHistory に足していく。書き換え・削除はしない）。
// 書けるのはお店を更新できる人（リーダー・登録した人・取材担当）だけ＝firestore.rules のまま、変更と同じ書き込みで足す。

export interface StatusSnapshot {
  status: string;
  appointmentDate?: string;
  appointmentTime?: string;
  interviewerName?: string;
}

export interface StatusHistoryEntry {
  /** 変えた日時（ISO） */
  at: string;
  byUid: string;
  byName: string;
  from: StatusSnapshot;
  to: StatusSnapshot;
  /** 変えた理由（任意） */
  reason: string;
}

const clean = (v: unknown) => String(v ?? "").trim();

function snap(s: Partial<StatusSnapshot>): StatusSnapshot {
  return {
    status: clean(s.status),
    appointmentDate: clean(s.appointmentDate),
    appointmentTime: clean(s.appointmentTime),
    interviewerName: clean(s.interviewerName),
  };
}

/** 変わった所があるときだけ履歴の1件を作る（何も変わらないときは null） */
export function buildStatusHistoryEntry(params: {
  before: Partial<StatusSnapshot>;
  after: Partial<StatusSnapshot>;
  by: { uid: string; name: string };
  reason?: string;
  at: string;
}): StatusHistoryEntry | null {
  const from = snap(params.before);
  const to = snap(params.after);
  const same =
    from.status === to.status &&
    from.appointmentDate === to.appointmentDate &&
    from.appointmentTime === to.appointmentTime &&
    from.interviewerName === to.interviewerName;
  if (same) return null;
  return { at: params.at, byUid: params.by.uid, byName: clean(params.by.name), from, to, reason: clean(params.reason).slice(0, 200) };
}

/** 保存されている値を読める形にする（形のちがうものは外す）。新しい順 */
export function normalizeStatusHistory(raw: unknown): StatusHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: StatusHistoryEntry[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const r = x as Record<string, unknown>;
    const at = clean(r.at);
    if (!at) continue;
    out.push({
      at,
      byUid: clean(r.byUid),
      byName: clean(r.byName),
      from: snap((r.from ?? {}) as Partial<StatusSnapshot>),
      to: snap((r.to ?? {}) as Partial<StatusSnapshot>),
      reason: clean(r.reason),
    });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

const apptText = (s: StatusSnapshot) =>
  s.appointmentDate ? `${s.appointmentDate}${s.appointmentTime ? ` ${s.appointmentTime}` : ""}` : "なし";

/** 何が変わったかの行（「ステータス：アポ獲得 → 再訪問」など） */
export function describeChanges(e: StatusHistoryEntry): string[] {
  const lines: string[] = [];
  if (e.from.status !== e.to.status) lines.push(`ステータス：${e.from.status || "なし"} → ${e.to.status || "なし"}`);
  if (e.from.appointmentDate !== e.to.appointmentDate || e.from.appointmentTime !== e.to.appointmentTime) {
    lines.push(`アポの日時：${apptText(e.from)} → ${apptText(e.to)}`);
  }
  if (e.from.interviewerName !== e.to.interviewerName) {
    lines.push(`担当：${e.from.interviewerName || "なし"} → ${e.to.interviewerName || "なし"}`);
  }
  return lines;
}

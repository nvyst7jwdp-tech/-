// 取材の点数を 100 点満点にそろえる（保存している点と満点はそのまま。出すときだけ直す）と、
// 再対応の日を過ぎた記録の見分け方。

/** 100 点満点に直した点（四捨五入・0〜100） */
export function to100(total: number, max: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((total / max) * 100)));
}

/** 再対応の日（YYYY-MM-DD）が今日より前なら期限切れ。再対応でない・日がない記録は外す */
export function isFollowUpOverdue(
  rec: { outcome?: string | null; followUpDate?: string | null },
  todayYmd: string
): boolean {
  if (rec.outcome !== "再対応") return false;
  const d = (rec.followUpDate ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  return d < todayYmd;
}

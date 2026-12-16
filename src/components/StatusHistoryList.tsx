import { useState } from "react";
import { History } from "lucide-react";
import { describeChanges, type StatusHistoryEntry } from "../lib/statusHistory";

/* 顧客の詳しい画面の「変更履歴」：ステータス・アポの日時・担当を、誰が・いつ・どう変えたか（新しい順） */

function atLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const w = "日月火水木金土"[d.getDay()];
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}(${w}) ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function StatusHistoryList({ entries }: { entries: StatusHistoryEntry[] }) {
  const [showAll, setShowAll] = useState(false);
  const list = showAll ? entries : entries.slice(0, 3);
  return (
    <section className="rounded-card bg-surface p-3.5 shadow-card">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        <History className="h-4 w-4 text-sub" />
        変更履歴
        {entries.length > 0 && <span className="text-xs font-medium text-sub">（{entries.length}件）</span>}
      </h3>
      {entries.length === 0 ? (
        <p className="mt-2 text-xs font-medium text-sub">
          まだ変更の記録はありません。これからのステータス・アポの日時・担当の変更が、ここに残ります。
        </p>
      ) : (
        <ul className="mt-1 divide-y divide-line">
          {list.map((e) => (
            <li key={`${e.at}-${e.byUid}`} className="py-2.5">
              <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-sub">
                <span className="tabular-nums">{atLabel(e.at)}</span>
                <span>{e.byName || "不明"}</span>
              </p>
              <ul className="mt-1 space-y-0.5 text-xs font-medium text-ink">
                {describeChanges(e).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              {e.reason && <p className="mt-1 text-xs font-medium text-sub">理由：{e.reason}</p>}
            </li>
          ))}
        </ul>
      )}
      {entries.length > 3 && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-1 min-h-[44px] w-full rounded-control text-xs font-medium text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          {showAll ? "たたむ" : `すべて見る（${entries.length}件）`}
        </button>
      )}
    </section>
  );
}

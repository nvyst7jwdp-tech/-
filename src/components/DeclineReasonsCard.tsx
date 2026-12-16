// ホームの「断られた理由」：その月の訪問の結果のうち「断られた」を理由ごとに数え、次の一手を出す。
// 読むだけ（`src/lib/declineReasons.ts`）。自分／チームを切り替えられる（チームは件数とお店の名前だけ。メモは自分の分だけ出す）。
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, MessageSquareWarning } from "lucide-react";
import { REASON_HINT, prevMonth, summarizeDeclines } from "../lib/declineReasons";
import { monthDay, type VisitLog } from "../lib/visitLog";
import { fetchVisitLogsOfMonths } from "../services/visitLogService";
import type { AppTab } from "../types/gurupo";
import { HomeCard } from "./HomeWidgets";

import { isTestStoreRecord } from "../lib/testStore";

/** 店の id ではなく店名でテスト店を見分ける（ここでは店の一覧を読まないため） */
const NO_IDS: ReadonlySet<string> = new Set<string>();
const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

export function DeclineReasonsCard({
  uid,
  month,
  onNavigateTab,
  className = "",
}: {
  uid: string;
  /** YYYY-MM（ホームで選んでいる日の月） */
  month: string;
  onNavigateTab: (tab: AppTab) => void;
  className?: string;
}) {
  const [who, setWho] = useState<"me" | "team">("me");
  const [state, setState] = useState<{ month: string; logs: VisitLog[]; team: boolean } | null>(null);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setError(false);
    fetchVisitLogsOfMonths([month, prevMonth(month)], uid)
      // 動作確認用のテスト店の結果は数えない
      .then((r) => alive && setState({ month, ...r, logs: r.logs.filter((l) => !isTestStoreRecord(l, NO_IDS)) }))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [month, uid]);

  const ready = state?.month === month;
  const logs = ready ? state.logs : [];
  const canTeam = ready && state.team;
  const scope = who === "team" && canTeam ? null : uid;
  const now = useMemo(() => summarizeDeclines(logs.filter((l) => l.month === month), scope), [logs, month, scope]);
  const before = useMemo(() => summarizeDeclines(logs.filter((l) => l.month === prevMonth(month)), scope), [logs, month, scope]);
  const most = Math.max(1, ...now.rows.map((r) => r.count));
  const monthName = `${Number(month.slice(5, 7))}月`;
  const prevName = `${Number(prevMonth(month).slice(5, 7))}月`;

  return (
    <HomeCard
      tone="accent"
      title="断られた理由"
      icon={MessageSquareWarning}
      className={className}
      right={
        canTeam ? (
          <div role="tablist" aria-label="誰の分か" className="flex shrink-0 rounded-full bg-surface-2 p-0.5">
            {(
              [
                { id: "me", label: "自分" },
                { id: "team", label: "チーム" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={who === t.id}
                onClick={() => {
                  setWho(t.id);
                  setOpen(null);
                }}
                className={`min-h-11 rounded-full px-3 text-xs font-semibold ${TAP} ${who === t.id ? "bg-surface text-main-text shadow-card" : "text-sub"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : undefined
      }
    >
      {error ? (
        <p className="mt-2 text-sm text-sub">読み込めませんでした。電波のある所で開き直してください。</p>
      ) : !ready ? (
        <p className="mt-2 text-sm text-sub">読み込んでいます…</p>
      ) : (
        <>
          <p className="mt-2 text-xs text-sub">
            {monthName}は訪問の結果 <span className="font-semibold text-ink tabular-nums">{now.visits}</span>件のうち、断られた{" "}
            <span className="font-semibold text-ink tabular-nums">{now.declined}</span>件
            <span className="ml-1">（{prevName}は {before.declined}件）</span>
          </p>
          {now.rows.length === 0 ? (
            <p className="mt-2 text-sm text-sub">
              {now.visits === 0
                ? "まだ訪問の結果がありません。顧客の詳しい画面の「訪問の結果を残す」で残すと、ここに集まります。"
                : "この月は断られた記録がありません。"}
            </p>
          ) : (
            <ul className="mt-1 divide-y divide-line lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-6 lg:divide-y-0">
              {now.rows.map((r) => {
                const hint = REASON_HINT[r.reason];
                const isOpen = open === r.reason;
                const prev = before.rows.find((x) => x.reason === r.reason)?.count ?? 0;
                return (
                  <li key={r.reason} className="lg:border-b lg:border-line">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : r.reason)}
                      className={`flex min-h-[48px] w-full items-center gap-2 py-1.5 text-left ${TAP} active:bg-surface-2`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-sm text-ink">{r.reason}</span>
                          <span className="shrink-0 text-sm tabular-nums text-ink">
                            {r.count}
                            <span className="text-xs text-sub">件</span>
                            <span className="ml-1.5 text-[11px] text-sub">{prevName}は{prev}</span>
                          </span>
                        </span>
                        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                          <span className="block h-full rounded-full bg-accent" style={{ width: `${(r.count / most) * 100}%` }} />
                        </span>
                      </span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-sub ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                    {isOpen && (
                      <div className="pb-2">
                        <p className="rounded-control bg-surface-2 px-3 py-2 text-xs leading-snug text-ink">次の一手：{hint.text}</p>
                        {hint.action && (
                          <button
                            type="button"
                            onClick={() => onNavigateTab(hint.action!)}
                            className={`mt-1.5 min-h-11 rounded-full border border-line bg-surface px-3 text-xs text-ink ${TAP} active:bg-surface-2`}
                          >
                            {hint.action === "sim" ? "試算タブを開く" : "顧客タブを開く"}
                          </button>
                        )}
                        <ul className="mt-1 divide-y divide-line">
                          {r.logs.slice(0, 8).map((l) => (
                            <li key={l.id} className="py-1.5 text-xs leading-snug">
                              <span className="text-ink">{l.storeName || "店名なし"}</span>
                              <span className="ml-1.5 text-sub">
                                {monthDay(l.date)}
                                {scope === null && l.ownerName ? `・${l.ownerName}` : ""}
                              </span>
                              {l.memo && l.ownerUid === uid && <span className="block text-sub">{l.memo}</span>}
                            </li>
                          ))}
                          {r.logs.length > 8 && <li className="py-1.5 text-xs text-sub">ほか {r.logs.length - 8}件</li>}
                        </ul>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </HomeCard>
  );
}

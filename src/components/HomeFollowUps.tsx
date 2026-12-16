// ホームのタスクの「次の連絡」：顧客タブで残した訪問の結果のうち、次の連絡の日が近い（過ぎた）お店を出す。
// 「済」は端末に保存する（訪問の記録そのものは書き換えない）。同じお店に新しい結果を残すと、その結果の次の連絡に置きかわる。
import { useEffect, useMemo, useState } from "react";
import { Phone } from "lucide-react";
import { daysLeftText, followUpsFrom, loadFollowDone, monthDay, saveFollowDone, type FollowUp } from "../lib/visitLog";
import { fetchMyRecentVisitLogs } from "../services/visitLogService";
import { getTodayDateString } from "../services/homeDataService";
import type { StoreRecord } from "../services/storesService";
import {
  TERM_KIND_LABEL,
  loadRenewalDone,
  monthLabel,
  monthsLeftText,
  renewalAlerts,
  renewalHint,
  saveRenewalDone,
  termTitle,
  type RenewalAlert,
} from "../lib/contractTerms";

import { isTestStoreRecord } from "../lib/testStore";

/** 店の id ではなく店名でテスト店を見分ける（ここでは店の一覧を読まないため） */
const NO_IDS: ReadonlySet<string> = new Set<string>();
export function useVisitFollowUps(uid: string) {
  const [items, setItems] = useState<FollowUp[]>([]);
  const [done, setDone] = useState<Set<string>>(() => loadFollowDone(uid));
  const [logs, setLogs] = useState<Parameters<typeof followUpsFrom>[0]>([]);
  useEffect(() => {
    let alive = true;
    fetchMyRecentVisitLogs(uid)
      // 動作確認用のテスト店は出さない
      .then((l) => alive && setLogs(l.filter((x) => !isTestStoreRecord(x, NO_IDS))))
      .catch(() => alive && setLogs([]));
    return () => {
      alive = false;
    };
  }, [uid]);
  useEffect(() => setItems(followUpsFrom(logs, getTodayDateString(), done)), [logs, done]);
  const markDone = (id: string) => {
    const next = new Set(done).add(id);
    setDone(next);
    saveFollowDone(uid, next);
  };
  return { items, markDone };
}

export function FollowUpList({
  items,
  onDone,
  onOpenCustomers,
}: {
  items: FollowUp[];
  onDone: (id: string) => void;
  onOpenCustomers: () => void;
}) {
  if (items.length === 0) return null;
  const tap = "transition-none [-webkit-tap-highlight-color:transparent]";
  return (
    <div className="mt-3">
      <p className="text-xs font-bold tracking-wide text-main-text">次の連絡（訪問の結果から）</p>
      <ul className="mt-0.5 divide-y divide-line">
        {items.slice(0, 6).map(({ log, daysLeft }) => (
          <li key={log.id} className="flex items-center gap-2">
            <button type="button" onClick={onOpenCustomers} className={`flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 text-left ${tap} active:bg-surface-2`}>
              <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${daysLeft < 0 ? "bg-error" : daysLeft === 0 ? "bg-main" : "bg-accent"}`} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words text-sm text-ink">{log.storeName}</span>
                <span className="block truncate text-xs text-sub">
                  {monthDay(log.date)} {log.result}
                  {log.reason ? `（${log.reason}）` : ""}
                  {log.memo ? `・${log.memo}` : ""}
                </span>
              </span>
              <span className={`shrink-0 text-xs tabular-nums ${daysLeft < 0 ? "text-error-text" : daysLeft === 0 ? "text-main-text" : "text-sub"}`}>
                {daysLeftText(daysLeft)}
              </span>
            </button>
            {log.storePhone && (
              <a
                href={`tel:${log.storePhone.replace(/[^\d+]/g, "")}`}
                aria-label={`${log.storeName}に電話`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-sub ${tap} active:bg-surface-2`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onDone(log.id)}
              className={`min-h-11 shrink-0 rounded-full border border-line px-3 text-xs text-ink ${tap} active:bg-surface-2`}
            >
              済
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** ホームのタスクの「更新・縛りの終わり」：自分のお店のうち、終わる月が近い（過ぎた）もの。「済」は端末に保存する */
export function useRenewalAlerts(uid: string, stores: StoreRecord[]) {
  const [done, setDone] = useState<Set<string>>(() => loadRenewalDone(uid));
  const items = useMemo(() => renewalAlerts(stores, uid, getTodayDateString(), done), [stores, uid, done]);
  const markDone = (key: string) => {
    const next = new Set(done).add(key);
    setDone(next);
    saveRenewalDone(uid, next);
  };
  return { items, markDone };
}

export function RenewalList({
  items,
  onDone,
  onOpenCustomers,
}: {
  items: RenewalAlert[];
  onDone: (key: string) => void;
  onOpenCustomers: () => void;
}) {
  if (items.length === 0) return null;
  const tap = "transition-none [-webkit-tap-highlight-color:transparent]";
  return (
    <div className="mt-3">
      <p className="text-xs font-bold tracking-wide text-main-text">更新・縛りの終わり</p>
      <ul className="mt-0.5 divide-y divide-line">
        {items.slice(0, 6).map(({ key, storeName, storePhone, term, monthsLeft }) => (
          <li key={key} className="flex items-center gap-2">
            <button type="button" onClick={onOpenCustomers} className={`flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 text-left ${tap} active:bg-surface-2`}>
              <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${term.kind === "ours" ? "bg-contract" : "bg-appo"}`} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 break-words text-sm text-ink">{storeName}</span>
                <span className="block truncate text-xs text-sub">
                  {TERM_KIND_LABEL[term.kind]}・{termTitle(term)}・{monthLabel(term.endMonth)}
                </span>
                <span className="block truncate text-xs text-sub">{renewalHint(term, monthsLeft)}</span>
              </span>
              <span className={`shrink-0 text-xs tabular-nums ${monthsLeft < 0 ? "text-error-text" : monthsLeft === 0 ? "text-main-text" : "text-sub"}`}>
                {monthsLeftText(monthsLeft)}
              </span>
            </button>
            {storePhone && (
              <a
                href={`tel:${storePhone.replace(/[^\d+]/g, "")}`}
                aria-label={`${storeName}に電話`}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-sub ${tap} active:bg-surface-2`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onDone(key)}
              className={`min-h-11 shrink-0 rounded-full border border-line px-3 text-xs text-ink ${tap} active:bg-surface-2`}
            >
              済
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

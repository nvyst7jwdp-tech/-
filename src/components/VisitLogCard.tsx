// 顧客の詳しい画面の「訪問の結果を残す」：会えた・不在・また来て・断られた（理由）を押し、次の連絡の日を決めて残す。
// 次の連絡はホームのタスクに出る。記録は足すだけで、あとから書き換えない。
import { useEffect, useState } from "react";
import { CalendarClock, DoorClosed, History, Send, UserCheck, XCircle, type LucideIcon } from "lucide-react";
import { VisitMessageSheet } from "./VisitMessageSheet";
import {
  DECLINE_REASONS,
  NEXT_OPTIONS,
  VISIT_RESULTS,
  addDays,
  defaultNextDays,
  monthDay,
  type VisitLog,
  type VisitResult,
} from "../lib/visitLog";
import { addVisitLog, fetchStoreVisitLogs } from "../services/visitLogService";
import { getTodayDateString } from "../services/homeDataService";
import type { UserProfile } from "../types/gurupo";

const ICON: Record<VisitResult, LucideIcon> = { 会えた: UserCheck, 不在: DoorClosed, また来て: CalendarClock, 断られた: XCircle };
const SUB: Record<VisitResult, string> = { 会えた: "話せた", 不在: "会えなかった", また来て: "日を改める", 断られた: "理由を選ぶ" };
const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

export function VisitLogCard({
  profile,
  storeId,
  storeName,
  storePhone,
}: {
  profile: UserProfile;
  storeId: string;
  storeName: string;
  storePhone?: string;
}) {
  const [logs, setLogs] = useState<VisitLog[] | null>(null);
  const [result, setResult] = useState<VisitResult | null>(null);
  const [reason, setReason] = useState("");
  const [nextDays, setNextDays] = useState(3);
  const [memo, setMemo] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  // 残したばかりの結果（「お店への連絡文を作る」に使う）と、連絡文を開いている結果
  const [justSaved, setJustSaved] = useState<VisitLog | null>(null);
  const [messageFor, setMessageFor] = useState<VisitLog | null>(null);

  useEffect(() => {
    let alive = true;
    setLogs(null);
    fetchStoreVisitLogs(storeId)
      .then((l) => alive && setLogs(l))
      .catch(() => alive && setLogs([]));
    return () => {
      alive = false;
    };
  }, [storeId]);

  const pick = (r: VisitResult) => {
    setResult(r);
    setNextDays(defaultNextDays(r));
    setReason("");
    setMsg("");
    setErr("");
    setJustSaved(null);
  };

  const save = async () => {
    if (!result) return;
    if (result === "断られた" && !reason) {
      setErr("断られた理由を選んでください");
      return;
    }
    setSaving(true);
    setErr("");
    try {
      const log = await addVisitLog(profile, { storeId, storeName, storePhone, result, reason: result === "断られた" ? reason : undefined, memo, nextDays });
      setLogs((prev) => [log, ...(prev ?? [])]);
      setJustSaved(log);
      setMsg(log.nextDate ? `残しました。次の連絡は ${monthDay(log.nextDate)}（ホームのタスクに出ます）` : "残しました");
      setResult(null);
      setMemo("");
    } catch {
      setErr("残せませんでした。通信を確かめて、もう一度押してください");
    } finally {
      setSaving(false);
    }
  };

  const today = getTodayDateString();
  const last = logs?.[0];
  return (
    <section aria-label="訪問の結果を残す" className="rounded-card bg-surface px-4 pt-3 pb-3 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-ink">訪問の結果を残す</h3>
        {last && (
          <span className="truncate text-[12px] text-sub">
            前回 {monthDay(last.date)} {last.result}
          </span>
        )}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-4">
        {VISIT_RESULTS.map((r) => {
          const Icon = ICON[r];
          const on = result === r;
          return (
            <button
              key={r}
              type="button"
              aria-pressed={on}
              onClick={() => pick(r)}
              className={`flex min-h-[56px] items-center gap-2 rounded-control border px-3 text-left ${TAP} ${
                on ? "border-main bg-main-soft text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className={`block text-[14px] ${on ? "font-semibold" : ""}`}>{r}</span>
                <span className="block text-[11px] text-sub">{SUB[r]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {result && (
        <div className="mt-3 space-y-3 border-t border-line pt-3">
          {result === "断られた" && (
            <div>
              <p className="text-[12px] text-sub">断られた理由</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {DECLINE_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={reason === r}
                    onClick={() => setReason(r)}
                    className={`min-h-11 rounded-full border px-3 text-[13px] ${TAP} ${
                      reason === r ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="text-[12px] text-sub">次の連絡</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {NEXT_OPTIONS.map((o) => (
                <button
                  key={o.days}
                  type="button"
                  aria-pressed={nextDays === o.days}
                  onClick={() => setNextDays(o.days)}
                  className={`min-h-11 rounded-full border px-3 text-[13px] ${TAP} ${
                    nextDays === o.days ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
                  }`}
                >
                  {o.label}
                  {o.days > 0 && <span className="ml-1 text-[11px] font-normal text-sub">{monthDay(addDays(today, o.days))}</span>}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-[12px] text-sub">ひとことメモ（なくてもよい）</span>
            <input
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              maxLength={200}
              placeholder="例：店長は火曜の午後ならいる"
              className="mt-1 min-h-11 w-full rounded-control border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-main"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setResult(null)}
              className={`min-h-11 flex-1 rounded-control border border-line bg-surface text-[14px] text-ink active:bg-surface-2 ${TAP}`}
            >
              やめる
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving}
              className="min-h-11 flex-[2] rounded-control bg-main-soft text-[14px] font-semibold text-main-text disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              {saving ? "残しています…" : "この結果を残す"}
            </button>
          </div>
        </div>
      )}
      {err && <p className="mt-2 text-[12px] text-error-text">{err}</p>}
      {msg && (
        <p className="mt-2 text-[12px] text-success-text" role="status">
          {msg}
        </p>
      )}
      {justSaved && (
        <button
          type="button"
          onClick={() => setMessageFor(justSaved)}
          className={`mt-2 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-control border border-line bg-surface text-[14px] text-main-text active:bg-surface-2 ${TAP}`}
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          お店への連絡文を作る
        </button>
      )}
      {messageFor && <VisitMessageSheet log={messageFor} accountName={profile.name} onClose={() => setMessageFor(null)} />}

      {logs && logs.length > 0 && (
        <div className="mt-3 border-t border-line pt-2">
          <p className="flex items-center gap-1 text-[12px] text-sub">
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            これまでの訪問
          </p>
          <ul className="mt-1 divide-y divide-line">
            {logs.slice(0, 4).map((l) => (
              <li key={l.id} className="flex items-center gap-2 py-1.5 text-[12px] leading-snug">
                <span className="min-w-0 flex-1">
                  <span className="text-ink">
                    {monthDay(l.date)} {l.result}
                    {l.reason ? `（${l.reason}）` : ""}
                  </span>
                  <span className="text-sub">
                    {l.nextDate ? `・次 ${monthDay(l.nextDate)}` : ""}・{l.ownerName}
                  </span>
                  {l.memo && <span className="block text-sub">{l.memo}</span>}
                </span>
                {l.ownerUid === profile.uid && (
                  <button
                    type="button"
                    onClick={() => setMessageFor(l)}
                    aria-label={`${monthDay(l.date)}の訪問の連絡文を作る`}
                    className={`flex min-h-11 shrink-0 items-center gap-1 rounded-control px-2 text-[12px] text-main-text active:bg-surface-2 ${TAP}`}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    連絡文
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

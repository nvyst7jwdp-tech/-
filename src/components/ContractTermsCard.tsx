// 顧客の詳しい画面の「更新・縛りの終わり」。うちの契約の更新・縛りの終わりと、今のよその契約の終わりを月で残す。
// 3か月前からホームのタスクに出る。書けるのはお店を更新できる人（リーダー・登録した人・取材担当）。ほかの人は見るだけ。
import { useState } from "react";
import { CalendarRange, Trash2 } from "lucide-react";
import { STUDY_FIELDS } from "../data/studyFields";
import {
  NOTICE_MONTHS,
  TERM_KIND_LABEL,
  isMonth,
  monthLabel,
  monthsLeftText,
  monthsUntil,
  newTermId,
  termTitle,
  type ContractTerm,
  type TermKind,
} from "../lib/contractTerms";
import { OfflineError, OFFLINE_MESSAGE } from "../lib/network";
import { getTodayDateString } from "../services/homeDataService";
import { saveStoreContractTerms } from "../services/storesService";

const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";
const chip = (on: boolean) =>
  `min-h-11 rounded-full border px-3 text-[13px] ${TAP} ${
    on ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
  }`;

export function ContractTermsCard({
  profile,
  storeId,
  contractProducts,
  terms,
  canEdit,
  onSaved,
}: {
  profile: { uid: string; name: string };
  storeId: string;
  contractProducts?: string[];
  terms: ContractTerm[];
  canEdit: boolean;
  onSaved: (terms: ContractTerm[]) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<TermKind>("ours");
  const [product, setProduct] = useState("");
  const [company, setCompany] = useState("");
  const [endMonth, setEndMonth] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const today = getTodayDateString();

  const reset = () => {
    setAdding(false);
    setProduct("");
    setCompany("");
    setEndMonth("");
    setNote("");
    setErr("");
  };

  const write = async (next: ContractTerm[], done: string) => {
    setSaving(true);
    setErr("");
    try {
      await saveStoreContractTerms(storeId, next);
      onSaved(next);
      setMsg(done);
      return true;
    } catch (e) {
      setErr(e instanceof OfflineError ? OFFLINE_MESSAGE : "残せませんでした。通信を確かめて、もう一度押してください");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const add = async () => {
    if (!product.trim()) {
      setErr(kind === "ours" ? "商材を選ぶか書いてください" : "分野を選んでください");
      return;
    }
    if (!isMonth(endMonth)) {
      setErr("終わる月を入れてください");
      return;
    }
    const term: ContractTerm = {
      id: newTermId(),
      kind,
      product: product.trim(),
      company: kind === "theirs" && company.trim() ? company.trim() : undefined,
      endMonth,
      note: note.trim() || undefined,
      byUid: profile.uid,
      byName: profile.name,
      createdAt: new Date().toISOString(),
    };
    const n = monthsUntil(endMonth, today);
    if (await write([...terms, term], n <= NOTICE_MONTHS ? "残しました（ホームのタスクに出ます）" : `残しました。${NOTICE_MONTHS}か月前からホームのタスクに出ます`)) reset();
  };

  const remove = async (t: ContractTerm) => {
    if (!window.confirm(`「${termTitle(t)}（${monthLabel(t.endMonth)}）」を消しますか？`)) return;
    await write(
      terms.filter((x) => x.id !== t.id),
      "消しました"
    );
  };

  if (!canEdit && terms.length === 0) return null;

  return (
    <section aria-label="更新・縛りの終わり" className="rounded-card bg-surface px-4 pt-3 pb-3 shadow-card">
      <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
        <CalendarRange className="h-4 w-4 text-main" aria-hidden="true" />
        更新・縛りの終わり
      </h3>
      <p className="mt-0.5 text-[12px] leading-snug text-sub">
        うちの契約の更新や縛りの終わり、今のよその契約が終わる月を残すと、{NOTICE_MONTHS}か月前からホームに出ます。
      </p>

      {terms.length > 0 && (
        <ul className="mt-2 divide-y divide-line border-t border-line">
          {terms.map((t) => {
            const n = monthsUntil(t.endMonth, today);
            const near = n <= NOTICE_MONTHS;
            return (
              <li key={t.id} className="flex items-center gap-2 py-2">
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${t.kind === "ours" ? "bg-contract-soft text-contract-text" : "bg-appo-soft text-appo-text"}`}>
                      {TERM_KIND_LABEL[t.kind]}
                    </span>
                    <span className="truncate text-[13px] text-ink">{termTitle(t)}</span>
                  </span>
                  <span className="mt-0.5 block text-[12px] text-sub">
                    {monthLabel(t.endMonth)}に{t.kind === "ours" ? "更新・縛りの終わり" : "終わる"}
                    <span className={`ml-1.5 tabular-nums ${n < 0 ? "text-error-text" : near ? "text-main-text" : ""}`}>{monthsLeftText(n)}</span>
                  </span>
                  {t.note && <span className="block text-[12px] text-sub">{t.note}</span>}
                </span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => void remove(t)}
                    disabled={saving}
                    aria-label={`${termTitle(t)}を消す`}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sub ${TAP} active:bg-surface-2`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {canEdit && !adding && (
        <button
          type="button"
          onClick={() => {
            setAdding(true);
            setMsg("");
          }}
          className={`mt-2 min-h-11 w-full rounded-control border border-line bg-surface text-[13px] text-ink active:bg-surface-2 ${TAP}`}
        >
          終わる月を残す
        </button>
      )}

      {canEdit && adding && (
        <div className="mt-2 space-y-3 border-t border-line pt-3">
          <div className="grid grid-cols-2 gap-2">
            {(["ours", "theirs"] as TermKind[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => {
                  setKind(k);
                  setProduct("");
                  setErr("");
                }}
                className={`min-h-[52px] rounded-control border px-3 text-left ${TAP} ${
                  kind === k ? "border-main bg-main-soft text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
                }`}
              >
                <span className={`block text-[13px] ${kind === k ? "font-semibold" : ""}`}>{TERM_KIND_LABEL[k]}</span>
                <span className="block text-[11px] text-sub">{k === "ours" ? "更新・縛りの終わり" : "乗りかえのきっかけ"}</span>
              </button>
            ))}
          </div>

          {kind === "ours" ? (
            <div>
              <p className="text-[12px] text-sub">商材</p>
              {(contractProducts?.length ?? 0) > 0 && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {contractProducts!.map((p) => (
                    <button key={p} type="button" aria-pressed={product === p} onClick={() => setProduct(p)} className={chip(product === p)}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
              <input
                type="text"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                placeholder={(contractProducts?.length ?? 0) > 0 ? "ほかの商材なら書く" : "商材の名前"}
                className="mt-1.5 min-h-11 w-full rounded-control border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-main"
              />
            </div>
          ) : (
            <div>
              <p className="text-[12px] text-sub">分野</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {STUDY_FIELDS.map((f) => (
                  <button key={f} type="button" aria-pressed={product === f} onClick={() => setProduct(f)} className={chip(product === f)}>
                    {f}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="会社やサービスの名前（分かれば）"
                className="mt-1.5 min-h-11 w-full rounded-control border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-main"
              />
            </div>
          )}

          <label className="block">
            <span className="text-[12px] text-sub">終わる月（聞いた月を入れる）</span>
            <input
              type="month"
              value={endMonth}
              min={today.slice(0, 7).replace(/^(\d{4})/, (y) => String(Number(y) - 1))}
              onChange={(e) => setEndMonth(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-control border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-main"
            />
          </label>
          <label className="block">
            <span className="text-[12px] text-sub">ひとことメモ（なくてもよい）</span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例：解約金のことを気にしていた"
              className="mt-1 min-h-11 w-full rounded-control border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-main"
            />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={reset} className={`min-h-11 flex-1 rounded-control border border-line bg-surface text-[14px] text-ink active:bg-surface-2 ${TAP}`}>
              やめる
            </button>
            <button
              type="button"
              onClick={() => void add()}
              disabled={saving}
              className="min-h-11 flex-[2] rounded-control bg-main-soft text-[14px] font-semibold text-main-text disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              {saving ? "残しています…" : "残す"}
            </button>
          </div>
        </div>
      )}

      {err && <p className="mt-2 text-[12px] text-error-text">{err}</p>}
      {msg && !err && (
        <p className="mt-2 text-[12px] text-success-text" role="status">
          {msg}
        </p>
      )}
      {!canEdit && <p className="mt-2 text-[11px] text-sub">書きかえられるのは、登録した人・取材担当・リーダーです。</p>}
    </section>
  );
}

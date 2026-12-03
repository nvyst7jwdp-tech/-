import { useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, Plus, StickyNote, Trash2 } from "lucide-react";
import {
  MEMO_MAX_COUNT,
  MEMO_MAX_LENGTH,
  formatMemoDate,
  type StoreMemo,
} from "../lib/storeMemo";

/**
 * 顧客のメモ履歴（新しい順）と追記欄。
 * 権限の判定は親から受け取る（firestore.rules の stores 更新条件と同じ canEditStore を使う）。
 * アニメーションは opacity のみ（gurupo-toast-pop）。transform は使わない。
 */
export function StoreMemoPanel({
  memos,
  legacyNote = "",
  canWrite,
  canDeleteMemo,
  onAdd,
  onDelete,
}: {
  memos: StoreMemo[];
  /** 人が書いた古い備考（situation）。読み取り専用で履歴の下に出す */
  legacyNote?: string;
  canWrite: boolean;
  canDeleteMemo: (memo: StoreMemo) => boolean;
  onAdd: (text: string) => Promise<void>;
  onDelete: (memo: StoreMemo) => Promise<void>;
}) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const latest = memos[0];
  const rest = memos.slice(1);
  const atLimit = memos.length >= MEMO_MAX_COUNT;

  const save = async () => {
    const text = draft.trim();
    if (!text) {
      setError("メモを入力してください。");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onAdd(text);
      setDraft("");
      setAdding(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存できませんでした。通信状況を確認して、もう一度お試しください。");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (m: StoreMemo) => {
    setBusy(true);
    setError("");
    try {
      await onDelete(m);
      setConfirmId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "削除できませんでした。もう一度お試しください。");
    } finally {
      setBusy(false);
    }
  };

  const renderItem = (m: StoreMemo, clamp: boolean) => (
    <div key={m.id} className="gurupo-toast-pop rounded-control border border-line bg-canvas px-3 py-2">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-sub">
        <span className="truncate">
          {m.authorName || "名前なし"}　{formatMemoDate(m.createdAt)}
        </span>
        {canWrite && canDeleteMemo(m) && confirmId !== m.id && (
          <button
            type="button"
            aria-label="このメモを削除"
            onClick={() => setConfirmId(m.id)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-error-text active:opacity-80"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      <p className={`mt-0.5 whitespace-pre-line break-words text-xs font-medium text-ink ${clamp ? "line-clamp-3" : ""}`}>
        {m.text}
      </p>
      {confirmId === m.id && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-control bg-error-soft px-2.5 py-2">
          <span className="text-[11px] font-extrabold text-error-text">消すと元に戻せません</span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmId(null)}
              className="min-h-[44px] rounded-control border border-line-strong bg-surface px-3 text-[11px] font-extrabold text-ink active:opacity-80"
            >
              やめる
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void remove(m)}
              className="min-h-[44px] rounded-control bg-error px-3 text-[11px] font-extrabold text-white active:opacity-80 disabled:opacity-60"
            >
              {busy ? "削除中..." : "削除する"}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section aria-label="メモ" className="mt-3 space-y-2 rounded-card border border-line bg-surface-2 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-extrabold text-accent-text">
          <StickyNote className="h-3.5 w-3.5 text-main-text" />
          <span>メモ{memos.length > 0 ? `（${memos.length}件）` : ""}</span>
        </p>
        {canWrite && !adding && (
          <button
            type="button"
            onClick={() => {
              setAdding(true);
              setError("");
            }}
            className="flex min-h-[44px] items-center gap-1 rounded-control border-2 border-main bg-surface px-3 text-xs font-extrabold text-main-text transition-opacity duration-100 active:opacity-80"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>メモを追加</span>
          </button>
        )}
      </div>

      {canWrite && adding && (
        <div className="gurupo-toast-pop space-y-2">
          <textarea
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError("");
            }}
            rows={3}
            maxLength={MEMO_MAX_LENGTH}
            aria-label="メモ本文"
            placeholder="担当者名、行ったときの様子、次に行く人への注意など"
            className="w-full rounded-control border-2 border-line-strong bg-surface px-3 py-2 text-sm font-medium text-ink focus:border-main focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-sub tabular-nums">
              {draft.length} / {MEMO_MAX_LENGTH}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setAdding(false);
                  setDraft("");
                  setError("");
                }}
                className="min-h-[44px] rounded-control border-2 border-line-strong bg-surface px-4 text-xs font-extrabold text-ink active:opacity-80"
              >
                キャンセル
              </button>
              <button
                type="button"
                disabled={busy || !draft.trim() || atLimit}
                onClick={() => void save()}
                className="min-h-[44px] rounded-control bg-main px-5 text-xs font-extrabold text-on-main active:opacity-80 disabled:bg-surface disabled:text-sub disabled:border disabled:border-line"
              >
                {busy ? "保存中..." : "保存する"}
              </button>
            </div>
          </div>
          {atLimit && (
            <p className="text-[11px] font-extrabold text-warning-text">
              この店舗のメモは{MEMO_MAX_COUNT}件までです。古いメモを消すと追加できます。
            </p>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-center gap-1.5 rounded-control bg-error-soft px-3 py-2 text-xs font-extrabold text-error-text">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {latest ? renderItem(latest, !showAll) : null}
      {showAll && rest.map((m) => renderItem(m, false))}
      {rest.length > 0 && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((v) => !v)}
          className="flex min-h-[44px] w-full items-center justify-center gap-1 rounded-control border border-line bg-surface text-xs font-extrabold text-ink active:opacity-80"
        >
          <span>{showAll ? "これまでのメモを閉じる" : `これまでのメモを見る（${rest.length}件）`}</span>
          {showAll ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      )}

      {legacyNote && (
        <div className="rounded-control border border-dashed border-line-strong bg-surface px-3 py-2">
          <p className="text-[11px] font-extrabold text-sub">登録時の備考（旧・読み取り専用）</p>
          <p className="mt-0.5 whitespace-pre-line break-words text-xs font-medium text-ink">{legacyNote}</p>
        </div>
      )}

      {!latest && !legacyNote && !adding && (
        <p className="text-[11px] font-bold text-sub">
          {canWrite ? "まだメモはありません。店の様子や担当者名を残せます。" : "まだメモはありません。"}
        </p>
      )}
    </section>
  );
}

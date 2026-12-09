import { useCallback, useEffect, useState } from "react";
import { Pencil, Send, Trash2 } from "lucide-react";
import {
  TALK_MAX,
  addTalk,
  deleteTalk,
  fetchTalks,
  isPermissionError,
  loadTalkMe,
  normalizeTalkText,
  updateTalk,
  type TalkMe,
  type TrainingTalk,
} from "../services/trainingTalks";

const SHOW_FIRST = 5;

type Status = "loading" | "ready" | "unavailable" | "error";

function formatDay(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * 成約トーク欄（カンペ・勉強のレッスン共通）。演出は付けない。
 * 読み込みは画面を出したあとに行う（カンペを開く速さを落とさない）。
 */
export function TrainingTalks({
  productId,
  headingId,
  hideHeading = false,
}: {
  productId: string;
  headingId: string;
  /** 見出しを外側（開閉ボタン）で出している場合は、読み上げ用だけにする */
  hideHeading?: boolean;
}) {
  const [status, setStatus] = useState<Status>("loading");
  const [talks, setTalks] = useState<TrainingTalk[]>([]);
  const [me, setMe] = useState<TalkMe | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [list, who] = await Promise.all([fetchTalks(productId), loadTalkMe()]);
      setTalks(list);
      setMe(who);
      setStatus("ready");
    } catch (e) {
      setStatus(isPermissionError(e) ? "unavailable" : "error");
    }
  }, [productId]);

  useEffect(() => {
    void load();
  }, [load]);

  const fail = (e: unknown, what: string) => {
    setMessage(isPermissionError(e) ? `${what}できませんでした（権限がありません）` : `${what}できませんでした。通信を確かめてください`);
  };

  const submit = async () => {
    const text = normalizeTalkText(draft);
    if (!text || !me || busy) return;
    if (!me.name) {
      setMessage("アカウントに名前が無いため残せません");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const added = await addTalk(productId, text, me);
      setTalks((prev) => [added, ...prev]);
      setDraft("");
      setMessage("残しました");
    } catch (e) {
      fail(e, "残せ");
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (t: TrainingTalk) => {
    const text = normalizeTalkText(editText);
    if (!text || busy) return;
    if (text === t.text) {
      setEditingId(null);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await updateTalk(t.id, text);
      setTalks((prev) => prev.map((x) => (x.id === t.id ? { ...x, text, updatedAtMs: Date.now() } : x)));
      setEditingId(null);
      setMessage("直しました");
    } catch (e) {
      fail(e, "直せ");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (t: TrainingTalk) => {
    if (busy || !window.confirm("この成約トークを消しますか？")) return;
    setBusy(true);
    setMessage(null);
    try {
      await deleteTalk(t.id);
      setTalks((prev) => prev.filter((x) => x.id !== t.id));
      if (editingId === t.id) setEditingId(null);
      setMessage("消しました");
    } catch (e) {
      fail(e, "消せ");
    } finally {
      setBusy(false);
    }
  };

  const visible = showAll ? talks : talks.slice(0, SHOW_FIRST);
  const rest = talks.length - visible.length;
  const draftLen = normalizeTalkText(draft).length;

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className={hideHeading ? "sr-only" : "mb-1.5 text-[13px] font-bold text-[#B0431D]"}>
        成約トーク（この言い方で決まった）
      </h3>

      {status === "loading" && <p className="text-sm text-sub">読み込み中…</p>}
      {status === "unavailable" && (
        <p className="rounded-control bg-surface-2 px-3 py-2 text-sm text-sub">成約トークはまだ使えません（準備中）</p>
      )}
      {status === "error" && (
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-sm text-sub">読み込めませんでした</p>
          <button
            type="button"
            onClick={() => void load()}
            className={`min-h-[44px] shrink-0 rounded-control border border-line bg-surface px-3 text-sm font-semibold text-[#5B3A29] ${focusRing}`}
          >
            もう一度
          </button>
        </div>
      )}

      {status === "ready" && (
        <>
          {talks.length === 0 ? (
            <p className="text-sm text-sub">まだありません。決まった言い方を最初に残してください</p>
          ) : (
            <ul className="space-y-1.5">
              {visible.map((t) => {
                const mine = me?.uid === t.authorUid;
                const canDelete = mine || me?.isLeader === true;
                const editing = editingId === t.id;
                return (
                  <li key={t.id} className="rounded-control border border-line bg-surface px-3 py-2">
                    {editing ? (
                      <div className="space-y-1.5">
                        <label className="sr-only" htmlFor={`talk-edit-${t.id}`}>
                          成約トークを直す
                        </label>
                        <textarea
                          id={`talk-edit-${t.id}`}
                          value={editText}
                          maxLength={TALK_MAX}
                          rows={2}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full resize-none rounded-control border border-line-strong bg-surface px-2.5 py-2 text-[16px] leading-snug text-ink"
                        />
                        <div className="flex items-center gap-2">
                          <span className="min-w-0 flex-1 text-xs text-sub">
                            {normalizeTalkText(editText).length}/{TALK_MAX}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className={`min-h-[44px] rounded-control border border-line px-3 text-sm font-semibold text-sub ${focusRing}`}
                          >
                            やめる
                          </button>
                          <button
                            type="button"
                            disabled={busy || !normalizeTalkText(editText)}
                            onClick={() => void saveEdit(t)}
                            className={`min-h-[44px] rounded-control bg-[#5B3A29] px-4 text-sm font-bold text-white disabled:opacity-50 ${focusRing}`}
                          >
                            保存
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-[14px] leading-snug text-ink">{t.text}</p>
                        <div className={`flex items-center gap-1 ${mine || canDelete ? "-mb-1.5 -mr-1.5" : "mt-1"}`}>
                          <p className="min-w-0 flex-1 truncate text-xs text-sub">
                            {t.authorName || "メンバー"}・{formatDay(t.createdAtMs)}
                            {t.updatedAtMs ? "（直しました）" : ""}
                          </p>
                          {mine && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setEditingId(t.id);
                                setEditText(t.text);
                                setMessage(null);
                              }}
                              aria-label="この成約トークを直す"
                              className={`flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-control px-2 text-xs font-semibold text-[#5B3A29] hover:bg-surface-2 disabled:opacity-50 ${focusRing}`}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                              直す
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void remove(t)}
                              aria-label="この成約トークを消す"
                              className={`flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-control px-2 text-xs font-semibold text-sub hover:bg-surface-2 disabled:opacity-50 ${focusRing}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              消す
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {rest > 0 && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className={`mt-1.5 min-h-[44px] w-full rounded-control border border-line bg-surface text-sm font-semibold text-[#5B3A29] ${focusRing}`}
            >
              もっと見る（あと{rest}件）
            </button>
          )}

          {me ? (
            <form
              className="mt-2 flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <div className="min-w-0 flex-1">
                <label className="sr-only" htmlFor={`${headingId}-input`}>
                  この言い方で決まった（{TALK_MAX}字まで）
                </label>
                <input
                  id={`${headingId}-input`}
                  type="text"
                  value={draft}
                  maxLength={TALK_MAX}
                  enterKeyHint="send"
                  placeholder="この言い方で決まった…"
                  onChange={(e) => setDraft(e.target.value)}
                  className="h-11 w-full rounded-control border border-line-strong bg-surface px-3 text-[16px] text-ink placeholder:text-sub"
                />
                <p className="mt-0.5 text-right text-[11px] text-sub">
                  {draftLen}/{TALK_MAX}
                </p>
              </div>
              <button
                type="submit"
                disabled={busy || draftLen === 0}
                className={`mb-[18px] flex h-11 shrink-0 items-center gap-1 rounded-control bg-[#B0431D] px-4 text-sm font-bold text-white disabled:opacity-50 ${focusRing}`}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                残す
              </button>
            </form>
          ) : null}

          {message && (
            <p role="status" className="mt-1 text-xs font-semibold text-[#5B3A29]">
              {message}
            </p>
          )}
        </>
      )}
    </section>
  );
}

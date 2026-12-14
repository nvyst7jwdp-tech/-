import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, MessageCircleQuestion, RotateCcw, Send, Sparkles } from "lucide-react";
import { PRODUCT_GENRES, PRODUCT_MASTER } from "../data/productMaster";
import { getAskContext } from "../data/askAiMaterial";
import { questionChips, type AskMessage } from "../lib/askAi";
import { askAi } from "../services/geminiAskService";
import { Q_CARD, QDecor, qPill } from "./QDecor";

/**
 * AIタブ「AIに聞く」：研修の資料をもとに、商材や営業の質問に答える（Gemini の無料枠・文章だけ）。
 * 商材を選ぶと、その商材の資料を渡して答えさせ、その商材の質問の札を先に出す。
 * 研修カンペの「AIに聞く」から開くと、その商材を選んだ状態で開く。会話は端末にも残さない。
 */

const MAIN_BTN =
  "motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const TAP = "transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const SUB_BTN = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-[14px] text-ink active:bg-surface-2 ${TAP}`;

/** 研修カンペからの依頼のうち、もう受けたもの（タブを行き来しても同じ依頼を2回受けない） */
let handledAskRequest = 0;

export default function AskAiScreen({
  geminiApiKey,
  openRequest,
}: {
  geminiApiKey?: string;
  /** 研修カンペの「AIに聞く」：その商材を選んだ状態で開く */
  openRequest?: { id: string; n: number } | null;
}) {
  const apiKey = geminiApiKey ?? import.meta.env.VITE_GEMINI_API_KEY ?? "";
  const [productId, setProductId] = useState<string>("");
  const [messages, setMessages] = useState<AskMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [partial, setPartial] = useState("");
  const [error, setError] = useState("");
  const [chipsOpen, setChipsOpen] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const product = useMemo(() => PRODUCT_MASTER.find((p) => p.id === productId) ?? null, [productId]);
  const chips = questionChips(product?.name);
  const grouped = useMemo(
    () =>
      PRODUCT_GENRES.map((g) => ({ genre: g, items: PRODUCT_MASTER.filter((p) => p.genre === g) })).filter(
        (g) => g.items.length > 0
      ),
    []
  );

  // 研修カンペからの依頼：その商材を選び、会話を新しくする
  useEffect(() => {
    if (!openRequest || openRequest.n === handledAskRequest) return;
    handledAskRequest = openRequest.n;
    if (!PRODUCT_MASTER.some((p) => p.id === openRequest.id)) return;
    setProductId(openRequest.id);
    setMessages([]);
    setError("");
    setChipsOpen(true);
  }, [openRequest]);

  useEffect(() => {
    if (messages.length > 0 || partial) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, partial]);

  const send = async (raw: string) => {
    const question = raw.trim();
    if (!question || busy) return;
    const history = messages;
    const next: AskMessage[] = [...history, { role: "user", text: question }];
    setMessages(next);
    setDraft("");
    setError("");
    setBusy(true);
    setPartial("");
    setChipsOpen(false);
    try {
      const answer = await askAi({
        question,
        history,
        context: productId ? getAskContext(productId) : undefined,
        geminiApiKey: apiKey,
        onPartial: setPartial,
      });
      setMessages([...next, { role: "ai", text: answer }]);
    } catch (e) {
      setMessages(history);
      setDraft(question);
      setError(e instanceof Error ? e.message : "返事を作れませんでした。");
    } finally {
      setPartial("");
      setBusy(false);
    }
  };

  const reset = () => {
    setMessages([]);
    setError("");
    setDraft("");
    setChipsOpen(false);
  };

  const chipList = (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <button
          key={c}
          type="button"
          disabled={busy}
          onClick={() => void send(c)}
          className={`min-h-11 rounded-control bg-surface px-3 py-2 text-left text-[14px] leading-snug text-ink shadow-card active:bg-surface-2 disabled:opacity-60 ${TAP}`}
        >
          {c}
        </button>
      ))}
    </div>
  );

  const hasTalk = messages.length > 0 || busy;

  return (
    <div className="flex min-h-[calc(var(--gurupo-app-h,100dvh)-96px)] w-full flex-col lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-stretch lg:gap-4">
      {/* 左（スマホは上）：見出し・商材・質問の札 */}
      <div className="flex flex-col gap-3 lg:sticky lg:top-0 lg:self-start">
        <section className={`${Q_CARD} p-4 md:p-5`}>
          <QDecor tone="accent" icon={Sparkles} />
          <div className="flex items-start justify-between gap-2">
            <span className={qPill("accent")}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              AI
            </span>
            {hasTalk && (
              <button type="button" onClick={reset} disabled={busy} className={`${SUB_BTN} disabled:opacity-60`}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                新しく聞く
              </button>
            )}
          </div>
          <h1 className="mt-2 text-[20px] font-semibold text-ink md:text-[22px]">AIに聞く</h1>
          <p className="mt-1 text-[14px] leading-[1.6] text-sub">研修の資料をもとに、商材や営業の質問に答えます。</p>

          <label className="mt-3 block">
            <span className="text-[13px] text-sub">商材でしぼる</span>
            <span className="relative mt-1 block">
              <select
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  setChipsOpen(true);
                }}
                disabled={busy}
                className="min-h-11 w-full appearance-none rounded-control border border-line bg-surface py-2 pl-3 pr-9 text-[15px] text-ink disabled:opacity-60"
              >
                <option value="">しぼらない（営業全般）</option>
                {grouped.map((g) => (
                  <optgroup key={g.genre} label={g.genre}>
                    {g.items.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sub" aria-hidden="true" />
            </span>
          </label>
        </section>

        {/* 質問の札：iPad横・PC はいつも出す。スマホ・iPad縦は会話が始まったら「質問の札」で開く */}
        <section className={`${hasTalk && !chipsOpen ? "hidden lg:block" : ""}`} aria-label="質問の札">
          <h2 className="mb-2 flex items-center gap-1.5 text-[14px] text-sub">
            <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
            {product ? `${product.name}の質問` : "よくある質問"}
          </h2>
          {chipList}
        </section>
        {hasTalk && !chipsOpen && (
          <button type="button" onClick={() => setChipsOpen(true)} className={`${SUB_BTN} self-start lg:hidden`}>
            <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
            質問の札を出す
          </button>
        )}
      </div>

      {/* 右（スマホは下）：会話と入力 */}
      <div className="mt-3 flex min-h-0 flex-1 flex-col lg:mt-0">
        <div className="flex flex-1 flex-col gap-3" aria-live="polite">
          {!hasTalk && (
            <p className="hidden rounded-card bg-surface px-4 py-6 text-center text-[14px] leading-[1.7] text-sub shadow-card lg:block">
              左の札を押すか、下に質問を書いて送ってください。
            </p>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="max-w-[85%] self-end rounded-card bg-main-soft px-4 py-3 text-[15px] leading-[1.7] text-ink">
                {m.text}
              </div>
            ) : (
              <div key={i} className="max-w-[92%] self-start whitespace-pre-wrap rounded-card bg-surface px-4 py-3 text-[15px] leading-[1.75] text-ink shadow-card">
                {m.text}
              </div>
            )
          )}
          {busy && (
            <div className="max-w-[92%] self-start whitespace-pre-wrap rounded-card bg-surface px-4 py-3 text-[15px] leading-[1.75] text-ink shadow-card">
              {partial || <span className="gurupo-skeleton inline-block h-4 w-40 rounded" aria-label="考えています" />}
            </div>
          )}
          {error && (
            <p role="alert" className="self-start rounded-control bg-error-soft px-3 py-2 text-[14px] text-error-text">
              {error}
            </p>
          )}
        </div>

        <div className="sticky bottom-0 z-10 -mx-3 mt-3 bg-canvas/95 px-3 pb-1 pt-2 lg:mx-0 lg:px-0">
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={1}
              placeholder={product ? `${product.name}について質問する` : "質問を書く"}
              aria-label="質問"
              className="min-h-12 flex-1 resize-none rounded-control border border-line bg-surface px-3 py-3 text-[16px] leading-snug text-ink placeholder:text-sub"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="送る"
              className={`${MAIN_BTN} flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-main text-on-main disabled:bg-surface-2 disabled:text-sub`}
            >
              <Send className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
          <p className="mt-1.5 text-[12px] leading-snug text-sub">金額などは資料の確認日時点です。商談前に公式ページで確かめてください。</p>
        </div>
        {/* 入力欄の下まで送って、最後の返事が入力欄に隠れないようにする */}
        <div ref={endRef} />
      </div>
    </div>
  );
}

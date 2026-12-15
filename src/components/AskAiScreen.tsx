import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Check, ExternalLink, Globe, Plus, RotateCcw, Sparkles, X } from "lucide-react";
import { PRODUCT_GENRES, PRODUCT_MASTER } from "../data/productMaster";
import { SERVICE_NAMES } from "../data/serviceNames";
import { SERVICE_CATEGORIES } from "../data/trainingServices";
import { loadAskContext } from "../data/askAiMaterial";
import { questionChips, type AskMessage } from "../lib/askAi";
import { askAi, askWeb } from "../services/geminiAskService";
import { ModalPortal } from "./ModalPortal";

/**
 * AIタブ「AIに聞く」（A案：まっさら型。利用者が選んだ）。
 * 開くと大きな「何でも聞いてください。」とおすすめの質問の札、いちばん下に丸い入力欄だけ。
 * 商材は入力欄の上の小さな札で選ぶ（下から出る画面）。会話が始まると見出しは消えて会話だけになる。
 * 研修の資料をもとに Gemini の無料枠（文章だけ）で答える。会話は端末にも残さない。
 * 動きは .gurupo-card-stagger（札が順に浮かぶ）と .gurupo-sheet-rise（下から出る画面）だけ。
 */

const TAP =
  "transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const MAIN_BTN =
  "motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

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
  const [pickerOpen, setPickerOpen] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  // しぼっている商材（prod-*）か、その他サービス（まず基礎・サービス1つずつ）
  const product = useMemo(() => {
    if (!productId) return null;
    const p = PRODUCT_MASTER.find((x) => x.id === productId);
    if (p) return { id: p.id, name: p.name, kind: "商材" as const };
    const s = SERVICE_NAMES.find((x) => x.id === productId);
    return s ? { id: s.id, name: s.name, kind: "その他サービス" as const } : null;
  }, [productId]);
  const chips = questionChips(product?.name).slice(0, 4);

  // 研修カンペからの依頼：その商材を選び、会話を新しくする
  useEffect(() => {
    if (!openRequest || openRequest.n === handledAskRequest) return;
    handledAskRequest = openRequest.n;
    if (!PRODUCT_MASTER.some((p) => p.id === openRequest.id)) return;
    setProductId(openRequest.id);
    setMessages([]);
    setError("");
  }, [openRequest]);

  useEffect(() => {
    if (messages.length > 0 || partial)
      endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, partial]);

  // 商材を選んだら、くわしい資料を先に読み込んでおく（送ったときに待たせない）
  useEffect(() => {
    if (productId) void loadAskContext(productId).catch(() => undefined);
  }, [productId]);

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
    try {
      const context = productId ? await loadAskContext(productId) : undefined;
      const answer = await askAi({
        question,
        history,
        context,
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

  // 「ネットで調べる」：いちばん新しい質問を、Google 検索つきで調べ直す（出典つき）
  const lastQuestion = [...messages].reverse().find((m) => m.role === "user")?.text ?? "";
  const lastIsAi = messages.length > 0 && messages[messages.length - 1].role === "ai" && !messages[messages.length - 1].web;
  const searchWeb = async () => {
    if (!lastQuestion || busy) return;
    const history = messages;
    setError("");
    setBusy(true);
    setPartial("");
    try {
      const r = await askWeb({ question: lastQuestion, history, subject: product?.name, geminiApiKey: apiKey });
      setMessages([...history, { role: "ai", text: r.text, web: r.links }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ネットで調べられませんでした。");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setMessages([]);
    setError("");
    setDraft("");
  };

  const hasTalk = messages.length > 0 || busy;

  return (
    <div className="relative flex min-h-[calc(var(--gurupo-app-h,100dvh)-96px)] w-full flex-col">
      {!hasTalk ? (
        /* ---------- 開いたとき：見出しとおすすめの質問 ---------- */
        <div className="relative flex flex-1 flex-col overflow-hidden rounded-sheet">
          {/* 地のうすいにじみ（紫→オレンジ） */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,var(--color-accent-soft),transparent_60%),radial-gradient(ellipse_at_80%_70%,var(--color-main-soft),transparent_55%)] opacity-80"
          />
          <div className="relative flex flex-1 flex-col px-2 pt-6 md:px-4 md:pt-10">
            <h1 className="text-[26px] font-semibold leading-tight text-ink md:text-[32px]">
              何でも聞いてください。
            </h1>
            <p className="mt-2 text-[15px] leading-[1.6] text-sub">
              {product
                ? `${product.name}の研修の資料・公式で確かめたこと・ネットの評判などから答えます。`
                : "研修の資料から、商材・その他サービス・営業のことに答えます。資料にないことは「ネットで調べる」で探せます。"}
            </p>

            <div className="mt-auto pb-3 pt-8">
              <p className="mb-2 text-[14px] text-sub">おすすめの質問</p>
              <ul className="grid gap-2 lg:grid-cols-2">
                {chips.map((c, i) => (
                  <li
                    key={`${productId}-${c}`}
                    className="gurupo-card-stagger"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <button
                      type="button"
                      onClick={() => void send(c)}
                      className={`flex min-h-12 w-full items-center gap-2.5 rounded-card bg-surface px-4 py-2.5 text-left text-[15px] leading-snug text-ink shadow-card active:bg-surface-2 ${TAP}`}
                    >
                      <Sparkles
                        className="h-4 w-4 shrink-0 text-accent-text"
                        aria-hidden="true"
                      />
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* ---------- 会話 ---------- */
        <div className="flex flex-1 flex-col gap-4 pt-1" aria-live="polite">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={reset}
              disabled={busy}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[14px] text-ink active:bg-surface-2 disabled:opacity-60 ${TAP}`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              新しく聞く
            </button>
          </div>
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div
                key={i}
                className="max-w-[85%] self-end rounded-[20px] rounded-br-md bg-main-soft px-4 py-2.5 text-[15px] leading-[1.7] text-ink md:max-w-[70%]"
              >
                {m.text}
              </div>
            ) : (
              <AiAnswer key={i} text={m.text} web={m.web} />
            ),
          )}
          {!busy && lastIsAi && (
            <button
              type="button"
              onClick={() => void searchWeb()}
              className={`inline-flex min-h-11 items-center gap-1.5 self-start rounded-full border border-line bg-surface px-3.5 text-[14px] text-ink active:bg-surface-2 ${TAP}`}
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              ネットで調べる
            </button>
          )}
          {busy && <AiAnswer text={partial} waiting={!partial} />}
          {error && (
            <p
              role="alert"
              className="self-start rounded-control bg-error-soft px-3 py-2 text-[14px] text-error-text"
            >
              {error}
            </p>
          )}
        </div>
      )}

      {/* ---------- いちばん下：商材の札と丸い入力欄 ---------- */}
      <div className="sticky bottom-0 z-10 -mx-3 mt-3 bg-canvas/95 [@media(max-height:500px)]:static px-3 pb-1 pt-2">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {product ? (
            <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-accent-soft pl-3.5 text-[14px] text-accent-text">
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                disabled={busy}
                className={`min-h-11 ${TAP}`}
              >
                {product.kind}：{product.name}
              </button>
              <button
                type="button"
                onClick={() => setProductId("")}
                disabled={busy}
                aria-label="商材のしぼりこみを外す"
                className={`flex h-11 w-11 items-center justify-center rounded-full ${TAP}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              disabled={busy}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[14px] text-ink active:bg-surface-2 disabled:opacity-60 ${TAP}`}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              商材・サービスでしぼる
            </button>
          )}
        </div>
        <form
          className="flex items-end gap-2 rounded-[26px] border border-line bg-surface py-1.5 pl-4 pr-1.5 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            void send(draft);
          }}
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            placeholder={
              product ? `${product.name}について聞く` : "AIに聞いてみる"
            }
            aria-label="質問"
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-[16px] leading-snug text-ink outline-none placeholder:text-sub"
          />
          <button
            type="submit"
            disabled={busy || !draft.trim()}
            aria-label="送る"
            className={`${MAIN_BTN} flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-main text-on-main disabled:bg-surface-2 disabled:text-sub`}
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
        <p className="mt-1.5 text-center text-[12px] leading-snug text-sub">
          金額などは資料の確認日時点です。ネットの評判は参考です。商談前に公式ページで確かめてください。
        </p>
        {/* 入力欄の下まで送って、最後の返事が入力欄に隠れないようにする */}
        <div ref={endRef} />
      </div>

      {pickerOpen && (
        <ProductPicker
          value={productId}
          onPick={(id) => {
            setProductId(id);
            setPickerOpen(false);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}

/** AIの答え：吹き出しにせず、左に小さな印をつけた文章で出す */
function AiAnswer({
  text,
  waiting = false,
  web,
}: {
  text: string;
  waiting?: boolean;
  /** ネットで調べた答えのときの出典 */
  web?: { title: string; url: string }[];
}) {
  return (
    <div className="flex max-w-[92%] gap-2.5 self-start md:max-w-[80%]">
      <span
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft"
        aria-hidden="true"
      >
        <Sparkles className="h-4 w-4 text-accent-text" />
      </span>
      <div className="min-w-0 whitespace-pre-wrap pt-0.5 text-[15px] leading-[1.8] text-ink">
        {waiting ? (
          <span
            className="gurupo-skeleton inline-block h-4 w-40 rounded"
            aria-label="考えています"
          />
        ) : (
          <>
            {web && <span className="mb-1 block text-[12px] text-sub">ネットで調べた参考（公式以外も含む）</span>}
            {text}
            {web && web.length > 0 && (
              <ul className="mt-2 border-t border-line">
                {web.map((l) => (
                  <li key={l.url} className="border-b border-line">
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex min-h-11 items-center gap-2 text-[13px] leading-snug text-ink active:bg-surface-2 ${TAP}`}
                    >
                      <span className="min-w-0 flex-1 truncate">{l.title || l.url}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sub" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** 商材を選ぶ：下から出る画面（ジャンルごとに細い区切り線で並べる） */
function ProductPicker({
  value,
  onPick,
  onClose,
}: {
  value: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const grouped = useMemo(
    () =>
      PRODUCT_GENRES.map((g) => ({
        genre: g,
        items: PRODUCT_MASTER.filter((p) => p.genre === g),
      })).filter((g) => g.items.length > 0),
    [],
  );
  // その他サービス：分野ごとに「まず基礎」→サービス1つずつ
  const services = useMemo(
    () =>
      SERVICE_CATEGORIES.map((c) => ({
        genre: c,
        items: [...SERVICE_NAMES.filter((x) => x.category === c && x.kind === "basic"), ...SERVICE_NAMES.filter((x) => x.category === c && x.kind === "item")],
      })).filter((g) => g.items.length > 0),
    [],
  );
  const [tab, setTab] = useState<"product" | "service">(() => (SERVICE_NAMES.some((x) => x.id === value) ? "service" : "product"));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const row = (id: string, label: string, basic = false) => (
    <li key={id || "all"}>
      <button
        type="button"
        onClick={() => onPick(id)}
        aria-pressed={value === id}
        className={`flex min-h-12 w-full items-center gap-2 px-1 text-left text-[15px] active:bg-surface-2 ${TAP} ${
          value === id ? "font-semibold text-main-text" : "text-ink"
        }`}
      >
        <span className="min-w-0 flex-1">
          {basic && <span className="mr-1.5 text-[12px] text-sub">基礎</span>}
          {label}
        </span>
        {value === id && (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
      </button>
    </li>
  );
  return (
    <ModalPortal>
      <div
        className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="商材・サービスでしぼる"
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface shadow-raised md:max-w-2xl"
      >
        <div className="shrink-0 px-4 pt-2">
          <div className="mx-auto mb-1 h-1.5 w-12 rounded-full bg-line-strong/60" />
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-ink">商材・サービスでしぼる</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="閉じる"
              className={`flex h-11 w-11 items-center justify-center rounded-full ${TAP}`}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(env(safe-area-inset-bottom),16px)]">
          <ul className="divide-y divide-line">
            {row("", "しぼらない（営業全般）")}
          </ul>
          <div role="tablist" aria-label="しぼる種類" className="mt-3 grid grid-cols-2 gap-1 rounded-full border border-line p-1">
            {(
              [
                ["product", "商材（勉強）"],
                ["service", "その他サービス"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`min-h-11 rounded-full text-[14px] ${TAP} ${tab === k ? "bg-main-soft font-semibold text-main-text" : "text-ink active:bg-surface-2"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="md:columns-2 md:gap-6">
            {tab === "product"
              ? grouped.map((g) => (
                  <div key={g.genre} className="break-inside-avoid pt-3">
                    <h3 className="text-[13px] text-sub">{g.genre}</h3>
                    <ul className="divide-y divide-line">
                      {g.items.map((p) => row(p.id, p.name))}
                    </ul>
                  </div>
                ))
              : services.map((g) => (
                  <div key={g.genre} className="break-inside-avoid pt-3">
                    <h3 className="text-[13px] text-sub">{g.genre}</h3>
                    <ul className="divide-y divide-line">
                      {g.items.map((x) => row(x.id, x.name, x.kind === "basic"))}
                    </ul>
                  </div>
                ))}
          </div>
        </div>
      </section>
    </ModalPortal>
  );
}

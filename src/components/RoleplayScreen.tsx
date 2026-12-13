import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Mic, MicOff, RotateCcw, Send, Speech, Volume2, VolumeX } from "lucide-react";
import { PRODUCT_GENRES, PRODUCT_MASTER, type ProductGenre } from "../data/productMaster";
import {
  MAX_REP_TURNS,
  ROLEPLAY_PERSONAS,
  getPersona,
  repTurnsLeft,
  speechTextOf,
  type RoleplayFeedback,
  type RoleplayMessage,
} from "../lib/roleplay";
import {
  canListen,
  canSpeak,
  listenErrorMessage,
  speak,
  startListening,
  stopSpeaking,
  unlockSpeech,
  type Listener,
} from "../lib/speech";
import { generateOwnerReply, generateRoleplayFeedback } from "../services/geminiRoleplayService";
import { Q_CARD, QDecor, qPill } from "./QDecor";

type Phase = "setup" | "talk" | "result";

const MAIN_BTN =
  "motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const CHOICE_BASE =
  "min-h-11 rounded-control px-3 text-left text-[14px] transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const choiceClass = (on: boolean) =>
  `${CHOICE_BASE} ${on ? "bg-main-soft font-semibold text-main-text" : "bg-surface text-ink shadow-card"}`;

/**
 * ロープレ：お店の人役とやりとりして練習する。
 * 相手の返事は Gemini（無料枠）の文章。読み上げと音声入力は端末の機能で、料金はかからない。
 */
export default function RoleplayScreen({ geminiApiKey }: { geminiApiKey?: string }) {
  const apiKey = geminiApiKey ?? import.meta.env.VITE_GEMINI_API_KEY ?? "";
  const [phase, setPhase] = useState<Phase>("setup");
  const [genre, setGenre] = useState<ProductGenre>(PRODUCT_GENRES[0]);
  const [productId, setProductId] = useState<string>("");
  const [personaId, setPersonaId] = useState<string>(ROLEPLAY_PERSONAS[0].id);
  const [voiceOn, setVoiceOn] = useState<boolean>(() => canSpeak());
  const [history, setHistory] = useState<RoleplayMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState<RoleplayFeedback | null>(null);
  const listenerRef = useRef<Listener | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const persona = getPersona(personaId);
  const genreProducts = useMemo(() => PRODUCT_MASTER.filter((p) => p.genre === genre), [genre]);
  const product = PRODUCT_MASTER.find((p) => p.id === productId) ?? null;
  const productInfo = product
    ? { name: product.name, summary: product.summary, targetFit: product.targetFit }
    : null;
  const turnsLeft = repTurnsLeft(history);

  // 画面を離れたら、読み上げと音声入力を止める
  useEffect(
    () => () => {
      stopSpeaking();
      listenerRef.current?.stop();
    },
    []
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [history, busy, phase]);

  const say = useCallback(
    (text: string) => {
      if (voiceOn) speak(speechTextOf(text));
    },
    [voiceOn]
  );

  const stopListen = useCallback(() => {
    listenerRef.current?.stop();
    listenerRef.current = null;
    setListening(false);
  }, []);

  const start = () => {
    if (!productInfo) return;
    unlockSpeech(); // 押した操作の中で読み上げを使えるようにする
    setError("");
    setFeedback(null);
    setDraft("");
    setHistory([{ role: "owner", text: persona.opening }]);
    setPhase("talk");
    if (voiceOn) speak(speechTextOf(persona.opening));
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || busy || !productInfo || turnsLeft <= 0) return;
    stopListen();
    stopSpeaking();
    setError("");
    const next: RoleplayMessage[] = [...history, { role: "rep", text }];
    setHistory(next);
    setDraft("");
    // 最後の1回は返事を作らず、そのままフィードバックへ（AI の呼び出しを増やさない）
    if (repTurnsLeft(next) <= 0) {
      void finish(next);
      return;
    }
    setBusy(true);
    try {
      const reply = await generateOwnerReply({ product: productInfo, persona, history: next, geminiApiKey: apiKey });
      setHistory([...next, { role: "owner", text: reply }]);
      say(reply);
    } catch (e) {
      setError(e instanceof Error ? e.message : "返事を作れませんでした。");
      // 送った言葉を入力欄に戻して、そのまま再送できるようにする
      setHistory(history);
      setDraft(text);
    } finally {
      setBusy(false);
    }
  };

  const finish = async (h: RoleplayMessage[] = history) => {
    if (!productInfo) return;
    stopListen();
    stopSpeaking();
    setError("");
    setPhase("result");
    setFeedback(null);
    if (!h.some((m) => m.role === "rep")) {
      setFeedback({ good: [], improve: ["まず、用件を一言で伝えてみましょう。"], nextLine: "" });
      return;
    }
    setBusy(true);
    try {
      setFeedback(await generateRoleplayFeedback({ product: productInfo, persona, history: h, geminiApiKey: apiKey }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "フィードバックを作れませんでした。");
    } finally {
      setBusy(false);
    }
  };

  const toggleListen = () => {
    if (listening) {
      stopListen();
      return;
    }
    stopSpeaking();
    setError("");
    const base = draft.trim();
    const l = startListening({
      onText: (t) => setDraft(base ? `${base} ${t}` : t),
      onEnd: () => {
        listenerRef.current = null;
        setListening(false);
      },
      onError: (code) => {
        setError(listenErrorMessage(code));
        listenerRef.current = null;
        setListening(false);
      },
    });
    listenerRef.current = l;
    setListening(l !== null);
  };

  const backToSetup = () => {
    stopListen();
    stopSpeaking();
    setPhase("setup");
    setHistory([]);
    setFeedback(null);
    setError("");
    setDraft("");
  };

  /* ---------------- 設定 ---------------- */
  if (phase === "setup") {
    return (
      <div className="flex min-h-full w-full flex-col">
        <section className={`${Q_CARD} p-4 md:p-6`}>
          <QDecor tone="main" icon={Speech} />
          <span className={qPill("main")}>
            <Speech className="h-3.5 w-3.5" aria-hidden="true" />
            ロープレ
          </span>
          <h1 className="mt-2 text-[18px] font-semibold text-ink md:text-[22px]">お店の人と話す練習</h1>
          <p className="mt-1 text-[13px] leading-[1.6] text-sub md:text-[14.5px]">
            相手役のAIがお店の人になって返事をします。1回に話せるのは{MAX_REP_TURNS}回までで、終わると良かった点と直すところが出ます。
          </p>
        </section>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <section className={`${Q_CARD} p-4`}>
            <h2 className="text-[15px] font-semibold text-ink">1. 商材を選ぶ</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRODUCT_GENRES.filter((g) => PRODUCT_MASTER.some((p) => p.genre === g)).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenre(g)}
                  aria-pressed={genre === g}
                  className={`${choiceClass(genre === g)} shrink-0 whitespace-nowrap text-center`}
                >
                  {g}
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 xl:grid-cols-3">
              {genreProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProductId(p.id)}
                  aria-pressed={productId === p.id}
                  className={choiceClass(productId === p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </section>

          <section className={`${Q_CARD} p-4`}>
            <h2 className="text-[15px] font-semibold text-ink">2. 相手のタイプを選ぶ</h2>
            <div className="mt-2 grid gap-2">
              {ROLEPLAY_PERSONAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPersonaId(p.id)}
                  aria-pressed={personaId === p.id}
                  className={`${choiceClass(personaId === p.id)} py-2`}
                >
                  <span className="block">{p.label}</span>
                  <span className="block text-[12.5px] font-normal text-sub">{p.hint}</span>
                </button>
              ))}
            </div>

            <h2 className="mt-4 text-[15px] font-semibold text-ink">3. 声の設定</h2>
            <div className="mt-2 grid gap-2">
              <button
                type="button"
                disabled={!canSpeak()}
                onClick={() => setVoiceOn((v) => !v)}
                aria-pressed={voiceOn}
                className={`${choiceClass(voiceOn)} flex items-center gap-2 disabled:text-sub disabled:opacity-60`}
              >
                {voiceOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
                相手の返事を読み上げる{canSpeak() ? "" : "（この端末では使えません）"}
              </button>
              <p className="text-[12.5px] leading-[1.55] text-sub">
                読み上げと音声入力は端末の機能で、料金はかかりません。音声入力が動かないときは、キーボードのマイクで話して入れてください。
              </p>
            </div>
          </section>
        </div>

        <div className="sticky -bottom-4 z-20 -mx-3 mt-auto bg-canvas px-3 pb-5 pt-3">
          <button
            type="button"
            disabled={!productInfo}
            onClick={start}
            className={`${MAIN_BTN} mx-auto flex min-h-12 w-full max-w-md items-center justify-center gap-2 rounded-control bg-main px-4 text-[15px] font-semibold text-on-main disabled:bg-surface-2 disabled:text-sub`}
          >
            <Speech className="h-5 w-5" aria-hidden="true" />
            {productInfo ? `${productInfo.name}で、はじめる` : "商材を選んでください"}
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- 結果 ---------------- */
  if (phase === "result") {
    return (
      <div className="flex min-h-full w-full flex-col">
        <section className={`${Q_CARD} p-4 md:p-6`}>
          <QDecor tone="progress" icon={Speech} />
          <span className={qPill("progress")}>フィードバック</span>
          <h1 className="mt-2 text-[18px] font-semibold text-ink md:text-[22px]">
            {productInfo?.name}・{persona.label}
          </h1>

          {busy && !feedback && (
            <div className="mt-3 space-y-2" aria-live="polite">
              <div className="gurupo-skeleton h-4 w-3/4 rounded-badge" />
              <div className="gurupo-skeleton h-4 w-2/3 rounded-badge" />
              <p className="text-[13px] text-sub">見直しています…</p>
            </div>
          )}

          {error && !feedback && (
            <div className="mt-3">
              <p role="alert" className="text-[13.5px] leading-[1.6] text-error-text">
                {error}
              </p>
              <button
                type="button"
                onClick={() => void finish()}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-control bg-surface px-3 text-[14px] text-ink shadow-card"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                もう一度つくる
              </button>
            </div>
          )}

          {feedback && (
            <div className="mt-3 divide-y divide-line lg:grid lg:grid-cols-3 lg:gap-6 lg:divide-y-0">
              {feedback.good.length > 0 && (
                <div className="py-3">
                  <h2 className="text-[14px] font-semibold text-contract-text">良かったところ</h2>
                  <ul className="mt-1.5 space-y-1.5 text-[14px] leading-[1.6] text-ink">
                    {feedback.good.map((g, i) => (
                      <li key={i}>・{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {feedback.improve.length > 0 && (
                <div className="py-3">
                  <h2 className="text-[14px] font-semibold text-warning-text">次に直すところ</h2>
                  <ul className="mt-1.5 space-y-1.5 text-[14px] leading-[1.6] text-ink">
                    {feedback.improve.map((g, i) => (
                      <li key={i}>・{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {feedback.nextLine && (
                <div className="py-3">
                  <h2 className="text-[14px] font-semibold text-main-text">こう言うと伝わりやすい</h2>
                  <p className="mt-1.5 rounded-control bg-main-soft px-3 py-2.5 text-[14px] leading-[1.7] text-ink">
                    {feedback.nextLine}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        <div className="sticky -bottom-4 z-20 -mx-3 mt-auto bg-canvas px-3 pb-5 pt-3">
          <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
            <button
              type="button"
              onClick={backToSetup}
              className="flex min-h-12 items-center justify-center rounded-control bg-surface px-3 text-[14px] text-ink shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              設定にもどる
            </button>
            <button
              type="button"
              onClick={start}
              className={`${MAIN_BTN} flex min-h-12 items-center justify-center gap-1.5 rounded-control bg-main px-3 text-[14px] font-semibold text-on-main`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              もう一度やる
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 会話 ---------------- */
  const micOk = canListen();
  return (
    <div className="flex min-h-full w-full flex-col">
      <section className={`${Q_CARD} flex items-center justify-between gap-2 px-4 py-3`}>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-ink">{productInfo?.name}</p>
          <p className="text-[12.5px] text-sub">
            {persona.label}・あと{turnsLeft}回
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={!canSpeak()}
            onClick={() => {
              if (voiceOn) stopSpeaking();
              setVoiceOn((v) => !v);
            }}
            aria-pressed={voiceOn}
            aria-label={voiceOn ? "読み上げを止める" : "読み上げを使う"}
            className="flex h-11 w-11 items-center justify-center rounded-control bg-surface text-sub shadow-card transition-none [-webkit-tap-highlight-color:transparent] disabled:opacity-50"
          >
            {voiceOn ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => void finish()}
            className="min-h-11 rounded-control bg-surface px-3 text-[14px] text-ink shadow-card transition-none [-webkit-tap-highlight-color:transparent]"
          >
            終わる
          </button>
        </div>
      </section>

      <ul className="mt-3 space-y-2.5" aria-live="polite">
        {history.map((m, i) => (
          <li
            key={i}
            className={`gurupo-card-stagger flex ${m.role === "rep" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-card px-3.5 py-2.5 text-[14.5px] leading-[1.65] md:max-w-[70%] lg:max-w-[60%] ${
                m.role === "rep" ? "bg-main-soft text-ink" : "bg-surface text-ink shadow-card"
              }`}
            >
              <span className="mb-0.5 block text-[11.5px] text-sub">{m.role === "rep" ? "あなた" : persona.label}</span>
              {m.text}
              {m.role === "owner" && canSpeak() && (
                <button
                  type="button"
                  onClick={() => speak(speechTextOf(m.text))}
                  aria-label="もう一度聞く"
                  className="-my-2.5 -mr-2 ml-0.5 inline-flex h-11 w-11 items-center justify-center rounded-full align-middle text-sub transition-none [-webkit-tap-highlight-color:transparent]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </li>
        ))}
        {busy && (
          <li className="flex justify-start">
            <div className="rounded-card bg-surface px-3.5 py-2.5 text-[13.5px] text-sub shadow-card">考えています…</div>
          </li>
        )}
      </ul>

      <div className="sticky -bottom-4 z-20 -mx-3 mt-auto bg-canvas px-3 pb-5 pt-3">
        {error && (
          <p role="alert" className="mb-1.5 text-[13px] leading-[1.55] text-error-text">
            {error}
          </p>
        )}
        {turnsLeft <= 0 ? (
          <button
            type="button"
            onClick={() => void finish()}
            className={`${MAIN_BTN} mx-auto flex min-h-12 w-full max-w-md items-center justify-center rounded-control bg-main text-[15px] font-semibold text-on-main`}
          >
            フィードバックを見る
          </button>
        ) : (
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder={listening ? "話してください…" : "ここに入力、またはマイクで話す"}
              aria-label="あなたの返事"
              className="min-h-12 flex-1 resize-none rounded-control bg-surface px-3 py-2.5 text-[15px] leading-[1.5] text-ink shadow-card outline-none placeholder:text-sub focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            />
            <button
              type="button"
              onClick={toggleListen}
              disabled={!micOk}
              aria-pressed={listening}
              aria-label={micOk ? (listening ? "音声入力を止める" : "音声入力を始める") : "この端末では音声入力が使えません"}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-control transition-none [-webkit-tap-highlight-color:transparent] disabled:opacity-40 ${
                listening ? "bg-main-soft text-main-text" : "bg-surface text-ink shadow-card"
              }`}
            >
              {micOk ? <Mic className="h-5 w-5" aria-hidden="true" /> : <MicOff className="h-5 w-5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => void send()}
              disabled={busy || !draft.trim()}
              aria-label="送る"
              className={`${MAIN_BTN} flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-main text-on-main disabled:bg-surface-2 disabled:text-sub`}
            >
              <Send className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
        {!micOk && turnsLeft > 0 && (
          <p className="mt-1 text-[12px] text-sub">この端末では音声入力ボタンが使えません。キーボードのマイクで話して入れてください。</p>
        )}
      </div>
      <div ref={endRef} />
    </div>
  );
}

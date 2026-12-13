import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronRight, Mic, MicOff, RotateCcw, Send, Shuffle, Speech, Volume2, VolumeX, X } from "lucide-react";
import { PRODUCT_MASTER, type ProductMasterItem } from "../data/productMaster";
import { getRoleplayTrainingPack } from "../data/roleplayTrainingData";
import {
  AUTO,
  OWNER_ISSUES,
  PROFILE_FIELDS,
  ROLEPLAY_CHECKS,
  ROLEPLAY_SCENES,
  ROLEPLAY_STEPS,
  checksYes,
  getScene,
  stepLabel,
  allAutoPicks,
  checksIssue,
  pickOwnerSamples,
  getStep,
  issueOf,
  profileSummary,
  randomPicks,
  resolveProfile,
  speechTextOf,
  stepOpening,
  splitSpeakable,
  voiceStyleOf,
  stepsOf,
  type OwnerProfile,
  type ProfilePicks,
  type RoleplayFeedback,
  type RoleplayIssue,
  type RoleplayMessage,
  type RoleplayMode,
  type RoleplayScene,
  type RoleplayStepId,
  type TalkSource,
} from "../lib/roleplay";
import {
  canListen,
  canSpeak,
  listenErrorMessage,
  speak,
  speakQueued,
  startListening,
  stopSpeaking,
  unlockSpeech,
  type Listener,
} from "../lib/speech";
import { generateOwnerReply, generateRoleplayFeedback } from "../services/geminiRoleplayService";
import { fetchTalkSources } from "../services/roleplayTalkService";
import { addRoleplayRecord, loadRoleplayHistory, summarizeRoleplayHistory, type RoleplayRecord } from "../lib/roleplayHistory";
import type { RoleplayTrainingPack } from "../lib/roleplayTraining";
import { Q_CARD, QDecor, qPill } from "./QDecor";

type Phase = "setup" | "talk" | "result";

const MAIN_BTN =
  "motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const CHOICE_BASE =
  "min-h-11 rounded-control px-3 text-left text-[14px] transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const choiceClass = (on: boolean) =>
  `${CHOICE_BASE} ${on ? "bg-main-soft font-semibold text-main-text" : "bg-surface text-ink shadow-card"}`;
const SUB_BTN =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-control bg-surface px-3 text-[14px] text-ink shadow-card transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/** 困りごとに合う商材（商材は選ばず、お店の困りごとに合わせる） */
function fitProductsOf(issue: RoleplayIssue): ProductMasterItem[] {
  const named = new Set(issue.productNames ?? []);
  const first = PRODUCT_MASTER.filter((p) => named.has(p.name));
  const rest = PRODUCT_MASTER.filter((p) => issue.productGenres.includes(p.genre) && !named.has(p.name));
  return [...first, ...rest].slice(0, 4);
}

/** 研修から選んだ商材に合う困りごと（なければ空） */
function issuesForProduct(product: ProductMasterItem): RoleplayIssue[] {
  return OWNER_ISSUES.filter((i) => (i.productNames ?? []).includes(product.name) || i.productGenres.includes(product.genre));
}

const stepName = stepLabel;

/** 研修カンペからの依頼のうち、もう受けたもの（タブを行き来しても同じ依頼を2回受けない） */
let handledRoleplayRequest = 0;

/**
 * ロープレ：取材を受けてくれるお店に着いたところから、取材の流れ（撮影はのぞく）を練習する。
 * 相手の返事は Gemini（無料枠）の文章。読み上げと音声入力は端末の機能で、料金はかからない。
 */
export default function RoleplayScreen({
  geminiApiKey,
  uid = "",
  openRequest,
}: {
  geminiApiKey?: string;
  /** 練習の記録をユーザーごとに端末へ残すため */
  uid?: string;
  /** 研修カンペの「AIロープレ」：その商材を選んだ設定画面を開く */
  openRequest?: { id: string; n: number } | null;
}) {
  const apiKey = geminiApiKey ?? import.meta.env.VITE_GEMINI_API_KEY ?? "";
  const [phase, setPhase] = useState<Phase>("setup");
  const [scene, setScene] = useState<RoleplayScene>("interview");
  const [fixedProductId, setFixedProductId] = useState<string | null>(null);
  const [training, setTraining] = useState<RoleplayTrainingPack | null>(null);
  const [records, setRecords] = useState<RoleplayRecord[]>(() => loadRoleplayHistory(uid));
  const [mode, setMode] = useState<RoleplayMode>("full");
  const [partStep, setPartStep] = useState<RoleplayStepId>("intro");
  const [picks, setPicks] = useState<ProfilePicks>(() => allAutoPicks());
  const [profile, setProfile] = useState<OwnerProfile | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [voiceOn, setVoiceOn] = useState<boolean>(() => canSpeak());
  const [history, setHistory] = useState<RoleplayMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState<RoleplayFeedback | null>(null);
  const [talkSources, setTalkSources] = useState<TalkSource[] | null>(null);
  const [samples, setSamples] = useState<string[]>([]);
  /** 届いている途中の返事（届いた分から出す） */
  const [partial, setPartial] = useState("");
  const spokenRef = useRef(0);
  const listenerRef = useRef<Listener | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const steps = stepsOf(mode, partStep, scene);
  const step = steps[Math.min(stepIdx, steps.length - 1)];
  const isLastStep = stepIdx >= steps.length - 1;
  const voiceStyle = profile ? voiceStyleOf(profile) : undefined;
  const issueHidden = picks.issue === AUTO;
  const fixedProduct = fixedProductId ? (PRODUCT_MASTER.find((p) => p.id === fixedProductId) ?? null) : null;
  const summary = useMemo(() => summarizeRoleplayHistory(records), [records]);

  // 研修カンペからの依頼：その商材を選んだ設定画面にする
  useEffect(() => {
    if (!openRequest || openRequest.n === handledRoleplayRequest) return;
    handledRoleplayRequest = openRequest.n;
    if (!PRODUCT_MASTER.some((p) => p.id === openRequest.id)) return;
    stopSpeaking();
    setFixedProductId(openRequest.id);
    setPhase("setup");
    setHistory([]);
    setFeedback(null);
    setError("");
  }, [openRequest]);

  useEffect(() => {
    setRecords(loadRoleplayHistory(uid));
  }, [uid]);

  /** そのお店で使う研修の中身：研修から選んだ商材、なければ困りごとに合う商材のうち中身があるもの */
  const trainingFor = (p: OwnerProfile): RoleplayTrainingPack | null => {
    if (fixedProduct) return getRoleplayTrainingPack(fixedProduct.id);
    for (const prod of fitProductsOf(issueOf(p.issue))) {
      const pack = getRoleplayTrainingPack(prod.id);
      if (pack) return pack;
    }
    return null;
  };

  // 本物の取材の文字起こし（お店の人の話し方の参考）を1回だけ読む
  useEffect(() => {
    let alive = true;
    void fetchTalkSources().then((list) => {
      if (alive) setTalkSources(list);
    });
    return () => {
      alive = false;
    };
  }, []);
  const ownerTalkCount = useMemo(
    () => (talkSources ?? []).filter((src) => pickOwnerSamples([src], 1).length > 0).length,
    [talkSources]
  );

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
    (text: string, p: OwnerProfile | null = profile) => {
      if (voiceOn) speak(speechTextOf(text), undefined, p ? voiceStyleOf(p) : undefined);
    },
    [voiceOn, profile]
  );


  const stopListen = useCallback(() => {
    listenerRef.current?.stop();
    listenerRef.current = null;
    setListening(false);
  }, []);

  const begin = (p: OwnerProfile) => {
    unlockSpeech(); // 押した操作の中で読み上げを使えるようにする
    const first = steps[0];
    const opening = stepOpening(first, p);
    setProfile(p);
    setTraining(trainingFor(p));
    // 毎回ちがう取材から選ぶ。店名・名前・電話番号などは伏せてから使う
    setSamples(pickOwnerSamples(talkSources ?? []));
    setStepIdx(0);
    setError("");
    setFeedback(null);
    setDraft("");
    setHistory([{ role: "owner", text: opening, step: first }]);
    setPhase("talk");
    if (voiceOn) speak(speechTextOf(opening), undefined, voiceStyleOf(p));
  };

  const start = () => {
    let pk = picks;
    // 研修から商材を選んだときは、困りごとをその商材に合うものから選ぶ
    if (fixedProduct && pk.issue === AUTO) {
      const cands = issuesForProduct(fixedProduct);
      if (cands.length > 0) pk = { ...pk, issue: cands[Math.floor(Math.random() * cands.length)].id };
    }
    begin(resolveProfile(pk));
  };

  /** 次のステップへ。最初の一言は AI を呼ばずに出す */
  const nextStep = () => {
    if (!profile || isLastStep || busy) return;
    stopListen();
    stopSpeaking();
    setError("");
    const ns = steps[stepIdx + 1];
    const opening = stepOpening(ns, profile);
    setStepIdx(stepIdx + 1);
    setHistory((h) => [...h, { role: "owner", text: opening, step: ns }]);
    say(opening);
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || busy || !profile) return;
    stopListen();
    stopSpeaking();
    setError("");
    const next: RoleplayMessage[] = [...history, { role: "rep", text, step }];
    setHistory(next);
    setDraft("");
    setBusy(true);
    setPartial("");
    spokenRef.current = 0;
    const style = voiceStyleOf(profile);
    // 届いた文から順に読み上げる（全部そろうのを待たない）
    const speakNew = (text: string, final: boolean) => {
      if (!voiceOn) return;
      const { done, rest } = splitSpeakable(text);
      const parts = final && rest.trim() ? [...done, rest.trim()] : done;
      for (const part of parts.slice(spokenRef.current)) speakQueued(speechTextOf(part), style);
      spokenRef.current = parts.length;
    };
    try {
      const reply = await generateOwnerReply({
        profile,
        step,
        history: next,
        samples,
        training,
        geminiApiKey: apiKey,
        onPartial: (t) => {
          setPartial(t);
          speakNew(t, false);
        },
      });
      setPartial("");
      setHistory([...next, { role: "owner", text: reply, step }]);
      speakNew(reply, true);
    } catch (e) {
      setPartial("");
      setError(e instanceof Error ? e.message : "返事を作れませんでした。");
      // 送った言葉を入力欄に戻して、そのまま再送できるようにする
      setHistory(history);
      setDraft(text);
    } finally {
      setBusy(false);
    }
  };

  const finish = async (h: RoleplayMessage[] = history) => {
    if (!profile) return;
    stopListen();
    stopSpeaking();
    setError("");
    setPhase("result");
    setFeedback(null);
    if (!h.some((m) => m.role === "rep")) {
      setFeedback({ good: [], improve: ["まず、あいさつと自己紹介から話してみましょう。"], nextLine: "" });
      return;
    }
    // 途中で終えたときは、話したステップまでを見直す
    const done = steps.filter((id) => h.some((m) => m.role === "rep" && m.step === id));
    setBusy(true);
    try {
      const fit = fitProductsOf(issueOf(profile.issue)).map((x) => x.name);
      const fb = await generateRoleplayFeedback({
        profile,
        steps: done.length > 0 ? done : steps,
        history: h,
        fitProducts: fixedProduct ? [fixedProduct.name, ...fit.filter((n) => n !== fixedProduct.name)] : fit,
        training,
        geminiApiKey: apiKey,
      });
      setFeedback(fb);
      // 練習の記録（端末に保存。会話の本文は残さない）
      if (fb.checks && uid) {
        const checks = Object.fromEntries(fb.checks.map((c) => [c.id, c.ok]));
        setRecords(
          addRoleplayRecord(uid, {
            at: new Date().toISOString(),
            product: fixedProduct?.name ?? `困りごと：${issueOf(profile.issue).label}`,
            type: `${getScene(scene).label}・${profileSummary(profile)}`,
            yes: checksYes(fb.checks),
            checks,
            improve: fb.improve[0] ?? "",
          })
        );
      }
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
    const startLabel =
      scene !== "interview"
        ? `「${getScene(scene).label}」を練習する`
        : mode === "full"
          ? "通しで、はじめる"
          : `「${stepName(partStep)}」を練習する`;
    const sceneStep = scene !== "interview" ? getStep(scene) : null;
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
            相手役のAIがお店の人になって返事をします。取材は、取材を受けてくれるお店に着いたところから始めます（撮影はとばします）。商材は選ばず、お店の困りごとを聞き出して合うものを提案してください。終わると、4つの基準で はい／いいえ が出ます。
          </p>
          {fixedProduct && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-badge bg-main-soft px-2.5 py-1.5 text-[13.5px] text-main-text">
                研修から：{fixedProduct.name}
              </span>
              <button type="button" onClick={() => setFixedProductId(null)} className={SUB_BTN} aria-label="研修から選んだ商材を外す">
                <X className="h-4 w-4" aria-hidden="true" />
                外す
              </button>
              <span className="w-full text-[12.5px] leading-[1.55] text-sub">
                お店の困りごとをこの商材に合うものにして、研修の断り文句・よくある質問・言ってはいけないことを相手役と採点に使います。
              </span>
            </div>
          )}
        </section>

        {summary.count > 0 && (
          <section className={`${Q_CARD} mt-3 p-4`}>
            <QDecor tone="progress" icon={Speech} />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-ink">これまでの練習</h2>
              <span className="text-[13px] text-sub">{summary.count}回</span>
            </div>
            <div className="mt-2 grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-[12.5px] text-sub">直近{summary.recentYes.length}回の「はい」の数（新しい順・4つ中）</p>
                <ol className="mt-1.5 flex gap-1.5">
                  {summary.recentYes.map((y, i) => (
                    <li
                      key={i}
                      className={`flex h-11 w-11 items-center justify-center rounded-control text-[15px] ${
                        i === 0 ? "bg-main-soft font-semibold text-main-text" : "bg-surface-2 text-ink"
                      }`}
                    >
                      {y}
                    </li>
                  ))}
                </ol>
              </div>
              <ul className="divide-y divide-line">
                {ROLEPLAY_CHECKS.map((c) => {
                  const r = summary.rates[c.id];
                  return (
                    <li key={c.id} className="flex items-center gap-2 py-1.5 text-[13px] text-ink">
                      <span className="min-w-0 flex-1">{c.label}</span>
                      <span className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                        <span className="block h-full rounded-full bg-main" style={{ width: `${r ?? 0}%` }} />
                      </span>
                      <span className="w-10 shrink-0 text-right text-sub">{r === null ? "―" : `${r}%`}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <section className={`${Q_CARD} p-4`}>
            <h2 className="text-[15px] font-semibold text-ink">1. 場面と練習のしかた</h2>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ROLEPLAY_SCENES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScene(sc.id)}
                  aria-pressed={scene === sc.id}
                  className={`${choiceClass(scene === sc.id)} py-2`}
                >
                  <span className="block">{sc.label}</span>
                  <span className="block text-[12px] font-normal leading-[1.45] text-sub">{sc.hint}</span>
                </button>
              ))}
            </div>
            {sceneStep ? (
              <div className="mt-3 rounded-control bg-surface-2 px-3 py-2.5 text-[13px] leading-[1.6] text-ink">
                <p>ゴール：{sceneStep.goal}</p>
                <ul className="mt-1 text-sub">
                  {sceneStep.points.map((pt) => (
                    <li key={pt}>・{pt}</li>
                  ))}
                </ul>
              </div>
            ) : (
            <>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("full")}
                aria-pressed={mode === "full"}
                className={`${choiceClass(mode === "full")} py-2`}
              >
                <span className="block">全体（通し）</span>
                <span className="block text-[12.5px] font-normal text-sub">1から5まで順に</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("part")}
                aria-pressed={mode === "part"}
                className={`${choiceClass(mode === "part")} py-2`}
              >
                <span className="block">部分</span>
                <span className="block text-[12.5px] font-normal text-sub">1つのステップだけ</span>
              </button>
            </div>

            <ul className="mt-3 divide-y divide-line">
              {ROLEPLAY_STEPS.map((st, i) => {
                const on = mode === "part" && partStep === st.id;
                const row = (
                  <>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] ${
                        on || mode === "full" ? "bg-main-soft text-main-text" : "bg-surface-2 text-sub"
                      }`}
                    >
                      {st.no}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[14px] ${on ? "font-semibold text-main-text" : "text-ink"}`}>{st.label}</span>
                      <span className="block text-[12.5px] leading-[1.5] text-sub">{st.goal}</span>
                    </span>
                  </>
                );
                return (
                  <li key={st.id}>
                    {i === 1 && (
                      <p className="flex items-center gap-3 py-2 text-[12.5px] text-sub">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-line-strong text-[13px]">
                          2
                        </span>
                        撮影（ロープレではとばします）
                      </p>
                    )}
                    {mode === "part" ? (
                      <button
                        type="button"
                        onClick={() => setPartStep(st.id)}
                        aria-pressed={on}
                        className={`flex min-h-11 w-full items-start gap-3 rounded-control px-1 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink ${
                          on ? "bg-main-soft/60" : ""
                        }`}
                      >
                        {row}
                      </button>
                    ) : (
                      <div className="flex items-start gap-3 px-1 py-2">{row}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            </>
            )}
            <p className="mt-1 text-[12.5px] leading-[1.55] text-sub">
              話せる回数に上限はありません。区切りのいいところで{scene === "interview" ? "「次へ」、最後に" : ""}「フィードバックを見る」を押すと、良かった点と直すところが出ます。
            </p>
            <p className="mt-1 text-[12.5px] leading-[1.55] text-sub">
              {talkSources === null
                ? "取材の文字起こしを読んでいます…"
                : ownerTalkCount > 0
                  ? `取材タブの文字起こし（${ownerTalkCount}件の取材）から、お店の人の話し方を参考にします。店名・名前・電話番号・住所などは伏せてから使います。取材が増えるほどリアルになります。`
                  : "取材タブに文字起こしを取り込むと、お店の人の話し方がその取材に近づきます。"}
            </p>

            <h2 className="mt-4 text-[15px] font-semibold text-ink">声の設定</h2>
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

          <section className={`${Q_CARD} p-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-ink">2. お店の人</h2>
              <div className="flex gap-2">
                <button type="button" onClick={() => setPicks(allAutoPicks())} className={SUB_BTN}>
                  全部おまかせ
                </button>
                <button
                  type="button"
                  onClick={() => setPicks((cur) => ({ ...randomPicks(), issue: cur.issue }))}
                  className={SUB_BTN}
                >
                  <Shuffle className="h-4 w-4" aria-hidden="true" />
                  全部ランダム
                </button>
              </div>
            </div>
            <p className="mt-1 text-[12.5px] leading-[1.55] text-sub">
              「おまかせ」は始めるときにランダムで決まります。困りごとは「おまかせ」にすると伏せたままになり、会話で聞き出します（最後に答え合わせ）。
            </p>
            <div className="mt-2 divide-y divide-line">
              {PROFILE_FIELDS.map((f) => (
                <div key={f.key} className="py-2.5">
                  <h3 className="text-[13px] text-sub">{f.label}</h3>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {[{ id: AUTO, label: "おまかせ" }, ...f.options].map((o) => {
                      const on = picks[f.key] === o.id;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => setPicks((cur) => ({ ...cur, [f.key]: o.id }))}
                          aria-pressed={on}
                          className={`${choiceClass(on)} shrink-0 whitespace-nowrap text-center`}
                        >
                          {o.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="sticky -bottom-4 z-20 -mx-3 mt-auto bg-canvas px-3 pb-5 pt-3">
          <button
            type="button"
            onClick={start}
            className={`${MAIN_BTN} mx-auto flex min-h-12 w-full max-w-md items-center justify-center gap-2 rounded-control bg-main px-4 text-[15px] font-semibold text-on-main`}
          >
            <Speech className="h-5 w-5" aria-hidden="true" />
            {startLabel}
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- 結果 ---------------- */
  if (phase === "result" && profile) {
    const issue = issueOf(profile.issue);
    const fit = fitProductsOf(issue).map((x) => x.name);
    const showIssue = checksIssue(steps) || !issueHidden;
    return (
      <div className="flex min-h-full w-full flex-col">
        <section className={`${Q_CARD} p-4 md:p-6`}>
          <QDecor tone="progress" icon={Speech} />
          <span className={qPill("progress")}>フィードバック</span>
          <h1 className="mt-2 text-[18px] font-semibold text-ink md:text-[22px]">{profile.storeName}</h1>
          <p className="mt-0.5 text-[13px] text-sub">
            {scene !== "interview" ? getScene(scene).label : mode === "full" ? "全体（通し）" : stepName(steps[0])}
            {fixedProduct ? `・${fixedProduct.name}` : ""}・{profileSummary(profile)}
          </p>

          {showIssue && (
            <div className="mt-3 rounded-control bg-surface-2 px-3 py-2.5">
              <h2 className="text-[13px] text-sub">答え合わせ：お店の困りごと</h2>
              <p className="mt-0.5 text-[15px] font-semibold text-ink">{issue.label}</p>
              {fit.length > 0 && (
                <>
                  <p className="mt-1.5 text-[13px] text-sub">合う商材の例</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {fit.map((n) => (
                      <span key={n} className="rounded-badge bg-surface px-2.5 py-1 text-[13px] text-ink">
                        {n}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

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
              <button type="button" onClick={() => void finish()} className={`${SUB_BTN} mt-2`}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                もう一度つくる
              </button>
            </div>
          )}

          {feedback && (
            <>
              {feedback.checks && (
                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-[14px] font-semibold text-ink">採点の基準</h2>
                    <span className="text-[13px] text-sub">はい {checksYes(feedback.checks)} / 4</span>
                  </div>
                  <ul className="mt-1 divide-y divide-line lg:grid lg:grid-cols-2 lg:gap-x-6 lg:divide-y-0">
                    {ROLEPLAY_CHECKS.map((c) => {
                      const r = feedback.checks?.find((x) => x.id === c.id);
                      if (!r) return null;
                      return (
                        <li key={c.id} className="flex gap-2.5 py-2.5 lg:border-b lg:border-line">
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                              r.ok ? "bg-contract-soft text-contract-text" : "bg-surface-2 text-sub"
                            }`}
                          >
                            {r.ok ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <X className="h-3.5 w-3.5" aria-hidden="true" />}
                          </span>
                          <span className="min-w-0 flex-1 text-[14px] leading-[1.55] text-ink">
                            <span className="block">
                              {c.label}
                              <span className="ml-1.5 text-[12.5px] text-sub">{r.ok ? "はい" : "いいえ"}</span>
                            </span>
                            {r.evidence ? (
                              <span className="mt-0.5 block text-[12.5px] text-sub">根拠：「{r.evidence}」</span>
                            ) : (
                              !r.ok &&
                              c.id !== "dont" && (
                                <span className="mt-0.5 block text-[12.5px] text-sub">会話の中に当てはまる発言がありませんでした</span>
                              )
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
              {feedback.issueNote && (
                <p className="mt-3 text-[14px] leading-[1.6] text-ink">
                  <span className="text-sub">困りごとと提案：</span>
                  {feedback.issueNote}
                </p>
              )}
              <div className="mt-2 divide-y divide-line lg:grid lg:grid-cols-3 lg:gap-6 lg:divide-y-0">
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
            </>
          )}
        </section>

        <div className="sticky -bottom-4 z-20 -mx-3 mt-auto bg-canvas px-3 pb-5 pt-3">
          <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
            <button type="button" onClick={backToSetup} className={`${SUB_BTN} min-h-12`}>
              設定にもどる
            </button>
            <button
              type="button"
              onClick={() => begin(profile)}
              className={`${MAIN_BTN} flex min-h-12 items-center justify-center gap-1.5 rounded-control bg-main px-3 text-[14px] font-semibold text-on-main`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              同じお店で再挑戦
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- 会話 ---------------- */
  const micOk = canListen();
  const cur = getStep(step);
  const nextName = !isLastStep ? stepName(steps[stepIdx + 1]) : "";
  return (
    <div className="flex min-h-full w-full flex-col">
      <section className={`${Q_CARD} px-4 py-3`}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold text-ink">{profile?.storeName}</p>
            <p className="truncate text-[12.5px] text-sub">{profile ? profileSummary(profile) : ""}</p>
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
            <button type="button" onClick={() => void finish()} className={SUB_BTN}>
              終わる
            </button>
          </div>
        </div>
        {steps.length > 1 && (
          <ol className="mt-2.5 grid grid-cols-4 gap-1.5" aria-label="ステップ">
            {steps.map((id, i) => (
              <li
                key={id}
                aria-current={i === stepIdx ? "step" : undefined}
                className={`truncate rounded-badge px-2 py-1 text-center text-[12px] ${
                  i === stepIdx
                    ? "bg-main-soft font-semibold text-main-text"
                    : i < stepIdx
                      ? "bg-surface-2 text-ink"
                      : "bg-surface-2 text-sub"
                }`}
              >
                {stepName(id)}
              </li>
            ))}
          </ol>
        )}
        <details className="mt-2 text-[13px] leading-[1.6] text-ink">
          <summary className="flex min-h-11 cursor-pointer items-center gap-1 text-sub [-webkit-tap-highlight-color:transparent]">
            <span className="text-ink">{stepName(step)}</span>・ゴールとヒント
          </summary>
          <p className="pb-1">ゴール：{cur.goal}</p>
          <ul className="pb-1 text-sub">
            {cur.points.map((pt) => (
              <li key={pt}>・{pt}</li>
            ))}
          </ul>
        </details>
      </section>

      <ul className="mt-3 space-y-2.5" aria-live="polite">
        {history.map((m, i) => {
          const prev = history[i - 1];
          const newStep = m.step && (!prev || prev.step !== m.step);
          return (
            <li key={i} className="gurupo-card-stagger">
              {newStep && m.step && (
                <>
                  {steps.length > 1 && m.step === "interview" && (
                    <p className="pb-2 text-center text-[12px] text-sub">― 2. 撮影（とばしました）―</p>
                  )}
                  <p className="pb-2 text-center text-[12px] text-sub">― {stepName(m.step)} ―</p>
                </>
              )}
              <div className={`flex ${m.role === "rep" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-card px-3.5 py-2.5 text-[14.5px] leading-[1.65] md:max-w-[70%] lg:max-w-[60%] ${
                    m.role === "rep" ? "bg-main-soft text-ink" : "bg-surface text-ink shadow-card"
                  }`}
                >
                  <span className="mb-0.5 block text-[11.5px] text-sub">{m.role === "rep" ? "あなた" : "お店の人"}</span>
                  {m.text}
                  {m.role === "owner" && canSpeak() && (
                    <button
                      type="button"
                      onClick={() => speak(speechTextOf(m.text), undefined, voiceStyle)}
                      aria-label="もう一度聞く"
                      className="-my-2.5 -mr-2 ml-0.5 inline-flex h-11 w-11 items-center justify-center rounded-full align-middle text-sub transition-none [-webkit-tap-highlight-color:transparent]"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
        {busy && (
          <li className="flex justify-start">
            {partial ? (
              <div className="max-w-[85%] rounded-card bg-surface px-3.5 py-2.5 text-[14.5px] leading-[1.65] text-ink shadow-card md:max-w-[70%] lg:max-w-[60%]">
                <span className="mb-0.5 block text-[11.5px] text-sub">お店の人</span>
                {partial}
              </div>
            ) : (
              <div className="rounded-card bg-surface px-3.5 py-2.5 text-[13.5px] text-sub shadow-card">考えています…</div>
            )}
          </li>
        )}
      </ul>

      <div className="sticky -bottom-4 z-20 -mx-3 mt-auto bg-canvas px-3 pb-5 pt-3">
        {error && (
          <p role="alert" className="mb-1.5 text-[13px] leading-[1.55] text-error-text">
            {error}
          </p>
        )}
        <>
            <div className="mb-2 flex justify-end">
              {!isLastStep ? (
                <button type="button" onClick={nextStep} disabled={busy} className={`${SUB_BTN} disabled:opacity-50`}>
                  次へ：{nextName}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void finish()}
                  disabled={busy || !history.some((m) => m.role === "rep")}
                  className={`${SUB_BTN} disabled:opacity-50`}
                >
                  フィードバックを見る
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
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
        </>
        {!micOk && (
          <p className="mt-1 text-[12px] text-sub">この端末では音声入力ボタンが使えません。キーボードのマイクで話して入れてください。</p>
        )}
      </div>
      <div ref={endRef} />
    </div>
  );
}

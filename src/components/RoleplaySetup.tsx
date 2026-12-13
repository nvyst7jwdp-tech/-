import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { ChevronRight, MessageCircle, Settings2, Shuffle, Sparkles, Speech, Store, Volume2, VolumeX, X } from "lucide-react";
import type { ProductMasterItem } from "../data/productMaster";
import {
  AUTO,
  PROFILE_FIELDS,
  ROLEPLAY_CHECKS,
  ROLEPLAY_SCENES,
  ROLEPLAY_STEPS,
  allAutoPicks,
  getStep,
  randomPicks,
  type ProfilePicks,
  type RoleplayMode,
  type RoleplayScene,
  type RoleplayStepId,
} from "../lib/roleplay";
import type { RoleplayHistorySummary } from "../lib/roleplayHistory";
import { ownerPicksSummary, roleplaySetupSummary } from "../lib/roleplaySetup";
import { canSpeak } from "../lib/speech";
import { ModalPortal } from "./ModalPortal";
import { Q_CARD, QDecor, qPill } from "./QDecor";

/**
 * ロープレの設定画面（A案：表紙型）。
 * ふだんは「おまかせ」のまま大きな「はじめる」で始め、細かい設定は「くわしく設定」の下から出る画面に出す。
 * 動きは .gurupo-card-stagger（表紙のカード）と .gurupo-sheet-rise（下からの画面）だけ。transform は使わない。
 */

const MAIN_BTN =
  "motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";
const CHOICE_BASE = `min-h-11 rounded-control px-3 text-left text-[14px] ${TAP} ${FOCUS}`;
const choiceClass = (on: boolean) =>
  `${CHOICE_BASE} ${on ? "bg-main-soft font-semibold text-main-text" : "border border-line bg-surface text-ink"}`;
const SUB_BTN = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-[14px] text-ink active:bg-surface-2 ${TAP} ${FOCUS}`;

export interface RoleplaySetupProps {
  scene: RoleplayScene;
  setScene: (s: RoleplayScene) => void;
  mode: RoleplayMode;
  setMode: (m: RoleplayMode) => void;
  partStep: RoleplayStepId;
  setPartStep: (s: RoleplayStepId) => void;
  picks: ProfilePicks;
  setPicks: Dispatch<SetStateAction<ProfilePicks>>;
  voiceOn: boolean;
  setVoiceOn: Dispatch<SetStateAction<boolean>>;
  fixedProduct: ProductMasterItem | null;
  onClearFixedProduct: () => void;
  summary: RoleplayHistorySummary;
  /** 取材の文字起こしをどう使うかの一言 */
  talkNote: string;
  startLabel: string;
  onStart: () => void;
}

export function RoleplaySetup(props: RoleplaySetupProps) {
  const { picks, setPicks, fixedProduct, summary, startLabel, onStart } = props;
  const [sheetOpen, setSheetOpen] = useState(false);
  const items = roleplaySetupSummary(props);
  const allAuto = PROFILE_FIELDS.every((f) => picks[f.key] === AUTO);

  const QUICK = `flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-control border whitespace-nowrap px-1.5 py-1.5 text-[13px] md:flex-row md:gap-1.5 md:px-3 md:text-[14px] lg:flex-col lg:gap-0.5 xl:flex-row xl:gap-1.5 ${TAP} ${FOCUS}`;
  const quickRow = (
    <div className="grid grid-cols-3 gap-2">
      <button
        type="button"
        onClick={() => setPicks(allAutoPicks())}
        aria-pressed={allAuto}
        className={`${QUICK} ${allAuto ? "border-transparent bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"}`}
      >
        <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
        全部おまかせ
      </button>
      <button
        type="button"
        onClick={() => setPicks((cur) => ({ ...randomPicks(), issue: cur.issue }))}
        className={`${QUICK} border-line bg-surface text-ink active:bg-surface-2`}
      >
        <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
        全部ランダム
      </button>
      <button type="button" onClick={() => setSheetOpen(true)} className={`${QUICK} border-line bg-surface text-ink active:bg-surface-2`}>
        <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        くわしく設定
      </button>
    </div>
  );

  const startButton = (
    <button
      type="button"
      onClick={onStart}
      className={`${MAIN_BTN} flex min-h-14 w-full items-center justify-center gap-2 rounded-control bg-main px-4 text-[17px] font-semibold text-on-main shadow-card`}
    >
      <Speech className="h-5 w-5" aria-hidden="true" />
      {startLabel}
    </button>
  );

  return (
    <div className="flex min-h-full w-full flex-col">
      <div className="grid gap-3 md:gap-4 lg:grid-cols-2 lg:items-start">
        {/* 左：表紙のカード（iPad横・PC は2列。iPad縦・スマホは上下に並べる） */}
        <div className="flex flex-col gap-3 md:gap-4">
          <section className={`${Q_CARD} gurupo-card-stagger p-5 md:p-6`}>
            <QDecor tone="main" icon={Speech} />
            <span className={qPill("main")}>
              <Speech className="h-3.5 w-3.5" aria-hidden="true" />
              ロープレ
            </span>
            <h1 className="mt-2 text-[22px] font-semibold text-ink md:text-[26px]">お店の人と話す練習</h1>
            <p className="mt-1 text-[15px] leading-[1.6] text-sub">
              AIのお店の人から困りごとを聞き出して、合う商材を提案しよう。
            </p>

            {/* お店の人の絵と、今日のお店の人 */}
            <div className="mt-5 flex items-center gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-main-soft md:h-28 md:w-28">
                <Store className="h-11 w-11 text-main-text md:h-12 md:w-12" aria-hidden="true" />
                <span className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-surface shadow-card">
                  <MessageCircle className="h-5 w-5 text-accent-text" aria-hidden="true" />
                </span>
              </div>
              <div className="min-w-0 flex-1 rounded-card bg-surface-2 px-4 py-3">
                <p className="text-[13px] text-sub">今日のお店の人</p>
                <p className="mt-0.5 text-[17px] font-semibold leading-snug text-ink">{ownerPicksSummary(picks)}</p>
                <p className="mt-0.5 text-[13px] leading-snug text-sub">
                  {allAuto ? "始めるときに決まります" : "選んだところ以外は始めるときに決まります"}
                </p>
              </div>
            </div>

            {fixedProduct && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-badge bg-main-soft px-2.5 py-1.5 text-[14px] text-main-text">研修から：{fixedProduct.name}</span>
                <button type="button" onClick={props.onClearFixedProduct} className={SUB_BTN} aria-label="研修から選んだ商材を外す">
                  <X className="h-4 w-4" aria-hidden="true" />
                  外す
                </button>
              </div>
            )}

            {/* スマホ：1行の要約と、おまかせ・ランダム・くわしく設定 */}
            <div className="mt-4 md:hidden">
              <p className="text-[14px] leading-[1.6] text-ink">
                {items.map((it, i) => (
                  <span key={it.label} className="inline-block whitespace-nowrap">
                    {i > 0 && <span className="text-sub">／</span>}
                    <span className="text-sub">{it.label}＝</span>
                    {it.value}
                  </span>
                ))}
              </p>
              <div className="mt-3">{quickRow}</div>
            </div>
          </section>

        </div>

        {/* 右：いまの設定（iPad・PC）と、これまでの練習 */}
        <div className="flex flex-col gap-3 md:gap-4">
          <section className={`${Q_CARD} hidden p-4 md:block md:p-5`}>
            <QDecor tone="appo" icon={Settings2} />
            <h2 className={qPill("appo")}>いまの設定</h2>
            <ul className="mt-2 divide-y divide-line">
              {items.map((it) => (
                <li key={it.label}>
                  <button
                    type="button"
                    onClick={() => setSheetOpen(true)}
                    className={`flex min-h-12 w-full items-center gap-3 px-1 text-left active:bg-surface-2 ${TAP} ${FOCUS}`}
                  >
                    <span className="w-20 shrink-0 text-[14px] text-sub">{it.label}</span>
                    <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{it.value}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3">{quickRow}</div>
          </section>

          {summary.count > 0 && (
            <section className={`${Q_CARD} p-4 md:p-5`}>
              <QDecor tone="progress" icon={Speech} />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className={qPill("progress")}>これまでの練習</h2>
                <span className="text-[14px] text-sub">{summary.count}回</span>
              </div>
              <p className="mt-2 text-[13px] text-sub">直近の「はい」の数（新しい順・4つ中）</p>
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
              <ul className="mt-2 divide-y divide-line">
                {ROLEPLAY_CHECKS.map((c) => {
                  const r = summary.rates[c.id];
                  return (
                    <li key={c.id} className="flex items-center gap-2 py-2 text-[14px] text-ink">
                      <span className="min-w-0 flex-1">{c.label}</span>
                      <span className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                        <span className="block h-full rounded-full bg-main" style={{ width: `${r ?? 0}%` }} />
                      </span>
                      <span className="w-10 shrink-0 text-right text-sub">{r === null ? "―" : `${r}%`}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>

      {/* 「はじめる」は画面の下のほうに置く（iPad横・PC は左の列の幅）。下までスクロールしたときは何も隠さない */}
      <div className="sticky bottom-0 z-10 -mx-3 mt-auto bg-gradient-to-t from-canvas via-canvas/90 to-transparent px-3 pb-1 pt-5 lg:grid lg:grid-cols-2 lg:gap-4">
        {startButton}
      </div>

      {sheetOpen && <RoleplaySetupSheet {...props} onClose={() => setSheetOpen(false)} />}
    </div>
  );
}

/** くわしく設定：下から出る画面 */
function RoleplaySetupSheet(props: RoleplaySetupProps & { onClose: () => void }) {
  const { scene, setScene, mode, setMode, partStep, setPartStep, picks, setPicks, voiceOn, setVoiceOn, fixedProduct, talkNote, onClose } =
    props;
  const sceneStep = scene !== "interview" ? getStep(scene) : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="くわしく設定"
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface shadow-raised md:max-w-3xl lg:max-w-5xl"
      >
        <div className="shrink-0 px-4 pt-2">
          <div className="mx-auto mb-1 h-1.5 w-12 rounded-full bg-line-strong/60" />
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[17px] font-semibold text-ink">くわしく設定</h2>
            <button type="button" onClick={onClose} className={`${SUB_BTN} border-transparent`} aria-label="閉じる">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
          <div className="grid gap-x-6 md:grid-cols-2">
            <div>
              <h3 className="mt-2 text-[15px] font-semibold text-ink">場面と練習のしかた</h3>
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
                    <span className="block text-[12.5px] font-normal leading-[1.45] text-sub">{sc.hint}</span>
                  </button>
                ))}
              </div>
              {sceneStep ? (
                <div className="mt-3 rounded-control bg-surface-2 px-3 py-2.5 text-[14px] leading-[1.6] text-ink">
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
                    <button type="button" onClick={() => setMode("full")} aria-pressed={mode === "full"} className={`${choiceClass(mode === "full")} py-2`}>
                      <span className="block">全体（通し）</span>
                      <span className="block text-[12.5px] font-normal text-sub">1から5まで順に</span>
                    </button>
                    <button type="button" onClick={() => setMode("part")} aria-pressed={mode === "part"} className={`${choiceClass(mode === "part")} py-2`}>
                      <span className="block">部分</span>
                      <span className="block text-[12.5px] font-normal text-sub">1つのステップだけ</span>
                    </button>
                  </div>
                  <ul className="mt-2 divide-y divide-line">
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
                            <p className="flex items-center gap-3 px-1 py-2 text-[12.5px] text-sub">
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
                              className={`flex min-h-11 w-full items-start gap-3 rounded-control px-1 py-2 text-left ${TAP} ${FOCUS} ${on ? "bg-main-soft/60" : ""}`}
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

              <h3 className="mt-5 text-[15px] font-semibold text-ink">声の設定</h3>
              <button
                type="button"
                disabled={!canSpeak()}
                onClick={() => setVoiceOn((v) => !v)}
                aria-pressed={voiceOn}
                className={`${choiceClass(voiceOn)} mt-2 flex w-full items-center gap-2 disabled:text-sub disabled:opacity-60`}
              >
                {voiceOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
                相手の返事を読み上げる{canSpeak() ? "" : "（この端末では使えません）"}
              </button>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-sub">
                読み上げと音声入力は端末の機能で、料金はかかりません。声をなめらかにする方法はメニュータブの案内にあります。音声入力が動かないときは、キーボードのマイクで話して入れてください。
              </p>
            </div>

            <div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 md:mt-2">
                <h3 className="text-[15px] font-semibold text-ink">お店の人</h3>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setPicks(allAutoPicks())} className={SUB_BTN}>
                    全部おまかせ
                  </button>
                  <button type="button" onClick={() => setPicks((cur) => ({ ...randomPicks(), issue: cur.issue }))} className={SUB_BTN}>
                    <Shuffle className="h-4 w-4" aria-hidden="true" />
                    全部ランダム
                  </button>
                </div>
              </div>
              <p className="mt-1 text-[13px] leading-[1.6] text-sub">
                「おまかせ」は始めるときにランダムで決まります。困りごとを「おまかせ」にすると伏せたままになり、会話で聞き出します（最後に答え合わせ）。
              </p>
              <div className="mt-1 divide-y divide-line">
                {PROFILE_FIELDS.map((f) => (
                  <div key={f.key} className="py-2.5">
                    <h4 className="text-[13px] text-sub">{f.label}</h4>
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
            </div>
          </div>

          <div className="mt-4 space-y-1.5 rounded-control bg-surface-2 px-3 py-3 text-[13px] leading-[1.6] text-sub">
            <p>
              相手役のAIがお店の人になって返事をします。取材は、取材を受けてくれるお店に着いたところから始めます（撮影はとばします）。商材は選ばず、お店の困りごとを聞き出して合うものを提案してください。
            </p>
            <p>
              話せる回数に上限はありません。区切りのいいところで「次へ」、最後に「フィードバックを見る」を押すと、4つの基準で はい／いいえ が出ます。
            </p>
            {fixedProduct && (
              <p>
                研修から選んだ「{fixedProduct.name}」に合わせて、お店の困りごとを選び、研修の断り文句・よくある質問・言ってはいけないことを相手役と採点に使います。
              </p>
            )}
            <p>{talkNote}</p>
          </div>
        </div>

        <div className="shrink-0 border-t border-line px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3">
          <button
            type="button"
            onClick={onClose}
            className={`${MAIN_BTN} mx-auto flex min-h-12 w-full max-w-md items-center justify-center rounded-control bg-main-soft px-4 text-[15px] font-semibold text-main-text`}
          >
            この設定にする
          </button>
        </div>
      </section>
    </ModalPortal>
  );
}

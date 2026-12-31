import { useEffect, useState } from "react";
import { Copy } from "lucide-react";
import { MenuRow } from "./MenuParts";
import {
  GURUPO_RECORD_SHORTCUT_NAME,
  GURUPO_STOP_SHORTCUT_NAME,
  SCGUIDE_MARKER,
  cancelShortcutOpenWatch,
  copyRecordShortcutName,
  dismissShortcutGuideForce,
  isAppleMobileDevice,
  isRecordShortcutSetupDone,
  isShortcutGuideForcedOpen,
  markRecordShortcutSetupDone,
  openShortcutsApp,
  subscribeShortcutGuide,
} from "../lib/externalRecorder";

/**
 * ボイスメモ録音用のショートカット「ぐるポ取材録音」の作り方。
 * iPhone・iPad だけに出す。取材中（ステップ1）と、メニュータブに置く。
 */
export function ShortcutSetupGuide({ variant }: { variant: "session" | "menu" }) {
  const apple = isAppleMobileDevice();
  const [done, setDone] = useState(isRecordShortcutSetupDone);
  const [forced, setForced] = useState(isShortcutGuideForcedOpen);
  const [expanded, setExpanded] = useState(() => !isRecordShortcutSetupDone() || isShortcutGuideForcedOpen());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return subscribeShortcutGuide(() => {
      const nextForced = isShortcutGuideForcedOpen();
      setForced(nextForced);
      if (nextForced) setExpanded(true);
    });
  }, []);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  // タブ切り替えなどでこの案内が画面から外れたら、ショートカットの確認タイマーを止める（gurupo-inapprec）
  useEffect(() => {
    return () => cancelShortcutOpenWatch();
  }, []);

  if (!apple) return null;

  // メニューでは行を押して開け閉めできる（まだ作っていないときは、はじめから開いて出す）
  const showPanel = variant === "menu" ? expanded || forced : expanded || forced || !done;
  const menuRow =
    variant === "menu" ? (
      <MenuRow
        label="録音ショートカットの作り方"
        value={showPanel ? "閉じる" : "開く"}
        open={showPanel}
        onClick={() => {
          if (showPanel) {
            dismissShortcutGuideForce();
            setForced(false);
            setExpanded(false);
          } else setExpanded(true);
        }}
      />
    ) : null;

  const onCopy = () => {
    void copyRecordShortcutName().then((ok) => {
      setCopied(ok);
    });
  };

  const onMarkedDone = () => {
    markRecordShortcutSetupDone();
    dismissShortcutGuideForce();
    setDone(true);
    setForced(false);
    setExpanded(false);
  };

  const onClose = () => {
    dismissShortcutGuideForce();
    setForced(false);
    setExpanded(false);
  };

  if (!showPanel) {
    if (variant === "menu") return menuRow;
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="min-h-[44px] w-full text-left text-xs font-semibold text-main-text underline underline-offset-2"
      >
        録音ショートカットの作り方
      </button>
    );
  }

  return (
    <>
    {menuRow}
    <div
      data-gurupo-scguide={SCGUIDE_MARKER}
      className={`space-y-2.5 ${
        variant === "menu"
          ? `gurupo-sim-fade mb-4 mt-1 ${forced ? "rounded-[14px] bg-warning-soft p-3.5" : ""}`
          : `rounded-card p-3.5 ${forced ? "border-2 border-warning bg-warning-soft" : "border border-line bg-surface shadow-sm"}`
      }`}
    >
      {variant === "menu" ? null : <p className="text-sm font-semibold text-ink">録音ショートカットの作り方</p>}
      {forced ? (
        <p className="text-xs font-medium text-warning-text">
          ショートカットを開けませんでした。まだ作っていないか、名前が「{GURUPO_RECORD_SHORTCUT_NAME}」と一字でも違う可能性があります。
        </p>
      ) : !done ? (
        <p className="text-xs font-medium text-sub">
          初回だけ、iPhoneやiPadの「ショートカット」アプリで次の手順を行ってください。1分ほどで終わります。
        </p>
      ) : null}
      <ol className="list-decimal space-y-1.5 pl-5 text-xs font-medium text-sub">
        <li>「ショートカット」アプリを開いて、右上の「＋」を押す</li>
        <li>「アクションを追加」で「ボイスメモ」を検索し、「録音」を選ぶ</li>
        <li>
          名前を「<span className="font-semibold text-ink">{GURUPO_RECORD_SHORTCUT_NAME}</span>」に変える（一字違うと開けません）
        </li>
        <li>「完了」を押す</li>
      </ol>
      <p className="text-xs font-medium text-sub">
        取材を終えたとき用に、もう1つ「<span className="font-semibold text-ink">{GURUPO_STOP_SHORTCUT_NAME}</span>
        」（アクションは「App を開く」で「ボイスメモ」を選ぶ）も作っておくと、取材を完了したあとにボイスメモが開きます。
      </p>
      <div className={`grid grid-cols-1 gap-2 ${variant === "menu" ? "trw:grid-cols-3 trl:grid-cols-3" : ""}`}>
        <button
          type="button"
          onClick={onCopy}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control border-2 border-main bg-surface text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          <Copy className="h-4 w-4" />
          <span>{copied ? "コピーしました" : `「${GURUPO_RECORD_SHORTCUT_NAME}」をコピー`}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            openShortcutsApp();
          }}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control bg-main text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
        >
          <span>ショートカットアプリを開く</span>
        </button>
        {!done ? (
          <button
            type="button"
            onClick={onMarkedDone}
            className="flex min-h-[44px] w-full items-center justify-center rounded-control border-2 border-line bg-surface text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            作りました
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center justify-center rounded-control border-2 border-line bg-surface text-xs font-semibold text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            閉じる
          </button>
        )}
      </div>
      {variant === "session" ? (
        <p className="text-xs font-medium text-sub">
          ショートカットを作っておくと、取材を開始すると同時にボイスメモの録音が始まります。
        </p>
      ) : null}
    </div>
    </>
  );
}

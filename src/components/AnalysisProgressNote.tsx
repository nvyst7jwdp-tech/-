import { useEffect, useState } from "react";
import {
  ANALYSIS_STAGE_LABEL,
  getAnalysisProgress,
  subscribeAnalysisProgress,
  type AnalysisStage,
} from "../services/analysisProgress";
import { ANALYSIS_STUCK_MINUTES } from "../lib/analysisQuality";

function formatElapsed(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m >= 60) return `${Math.floor(m / 60)}時間${m % 60}分`;
  return m > 0 ? `${m}分${String(r).padStart(2, "0")}秒` : `${r}秒`;
}

const STALE_MINUTES = 10;

const STEPS: { stage: AnalysisStage; label: string }[] = [
  { stage: "prepare", label: "準備" },
  { stage: "upload", label: "送信" },
  { stage: "analyze", label: "分析" },
  { stage: "save", label: "保存" },
];

/**
 * 解析の4段階（準備・送信・分析・保存）を、点とつなぐ線で見せる。
 * 動かすのは色と線の幅だけ。いまの段階は文字（ANALYSIS_STAGE_LABEL）でも出ているので、読み上げからは外す。
 */
function AnalysisStepper({ stage }: { stage: AnalysisStage }) {
  const cur = STEPS.findIndex((x) => x.stage === stage);
  const fillPct = (Math.max(cur, 0) / (STEPS.length - 1)) * 100;
  return (
    <span aria-hidden="true" className="relative mt-2.5 grid grid-cols-4 text-center">
      <span className="absolute inset-x-[12.5%] top-[5px] h-0.5 bg-line">
        <span className="gurupo-step-fill block h-0.5 bg-success" style={{ width: `${fillPct}%` }} />
      </span>
      {STEPS.map((x, i) => (
        <span key={x.stage} className="relative flex flex-col items-center gap-1 text-xs font-medium">
          <span
            data-cur={i === cur}
            className={`gurupo-step-dot h-3 w-3 rounded-full border-2 ${
              i < cur
                ? "border-success bg-success"
                : i === cur
                ? "border-warning bg-warning"
                : "border-line-strong bg-surface"
            }`}
          />
          <span className={i === cur ? "text-ink" : "text-sub"}>{x.label}</span>
        </span>
      ))}
    </span>
  );
}

/**
 * 「解析中」の録音について、この端末で分かる範囲の進み具合を表示する。
 * - この端末で解析中：段階（準備/送信/分析/保存）・経過時間（パートの完了数が分かる経路のみ n/3 も表示）
 * - それ以外：録音保存からの経過時間と、止まっている可能性の案内
 */
export function AnalysisProgressNote({
  recordingId,
  recordedAt,
  analysisStartedAt,
  compact = false,
}: {
  recordingId: string;
  recordedAt: string;
  /** 再解析の開始時刻。あれば recordedAt より優先して経過時間の起点にする */
  analysisStartedAt?: string;
  compact?: boolean;
}) {
  const [progress, setProgress] = useState(() => getAnalysisProgress(recordingId));
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setProgress(getAnalysisProgress(recordingId));
    return subscribeAnalysisProgress(() => setProgress(getAnalysisProgress(recordingId)));
  }, [recordingId]);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  if (progress) {
    const elapsed = (now - progress.startedAt) / 1000;
    const partText =
      progress.partsTotal > 1
        ? `パート ${Math.min(progress.partsDone, progress.partsTotal)}/${progress.partsTotal} 完了`
        : "";
    return (
      <span className={compact ? "text-xs font-medium text-warning-text" : "min-w-0 flex-1 text-xs font-medium text-warning-text"}>
        <span className="gurupo-nowrap">{ANALYSIS_STAGE_LABEL[progress.stage]}</span>
        {partText ? <span className="gurupo-nowrap">（{partText}）</span> : null}
        ・経過 <span className="gurupo-nowrap">{formatElapsed(elapsed)}</span>
        {!compact && (
          <span className="mt-0.5 block text-xs font-medium text-warning-text">
            解析が終わるまでアプリを閉じずにお待ちください（長い音声は数分かかります）。
            {elapsed > STALE_MINUTES * 60 &&
              "10分以上かかっています。進まない場合は一度アプリを開き直し、「再解析」を押してください。"}
          </span>
        )}
        {!compact && <AnalysisStepper stage={progress.stage} />}
      </span>
    );
  }

  const fromAnalysisStart = Boolean(analysisStartedAt);
  const recordedMs = Date.parse(analysisStartedAt || recordedAt);
  const elapsed = Number.isFinite(recordedMs) ? (now - recordedMs) / 1000 : NaN;
  const stale = Number.isFinite(elapsed) && elapsed > ANALYSIS_STUCK_MINUTES * 60;
  const elapsedLabel = fromAnalysisStart ? "解析開始から" : "録音保存から";
  return (
    <span className={compact ? "text-xs font-medium text-warning-text" : "text-xs font-medium text-warning-text"}>
      文字起こし・分析中
      {Number.isFinite(elapsed) ? (
        <>
          ・<span className="gurupo-nowrap">{elapsedLabel} {formatElapsed(elapsed)}</span>
        </>
      ) : null}
      {stale && (
        <span className="mt-0.5 block text-xs font-medium text-warning-text">
          別の端末で解析中か、アプリを閉じたため止まっている可能性があります。進まない場合は「再解析」を押してください。
        </span>
      )}
    </span>
  );
}

import { useEffect, useState } from "react";
import {
  ANALYSIS_STAGE_LABEL,
  getAnalysisProgress,
  subscribeAnalysisProgress,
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
      <span className={compact ? "text-[11px] font-bold text-warning-text" : "text-xs font-bold text-warning-text"}>
        {ANALYSIS_STAGE_LABEL[progress.stage]}
        {partText ? `（${partText}）` : ""}・経過 {formatElapsed(elapsed)}
        {!compact && (
          <span className="mt-0.5 block text-[11px] font-medium text-warning-text">
            解析が終わるまでアプリを閉じずにお待ちください（長い音声は数分かかります）。
            {elapsed > STALE_MINUTES * 60 &&
              "10分以上かかっています。進まない場合は一度アプリを開き直し、「再解析」を押してください。"}
          </span>
        )}
      </span>
    );
  }

  const fromAnalysisStart = Boolean(analysisStartedAt);
  const recordedMs = Date.parse(analysisStartedAt || recordedAt);
  const elapsed = Number.isFinite(recordedMs) ? (now - recordedMs) / 1000 : NaN;
  const stale = Number.isFinite(elapsed) && elapsed > ANALYSIS_STUCK_MINUTES * 60;
  const elapsedLabel = fromAnalysisStart ? "解析開始から" : "録音保存から";
  return (
    <span className={compact ? "text-[11px] font-bold text-warning-text" : "text-xs font-bold text-warning-text"}>
      文字起こし・分析中
      {Number.isFinite(elapsed) ? `・${elapsedLabel} ${formatElapsed(elapsed)}` : ""}
      {stale && (
        <span className="mt-0.5 block text-[11px] font-medium text-warning-text">
          別の端末で解析中か、アプリを閉じたため止まっている可能性があります。進まない場合は「再解析」を押してください。
        </span>
      )}
    </span>
  );
}

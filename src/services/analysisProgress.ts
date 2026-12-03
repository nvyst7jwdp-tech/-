// 取材音声のAI解析の進み具合を、この端末のメモリ上だけで共有する小さなストア。
// Firestore には書き込まない（データ構造は変えない）。
// 別端末で始めた解析や、アプリを閉じて中断された解析はここに出てこない。

export type AnalysisStage = "prepare" | "upload" | "analyze" | "save";

export interface AnalysisProgress {
  stage: AnalysisStage;
  startedAt: number;
  partsTotal: number;
  partsDone: number;
}

const progressMap = new Map<string, AnalysisProgress>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function startAnalysisProgress(recordingId: string) {
  progressMap.set(recordingId, { stage: "prepare", startedAt: Date.now(), partsTotal: 0, partsDone: 0 });
  emit();
}

export function updateAnalysisProgress(recordingId: string, patch: Partial<AnalysisProgress>) {
  const cur = progressMap.get(recordingId);
  if (!cur) return;
  progressMap.set(recordingId, { ...cur, ...patch });
  emit();
}

export function finishAnalysisProgress(recordingId: string) {
  if (progressMap.delete(recordingId)) emit();
}

export function getAnalysisProgress(recordingId: string): AnalysisProgress | undefined {
  return progressMap.get(recordingId);
}

export function subscribeAnalysisProgress(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export const ANALYSIS_STAGE_LABEL: Record<AnalysisStage, string> = {
  prepare: "音声を準備中",
  upload: "音声を送信中",
  analyze: "AIが文字起こし・分析中",
  save: "結果を保存中",
};

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { prepareAnalysisAudioParts } from "../lib/audioMerge";
import { resolveAnalysisAudioMime } from "../lib/externalRecorder";
import { normalizeEventDate, normalizeEventTime } from "../lib/dateNormalize";
import { compareAppointments } from "../lib/interviewNextPick";
import { normalizeProductName, normalizeProductNameList } from "../data/productMaster";
import {
  ANALYSIS_CALL_TIMEOUT_MS,
  ANALYSIS_TOTAL_TIMEOUT_MS,
  AnalysisTimeoutError,
  fetchTextWithTimeout,
} from "../lib/fetchWithTimeout";
import { cleanTranscriptLoops, sanitizeScoreCard } from "../lib/analysisQuality";
import { checkTranscriptDocSize, checkTranscriptText, estimateStoredValueBytes, fitAnalysisWriteToDocLimit } from "../lib/transcriptImport";
export { estimateStoredValueBytes };
import {
  finishAnalysisProgress,
  startAnalysisProgress,
  updateAnalysisProgress,
} from "./analysisProgress";
import { deleteLocalAudio, getLocalAudio, saveLocalAudio } from "../lib/localAudioCache";
import type { UserProfile } from "../types/gurupo";
import {
  buildModelGenerationConfig,
  getPrioritizedGeminiModels,
  isUsableDiscoveredModel,
  isQuotaOrRateLimit,
  markModelQuotaExhausted,
} from "../lib/geminiFailover";

export type RecordingStatus = "uploading" | "processing" | "completed" | "error";
export type InterviewOutcome = "掲載のみ" | "再対応" | "契約済み";
export type RecordingType = "interview" | "full";

export type TranscriptTag = "要点" | "商材提案" | "アウト" | "フィードバック";

export interface TranscriptTurn {
  speaker: string;
  text: string;
  tags: TranscriptTag[];
  highlightReason?: string;
  summaryIndex?: number;
  evidenceQuote?: string;
}

export interface BundleSuggestion {
  title: string;
  products: string[];
  merit: string;
}

export interface ScoreBreakdownItem {
  label: string;
  score: number;
  max: number;
  comment: string;
}

export interface InterviewScoreCard {
  totalScore: number;
  maxScore: number;
  rank: "S" | "A" | "B" | "C";
  breakdown: ScoreBreakdownItem[];
  summaryComment: string;
}

export interface RecordingFeedback {
  goodPoints: string[];
  improvements: string[];
  nextAdvices?: string[];
  nextAdvice: string;
}

export interface ProductProposalItem {
  productName: string;
  evidence: string;
  evidences?: string[];
  planDetails?: string;
  priceRange?: string;
  cautions?: string;
  storeBenefit: string;
  missingInfo: string;
}

export interface RecordingTaskItem {
  id: string;
  text: string;
  done: boolean;
}

export interface RecordingRecord {
  id: string;
  title: string;
  ownerUid: string;
  ownerName: string;
  recordedAt: string;
  interviewDate: string;
  durationSec: number;
  audioUrl: string;
  storagePath: string;
  mimeType: string;
  recordingType: RecordingType;
  status: RecordingStatus;
  storeId?: string;
  storeName?: string;
  outcome?: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
  transcript: string;
  transcriptTurns: TranscriptTurn[];
  summaryPoints: string[];
  selectedProducts: string[];
  contractProducts: string[];
  productProposals: ProductProposalItem[];
  bundleSuggestions: BundleSuggestion[];
  scoreCard: InterviewScoreCard | null;
  tasks: RecordingTaskItem[];
  outPoints: string[];
  feedback: RecordingFeedback | null;
  analysisError?: string;
  /** 解析を始めた時刻（ISO）。「解析中のまま止まっている」判定の起点。古い録音には無い */
  analysisStartedAt?: string;
  processedAt?: string;
  /** 取材記録の元。「transcript」は文字起こしテキストから作った記録（音声なし。gurupo-transcript） */
  source?: RecordingSource;
  /** 取り込んだ文字起こしの原文（再解析で使う。gurupo-transcript） */
  sourceTranscript?: string;
  /** ボット録音で、ボットの文字起こしを待っている（gurupo-botmeet） */
  transcriptPending?: boolean;
  /** ボット録音の取材セッションID（開始と完了の合図をひも付ける。gurupo-botmeet） */
  botSessionId?: string;
  /** 解析結果をManusから貼り付けて作成した記録 */
  analysisSource?: "manus";
}

export type RecordingSource = "audio" | "transcript" | "bot";

export interface ScheduledInterviewStore {
  id: string;
  name: string;
  address: string;
  appointmentDate: string;
  appointmentTime: string;
  interviewerUid: string;
  interviewerName: string;
  ownerUid: string;
}

export function getLocalTodayYmd(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getLocalNowHm(now = new Date()): string {
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function mapRecordingDoc(id: string, data: Record<string, unknown>): RecordingRecord {
  const rawStatus = String(data.status ?? "completed");
  const status: RecordingStatus =
    rawStatus === "uploading" || rawStatus === "processing" || rawStatus === "error"
      ? rawStatus
      : "completed";

  const rawOutcome = String(data.outcome ?? "");
  const outcome: InterviewOutcome | undefined =
    rawOutcome === "掲載のみ" || rawOutcome === "再対応" || rawOutcome === "契約済み"
      ? rawOutcome
      : undefined;

  const recordingType: RecordingType =
    String(data.recordingType ?? "full") === "interview" ? "interview" : "full";

  const recordedAt = String(data.recordedAt ?? "");
  const interviewDate =
    typeof data.interviewDate === "string" && data.interviewDate
      ? data.interviewDate
      : recordedAt
      ? recordedAt.slice(0, 10)
      : getLocalTodayYmd();

  const fb = data.feedback as Record<string, unknown> | null | undefined;
  return {
    id,
    title: String(data.title ?? "取材録音"),
    ownerUid: String(data.ownerUid ?? ""),
    ownerName: String(data.ownerName ?? ""),
    recordedAt,
    interviewDate,
    durationSec: typeof data.durationSec === "number" ? data.durationSec : 0,
    audioUrl: String(data.audioUrl ?? ""),
    storagePath: String(data.storagePath ?? ""),
    mimeType: String(data.mimeType ?? "audio/webm"),
    recordingType,
    status,
    storeId: typeof data.storeId === "string" && data.storeId ? data.storeId : undefined,
    storeName: typeof data.storeName === "string" && data.storeName ? data.storeName : undefined,
    outcome,
    followUpDate:
      typeof data.followUpDate === "string" && data.followUpDate ? data.followUpDate : undefined,
    followUpTime:
      typeof data.followUpTime === "string" && data.followUpTime ? data.followUpTime : undefined,
    transcript: String(data.transcript ?? ""),
    transcriptTurns: Array.isArray(data.transcriptTurns)
      ? data.transcriptTurns
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .map((x) => ({
            speaker: String(x.speaker ?? "話者"),
            text: String(x.text ?? ""),
            tags: Array.isArray(x.tags) ? (x.tags.map(String) as TranscriptTag[]) : [],
            highlightReason: typeof x.highlightReason === "string" ? x.highlightReason : "",
            summaryIndex: typeof x.summaryIndex === "number" ? x.summaryIndex : undefined,
            evidenceQuote: typeof x.evidenceQuote === "string" ? x.evidenceQuote : undefined,
          }))
          .filter((x) => Boolean(x.text))
      : [],
    summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints.map(String) : [],
    selectedProducts: Array.isArray(data.selectedProducts)
      ? normalizeProductNameList(data.selectedProducts.map(String))
      : [],
    contractProducts: Array.isArray(data.contractProducts)
      ? normalizeProductNameList(data.contractProducts.map(String))
      : [],
    bundleSuggestions: Array.isArray(data.bundleSuggestions)
      ? data.bundleSuggestions
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .map((x) => ({
            title: String(x.title ?? ""),
            products: Array.isArray(x.products) ? normalizeProductNameList(x.products.map(String)) : [],
            merit: String(x.merit ?? ""),
          }))
          .filter((x) => Boolean(x.title))
      : [],
    // 読み取り時に正規化（項目ごとに満点で切り、合計・ランクを再計算）。保存データは書き換えない
    scoreCard: (() => {
      const sc = sanitizeScoreCard(data.scoreCard);
      return sc && sc.breakdown.length > 0 ? sc : null;
    })(),
    productProposals: Array.isArray(data.productProposals)
      ? data.productProposals
          .map((p): ProductProposalItem | null => {
            if (typeof p === "string") {
              return { productName: "商材提案", evidence: "", storeBenefit: p, missingInfo: "" };
            }
            if (p && typeof p === "object") {
              const obj = p as Record<string, unknown>;
              return {
                productName: normalizeProductName(String(obj.productName ?? "")),
                evidence: String(obj.evidence ?? ""),
                evidences: Array.isArray(obj.evidences) ? obj.evidences.map(String).filter(Boolean) : undefined,
                planDetails: typeof obj.planDetails === "string" ? obj.planDetails : undefined,
                priceRange: typeof obj.priceRange === "string" ? obj.priceRange : undefined,
                cautions: typeof obj.cautions === "string" ? obj.cautions : undefined,
                storeBenefit: String(obj.storeBenefit ?? ""),
                missingInfo: String(obj.missingInfo ?? ""),
              };
            }
            return null;
          })
          .filter((x): x is ProductProposalItem => Boolean(x))
      : [],
    tasks: Array.isArray(data.tasks)
      ? data.tasks.map((t: Record<string, unknown>, idx: number) => ({
          id: String(t.id ?? `task-${idx}`),
          text: String(t.text ?? ""),
          done: Boolean(t.done),
        }))
      : [],
    outPoints: Array.isArray(data.outPoints) ? data.outPoints.map(String) : [],
    feedback: fb
      ? {
          goodPoints: Array.isArray(fb.goodPoints) ? fb.goodPoints.map(String) : [],
          improvements: Array.isArray(fb.improvements) ? fb.improvements.map(String) : [],
          nextAdvices: Array.isArray(fb.nextAdvices) ? fb.nextAdvices.map(String) : [],
          nextAdvice: String(fb.nextAdvice ?? ""),
        }
      : null,
    analysisError:
      typeof data.analysisError === "string" && data.analysisError ? data.analysisError : undefined,
    analysisStartedAt:
      typeof data.analysisStartedAt === "string" && data.analysisStartedAt
        ? data.analysisStartedAt
        : undefined,
    processedAt: typeof data.processedAt === "string" ? data.processedAt : undefined,
    source:
      data.source === "transcript" ? "transcript" : data.source === "bot" ? "bot" : undefined,
    transcriptPending: data.transcriptPending === true ? true : undefined,
    botSessionId:
      typeof data.botSessionId === "string" && data.botSessionId ? data.botSessionId : undefined,
    analysisSource: data.analysisSource === "manus" ? "manus" : undefined,
    sourceTranscript:
      typeof data.sourceTranscript === "string" && data.sourceTranscript
        ? data.sourceTranscript
        : undefined,
  };
}

export function subscribeRecordings(
  profile: UserProfile,
  onChange: (items: RecordingRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onChange([]);
    return () => {};
  }
  const firestore = db;
  let activeUnsub: Unsubscribe = () => {};
  let disposed = false;

  const subscribeWithQuery = (q: ReturnType<typeof query>, allowFallback: boolean) => {
    activeUnsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => mapRecordingDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
        onChange(list);
      },
      (err) => {
        const msg = err instanceof Error ? err.message : "";
        if (allowFallback && /permission|insufficient/i.test(msg) && !disposed) {
          // Firestoreルール未反映時は自分の録音のみに自動フォールバック
          subscribeWithQuery(
            query(collection(firestore, "recordings"), where("ownerUid", "==", profile.uid)),
            false
          );
          return;
        }
        onError(err instanceof Error ? err : new Error("取材一覧の取得に失敗しました。"));
      }
    );
  };

  // メンバー全員が他メンバーの取材も閲覧可能
  subscribeWithQuery(query(collection(firestore, "recordings")), true);

  return () => {
    disposed = true;
    activeUnsub();
  };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("音声データの読み込みに失敗しました。"));
    reader.readAsDataURL(blob);
  });
}

interface AnalysisApiResponse {
  error?: string;
  transcript?: string;
  transcriptTurns?: TranscriptTurn[];
  summaryPoints?: string[];
  recommendedProducts?: string[];
  productProposals?: (ProductProposalItem | string)[];
  bundleSuggestions?: BundleSuggestion[];
  tasks?: string[];
  outPoints?: string[];
  feedback?: RecordingFeedback;
  scoreCard?: InterviewScoreCard | null;
  /** 保存はするが、画面に注意として出す文言（くり返し検出・一部パート欠落など） */
  analysisWarning?: string;
}

const REQUIRED_TASKS = [
  "オーナー様への感謝挨拶・お礼メッセージを伝える",
  "撮影した写真・素材をオーナー様へ提供する",
  "商材を獲得した場合、各商材に必要な準備物のご案内をする",
];

function ensureRequiredTasks(tasks: unknown): string[] {
  const list = Array.isArray(tasks) ? tasks.map((x) => String(x).trim()).filter(Boolean) : [];
  const result = [...list];
  for (let i = REQUIRED_TASKS.length - 1; i >= 0; i--) {
    const req = REQUIRED_TASKS[i];
    const hasSimilar = result.some((item) =>
      i === 0
        ? /感謝|お礼/.test(item)
        : i === 1
        ? /撮影|素材|写真/.test(item)
        : /準備物|必要書類|必要物/.test(item)
    );
    if (!hasSimilar) {
      result.unshift(req);
    }
  }
  return result;
}

export function computeFallbackScoreCard(params: {
  outcome?: InterviewOutcome;
  contractProducts?: string[];
  proposalCount?: number;
  durationSec?: number;
}): InterviewScoreCard {
  const contracts = params.contractProducts?.length ?? 0;
  const proposals = params.proposalCount ?? 0;
  const outcome = params.outcome;
  const isListingOnly = outcome === "掲載のみ";
  const maxScore = isListingOnly ? 90 : 100;

  const s1 = (params.durationSec ?? 0) >= 300 ? 10 : 7; // アイスブレイク・関係構築 (15)
  const s2 = proposals >= 4 ? 11 : proposals >= 2 ? 8 : 5; // 課題・ニーズ深掘り (15)
  const s3 = outcome === "契約済み" ? 12 : outcome === "再対応" ? 10 : 9; // ぐるポ価値伝達 (15)
  const s4 = proposals >= 5 ? 11 : proposals >= 3 ? 8 : 4; // 商材提案・クロスセル (15)
  const closingMax = isListingOnly ? 5 : 15;
  const s5 = outcome === "契約済み" ? Math.min(15, 9 + contracts * 2) : isListingOnly ? 2 : outcome === "再対応" ? 6 : 3; // クロージング (5 or 15)
  const s6 = outcome === "契約済み" ? 7 : outcome === "再対応" ? 6 : 4; // 切り返し・懸念対応 (10)
  const s7 = outcome === "再対応" ? 11 : outcome === "契約済み" ? 12 : 6; // 次回導線設計 (15)

  const totalScore = Math.min(maxScore, s1 + s2 + s3 + s4 + s5 + s6 + s7);
  const ratio = totalScore / maxScore;
  const rank: "S" | "A" | "B" | "C" =
    ratio >= 0.85 ? "S" : ratio >= 0.7 ? "A" : ratio >= 0.5 ? "B" : "C";

  return {
    totalScore,
    maxScore,
    rank,
    breakdown: [
      { label: "アイスブレイク・関係構築", score: s1, max: 15, comment: "雰囲気づくりと導入の丁寧さ" },
      { label: "課題・ニーズのヒアリング深掘り", score: s2, max: 15, comment: `${proposals}件の提案につながる課題聴取` },
      { label: "ぐるポ価値・掲載メリット伝達", score: s3, max: 15, comment: "掲載の意義と集客イメージ共有" },
      { label: "商材提案の的確さ・クロスセル", score: s4, max: 15, comment: "複数商材・セット提案の踏み込み" },
      { label: "クロージング・商材獲得力", score: s5, max: closingMax, comment: outcome === "契約済み" ? `${contracts}商材を獲得` : isListingOnly ? "掲載のみ（上限90点評価）" : "獲得までの一押しが課題" },
      { label: "切り返し・懸念（アウト）対応", score: s6, max: 10, comment: "オーナーの不安や断りへの対処" },
      { label: "次回アポ・今後の導線設計", score: s7, max: 15, comment: outcome === "再対応" ? "再対応アポを設定" : "次回アクションの具体化" },
    ],
    summaryComment: isListingOnly
      ? "掲載のみの取材として評価（90点満点）。商材提案の踏み込みと課題深掘りに改善余地があります。"
      : rank === "S" || rank === "A"
      ? "厳しい基準でも高水準のヒアリングと提案ができています。"
      : "お世辞抜きで見ると、課題の深掘りとクロージングの詰めがまだ甘い状態です。",
  };
}

async function uploadBlobToGeminiFilesApi(
  blob: Blob,
  mimeType: string,
  key: string,
  signal?: AbortSignal
): Promise<{ fileUri: string; mimeType: string } | null> {
  try {
    const cleanMime = (mimeType || blob.type || "audio/webm").split(";")[0].trim();
    const boundary = `gurupo_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const meta = JSON.stringify({ file: { display_name: `gurupo_${Date.now()}` } });
    const preamble = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: ${cleanMime}\r\n\r\n`;
    const epilogue = `\r\n--${boundary}--`;
    const body = new Blob([preamble, blob, epilogue]);
    const res = await fetchTextWithTimeout(
      `https://generativelanguage.googleapis.com/upload/v1beta/files?uploadType=multipart&key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
        body,
      },
      { timeoutMs: ANALYSIS_CALL_TIMEOUT_MS, signal }
    );
    if (!res.ok) return null;
    const json = JSON.parse(res.text) as { file?: { uri?: string; mimeType?: string } };
    const uri = json.file?.uri;
    if (!uri) return null;
    return { fileUri: uri, mimeType: json.file?.mimeType || cleanMime };
  } catch {
    return null;
  }
}

function dedupeStrings(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    const s = String(item ?? "").trim();
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

function mergeMultiPartAnalysisResults(parts: AnalysisApiResponse[]): AnalysisApiResponse {
  if (parts.length === 1) return parts[0];

  const allTurns: TranscriptTurn[] = [];
  const allSummaries: string[] = [];
  const allOutPoints: string[] = [];
  const allTasks: string[] = [];
  const allGood: string[] = [];
  const allImp: string[] = [];
  const allNext: string[] = [];
  const allRecommended: string[] = [];
  const proposalMap = new Map<string, ProductProposalItem>();
  const bundleMap = new Map<string, BundleSuggestion>();

  for (const part of parts) {
    const summaryOffset = allSummaries.length;
    const partSummaries = Array.isArray(part.summaryPoints)
      ? part.summaryPoints.map((x) => String(x).trim()).filter(Boolean)
      : [];
    allSummaries.push(...partSummaries);

    if (Array.isArray(part.transcriptTurns)) {
      for (const tr of part.transcriptTurns) {
        if (!tr || !String(tr.text ?? "").trim()) continue;
        allTurns.push({
          ...tr,
          summaryIndex:
            typeof tr.summaryIndex === "number" ? summaryOffset + tr.summaryIndex : undefined,
        });
      }
    }

    if (Array.isArray(part.outPoints)) {
      allOutPoints.push(...part.outPoints.map(String));
    }
    if (Array.isArray(part.tasks)) {
      allTasks.push(...part.tasks.map(String));
    }
    if (part.feedback) {
      if (Array.isArray(part.feedback.goodPoints)) allGood.push(...part.feedback.goodPoints.map(String));
      if (Array.isArray(part.feedback.improvements)) allImp.push(...part.feedback.improvements.map(String));
      if (Array.isArray(part.feedback.nextAdvices)) allNext.push(...part.feedback.nextAdvices.map(String));
    }
    if (Array.isArray(part.recommendedProducts)) {
      allRecommended.push(...part.recommendedProducts.map(String));
    }
    if (Array.isArray(part.productProposals)) {
      for (const raw of part.productProposals) {
        const item: ProductProposalItem =
          typeof raw === "string"
            ? { productName: "商材提案", evidence: "", storeBenefit: raw, missingInfo: "" }
            : raw;
        const name = String(item.productName ?? "").trim();
        if (!name || name === "ぐるポ掲載" || name === "ぐるポ") continue;
        const existing = proposalMap.get(name);
        const evList = dedupeStrings([
          ...(Array.isArray(item.evidences) ? item.evidences : []),
          ...(item.evidence ? [item.evidence] : []),
        ]);
        if (!existing) {
          proposalMap.set(name, {
            ...item,
            productName: name,
            evidences: evList,
            evidence: item.evidence || evList[0] || "",
          });
        } else {
          const mergedEv = dedupeStrings([...(existing.evidences ?? []), ...evList]);
          proposalMap.set(name, {
            ...existing,
            evidences: mergedEv,
            evidence: existing.evidence || item.evidence || mergedEv[0] || "",
            planDetails: existing.planDetails || item.planDetails,
            priceRange: existing.priceRange || item.priceRange,
            cautions: existing.cautions || item.cautions,
            storeBenefit: existing.storeBenefit || item.storeBenefit,
            missingInfo: existing.missingInfo || item.missingInfo,
          });
        }
      }
    }
    if (Array.isArray(part.bundleSuggestions)) {
      for (const b of part.bundleSuggestions) {
        if (!b?.title) continue;
        if (!bundleMap.has(b.title)) {
          bundleMap.set(b.title, b);
        }
      }
    }
  }

  // スコアカードの統合（各パートの7観点を平均統合）
  const validScores = parts
    .map((p) => sanitizeScoreCard(p.scoreCard))
    .filter((s): s is InterviewScoreCard => Boolean(s) && (s?.breakdown.length ?? 0) > 0);
  let mergedScoreCard: InterviewScoreCard | null = null;
  if (validScores.length > 0) {
    const maxScore = validScores[0].maxScore || 100;
    const baseBreakdown = validScores[0].breakdown ?? [];
    const breakdown: ScoreBreakdownItem[] = baseBreakdown.map((item, idx) => {
      const matching = validScores
        .map((sc) => sc.breakdown?.[idx])
        .filter((b): b is ScoreBreakdownItem => Boolean(b));
      const avg = Math.round(
        matching.reduce((acc, b) => acc + (b.score ?? 0), 0) / Math.max(1, matching.length)
      );
      return {
        label: item.label,
        max: item.max,
        score: Math.min(item.max, Math.max(0, avg)),
        comment: matching.map((m) => m.comment).filter(Boolean).slice(0, 2).join(" / "),
      };
    });
    const totalScore = Math.min(
      maxScore,
      breakdown.reduce((acc, b) => acc + b.score, 0)
    );
    const ratio = totalScore / Math.max(1, maxScore);
    const rank: "S" | "A" | "B" | "C" =
      ratio >= 0.85 ? "S" : ratio >= 0.7 ? "A" : ratio >= 0.5 ? "B" : "C";
    mergedScoreCard = {
      totalScore,
      maxScore,
      rank,
      breakdown,
      summaryComment: validScores.map((s) => s.summaryComment).filter(Boolean).join(" "),
    };
  }

  const dedupedNext = dedupeStrings(allNext);
  return {
    transcriptTurns: allTurns,
    transcript: allTurns.map((tr) => `【${tr.speaker}】${tr.text}`).join("\n\n"),
    summaryPoints: dedupeStrings(allSummaries),
    recommendedProducts: dedupeStrings(allRecommended),
    productProposals: Array.from(proposalMap.values()),
    bundleSuggestions: Array.from(bundleMap.values()),
    tasks: dedupeStrings(allTasks),
    outPoints: dedupeStrings(allOutPoints),
    feedback: {
      goodPoints: dedupeStrings(allGood),
      improvements: dedupeStrings(allImp),
      nextAdvices: dedupedNext,
      nextAdvice:
        dedupedNext[0] ||
        parts.map((p) => p.feedback?.nextAdvice).filter(Boolean)[0] ||
        "次回は課題の深掘りと商材提案をさらに強化しましょう。",
    },
    scoreCard: mergedScoreCard,
  };
}

/** テスト用に公開（文字起こしテキストの解析経路を、偽のGeminiで確かめる。gurupo-transcript） */
export async function analyzeDirectlyWithGeminiClient(params: {
  audioParts: { base64Audio: string; mimeType: string }[];
  rawBlobs?: Blob[];
  title: string;
  storeName?: string;
  speakerName: string;
  recordingType: RecordingType;
  onProgress?: (p: { stage: "upload" | "analyze"; partsTotal: number; partsDone: number }) => void;
  /** 解析全体の時間切れ（中断）用 */
  signal?: AbortSignal;
  /** 保存時の recordings.mimeType。Blob に種類がないときの基準にする */
  mimeType: string;
  /**
   * 文字起こしテキストから解析するとき（gurupo-transcript）。
   * あるときは音声を送らず、このテキストを1回だけ解析する（分割しない）。
   */
  transcriptText?: string;
}): Promise<AnalysisApiResponse> {
  const fromTranscript = Boolean(params.transcriptText && params.transcriptText.trim());
  const key = String(import.meta.env.VITE_GEMINI_API_KEY ?? "").trim();
  if (!key) {
    throw new Error("音声サイズが大きいため直接解析を試みましたが、VITE_GEMINI_API_KEY が未設定です。");
  }

  type GeminiContentPart =
    | { fileData: { mimeType: string; fileUri: string } }
    | { inlineData: { mimeType: string; data: string } }
    | { text: string };
  let mediaParts: GeminiContentPart[] = [];

  if (fromTranscript) {
    mediaParts = [
      {
        text: `【取材の文字起こし（テキスト）】\n${(params.transcriptText ?? "").trim()}`,
      },
    ];
  } else if (params.rawBlobs && params.rawBlobs.length > 0) {
    params.onProgress?.({ stage: "upload", partsTotal: params.rawBlobs.length, partsDone: 0 });
    const uploaded = await Promise.all(
      params.rawBlobs.map((b) =>
        // 保存時と同じMIMEで解析に渡す（gurupo-extrec2）
        uploadBlobToGeminiFilesApi(b, resolveAnalysisAudioMime(b, params.mimeType), key, params.signal)
      )
    );
    if (uploaded.every((u) => u !== null)) {
      mediaParts = uploaded.map((u) => ({
        fileData: { mimeType: u!.mimeType, fileUri: u!.fileUri },
      }));
    }
  }

  if (mediaParts.length === 0) {
    mediaParts = params.audioParts.map((pt) => ({
      inlineData: {
        mimeType: resolveAnalysisAudioMime({ type: pt.mimeType }, params.mimeType),
        data: pt.base64Audio,
      },
    }));
  }
  const typeLabel =
    params.recordingType === "interview"
      ? "インタビュー（前半）"
      : "取材全体（インタビュー＋ぐるポ説明＋今後について）";
  const prompt = `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業コーチです。
${
    fromTranscript
      ? `以下の取材の文字起こし（${typeLabel}）を読み、内容を整理した文字起こしと営業分析を以下のJSON形式で出力してください。\nこの文字起こしは、取材に同席した記録係が作ったものです。発言の内容は変えず、言い回しはできるだけそのまま残してください。`
      : `添付の音声（${typeLabel}）を聞き取り、文字起こしと営業分析を以下のJSON形式で出力してください。`
  }

【録音メタ情報】
- タイトル: ${params.title}
- 店舗名: ${params.storeName || "未指定"}
- 担当者: ${params.speakerName}
- 種別: ${typeLabel}

【出力ルール】
1. transcriptTurns: ${
    fromTranscript
      ? "文字起こしを発言単位で整え、「取材担当」と「オーナー」の話者ごとに分けて"
      : "音声を高精度に丁寧に文字起こしし、「取材担当」と「オーナー」の話者ごとに発言単位で分割して"
  } { speaker, text, tags, highlightReason, summaryIndex, evidenceQuote } の配列で出力してください。
   - text は適度に改行（\n）を入れ、読みやすく整えてください。
   - tags には該当する場合のみ "要点", "商材提案", "アウト", "フィードバック" を付与してください（※「タスク」は文字起こしに反映不要なのでタグ付けしないでください）。
   - summaryIndex: tags に "要点" を含む場合、対応する summaryPoints の0始まりインデックス（0, 1, 2...）を入れてください。
   - evidenceQuote: 要点や商材提案の根拠となった発言内の具体的なフレーズ（10〜40字程度）を入れてください（UIで下線・囲み強調します）。
2. transcript: transcriptTurns を「【取材担当】...\n\n【オーナー】...」の形式でまとめた全文文字列。
3. summaryPoints（最低5個以上・上限なし）: 大切な内容を最低5個、上限なしで漏れなく抽出してください。
4. productProposals（上限なし・可能な限り多く抽出、ただし「ぐるポ掲載」は除外）:
   - ※重要：「ぐるポ掲載」は提案から必ず除外してください。
   - 以下の【商材マスタ（ぐるポ掲載除く）】から該当する可能性がある商材をすべて抽出し、以下を必ず出力してください:
     - productName: 商材マスタの正確な商材名
     - evidences: 明確な選択根拠の配列（最低3つ以上！会話内の発言・課題・店舗状況など）
     - evidence: evidences を1文にまとめた要約
     - planDetails: プラン内容の具体的な説明
     - priceRange: 想定される価格帯・料金体系（初期費用・月額目安など）
     - cautions: 提案・導入時の注意点（契約条件・違約金・確認事項など）
     - storeBenefit: お店にとっての具体的なメリット
     - missingInfo: 追加で確認したい情報
   - bundleSuggestions: 2つ以上でセット割等になるお得プランがあれば { title, products, merit } の配列で出力。
   【商材マスタ（ぐるポ掲載除く）】
   - デリバリー: 出前館, Uber Eats, Rocket Now（ロケットナウ）
   - USEN関連: U-POWER, USEN光 plus, U-SPOT biz, USEN PAY, USEN MUSIC（Wi-Fiプラン）, USEN MUSIC（LTEプラン）
   - 光回線・インターネット: au光, TCOM光・TNC光 転用（1G）, TCOM光・TNC光 新規（1G）, BBIQ, ドコモ光（T）新規・ペアなし（ISP：OCN）, BBIQ（T）取次, ドコモ光（T）新規・ペアあり（ISP：GMO）, TCOM光・TNC光 事業者変更, 光ネクスト（マンション）, ドコモ光（T）事業者変更（ISP：GMO）, eo光（トスアップ）, TCOM光・TNC光 新規（10G）, ポケットWi-Fi（Go-Fi）, ドコモ光（T）転用（ISP：GMO）, SBair（ソフトバンク）, 光ネクスト（ファミリー）, SB光（ソフトバンク）, eo光, コミファホームwifi
   - エアコン: エアコン（日立）, エアコン（三菱）, エアコン（ダイキン）, エアコン（東芝）
   - クレジットカード: クレジットカード（セゾン／プラチナ）, セゾンプラチナ・ビジネスカード（T）, クレジットカード（セゾン／コバルト）
   - 電気: エネパル／従量電灯：〜1500KWH以上, エネパル／従量電灯：〜1000KWH以上, エネパル／従量電灯：〜500KWH以上, エネパル／動力：一律, ドコモ電気, アルカナエナジーおうち電気（スイッチング）
   - 不動産・売却関連: 保険マンモス, いえかつLIFE, リビンマッチ, ズバット不動産売却, Re-Guide（リガイド）
   - 法人携帯: Sb法人携帯
   - その他: Lenovo Pro 法人会員登録, スマモニ, プレミアムウォーター, ポケットリサーチ
   ※ recommendedProducts には productProposals で提案した商材名（「ぐるポ掲載」除く）をすべて配列で入れてください。
5. tasks: 以下の必須3タスクを必ず含め、会話由来のタスクも抽出（文字起こしへの反映は不要）:
   ・「オーナー様への感謝挨拶・お礼メッセージを伝える」
   ・「撮影した写真・素材をオーナー様へ提供する」
   ・「商材を獲得した場合、各商材に必要な準備物のご案内をする」
6. outPoints（最低8〜15個以上・上限なし）: 完璧な取材は少ない前提で、小さな懸念点・断り文句・説明不足・確認漏れ・失注リスクを多めに抽出してください。
7. feedback: 良かった点（goodPoints）・悪かった点/改善点（improvements）・次回提案（nextAdvices）をそれぞれ最低5個以上出力＋ nextAdvice。
8. scoreCard: お世辞抜きで厳しめに採点してください。
   - 掲載のみ（商材契約なし）の場合は maxScore: 90（90点満点）とし、クロージング項目をmax: 5で採点。契約済み等は maxScore: 100。
   - 項目を7つに細かく分け、できている項目・できていない項目で点数に明確なバラつきを出してください:
     1) アイスブレイク・関係構築 (max: 15)
     2) 課題・ニーズのヒアリング深掘り (max: 15)
     3) ぐるポ価値・掲載メリット伝達 (max: 15)
     4) 商材提案の的確さ・クロスセル (max: 15)
     5) クロージング・商材獲得力 (max: 15 ※掲載のみは max: 5)
     6) 切り返し・懸念（アウト）対応 (max: 10)
     7) 次回アポ・今後の導線設計 (max: 15)
   - 各項目の score は 0〜その項目の max の整数にしてください（max を超えない）。label と max は上記7項目のものをそのまま使い、totalScore は7項目の score の合計にしてください。
9. 同じ文・同じフレーズを繰り返して出力しないでください。聞き取れない・同じ発言が続く箇所は「（聞き取れず）」と1回だけ書いて先に進み、音声の最後まで書き切ってください。

必ずJSON形式のみで出力してください:
{
  "transcriptTurns": [{ "speaker": "取材担当", "text": "発言", "tags": ["要点"], "highlightReason": "理由" }],
  "transcript": "文字起こし全文",
  "summaryPoints": ["要点1"],
  "recommendedProducts": ["U-POWER"],
  "productProposals": [{ "productName": "U-POWER", "evidence": "根拠", "storeBenefit": "メリット", "missingInfo": "追加確認事項" }],
  "bundleSuggestions": [{ "title": "まとめ割", "products": ["U-POWER", "USEN光 plus"], "merit": "メリット" }],
  "tasks": ["オーナー様への感謝メッセージを伝える", "商材を獲得した場合、各商材に必要な準備物のご案内をする"],
  "outPoints": ["注意点1"],
  "feedback": {
    "goodPoints": ["良かった点1", "良かった点2", "良かった点3"],
    "improvements": ["改善点1", "改善点2", "改善点3"],
    "nextAdvices": ["次回提案1", "次回提案2", "次回提案3"],
    "nextAdvice": "次回への総括"
  },
  "scoreCard": {
    "totalScore": 75,
    "maxScore": 100,
    "rank": "A",
    "breakdown": [
      { "label": "アイスブレイク・関係構築", "score": 12, "max": 15, "comment": "コメント" },
      { "label": "課題・ニーズのヒアリング深掘り", "score": 11, "max": 15, "comment": "コメント" },
      { "label": "ぐるポ価値・掲載メリット伝達", "score": 12, "max": 15, "comment": "コメント" },
      { "label": "商材提案の的確さ・クロスセル", "score": 11, "max": 15, "comment": "コメント" },
      { "label": "クロージング・商材獲得力", "score": 9, "max": 15, "comment": "コメント（掲載のみは max: 5）" },
      { "label": "切り返し・懸念（アウト）対応", "score": 7, "max": 10, "comment": "コメント" },
      { "label": "次回アポ・今後の導線設計", "score": 13, "max": 15, "comment": "コメント" }
    ],
    "summaryComment": "総評"
  }
}`;

  type GeminiResp = {
    error?: { message?: string };
    candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  };
  type GeminiAttempt = { ok: boolean; status: number; msg: string; data: GeminiResp };

  const analyzeSingleGroup = async (
    groupParts: GeminiContentPart[],
    partHeader: string
  ): Promise<AnalysisApiResponse> => {
    const signal = params.signal;
    const callModel = async (modelName: string, temperature: number): Promise<GeminiAttempt> => {
      const clean = modelName.replace(/^models\//, "");
      let r;
      try {
        r = await fetchTextWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(clean)}:generateContent?key=${encodeURIComponent(key)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    ...groupParts,
                    { text: partHeader ? `${partHeader}\n\n${prompt}` : prompt },
                  ],
                },
              ],
              generationConfig: buildModelGenerationConfig(clean, {
                temperature,
                responseMimeType: "application/json",
                maxTokens25: 32768,
              }),
            }),
          },
          { timeoutMs: ANALYSIS_CALL_TIMEOUT_MS, signal }
        );
      } catch (err) {
        // 解析全体の時間切れは上へ。1回の呼び出しの時間切れは次のモデルへ回す
        if (signal?.aborted) throw err;
        if (err instanceof AnalysisTimeoutError) {
          return { ok: false, status: 408, msg: "AIの応答がタイムアウトしました。", data: {} };
        }
        return {
          ok: false,
          status: 500,
          msg: err instanceof Error ? err.message : "Gemini API呼び出しに失敗しました。",
          data: {},
        };
      }
      let parsedResp: GeminiResp = {};
      try {
        parsedResp = JSON.parse(r.text) as GeminiResp;
      } catch {
        return { ok: false, status: r.status, msg: r.text.slice(0, 140), data: parsedResp };
      }
      return { ok: r.ok, status: r.status, msg: parsedResp.error?.message || "", data: parsedResp };
    };

    let lastFailure = "";
    let sawHttpFailure = false;
    let heavyAttempts = 0;
    let loopFallback: { value: AnalysisApiResponse; ratio: number } | null = null;
    const MAX_LOOP_ATTEMPTS = 3; // くり返しが出たとき、別モデル／温度を上げて試し直す回数（初回を含む）

    // 1回ぶんの応答を点検する。使えるなら結果、使えないなら null（理由は lastFailure）
    const inspect = (data: GeminiResp): AnalysisApiResponse | null => {
      const cand = data.candidates?.[0];
      const reason = cand?.finishReason;
      if (reason && reason !== "STOP") {
        lastFailure =
          reason === "MAX_TOKENS"
            ? "AIの出力が長すぎて途中で切れました。"
            : `AIの応答が途中で終了しました（${reason}）。`;
        return null;
      }
      const rawText = cand?.content?.parts?.[0]?.text ?? "";
      const cleaned = rawText
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();
      if (!cleaned) {
        lastFailure = "AIの応答が空でした。";
        return null;
      }
      let parsed: AnalysisApiResponse;
      try {
        parsed = JSON.parse(cleaned) as AnalysisApiResponse;
      } catch {
        lastFailure = "AIの応答を読み取れませんでした（JSONが壊れています）。";
        return null;
      }
      // 同じ文のくり返し（ループ）を折りたたむ。ほぼループなら別モデルで試し直す
      const turnsIn = (Array.isArray(parsed.transcriptTurns) ? parsed.transcriptTurns : []).filter(
        (t): t is TranscriptTurn => Boolean(t && typeof t === "object")
      );
      const cleanedLoop = cleanTranscriptLoops(
        turnsIn.map((t) => ({ ...t, speaker: String(t.speaker ?? "話者"), text: String(t.text ?? "") })),
        String(parsed.transcript ?? "")
      );
      const value: AnalysisApiResponse = {
        ...parsed,
        transcriptTurns: cleanedLoop.turns,
        transcript: cleanedLoop.transcript,
      };
      if (cleanedLoop.heavy) {
        heavyAttempts += 1;
        lastFailure = "文字起こしが同じ文のくり返しになりました。";
        if (!loopFallback || cleanedLoop.removedRatio < loopFallback.ratio) {
          loopFallback = { value, ratio: cleanedLoop.removedRatio };
        }
        return null;
      }
      return value;
    };

    const tryModels = async (models: string[]): Promise<AnalysisApiResponse | null> => {
      for (const m of models) {
        if (signal?.aborted) throw new AnalysisTimeoutError();
        // くり返しが出たあとの試し直しは、温度を上げて同じ出力に陥りにくくする
        const attempt = await callModel(m, heavyAttempts > 0 ? 0.7 : 0.3);
        if (!attempt.ok) {
          sawHttpFailure = true;
          lastFailure = attempt.msg || lastFailure;
          if (isQuotaOrRateLimit(attempt.status, attempt.msg)) markModelQuotaExhausted(m);
          continue;
        }
        const good = inspect(attempt.data);
        if (good) return good;
        if (heavyAttempts >= MAX_LOOP_ATTEMPTS) break;
      }
      return null;
    };

    let result = await tryModels(getPrioritizedGeminiModels());
    if (!result && !loopFallback && sawHttpFailure && !signal?.aborted) {
      try {
        const listRes = await fetchTextWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
          {},
          { timeoutMs: 30_000, signal }
        );
        if (listRes.ok) {
          const listJson = JSON.parse(listRes.text) as {
            models?: { name?: string; supportedGenerationMethods?: string[] }[];
          };
          const discovered = (listJson.models ?? [])
            .filter(
              (m) =>
                m.name &&
                m.supportedGenerationMethods?.includes("generateContent") &&
                isUsableDiscoveredModel(m.name)
            )
            .map((m) => (m.name as string).replace(/^models\//, ""));
          const poolSet = new Set(getPrioritizedGeminiModels());
          const extra = getPrioritizedGeminiModels(discovered).filter((m) => !poolSet.has(m));
          result = await tryModels(extra.slice(0, 8));
        }
      } catch (err) {
        if (signal?.aborted) throw err;
      }
    }

    if (!result && loopFallback) {
      // 何度試してもほぼループ：くり返しを省いた結果を残し、注意を付ける（画面から再解析できる）
      const fb = (loopFallback as { value: AnalysisApiResponse }).value;
      return {
        ...fb,
        analysisWarning:
          "文字起こしの一部が同じ文のくり返しになったため省略しました。内容が足りない場合は「再解析」を押してください。",
      };
    }
    if (!result) {
      throw new Error(lastFailure || "Gemini APIでの解析に失敗しました。");
    }
    return result;
  };

  if (mediaParts.length <= 1) {
    params.onProgress?.({ stage: "analyze", partsTotal: 1, partsDone: 0 });
    return analyzeSingleGroup(mediaParts, "");
  }

  // 長時間音声（2〜3パート分割済み）を並列解析し、最後に1つの取材結果へ統合
  let partsDone = 0;
  params.onProgress?.({ stage: "analyze", partsTotal: mediaParts.length, partsDone });
  const settled = await Promise.allSettled(
    mediaParts.map((part, idx) =>
      analyzeSingleGroup(
        [part],
        `【パート ${idx + 1} / ${mediaParts.length}】これは長時間取材音声の第${idx + 1}パートです。このパートの内容を漏れなく文字起こし・分析してください。`
      ).finally(() => {
        partsDone += 1;
        params.onProgress?.({ stage: "analyze", partsTotal: mediaParts.length, partsDone });
      })
    )
  );

  const succeededParts = settled
    .filter((r): r is PromiseFulfilledResult<AnalysisApiResponse> => r.status === "fulfilled")
    .map((r) => r.value);

  if (succeededParts.length === 0) {
    const firstErr = settled.find((r): r is PromiseRejectedResult => r.status === "rejected");
    throw new Error(
      firstErr?.reason instanceof Error
        ? firstErr.reason.message
        : "分割音声のAI解析に失敗しました。"
    );
  }

  const merged = mergeMultiPartAnalysisResults(succeededParts);
  const warnings: string[] = [];
  const failedCount = mediaParts.length - succeededParts.length;
  if (failedCount > 0) {
    warnings.push(
      `長い音声の${failedCount}パートが解析できず、その部分は結果に含まれていません。「再解析」を押してください。`
    );
  }
  for (const part of succeededParts) {
    if (part.analysisWarning && !warnings.includes(part.analysisWarning)) {
      warnings.push(part.analysisWarning);
    }
  }
  if (warnings.length > 0) merged.analysisWarning = warnings.join(" ");
  return merged;
}

export async function runBackgroundServerAnalysis(params: {
  recordingId: string;
  audioUrl: string;
  base64Audio?: string;
  audioParts?: { base64Audio: string; mimeType: string }[];
  rawBlobs?: Blob[];
  mimeType: string;
  title: string;
  storeName?: string;
  speakerName: string;
  recordingType: RecordingType;
  /** 文字起こしテキストから解析する（音声なし。gurupo-transcript） */
  transcriptText?: string;
}): Promise<void> {
  if (!db) return;
  const docRef = doc(db, "recordings", params.recordingId);
  const transcriptText = (params.transcriptText ?? "").trim();
  startAnalysisProgress(params.recordingId);
  // 解析全体の時間切れ（再試行を含めて約10分）。超えたら中断して error にし、画面の「再解析」へ誘導する
  const deadline = new AbortController();
  const deadlineTimer = setTimeout(() => deadline.abort(), ANALYSIS_TOTAL_TIMEOUT_MS);
  try {
    const parts: { base64Audio: string; mimeType: string }[] =
      params.audioParts && params.audioParts.length > 0 ? [...params.audioParts] : [];

    if (parts.length === 0 && (!params.rawBlobs || params.rawBlobs.length === 0)) {
      let rawBase64 = params.base64Audio ?? "";
      if (!rawBase64 && params.audioUrl.startsWith("data:")) {
        const idx = params.audioUrl.indexOf(",");
        rawBase64 = idx >= 0 ? params.audioUrl.slice(idx + 1) : "";
      }
      if (rawBase64) {
        parts.push({ base64Audio: rawBase64, mimeType: params.mimeType });
      }
    }

    if (
      !transcriptText &&
      parts.length === 0 &&
      (!params.rawBlobs || params.rawBlobs.length === 0)
    ) {
      throw new Error("音声データが見つかりませんでした。");
    }

    const clientKey = String(import.meta.env.VITE_GEMINI_API_KEY ?? "").trim();
    let data: AnalysisApiResponse | null = null;

    if (transcriptText) {
      // 文字起こしは分割せず、同じプロンプト・同じモデル切り替えで1回ぶんだけ解析する（gurupo-transcript）
      if (!clientKey) {
        throw new Error("AI解析の設定が見つからないため、文字起こしを解析できませんでした。");
      }
      updateAnalysisProgress(params.recordingId, { stage: "analyze", partsTotal: 1, partsDone: 0 });
      data = await analyzeDirectlyWithGeminiClient({
        audioParts: [],
        transcriptText,
        title: params.title,
        storeName: params.storeName,
        speakerName: params.speakerName,
        recordingType: params.recordingType,
        signal: deadline.signal,
        mimeType: "",
      });
    } else if (clientKey) {
      // 直接Gemini API（バイナリFiles API優先）で90分超の音声も最適分割（最大3パート）＆並列解析
      let preparedBlobs = params.rawBlobs;
      if (preparedBlobs && preparedBlobs.length > 0) {
        preparedBlobs = await prepareAnalysisAudioParts(preparedBlobs);
      }
      if (parts.length === 0 && (!preparedBlobs || preparedBlobs.length === 0)) {
        throw new Error("音声データが見つかりませんでした。");
      }
      data = await analyzeDirectlyWithGeminiClient({
        audioParts: parts,
        rawBlobs: preparedBlobs,
        title: params.title,
        storeName: params.storeName,
        speakerName: params.speakerName,
        recordingType: params.recordingType,
        onProgress: (p) => updateAnalysisProgress(params.recordingId, p),
        signal: deadline.signal,
        mimeType: params.mimeType,
      });
    } else {
      updateAnalysisProgress(params.recordingId, {
        stage: "analyze",
        // サーバー経由はパートごとの完了を端末側で知る方法がない。
        // 「0/N」と出し続けないよう partsTotal=0（パート表示なし）にして段階と経過時間だけ見せる。
        partsTotal: 0,
        partsDone: 0,
      });
      if (parts.length === 0 && params.rawBlobs && params.rawBlobs.length > 0) {
        for (const b of params.rawBlobs) {
          const du = await blobToDataUrl(b);
          const idx = du.indexOf(",");
          const b64 = idx >= 0 ? du.slice(idx + 1) : "";
          // 保存時と同じMIMEで解析に渡す（gurupo-extrec2）
          if (b64) parts.push({ base64Audio: b64, mimeType: resolveAnalysisAudioMime(b, params.mimeType) });
        }
      }
      const res = await fetchTextWithTimeout(
        "/api/analyze-recording",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            audioParts: parts,
            mimeType: params.mimeType,
            title: params.title,
            storeName: params.storeName ?? "",
            speakerName: params.speakerName,
            recordingType: params.recordingType,
          }),
        },
        { timeoutMs: ANALYSIS_TOTAL_TIMEOUT_MS, signal: deadline.signal }
      );
      const rawText = res.text;
      let parsed: AnalysisApiResponse = {};
      try {
        parsed = JSON.parse(rawText) as AnalysisApiResponse;
      } catch {
        parsed = { error: rawText.slice(0, 140) || `HTTP ${res.status}` };
      }
      if (res.ok) {
        data = parsed;
      } else {
        throw new Error(parsed.error || "サーバーでのAI解析に失敗しました。");
      }
    }

    // サーバー経路の結果にも、くり返しの折りたたみと採点の正規化をかける（クライアント経路は適用済み）
    let analysisWarning = data.analysisWarning ?? "";
    {
      const turnsIn = (Array.isArray(data.transcriptTurns) ? data.transcriptTurns : []).filter(
        (t): t is TranscriptTurn => Boolean(t && typeof t === "object")
      );
      const loopClean = cleanTranscriptLoops(
        turnsIn.map((t) => ({ ...t, speaker: String(t.speaker ?? "話者"), text: String(t.text ?? "") })),
        String(data.transcript ?? "")
      );
      data = { ...data, transcriptTurns: loopClean.turns, transcript: loopClean.transcript };
      if (loopClean.heavy && !analysisWarning) {
        analysisWarning =
          "文字起こしの一部が同じ文のくり返しになったため省略しました。内容が足りない場合は「再解析」を押してください。";
      }
    }
    const safeScoreCard = sanitizeScoreCard(data.scoreCard);

    const tasks: RecordingTaskItem[] = ensureRequiredTasks(data.tasks).map((text, idx) => ({
      id: `t-${Date.now()}-${idx}`,
      text,
      done: false,
    }));

    const cleanProposals: ProductProposalItem[] = Array.isArray(data.productProposals)
      ? data.productProposals
          .map((p) =>
            typeof p === "string"
              ? { productName: "商材提案", evidence: "", storeBenefit: p, missingInfo: "" }
              : {
                  productName: String(p.productName ?? "").trim(),
                  evidence: String(p.evidence ?? "").trim(),
                  ...(Array.isArray(p.evidences) ? { evidences: p.evidences.map(String).filter(Boolean) } : {}),
                  ...(p.planDetails ? { planDetails: String(p.planDetails).trim() } : {}),
                  ...(p.priceRange ? { priceRange: String(p.priceRange).trim() } : {}),
                  ...(p.cautions ? { cautions: String(p.cautions).trim() } : {}),
                  storeBenefit: String(p.storeBenefit ?? "").trim(),
                  missingInfo: String(p.missingInfo ?? "").trim(),
                }
          )
          .filter((p) => p.productName !== "ぐるポ掲載" && p.productName !== "ぐるポ" && (p.productName || p.storeBenefit))
      : [];

    const cleanRecommended = Array.isArray(data.recommendedProducts)
      ? data.recommendedProducts.map(String).filter((x) => x && x !== "ぐるポ掲載" && x !== "ぐるポ")
      : [];

    const turns: TranscriptTurn[] = Array.isArray(data.transcriptTurns)
      ? data.transcriptTurns
          .filter((x) => x && String(x.text ?? "").trim())
          .map((x) => ({
            speaker: String(x.speaker || "話者").trim(),
            text: String(x.text || "").trim(),
            tags: Array.isArray(x.tags) ? (x.tags.map(String) as TranscriptTag[]) : [],
            highlightReason: String(x.highlightReason || "").trim(),
            ...(typeof x.summaryIndex === "number" ? { summaryIndex: x.summaryIndex } : {}),
            ...(x.evidenceQuote ? { evidenceQuote: String(x.evidenceQuote).trim() } : {}),
          }))
      : [];

    const fallbackTranscript =
      String(data.transcript ?? "").trim() ||
      turns.map((tr) => `【${tr.speaker}】${tr.text}`).join("\n\n");

    updateAnalysisProgress(params.recordingId, { stage: "save" });
    const completedPayload = {
      status: "completed" as const,
      transcript: fallbackTranscript,
      transcriptTurns: turns,
      summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints : [],
      ...(cleanRecommended.length > 0 ? { selectedProducts: cleanRecommended } : {}),
      productProposals: cleanProposals,
      bundleSuggestions: Array.isArray(data.bundleSuggestions) ? data.bundleSuggestions : [],
      tasks,
      outPoints: Array.isArray(data.outPoints) ? data.outPoints : [],
      feedback: data.feedback ?? null,
      scoreCard:
        safeScoreCard && safeScoreCard.breakdown.length > 0
          ? safeScoreCard
          : computeFallbackScoreCard({
              proposalCount: cleanProposals.length,
            }),
      // 完了していても、注意（くり返し省略・一部パート欠落）があれば画面に出す
      analysisError: analysisWarning,
      processedAt: new Date().toISOString(),
    };
    // 書き込む直前に実測し、1件の上限を超えそうなら解析結果を減らす（gurupo-transcriptfix2）
    let existingData: Record<string, unknown> | undefined;
    try {
      const snap = await getDoc(docRef);
      if (snap.exists()) existingData = snap.data() as Record<string, unknown>;
    } catch {
      existingData = params.transcriptText
        ? { sourceTranscript: params.transcriptText }
        : {};
    }
    const fitted = fitAnalysisWriteToDocLimit(existingData, completedPayload);
    await updateDoc(docRef, fitted.payload);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI解析に失敗しました。";
    await updateDoc(docRef, {
      status: "error",
      analysisError: msg,
      processedAt: new Date().toISOString(),
    });
    throw err instanceof Error ? err : new Error(msg);
  } finally {
    clearTimeout(deadlineTimer);
    finishAnalysisProgress(params.recordingId);
  }
}

export async function reanalyzeRecording(rec: RecordingRecord): Promise<void> {
  if (!db) throw new Error("データベースに接続できません。");
  // 文字起こしから作った記録・ボット録音の記録は、保存してある原文で解析し直す（音声はない。gurupo-transcript / gurupo-botmeet）
  if (rec.source === "transcript" || (rec.source === "bot" && Boolean(rec.sourceTranscript))) {
    const text = (rec.sourceTranscript || rec.transcript || "").trim();
    if (!text) {
      throw new Error("取り込んだ文字起こしが残っていないため再解析できません。もう一度「文字起こしを取り込む」から入れてください。");
    }
    await updateDoc(doc(db, "recordings", rec.id), {
      status: "processing",
      analysisError: "",
      analysisStartedAt: new Date().toISOString(),
    });
    await runBackgroundServerAnalysis({
      recordingId: rec.id,
      audioUrl: "",
      mimeType: "",
      title: rec.title,
      storeName: rec.storeName,
      speakerName: rec.ownerName,
      recordingType: rec.recordingType,
      transcriptText: text,
    });
    return;
  }
  let base64Audio = "";
  let mimeType = rec.mimeType || "audio/webm";

  let rawBlobs: Blob[] | undefined;
  const localBlob = await getLocalAudio(rec.id);
  if (localBlob) {
    rawBlobs = [localBlob];
    // 再解析でも保存時と同じMIMEにそろえる（gurupo-extrec2）
    mimeType = resolveAnalysisAudioMime(localBlob, mimeType);
  } else if (!rec.audioUrl) {
    throw new Error(
      "この端末には音声が残っていないため再解析できません。録音した端末で開いて再解析するか、録り直してください。"
    );
  }

  const docRef = doc(db, "recordings", rec.id);
  await updateDoc(docRef, {
    status: "processing",
    analysisError: "",
    analysisStartedAt: new Date().toISOString(),
  });
  await runBackgroundServerAnalysis({
    recordingId: rec.id,
    audioUrl: rec.audioUrl,
    base64Audio,
    rawBlobs,
    mimeType,
    title: rec.title,
    storeName: rec.storeName,
    speakerName: rec.ownerName,
    recordingType: rec.recordingType,
  });
}

export async function uploadRecordingOnly(params: {
  profile: UserProfile;
  audioBlob: Blob;
  analysisBlobs?: Blob[];
  mergePromise?: Promise<{ blob: Blob; mimeType: string }>;
  mimeType: string;
  durationSec: number;
  title: string;
  recordingType?: RecordingType;
  storeId?: string;
  storeName?: string;
}): Promise<RecordingRecord> {
  if (!db) {
    throw new Error("Firestore が未初期化です。");
  }
  const { profile, audioBlob, mergePromise, mimeType, durationSec, storeId, storeName } = params;
  const recordingType: RecordingType = params.recordingType ?? "full";
  const recordedAt = new Date().toISOString();
  const interviewDate = getLocalTodayYmd();

  // 小さい単体録音のみ即時dataUrl化（結合WAV待ちでブロックしない）
  let base64Audio = "";
  let audioUrl = "";
  if (!mergePromise && audioBlob.size <= 500_000) {
    const dataUrl = await blobToDataUrl(audioBlob);
    const commaIdx = dataUrl.indexOf(",");
    base64Audio = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : "";
    audioUrl = dataUrl.length <= 700_000 ? dataUrl : "";
  }
  const storagePath = "";

  const trimmedTitle = params.title.trim();
  const suffix = recordingType === "interview" ? "インタビュー" : "取材（全体）";
  const displayTitle =
    trimmedTitle ||
    (storeName
      ? `${storeName} ${suffix}`
      : `${suffix} ${new Date().toLocaleString("ja-JP", {
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}`);

  const payload = {
    title: displayTitle,
    ownerUid: profile.uid,
    ownerName: profile.name,
    recordedAt,
    interviewDate,
    durationSec,
    audioUrl,
    storagePath,
    mimeType,
    recordingType,
    status: "processing" as RecordingStatus,
    analysisStartedAt: recordedAt,
    storeId: storeId ?? "",
    storeName: storeName ?? "",
    transcript: "",
    transcriptTurns: [] as TranscriptTurn[],
    summaryPoints: [] as string[],
    selectedProducts: [] as string[],
    contractProducts: [] as string[],
    productProposals: [] as ProductProposalItem[],
    bundleSuggestions: [] as BundleSuggestion[],
    scoreCard: null as InterviewScoreCard | null,
    tasks: [] as RecordingTaskItem[],
    outPoints: [] as string[],
    feedback: null as RecordingFeedback | null,
    analysisError: "",
  };

  const docRef = await addDoc(collection(db, "recordings"), payload);
  void saveLocalAudio(docRef.id, audioBlob);

  if (mergePromise) {
    void mergePromise.then(async (merged) => {
      await saveLocalAudio(docRef.id, merged.blob);
      if (merged.blob.size <= 500_000) {
        const du = await blobToDataUrl(merged.blob);
        if (du.length <= 700_000) {
          await updateDoc(docRef, { audioUrl: du, mimeType: merged.mimeType });
        }
      }
    }).catch(() => {});
  }

  const rawBlobs =
    params.analysisBlobs && params.analysisBlobs.length > 0
      ? params.analysisBlobs
      : [audioBlob];

  void runBackgroundServerAnalysis({
    recordingId: docRef.id,
    audioUrl,
    base64Audio,
    rawBlobs,
    mimeType,
    title: displayTitle,
    storeName,
    speakerName: profile.name,
    recordingType,
  }).catch(() => {
    // 失敗は Firestore の status / analysisError に書いてある。ここでは握りつぶして未処理の拒否にしない。
  });

  return {
    id: docRef.id,
    ...payload,
    storeId: storeId || undefined,
    storeName: storeName || undefined,
    analysisError: undefined,
  };
}

/**
 * 文字起こしテキストから取材記録を1件作り、音声と同じ解析をかける（gurupo-transcript）。
 * 音声の項目（audioUrl・storagePath・mimeType）は空、source は "transcript"。
 * 解析はバックグラウンドで進み、終わると status が completed / error になる。
 */
export async function createTranscriptRecording(params: {
  profile: UserProfile;
  transcriptText: string;
  storeId?: string;
  storeName?: string;
}): Promise<RecordingRecord> {
  if (!db) {
    throw new Error("Firestore が未初期化です。");
  }
  const { profile, storeId, storeName } = params;
  const checked = checkTranscriptText(params.transcriptText);
  if (!checked.ok) {
    throw new Error(checked.message);
  }
  const recordedAt = new Date().toISOString();
  const interviewDate = getLocalTodayYmd();
  const displayTitle = storeName ? `${storeName} 取材（全体）` : `取材（全体） ${interviewDate}`;

  const payload = {
    title: displayTitle,
    ownerUid: profile.uid,
    ownerName: profile.name,
    recordedAt,
    interviewDate,
    durationSec: 0,
    audioUrl: "",
    storagePath: "",
    mimeType: "",
    recordingType: "full" as RecordingType,
    status: "processing" as RecordingStatus,
    analysisStartedAt: recordedAt,
    storeId: storeId ?? "",
    storeName: storeName ?? "",
    // 原文は sourceTranscript に1回だけ保存する（二重に入れると1件の上限1MiBを超える。gurupo-transcriptfix）
    transcript: "",
    transcriptTurns: [] as TranscriptTurn[],
    summaryPoints: [] as string[],
    selectedProducts: [] as string[],
    contractProducts: [] as string[],
    productProposals: [] as ProductProposalItem[],
    bundleSuggestions: [] as BundleSuggestion[],
    scoreCard: null as InterviewScoreCard | null,
    tasks: [] as RecordingTaskItem[],
    outPoints: [] as string[],
    feedback: null as RecordingFeedback | null,
    analysisError: "",
    source: "transcript" as RecordingSource,
    sourceTranscript: checked.text,
  };

  // 解析後に結果が書き足されても1件の上限に収まるか、保存と解析の前に確かめる（gurupo-transcriptfix）
  const sizeCheck = checkTranscriptDocSize(checked.text);
  if (!sizeCheck.ok) {
    throw new Error(sizeCheck.message);
  }

  const docRef = await addDoc(collection(db, "recordings"), payload);

  void runBackgroundServerAnalysis({
    recordingId: docRef.id,
    audioUrl: "",
    mimeType: "",
    title: displayTitle,
    storeName,
    speakerName: profile.name,
    recordingType: "full",
    transcriptText: checked.text,
  }).catch(() => {
    // 失敗は Firestore の status / analysisError に書いてある。
  });

  return {
    id: docRef.id,
    ...payload,
    storeId: storeId || undefined,
    storeName: storeName || undefined,
    analysisError: undefined,
  };
}

/**
 * ボット録音の「取材を完了して保存」で、文字起こし待ちの取材記録を1件作る（gurupo-botmeet）。
 * 音声なし。status は completed（"processing" にすると15分で「止まっている可能性」になるため）。
 * 結果（outcome）も同じ1件に入れる。
 */
export async function createBotWaitingRecording(params: {
  profile: UserProfile;
  storeId?: string;
  storeName?: string;
  outcome: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
  selectedProducts?: string[];
  contractProducts?: string[];
  botSessionId?: string;
}): Promise<string> {
  if (!db) {
    throw new Error("Firestore が未初期化です。");
  }
  const { profile, storeId, storeName, outcome, followUpDate, followUpTime } = params;
  const recordedAt = new Date().toISOString();
  const interviewDate = getLocalTodayYmd();
  const payload = {
    title: storeName ? `${storeName} 取材（全体）` : `取材（全体） ${interviewDate}`,
    ownerUid: profile.uid,
    ownerName: profile.name,
    recordedAt,
    interviewDate,
    durationSec: 0,
    audioUrl: "",
    storagePath: "",
    mimeType: "",
    recordingType: "full" as RecordingType,
    status: "completed" as RecordingStatus,
    storeId: storeId ?? "",
    storeName: storeName ?? "",
    outcome,
    followUpDate: outcome === "再対応" ? followUpDate ?? "" : "",
    followUpTime: outcome === "再対応" ? followUpTime ?? "" : "",
    transcript: "",
    transcriptTurns: [] as TranscriptTurn[],
    summaryPoints: [] as string[],
    selectedProducts: params.selectedProducts ?? [],
    contractProducts: params.contractProducts ?? [],
    productProposals: [] as ProductProposalItem[],
    bundleSuggestions: [] as BundleSuggestion[],
    scoreCard: null as InterviewScoreCard | null,
    tasks: [] as RecordingTaskItem[],
    outPoints: [] as string[],
    feedback: null as RecordingFeedback | null,
    analysisError: "",
    source: "bot" as RecordingSource,
    transcriptPending: true,
    botSessionId: params.botSessionId ?? "",
  };
  const docRef = await addDoc(collection(db, "recordings"), payload);
  return docRef.id;
}

/**
 * 文字起こし待ちの記録に、文字起こしを入れて同じ記録のまま解析する（gurupo-botmeet）。
 * 新しい記録は作らない。
 */
export async function analyzeTranscriptIntoRecording(params: {
  recordingId: string;
  transcriptText: string;
  title: string;
  storeName?: string;
  speakerName: string;
  recordingType?: RecordingType;
}): Promise<void> {
  if (!db) {
    throw new Error("Firestore が未初期化です。");
  }
  const checked = checkTranscriptText(params.transcriptText);
  if (!checked.ok) {
    throw new Error(checked.message);
  }
  const recordingType: RecordingType = params.recordingType ?? "full";
  const docRef = doc(db, "recordings", params.recordingId);
  // 解析後に結果が書き足されても1件の上限に収まるか、書き込みと解析の前に確かめる（gurupo-transcriptfix）
  let existingBytes = 0;
  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) existingBytes = estimateStoredValueBytes(snap.data());
  } catch {
    existingBytes = 0;
  }
  const sizeCheck = checkTranscriptDocSize(checked.text, existingBytes);
  if (!sizeCheck.ok) {
    throw new Error(sizeCheck.message);
  }
  await updateDoc(docRef, {
    status: "processing",
    analysisError: "",
    analysisStartedAt: new Date().toISOString(),
    transcriptPending: false,
    transcript: "",
    sourceTranscript: checked.text,
  });
  void runBackgroundServerAnalysis({
    recordingId: params.recordingId,
    audioUrl: "",
    mimeType: "",
    title: params.title,
    storeName: params.storeName,
    speakerName: params.speakerName,
    recordingType,
    transcriptText: checked.text,
  }).catch(() => {
    // 失敗は Firestore の status / analysisError に書いてある。
  });
}

export async function syncStoreOutcome(params: {
  profile: UserProfile;
  storeId: string;
  outcome: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
  contractProducts?: string[];
}): Promise<void> {
  if (!db) throw new Error("データベースに接続できません。");
  const { profile, storeId, outcome, followUpDate, followUpTime, contractProducts } = params;
  const todayYmd = getLocalTodayYmd();

  if (outcome === "掲載のみ") {
    await updateDoc(doc(db, "stores", storeId), {
      status: "掲載のみ",
      appointmentDate: "",
      appointmentTime: "",
      contractDate: "",
      lastInterviewDate: todayYmd,
      lastInterviewOutcome: "掲載のみ",
      isFollowUp: false,
      ...(contractProducts && contractProducts.length > 0 ? { contractProducts } : {}),
      situation: `取材完了（${todayYmd}）：掲載のみ`,
    });
  } else if (outcome === "契約済み") {
    await updateDoc(doc(db, "stores", storeId), {
      status: "契約済み",
      appointmentDate: "",
      appointmentTime: "",
      contractDate: todayYmd,
      lastInterviewDate: todayYmd,
      lastInterviewOutcome: "契約済み",
      isFollowUp: false,
      ...(contractProducts ? { contractProducts } : {}),
      situation: `取材完了（${todayYmd}）：契約済み`,
    });
  } else {
    const nextDate = followUpDate || todayYmd;
    const nextTime = followUpTime || "";
    await updateDoc(doc(db, "stores", storeId), {
      status: "アポ獲得",
      appointmentDate: nextDate,
      appointmentTime: nextTime,
      interviewerUid: profile.uid,
      interviewerName: profile.name,
      contractDate: "",
      lastInterviewDate: todayYmd,
      lastInterviewOutcome: "再対応",
      isFollowUp: true,
      ...(contractProducts && contractProducts.length > 0 ? { contractProducts } : {}),
      situation: `取材後・再対応予定（${nextDate}${nextTime ? ` ${nextTime}` : ""}）`,
    });
  }
}

export async function completeInterviewOutcome(params: {
  profile: UserProfile;
  recordingId: string | null;
  storeId?: string;
  storeName?: string;
  outcome: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
  selectedProducts?: string[];
  contractProducts?: string[];
}): Promise<void> {
  if (!db) throw new Error("データベースに接続できません。");
  const { profile, recordingId, storeId, storeName, outcome, followUpDate, followUpTime, selectedProducts, contractProducts } = params;
  const todayYmd = getLocalTodayYmd();

  if (recordingId) {
    await updateDoc(doc(db, "recordings", recordingId), {
      outcome,
      followUpDate: outcome === "再対応" ? followUpDate ?? "" : "",
      followUpTime: outcome === "再対応" ? followUpTime ?? "" : "",
      interviewDate: todayYmd,
      ...(selectedProducts && selectedProducts.length > 0 ? { selectedProducts } : {}),
      ...(contractProducts ? { contractProducts } : {}),
    });
  } else {
    await addDoc(collection(db, "recordings"), {
      title: storeName ? `${storeName} 取材` : `取材記録 ${todayYmd}`,
      ownerUid: profile.uid,
      ownerName: profile.name,
      recordedAt: new Date().toISOString(),
      interviewDate: todayYmd,
      durationSec: 0,
      audioUrl: "",
      storagePath: "",
      mimeType: "",
      recordingType: "full",
      status: "completed",
      storeId: storeId ?? "",
      storeName: storeName ?? "",
      outcome,
      followUpDate: outcome === "再対応" ? followUpDate ?? "" : "",
      followUpTime: outcome === "再対応" ? followUpTime ?? "" : "",
      transcript: "",
      summaryPoints: [],
      selectedProducts: selectedProducts ?? [],
      contractProducts: contractProducts ?? [],
      productProposals: [],
      tasks: [],
      outPoints: [],
      feedback: null,
      analysisError: "",
    });
  }

  if (storeId) {
    await syncStoreOutcome({
      profile,
      storeId,
      outcome,
      followUpDate,
      followUpTime,
      contractProducts,
    });
  }
}


export async function updateRecordingProducts(
  recordingId: string,
  selectedProducts: string[]
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, "recordings", recordingId), { selectedProducts });
}

export async function updateRecordingTasks(
  recordingId: string,
  tasks: RecordingTaskItem[]
): Promise<void> {
  if (!db) return;
  await updateDoc(doc(db, "recordings", recordingId), { tasks });
}

/** Firestoreはundefinedを受け付けないため、保存前に再帰的にundefinedのキーを取り除く。 */
function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (item !== undefined) out[key] = stripUndefinedDeep(item);
    }
    return out as T;
  }
  return value;
}

/** 新規記録のドキュメントIDを先に発行する（通信切れ後の再試行で二重作成にしないため）。 */
export function createRecordingDocId(): string {
  if (!db) throw new Error("データベースに接続できません。");
  return doc(collection(db, "recordings")).id;
}

/** Manusが作成した解析の5項目を新規記録として作成するか、指定された本人の記録へ置き換える。 */
export async function saveManusAnalysisImport(params: {
  profile: UserProfile;
  store: { id: string; name: string };
  existingRecordId?: string;
  /** 新規作成時に使うID。同じIDなら再試行しても1件のまま。 */
  newRecordId?: string;
  analysis: {
    summaryPoints: string[];
    productProposals: ProductProposalItem[];
    outPoints: string[];
    feedback: RecordingFeedback;
    tasks: string[];
  };
  /** 外で文字起こしした全文（ボイスメモなど）。空なら保存しない。 */
  transcript?: string;
}): Promise<{ id: string }> {
  if (!db) throw new Error("データベースに接続できません。");
  const { profile, store, existingRecordId, newRecordId, analysis } = params;
  const transcript = (params.transcript ?? "").trim();
  const tasks: RecordingTaskItem[] = analysis.tasks.map((text, index) => ({
    id: `manus-task-${Date.now()}-${index}`,
    text,
    done: false,
  }));
  const fields = {
    summaryPoints: analysis.summaryPoints,
    productProposals: stripUndefinedDeep(analysis.productProposals),
    outPoints: analysis.outPoints,
    feedback: stripUndefinedDeep(analysis.feedback),
    tasks,
    scoreCard: null,
    analysisSource: "manus" as const,
    ...(transcript ? { transcript } : {}),
  };

  if (existingRecordId) {
    await updateDoc(doc(db, "recordings", existingRecordId), fields);
    return { id: existingRecordId };
  }

  const recordedAt = new Date().toISOString();
  const newRef = newRecordId ? doc(db, "recordings", newRecordId) : doc(collection(db, "recordings"));
  await setDoc(newRef, {
    title: `${store.name} 取材記録`,
    ownerUid: profile.uid,
    ownerName: profile.name,
    recordedAt,
    interviewDate: getLocalTodayYmd(),
    durationSec: 0,
    audioUrl: "",
    storagePath: "",
    mimeType: "",
    recordingType: "full",
    status: "completed",
    storeId: store.id,
    storeName: store.name,
    transcript: "",
    transcriptTurns: [],
    ...fields,
    selectedProducts: normalizeProductNameList(analysis.productProposals.map((item) => item.productName)),
    contractProducts: [],
    bundleSuggestions: [],
    tasks,
    analysisError: "",
  });
  return { id: newRef.id };
}

export async function deleteRecordingRecord(recordingId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, "recordings", recordingId));
  void deleteLocalAudio(recordingId);
}

export async function fetchScheduledInterviews(
  profile: UserProfile
): Promise<ScheduledInterviewStore[]> {
  if (!db) return [];
  const isLeader = profile.role === "manager" || profile.role === "admin";
  const snap = await getDocs(
    query(collection(db, "stores"), where("status", "==", "アポ獲得"))
  );

  const all = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name ?? ""),
      address: String(data.address ?? ""),
      appointmentDate: normalizeEventDate(data.appointmentDate),
      appointmentTime: normalizeEventTime(data.appointmentTime),
      interviewerUid: String(data.interviewerUid ?? ""),
      interviewerName: String(data.interviewerName ?? ""),
      ownerUid: String(data.ownerUid ?? ""),
    };
  });

  const filtered = isLeader
    ? all
    : all.filter(
        (s) =>
          s.interviewerUid === profile.uid ||
          (!s.interviewerUid && s.ownerUid === profile.uid)
      );

  // 時刻を過ぎても未開始・未完了の予定は後ろに下げない（gurupo-next-pick2）。
  // 日付＋時刻の昇順。同刻は店名、さらに同じなら id。日付や時刻が空のものは末尾。
  return filtered.sort((a, b) =>
    compareAppointments(
      {
        id: a.id,
        appointmentDate: a.appointmentDate,
        appointmentTime: a.appointmentTime,
        storeName: a.name,
      },
      {
        id: b.id,
        appointmentDate: b.appointmentDate,
        appointmentTime: b.appointmentTime,
        storeName: b.name,
      }
    )
  );
}

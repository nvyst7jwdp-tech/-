import {
  addDoc,
  arrayUnion,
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
import { invalidateStoresCache } from "./storesCache";
import { db } from "../lib/firebase";
import { loadUserNames, nameFor } from "./userNameDirectory";
import { normalizeEventDate, normalizeEventTime } from "../lib/dateNormalize";
import { compareAppointments } from "../lib/interviewNextPick";
import { normalizeProductName, normalizeProductNameList } from "../data/productMaster";
import { deleteLocalAudio } from "../lib/localAudioCache";
import { sanitizeScoreCard } from "../lib/analysisQuality";
import { RUBRIC_SCHEME, readRubricCard } from "../lib/interviewRubric";
import type { UserProfile } from "../types/gurupo";
import { readSourceRefs, type SourceRef } from "../lib/transcriptLink";
import { ensureOnline } from "../lib/network";
import { buildStatusHistoryEntry, type StatusSnapshot } from "../lib/statusHistory";
import { retitleForStore } from "../lib/recordStore";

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
  /** 次に会ったときの切り出し方（一言目） */
  pitch?: string;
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
  /** 以前の Meet のボット録音で、文字起こしを待っている記録（表示用。新しくは作らない） */
  transcriptPending?: boolean;
  /** ボット録音の取材セッションID（開始と完了の合図をひも付ける。gurupo-botmeet） */
  botSessionId?: string;
  /** 解析結果をManusから貼り付けて作成した記録 */
  analysisSource?: "manus";
  /** 各項目の元になった会話（transcriptTurns の並びの番号）。Claude の取り込みで保存（gurupo-srclink） */
  sourceRefs?: SourceRef[];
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
      // Claude で解析したときの厳しめの採点（interviewRubric）は、その基準の満点で読み直す
      const rawCard = data.scoreCard as Record<string, unknown> | null | undefined;
      const sc =
        rawCard && typeof rawCard === "object" && rawCard.scheme === RUBRIC_SCHEME
          ? readRubricCard(rawCard)
          : sanitizeScoreCard(data.scoreCard);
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
                pitch: typeof obj.pitch === "string" && obj.pitch ? obj.pitch : undefined,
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
    sourceRefs: readSourceRefs(data.sourceRefs),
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

export async function syncStoreOutcome(params: {
  profile: UserProfile;
  storeId: string;
  outcome: InterviewOutcome;
  followUpDate?: string;
  followUpTime?: string;
  contractProducts?: string[];
  /** 取材の日（送信待ちから送るとき、取材した日を使う） */
  interviewDate?: string;
}): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const { profile, storeId, outcome, followUpDate, followUpTime, contractProducts } = params;
  const todayYmd = params.interviewDate || getLocalTodayYmd();
  const storeRef = doc(db, "stores", storeId);

  // 変更履歴（変える前を読んで、変わった所があれば同じ書き込みで1件足す。読めなくても結果は保存する）
  let before: Partial<StatusSnapshot> | null = null;
  try {
    const cur = await getDoc(storeRef);
    if (cur.exists()) {
      const d = cur.data() as Record<string, unknown>;
      before = {
        status: String(d.status ?? ""),
        appointmentDate: String(d.appointmentDate ?? ""),
        appointmentTime: String(d.appointmentTime ?? ""),
        interviewerName: String(d.interviewerName ?? ""),
      };
    }
  } catch {
    before = null;
  }
  const historyFor = (after: StatusSnapshot): Record<string, unknown> => {
    if (!before) return {};
    const entry = buildStatusHistoryEntry({
      before,
      after,
      by: { uid: profile.uid, name: profile.name },
      reason: `取材の結果：${outcome}`,
      at: new Date().toISOString(),
    });
    return entry ? { statusHistory: arrayUnion(entry) } : {};
  };

  if (outcome === "掲載のみ") {
    await updateDoc(storeRef, {
      ...historyFor({ status: "掲載のみ", appointmentDate: "", appointmentTime: "", interviewerName: before?.interviewerName ?? "" }),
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
    invalidateStoresCache();
  } else if (outcome === "契約済み") {
    await updateDoc(storeRef, {
      ...historyFor({ status: "契約済み", appointmentDate: "", appointmentTime: "", interviewerName: before?.interviewerName ?? "" }),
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
    invalidateStoresCache();
  } else {
    const nextDate = followUpDate || todayYmd;
    const nextTime = followUpTime || "";
    await updateDoc(storeRef, {
      ...historyFor({ status: "アポ獲得", appointmentDate: nextDate, appointmentTime: nextTime, interviewerName: profile.name }),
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
    invalidateStoresCache();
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
  /** 新しく作る記録の id を先に決めておく（送り直しても同じ記録に書く。すでにあれば作り直さない） */
  newRecordId?: string;
  /** 取材の日（送信待ちから送るとき、取材した日を使う） */
  interviewDate?: string;
}): Promise<string | null> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const { profile, recordingId, storeId, storeName, outcome, followUpDate, followUpTime, selectedProducts, contractProducts, newRecordId } = params;
  const todayYmd = params.interviewDate || getLocalTodayYmd();
  let savedId: string | null = recordingId;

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
    const fields = {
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
    };
    if (newRecordId) {
      const ref = doc(db, "recordings", newRecordId);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, fields);
      } else {
        // 前の保存が届いている。作り直さず、結果に関わる項目だけを選び直した内容で上書きする
        // （あとから取り込んだ解析 transcript・summaryPoints・採点などは触らない）。
        // 更新できない（書いた本人・リーダー以外）ときは例外のまま上がり、保存失敗として扱われる。
        await updateDoc(ref, {
          outcome: fields.outcome,
          followUpDate: fields.followUpDate,
          followUpTime: fields.followUpTime,
          selectedProducts: fields.selectedProducts,
          contractProducts: fields.contractProducts,
          interviewDate: fields.interviewDate,
          ...(storeId ? { storeId, storeName: storeName ?? "" } : {}),
        });
      }
      savedId = newRecordId;
    } else {
      const ref = await addDoc(collection(db, "recordings"), fields);
      savedId = ref.id;
    }
  }

  if (storeId) {
    await syncStoreOutcome({
      profile,
      storeId,
      outcome,
      followUpDate,
      followUpTime,
      contractProducts,
      interviewDate: todayYmd,
    });
  }
  return savedId;
}


/** 自分の取材記録だけを購読する（ホームの「取材のあとのタスク」用）。 */
export function subscribeMyRecordings(
  uid: string,
  onChange: (items: RecordingRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  if (!db || !uid) {
    onChange([]);
    return () => {};
  }
  return onSnapshot(
    query(collection(db, "recordings"), where("ownerUid", "==", uid)),
    (snap) => {
      onChange(
        snap.docs
          .map((d) => mapRecordingDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))
      );
    },
    (err) => onError(err instanceof Error ? err : new Error("タスクの取得に失敗しました。"))
  );
}

export async function updateRecordingProducts(
  recordingId: string,
  selectedProducts: string[]
): Promise<void> {
  ensureOnline();
  if (!db) return;
  await updateDoc(doc(db, "recordings", recordingId), { selectedProducts });
}

export async function updateRecordingTasks(
  recordingId: string,
  tasks: RecordingTaskItem[]
): Promise<void> {
  ensureOnline();
  if (!db) return;
  await updateDoc(doc(db, "recordings", recordingId), { tasks });
}

/**
 * 店のない取材の記録に店を付ける（利用者が選んだ1件だけ。本人かリーダーのみ＝firestore.rules のまま）。
 * 直すのは storeId・storeName と、アプリが付けた決まった形の名前だけ。中身（まとめ・文字起こし）は変えない。
 */
export async function setRecordingStore(
  rec: { id: string; title: string },
  store: { id: string; name: string }
): Promise<void> {
  ensureOnline();
  if (!db) throw new Error("データベースに接続できません。");
  const patch: Record<string, unknown> = { storeId: store.id, storeName: store.name.trim() };
  const title = retitleForStore(rec.title, store.name);
  if (title) patch.title = title;
  await updateDoc(doc(db, "recordings", rec.id), patch);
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
  /** Claude が話し手ごとに分けた会話と、各項目の元になった会話（gurupo-srclink）。無ければ保存しない。 */
  sourceLink?: { turns: { speaker: string; text: string }[]; refs: SourceRef[] } | null;
  /** Claude が付けた厳しめの採点（interviewRubric）。無ければ採点なしで保存する。 */
  scoreCard?: (InterviewScoreCard & { scheme: string }) | null;
}): Promise<{ id: string }> {
  ensureOnline();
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
    scoreCard: params.scoreCard ? stripUndefinedDeep(params.scoreCard) : null,
    analysisSource: "manus" as const,
    ...(transcript ? { transcript } : {}),
    // 話し手ごとの会話が取れたときだけ、会話と結びつきを入れ替える（取れなければ今のまま残す）
    ...(params.sourceLink && params.sourceLink.turns.length > 0
      ? {
          transcriptTurns: params.sourceLink.turns.map((t) => ({ speaker: t.speaker || "話者", text: t.text, tags: [] })),
          sourceRefs: params.sourceLink.refs.map((r) => ({ section: r.section, index: r.index, turns: r.turns })),
        }
      : // 結びつきが取れなかった取り込みでは、前の取り込みの結びつきを外す（項目がずれるため）
        { sourceRefs: [] }),
  };

  if (existingRecordId) {
    // ボット録音の「文字起こし待ち」や、以前の音声解析で止まった「解析中」「失敗」も、取り込んだら完了にする
    await updateDoc(doc(db, "recordings", existingRecordId), {
      ...fields,
      transcriptPending: false,
      status: "completed",
      analysisError: "",
    });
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
  ensureOnline();
  if (!db) return;
  await deleteDoc(doc(db, "recordings", recordingId));
  void deleteLocalAudio(recordingId);
}

export async function fetchScheduledInterviews(
  profile: UserProfile
): Promise<ScheduledInterviewStore[]> {
  if (!db) return [];
  const isLeader = profile.role === "manager" || profile.role === "admin";
  const [snap, names] = await Promise.all([
    getDocs(query(collection(db, "stores"), where("status", "==", "アポ獲得"))),
    loadUserNames(),
  ]);

  const all = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name ?? ""),
      address: String(data.address ?? ""),
      appointmentDate: normalizeEventDate(data.appointmentDate),
      appointmentTime: normalizeEventTime(data.appointmentTime),
      interviewerUid: String(data.interviewerUid ?? ""),
      interviewerName: nameFor(names, data.interviewerUid, String(data.interviewerName ?? "")),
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

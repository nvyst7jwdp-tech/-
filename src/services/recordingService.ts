import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import type { UserProfile } from "../types/gurupo";

export type RecordingStatus = "uploading" | "processing" | "completed" | "error";
export type InterviewOutcome = "掲載のみ" | "再対応" | "契約済み";
export type RecordingType = "interview" | "full";

export interface RecordingFeedback {
  goodPoints: string[];
  improvements: string[];
  nextAdvice: string;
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
  summaryPoints: string[];
  selectedProducts: string[];
  contractProducts: string[];
  productProposals: string[];
  tasks: RecordingTaskItem[];
  outPoints: string[];
  feedback: RecordingFeedback | null;
  analysisError?: string;
  processedAt?: string;
}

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
    summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints.map(String) : [],
    selectedProducts: Array.isArray(data.selectedProducts) ? data.selectedProducts.map(String) : [],
    contractProducts: Array.isArray(data.contractProducts) ? data.contractProducts.map(String) : [],
    productProposals: Array.isArray(data.productProposals) ? data.productProposals.map(String) : [],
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
          nextAdvice: String(fb.nextAdvice ?? ""),
        }
      : null,
    analysisError:
      typeof data.analysisError === "string" && data.analysisError ? data.analysisError : undefined,
    processedAt: typeof data.processedAt === "string" ? data.processedAt : undefined,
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
  const isLeader = profile.role === "manager" || profile.role === "admin";
  const q = isLeader
    ? query(collection(db, "recordings"))
    : query(collection(db, "recordings"), where("ownerUid", "==", profile.uid));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapRecordingDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
      onChange(list);
    },
    (err) => {
      onError(err instanceof Error ? err : new Error("取材一覧の取得に失敗しました。"));
    }
  );
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("音声データの読み込みに失敗しました。"));
    reader.readAsDataURL(blob);
  });
}

export async function runBackgroundServerAnalysis(params: {
  recordingId: string;
  audioUrl: string;
  base64Audio?: string;
  mimeType: string;
  title: string;
  storeName?: string;
  speakerName: string;
  recordingType: RecordingType;
}): Promise<void> {
  if (!db) return;
  const docRef = doc(db, "recordings", params.recordingId);
  try {
    const res = await fetch("/api/analyze-recording", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        audioUrl: params.audioUrl,
        base64Audio: params.base64Audio ?? "",
        mimeType: params.mimeType,
        title: params.title,
        storeName: params.storeName ?? "",
        speakerName: params.speakerName,
        recordingType: params.recordingType,
      }),
    });
    const data = (await res.json()) as {
      error?: string;
      transcript?: string;
      summaryPoints?: string[];
      recommendedProducts?: string[];
      productProposals?: string[];
      tasks?: string[];
      outPoints?: string[];
      feedback?: RecordingFeedback;
    };
    if (!res.ok) {
      throw new Error(data.error || "サーバーでのAI解析に失敗しました。");
    }

    const tasks: RecordingTaskItem[] = Array.isArray(data.tasks)
      ? data.tasks.map((text, idx) => ({
          id: `t-${Date.now()}-${idx}`,
          text: String(text),
          done: false,
        }))
      : [];

    await updateDoc(docRef, {
      status: "completed",
      transcript: String(data.transcript ?? ""),
      summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints : [],
      ...(Array.isArray(data.recommendedProducts) && data.recommendedProducts.length > 0 ? { selectedProducts: data.recommendedProducts } : {}),
      productProposals: Array.isArray(data.productProposals) ? data.productProposals : [],
      tasks,
      outPoints: Array.isArray(data.outPoints) ? data.outPoints : [],
      feedback: data.feedback ?? null,
      analysisError: "",
      processedAt: new Date().toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "AI解析に失敗しました。";
    await updateDoc(docRef, {
      status: "error",
      analysisError: msg,
      processedAt: new Date().toISOString(),
    });
  }
}

export async function reanalyzeRecording(rec: RecordingRecord): Promise<void> {
  if (!db) throw new Error("データベースに接続できません。");
  if (!rec.audioUrl) {
    throw new Error("音声ファイルが保存されていないため再解析できません。");
  }
  const docRef = doc(db, "recordings", rec.id);
  await updateDoc(docRef, {
    status: "processing",
    analysisError: "",
  });
  await runBackgroundServerAnalysis({
    recordingId: rec.id,
    audioUrl: rec.audioUrl,
    mimeType: rec.mimeType || "audio/webm",
    title: rec.title,
    storeName: rec.storeName,
    speakerName: rec.ownerName,
    recordingType: rec.recordingType,
  });
}

export async function uploadRecordingOnly(params: {
  profile: UserProfile;
  audioBlob: Blob;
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
  const { profile, audioBlob, mimeType, durationSec, storeId, storeName } = params;
  const recordingType: RecordingType = params.recordingType ?? "full";
  const recordedAt = new Date().toISOString();
  const interviewDate = getLocalTodayYmd();

  const dataUrl = await blobToDataUrl(audioBlob);
  const commaIdx = dataUrl.indexOf(",");
  const base64Audio = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : "";
  const audioUrl = dataUrl.length <= 700_000 ? dataUrl : "";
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
    storeId: storeId ?? "",
    storeName: storeName ?? "",
    transcript: "",
    summaryPoints: [] as string[],
    selectedProducts: [] as string[],
    contractProducts: [] as string[],
    productProposals: [] as string[],
    tasks: [] as RecordingTaskItem[],
    outPoints: [] as string[],
    feedback: null as RecordingFeedback | null,
    analysisError: "",
  };

  const docRef = await addDoc(collection(db, "recordings"), payload);

  void runBackgroundServerAnalysis({
    recordingId: docRef.id,
    audioUrl,
    base64Audio,
    mimeType,
    title: displayTitle,
    storeName,
    speakerName: profile.name,
    recordingType,
  });

  return {
    id: docRef.id,
    ...payload,
    storeId: storeId || undefined,
    storeName: storeName || undefined,
    analysisError: undefined,
  };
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

export async function deleteRecordingRecord(recordingId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, "recordings", recordingId));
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
      appointmentDate: String(data.appointmentDate ?? "").trim(),
      appointmentTime: String(data.appointmentTime ?? "").trim(),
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

  const today = getLocalTodayYmd();
  const nowHm = getLocalNowHm();

  function rankBucket(s: ScheduledInterviewStore): number {
    if (!s.appointmentDate) return 4;
    if (s.appointmentDate === today) {
      if (!s.appointmentTime || s.appointmentTime >= nowHm) return 0;
      return 1;
    }
    if (s.appointmentDate > today) return 2;
    return 3;
  }

  return filtered.sort((a, b) => {
    const ba = rankBucket(a);
    const bb = rankBucket(b);
    if (ba !== bb) return ba - bb;

    if (ba === 0) {
      const ta = a.appointmentTime || "99:99";
      const tb = b.appointmentTime || "99:99";
      if (ta !== tb) return ta.localeCompare(tb);
    } else if (ba === 1) {
      const ta = a.appointmentTime || "00:00";
      const tb = b.appointmentTime || "00:00";
      if (ta !== tb) return tb.localeCompare(ta);
    } else if (ba === 2) {
      if (a.appointmentDate !== b.appointmentDate) {
        return a.appointmentDate.localeCompare(b.appointmentDate);
      }
      const ta = a.appointmentTime || "99:99";
      const tb = b.appointmentTime || "99:99";
      if (ta !== tb) return ta.localeCompare(tb);
    } else if (ba === 3) {
      if (a.appointmentDate !== b.appointmentDate) {
        return b.appointmentDate.localeCompare(a.appointmentDate);
      }
      const ta = a.appointmentTime || "00:00";
      const tb = b.appointmentTime || "00:00";
      if (ta !== tb) return tb.localeCompare(ta);
    }
    return a.name.localeCompare(b.name, "ja");
  });
}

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
import { deleteLocalAudio, getLocalAudio, saveLocalAudio } from "../lib/localAudioCache";
import type { UserProfile } from "../types/gurupo";

export type RecordingStatus = "uploading" | "processing" | "completed" | "error";
export type InterviewOutcome = "掲載のみ" | "再対応" | "契約済み";
export type RecordingType = "interview" | "full";

export type TranscriptTag = "要点" | "商材提案" | "アウト" | "フィードバック";

export interface TranscriptTurn {
  speaker: string;
  text: string;
  tags: TranscriptTag[];
  highlightReason?: string;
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
    transcriptTurns: Array.isArray(data.transcriptTurns)
      ? data.transcriptTurns
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .map((x) => ({
            speaker: String(x.speaker ?? "話者"),
            text: String(x.text ?? ""),
            tags: Array.isArray(x.tags) ? (x.tags.map(String) as TranscriptTag[]) : [],
            highlightReason: typeof x.highlightReason === "string" ? x.highlightReason : "",
          }))
          .filter((x) => Boolean(x.text))
      : [],
    summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints.map(String) : [],
    selectedProducts: Array.isArray(data.selectedProducts) ? data.selectedProducts.map(String) : [],
    contractProducts: Array.isArray(data.contractProducts) ? data.contractProducts.map(String) : [],
    bundleSuggestions: Array.isArray(data.bundleSuggestions)
      ? data.bundleSuggestions
          .filter((x): x is Record<string, unknown> => Boolean(x && typeof x === "object"))
          .map((x) => ({
            title: String(x.title ?? ""),
            products: Array.isArray(x.products) ? x.products.map(String) : [],
            merit: String(x.merit ?? ""),
          }))
          .filter((x) => Boolean(x.title))
      : [],
    scoreCard:
      data.scoreCard && typeof data.scoreCard === "object"
        ? (data.scoreCard as InterviewScoreCard)
        : null,
    productProposals: Array.isArray(data.productProposals)
      ? data.productProposals
          .map((p): ProductProposalItem | null => {
            if (typeof p === "string") {
              return { productName: "商材提案", evidence: "", storeBenefit: p, missingInfo: "" };
            }
            if (p && typeof p === "object") {
              const obj = p as Record<string, unknown>;
              return {
                productName: String(obj.productName ?? ""),
                evidence: String(obj.evidence ?? ""),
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
}

const REQUIRED_TASKS = [
  "オーナー様への感謝メッセージを伝える",
  "商材を獲得した場合、各商材に必要な準備物のご案内をする",
];

function ensureRequiredTasks(tasks: unknown): string[] {
  const list = Array.isArray(tasks) ? tasks.map((x) => String(x).trim()).filter(Boolean) : [];
  const result = [...list];
  for (let i = REQUIRED_TASKS.length - 1; i >= 0; i--) {
    const req = REQUIRED_TASKS[i];
    const hasSimilar = result.some((item) =>
      i === 0 ? /感謝|お礼/.test(item) : /準備物|必要書類|必要物/.test(item)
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

  const s1 =
    outcome === "契約済み"
      ? Math.min(40, 28 + contracts * 6)
      : outcome === "再対応"
      ? 18
      : 10;
  const s2 =
    contracts >= 2
      ? Math.min(25, 16 + contracts * 3)
      : proposals >= 5
      ? 18
      : proposals >= 2
      ? 13
      : 8;
  const s3 =
    outcome === "契約済み"
      ? 18
      : outcome === "再対応"
      ? 16
      : proposals >= 3
      ? 13
      : 9;
  const s4 = (params.durationSec ?? 0) >= 300 ? 13 : 10;
  const totalScore = Math.min(100, s1 + s2 + s3 + s4);
  const rank: "S" | "A" | "B" | "C" =
    totalScore >= 85 ? "S" : totalScore >= 70 ? "A" : totalScore >= 50 ? "B" : "C";

  return {
    totalScore,
    maxScore: 100,
    rank,
    breakdown: [
      { label: "商材獲得・クロージング", score: s1, max: 40, comment: outcome === "契約済み" ? `${contracts}商材を獲得` : "次回以降の獲得余地あり" },
      { label: "クロスセル・複数提案", score: s2, max: 25, comment: `${proposals}件の商材提案機会を抽出` },
      { label: "次回つながり・関係構築", score: s3, max: 20, comment: outcome === "再対応" ? "再対応のアポで継続接続" : "店舗ニーズを把握" },
      { label: "ヒアリング・説明品質", score: s4, max: 15, comment: "丁寧なヒアリングと流れの共有" },
    ],
    summaryComment:
      rank === "S" || rank === "A"
        ? "商材提案と関係構築がしっかりできています。"
        : "ニーズの深掘りとセット提案でさらにスコアを伸ばせます。",
  };
}

async function uploadBlobToGeminiFilesApi(
  blob: Blob,
  mimeType: string,
  key: string
): Promise<{ fileUri: string; mimeType: string } | null> {
  try {
    const cleanMime = (mimeType || blob.type || "audio/webm").split(";")[0].trim();
    const boundary = `gurupo_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const meta = JSON.stringify({ file: { display_name: `gurupo_${Date.now()}` } });
    const preamble = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: ${cleanMime}\r\n\r\n`;
    const epilogue = `\r\n--${boundary}--`;
    const body = new Blob([preamble, blob, epilogue]);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/upload/v1beta/files?uploadType=multipart&key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
        body,
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { file?: { uri?: string; mimeType?: string } };
    const uri = json.file?.uri;
    if (!uri) return null;
    return { fileUri: uri, mimeType: json.file?.mimeType || cleanMime };
  } catch {
    return null;
  }
}

async function analyzeDirectlyWithGeminiClient(params: {
  audioParts: { base64Audio: string; mimeType: string }[];
  rawBlobs?: Blob[];
  title: string;
  storeName?: string;
  speakerName: string;
  recordingType: RecordingType;
}): Promise<AnalysisApiResponse> {
  const key = String(import.meta.env.VITE_GEMINI_API_KEY ?? "").trim();
  if (!key) {
    throw new Error("音声サイズが大きいため直接解析を試みましたが、VITE_GEMINI_API_KEY が未設定です。");
  }

  let mediaParts: (
    | { fileData: { mimeType: string; fileUri: string } }
    | { inlineData: { mimeType: string; data: string } }
  )[] = [];

  if (params.rawBlobs && params.rawBlobs.length > 0) {
    const uploaded = await Promise.all(
      params.rawBlobs.map((b) => uploadBlobToGeminiFilesApi(b, b.type || "audio/webm", key))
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
        mimeType: (pt.mimeType || "audio/webm").split(";")[0].trim(),
        data: pt.base64Audio,
      },
    }));
  }
  const typeLabel =
    params.recordingType === "interview"
      ? "インタビュー（前半）"
      : "取材全体（インタビュー＋ぐるポ説明＋今後について）";
  const prompt = `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業コーチです。
添付の音声（${typeLabel}）を聞き取り、文字起こしと営業分析を以下のJSON形式で出力してください。

【録音メタ情報】
- タイトル: ${params.title}
- 店舗名: ${params.storeName || "未指定"}
- 担当者: ${params.speakerName}
- 種別: ${typeLabel}

【出力ルール】
1. transcriptTurns: 音声を「取材担当」と「オーナー」の話者ごとに発言単位で分割し、{ speaker, text, tags, highlightReason } の配列で出力してください（tagsには該当する場合 "要点", "商材提案", "アウト", "フィードバック" を付与）。
2. transcript: transcriptTurns を「【取材担当】...\n\n【オーナー】...」の形式でまとめた全文文字列。
3. summaryPoints（3〜10個）: 5点に固定せず最大10点程度まで要点を抽出。
4. productProposals（上限なし・可能な限り多く抽出、ただし「ぐるポ掲載」は除外）:
   - ※重要：「ぐるポ掲載」は提案から必ず除外してください。
   - 以下の【商材マスタ（ぐるポ掲載除く）】から該当する可能性がある商材をすべて（10個以上でも）抽出し、productName / evidence / storeBenefit / missingInfo を出力。
   - bundleSuggestions: 2つ以上でセット割等になるお得プランがあれば { title, products, merit } の配列で出力。
   【商材マスタ（ぐるポ掲載除く）】
   - デリバリー: 出前館, Uber Eats, Rocket Now（ロケットナウ）
   - USEN関連: USENでんき, USEN光 plus, U-SPOT biz, USEN PAY, USEN MUSIC（Wi-Fiプラン）, USEN MUSIC（LTEプラン）
   - 光回線・インターネット: au光, TCOM光・TNC光 転用（1G）, TCOM光・TNC光 新規（1G）, BBIQ, ドコモ光（T）新規・ペアなし（ISP：OCN）, BBIQ（T）取次, ドコモ光（T）新規・ペアあり（ISP：GMO）, TCOM光・TNC光 事業者変更, 光ネクスト（マンション）, ドコモ光（T）事業者変更（ISP：GMO）, eo光（トスアップ）, TCOM光・TNC光 新規（10G）, ポケットWi-Fi（Go-Fi）, ドコモ光（T）転用（ISP：GMO）, SBair（ソフトバンク）, 光ネクスト（ファミリー）, SB光（ソフトバンク）, eo光, コミファホームwifi
   - エアコン: エアコン（日立）, エアコン（三菱）, エアコン（ダイキン）, エアコン（東芝）
   - クレジットカード: クレジットカード（セゾン／プラチナ）, セゾンプラチナ・ビジネスカード（T）, クレジットカード（セゾン／コバルト）
   - 電気: エネパル／従量電灯：〜1500KWH以上, エネパル／従量電灯：〜1000KWH以上, エネパル／従量電灯：〜500KWH以上, エネパル／動力：一律, ドコモ電気, アルカナエナジーおうち電気（スイッチング）
   - 不動産・売却関連: 保険マンモス, いえかつLIFE, リビンマッチ, ズバット不動産売却, Re-Guide（リガイド）
   - 法人携帯: Sb法人携帯
   - その他: Lenovo Pro 法人会員登録, スマモニ, プレミアムウォーター, ポケットリサーチ
   ※ recommendedProducts には productProposals で提案した商材名（「ぐるポ掲載」除く）をすべて配列で入れてください。
5. tasks: 必須タスク「オーナー様への感謝メッセージを伝える」「商材を獲得した場合、各商材に必要な準備物のご案内をする」を必ず含め、会話由来のタスクも抽出。
6. outPoints（上限なし）: 懸念点・注意点をあるだけすべて抽出（20個でも可）。
7. feedback: goodPoints / improvements / nextAdvices をそれぞれ最低3〜4個以上（音声3分あたり1つ目安）＋ nextAdvice。
8. scoreCard: 100点満点（商材獲得40点・クロスセル25点・次回つながり20点・ヒアリング説明品質15点）で採点し totalScore, rank(S/A/B/C), breakdown, summaryComment を出力。

必ずJSON形式のみで出力してください:
{
  "transcriptTurns": [{ "speaker": "取材担当", "text": "発言", "tags": ["要点"], "highlightReason": "理由" }],
  "transcript": "文字起こし全文",
  "summaryPoints": ["要点1"],
  "recommendedProducts": ["USENでんき"],
  "productProposals": [{ "productName": "USENでんき", "evidence": "根拠", "storeBenefit": "メリット", "missingInfo": "追加確認事項" }],
  "bundleSuggestions": [{ "title": "まとめ割", "products": ["USENでんき", "USEN光 plus"], "merit": "メリット" }],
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
      { "label": "商材獲得・クロージング", "score": 28, "max": 40, "comment": "コメント" },
      { "label": "クロスセル・複数提案", "score": 18, "max": 25, "comment": "コメント" },
      { "label": "次回つながり・関係構築", "score": 17, "max": 20, "comment": "コメント" },
      { "label": "ヒアリング・説明品質", "score": 12, "max": 15, "comment": "コメント" }
    ],
    "summaryComment": "総評"
  }
}`;

  const callModel = async (modelName: string) => {
    const clean = modelName.replace(/^models\//, "");
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(clean)}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                ...mediaParts,
                { text: prompt },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 16384,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    const txt = await res.text();
    let parsedResp: { error?: { message?: string }; candidates?: { content?: { parts?: { text?: string }[] } }[] } = {};
    try {
      parsedResp = JSON.parse(txt);
    } catch {
      return { ok: false, status: res.status, msg: txt.slice(0, 140), data: parsedResp };
    }
    return { ok: res.ok, status: res.status, msg: parsedResp.error?.message || "", data: parsedResp };
  };

  let attempt = await callModel("gemini-2.5-flash");
  if (!attempt.ok) {
    try {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      if (listRes.ok) {
        const listJson = (await listRes.json()) as {
          models?: { name?: string; supportedGenerationMethods?: string[] }[];
        };
        const fallbacks = (listJson.models ?? [])
          .filter(
            (m) =>
              m.name &&
              m.supportedGenerationMethods?.includes("generateContent") &&
              /flash/i.test(m.name) &&
              !/gemini-2\.5-flash$/i.test(m.name)
          )
          .map((m) => m.name as string);
        const preferredOrder = [
          "models/gemini-2.5-flash-lite",
          "models/gemini-2.0-flash",
          "models/gemini-2.0-flash-lite",
        ];
        const orderedFallbacks = [
          ...preferredOrder.filter((p) => fallbacks.includes(p)),
          ...fallbacks.filter((m) => !preferredOrder.includes(m)),
        ];
        for (const m of orderedFallbacks.slice(0, 6)) {
          const retry = await callModel(m);
          if (retry.ok) {
            attempt = retry;
            break;
          }
          attempt = retry;
        }
      }
    } catch {
      // ignore
    }
  }

  if (!attempt.ok) {
    throw new Error(attempt.msg || "Gemini APIでの解析に失敗しました。");
  }

  const rawText = attempt.data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as AnalysisApiResponse;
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
}): Promise<void> {
  if (!db) return;
  const docRef = doc(db, "recordings", params.recordingId);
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

    if (parts.length === 0 && (!params.rawBlobs || params.rawBlobs.length === 0)) {
      throw new Error("音声データが見つかりませんでした。");
    }

    const clientKey = String(import.meta.env.VITE_GEMINI_API_KEY ?? "").trim();
    let data: AnalysisApiResponse | null = null;

    if (clientKey) {
      // 直接Gemini API（バイナリFiles API優先）でVercel 10秒タイムアウトと4.5MB制限を回避
      if (parts.length === 0 && params.rawBlobs && params.rawBlobs.length > 0) {
        for (const b of params.rawBlobs) {
          const du = await blobToDataUrl(b);
          const idx = du.indexOf(",");
          const b64 = idx >= 0 ? du.slice(idx + 1) : "";
          if (b64) parts.push({ base64Audio: b64, mimeType: b.type || params.mimeType });
        }
      }
      data = await analyzeDirectlyWithGeminiClient({
        audioParts: parts,
        rawBlobs: params.rawBlobs,
        title: params.title,
        storeName: params.storeName,
        speakerName: params.speakerName,
        recordingType: params.recordingType,
      });
    } else {
      if (parts.length === 0 && params.rawBlobs && params.rawBlobs.length > 0) {
        for (const b of params.rawBlobs) {
          const du = await blobToDataUrl(b);
          const idx = du.indexOf(",");
          const b64 = idx >= 0 ? du.slice(idx + 1) : "";
          if (b64) parts.push({ base64Audio: b64, mimeType: b.type || params.mimeType });
        }
      }
      const res = await fetch("/api/analyze-recording", {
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
      });
      const rawText = await res.text();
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
          }))
      : [];

    const fallbackTranscript =
      String(data.transcript ?? "").trim() ||
      turns.map((tr) => `【${tr.speaker}】${tr.text}`).join("\n\n");

    await updateDoc(docRef, {
      status: "completed",
      transcript: fallbackTranscript,
      transcriptTurns: turns,
      summaryPoints: Array.isArray(data.summaryPoints) ? data.summaryPoints.slice(0, 10) : [],
      ...(cleanRecommended.length > 0 ? { selectedProducts: cleanRecommended } : {}),
      productProposals: cleanProposals,
      bundleSuggestions: Array.isArray(data.bundleSuggestions) ? data.bundleSuggestions : [],
      tasks,
      outPoints: Array.isArray(data.outPoints) ? data.outPoints : [],
      feedback: data.feedback ?? null,
      scoreCard:
        data.scoreCard ??
        computeFallbackScoreCard({
          proposalCount: cleanProposals.length,
        }),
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
  let base64Audio = "";
  let mimeType = rec.mimeType || "audio/webm";

  let rawBlobs: Blob[] | undefined;
  const localBlob = await getLocalAudio(rec.id);
  if (localBlob) {
    rawBlobs = [localBlob];
    mimeType = localBlob.type || mimeType;
  } else if (!rec.audioUrl) {
    throw new Error("音声ファイルが保存されていないため再解析できません（新しく録音をお試しください）。");
  }

  const docRef = doc(db, "recordings", rec.id);
  await updateDoc(docRef, {
    status: "processing",
    analysisError: "",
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

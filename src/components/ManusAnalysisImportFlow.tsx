import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronRight,
  ClipboardPaste,
  Copy,
  ExternalLink,
  Loader2,
  Pencil,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { UserProfile } from "../types/gurupo";
import type {
  ProductProposalItem,
  RecordingFeedback,
  RecordingRecord,
  ScheduledInterviewStore,
} from "../services/recordingService";
import { createRecordingDocId, getLocalTodayYmd, saveManusAnalysisImport } from "../services/recordingService";
import type { StoreRecord } from "../services/storesService";
import { buildClaudeAnalysisPrompt, extractJsonText } from "../lib/claudeAnalysisPrompt";
import { parseSourceLinkData, type SourceRef, type SourceSection } from "../lib/transcriptLink";
import { parseRubricScore } from "../lib/interviewRubric";
import { to100 } from "../lib/score100";
import { defaultImportTargetId, isImportPending } from "../lib/importPending";

type Step = "store" | "paste" | "review" | "done";
type EditableFields = {
  summaryPoints: string;
  productProposals: string;
  outPoints: string;
  feedback: string;
  tasks: string;
};
type ImportAnalysis = {
  summaryPoints: string[];
  productProposals: ProductProposalItem[];
  outPoints: string[];
  feedback: RecordingFeedback;
  tasks: string[];
};
type StoreOption = { id: string; name: string; address: string; appointmentDate: string; appointmentTime: string };
type StoreSource = { id: string; name: string; address: string; appointmentDate?: string; appointmentTime?: string };
type LocalDraft = {
  storeId: string;
  storeName: string;
  targetId: string | null;
  pasteText: string;
  fields: EditableFields | null;
  transcriptText?: string;
};

const MAX_INPUT_BYTES = 250_000;
const SAVE_TIMEOUT_MS = 15_000;
const SAVE_TIMEOUT_MESSAGE = "保存が15秒以内に終わりませんでした（通信が切れている可能性があります）。";
const DRAFT_KEY_PREFIX = "gurupo-manus-analysis-import-v1:";
const FIELD_TITLES: Record<keyof EditableFields, string> = {
  summaryPoints: "要点",
  productProposals: "商材提案",
  outPoints: "アウト",
  feedback: "フィードバック",
  tasks: "タスク",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function stringArray(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`「${label}」は文字列の配列にしてください。`);
  }
  return value.map((item) => item.trim()).filter(Boolean);
}

function normalizeProposal(value: unknown, index: number): ProductProposalItem {
  if (typeof value === "string") {
    return {
      productName: `商材提案 ${index + 1}`,
      evidence: "",
      storeBenefit: value.trim(),
      missingInfo: "",
    };
  }
  if (!isRecord(value)) throw new Error("「商材提案」は文字列または項目の配列にしてください。");
  // Firestoreはundefinedを保存できないため、無いキーは入れない
  const item: ProductProposalItem = {
    productName: String(value.productName ?? "").trim() || `商材提案 ${index + 1}`,
    evidence: String(value.evidence ?? ""),
    storeBenefit: String(value.storeBenefit ?? ""),
    missingInfo: String(value.missingInfo ?? ""),
  };
  if (Array.isArray(value.evidences)) item.evidences = value.evidences.map(String).filter(Boolean);
  if (typeof value.planDetails === "string") item.planDetails = value.planDetails;
  if (typeof value.priceRange === "string") item.priceRange = value.priceRange;
  if (typeof value.cautions === "string") item.cautions = value.cautions;
  if (typeof value.pitch === "string" && value.pitch.trim()) item.pitch = value.pitch;
  return item;
}

function parseAnalysis(value: unknown): ImportAnalysis {
  if (!isRecord(value)) throw new Error("JSON全体を5項目のオブジェクトにしてください。");
  const required = ["summaryPoints", "productProposals", "outPoints", "feedback", "tasks"] as const;
  const missing = required.filter((key) => !(key in value));
  if (missing.length) throw new Error(`不足している項目があります：${missing.join("、")}`);
  if (!Array.isArray(value.productProposals)) throw new Error("「商材提案」は配列にしてください。");
  if (!isRecord(value.feedback)) throw new Error("「フィードバック」はオブジェクトにしてください。");
  const feedbackValue = value.feedback;
  const nextAdvice = typeof feedbackValue.nextAdvice === "string" ? feedbackValue.nextAdvice : "";
  const nextAdvices = Array.isArray(feedbackValue.nextAdvices)
    ? feedbackValue.nextAdvices.map(String).filter(Boolean)
    : nextAdvice
      ? [nextAdvice]
      : [];
  if (!Array.isArray(feedbackValue.goodPoints) || !Array.isArray(feedbackValue.improvements)) {
    throw new Error("「フィードバック」には goodPoints と improvements の配列が必要です。");
  }
  const rawTasks = value.tasks;
  if (!Array.isArray(rawTasks) || rawTasks.some((task) => typeof task !== "string" && !isRecord(task))) {
    throw new Error("「タスク」は文字列または text を持つ項目の配列にしてください。");
  }
  const tasks = rawTasks.map((task) =>
    typeof task === "string" ? task.trim() : String(task.text ?? "").trim()
  ).filter(Boolean);
  return {
    summaryPoints: stringArray(value.summaryPoints, "要点"),
    productProposals: value.productProposals.map(normalizeProposal),
    outPoints: stringArray(value.outPoints, "アウト"),
    feedback: {
      goodPoints: stringArray(feedbackValue.goodPoints, "フィードバック.goodPoints"),
      improvements: stringArray(feedbackValue.improvements, "フィードバック.improvements"),
      nextAdvices,
      nextAdvice: nextAdvice || nextAdvices[0] || "",
    },
    tasks,
  };
}

function editableFromAnalysis(data: ImportAnalysis): EditableFields {
  return {
    summaryPoints: data.summaryPoints.join("\n"),
    productProposals: JSON.stringify(data.productProposals, null, 2),
    outPoints: data.outPoints.join("\n"),
    feedback: JSON.stringify(data.feedback, null, 2),
    tasks: data.tasks.join("\n"),
  };
}

function parseEditable(fields: EditableFields): ImportAnalysis {
  let productProposals: unknown;
  let feedback: unknown;
  try {
    productProposals = JSON.parse(fields.productProposals || "[]");
  } catch {
    throw new Error("商材提案のJSONを確認してください。");
  }
  try {
    feedback = JSON.parse(fields.feedback || "{}");
  } catch {
    throw new Error("フィードバックのJSONを確認してください。");
  }
  return parseAnalysis({
    summaryPoints: fields.summaryPoints.split("\n"),
    productProposals,
    outPoints: fields.outPoints.split("\n"),
    feedback,
    tasks: fields.tasks.split("\n"),
  });
}

/** 項目の数（結びつきを使ってよいか確かめるため） */
function sectionCounts(a: ImportAnalysis): Record<SourceSection, number> {
  return {
    summary: a.summaryPoints.length,
    proposal: a.productProposals.length,
    out: a.outPoints.length,
    good: a.feedback.goodPoints.length,
    improve: a.feedback.improvements.length,
    next: (a.feedback.nextAdvices ?? []).length,
    task: a.tasks.length,
  };
}

/**
 * 貼り付けた答えから、話し手ごとの会話と、各項目の元になった会話を読む（gurupo-srclink）。
 * 確認画面で項目を足したり消したりした種類は、番号がずれるので結びつきを使わない。
 */
/** 貼った答えから採点（interviewRubric の基準）を読む。読めなければ null */
function scoreCardFromPaste(pasteText: string): ReturnType<typeof parseRubricScore> {
  try {
    const raw: unknown = JSON.parse(extractJsonText(pasteText));
    return isRecord(raw) ? parseRubricScore(raw.scoreCard) : null;
  } catch {
    return null;
  }
}

function sourceLinkFromPaste(
  pasteText: string,
  transcript: string,
  edited: ImportAnalysis | null
): { turns: { speaker: string; text: string }[]; refs: SourceRef[] } | null {
  try {
    const raw: unknown = JSON.parse(extractJsonText(pasteText));
    const link = parseSourceLinkData(raw, transcript);
    if (!link) return null;
    if (!edited) return link;
    const before = sectionCounts(parseAnalysis(raw));
    const after = sectionCounts(edited);
    return { turns: link.turns, refs: link.refs.filter((r) => before[r.section] === after[r.section]) };
  } catch {
    return null;
  }
}

function loadDraft(uid: string): LocalDraft | null {
  try {
    const raw = window.localStorage.getItem(`${DRAFT_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || typeof value.storeName !== "string" || typeof value.pasteText !== "string") return null;
    return {
      storeId: String(value.storeId ?? ""),
      storeName: value.storeName,
      targetId: typeof value.targetId === "string" ? value.targetId : null,
      pasteText: value.pasteText,
      transcriptText: typeof value.transcriptText === "string" ? value.transcriptText : "",
      fields: isRecord(value.fields) && typeof value.fields.summaryPoints === "string"
        ? value.fields as unknown as EditableFields
        : null,
    };
  } catch {
    return null;
  }
}

function bulletLines(items: string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean).map((item) => `・${item}`);
}

function proposalLines(items: ProductProposalItem[]): string[] {
  const lines: string[] = [];
  for (const item of items) {
    lines.push(`【${item.productName || "商材"}】`);
    const rows: Array<[string, string | undefined]> = [
      ["根拠", item.evidences?.length ? item.evidences.join(" / ") : item.evidence],
      ["プラン", item.planDetails],
      ["価格帯", item.priceRange],
      ["注意", item.cautions],
      ["店舗メリット", item.storeBenefit],
      ["不足情報", item.missingInfo],
      ["切り出し方", item.pitch],
    ];
    for (const [label, value] of rows) {
      if (value && value.trim()) lines.push(`${label}：${value.trim()}`);
    }
  }
  return lines;
}

function feedbackLines(feedback: RecordingFeedback | undefined | null): string[] {
  if (!feedback) return [];
  const advices = feedback.nextAdvices?.length ? feedback.nextAdvices : feedback.nextAdvice ? [feedback.nextAdvice] : [];
  return [
    ...feedback.goodPoints.filter((item) => item.trim()).map((item) => `良い点：${item.trim()}`),
    ...feedback.improvements.filter((item) => item.trim()).map((item) => `改善点：${item.trim()}`),
    ...advices.filter((item) => item.trim()).map((item) => `次の助言：${item.trim()}`),
  ];
}

function currentLines(record: RecordingRecord, field: keyof EditableFields): string[] {
  if (field === "summaryPoints") return bulletLines(record.summaryPoints);
  if (field === "productProposals") return proposalLines(record.productProposals);
  if (field === "outPoints") return bulletLines(record.outPoints);
  if (field === "feedback") return feedbackLines(record.feedback);
  return bulletLines(record.tasks.map((item) => item.text));
}

function newLines(fields: EditableFields, field: keyof EditableFields): string[] | null {
  if (field === "summaryPoints" || field === "outPoints" || field === "tasks") {
    return bulletLines(fields[field].split("\n"));
  }
  try {
    const value: unknown = JSON.parse(fields[field] || (field === "feedback" ? "{}" : "[]"));
    if (field === "productProposals") {
      if (!Array.isArray(value)) return null;
      return proposalLines(value.map(normalizeProposal));
    }
    return feedbackLines(parseAnalysis({
      summaryPoints: [], productProposals: [], outPoints: [], tasks: [], feedback: value,
    }).feedback);
  } catch {
    return null;
  }
}

type DiffRow = { kind: "same" | "add" | "del"; text: string };

function diffLines(before: string[], after: string[]): DiffRow[] {
  const n = before.length;
  const m = after.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      lcs[i][j] = before[i] === after[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (before[i] === after[j]) {
      rows.push({ kind: "same", text: before[i] });
      i += 1;
      j += 1;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      rows.push({ kind: "del", text: before[i] });
      i += 1;
    } else {
      rows.push({ kind: "add", text: after[j] });
      j += 1;
    }
  }
  while (i < n) rows.push({ kind: "del", text: before[i++] });
  while (j < m) rows.push({ kind: "add", text: after[j++] });
  return rows;
}

function parseProposalsField(text: string): ProductProposalItem[] | null {
  try {
    const value: unknown = JSON.parse(text || "[]");
    return Array.isArray(value) ? value.map(normalizeProposal) : null;
  } catch {
    return null;
  }
}

function parseFeedbackField(text: string): RecordingFeedback | null {
  try {
    const value: unknown = JSON.parse(text || "{}");
    if (!isRecord(value)) return null;
    const list = (input: unknown) => (Array.isArray(input) ? input.map(String) : []);
    const advices = list(value.nextAdvices);
    const single = typeof value.nextAdvice === "string" ? value.nextAdvice : "";
    return {
      goodPoints: list(value.goodPoints),
      improvements: list(value.improvements),
      nextAdvices: advices.length ? advices : single ? [single] : [],
      nextAdvice: single,
    };
  } catch {
    return null;
  }
}

function createOption(store: StoreSource): StoreOption {
  return {
    id: store.id,
    name: store.name,
    address: store.address,
    appointmentDate: store.appointmentDate ?? "",
    appointmentTime: store.appointmentTime ?? "",
  };
}

export function ManusAnalysisImportFlow({
  profile,
  scheduledStores,
  customerStores,
  recordings,
  initialStore,
  initialRecordId,
  onCancel,
  onSaved,
  onFinish,
}: {
  profile: UserProfile;
  scheduledStores: ScheduledInterviewStore[];
  customerStores: StoreRecord[];
  recordings: RecordingRecord[];
  initialStore?: { id: string; name: string } | null;
  initialRecordId?: string;
  onCancel: () => void;
  onSaved: (recordId: string) => void;
  onFinish: () => void;
}) {
  const isDetailEntry = Boolean(initialStore);
  const initialStoreOption = initialStore
    ? createOption(
        scheduledStores.find((item) => item.id === initialStore.id) ??
        customerStores.find((item) => item.id === initialStore.id) ??
        { id: initialStore.id, name: initialStore.name, address: "", appointmentDate: "", appointmentTime: "" }
      )
    : null;
  const [step, setStep] = useState<Step>(isDetailEntry ? "paste" : "store");
  // 進んだか戻ったかで切り替えの向きを決める（gurupo-slide-next / prev）
  const STEP_ORDER: Record<Step, number> = { store: 1, paste: 2, review: 3, done: 4 };
  const stepMotionRef = useRef<{ step: Step; dir: "next" | "prev" | "" }>({ step, dir: "" });
  if (stepMotionRef.current.step !== step) {
    stepMotionRef.current = {
      step,
      dir: STEP_ORDER[step] > STEP_ORDER[stepMotionRef.current.step] ? "next" : "prev",
    };
  }
  const [selectedStore, setSelectedStore] = useState<StoreOption | null>(initialStoreOption);
  // 取り込み先の初期値は、その店の取り込み前の自分の記録（なければ新しい記録）。同じ取材の記録が2件にならないように
  const [targetId, setTargetId] = useState<string | null>(
    () => initialRecordId ?? defaultImportTargetId(recordings, profile.uid, initialStore ?? null)
  );
  const [queryText, setQueryText] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [fields, setFields] = useState<EditableFields | null>(null);
  const [savedDraft, setSavedDraft] = useState<LocalDraft | null>(() => loadDraft(profile.uid));
  const [showCancel, setShowCancel] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedRecordId, setSavedRecordId] = useState("");
  const saveLock = useRef(false);
  const newRecordIdRef = useRef("");

  const todayYmd = getLocalTodayYmd();
  const ownRecords = useMemo(
    // 以前の音声解析で「解析中」「失敗」のまま残った記録も、取り込み先に選べるようにする（gurupo-voicememo）
    () => recordings.filter((record) => record.ownerUid === profile.uid && record.status !== "uploading"),
    [recordings, profile.uid]
  );
  const storeRecords = (store: StoreOption) => ownRecords.filter((record) =>
    store.id ? record.storeId === store.id : record.storeName === store.name
  );
  // 取り込み前の記録を先に、同じなら新しい順
  const matchingOwnRecords = selectedStore
    ? storeRecords(selectedStore).sort((a, b) =>
        Number(isImportPending(b)) - Number(isImportPending(a)) || (b.recordedAt ?? "").localeCompare(a.recordedAt ?? ""))
    : [];
  const selectedRecord = matchingOwnRecords.find((record) => record.id === targetId) ?? null;
  // 取り込み先の記録に、アプリで作った文字起こしがすでにあるか
  const recordTranscript = (selectedRecord?.transcript ?? "").trim();
  const transcriptForPrompt = recordTranscript || transcriptText.trim();
  // 貼った答えをその場で読み取る（読めたら、確認の画面を通らずにこの画面で取り込める）
  const quick = useMemo((): { analysis: ImportAnalysis | null; error: string } | null => {
    const text = pasteText.trim();
    if (!text) return null;
    if (new TextEncoder().encode(text).length > MAX_INPUT_BYTES) {
      return { analysis: null, error: "貼り付け内容が上限（250KB）を超えています。" };
    }
    try {
      return { analysis: parseAnalysis(JSON.parse(extractJsonText(text))), error: "" };
    } catch (err) {
      return {
        analysis: null,
        error: err instanceof SyntaxError || !(err instanceof Error)
          ? "まだ読み取れません。Claudeの答えを最後までコピーできているか確かめてください。"
          : err.message,
      };
    }
  }, [pasteText]);
  // 中身の入っている記録に上書きするときは、見比べてから保存する（そのまま取り込まない）
  const quickAllowed = Boolean(quick?.analysis) && (!selectedRecord || isImportPending(selectedRecord));

  const copyPromptForClaude = async () => {
    if (!transcriptForPrompt) {
      setError("先に文字起こしを貼り付けてください。");
      return;
    }
    if (new TextEncoder().encode(transcriptForPrompt).length > MAX_INPUT_BYTES) {
      setError("文字起こしが上限（250KB）を超えています。2回に分けて解析してください。");
      return;
    }
    const text = buildClaudeAnalysisPrompt({
      storeName: selectedStore?.name ?? "",
      speakerName: profile.name,
      transcript: transcriptForPrompt,
    });
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      // 古い端末向け：見えない入力欄に入れてコピーする
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try { copied = document.execCommand("copy"); } catch { copied = false; }
      document.body.removeChild(area);
    }
    if (copied) {
      setError("");
      setCopyMessage("コピーしました。claude.ai に貼り付けて送ってください。");
    } else {
      setCopyMessage("");
      setError("コピーできませんでした。もう一度押してください。");
    }
  };

  const allStores = useMemo(() => {
    const map = new Map<string, StoreOption>();
    for (const item of [...scheduledStores, ...customerStores]) {
      const store = createOption(item);
      if (store.id && !map.has(store.id)) map.set(store.id, store);
    }
    for (const record of ownRecords) {
      const id = record.storeId || `name:${record.storeName ?? ""}`;
      if (!map.has(id) && record.storeName) {
        map.set(id, { id: record.storeId ?? "", name: record.storeName, address: "", appointmentDate: "", appointmentTime: "" });
      }
    }
    return Array.from(map.values());
  }, [scheduledStores, customerStores, ownRecords]);
  const todayStores = useMemo(
    () => scheduledStores.filter((store) => store.appointmentDate === todayYmd).map(createOption),
    [scheduledStores, todayYmd]
  );
  const recentStores = useMemo(() => {
    const latest = new Map<string, { at: string; store: StoreOption }>();
    for (const record of ownRecords) {
      if (!record.storeName) continue;
      const id = record.storeId || `name:${record.storeName}`;
      const store = allStores.find((item) => item.id === record.storeId) ?? {
        id: record.storeId ?? "", name: record.storeName, address: "", appointmentDate: "", appointmentTime: "",
      };
      if (!latest.has(id) || (latest.get(id)?.at ?? "") < record.recordedAt) latest.set(id, { at: record.recordedAt, store });
    }
    return Array.from(latest.values()).sort((a, b) => b.at.localeCompare(a.at)).map((item) => item.store)
      .filter((store) => !todayStores.some((today) => today.id === store.id)).slice(0, 5);
  }, [ownRecords, allStores, todayStores]);
  const searchResults = useMemo(() => {
    const q = queryText.trim().toLocaleLowerCase("ja");
    if (!q) return [];
    return allStores.filter((store) => `${store.name} ${store.address}`.toLocaleLowerCase("ja").includes(q));
  }, [allStores, queryText]);

  const persistDraft = (patch: Partial<LocalDraft>) => {
    // 前回の下書きが残っている間は、戻す／捨てるを選ぶまで上書きしない
    if (savedDraft) return;
    const current: LocalDraft = {
      storeId: selectedStore?.id ?? "",
      storeName: selectedStore?.name ?? "",
      targetId,
      pasteText,
      fields,
      transcriptText,
      ...patch,
    };
    try {
      window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${profile.uid}`, JSON.stringify(current));
    } catch {
      setError("端末に下書きを保存できませんでした。貼り付け内容をコピーしてから続けてください。");
    }
  };

  const setInputText = (value: string) => {
    setPasteText(value);
    setError("");
    persistDraft({ pasteText: value });
  };
  const setTranscriptInput = (value: string) => {
    setTranscriptText(value);
    setCopyMessage("");
    setError("");
    persistDraft({ transcriptText: value });
  };
  const setEditableField = (key: keyof EditableFields, value: string) => {
    setFields((current) => {
      if (!current) return current;
      const next = { ...current, [key]: value };
      persistDraft({ fields: next });
      return next;
    });
    setError("");
  };

  const chooseStore = (store: StoreOption) => {
    const nextTarget = defaultImportTargetId(ownRecords, profile.uid, store);
    setSelectedStore(store);
    setTargetId(nextTarget);
    setError("");
    persistDraft({ storeId: store.id, storeName: store.name, targetId: nextTarget });
  };

  const beginPaste = () => {
    if (!selectedStore) {
      setError("店舗を選んでください。");
      return;
    }
    if (matchingOwnRecords.length === 0) setTargetId(null);
    setStep("paste");
    setError("");
    persistDraft({ storeId: selectedStore.id, storeName: selectedStore.name, targetId });
  };

  const restoreDraft = () => {
    if (!savedDraft) return;
    const store = allStores.find((item) => item.id === savedDraft.storeId) ?? {
      id: savedDraft.storeId, name: savedDraft.storeName, address: "", appointmentDate: "", appointmentTime: "",
    };
    setSelectedStore(store);
    setTargetId(savedDraft.targetId);
    setPasteText(savedDraft.pasteText);
    setTranscriptText(savedDraft.transcriptText ?? "");
    setFields(savedDraft.fields);
    setStep(savedDraft.fields ? "review" : "paste");
    setSavedDraft(null);
    setError("");
  };

  const discardDraft = () => {
    try { window.localStorage.removeItem(`${DRAFT_KEY_PREFIX}${profile.uid}`); } catch { /* localStorage unavailable */ }
    setSavedDraft(null);
    setPasteText("");
    setTranscriptText("");
    setFields(null);
    setError("");
  };

  const reviewPaste = () => {
    if (!pasteText.trim()) {
      setError("解析結果を貼り付けてください。");
      return;
    }
    if (new TextEncoder().encode(pasteText).length > MAX_INPUT_BYTES) {
      setError("貼り付け内容が上限（250KB）を超えています。説明や重複を整理してください。");
      return;
    }
    let parsed: unknown;
    try { parsed = JSON.parse(extractJsonText(pasteText)); } catch {
      setError("解析結果として読み取れません。Claudeの答えを最後までコピーできているか確認してください。貼り付け内容は残っています。");
      return;
    }
    try {
      const analysis = parseAnalysis(parsed);
      const next = editableFromAnalysis(analysis);
      setFields(next);
      setStep("review");
      setError("");
      persistDraft({ fields: next });
    } catch (err) {
      setError(err instanceof Error ? err.message : "5項目の形式を確認してください。");
    }
  };

  const saveImport = async () => {
    if (saveLock.current || !fields || !selectedStore) return;
    let analysis: ImportAnalysis;
    try { analysis = parseEditable(fields); } catch (err) {
      setError(err instanceof Error ? err.message : "5項目の内容を確認してください。");
      return;
    }
    await saveAnalysis(analysis);
  };

  // 貼った答えをそのまま取り込む（1画面で済ませる）。直したいときは「中身を直す」で確認の画面へ
  const quickImport = async () => {
    if (!quick || !quick.analysis) return;
    await saveAnalysis(quick.analysis);
  };

  const saveAnalysis = async (analysis: ImportAnalysis) => {
    if (saveLock.current || !selectedStore) return;
    saveLock.current = true;
    setSaving(true);
    setError("");
    try {
      if (!selectedRecord && !newRecordIdRef.current) newRecordIdRef.current = createRecordingDocId();
      let timer: number | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error(SAVE_TIMEOUT_MESSAGE)), SAVE_TIMEOUT_MS);
      });
      let result: { id: string };
      try {
        result = await Promise.race([
          saveManusAnalysisImport({
            profile,
            store: selectedStore,
            existingRecordId: selectedRecord?.id,
            newRecordId: selectedRecord ? undefined : newRecordIdRef.current,
            analysis,
            // 記録にまだ文字起こしがないときだけ、貼った文字起こしを残す
            transcript: recordTranscript ? undefined : transcriptText,
            sourceLink: sourceLinkFromPaste(pasteText, transcriptForPrompt, analysis),
            scoreCard: scoreCardFromPaste(pasteText),
          }),
          timeout,
        ]);
      } finally {
        window.clearTimeout(timer);
      }
      setSavedRecordId(result.id);
      try { window.localStorage.removeItem(`${DRAFT_KEY_PREFIX}${profile.uid}`); } catch { /* ignore */ }
      setSavedDraft(null);
      setStep("done");
      onSaved(result.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : "保存できませんでした。";
      const timedOut = message === SAVE_TIMEOUT_MESSAGE;
      const denied = /permission-denied|insufficient permissions|Missing or insufficient permissions/i.test(message);
      setError(timedOut
        ? `${message}下書きは端末に残っています。通信を確認してから、もう一度「この内容で保存する」を押してください。`
        : denied
        ? "保存権限がありません。既存の firestore.rules の範囲で処理を止めました。ルールは変更していません。下書きは端末に残っています。"
        : `保存できませんでした。下書きは端末に残っています。通信を確認して再度お試しください。${message}`);
      if (fields) persistDraft({ fields });
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  const cancelFlow = () => {
    try { window.localStorage.removeItem(`${DRAFT_KEY_PREFIX}${profile.uid}`); } catch { /* ignore */ }
    onCancel();
  };

  const cancelButton = (
    <button type="button" onClick={() => setShowCancel(true)} className="min-h-[48px] rounded-control px-3 text-xs font-semibold text-accent underline underline-offset-2">
      中止
    </button>
  );
  // ステップバー：丸の間をプログレスラインでつなぐ。終わった線は左から伸びる（gurupo-step-line）
  const progress = (current: 1 | 2 | 3) => (
    <div className="flex items-start" aria-label={`進捗 ${current} ${["店舗", "貼付", "確認"][current - 1]}`}>
      {["店舗", "貼付", "確認"].map((label, index) => {
        const n = index + 1;
        const done = n < current;
        const cur = n === current;
        return (
          <div key={label} className={`flex items-start ${index < 2 ? "flex-1" : ""}`}>
            <div className="flex w-12 shrink-0 flex-col items-center gap-1">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                  done ? "bg-accent text-white" : cur ? "bg-main text-white shadow-sm" : "border border-line bg-surface text-sub"
                }`}
              >
                {done ? <Check className="gurupo-check-pop h-4 w-4" /> : n}
              </span>
              <span className={`text-[11px] ${cur ? "font-semibold text-ink" : "font-medium text-sub"}`}>{label}</span>
            </div>
            {index < 2 ? (
              <div className="mt-4 h-0.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div className="gurupo-step-line h-full rounded-full bg-accent" style={{ width: done ? "100%" : "0%" }} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
  const renderStoreButton = (store: StoreOption, tag?: string) => {
    const selected = selectedStore?.id === store.id && selectedStore?.name === store.name;
    return (
      <button key={`${store.id}:${store.name}`} type="button" aria-pressed={selected} onClick={() => chooseStore(store)} className={`flex min-h-[64px] w-full items-center gap-3 rounded-card p-3 text-left shadow-card transition-none [-webkit-tap-highlight-color:transparent] ${selected ? "bg-main-soft ring-2 ring-main" : "bg-surface active:bg-surface-2"}`}>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 break-words text-sm font-semibold text-ink">{store.name}</span>
          <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs font-medium text-sub">
            {/* 状態は小さな色の点で示す（本日の予定=オレンジ、それ以外=灰） */}
            <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${tag?.includes("本日") ? "bg-main" : "bg-line-strong"}`} />
            <span className="truncate">{tag ?? (store.address || "店舗")}{store.appointmentTime ? ` ・ ${store.appointmentTime}` : ""}</span>
          </span>
        </span>
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${selected ? "border-main bg-main text-white" : "border-line bg-canvas text-transparent"}`} aria-hidden="true">{selected ? <Check className="gurupo-check-pop h-3.5 w-3.5" /> : null}</span>
      </button>
    );
  };

  const draftBanner = savedDraft ? (
    <section className="space-y-2 rounded-card border border-main/40 bg-main-soft p-3.5">
      <p className="text-sm font-semibold text-ink">前回の下書きがあります</p>
      <p className="text-xs font-medium text-sub">{savedDraft.storeName || "店舗未設定"} の入力内容を端末に保存しています。戻す／捨てるを選ぶまで、新しい入力は端末に保存されません。</p>
      <div className="grid grid-cols-2 gap-2"><button type="button" onClick={restoreDraft} className="min-h-[48px] rounded-control bg-main px-3 text-xs font-semibold text-white">戻す</button><button type="button" onClick={discardDraft} className="min-h-[48px] rounded-control border border-line bg-surface px-3 text-xs font-semibold text-accent">捨てる</button></div>
    </section>
  ) : null;

  const inputClass = "min-h-[48px] w-full rounded-control border border-line bg-surface p-3 text-sm leading-relaxed text-ink placeholder:text-sub focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20";
  const linesOf = (text: string) => text.split("\n");
  const updateProposals = (update: (items: ProductProposalItem[]) => ProductProposalItem[]) => {
    const items = parseProposalsField(activeFields.productProposals);
    if (!items) return;
    setEditableField("productProposals", JSON.stringify(update(items), null, 2));
  };
  const updateFeedback = (patch: Partial<RecordingFeedback>) => {
    const feedback = parseFeedbackField(activeFields.feedback);
    if (!feedback) return;
    const merged = { ...feedback, ...patch };
    if (patch.nextAdvices) merged.nextAdvice = patch.nextAdvices.find((item) => item.trim()) ?? "";
    setEditableField("feedback", JSON.stringify(merged, null, 2));
  };
  const renderRawJson = (key: "productProposals" | "feedback") => (
    <details className="rounded-control border border-line bg-surface-2">
      <summary className="flex min-h-[48px] cursor-pointer items-center px-3 text-xs font-semibold text-ink">JSONで直接編集（上級者向け）</summary>
      <div className="space-y-2 p-3 pt-0">
        <label htmlFor={`manus-field-${key}`} className="text-xs font-semibold text-sub">JSON</label>
        <textarea id={`manus-field-${key}`} value={activeFields[key]} onChange={(event) => setEditableField(key, event.target.value)} rows={8} className="min-h-[160px] w-full rounded-control border border-line bg-surface p-3 font-mono text-xs leading-relaxed text-ink focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" />
      </div>
    </details>
  );
  const renderProposalInputs = () => {
    const items = parseProposalsField(activeFields.productProposals);
    if (!items) {
      return (
        <div className="space-y-2">
          <p role="alert" className="rounded-control border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text">JSONの形式が崩れているため、項目ごとの入力を表示できません。下のJSON編集で直してください。</p>
          <details open className="rounded-control border border-line bg-surface-2">
            <summary className="flex min-h-[48px] cursor-pointer items-center px-3 text-xs font-semibold text-ink">JSONで直接編集</summary>
            <div className="p-3 pt-0"><textarea aria-label="商材提案のJSON" value={activeFields.productProposals} onChange={(event) => setEditableField("productProposals", event.target.value)} rows={8} className="min-h-[160px] w-full rounded-control border border-line bg-surface p-3 font-mono text-xs leading-relaxed text-ink focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" /></div>
          </details>
        </div>
      );
    }
    const textFields: Array<[keyof ProductProposalItem, string, boolean]> = [
      ["productName", "商材名", false],
      ["evidence", "根拠", true],
      ["planDetails", "プラン内容", true],
      ["priceRange", "価格帯", false],
      ["cautions", "注意点", true],
      ["storeBenefit", "店舗メリット", true],
      ["missingInfo", "不足情報", true],
      ["pitch", "切り出し方", true],
    ];
    return (
      <div className="space-y-3">
        {items.length === 0 ? <p className="rounded-control bg-surface-2 p-3 text-xs font-medium text-sub">商材提案はありません。</p> : null}
        {items.map((item, index) => (
          <div key={index} className="space-y-2 rounded-control border border-line bg-canvas p-3">
            <p className="text-xs font-semibold text-main-text">提案 {index + 1}</p>
            {textFields.map(([name, label, multiline]) => {
              const id = `manus-proposal-${index}-${name}`;
              const value = typeof item[name] === "string" ? (item[name] as string) : "";
              const change = (next: string) => updateProposals((list) => list.map((entry, i) => (i === index ? { ...entry, [name]: next } : entry)));
              return (
                <div key={name} className="space-y-1">
                  <label htmlFor={id} className="text-xs font-semibold text-sub">{label}</label>
                  {multiline
                    ? <textarea id={id} value={value} onChange={(event) => change(event.target.value)} rows={3} className={`${inputClass} min-h-[96px]`} />
                    : <input id={id} value={value} onChange={(event) => change(event.target.value)} className={inputClass} />}
                </div>
              );
            })}
            <button type="button" onClick={() => updateProposals((list) => list.filter((_, i) => i !== index))} className="min-h-[48px] rounded-control border border-line bg-surface px-3 text-xs font-semibold text-accent">この提案を削除</button>
          </div>
        ))}
        <button type="button" onClick={() => updateProposals((list) => [...list, { productName: "", evidence: "", storeBenefit: "", missingInfo: "" }])} className="min-h-[48px] w-full rounded-control border border-main bg-surface px-3 text-xs font-semibold text-main-text">提案を追加</button>
        {renderRawJson("productProposals")}
      </div>
    );
  };
  const renderFeedbackInputs = () => {
    const feedback = parseFeedbackField(activeFields.feedback);
    if (!feedback) {
      return (
        <div className="space-y-2">
          <p role="alert" className="rounded-control border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text">JSONの形式が崩れているため、項目ごとの入力を表示できません。下のJSON編集で直してください。</p>
          <details open className="rounded-control border border-line bg-surface-2">
            <summary className="flex min-h-[48px] cursor-pointer items-center px-3 text-xs font-semibold text-ink">JSONで直接編集</summary>
            <div className="p-3 pt-0"><textarea aria-label="フィードバックのJSON" value={activeFields.feedback} onChange={(event) => setEditableField("feedback", event.target.value)} rows={8} className="min-h-[160px] w-full rounded-control border border-line bg-surface p-3 font-mono text-xs leading-relaxed text-ink focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" /></div>
          </details>
        </div>
      );
    }
    const advices = feedback.nextAdvices ?? [];
    const lists: Array<["goodPoints" | "improvements" | "nextAdvices", string, string[]]> = [
      ["goodPoints", "良い点", feedback.goodPoints],
      ["improvements", "改善点", feedback.improvements],
      ["nextAdvices", "次回へのアドバイス", advices],
    ];
    return (
      <div className="space-y-3">
        {lists.map(([name, label, values]) => (
          <div key={name} className="space-y-1">
            <label htmlFor={`manus-feedback-${name}`} className="text-xs font-semibold text-sub">{label}（1行に1項目）</label>
            <textarea id={`manus-feedback-${name}`} value={values.join("\n")} onChange={(event) => updateFeedback({ [name]: linesOf(event.target.value) })} rows={4} className={`${inputClass} min-h-[100px]`} />
          </div>
        ))}
        {renderRawJson("feedback")}
      </div>
    );
  };
  const renderDiff = (key: keyof EditableFields) => {
    if (!selectedRecord) return null;
    const after = newLines(activeFields, key);
    if (!after) return null;
    const rows = diffLines(currentLines(selectedRecord, key), after);
    const changed = rows.some((row) => row.kind !== "same");
    return (
      <div className="space-y-1 rounded-control border border-line bg-surface p-3">
        <p className="text-xs font-semibold text-sub">差分（＋追加 ／ －削除）</p>
        {rows.length === 0 ? <p className="text-xs font-medium text-sub">どちらも記載なし</p> : !changed ? <p className="text-xs font-medium text-sub">変更はありません。</p> : (
          <ul className="max-h-48 space-y-0.5 overflow-auto text-xs font-medium">
            {rows.map((row, index) => (
              <li key={index} className={`flex gap-2 rounded px-1.5 py-0.5 ${row.kind === "add" ? "bg-success-soft text-success-text" : row.kind === "del" ? "bg-error-soft text-error-text line-through" : "text-sub"}`}>
                <span aria-label={row.kind === "add" ? "追加" : row.kind === "del" ? "削除" : "変更なし"} className="w-4 shrink-0 font-bold">{row.kind === "add" ? "＋" : row.kind === "del" ? "－" : "\u00a0"}</span>
                <span className="min-w-0 break-words">{row.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const stepOne = step === "store";
  const stepMotionClass =
    stepMotionRef.current.dir === "next"
      ? "gurupo-slide-next"
      : stepMotionRef.current.dir === "prev"
      ? "gurupo-slide-prev"
      : "";
  const stepTwo = step === "paste";
  const stepThree = step === "review";
  const activeFields = fields ?? { summaryPoints: "", productProposals: "[]", outPoints: "", feedback: "{}", tasks: "" };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 rounded-sheet bg-surface p-4 shadow-card md:p-6" aria-live="polite">
      {step !== "done" ? progress(stepOne ? 1 : stepTwo ? 2 : 3) : null}
      {/* ステップの中身。進む・戻るの向きに合わせて左右から入れ替える（gurupo-slide-next / prev） */}
      <div key={step} className={`space-y-4 ${stepMotionClass}`}>
      {step !== "done" ? (
        <>
          <div>
            <p className="text-xs font-semibold text-main-text">{stepOne ? "ステップ 1 / 3" : stepTwo ? "ステップ 2 / 3" : "ステップ 3 / 3"}</p>
            <h1 className="mt-1 text-xl font-bold text-ink">{stepOne ? "店舗と取り込み先" : stepTwo ? "解析結果を貼り付け" : "確認・修正"}</h1>
            <p className="mt-1 text-xs font-medium text-sub">{stepOne ? "解析結果を入れる店舗を選んでください。" : stepTwo ? "文字起こしとClaudeの答えを貼れば、この画面のまま取り込めます。" : "5項目を確認し、必要なら修正してください。"}</p>
          </div>
        </>
      ) : null}

      {showCancel ? (
        <div className="rounded-card border-2 border-main bg-surface p-4" role="alertdialog" aria-modal="false" aria-labelledby="manus-cancel-title">
          <h2 id="manus-cancel-title" className="text-sm font-semibold text-ink">取り込みを中止しますか？</h2>
          <p className="mt-1 text-xs font-medium text-sub">入力中の内容を破棄して{isDetailEntry ? "詳細" : "一覧"}へ戻ります。保存済みの記録は変更しません。</p>
          <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => setShowCancel(false)} className="min-h-[48px] rounded-control border border-line bg-surface px-3 text-xs font-semibold text-ink">続ける</button><button type="button" onClick={cancelFlow} className="min-h-[48px] rounded-control bg-main px-3 text-xs font-semibold text-white"><X className="mr-1 inline h-4 w-4" />破棄して{isDetailEntry ? "詳細" : "一覧"}へ</button></div>
        </div>
      ) : null}

      {stepOne ? (
        <>
          {draftBanner}
          <section className="space-y-2 rounded-card bg-canvas p-3.5">
            <h2 className="text-sm font-semibold text-ink">今日の予定</h2>
            {todayStores.length ? <div className="grid gap-2 md:grid-cols-2">{todayStores.map((store) => renderStoreButton(store, "本日の取材予定"))}</div> : <p className="rounded-control bg-surface-2 p-3 text-xs font-medium text-sub">今日の予定はありません。</p>}
          </section>
          <section className="space-y-2 rounded-card bg-canvas p-3.5">
            <h2 className="text-sm font-semibold text-ink">最近の店</h2>
            {recentStores.length ? <div className="grid gap-2 md:grid-cols-2">{recentStores.map((store) => renderStoreButton(store))}</div> : <p className="rounded-control bg-surface-2 p-3 text-xs font-medium text-sub">最近の取材店舗はありません。</p>}
          </section>
          <section className="space-y-2 rounded-card bg-canvas p-3.5">
            <label htmlFor="manus-store-search" className="text-sm font-semibold text-ink">店舗を検索</label>
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-sub" /><input id="manus-store-search" value={queryText} onChange={(event) => setQueryText(event.target.value)} placeholder="店舗名・住所を入力" className="min-h-[48px] w-full rounded-control border border-line bg-surface pl-10 pr-3 text-sm text-ink placeholder:text-sub focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" /></div>
            {queryText.trim() ? searchResults.length ? <div className="grid gap-2 md:grid-cols-2">{searchResults.map((store) => renderStoreButton(store))}</div> : <p className="text-xs font-medium text-sub">一致する店舗はありません。</p> : null}
          </section>
          {selectedStore ? (
            matchingOwnRecords.length ? (
              <section className="space-y-2 rounded-card bg-canvas p-3.5">
                <h2 className="text-sm font-semibold text-ink">取り込み先</h2>
                <p className="text-xs font-medium text-sub">{matchingOwnRecords.some((record) => isImportPending(record)) ? "取り込み前の記録を選んでいます。同じ取材を2件にしないため、ふつうはこのまま進んでください。" : "既存の自分の記録に取り込む場合は、下から1件選んでください。"}</p>
                {matchingOwnRecords.map((record) => (
                  <button key={record.id} type="button" aria-pressed={targetId === record.id} onClick={() => { setTargetId(record.id); persistDraft({ targetId: record.id }); }} className={`flex min-h-[58px] w-full items-center gap-3 rounded-card border-2 p-3 text-left ${targetId === record.id ? "border-main bg-main-soft" : "border-line bg-surface"}`}>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-line text-main">{targetId === record.id ? <Check className="h-3.5 w-3.5" /> : null}</span><span><strong className="block text-sm font-semibold text-ink">{record.title}</strong><span className="text-xs text-sub">{record.recordedAt ? new Date(record.recordedAt).toLocaleDateString("ja-JP") : "日付未設定"} ・自分の記録</span>{isImportPending(record) ? <span className="mt-1 block w-fit rounded-badge bg-warning-soft px-1.5 py-0.5 text-[12px] font-semibold text-warning-text">取り込み前</span> : null}</span>
                  </button>
                ))}
                <button type="button" aria-pressed={!targetId} onClick={() => { setTargetId(null); persistDraft({ targetId: null }); }} className={`flex min-h-[58px] w-full items-center gap-3 rounded-card border-2 p-3 text-left ${!targetId ? "border-main bg-main-soft" : "border-line bg-surface"}`}>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-main text-main">{!targetId ? <Check className="h-3.5 w-3.5" /> : null}</span><span><strong className="block text-sm font-semibold text-ink">新しい記録</strong><span className="text-xs text-sub">新しい取材記録として保存</span></span>
                </button>
              </section>
            ) : (
              <p className="rounded-card bg-canvas p-3.5 text-xs font-medium text-sub">この店舗に自分の記録はありません。<strong className="font-semibold text-ink">新しい記録</strong>として進みます。</p>
            )
          ) : null}
          {error ? <p role="alert" className="rounded-control border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text">{error}</p> : null}
          <div className="sticky bottom-0 z-20 -mx-1 flex items-center justify-between gap-2 border-t border-line bg-surface px-1 py-2.5">
            {cancelButton}<button type="button" disabled={!selectedStore} onClick={beginPaste} className="flex min-h-[48px] flex-1 items-center justify-center gap-1 rounded-control bg-main px-4 text-sm font-semibold text-white disabled:border disabled:border-line disabled:bg-surface-2 disabled:text-sub"><span>次へ</span><ChevronRight className="h-4 w-4" /></button>
          </div>
        </>
      ) : null}

      {stepTwo ? (
        <>
          {draftBanner}
          {/* 取り込み先（この画面のまま取り込めるよう、どこに入るかを先に見せる） */}
          <div className="flex items-center gap-3 rounded-card bg-surface px-3.5 py-2.5 shadow-sm">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium text-sub">取り込み先</p>
              <p className="line-clamp-2 text-sm font-semibold text-ink">
                {selectedStore?.name ?? "店舗未選択"}／{selectedRecord?.title ?? (targetId ? "選択した記録" : "新しい記録")}
              </p>
              {selectedRecord && isImportPending(selectedRecord) ? (
                <span className="mt-1 block w-fit rounded-badge bg-warning-soft px-1.5 py-0.5 text-[12px] font-semibold text-warning-text">取り込み前</span>
              ) : null}
            </div>
            {!isDetailEntry ? (
              <button type="button" onClick={() => { setStep("store"); setError(""); }} className="min-h-[44px] shrink-0 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2">
                変える
              </button>
            ) : null}
          </div>
          <section className="divide-y divide-line rounded-card border border-line bg-surface shadow-sm">
            <div className="space-y-2 p-3.5">
              <h2 className="text-sm font-semibold text-ink">Claudeに解析してもらう</h2>
              <p className="text-xs font-medium text-sub">文字起こしをClaude用の文章にしてコピーします。claude.ai に貼って送り、返ってきた答えを下の欄に貼ってください。</p>
            </div>
            <div className="space-y-2 p-3.5">
              <p className="text-xs font-semibold text-ink">1. 文字起こし</p>
              {recordTranscript ? (
                <p className="rounded-control bg-surface-2 p-3 text-xs font-medium text-sub">この記録の文字起こし（{recordTranscript.length.toLocaleString("ja-JP")}文字）を使います。</p>
              ) : (
                <>
                  <label htmlFor="claude-transcript" className="sr-only">文字起こし</label>
                  <textarea id="claude-transcript" value={transcriptText} onChange={(event) => setTranscriptInput(event.target.value)} rows={6} placeholder="ボイスメモの「文字起こしを表示」からコピーして貼り付け" className="min-h-[140px] w-full rounded-control border border-line bg-canvas p-3 text-xs leading-relaxed text-ink placeholder:text-sub focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" />
                  <p className="text-xs font-medium text-sub">貼った文字起こしは、解析結果と一緒に記録へ保存します。</p>
                </>
              )}
            </div>
            <div className="space-y-2 p-3.5">
              <p className="text-xs font-semibold text-ink">2. コピーしてClaudeへ</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button type="button" onClick={() => void copyPromptForClaude()} disabled={!transcriptForPrompt} className="flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-main px-3 text-sm font-semibold text-white disabled:bg-surface-2 disabled:text-sub motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]">
                  <Copy className="h-4 w-4" />Claude用にコピー
                </button>
                <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className="flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 text-sm font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2">
                  <ExternalLink className="h-4 w-4" />claude.ai を開く
                </a>
              </div>
              {copyMessage ? <p role="status" className="text-xs font-medium text-success-text">{copyMessage}</p> : null}
            </div>
          </section>
          <section className="space-y-2 rounded-card bg-canvas p-3.5">
            <label htmlFor="manus-json" className="text-sm font-semibold text-ink">3. Claudeの答えを貼り付け</label>
            <p className="text-xs font-medium text-sub">Claudeの答えをそのまま全部コピーして貼ってください。前後の説明が付いていても読み取ります（Manusなど、ほかで作った同じ形の結果も貼れます）。</p>
            <textarea id="manus-json" value={pasteText} onChange={(event) => setInputText(event.target.value)} rows={10} placeholder="Claudeの答えをここに貼り付け" className="min-h-[220px] w-full rounded-control border border-line bg-canvas p-3 font-mono text-xs leading-relaxed text-ink placeholder:text-sub focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" />
            <p className="text-xs font-medium text-sub">入力内容はこの端末に下書き保存します（上限250KB）。保存が成功すると下書きを削除します。</p>
            {quick?.analysis ? (
              <div role="status" className="space-y-2 rounded-control bg-surface p-3 shadow-sm">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-success-text"><Check className="gurupo-check-pop h-4 w-4" />読み取れました</p>
                <p className="text-xs font-medium text-sub">
                  要点{quick.analysis.summaryPoints.length}件・商材提案{quick.analysis.productProposals.length}件・アウト{quick.analysis.outPoints.length}件・タスク{quick.analysis.tasks.length}件
                  {(() => { const sc = scoreCardFromPaste(pasteText); return sc ? `・採点 ${to100(sc.totalScore, sc.maxScore)}/100` : ""; })()}
                </p>
                {quick.analysis.summaryPoints.length ? (
                  <ul className="space-y-1 text-xs font-medium text-ink">
                    {quick.analysis.summaryPoints.slice(0, 3).map((point, index) => (
                      <li key={index} className="flex gap-1.5"><span aria-hidden="true" className="text-sub">・</span><span className="min-w-0">{point}</span></li>
                    ))}
                    {quick.analysis.summaryPoints.length > 3 ? <li className="text-sub">ほか{quick.analysis.summaryPoints.length - 3}件</li> : null}
                  </ul>
                ) : null}
                <p className="text-xs font-medium text-sub">
                  {quickAllowed
                    ? "このまま下の「この内容で取り込む」で保存できます。直したいときは「中身を直す」を押してください。"
                    : "選んだ記録にはもう中身があります。「見比べて保存」で今の中身と比べてから保存してください。"}
                </p>
              </div>
            ) : quick?.error ? (
              <p role="status" className="rounded-control bg-warning-soft px-3 py-2 text-xs font-medium text-warning-text">{quick.error}</p>
            ) : null}
          </section>
          {error ? <p role="alert" className="flex items-start gap-2 rounded-control border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p> : null}
          <div className="sticky bottom-0 z-20 -mx-1 flex items-center justify-between gap-2 border-t border-line bg-surface px-1 py-2.5">
            {cancelButton}
            {quickAllowed ? (
              <>
                <button type="button" onClick={reviewPaste} className="flex min-h-[48px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-control border border-line bg-surface px-2.5 text-xs font-semibold text-ink"><Pencil className="h-4 w-4" />中身を直す</button>
                <button type="button" disabled={saving} onClick={() => void quickImport()} className="flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-control bg-main px-2 text-sm font-semibold text-white disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="hidden h-4 w-4 shrink-0 sm:block" />}{saving ? "取り込んでいます…" : "この内容で取り込む"}</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => { if (isDetailEntry) setShowCancel(true); else setStep("store"); }} className="min-h-[48px] rounded-control border border-line bg-surface px-3 text-xs font-semibold text-ink">戻る</button>
                <button type="button" onClick={reviewPaste} className="flex min-h-[48px] flex-1 items-center justify-center gap-1 rounded-control bg-main px-3 text-xs font-semibold text-white"><ClipboardPaste className="h-4 w-4" />{quick?.analysis ? "見比べて保存" : "内容を確認"}</button>
              </>
            )}
          </div>
        </>
      ) : null}

      {stepThree && fields ? (
        <>
          <div className="rounded-card border-2 border-main bg-main-soft p-3.5 text-sm font-semibold leading-relaxed text-ink">
            {selectedStore?.name ?? "店舗未選択"}／{selectedRecord?.title ?? (targetId ? "選択した記録" : "新しい記録")}に保存。取り消せません。
            {selectedRecord ? <p className="mt-1 text-xs font-medium text-sub">既存の自分の記録の5項目を置き換えます。差分を確認してください。</p> : null}
          </div>
          {(() => {
            // 話し手ごとの会話と、元の会話の結びつきが読めたか（gurupo-srclink）
            const link = sourceLinkFromPaste(pasteText, transcriptForPrompt, null);
            const score = scoreCardFromPaste(pasteText);
            return (
              <div className="space-y-1 rounded-control bg-canvas px-3 py-2 text-xs font-medium text-sub">
                <p>
                  {link
                    ? `話し手を分けた会話（${link.turns.length}件）と、各項目の元になった会話の場所も一緒に保存します。`
                    : "話し手を分けた会話は読み取れませんでした。5項目だけ保存します（元の会話の場所は、文章の似ている所から表示します）。"}
                </p>
                <p>
                  {score
                    ? `採点：${to100(score.totalScore, score.maxScore)} / 100点（${score.rank}）も保存します。`
                    : "採点は読み取れませんでした。採点なしで保存します。"}
                </p>
              </div>
            );
          })()}
          {([
            ["summaryPoints", "要点", "1行に1項目を入力してください。"],
            ["productProposals", "商材提案", ""],
            ["outPoints", "アウト", "1行に1項目を入力してください。"],
            ["feedback", "フィードバック", ""],
            ["tasks", "タスク", "1行に1項目を入力してください。"],
          ] as const).map(([key, title, hint]) => (
            <section key={key} className="space-y-2 rounded-card bg-canvas p-3.5">
              <h2 className="text-sm font-semibold text-ink">{title}</h2>
              {selectedRecord ? <div className="space-y-1 rounded-control bg-surface-2 p-3"><p className="text-xs font-semibold text-sub">現在の内容</p><pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words text-xs font-medium text-ink">{currentLines(selectedRecord, key).join("\n") || "（記載なし）"}</pre></div> : null}
              {key === "productProposals" ? renderProposalInputs() : key === "feedback" ? renderFeedbackInputs() : (
                <>
                  <label htmlFor={`manus-field-${key}`} className="text-xs font-semibold text-sub">新しい内容</label>
                  <textarea id={`manus-field-${key}`} value={activeFields[key]} onChange={(event) => setEditableField(key, event.target.value)} rows={4} className="min-h-[100px] w-full rounded-control border border-line bg-surface p-3 text-xs leading-relaxed text-ink placeholder:text-sub focus:border-main focus:outline-none focus:ring-2 focus:ring-main/20" />
                  <p className="text-xs font-medium text-sub">{hint}</p>
                </>
              )}
              {renderDiff(key)}
            </section>
          ))}
          {error ? <p role="alert" className="flex items-start gap-2 rounded-control border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p> : null}
          <div className="sticky bottom-0 z-20 -mx-1 grid grid-cols-[auto_1fr] gap-2 border-t border-line bg-surface px-1 py-2.5">
            <button type="button" onClick={() => { setStep("paste"); setError(""); }} className="min-h-[48px] rounded-control border border-line bg-surface px-3 text-xs font-semibold text-ink">貼り付けへ</button>
            <button type="button" disabled={saving} onClick={() => void saveImport()} className="flex min-h-[48px] items-center justify-center gap-2 rounded-control bg-main px-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{saving ? "保存しています…" : "この内容で保存する"}</button>
          </div>
        </>
      ) : null}

      {step === "done" ? (
        <section className="space-y-4 rounded-card border border-line bg-surface p-5 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success-text"><Check className="h-6 w-6" /></span>
          <div><p className="text-xs font-semibold text-main-text">取り込み完了</p><h1 className="mt-1 text-xl font-bold text-ink">取材記録に保存しました</h1><p className="mt-2 text-sm font-medium text-sub">{selectedStore?.name}／{selectedRecord?.title ?? "新しい記録"}</p></div>
          <span className="inline-flex min-h-[28px] items-center rounded-full border border-accent/40 bg-accent-soft px-3 text-xs font-semibold text-accent">外部解析</span>
          <p className="text-xs font-medium text-sub">5項目を保存し、端末の下書きを削除しました。点数カードは表示しません。</p>
          <button type="button" onClick={onFinish} className="min-h-[48px] w-full rounded-control bg-main px-4 text-sm font-semibold text-white">取材一覧へ戻る</button>
        </section>
      ) : null}

      </div>
      {step === "done" ? <p className="sr-only">保存ID：{savedRecordId}</p> : null}
      {step !== "done" && stepTwo && !savedDraft && pasteText.trim() ? <p className="sr-only" role="status">{FIELD_TITLES.summaryPoints}を含む入力を端末に下書き保存しています。</p> : null}
    </div>
  );
}

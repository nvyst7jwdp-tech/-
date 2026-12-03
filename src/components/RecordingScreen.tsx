import React, { useEffect, useMemo, useRef, useState } from "react";
import { ModalPortal } from "./ModalPortal";
import { dedupeStoresForDisplay, isUnnamedStore } from "../lib/storeDedup";
import { AnalysisProgressNote } from "./AnalysisProgressNote";
import {
  Mic,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Sparkles,
  ListChecks,
  ThumbsUp,
  Lightbulb,
  ArrowRight,
  Trash2,
  AlertTriangle,
  Volume2,
  Clock,
  User,
  CalendarClock,
  Store,
  CheckCircle2,
  Camera,
  MessageSquareText,
  FileText,
  Play,
  RefreshCw,
  Search,
  AlertOctagon,
  Package,
  ChevronDown,
  ChevronUp,
  Globe,
  MapPin,
} from "lucide-react";
import type { UserProfile } from "../types/gurupo";
import {
  computeFallbackScoreCard,
  deleteRecordingRecord,
  fetchScheduledInterviews,
  getLocalTodayYmd,
  reanalyzeRecording,
  subscribeRecordings,
  updateRecordingTasks,
  type InterviewOutcome,
  type RecordingRecord,
  type ScheduledInterviewStore,
  type TranscriptTag,
} from "../services/recordingService";
import { fetchStores, type StoreRecord } from "../services/storesService";
import { getLocalAudio } from "../lib/localAudioCache";
import {
  PRODUCT_GENRES,
  PRODUCT_MASTER,
  normalizeProductNameList,
  type ProductGenre,
} from "../data/productMaster";
import {
  INTERVIEW_QUESTION_CATEGORIES,
  TOTAL_INTERVIEW_QUESTIONS,
} from "../data/interviewQuestions";
import {
  searchMultiSourceStoreCandidates,
  type ExternalStoreCandidate,
} from "../services/placesService";
import {
  beginInterviewSessionState,
  cancelInterviewSessionState,
  confirmResumeInterview,
  discardResumeInterview,
  finishInterviewNonBlocking,
  getInterviewSessionState,
  goToInterviewStep,
  showAppToast,
  startSessionRecording,
  stopSessionRecording,
  subscribeInterviewSession,
  updateSessionFields,
  type InterviewStep,
} from "../services/interviewSessionStore";

const INTERVIEW_STEPS = [
  { id: 1, label: "ぐるポについて" },
  { id: 2, label: "撮影" },
  { id: 3, label: "インタビュー" },
  { id: 4, label: "ぐるポの説明" },
  { id: 5, label: "今後について" },
] as const;

const PHOTO_CHECKLIST = [
  "外観（店名看板・入口の雰囲気がわかるカット）",
  "内観（カウンター・テーブル席・店内の空気感）",
  "看板メニュー①（料理のアップ＋全体のシズル感）",
  "看板メニュー②（ドリンク・サブメニューとの組み合わせ）",
  "店主・スタッフの笑顔カット（許可をいただいた場合）",
];



const EXPLANATION_SCRIPTS = [
  {
    title: "① ぐるポ掲載のメリット",
    body: "「ぐるポは“本当においしいお店を探しているグルメ好き”が集まるSNSです。今日撮影させていただいたお写真とインタビュー記事を掲載することで、近隣エリアで店探しをしているユーザーへお店のこだわりを直接届けられます。」",
  },
  {
    title: "② 料金・掲載プランのご案内",
    body: "「まずは取材記事・写真掲載でお店の魅力を知っていただく形からスタートでき、集客をさらに強化したいタイミングでPRプランをご活用いただけます。初期の編集・ページ作成はすべてこちらで代行いたします。」",
  },
  {
    title: "③ 掲載までの流れ",
    body: "「本日の内容をもとに1〜2営業日ほどで記事ページを作成し、公開前に必ずお店側へ内容をご確認いただきます。修正のご希望があれば何度でも調整可能です。」",
  },
  {
    title: "④ よくあるご質問への切り返し",
    body: "「『SNSの更新に手間をかけられない』というお声もよくいただきますが、ぐるポ側は掲載後のお店の作業はほとんど不要です。まずはページを公開して反応を見てみませんか？」",
  },
];

const OUTCOME_BADGE_STYLES: Record<InterviewOutcome, string> = {
  掲載のみ: "border-purple-300 bg-purple-100 text-purple-950",
  再対応: "border-amber-300 bg-amber-100 text-amber-950",
  契約済み: "border-emerald-300 bg-emerald-100 text-emerald-950",
};

type DetailAnalysisTab = "summary" | "proposal" | "tasks" | "out" | "feedback";

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function formatDateTimeJa(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateSectionJa(ymd: string): string {
  if (!ymd) return "日付未設定";
  const parts = ymd.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const wdays = ["日", "月", "火", "水", "木", "金", "土"];
  return `${parts[0]}年${parts[1]}月${parts[2]}日（${wdays[d.getDay()]}）`;
}

function StoreNameLine({ name, className = "" }: { name: string; className?: string }) {
  if (isUnnamedStore(name)) {
    return (
      <p className={`flex items-center gap-1.5 text-sm font-extrabold text-[#8A8377] ${className}`}>
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
          店名未登録
        </span>
        <span>（住所で確認してください）</span>
      </p>
    );
  }
  return <p className={`text-sm font-extrabold text-[#1C1A16] ${className}`}>{name}</p>;
}

export function RecordingScreen({ profile }: { profile: UserProfile }) {
  const [session, setSession] = useState(getInterviewSessionState);
  const [recordings, setRecordings] = useState<RecordingRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<DetailAnalysisTab>("summary");
  const [transcriptTagFilter, setTranscriptTagFilter] = useState<"すべて" | TranscriptTag>("すべて");
  const [activeSummaryIdx, setActiveSummaryIdx] = useState<number | null>(null);
  const turnRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const [scheduledStores, setScheduledStores] = useState<ScheduledInterviewStore[]>([]);
  const [customerStores, setCustomerStores] = useState<StoreRecord[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [chosenStoreId, setChosenStoreId] = useState<string>("");
  const [storeSearch, setStoreSearch] = useState("");

  const [outcomeFilter, setOutcomeFilter] = useState<"すべて" | InterviewOutcome>("すべて");
  const [localError, setLocalError] = useState("");
  const [localStatus, setLocalStatus] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reanalyzingId, setReanalyzingId] = useState<string | null>(null);
  const [localAudioUrl, setLocalAudioUrl] = useState<string>("");
  const [sessionViewMode, setSessionViewMode] = useState<"flow" | "list">("flow");
  const [productGenreFilter, setProductGenreFilter] = useState<"すべて" | ProductGenre>("すべて");
  const [openQuestionCats, setOpenQuestionCats] = useState<Record<string, boolean>>({
    history: true,
  });
  const [externalCandidates, setExternalCandidates] = useState<ExternalStoreCandidate[]>([]);
  const [searchingExternal, setSearchingExternal] = useState(false);
  const [chosenExternalCandidate, setChosenExternalCandidate] =
    useState<ExternalStoreCandidate | null>(null);

  useEffect(() => {
    let revokedUrl = "";
    setLocalAudioUrl("");
    if (!selectedDetailId) return;
    void getLocalAudio(selectedDetailId).then((blob) => {
      if (!blob) return;
      revokedUrl = URL.createObjectURL(blob);
      setLocalAudioUrl(revokedUrl);
    });
    return () => {
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [selectedDetailId]);

  const reloadAppts = async () => {
    setLoadingAppts(true);
    try {
      const [appts, allStores] = await Promise.all([
        fetchScheduledInterviews(profile),
        fetchStores(profile),
      ]);
      setScheduledStores(appts);
      setCustomerStores(allStores);
      // 誤って別店舗で取材を始めないよう、初期状態は未選択にする。
      // 以前ユーザーが選んだ店舗がまだリストにある場合だけ選択を維持する。
      setChosenStoreId((prev) =>
        prev && (appts.some((s) => s.id === prev) || allStores.some((s) => s.id === prev))
          ? prev
          : ""
      );
    } catch {
      // ignore non-blocking error
    } finally {
      setLoadingAppts(false);
    }
  };

  useEffect(() => {
    const unsubSession = subscribeInterviewSession(() => {
      setSession(getInterviewSessionState());
    });

    setLoadingList(true);
    setLocalError("");
    const unsubRecs = subscribeRecordings(
      profile,
      (items) => {
        setRecordings(items);
        setLoadingList(false);
      },
      (err) => {
        setLocalError(err.message);
        setLoadingList(false);
      }
    );

    void reloadAppts();

    return () => {
      unsubSession();
      unsubRecs();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const scheduledIdSet = useMemo(
    () => new Set(scheduledStores.map((s) => s.id)),
    [scheduledStores]
  );

  const otherCustomerStores = useMemo((): ScheduledInterviewStore[] => {
    return customerStores
      .filter((s) => !scheduledIdSet.has(s.id))
      .map((s) => ({
        id: s.id,
        name: s.name,
        address: s.address,
        appointmentDate: s.appointmentDate ?? "",
        appointmentTime: s.appointmentTime ?? "",
        interviewerUid: s.interviewerUid ?? "",
        interviewerName: s.interviewerName || s.ownerName,
        ownerUid: s.ownerUid,
      }));
  }, [customerStores, scheduledIdSet]);

  const searchLower = storeSearch.trim().toLowerCase();
  // 取材予定 → 顧客リストの順に並べてから表示用に重複をまとめる（データは変更しない）
  const dedupedStoreList = useMemo(
    () => dedupeStoresForDisplay([...scheduledStores, ...otherCustomerStores]),
    [scheduledStores, otherCustomerStores]
  );
  const hiddenDuplicateCount = dedupedStoreList.hiddenDuplicateCount;
  const matchesStoreSearch = (s: ScheduledInterviewStore) =>
    !searchLower ||
    s.name.toLowerCase().includes(searchLower) ||
    s.address.toLowerCase().includes(searchLower);
  const filteredScheduled = useMemo(
    () =>
      dedupedStoreList.items.filter((s) => scheduledIdSet.has(s.id) && matchesStoreSearch(s)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dedupedStoreList, scheduledIdSet, searchLower]
  );
  const filteredOtherCustomers = useMemo(
    () =>
      dedupedStoreList.items.filter((s) => !scheduledIdSet.has(s.id) && matchesStoreSearch(s)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dedupedStoreList, scheduledIdSet, searchLower]
  );
  const STORE_LIST_INITIAL = 6;
  const [showAllScheduled, setShowAllScheduled] = useState(false);
  const [showAllOthers, setShowAllOthers] = useState(false);
  const [confirmStartStore, setConfirmStartStore] = useState<ScheduledInterviewStore | null>(null);
  const isSearchingStores = searchLower.length > 0;
  const visibleScheduled =
    showAllScheduled || isSearchingStores
      ? filteredScheduled
      : filteredScheduled.slice(0, STORE_LIST_INITIAL);
  const visibleOtherCustomers =
    showAllOthers || isSearchingStores
      ? filteredOtherCustomers
      : filteredOtherCustomers.slice(0, STORE_LIST_INITIAL);

  useEffect(() => {
    const q = storeSearch.trim();
    if (q.length < 2) {
      setExternalCandidates([]);
      setSearchingExternal(false);
      return;
    }
    let cancelled = false;
    setSearchingExternal(true);
    const timer = window.setTimeout(() => {
      void searchMultiSourceStoreCandidates(q)
        .then((list) => {
          if (!cancelled) setExternalCandidates(list);
        })
        .catch(() => {
          if (!cancelled) setExternalCandidates([]);
        })
        .finally(() => {
          if (!cancelled) setSearchingExternal(false);
        });
    }, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [storeSearch]);

  const chosenCustomerStore =
    scheduledStores.find((s) => s.id === chosenStoreId) ??
    otherCustomerStores.find((s) => s.id === chosenStoreId) ??
    null;

  const chosenStore: ScheduledInterviewStore | null = chosenExternalCandidate
    ? {
        id: "",
        name: chosenExternalCandidate.name,
        address: chosenExternalCandidate.address,
        appointmentDate: "",
        appointmentTime: "",
        interviewerUid: profile.uid,
        interviewerName: profile.name,
        ownerUid: profile.uid,
      }
    : chosenCustomerStore;

  const checkedQuestionCount = useMemo(
    () =>
      INTERVIEW_QUESTION_CATEGORIES.reduce(
        (sum, cat) =>
          sum + cat.questions.filter((q) => Boolean(session.checkedQuestions[q.id])).length,
        0
      ),
    [session.checkedQuestions]
  );

  const toggleTaskDone = async (rec: RecordingRecord, taskId: string) => {
    const nextTasks = rec.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
    setRecordings((prev) => prev.map((r) => (r.id === rec.id ? { ...r, tasks: nextTasks } : r)));
    try {
      await updateRecordingTasks(rec.id, nextTasks);
    } catch {
      setLocalError("タスク状態の更新に失敗しました。");
    }
  };

  const handleReanalyze = async (rec: RecordingRecord) => {
    setLocalError("");
    setReanalyzingId(rec.id);
    showAppToast("音声の再解析を開始しました");
    try {
      await reanalyzeRecording(rec);
      setLocalStatus("再解析が完了しました。");
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "再解析に失敗しました。");
    } finally {
      setReanalyzingId(null);
    }
  };

  const handleDelete = async (recId: string) => {
    setDeleting(true);
    try {
      await deleteRecordingRecord(recId);
      if (selectedDetailId === recId) setSelectedDetailId(null);
      setConfirmDeleteId(null);
      setLocalStatus("取材記録を削除しました。");
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "削除に失敗しました。");
    } finally {
      setDeleting(false);
    }
  };

  const mergedRecordings = useMemo(() => {
    const pendingAsRecords: RecordingRecord[] = session.pendingUploads.map((p) => ({
      id: p.tempId,
      title: p.title,
      ownerUid: profile.uid,
      ownerName: p.ownerName,
      recordedAt: p.recordedAt,
      interviewDate: p.interviewDate,
      durationSec: p.durationSec,
      audioUrl: "",
      storagePath: "",
      mimeType: "",
      recordingType: p.tempId.includes("-interview-") ? "interview" : "full",
      status: "uploading",
      storeId: p.storeId,
      storeName: p.storeName,
      outcome: p.outcome,
      followUpDate: p.followUpDate,
      followUpTime: p.followUpTime,
      transcript: "",
      transcriptTurns: [],
      summaryPoints: [],
      selectedProducts: [],
      contractProducts: [],
      productProposals: [],
      bundleSuggestions: [],
      scoreCard: null,
      tasks: [],
      outPoints: [],
      feedback: null,
    }));
    return [...pendingAsRecords, ...recordings];
  }, [session.pendingUploads, recordings, profile.uid]);

  const filteredRecordings = useMemo(() => {
    if (outcomeFilter === "すべて") return mergedRecordings;
    return mergedRecordings.filter((r) => r.outcome === outcomeFilter);
  }, [mergedRecordings, outcomeFilter]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, RecordingRecord[]>();
    for (const r of filteredRecordings) {
      const key = r.interviewDate || getLocalTodayYmd();
      const arr = map.get(key) ?? [];
      arr.push(r);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredRecordings]);

  const selectedDetail = recordings.find((r) => r.id === selectedDetailId) ?? null;
  const displayError = localError || session.errorMsg;
  const displayStatus = localStatus || session.statusMsg;

  const sessionTopBanner = session.isSessionActive ? (
    <div className="space-y-2.5">
      {session.isRecording && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-emerald-700 bg-emerald-600 px-4 py-2.5 text-white shadow-md">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 animate-pulse rounded-full bg-emerald-200" />
            <Mic className="h-4 w-4" />
            <span className="text-xs font-extrabold">
              {session.recordingSegment === "interview"
                ? "録音中（インタビュー）"
                : "録音中（ぐるポの説明〜終了）"}
            </span>
            <span className="rounded-lg bg-emerald-800/70 px-2 py-0.5 text-xs font-extrabold tabular-nums">
              {formatDuration(session.elapsedSec)}
            </span>
          </div>
          <button
            type="button"
            onClick={stopSessionRecording}
            className="rounded-xl bg-white px-3 py-1 text-[11px] font-extrabold text-emerald-800 active:scale-[0.97]"
          >
            録音停止
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-[#1C1A16] bg-[#EFEAE0] p-1">
        <button
          type="button"
          onClick={() => {
            setSelectedDetailId(null);
            setSessionViewMode("flow");
          }}
          className={`min-h-[38px] rounded-xl text-xs font-extrabold ${
            sessionViewMode === "flow" ? "bg-[#1C1A16] text-white" : "text-[#474239]"
          }`}
        >
          進行中の取材（ステップ{session.activeStep}）
        </button>
        <button
          type="button"
          onClick={() => setSessionViewMode("list")}
          className={`min-h-[38px] rounded-xl text-xs font-extrabold ${
            sessionViewMode === "list" ? "bg-[#D94E2B] text-white" : "text-[#474239]"
          }`}
        >
          取材一覧を見る（{mergedRecordings.length}）
        </button>
      </div>
    </div>
  ) : null;

  // 1. 取材進行画面（固定5ステップ：取材一覧へ切り替えても状態保持）
  if (session.isSessionActive && sessionViewMode === "flow") {
    const st = session.sessionStore;
    const step = session.activeStep;

    return (
      <div className="space-y-4">
        {sessionTopBanner}

        {session.uploadingAudio && !session.isRecording && (
          <div className="flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-extrabold text-amber-950">
            <Loader2 className="h-4 w-4 animate-spin text-amber-700" />
            <span>音声を保存・文字起こし中...（そのまま続けられます）</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold text-[#B93818]">取材進行中（状態保持ON）</p>
            <h1 className="text-lg font-extrabold text-[#1C1A16]">
              {st ? st.name : "取材セッション"}
            </h1>
          </div>
          <button
            type="button"
            onClick={cancelInterviewSessionState}
            className="min-h-[36px] rounded-xl border-2 border-[#D5CEC0] bg-white px-3 text-xs font-extrabold text-[#575249]"
          >
            中断して戻る
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 rounded-2xl border-2 border-[#D5CEC0] bg-[#EFEAE0] p-1.5">
          {INTERVIEW_STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goToInterviewStep(profile, s.id as InterviewStep)}
                className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-1 py-1 text-center transition-colors ${
                  active
                    ? "bg-[#1C1A16] text-white"
                    : done
                    ? "bg-emerald-100 text-emerald-950"
                    : "text-[#575249]"
                }`}
              >
                <span className="text-[10px] font-extrabold">{s.id}</span>
                <span className="mt-0.5 line-clamp-1 text-[9px] font-bold leading-tight">
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>

        {displayError && (
          <div className="flex items-start gap-2 rounded-2xl border-2 border-red-300 bg-red-50 p-3 text-xs font-bold text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        {session.wasInterrupted && !session.isRecording && (step === 3 || step === 4) && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-amber-400 bg-amber-50 p-3 text-xs font-bold text-amber-950">
            <span>画面ロック等で録音が中断されましたが、それまでの音声は保護されています。</span>
            <button
              type="button"
              onClick={() => void startSessionRecording(profile, step === 3 ? "interview" : "closing")}
              className="shrink-0 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white"
            >
              続きを録音
            </button>
          </div>
        )}

        {step === 1 && (
          <section className="space-y-3 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D94E2B] text-xs text-white">
                1
              </span>
              <span>ぐるポについて</span>
            </h2>
            <p className="text-xs font-bold leading-relaxed text-[#474239]">
              まずはご挨拶と本日の流れをお伝えします。お店の魅力をグルメ好きに届けるための取材であることを共有し、安心感を持っていただきましょう。
            </p>
            <div className="space-y-2 rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] p-3 text-xs font-bold text-[#1C1A16]">
              <p>・「本日はお時間いただきありがとうございます。グルメSNS『ぐるポ』担当の{profile.name}です。」</p>
              <p>・「本日は写真撮影と簡単なインタビュー（10分ほど）のあと、掲載についてご案内します。」</p>
            </div>
            <button
              type="button"
              onClick={() => goToInterviewStep(profile, 2)}
              className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#1C1A16] text-sm font-extrabold text-white active:scale-[0.98]"
            >
              <span>次へ（2. 撮影）</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-3 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <Camera className="h-5 w-5 text-[#D94E2B]" />
              <span>2. 撮影チェックリスト</span>
            </h2>
            <p className="text-xs font-bold text-[#575249]">
              記事掲載用の写真を撮影しながらチェックしてください。次のステップでインタビュー録音が自動開始されます。
            </p>
            <div className="space-y-2">
              {PHOTO_CHECKLIST.map((item, idx) => {
                const checked = Boolean(session.checkedPhotos[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      updateSessionFields({
                        checkedPhotos: {
                          ...session.checkedPhotos,
                          [idx]: !session.checkedPhotos[idx],
                        },
                      })
                    }
                    className={`flex min-h-[42px] w-full items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold ${
                      checked
                        ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                        : "border-[#D5CEC0] bg-[#FBF9F4] text-[#1C1A16]"
                    }`}
                  >
                    <CheckSquare
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        checked ? "text-emerald-600" : "text-[#8A8377]"
                      }`}
                    />
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 1)}
                className="min-h-[44px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 3)}
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[#D94E2B] text-xs font-extrabold text-white active:scale-[0.98]"
              >
                <span>次へ（録音開始）</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-3 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <MessageSquareText className="h-5 w-5 text-[#D94E2B]" />
                <span>3. インタビュー</span>
              </h2>
              {!session.isRecording && (
                <button
                  type="button"
                  onClick={() => void startSessionRecording(profile, "interview")}
                  className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>録音を開始</span>
                </button>
              )}
            </div>
            <p className="text-xs font-bold text-[#575249]">
              自動で録音が開始されています。ぐるポの説明〜ステップ5（今後について）終了まで1本の音声として継続録音します。
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#1C1A16]">
                  質問リスト（{checkedQuestionCount} / {TOTAL_INTERVIEW_QUESTIONS}問）
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const allOpen = INTERVIEW_QUESTION_CATEGORIES.every(
                        (c) => openQuestionCats[c.id]
                      );
                      const next: Record<string, boolean> = {};
                      INTERVIEW_QUESTION_CATEGORIES.forEach((c) => {
                        next[c.id] = !allOpen;
                      });
                      setOpenQuestionCats(next);
                    }}
                    className="rounded-lg border border-[#D5CEC0] bg-[#FBF9F4] px-2 py-1 text-[10px] font-extrabold text-[#474239]"
                  >
                    すべて開閉
                  </button>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width: `${Math.round(
                      (checkedQuestionCount / Math.max(1, TOTAL_INTERVIEW_QUESTIONS)) * 100
                    )}%`,
                  }}
                />
              </div>

              <div className="space-y-2">
                {INTERVIEW_QUESTION_CATEGORIES.map((cat) => {
                  const isOpen = Boolean(openQuestionCats[cat.id]);
                  const catDone = cat.questions.filter((q) =>
                    Boolean(session.checkedQuestions[q.id])
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="overflow-hidden rounded-xl border-2 border-[#D5CEC0] bg-[#FBF9F4]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenQuestionCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))
                        }
                        className="flex min-h-[42px] w-full items-center justify-between gap-2 bg-white px-3 py-2 text-left"
                      >
                        <span className="text-xs font-extrabold text-[#1C1A16]">{cat.title}</span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="rounded-full bg-[#EFEAE0] px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-[#474239]">
                            {catDone}/{cat.questions.length}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-[#575249]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#575249]" />
                          )}
                        </div>
                      </button>
                      {isOpen && (
                        <div className="space-y-1.5 border-t border-[#D5CEC0] p-2">
                          {cat.questions.map((q) => {
                            const checked = Boolean(session.checkedQuestions[q.id]);
                            return (
                              <button
                                key={q.id}
                                type="button"
                                onClick={() =>
                                  updateSessionFields({
                                    checkedQuestions: {
                                      ...session.checkedQuestions,
                                      [q.id]: !session.checkedQuestions[q.id],
                                    },
                                  })
                                }
                                className={`flex min-h-[42px] w-full items-start gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-xs font-bold ${
                                  checked
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                    : "border-[#D5CEC0] bg-white text-[#1C1A16]"
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${
                                    checked ? "bg-emerald-600" : "bg-[#1C1A16]"
                                  }`}
                                >
                                  Q{q.id}
                                </span>
                                <span className="leading-relaxed">{q.text}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 2)}
                className="min-h-[44px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 4)}
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[#1C1A16] text-xs font-extrabold text-white active:scale-[0.98]"
              >
                <span>次へ（4. ぐるポの説明）</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-3 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <FileText className="h-5 w-5 text-[#D94E2B]" />
              <span>4. ぐるポの説明（トークスクリプト）</span>
            </h2>
            <p className="text-xs font-bold text-[#575249]">
              録音が継続中です（ステップ5の取材完了まで録音を続けます）。説明資料に沿ってご案内ください。
            </p>

            <div className="space-y-2.5">
              {EXPLANATION_SCRIPTS.map((sec) => (
                <div
                  key={sec.title}
                  className="rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] p-3"
                >
                  <p className="text-xs font-extrabold text-[#B93818]">{sec.title}</p>
                  <p className="mt-1 text-xs font-bold leading-relaxed text-[#1C1A16]">
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 3)}
                className="min-h-[44px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 5)}
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl bg-[#D94E2B] text-xs font-extrabold text-white active:scale-[0.98]"
              >
                <span>次へ（5. 今後について）</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === 5 && (
          <section className="space-y-4 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>5. 今後について（取材完了）</span>
            </h2>
            <p className="text-xs font-bold text-[#575249]">
              ここで結果を選択して「保存」を押すと録音が停止し、全体の音声＋文字起こし・採点を保存します。
            </p>

            <div className="grid grid-cols-3 gap-2">
              {(["掲載のみ", "再対応", "契約済み"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => updateSessionFields({ outcome: opt })}
                  className={`min-h-[48px] rounded-xl border-2 text-xs font-extrabold transition-colors ${
                    session.outcome === opt
                      ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                      : "border-[#D5CEC0] bg-[#FBF9F4] text-[#1C1A16]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {session.outcome === "再対応" && (
              <div className="space-y-2.5 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3.5">
                <p className="text-xs font-extrabold text-amber-950">
                  再対応の日程（仮の日程でも可）
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-amber-900">日付</label>
                    <input
                      type="date"
                      value={session.followUpDate}
                      onChange={(e) => updateSessionFields({ followUpDate: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-amber-300 bg-white px-2.5 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-amber-900">時間（任意）</label>
                    <input
                      type="time"
                      value={session.followUpTime}
                      onChange={(e) => updateSessionFields({ followUpTime: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-amber-300 bg-white px-2.5 text-xs font-bold"
                    />
                  </div>
                </div>
              </div>
            )}

            {session.outcome === "契約済み" && (
            <div className="space-y-2 rounded-2xl border-2 border-[#D5CEC0] bg-[#FBF9F4] p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[#1C1A16]">
                  契約する商材を選択（複数選択可）
                </p>
                <span className="text-[11px] font-extrabold text-[#B93818]">
                  {session.contractProducts.length}件選択
                </span>
              </div>
              <div className="flex gap-1 overflow-x-auto gurupo-hscroll pb-1">
                {(["すべて", ...PRODUCT_GENRES] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setProductGenreFilter(g)}
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                      productGenreFilter === g
                        ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                        : "border-[#D5CEC0] bg-white text-[#474239]"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto">
                {/* 旧名「USENでんき」などが残っていても U-POWER として扱う */}
                {PRODUCT_MASTER.filter(
                  (pm) => productGenreFilter === "すべて" || pm.genre === productGenreFilter
                ).map((pm) => {
                  const normalizedContracts = normalizeProductNameList(session.contractProducts);
                  const picked = normalizedContracts.includes(pm.name);
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => {
                        const next = picked
                          ? normalizedContracts.filter((x) => x !== pm.name)
                          : [...normalizedContracts, pm.name];
                        updateSessionFields({ contractProducts: next });
                      }}
                      className={`min-h-[38px] rounded-xl border-2 px-2 py-1.5 text-left text-[11px] font-extrabold ${
                        picked
                          ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                          : "border-[#D5CEC0] bg-white text-[#1C1A16]"
                      }`}
                    >
                      {picked ? "✓ " : ""}
                      {pm.name}
                    </button>
                  );
                })}
              </div>
            </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(profile, 4)}
                className="min-h-[46px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => {
                  finishInterviewNonBlocking(profile);
                  void reloadAppts();
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-emerald-700 text-xs font-extrabold text-white active:scale-[0.98]"
              >
                <span>取材を完了して保存</span>
              </button>
            </div>
          </section>
        )}
      </div>
    );
  }

  // 2. 取材詳細画面（音声再生 ＋ 文字起こし ＋ 横切替5タブ）
  if (selectedDetail) {
    const doneCount = selectedDetail.tasks.filter((t) => t.done).length;
    const analysisTabs: { id: DetailAnalysisTab; label: string }[] = [
      { id: "summary", label: "要点" },
      { id: "proposal", label: "商材提案" },
      { id: "out", label: "アウト" },
      { id: "feedback", label: "フィードバック" },
      { id: "tasks", label: "タスク" },
    ];

    return (
      <div className="space-y-4">
        {sessionTopBanner}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedDetailId(null)}
            className="flex min-h-[40px] items-center gap-1 rounded-xl border-2 border-[#D5CEC0] bg-white px-3 text-xs font-extrabold text-[#1C1A16] active:scale-[0.97]"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>取材一覧へ</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(selectedDetail.id)}
            aria-label="取材記録を削除"
            className="flex min-h-[40px] items-center gap-1 rounded-xl border-2 border-red-200 bg-red-50 px-3 text-xs font-extrabold text-red-700 active:scale-[0.97]"
          >
            <Trash2 className="h-4 w-4" />
            <span>削除</span>
          </button>
        </div>

        <section className="rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1C1A16]">{selectedDetail.title}</h2>
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  selectedDetail.recordingType === "interview"
                    ? "bg-blue-100 text-blue-950"
                    : "bg-[#1C1A16] text-white"
                }`}
              >
                {selectedDetail.recordingType === "interview" ? "インタビュー" : "全体"}
              </span>
              {selectedDetail.outcome && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                    OUTCOME_BADGE_STYLES[selectedDetail.outcome]
                  }`}
                >
                  {selectedDetail.outcome}
                </span>
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-bold text-[#575249]">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDateTimeJa(selectedDetail.recordedAt)}
              {selectedDetail.durationSec > 0
                ? `（${formatDuration(selectedDetail.durationSec)}）`
                : ""}
            </span>
            <span className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {selectedDetail.ownerName}
            </span>
            {selectedDetail.storeName && (
              <span className="flex items-center gap-1 text-[#B93818]">
                <Store className="h-3.5 w-3.5" />
                {selectedDetail.storeName}
              </span>
            )}
          </div>

          {selectedDetail.outcome === "再対応" && selectedDetail.followUpDate && (
            <p className="mt-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-950">
              再対応予定：{selectedDetail.followUpDate} {selectedDetail.followUpTime || ""}
            </p>
          )}

          {(selectedDetail.audioUrl || localAudioUrl) && (
            <div className="mt-3 rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-[#1C1A16]">
                <Volume2 className="h-4 w-4 text-[#D94E2B]" />
                <span>音声再生</span>
              </p>
              <audio controls src={selectedDetail.audioUrl || localAudioUrl} className="w-full" preload="metadata" />
            </div>
          )}
        </section>

        {selectedDetail.status === "processing" && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 p-3.5 text-xs font-bold text-amber-950">
            <div className="flex items-start gap-2">
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-amber-700" />
              <AnalysisProgressNote
                recordingId={selectedDetail.id}
                recordedAt={selectedDetail.recordedAt}
              />
            </div>
            {(selectedDetail.audioUrl || localAudioUrl) && (
              <button
                type="button"
                disabled={reanalyzingId === selectedDetail.id}
                onClick={() => void handleReanalyze(selectedDetail)}
                className="flex shrink-0 items-center gap-1 rounded-xl border border-amber-400 bg-white px-2.5 py-1 text-[11px] font-extrabold text-amber-950"
              >
                <RefreshCw className={`h-3 w-3 ${reanalyzingId === selectedDetail.id ? "animate-spin" : ""}`} />
                <span>再解析</span>
              </button>
            )}
          </div>
        )}

        {selectedDetail.analysisError && (
          <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-red-300 bg-red-50 p-3.5 text-xs font-bold text-red-900 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span className="break-all">AI解析エラー：{selectedDetail.analysisError}</span>
            </div>
            {(selectedDetail.audioUrl || localAudioUrl) ? (
              <button
                type="button"
                disabled={reanalyzingId === selectedDetail.id}
                onClick={() => void handleReanalyze(selectedDetail)}
                className="flex shrink-0 items-center gap-1 rounded-xl bg-red-700 px-3 py-1.5 text-[11px] font-extrabold text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${reanalyzingId === selectedDetail.id ? "animate-spin" : ""}`} />
                <span>再解析</span>
              </button>
            ) : (
              <span className="shrink-0 text-[10px] font-bold text-red-700">※音声未保存</span>
            )}
          </div>
        )}

        {selectedDetail.status === "completed" && (() => {
          const score =
            selectedDetail.scoreCard ??
            computeFallbackScoreCard({
              outcome: selectedDetail.outcome,
              contractProducts: selectedDetail.contractProducts,
              proposalCount: selectedDetail.productProposals.length,
              durationSec: selectedDetail.durationSec,
            });
          const TAG_STYLES: Record<TranscriptTag, string> = {
            要点: "bg-blue-100 text-blue-900 border-blue-300",
            商材提案: "bg-orange-100 text-orange-950 border-orange-300",
            アウト: "bg-red-100 text-red-900 border-red-300",
            フィードバック: "bg-emerald-100 text-emerald-900 border-emerald-300",
          };
          const filteredTurns =
            transcriptTagFilter === "すべて"
              ? selectedDetail.transcriptTurns
              : selectedDetail.transcriptTurns.filter((tr) =>
                  tr.tags.includes(transcriptTagFilter)
                );

          return (
            <div className="space-y-4">
              {/* 取材採点カード */}
              <section className="rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold text-[#575249]">取材パフォーマンス採点</p>
                    <p className="text-2xl font-extrabold tabular-nums text-[#1C1A16]">
                      {score.totalScore}
                      <span className="ml-1 text-xs font-bold text-[#575249]">/ {score.maxScore}点</span>
                    </p>
                  </div>
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 text-lg font-extrabold ${
                      score.rank === "S"
                        ? "border-amber-400 bg-amber-100 text-amber-950"
                        : score.rank === "A"
                        ? "border-emerald-400 bg-emerald-100 text-emerald-950"
                        : score.rank === "B"
                        ? "border-blue-400 bg-blue-100 text-blue-950"
                        : "border-[#D5CEC0] bg-[#EFEAE0] text-[#474239]"
                    }`}
                  >
                    {score.rank}
                  </span>
                </div>
                {score.summaryComment && (
                  <p className="mt-2 text-xs font-bold text-[#474239]">{score.summaryComment}</p>
                )}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {score.breakdown.map((b) => (
                    <div key={b.label} className="rounded-xl border border-[#D5CEC0] bg-[#FBF9F4] p-2.5">
                      <div className="flex items-center justify-between text-[11px] font-extrabold">
                        <span className="text-[#1C1A16]">{b.label}</span>
                        <span className="tabular-nums text-[#B93818]">
                          {b.score}/{b.max}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                        <div
                          className="h-full rounded-full bg-[#D94E2B]"
                          style={{ width: `${Math.round((b.score / Math.max(1, b.max)) * 100)}%` }}
                        />
                      </div>
                      {b.comment && (
                        <p className="mt-1 text-[10px] font-bold text-[#575249]">{b.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* iPad横画面・デスクトップでは左右2カラム表示 */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start">
                <div className="space-y-4 md:col-span-7">
                  {/* 横切り替えタブ：要点 / 商材提案 / タスク / アウト / フィードバック */}
                  <div className="flex gap-1 overflow-x-auto rounded-2xl border-2 border-[#D5CEC0] bg-[#EFEAE0] p-1">
                    {analysisTabs.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDetailTab(t.id)}
                        className={`min-h-[38px] shrink-0 flex-1 rounded-xl px-2.5 text-xs font-extrabold transition-colors ${
                          detailTab === t.id ? "bg-[#1C1A16] text-white" : "text-[#474239]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {detailTab === "summary" && (
                    <section className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
                      <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#1C1A16]">
                        <Sparkles className="h-4 w-4 text-[#D94E2B]" />
                        <span>要点（{selectedDetail.summaryPoints.length}件）</span>
                      </h3>
                      {selectedDetail.summaryPoints.length > 0 ? (
                        <ul className="mt-3 space-y-2.5">
                          {selectedDetail.summaryPoints.map((pt, idx) => {
                            const isLinked = activeSummaryIdx === idx;
                            return (
                              <li key={idx}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveSummaryIdx(idx);
                                    setTranscriptTagFilter("すべて");
                                    const turns = selectedDetail.transcriptTurns;
                                    let targetIdx = turns.findIndex((t) => t.summaryIndex === idx);
                                    if (targetIdx < 0) {
                                      const keyTurns = turns
                                        .map((t, ti) => ({ t, ti }))
                                        .filter(({ t }) => t.tags.includes("要点"));
                                      if (keyTurns.length > 0) {
                                        targetIdx = keyTurns[idx % keyTurns.length].ti;
                                      }
                                    }
                                    if (targetIdx >= 0) {
                                      setTimeout(() => {
                                        turnRefs.current[targetIdx]?.scrollIntoView({
                                          behavior: "smooth",
                                          block: "center",
                                        });
                                      }, 60);
                                    }
                                  }}
                                  className={`flex w-full items-start gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-bold leading-relaxed transition ${
                                    isLinked
                                      ? "border-[#2563EB] bg-blue-50 text-[#1E3A8A]"
                                      : "border-[#EAE3D5] bg-[#FBF9F4] text-[#1C1A16] hover:border-[#2563EB]/50"
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white ${
                                      isLinked ? "bg-[#2563EB]" : "bg-[#1C1A16]"
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  <span className="whitespace-pre-line">{pt}</span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs font-bold text-[#575249]">要点データがありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "proposal" && (
                    <section className="space-y-3 rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
                      <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#1C1A16]">
                        <Package className="h-4 w-4 text-[#D94E2B]" />
                        <span>商材提案（{selectedDetail.productProposals.length}件）</span>
                      </h3>

                      {selectedDetail.contractProducts.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-extrabold text-emerald-900">契約商材</p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedDetail.contractProducts.map((name) => (
                              <span
                                key={name}
                                className="rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-extrabold text-white"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedDetail.bundleSuggestions.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[11px] font-extrabold text-[#1D4ED8]">
                            セット割・まとめお得プラン
                          </p>
                          {selectedDetail.bundleSuggestions.map((b, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border-2 border-blue-300 bg-blue-50/70 p-3 text-xs"
                            >
                              <p className="font-extrabold text-blue-950">{b.title}</p>
                              <div className="mt-1.5 flex flex-wrap gap-1">
                                {b.products.map((pn) => (
                                  <span
                                    key={pn}
                                    className="rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-blue-900"
                                  >
                                    {pn}
                                  </span>
                                ))}
                              </div>
                              <p className="mt-1.5 font-bold leading-relaxed text-[#1C1A16]">
                                {b.merit}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {selectedDetail.productProposals.length > 0 ? (
                        <div className="space-y-3">
                          {selectedDetail.productProposals.map((pr, idx) => (
                            <article
                              key={idx}
                              className="space-y-2 rounded-xl border-2 border-[#D94E2B]/30 bg-[#FFF5F2] p-3.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-lg bg-[#D94E2B] px-2.5 py-1 text-xs font-extrabold text-white">
                                  {pr.productName || "提案商材"}
                                </span>
                              </div>
                              {((pr.evidences && pr.evidences.length > 0) || pr.evidence) && (
                                <div className="rounded-lg bg-white/75 p-2.5">
                                  <p className="text-[11px] font-extrabold text-[#9A3412]">選択根拠</p>
                                  {pr.evidences && pr.evidences.length > 0 ? (
                                    <ul className="mt-1 space-y-1 font-bold leading-relaxed text-[#1C1A16]">
                                      {pr.evidences.map((ev, eIdx) => (
                                        <li key={eIdx} className="whitespace-pre-line">
                                          {eIdx + 1}. {ev}
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className="mt-0.5 whitespace-pre-line font-bold leading-relaxed text-[#1C1A16]">
                                      {pr.evidence}
                                    </p>
                                  )}
                                </div>
                              )}
                              {(pr.planDetails || pr.priceRange) && (
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {pr.planDetails && (
                                    <div className="rounded-lg bg-white/75 p-2.5">
                                      <p className="text-[11px] font-extrabold text-[#1C1A16]">プラン内容</p>
                                      <p className="mt-0.5 whitespace-pre-line font-bold leading-relaxed text-[#474239]">
                                        {pr.planDetails}
                                      </p>
                                    </div>
                                  )}
                                  {pr.priceRange && (
                                    <div className="rounded-lg bg-white/75 p-2.5">
                                      <p className="text-[11px] font-extrabold text-[#1D4ED8]">価格帯・料金目安</p>
                                      <p className="mt-0.5 whitespace-pre-line font-bold leading-relaxed text-[#1C1A16]">
                                        {pr.priceRange}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                              {pr.storeBenefit && (
                                <div>
                                  <p className="text-[11px] font-extrabold text-emerald-900">お店のメリット</p>
                                  <p className="mt-0.5 whitespace-pre-line font-bold leading-relaxed text-[#1C1A16]">
                                    {pr.storeBenefit}
                                  </p>
                                </div>
                              )}
                              {pr.cautions && (
                                <div className="rounded-lg border border-red-200 bg-red-50/70 p-2.5">
                                  <p className="text-[11px] font-extrabold text-red-900">注意点・確認事項</p>
                                  <p className="mt-0.5 whitespace-pre-line font-bold leading-relaxed text-red-950">
                                    {pr.cautions}
                                  </p>
                                </div>
                              )}
                              {pr.missingInfo && (
                                <div className="rounded-lg bg-white/80 p-2.5">
                                  <p className="text-[11px] font-extrabold text-amber-900">追加で確認したい情報</p>
                                  <p className="mt-0.5 whitespace-pre-line font-bold leading-relaxed text-[#474239]">
                                    {pr.missingInfo}
                                  </p>
                                </div>
                              )}
                            </article>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs font-bold text-[#575249]">商材提案データがありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "tasks" && (
                    <section className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#1C1A16]">
                          <ListChecks className="h-4 w-4 text-[#2563EB]" />
                          <span>タスク</span>
                        </h3>
                        {selectedDetail.tasks.length > 0 && (
                          <span className="rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums text-[#474239]">
                            {doneCount} / {selectedDetail.tasks.length} 完了
                          </span>
                        )}
                      </div>
                      {selectedDetail.tasks.length > 0 ? (
                        <div className="mt-2.5 space-y-2">
                          {selectedDetail.tasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => void toggleTaskDone(selectedDetail, task.id)}
                              className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                                task.done
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 line-through opacity-75"
                                  : "border-[#D5CEC0] bg-[#FBF9F4] text-[#1C1A16]"
                              }`}
                            >
                              <CheckSquare
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  task.done ? "text-emerald-600" : "text-[#8A8377]"
                                }`}
                              />
                              <span className="leading-relaxed">{task.text}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs font-bold text-[#575249]">抽出されたタスクはありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "out" && (
                    <section className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
                      <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-[#1C1A16]">
                        <AlertOctagon className="h-4 w-4 text-red-600" />
                        <span>アウト・注意点（{selectedDetail.outPoints.length}件）</span>
                      </h3>
                      {selectedDetail.outPoints.length > 0 ? (
                        <ul className="mt-2.5 space-y-2">
                          {selectedDetail.outPoints.map((op, idx) => (
                            <li
                              key={idx}
                              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold leading-relaxed text-red-950"
                            >
                              ・{op}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs font-bold text-[#575249]">特に懸念事項はありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "feedback" && selectedDetail.feedback && (
                    <section className="space-y-3 rounded-2xl border-2 border-[#D5CEC0] bg-white p-4">
                      <h3 className="text-sm font-extrabold text-[#1C1A16]">AI営業フィードバック</h3>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                        <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>良かった点（{selectedDetail.feedback.goodPoints.length}件）</span>
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs font-bold leading-relaxed text-emerald-950">
                          {selectedDetail.feedback.goodPoints.map((g, i) => (
                            <li key={i}>・{g}</li>
                          ))}
                        </ul>
                      </div>

                      {selectedDetail.feedback.improvements.length > 0 && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                          <p className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                            <Lightbulb className="h-3.5 w-3.5" />
                            <span>悪かった点・改善点（{selectedDetail.feedback.improvements.length}件）</span>
                          </p>
                          <ul className="mt-1.5 space-y-1 text-xs font-bold leading-relaxed text-amber-950">
                            {selectedDetail.feedback.improvements.map((imp, i) => (
                              <li key={i}>・{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="rounded-xl border border-[#D94E2B]/30 bg-[#FFF5F2] p-3">
                        <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#9A3412]">
                          <ArrowRight className="h-3.5 w-3.5" />
                          <span>次回への提案</span>
                        </p>
                        {selectedDetail.feedback.nextAdvices && selectedDetail.feedback.nextAdvices.length > 0 ? (
                          <ul className="mt-1.5 space-y-1 text-xs font-bold leading-relaxed text-[#1C1A16]">
                            {selectedDetail.feedback.nextAdvices.map((na, i) => (
                              <li key={i}>・{na}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-1 text-xs font-bold leading-relaxed text-[#1C1A16]">
                            {selectedDetail.feedback.nextAdvice}
                          </p>
                        )}
                      </div>
                    </section>
                  )}
                </div>

                {/* 右カラム（縦画面では下部）：話者分離・ハイライト付き文字起こし */}
                <section className="rounded-2xl border-2 border-[#D5CEC0] bg-white p-4 md:col-span-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#1C1A16]">文字起こし（話者分離）</h3>
                  </div>

                  {selectedDetail.transcriptTurns.length > 0 && (
                    <div className="mt-2 flex gap-1 overflow-x-auto gurupo-hscroll pb-1">
                      {(["すべて", "要点", "商材提案", "アウト", "フィードバック"] as const).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setTranscriptTagFilter(tag)}
                          className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${
                            transcriptTagFilter === tag
                              ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                              : "border-[#D5CEC0] bg-[#FBF9F4] text-[#474239]"
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}

                  {filteredTurns.length > 0 ? (
                    <div className="mt-3 max-h-[580px] space-y-3 overflow-y-auto pr-1">
                      {filteredTurns.map((turn, idx) => {
                        const isStaff = /担当|営業|スタッフ/.test(turn.speaker);
                        const hasHighlight = turn.tags.length > 0;
                        const isSummaryMatch =
                          activeSummaryIdx !== null && turn.summaryIndex === activeSummaryIdx;
                        const quote = turn.evidenceQuote?.trim();
                        const quoteIdx = quote ? turn.text.indexOf(quote) : -1;
                        return (
                          <div
                            key={idx}
                            ref={(el) => {
                              turnRefs.current[idx] = el;
                            }}
                            className={`rounded-2xl border-2 p-3.5 text-xs transition ${
                              isSummaryMatch
                                ? "border-[#2563EB] bg-blue-50/80 ring-2 ring-[#2563EB]/40"
                                : isStaff
                                ? "border-[#D5CEC0] border-l-4 border-l-[#1C1A16] bg-[#FBF9F4]"
                                : "border-amber-200 border-l-4 border-l-[#D94E2B] bg-[#FFF9F5]"
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                                  isStaff
                                    ? "bg-[#1C1A16] text-white"
                                    : "bg-[#D94E2B] text-white"
                                }`}
                              >
                                {turn.speaker}
                              </span>
                              {turn.tags.map((tg) => (
                                <span
                                  key={tg}
                                  className={`rounded-full border px-1.5 py-0.5 text-[9px] font-extrabold ${
                                    TAG_STYLES[tg] ?? "border-[#D5CEC0] bg-white text-[#474239]"
                                  }`}
                                >
                                  {tg}
                                </span>
                              ))}
                            </div>
                            <p className="mt-2 whitespace-pre-line font-medium leading-relaxed text-[#1C1A16]">
                              {quoteIdx >= 0 && quote ? (
                                <>
                                  {turn.text.slice(0, quoteIdx)}
                                  <span className="rounded bg-blue-100/80 px-1 py-0.5 font-extrabold text-[#1E3A8A] underline decoration-[#2563EB] decoration-2 underline-offset-4">
                                    {quote}
                                  </span>
                                  {turn.text.slice(quoteIdx + quote.length)}
                                </>
                              ) : hasHighlight ? (
                                <span className="underline decoration-[#D94E2B]/60 decoration-2 underline-offset-4">
                                  {turn.text}
                                </span>
                              ) : (
                                turn.text
                              )}
                            </p>
                            {turn.highlightReason && (
                              <p className="mt-1.5 rounded-lg bg-white/80 px-2 py-1 text-[10px] font-extrabold text-[#9A3412]">
                                → {turn.highlightReason}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : selectedDetail.transcript ? (
                    <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[#FBF9F4] p-3 text-xs font-medium leading-relaxed text-[#3D3932]">
                      {selectedDetail.transcript}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs font-bold text-[#575249]">文字起こしデータはありません。</p>
                  )}
                </section>
              </div>
            </div>
          );
        })()}

        {confirmDeleteId === selectedDetail.id && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="w-full max-w-sm space-y-4 rounded-3xl border-2 border-[#1C1A16] bg-[#FBF9F4] p-5 shadow-xl">
              <h3 className="text-base font-extrabold">取材記録を削除しますか？</h3>
              <p className="text-xs font-bold text-[#474239]">
                「{selectedDetail.title}」を削除します。この操作は取り消せません。
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDeleteId(null)}
                  className="min-h-[42px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete(selectedDetail.id)}
                  className="min-h-[42px] rounded-xl bg-red-700 text-xs font-extrabold text-white"
                >
                  {deleting ? "削除中..." : "削除する"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 3. 取材トップ画面（予定近い順 ＋ 顧客リスト選択 / 店舗名検索 ＋ 日程別一覧）
  const todayYmd = getLocalTodayYmd();

  return (
    <div className="space-y-5">
      {sessionTopBanner}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-[#1C1A16]">取材</h1>
        <span className="rounded-full bg-[#EFEAE0] px-2.5 py-1 text-[11px] font-extrabold text-[#474239]">
          予定 {scheduledStores.length}件
        </span>
      </div>

      {session.pendingResume && (
        <section className="space-y-2.5 rounded-2xl border-2 border-[#D94E2B] bg-[#FFF5F2] p-4">
          <p className="text-sm font-extrabold text-[#9A3412]">途中の取材を再開しますか？</p>
          <p className="text-xs font-bold text-[#1C1A16]">
            ステップ{session.pendingResume.activeStep}
            {session.pendingResume.sessionStore
              ? `：${session.pendingResume.sessionStore.name}`
              : ""}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={discardResumeInterview}
              className="min-h-[40px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold text-[#474239]"
            >
              破棄する
            </button>
            <button
              type="button"
              onClick={() => confirmResumeInterview(profile)}
              className="min-h-[40px] rounded-xl bg-[#D94E2B] text-xs font-extrabold text-white"
            >
              再開する
            </button>
          </div>
        </section>
      )}

      {displayStatus && (
        <p className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-950">
          {displayStatus}
        </p>
      )}
      {displayError && (
        <p className="rounded-2xl border-2 border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-800">
          {displayError}
        </p>
      )}

      <section className="space-y-3 rounded-2xl border-2 border-[#1C1A16] bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#1C1A16]">
            <CalendarClock className="h-4 w-4 text-[#D94E2B]" />
            <span>取材する店舗を選択</span>
          </h2>
          <button
            type="button"
            onClick={() => void reloadAppts()}
            className="text-xs font-extrabold text-[#B93818]"
          >
            更新
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8377]" />
          <input
            type="search"
            value={storeSearch}
            onChange={(e) => setStoreSearch(e.target.value)}
            placeholder="店舗名・住所で検索..."
            className="min-h-[40px] w-full rounded-xl border-2 border-[#D5CEC0] bg-[#FBF9F4] pl-9 pr-3 text-xs font-bold text-[#1C1A16] focus:border-[#D94E2B] focus:outline-none"
          />
        </div>

        {loadingAppts ? (
          <div className="flex items-center justify-center gap-2 py-4 text-xs font-bold text-[#575249]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>店舗リストを読み込み中...</span>
          </div>
        ) : filteredScheduled.length === 0 &&
          filteredOtherCustomers.length === 0 &&
          storeSearch.trim().length < 2 ? (
          <div className="space-y-2.5 rounded-xl border border-dashed border-[#D5CEC0] bg-[#FBF9F4] p-4 text-center">
            <p className="text-xs font-bold text-[#575249]">
              該当する店舗がありません。店舗名を2文字以上入力するとWeb・SNS・マップからも候補を検索できます。
            </p>
            <button
              type="button"
              onClick={() => { setSessionViewMode("flow"); beginInterviewSessionState(profile, null); }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#D94E2B] px-4 text-xs font-extrabold text-white"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>店舗未指定で取材開始</span>
            </button>
          </div>
        ) : (
          <>
            {/* 入れ子スクロールをやめ、件数を絞って「もっと見る」で展開する */}
            <div className="space-y-2">
              {!chosenStore && (
                <p className="rounded-lg bg-[#FFF8E6] px-2.5 py-1.5 text-[11px] font-extrabold text-[#8A5A00]">
                  取材する店舗をタップして選んでください（まだ選ばれていません）
                </p>
              )}
              {hiddenDuplicateCount > 0 && (
                <p className="text-[10px] font-bold text-[#8A8377]">
                  同じ店名・住所の重複 {hiddenDuplicateCount} 件をまとめて表示しています
                </p>
              )}
              {filteredScheduled.length > 0 && (
                <p className="text-[11px] font-extrabold text-[#B93818]">
                  取材予定が近い店舗（{filteredScheduled.length}件）
                </p>
              )}
              {visibleScheduled.map((st, idx) => {
                const selected = st.id === chosenStoreId;
                const isToday = st.appointmentDate === todayYmd;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { setChosenExternalCandidate(null); setChosenStoreId(st.id); }}
                    className={`w-full rounded-xl border-2 p-3 text-left transition-colors ${
                      selected
                        ? "border-[#D94E2B] bg-[#FFF5F2]"
                        : "border-[#D5CEC0] bg-[#FBF9F4]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {idx === 0 && !searchLower && (
                          <span className="rounded bg-[#D94E2B] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            次にやる取材
                          </span>
                        )}
                        {isToday && (
                          <span className="rounded bg-[#1C1A16] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            本日
                          </span>
                        )}
                        <span className="text-xs font-extrabold text-[#1C1A16]">
                          {st.appointmentDate || "日付未定"} {st.appointmentTime || ""}
                        </span>
                      </div>
                      {st.interviewerName && (
                        <span className="text-[11px] font-bold text-[#575249]">
                          担当：{st.interviewerName}
                        </span>
                      )}
                    </div>
                    <StoreNameLine name={st.name} className="mt-1" />
                    {st.address && (
                      <p className="mt-0.5 truncate text-[11px] font-bold text-[#575249]">
                        {st.address}
                      </p>
                    )}
                  </button>
                );
              })}
              {!isSearchingStores && filteredScheduled.length > STORE_LIST_INITIAL && (
                <button
                  type="button"
                  onClick={() => setShowAllScheduled((v) => !v)}
                  className="w-full rounded-lg border border-dashed border-[#D5CEC0] py-2 text-[11px] font-extrabold text-[#B93818]"
                >
                  {showAllScheduled
                    ? "閉じる"
                    : `もっと見る（残り${filteredScheduled.length - STORE_LIST_INITIAL}件）`}
                </button>
              )}

              {filteredOtherCustomers.length > 0 && (
                <p className="pt-1 text-[11px] font-extrabold text-[#575249]">
                  顧客リストから選択（{filteredOtherCustomers.length}件）
                </p>
              )}
              {visibleOtherCustomers.map((st) => {
                const selected = st.id === chosenStoreId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { setChosenExternalCandidate(null); setChosenStoreId(st.id); }}
                    className={`w-full rounded-xl border-2 p-3 text-left transition-colors ${
                      selected
                        ? "border-[#D94E2B] bg-[#FFF5F2]"
                        : "border-[#D5CEC0] bg-[#FBF9F4]"
                    }`}
                  >
                    <StoreNameLine name={st.name} />
                    {st.address && (
                      <p className="mt-0.5 truncate text-[11px] font-bold text-[#575249]">
                        {st.address}
                      </p>
                    )}
                  </button>
                );
              })}
              {!isSearchingStores && filteredOtherCustomers.length > STORE_LIST_INITIAL && (
                <button
                  type="button"
                  onClick={() => setShowAllOthers((v) => !v)}
                  className="w-full rounded-lg border border-dashed border-[#D5CEC0] py-2 text-[11px] font-extrabold text-[#575249]"
                >
                  {showAllOthers
                    ? "閉じる"
                    : `もっと見る（残り${filteredOtherCustomers.length - STORE_LIST_INITIAL}件）`}
                </button>
              )}

              {storeSearch.trim().length >= 2 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1 text-[11px] font-extrabold text-[#2563EB]">
                      <Globe className="h-3.5 w-3.5" />
                      <span>Web・SNS・マップの店舗候補</span>
                    </p>
                    {searchingExternal && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-[#575249]">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        検索中...
                      </span>
                    )}
                  </div>

                  {externalCandidates.map((cand) => {
                    const isPicked = chosenExternalCandidate?.id === cand.id;
                    const badgeClass =
                      cand.sourceType === "sns"
                        ? "bg-pink-100 text-pink-900"
                        : cand.sourceType === "map"
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-blue-100 text-blue-900";
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => {
                          setChosenExternalCandidate(cand);
                          setChosenStoreId("");
                        }}
                        className={`w-full rounded-xl border-2 p-3 text-left transition-colors ${
                          isPicked
                            ? "border-[#D94E2B] bg-[#FFF5F2]"
                            : "border-[#D5CEC0] bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badgeClass}`}>
                            {cand.sourceLabel}
                          </span>
                          {cand.url && (
                            <span className="text-[10px] font-bold text-[#575249]">URL確認済</span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-extrabold text-[#1C1A16]">{cand.name}</p>
                        {cand.address && (
                          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-bold text-[#575249]">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{cand.address}</span>
                          </p>
                        )}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      const qName = storeSearch.trim();
                      setChosenExternalCandidate({
                        id: `manual-${qName}`,
                        name: qName,
                        address: "",
                        sourceType: "web",
                        sourceLabel: "入力店舗名",
                      });
                      setChosenStoreId("");
                    }}
                    className={`w-full rounded-xl border-2 border-dashed p-2.5 text-left text-xs font-extrabold ${
                      chosenExternalCandidate?.id === `manual-${storeSearch.trim()}`
                        ? "border-[#D94E2B] bg-[#FFF5F2] text-[#B93818]"
                        : "border-[#D5CEC0] bg-[#FBF9F4] text-[#474239]"
                    }`}
                  >
                    「{storeSearch.trim()}」をそのまま取材店舗に選択
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!chosenStore}
              onClick={() => { if (chosenStore) setConfirmStartStore(chosenStore); }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#D94E2B] text-sm font-extrabold text-white shadow-sm active:scale-[0.98] disabled:opacity-50"
            >
              <Play className="h-4 w-4 fill-current" />
              <span className="truncate px-1">
                {chosenStore
                  ? `「${isUnnamedStore(chosenStore.name) ? "店名未登録の店舗" : chosenStore.name}」の取材開始`
                  : "店舗を選ぶと取材を開始できます"}
              </span>
            </button>
          </>
        )}

        {confirmStartStore && (
          <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
            onClick={() => setConfirmStartStore(null)}
          >
            <div
              className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm font-extrabold text-[#1C1A16]">この店舗で取材を始めますか？</p>
              <div className="rounded-xl border-2 border-[#D94E2B] bg-[#FFF5F2] p-3">
                <StoreNameLine name={confirmStartStore.name} />
                {confirmStartStore.address && (
                  <p className="mt-0.5 text-[11px] font-bold text-[#575249]">{confirmStartStore.address}</p>
                )}
                {(confirmStartStore.appointmentDate || confirmStartStore.appointmentTime) && (
                  <p className="mt-1 text-[11px] font-bold text-[#575249]">
                    予定：{confirmStartStore.appointmentDate} {confirmStartStore.appointmentTime}
                  </p>
                )}
                {confirmStartStore.interviewerName && (
                  <p className="text-[11px] font-bold text-[#575249]">
                    担当：{confirmStartStore.interviewerName}
                  </p>
                )}
              </div>
              <p className="text-[11px] font-bold text-[#575249]">
                取材の分析結果・タスクはこの店舗に紐づきます。
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmStartStore(null)}
                  className="min-h-[44px] rounded-xl border-2 border-[#D5CEC0] bg-white text-xs font-extrabold text-[#474239]"
                >
                  選び直す
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = confirmStartStore;
                    setConfirmStartStore(null);
                    setSessionViewMode("flow");
                    beginInterviewSessionState(profile, target);
                  }}
                  className="min-h-[44px] rounded-xl bg-[#D94E2B] text-xs font-extrabold text-white"
                >
                  取材を開始する
                </button>
              </div>
            </div>
          </div>
          </ModalPortal>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#1C1A16]">取材一覧（日程別）</h2>
          <span className="text-xs font-bold text-[#575249]">
            {filteredRecordings.length}件
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
          {(["すべて", "掲載のみ", "再対応", "契約済み"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setOutcomeFilter(tab)}
              className={`min-h-[34px] shrink-0 rounded-full border-2 px-3 text-xs font-extrabold ${
                outcomeFilter === tab
                  ? "border-[#1C1A16] bg-[#1C1A16] text-white"
                  : "border-[#D5CEC0] bg-white text-[#474239]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loadingList ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#D5CEC0] bg-white py-8 text-xs font-bold text-[#575249]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>読み込み中...</span>
          </div>
        ) : groupedByDate.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#D5CEC0] bg-white p-6 text-center text-xs font-bold text-[#575249]">
            該当する取材記録はありません。
          </div>
        ) : (
          <div className="space-y-4">
            {groupedByDate.map(([ymd, items]) => (
              <div key={ymd} className="space-y-2">
                <p className="text-xs font-extrabold text-[#575249]">
                  {formatDateSectionJa(ymd)}（{items.length}件）
                </p>
                {items.map((rec) => {
                  const doneCount = rec.tasks.filter((t) => t.done).length;
                  const isUploadingTemp = rec.status === "uploading";
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      disabled={isUploadingTemp}
                      onClick={() => {
                        if (!isUploadingTemp) {
                          setDetailTab("summary");
                          setSelectedDetailId(rec.id);
                        }
                      }}
                      className="w-full rounded-2xl border-2 border-[#D5CEC0] bg-white p-3.5 text-left transition-transform duration-100 active:scale-[0.98] disabled:opacity-90"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-extrabold text-[#1C1A16]">{rec.title}</p>
                        <div className="flex shrink-0 items-center gap-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                              rec.recordingType === "interview"
                                ? "bg-blue-100 text-blue-950"
                                : "bg-[#1C1A16] text-white"
                            }`}
                          >
                            {rec.recordingType === "interview" ? "インタビュー" : "全体"}
                          </span>
                          {rec.outcome && (
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${
                                OUTCOME_BADGE_STYLES[rec.outcome]
                              }`}
                            >
                              {rec.outcome}
                            </span>
                          )}
                          {rec.status === "uploading" && (
                            <span className="flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-extrabold text-blue-900">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              <span>保存中</span>
                            </span>
                          )}
                          {rec.status === "processing" && (
                            <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                              <Loader2 className="h-3 w-3 animate-spin" />
                              <span>解析中</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#575249]">
                        <span>{formatDateTimeJa(rec.recordedAt)}</span>
                        <span>・担当：{rec.ownerName}</span>
                        {rec.outcome === "再対応" && rec.followUpDate && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-950">
                            再対応：{rec.followUpDate}
                          </span>
                        )}
                        {rec.tasks.length > 0 && (
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-extrabold text-blue-950">
                            タスク {doneCount}/{rec.tasks.length}
                          </span>
                        )}
                      </div>
                      {rec.status === "uploading" ? (
                        <p className="mt-2 text-xs font-bold text-blue-800">
                          バックグラウンドで保存しています（このまま他の操作ができます）...
                        </p>
                      ) : rec.status === "processing" || rec.status === "error" ? (
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <p
                            className={`text-xs font-bold ${
                              rec.status === "error" ? "text-red-700" : "text-amber-800"
                            }`}
                          >
                            {rec.status === "error" ? (
                              "AI解析に失敗しました（再解析できます）"
                            ) : (
                              <AnalysisProgressNote
                                recordingId={rec.id}
                                recordedAt={rec.recordedAt}
                                compact
                              />
                            )}
                          </p>
                          {rec.audioUrl && (
                            <span
                              role="button"
                              tabIndex={0}
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleReanalyze(rec);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.stopPropagation();
                                  void handleReanalyze(rec);
                                }
                              }}
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D94E2B] bg-[#FFF5F2] px-2.5 py-1 text-[11px] font-extrabold text-[#B93818]"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${
                                  reanalyzingId === rec.id ? "animate-spin" : ""
                                }`}
                              />
                              <span>再解析</span>
                            </span>
                          )}
                        </div>
                      ) : (
                        rec.summaryPoints[0] && (
                          <p className="mt-2 line-clamp-2 text-xs font-medium text-[#474239]">
                            {rec.summaryPoints[0]}
                          </p>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

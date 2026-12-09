import { useEffect, useMemo, useRef, useState } from "react";
import { ModalPortal } from "./ModalPortal";
import { dedupeStoresForDisplay, isUnnamedStore } from "../lib/storeDedup";
import { ManusAnalysisImportFlow } from "./ManusAnalysisImportFlow";
import {
  Mic,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  Check,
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
  Copy,
  MessageSquareText,
  FileText,
  Play,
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
  getLocalNowHm,
  subscribeRecordings,
  updateRecordingTasks,
  type InterviewOutcome,
  type RecordingRecord,
  type ScheduledInterviewStore,
  type TranscriptTag,
} from "../services/recordingService";
import { fetchStores, type StoreRecord } from "../services/storesService";
import {
  GURUPO_NEXT_PICK,
  GURUPO_NEXT_PICK2,
  clearProposedNext,
  clearStartedInterview,
  isLateAppointment,
  pickCurrentAndNextInterview,
  rememberProposedNext,
  rememberStartedInterview,
  readProposedNextId,
  readStartedInterviewId,
} from "../lib/interviewNextPick";
import { getLocalAudio } from "../lib/localAudioCache";
import {
  GURUPO_TRANSCRIPTFIX,
  GURUPO_TRANSCRIPTFIX2,
  GURUPO_TRANSCRIPTFIX3,
} from "../lib/transcriptImport";
import {
  SCORE_SCHEME_BADGE,
  getScoreScheme,
  scorePercent,
} from "../lib/analysisQuality";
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
  BLOCKED_START_ACTIVE_MESSAGE,
  BLOCKED_START_RESUME_MESSAGE,
  cancelInterviewSessionState,
  clearFinishedRecord,
  confirmResumeInterview,
  discardResumeInterview,
  finishInterviewNonBlocking,
  getInterviewSessionState,
  goToInterviewStep,
  showAppToast,
  subscribeInterviewSession,
  updateSessionFields,
  type InterviewStep,
} from "../services/interviewSessionStore";
import {
  GURUPO_RECORD_SHORTCUT_NAME,
  SCGUIDE_MARKER,
  copyRecordShortcutName,
  dismissShortcutGuideForce,
  isAppleMobileDevice,
  isRecordShortcutSetupDone,
  isShortcutGuideForcedOpen,
  markRecordShortcutSetupDone,
  cancelShortcutOpenWatch,
  openGurupoRecordShortcut,
  openShortcutsApp,
  subscribeShortcutGuide,
} from "../lib/externalRecorder";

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





function ShortcutSetupGuide({ variant }: { variant: "session" | "list" }) {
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

  const showPanel = expanded || forced || !done;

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
    <div
      data-gurupo-scguide={SCGUIDE_MARKER}
      className={`space-y-2.5 rounded-card border-2 p-3.5 ${
        forced
          ? "border-warning bg-warning-soft"
          : "border-main bg-surface"
      }`}
    >
      <p className="text-sm font-semibold text-ink">録音ショートカットの作り方</p>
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
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control border-2 border-main bg-surface text-xs font-semibold text-main-text active:opacity-80"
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
            className="flex min-h-[44px] w-full items-center justify-center rounded-control border-2 border-line bg-surface text-xs font-semibold text-ink active:opacity-80"
          >
            作りました
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] w-full items-center justify-center rounded-control border-2 border-line bg-surface text-xs font-semibold text-sub active:opacity-80"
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
  );
}

/**
 * ボイスメモの録音を始める（ショートカット「ぐるポ取材録音」を開く）。
 * 押した流れの中で同期に呼ぶこと。取材開始と同時に呼ぶ（gurupo-vmstart）。
 */
function startVoiceMemoRecording(): void {
  const opened = openGurupoRecordShortcut();
  showAppToast(
    opened
      ? "ボイスメモの録音を始めます。録音が始まったら、ぐるポに戻って取材を続けてください。"
      : "この端末ではボイスメモを開けません。iPhone のボイスメモで録音してください。"
  );
}

/** 取材中の録音の案内。録音はボイスメモだけで行う（gurupo-voicememo） */
function VoiceMemoGuide({ step }: { step: InterviewStep }) {
  const apple = isAppleMobileDevice();
  // 最初のステップだけ少し詳しく出す
  const first = step === 1;
  return (
    <section
      data-gurupo-voicememo="gurupo-voicememo"
      className="space-y-2 rounded-card border border-line bg-surface p-3.5 shadow-sm"
    >
      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        <Mic className="h-4 w-4 text-main-text" />
        <span>録音はボイスメモで</span>
      </p>
      <p className="text-xs font-medium text-sub">
        {first
          ? "取材の開始と同時にボイスメモの録音を始めています。ステップ5（今後について）が終わるまで止めないでください。録音が始まっていなければ、下のボタンで始めてください。"
          : "ボイスメモの録音は、ステップ5（今後について）が終わるまで続けてください。"}
      </p>
      {apple ? (
        <button
          type="button"
          onClick={startVoiceMemoRecording}
          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control border border-line bg-surface text-sm font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-main-soft"
        >
          <Mic className="h-4 w-4 text-main-text" />
          <span>録音が始まっていないときはこちら</span>
        </button>
      ) : null}
      {apple && first ? <ShortcutSetupGuide variant="session" /> : null}
    </section>
  );
}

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

const OUTCOME_SYMBOL: Record<InterviewOutcome, string> = {
  掲載のみ: "■",
  再対応: "↻",
  契約済み: "✓",
};

const OUTCOME_BADGE_STYLES: Record<InterviewOutcome, string> = {
  掲載のみ: "border-listing/40 bg-listing-soft text-listing-text",
  再対応: "border-warning/40 bg-warning-soft text-warning-text",
  契約済み: "border-success/40 bg-success-soft text-success-text",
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

/** 経過時間を「m:ss」（1時間以上は「h:mm:ss」）で表す */
function formatElapsed(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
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
      <p className={`flex items-center gap-1.5 text-sm font-medium text-sub ${className}`}>
        <span className="rounded bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning-text">
          店名未登録
        </span>
        <span>（住所で確認してください）</span>
      </p>
    );
  }
  return <p className={`text-sm font-semibold text-ink ${className}`}>{name}</p>;
}

export function RecordingScreen({
  profile,
  presetStoreId,
  storeFilter,
  onClearStoreFilter,
  startNotice,
  onStartNoticeShown,
}: {
  profile: UserProfile;
  /** ホームの「取材を始める」から来たとき、この店舗を選択済みにする（開始前の確認モーダルは従来どおり出る） */
  presetStoreId?: string;
  /** 店舗カードの「訪問記録」から来たとき、取材一覧をこの店舗の記録だけに絞る */
  storeFilter?: { id: string; name: string } | null;
  onClearStoreFilter?: () => void;
  /** ホームの「取材を始める」で店舗を特定できなかったときの案内（ここで表示して消す） */
  startNotice?: string;
  onStartNoticeShown?: () => void;
}) {
  const [session, setSession] = useState(getInterviewSessionState);
  const [recordings, setRecordings] = useState<RecordingRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [manusImportOpen, setManusImportOpen] = useState(false);
  const [manusImportStore, setManusImportStore] = useState<{ id: string; name: string } | null>(null);
  const [manusImportRecordId, setManusImportRecordId] = useState<string | undefined>();
  /** Claude の取り込み画面を開く（店舗と取り込み先の記録が分かっていれば選択済みにする） */
  const openClaudeImport = (store: { id: string; name: string } | null, recordId?: string) => {
    setManusImportStore(store && store.name ? store : null);
    setManusImportRecordId(store && store.name ? recordId : undefined);
    setManusImportOpen(true);
  };
  const [detailTab, setDetailTab] = useState<DetailAnalysisTab>("summary");
  const [transcriptTagFilter, setTranscriptTagFilter] = useState<"すべて" | TranscriptTag>("すべて");
  const [activeSummaryIdx, setActiveSummaryIdx] = useState<number | null>(null);
  const turnRefs = useRef<Record<number, HTMLDivElement | null>>({});
  /** 要点から飛んだ先の会話を一時的に色付けする（gurupo-quote-flash）。seq で同じ行でも付け直す */
  const [flashTurn, setFlashTurn] = useState<{ idx: number; seq: number } | null>(null);
  useEffect(() => {
    if (!flashTurn) return;
    const t = window.setTimeout(() => setFlashTurn(null), 1700);
    return () => window.clearTimeout(t);
  }, [flashTurn]);

  const [scheduledStores, setScheduledStores] = useState<ScheduledInterviewStore[]>([]);
  const [customerStores, setCustomerStores] = useState<StoreRecord[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [chosenStoreId, setChosenStoreId] = useState<string>(presetStoreId ?? "");
  const recordListRef = useRef<HTMLElement | null>(null);
  const [storeSearch, setStoreSearch] = useState("");

  const [outcomeFilter, setOutcomeFilter] = useState<"すべて" | InterviewOutcome>("すべて");
  const [localError, setLocalError] = useState("");
  const [localStatus, setLocalStatus] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [localAudioUrl, setLocalAudioUrl] = useState<string>("");
  const [startNoticeText, setStartNoticeText] = useState(startNotice ?? "");
  const [sessionViewMode, setSessionViewMode] = useState<"flow" | "list">("flow");
  const [productGenreFilter, setProductGenreFilter] = useState<"すべて" | ProductGenre>("すべて");
  /** 店舗選びの切り替え：取材予定／登録店舗／Web・SNS・マップ */
  const [storeSourceTab, setStoreSourceTab] = useState<"scheduled" | "customers" | "external">("scheduled");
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

  // 「いまの取材・次の取材」の判定に使う時刻（30秒ごと）
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  // 取材の経過時間（進行中の画面を見ている間だけ1秒ごと）
  const [clockTick, setClockTick] = useState(() => Date.now());
  const showingFlow = session.isSessionActive && sessionViewMode === "flow";
  useEffect(() => {
    if (!showingFlow) return;
    setClockTick(Date.now());
    const t = window.setInterval(() => setClockTick(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [showingFlow]);

  // ステップを進んだか戻ったかで、切り替えの向きを決める（gurupo-slide-next / prev）
  const stepMotionRef = useRef<{ step: InterviewStep; dir: "next" | "prev" | "" }>({
    step: session.activeStep,
    dir: "",
  });
  if (stepMotionRef.current.step !== session.activeStep) {
    stepMotionRef.current = {
      step: session.activeStep,
      dir: session.activeStep > stepMotionRef.current.step ? "next" : "prev",
    };
  }
  const stepMotionClass =
    stepMotionRef.current.dir === "next"
      ? "gurupo-slide-next"
      : stepMotionRef.current.dir === "prev"
      ? "gurupo-slide-prev"
      : "";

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

  // ボイスメモの取材を保存し終えたら、その記録を取り込み先にして Claude の取り込みへ進む（gurupo-voicememo）
  const finishedRecord = session.finishedRecord;
  useEffect(() => {
    if (!finishedRecord) return;
    clearFinishedRecord();
    setSelectedDetailId(null);
    setManusImportStore({ id: finishedRecord.storeId, name: finishedRecord.storeName });
    setManusImportRecordId(finishedRecord.recordId);
    setManusImportOpen(true);
  }, [finishedRecord]);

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

  const interviewedStoreIdSet = useMemo(() => {
    const ids = new Set<string>();
    for (const r of recordings) {
      if (r.storeId) ids.add(r.storeId);
    }
    for (const s of customerStores) {
      if (s.lastInterviewDate || s.lastInterviewOutcome) ids.add(s.id);
      if (s.status === "掲載のみ" || s.status === "再訪問" || s.status === "契約済み") {
        ids.add(s.id);
      }
    }
    return ids;
  }, [recordings, customerStores]);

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
  const [confirmStartStore, setConfirmStartStore] = useState<ScheduledInterviewStore | null>(null);
  const resumeDialogRef = useRef<HTMLElement>(null);
  const [nextAfterDone, setNextAfterDone] = useState<ScheduledInterviewStore | null>(null);
  const isSearchingStores = searchLower.length > 0;
  const visibleScheduled =
    showAllScheduled || isSearchingStores
      ? filteredScheduled
      : filteredScheduled.slice(0, STORE_LIST_INITIAL);
  const filteredPendingCustomers = useMemo(
    () => filteredOtherCustomers.filter((s) => !interviewedStoreIdSet.has(s.id)),
    [filteredOtherCustomers, interviewedStoreIdSet]
  );
  const filteredInterviewedCustomers = useMemo(
    () =>
      [...filteredOtherCustomers.filter((s) => interviewedStoreIdSet.has(s.id))].sort((a, b) => {
        const da =
          customerStores.find((c) => c.id === a.id)?.lastInterviewDate || a.appointmentDate || "";
        const db =
          customerStores.find((c) => c.id === b.id)?.lastInterviewDate || b.appointmentDate || "";
        if (da !== db) return db.localeCompare(da);
        return a.name.localeCompare(b.name, "ja");
      }),
    [filteredOtherCustomers, interviewedStoreIdSet, customerStores]
  );
  const [showAllPending, setShowAllPending] = useState(false);
  const [showAllInterviewed, setShowAllInterviewed] = useState(false);
  const visiblePendingCustomers =
    showAllPending || isSearchingStores
      ? filteredPendingCustomers
      : filteredPendingCustomers.slice(0, STORE_LIST_INITIAL);
  const visibleInterviewedCustomers =
    showAllInterviewed || isSearchingStores
      ? filteredInterviewedCustomers
      : filteredInterviewedCustomers.slice(0, STORE_LIST_INITIAL);

  // 店舗リストを読み終えたら、最初に見せる切り替えを決める（一度だけ）。
  // 取材予定が無い、または選択済みの店が取材予定に無いときは「登録店舗」を開く。
  const storeTabDecidedRef = useRef(false);
  useEffect(() => {
    if (loadingAppts || storeTabDecidedRef.current) return;
    storeTabDecidedRef.current = true;
    const chosenInScheduled = chosenStoreId
      ? scheduledStores.some((st) => st.id === chosenStoreId)
      : false;
    if (scheduledStores.length === 0 || (chosenStoreId && !chosenInScheduled)) {
      if (customerStores.length > 0) setStoreSourceTab("customers");
    }
  }, [loadingAppts, chosenStoreId, scheduledStores, customerStores]);

  const startedStoreId =
    (session.isSessionActive && session.sessionStore?.id) ||
    readStartedInterviewId(getLocalTodayYmd(), profile.uid) ||
    "";
  const interviewPick = pickCurrentAndNextInterview(
    filteredScheduled,
    (s) => ({
      id: s.id,
      appointmentDate: s.appointmentDate,
      appointmentTime: s.appointmentTime,
      storeName: s.name,
    }),
    { startedId: startedStoreId }
  );
  const nowHmTick = getLocalNowHm(new Date(nowTick));

  const proposeNextAfter = (finishedStoreId: string) => {
    const remaining = scheduledStores.filter((s) => s.id !== finishedStoreId);
    const pick = pickCurrentAndNextInterview(
      remaining,
      (s) => ({
        id: s.id,
        appointmentDate: s.appointmentDate,
        appointmentTime: s.appointmentTime,
        storeName: s.name,
      }),
      { startedId: finishedStoreId }
    );
    const nextStore = pick.next ?? pick.current ?? null;
    setNextAfterDone(nextStore);
    if (nextStore) rememberProposedNext(nextStore.id, getLocalTodayYmd(), profile.uid);
    else clearProposedNext(profile.uid);
    clearStartedInterview(profile.uid);
  };

  useEffect(() => {
    const id = readProposedNextId(getLocalTodayYmd(), profile.uid);
    if (!id) {
      setNextAfterDone(null);
      return;
    }
    const found = scheduledStores.find((s) => s.id === id) ?? null;
    if (found) {
      setNextAfterDone(found);
    } else if (scheduledStores.length > 0) {
      clearProposedNext(profile.uid);
      setNextAfterDone(null);
    }
  }, [scheduledStores, profile.uid]);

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


  /** 取材を始め、同じ流れの中でボイスメモの録音を始める（gurupo-vmstart） */
  const startInterviewWithMode = (store: ScheduledInterviewStore | null): boolean => {
    if (!beginInterviewSessionState(store)) return false;
    startVoiceMemoRecording();
    return true;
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


  const filteredRecordings = useMemo(() => {
    const byStore = storeFilter
      ? recordings.filter((r) =>
          r.storeId ? r.storeId === storeFilter.id : r.storeName === storeFilter.name
        )
      : recordings;
    if (outcomeFilter === "すべて") return byStore;
    return byStore.filter((r) => r.outcome === outcomeFilter);
  }, [recordings, outcomeFilter, storeFilter]);

  // 店舗で絞り込んで来たときは、一覧の読み込みが終わってから記録リストまでスクロールする
  useEffect(() => {
    if (!storeFilter || loadingList) return;
    recordListRef.current?.scrollIntoView({ block: "start" });
  }, [storeFilter, loadingList, sessionViewMode]);

  useEffect(() => {
    if (!startNotice) return;
    setStartNoticeText(startNotice);
    onStartNoticeShown?.();
  }, [startNotice, onStartNoticeShown]);

  useEffect(() => {
    if (!startNoticeText) return;
    const t = setTimeout(() => setStartNoticeText(""), 6000);
    return () => clearTimeout(t);
  }, [startNoticeText]);

  // 取材進行中に「訪問記録」で来たときは、進行画面ではなく絞り込み済みの一覧を見せる
  // （進行画面へは上のタブ「進行中の取材」でいつでも戻れる）
  useEffect(() => {
    if (storeFilter && session.isSessionActive) setSessionViewMode("list");
  }, [storeFilter, session.isSessionActive]);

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

  if (manusImportOpen) {
    return (
      <ManusAnalysisImportFlow
        profile={profile}
        scheduledStores={scheduledStores}
        customerStores={customerStores}
        recordings={recordings}
        initialStore={manusImportStore}
        initialRecordId={manusImportRecordId}
        onCancel={() => {
          setManusImportOpen(false);
          setManusImportStore(null);
          setManusImportRecordId(undefined);
        }}
        onSaved={() => setLocalStatus("解析結果を取材記録に保存しました。")}
        onFinish={() => {
          setManusImportOpen(false);
          setManusImportStore(null);
          setManusImportRecordId(undefined);
          setSelectedDetailId(null);
        }}
      />
    );
  }

  const sessionTopBanner = session.isSessionActive ? (
    <div className="space-y-2.5">
      <VoiceMemoGuide step={session.activeStep} />
      <div className="grid grid-cols-2 gap-1 rounded-card border border-line bg-surface-2 p-1">
        <button
          type="button"
          onClick={() => {
            setSelectedDetailId(null);
            setSessionViewMode("flow");
          }}
          className={`flex min-h-[44px] flex-wrap items-center justify-center px-1 text-xs font-semibold rounded-control ${
            sessionViewMode === "flow" ? "bg-accent text-white" : "text-sub"
          }`}
        >
          <span className="whitespace-nowrap">進行中の取材</span>
          <span className="whitespace-nowrap">（ステップ{session.activeStep}）</span>
        </button>
        <button
          type="button"
          onClick={() => setSessionViewMode("list")}
          className={`flex min-h-[44px] items-center justify-center whitespace-nowrap px-1 text-xs font-semibold rounded-control ${
            sessionViewMode === "list" ? "bg-main text-white" : "text-sub"
          }`}
        >
          取材一覧を見る（{recordings.length}）
        </button>
      </div>
    </div>
  ) : null;

  // 1. 取材進行画面（固定5ステップ：取材一覧へ切り替えても状態保持）
  if (session.isSessionActive && sessionViewMode === "flow") {
    const st = session.sessionStore;
    const step = session.activeStep;
    const startedMs = session.startedAt ? Date.parse(session.startedAt) : NaN;
    const elapsedText = Number.isFinite(startedMs)
      ? formatElapsed(Math.max(0, clockTick - startedMs))
      : "--:--";

    return (
      <div className="space-y-4">
        {/* 取材中のバー：店名と経過時間（録音はボイスメモで行うので、録音中の印は出さない） */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-card bg-accent px-4 py-3 text-on-accent shadow-card">
            <div className="min-w-0">
              <p className="text-[11px] font-medium opacity-80">取材中</p>
              <h1 className="truncate text-base font-semibold">
                {st ? st.name : "取材セッション"}
              </h1>
            </div>
            <div
              className="flex shrink-0 items-center gap-1.5 rounded-control bg-white/10 px-2.5 py-1.5"
              aria-label={`経過時間 ${elapsedText}`}
            >
              <Clock className="h-4 w-4 opacity-80" />
              <span className="font-mono text-base font-semibold tabular-nums">{elapsedText}</span>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => cancelInterviewSessionState()}
              data-gurupo-transcriptfix3={GURUPO_TRANSCRIPTFIX3}
              className="min-h-[44px] rounded-control border border-line bg-surface px-3 text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              中断して戻る
            </button>
          </div>
        </div>

        {sessionTopBanner}

        {/* 5ステップ：今のステップは塗り、終わったステップはチェック */}
        <ol className="grid grid-cols-5 gap-1 rounded-card border border-line bg-surface p-1.5 shadow-sm">
          {INTERVIEW_STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => goToInterviewStep(s.id as InterviewStep)}
                  aria-current={active ? "step" : undefined}
                  className={`flex min-h-[48px] w-full flex-col items-center justify-center gap-0.5 rounded-control px-1 py-1 text-center transition-none [-webkit-tap-highlight-color:transparent] ${
                    active ? "bg-accent text-on-accent" : done ? "text-success-text active:bg-surface-2" : "text-sub active:bg-surface-2"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                      active ? "bg-white/20" : done ? "bg-success text-white" : "border border-line"
                    }`}
                  >
                    {done ? <Check className="h-3 w-3" strokeWidth={3} /> : s.id}
                  </span>
                  <span className={`line-clamp-1 text-[11px] leading-tight ${active ? "font-semibold" : "font-medium"}`}>
                    {s.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {displayError && (
          <div className="flex items-start gap-2 rounded-card border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text">
            <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-error text-[11px] font-semibold text-white">×</span>
            <span>{displayError}</span>
          </div>
        )}


        {/* ステップの中身：進んだら右から、戻ったら左から（left と opacity だけ） */}
        <div key={step} className={stepMotionClass}>
        {step === 1 && (
          <section className="space-y-3 rounded-card border border-line bg-surface p-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-main text-xs text-white">
                1
              </span>
              <span>ぐるポについて</span>
            </h2>
            <p className="text-xs font-medium leading-relaxed text-sub">
              まずはご挨拶と本日の流れをお伝えします。お店の魅力をグルメ好きに届けるための取材であることを共有し、安心感を持っていただきましょう。
            </p>
            <div className="space-y-2 rounded-control border border-line bg-surface p-3 text-xs font-semibold text-ink">
              <p>・「本日はお時間いただきありがとうございます。グルメSNS『ぐるポ』担当の{profile.name}です。」</p>
              <p>・「本日は写真撮影と簡単なインタビュー（10分ほど）のあと、掲載についてご案内します。」</p>
            </div>
            <button
              type="button"
              onClick={() => goToInterviewStep(2)}
              className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-card bg-accent text-sm font-bold text-white active:opacity-80"
            >
              <span>次へ（2. 撮影）</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </section>
        )}

        {step === 2 && (
          <section className="space-y-3 rounded-card border border-line bg-surface p-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Camera className="h-5 w-5 text-main-text" />
              <span>2. 撮影チェックリスト</span>
            </h2>
            <p className="text-xs font-medium text-sub">
              記事掲載用の写真を撮影しながらチェックしてください。ボイスメモの録音は止めずに続けてください。
            </p>
            {(() => {
              const photoDone = PHOTO_CHECKLIST.filter((_, i) => Boolean(session.checkedPhotos[i])).length;
              return (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-sub">
                    <span>撮影の進み具合</span>
                    <span className="tabular-nums">
                      {photoDone} / {PHOTO_CHECKLIST.length}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-success motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out"
                      style={{ width: `${Math.round((photoDone / Math.max(1, PHOTO_CHECKLIST.length)) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })()}
            <div className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
              {PHOTO_CHECKLIST.map((item, idx) => {
                const checked = Boolean(session.checkedPhotos[idx]);
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={checked}
                    onClick={() =>
                      updateSessionFields({
                        checkedPhotos: {
                          ...session.checkedPhotos,
                          [idx]: !session.checkedPhotos[idx],
                        },
                      })
                    }
                    className={`flex min-h-[44px] w-full items-start gap-2.5 px-3 py-2.5 text-left text-xs transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 ${
                      checked ? "bg-surface-2/60 font-medium text-sub" : "font-medium text-ink"
                    }`}
                  >
                    <CheckSquare
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        checked ? "text-success" : "text-sub"
                      }`}
                    />
                    <span className={checked ? "line-through decoration-line-strong" : ""}>{item}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(1)}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => goToInterviewStep(3)}
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-control bg-main text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                <span>次へ（インタビュー）</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="space-y-3 rounded-card border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <MessageSquareText className="h-5 w-5 text-main-text" />
                <span>3. インタビュー</span>
              </h2>
            </div>
            <p className="text-xs font-medium text-sub">
              録音はボイスメモで行います。ステップ5（今後について）が終わるまで止めないでください。
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink">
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
                    className="rounded-badge border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-sub"
                  >
                    すべて開閉
                  </button>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-success motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out"
                  style={{
                    width: `${Math.round(
                      (checkedQuestionCount / Math.max(1, TOTAL_INTERVIEW_QUESTIONS)) * 100
                    )}%`,
                  }}
                />
              </div>

              <div className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
                {INTERVIEW_QUESTION_CATEGORIES.map((cat) => {
                  const isOpen = Boolean(openQuestionCats[cat.id]);
                  const catDone = cat.questions.filter((q) =>
                    Boolean(session.checkedQuestions[q.id])
                  ).length;
                  return (
                    <div key={cat.id}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenQuestionCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))
                        }
                        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-3 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                      >
                        <span className="text-xs font-semibold text-ink">{cat.title}</span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-sub">
                            {catDone}/{cat.questions.length}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-sub" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-sub" />
                          )}
                        </div>
                      </button>
                      <div className="gurupo-accordion-body" data-open={isOpen ? "true" : "false"}>
                        <div className="gurupo-accordion-inner" inert={!isOpen}>
                        <div className="divide-y divide-line border-t border-line">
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
                                aria-pressed={checked}
                                className={`flex min-h-[44px] w-full items-start gap-2 px-3 py-2.5 text-left text-xs font-medium transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 ${
                                  checked ? "bg-surface-2/60 text-sub" : "text-ink"
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
                                    checked ? "bg-success text-white" : "border border-line text-sub"
                                  }`}
                                >
                                  Q{q.id}
                                </span>
                                <span className="leading-relaxed">{q.text}</span>
                              </button>
                            );
                          })}
                        </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(2)}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => goToInterviewStep(4)}
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-control bg-accent text-xs font-semibold text-white active:opacity-80"
              >
                <span>次へ（4. ぐるポの説明）</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="space-y-3 rounded-card border border-line bg-surface p-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <FileText className="h-5 w-5 text-main-text" />
              <span>4. ぐるポの説明（トークスクリプト）</span>
            </h2>
            <p className="text-xs font-medium text-sub">
              ボイスメモの録音は止めずに、説明資料に沿ってご案内ください。
            </p>

            <div className="space-y-2.5">
              {EXPLANATION_SCRIPTS.map((sec) => (
                <div
                  key={sec.title}
                  className="rounded-control border border-line bg-surface p-3"
                >
                  <p className="text-xs font-semibold text-main-text">{sec.title}</p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-ink">
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => goToInterviewStep(3)}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold"
              >
                前へ
              </button>
              <button
                type="button"
                onClick={() => goToInterviewStep(5)}
                className="flex min-h-[44px] items-center justify-center gap-1 rounded-control bg-main text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                <span>次へ（5. 今後について）</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}

        {step === 5 && (
          <section className="space-y-4 rounded-card border border-line bg-surface p-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <CheckCircle2 className="h-5 w-5 text-success" />
              <span>5. 今後について（取材完了）</span>
            </h2>
            <p className="text-xs font-medium text-sub">
              結果を選んで「取材を完了して保存」を押すと、結果を保存して店舗タブに反映します。ボイスメモの録音を止めたら、その文字起こしを貼って解析します。
            </p>

            <div className="grid grid-cols-3 gap-2">
              {(["掲載のみ", "再対応", "契約済み"] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => updateSessionFields({ outcome: opt })}
                  className={`min-h-[48px] rounded-control border-2 text-xs font-semibold transition-colors ${
                    session.outcome === opt
                      ? "border-main bg-main text-on-main"
                      : "border-line bg-surface text-ink"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {session.outcome === "再対応" && (
              <div className="space-y-2.5 rounded-card border border-warning/40 bg-warning-soft p-3.5">
                <p className="text-xs font-semibold text-warning-text">
                  再対応の日程（仮の日程でも可）
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-warning-text">日付</label>
                    <input
                      type="date"
                      value={session.followUpDate}
                      onChange={(e) => updateSessionFields({ followUpDate: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-control border border-warning/40 bg-surface px-2.5 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-warning-text">時間（任意）</label>
                    <input
                      type="time"
                      value={session.followUpTime}
                      onChange={(e) => updateSessionFields({ followUpTime: e.target.value })}
                      className="mt-1 min-h-[42px] w-full rounded-control border border-warning/40 bg-surface px-2.5 text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            )}

            {session.outcome === "契約済み" && (
            <div className="space-y-2 rounded-card border border-line bg-surface p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-ink">
                  契約する商材を選択（複数選択可）
                </p>
                <span className="text-xs font-medium text-main-text">
                  {session.contractProducts.length}件選択
                </span>
              </div>
              <div className="flex gap-1 overflow-x-auto gurupo-hscroll pb-1">
                {(["すべて", ...PRODUCT_GENRES] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setProductGenreFilter(g)}
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      productGenreFilter === g
                        ? "border-main bg-main text-on-main"
                        : "border-line bg-surface text-sub"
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
                      className={`min-h-[38px] rounded-control border-2 px-2 py-1.5 text-left text-xs font-semibold ${
                        picked
                          ? "border-success bg-success-soft text-success-text"
                          : "border-line bg-surface text-ink"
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
                onClick={() => goToInterviewStep(4)}
                className="min-h-[46px] rounded-control border-2 border-line bg-surface text-xs font-semibold"
              >
                前へ
              </button>
              <button
                type="button"
                disabled={session.finishInProgress}
                onClick={() => {
                  const finishedId = session.sessionStore?.id || startedStoreId;
                  // 二重タップの2回目は無視する（録音が2件できるのを防ぐ。gurupo-inapprec2）
                  if (!finishInterviewNonBlocking(profile)) return;
                  if (finishedId) proposeNextAfter(finishedId);
                  void reloadAppts();
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-control bg-success text-xs font-semibold text-white active:opacity-80 disabled:opacity-60"
              >
                <span>取材を完了して保存</span>
              </button>
            </div>
          </section>
        )}
        </div>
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
            onClick={() => {
              setSelectedDetailId(null);
            }}
            className="flex min-h-[40px] items-center gap-1 rounded-control border-2 border-line bg-surface px-3 text-xs font-semibold text-ink active:opacity-80"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>取材一覧へ</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteId(selectedDetail.id)}
            aria-label="取材記録を削除"
            className="flex min-h-[40px] items-center gap-1 rounded-control border-2 border-error/40 bg-error-soft px-3 text-xs font-semibold text-error-text active:opacity-80"
          >
            <Trash2 className="h-4 w-4" />
            <span>削除</span>
          </button>
        </div>

        <section className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">{selectedDetail.title}</h2>
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  selectedDetail.recordingType === "interview"
                    ? "bg-appo-soft text-appo-text"
                    : "bg-accent text-white"
                }`}
              >
                {selectedDetail.recordingType === "interview" ? "インタビュー" : "全体"}
              </span>
              {selectedDetail.source === "transcript" && (
                <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                  文字起こし
                </span>
              )}
              {selectedDetail.source === "bot" && (
                <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                  {selectedDetail.transcriptPending ? "未解析" : "以前のMeet録音"}
                </span>
              )}
              {selectedDetail.analysisSource === "manus" && (
                <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                  外部解析
                </span>
              )}
              {selectedDetail.outcome && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    OUTCOME_BADGE_STYLES[selectedDetail.outcome]
                  }`}
                >
                  {OUTCOME_SYMBOL[selectedDetail.outcome]} {selectedDetail.outcome}
                </span>
              )}
            </div>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-medium text-sub">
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
              <span className="flex items-center gap-1 text-main-text">
                <Store className="h-3.5 w-3.5" />
                {selectedDetail.storeName}
              </span>
            )}
          </div>

          {selectedDetail.analysisSource !== "manus" && selectedDetail.ownerUid === profile.uid && selectedDetail.storeName ? (
            <button
              type="button"
              onClick={() => {
                setManusImportStore({ id: selectedDetail.storeId ?? "", name: selectedDetail.storeName ?? "" });
                setManusImportRecordId(selectedDetail.id);
                setManusImportOpen(true);
              }}
              className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control border border-accent/40 bg-surface px-3 text-xs font-semibold text-accent"
            >
              <FileText className="h-4 w-4" />
              <span>Claudeで解析してこの記録に取り込む</span>
            </button>
          ) : null}

          {selectedDetail.outcome === "再対応" && selectedDetail.followUpDate && (
            <p className="mt-2 rounded-control bg-warning-soft px-3 py-1.5 text-xs font-semibold text-warning-text">
              再対応予定：{selectedDetail.followUpDate} {selectedDetail.followUpTime || ""}
            </p>
          )}

          {(selectedDetail.audioUrl || localAudioUrl) && (
            <div className="mt-3 rounded-control border border-line bg-surface p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Volume2 className="h-4 w-4 text-main-text" />
                <span>音声再生</span>
              </p>
              <audio controls src={selectedDetail.audioUrl || localAudioUrl} className="w-full" preload="metadata" />
            </div>
          )}

          {selectedDetail.source === "bot" && selectedDetail.transcriptPending ? (
            <div className="mt-3 space-y-2 rounded-control border-2 border-accent bg-accent-soft p-3">
              <p className="text-xs font-semibold text-accent-text">
                まだ解析していない記録です（以前のMeet録音）。
              </p>
              <p className="text-xs font-medium text-sub">
                文字起こしがあれば貼って、Claudeで解析してこの記録に取り込めます（新しい記録は作りません）。
              </p>
              <button
                type="button"
                onClick={() =>
                  openClaudeImport(
                    { id: selectedDetail.storeId ?? "", name: selectedDetail.storeName ?? "" },
                    selectedDetail.id
                  )
                }
                className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control bg-main text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                <FileText className="h-4 w-4" />
                <span>文字起こしを貼ってClaudeで解析</span>
              </button>
            </div>
          ) : null}
        </section>

        {selectedDetail.status === "processing" || selectedDetail.status === "error" ? (
          <div className="flex items-start gap-2 rounded-card border border-line bg-surface p-3.5 text-xs font-medium text-sub shadow-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-text" />
            <span>
              この記録は解析が終わっていません。ぐるポでの音声解析は終了したので、ボイスメモなどの文字起こしを貼って「Claudeで解析してこの記録に取り込む」から入れてください。
              {selectedDetail.analysisError ? `（以前のエラー：${selectedDetail.analysisError}）` : ""}
            </span>
          </div>
        ) : selectedDetail.analysisError ? (
          <div className="flex items-start gap-2 rounded-card border border-warning/40 bg-warning-soft p-3.5 text-xs font-semibold text-warning-text">
            <span aria-hidden="true" className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-warning text-[11px] font-semibold text-white">!</span>
            <span className="break-all">AI解析の注意：{selectedDetail.analysisError}</span>
          </div>
        ) : null}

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
            要点: "bg-appo-soft text-appo-text border-appo/40",
            商材提案: "bg-warning-soft text-warning-text border-warning/40",
            アウト: "bg-error-soft text-error-text border-error/40",
            フィードバック: "bg-success-soft text-success-text border-success/40",
          };
          const filteredTurns =
            transcriptTagFilter === "すべて"
              ? selectedDetail.transcriptTurns
              : selectedDetail.transcriptTurns.filter((tr) =>
                  tr.tags.includes(transcriptTagFilter)
                );

          return (
            <div id="analysis-result-anchor" className="scroll-mt-24 space-y-4">
              {/* 取材採点カード（Manus作成の記録は仮点数になるため出さない） */}
              {selectedDetail.analysisSource !== "manus" && (
              <section className="rounded-card border border-line bg-surface p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-sub">取材パフォーマンス採点</p>
                    {SCORE_SCHEME_BADGE[getScoreScheme(score)] && (
                      <p className="mt-0.5 inline-block rounded-badge bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-sub">
                        {SCORE_SCHEME_BADGE[getScoreScheme(score)]}
                      </p>
                    )}
                    <p className="mt-1 flex items-baseline gap-1 tabular-nums text-ink">
                      <span className="text-4xl font-bold leading-none">{score.totalScore}</span>
                      <span className="text-sm font-medium text-sub">/ {score.maxScore}点</span>
                    </p>
                    <div className="mt-2 h-2 w-40 max-w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="gurupo-bar-grow h-full rounded-full bg-main"
                        style={{ width: `${scorePercent(score)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] font-medium tabular-nums text-sub">達成率 {scorePercent(score)}%</p>
                  </div>
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-card border text-lg font-bold ${
                      score.rank === "S"
                        ? "border-warning bg-warning-soft text-warning-text"
                        : score.rank === "A"
                        ? "border-success bg-success-soft text-success-text"
                        : score.rank === "B"
                        ? "border-appo bg-appo-soft text-appo-text"
                        : "border-line bg-surface-2 text-sub"
                    }`}
                  >
                    {score.rank}
                  </span>
                </div>
                {score.summaryComment && (
                  <p className="mt-2 text-xs font-medium text-sub">{score.summaryComment}</p>
                )}
                <div className="mt-3 grid grid-cols-1 gap-x-6 border-t border-line sm:grid-cols-2">
                  {score.breakdown.map((b, bi) => (
                    <div key={b.label} className="border-b border-line py-2.5 last:border-b-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium">
                        <span className="text-ink">{b.label}</span>
                        <span className="shrink-0 tabular-nums text-sub">
                          <span className="font-semibold text-ink">{b.score}</span>/{b.max}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="gurupo-bar-grow h-full rounded-full bg-main"
                          style={{
                            width: `${Math.round((b.score / Math.max(1, b.max)) * 100)}%`,
                            animationDelay: `${Math.min(bi * 40, 300)}ms`,
                          }}
                        />
                      </div>
                      {b.comment && (
                        <p className="mt-1 text-xs font-medium text-sub">{b.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
              )}

              {/* iPad横画面・デスクトップでは左右2カラム表示 */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start">
                <div className="space-y-4 md:col-span-7">
                  {/* 横切り替えタブ：要点 / 商材提案 / タスク / アウト / フィードバック */}
                  <div role="tablist" aria-label="解析結果" className="gurupo-hscroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
                    {analysisTabs.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={detailTab === t.id}
                        onClick={() => setDetailTab(t.id)}
                        className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-4 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                          detailTab === t.id
                            ? "border-accent bg-accent font-semibold text-on-accent"
                            : "border-line bg-surface font-medium text-sub active:bg-surface-2"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  {/* タブの中身：切り替えたらふわっと出す（opacity だけ） */}
                  <div key={detailTab} className="gurupo-screen-enter space-y-4">

                  {detailTab === "summary" && (
                    <section className="rounded-card border border-line bg-surface p-4">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Sparkles className="h-4 w-4 text-main-text" />
                        <span>要点（{selectedDetail.summaryPoints.length}件）</span>
                      </h3>
                      {selectedDetail.summaryPoints.length > 0 ? (
                        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-control border border-line">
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
                                        // 飛んだ先の会話を一時的に色付けする（gurupo-quote-flash）
                                        setFlashTurn({ idx: targetIdx, seq: Date.now() });
                                      }, 60);
                                    }
                                  }}
                                  className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-control px-3 py-2.5 text-left text-xs font-medium leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] ${
                                    isLinked
                                      ? "bg-appo-soft text-appo-text"
                                      : "text-ink active:bg-surface-2"
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${
                                      isLinked ? "bg-appo" : "bg-accent"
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
                        <p className="mt-2 text-xs font-medium text-sub">要点データがありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "proposal" && (
                    <section className="space-y-3 rounded-card border border-line bg-surface p-4">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Package className="h-4 w-4 text-main-text" />
                        <span>商材提案（{selectedDetail.productProposals.length}件）</span>
                      </h3>

                      {selectedDetail.contractProducts.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-success-text">契約商材</p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedDetail.contractProducts.map((name) => (
                              <span
                                key={name}
                                className="rounded-full bg-success px-2.5 py-1 text-[11px] font-semibold text-white"
                              >
                                {name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedDetail.bundleSuggestions.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-appo-text">
                            セット割・まとめお得プラン
                          </p>
                          {selectedDetail.bundleSuggestions.map((b, idx) => (
                            <div
                              key={idx}
                              className="rounded-control border-2 border-appo/40 bg-appo-soft/70 p-3 text-xs"
                            >
                              <p className="font-semibold text-appo-text">{b.title}</p>
                              <div className="mt-1.5 flex flex-wrap gap-1">
                                {b.products.map((pn) => (
                                  <span
                                    key={pn}
                                    className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-appo-text"
                                  >
                                    {pn}
                                  </span>
                                ))}
                              </div>
                              <p className="mt-1.5 font-semibold leading-relaxed text-ink">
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
                              className="space-y-2 rounded-control border-2 border-main/30 bg-main-soft p-3.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="rounded-badge bg-main px-2.5 py-1 text-xs font-semibold text-white">
                                  {pr.productName || "提案商材"}
                                </span>
                              </div>
                              {((pr.evidences && pr.evidences.length > 0) || pr.evidence) && (
                                <div className="rounded-badge bg-white/75 p-2.5">
                                  <p className="text-xs font-medium text-main-text">選択根拠</p>
                                  {pr.evidences && pr.evidences.length > 0 ? (
                                    <ul className="mt-1 space-y-1 font-semibold leading-relaxed text-ink">
                                      {pr.evidences.map((ev, eIdx) => (
                                        <li key={eIdx} className="whitespace-pre-line">
                                          {eIdx + 1}. {ev}
                                        </li>
                                      ))}
                                    </ul>
                                  ) : (
                                    <p className="mt-0.5 whitespace-pre-line font-semibold leading-relaxed text-ink">
                                      {pr.evidence}
                                    </p>
                                  )}
                                </div>
                              )}
                              {(pr.planDetails || pr.priceRange) && (
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {pr.planDetails && (
                                    <div className="rounded-badge bg-white/75 p-2.5">
                                      <p className="text-xs font-medium text-ink">プラン内容</p>
                                      <p className="mt-0.5 whitespace-pre-line font-medium leading-relaxed text-sub">
                                        {pr.planDetails}
                                      </p>
                                    </div>
                                  )}
                                  {pr.priceRange && (
                                    <div className="rounded-badge bg-white/75 p-2.5">
                                      <p className="text-xs font-medium text-appo-text">価格帯・料金目安</p>
                                      <p className="mt-0.5 whitespace-pre-line font-semibold leading-relaxed text-ink">
                                        {pr.priceRange}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                              {pr.storeBenefit && (
                                <div>
                                  <p className="text-xs font-medium text-success-text">お店のメリット</p>
                                  <p className="mt-0.5 whitespace-pre-line font-semibold leading-relaxed text-ink">
                                    {pr.storeBenefit}
                                  </p>
                                </div>
                              )}
                              {pr.cautions && (
                                <div className="rounded-badge border border-error/40 bg-error-soft/70 p-2.5">
                                  <p className="text-xs font-medium text-error-text">注意点・確認事項</p>
                                  <p className="mt-0.5 whitespace-pre-line font-semibold leading-relaxed text-error-text">
                                    {pr.cautions}
                                  </p>
                                </div>
                              )}
                              {pr.missingInfo && (
                                <div className="rounded-badge bg-white/80 p-2.5">
                                  <p className="text-xs font-medium text-warning-text">追加で確認したい情報</p>
                                  <p className="mt-0.5 whitespace-pre-line font-medium leading-relaxed text-sub">
                                    {pr.missingInfo}
                                  </p>
                                </div>
                              )}
                            </article>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs font-medium text-sub">商材提案データがありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "tasks" && (
                    <section className="rounded-card border border-line bg-surface p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                          <ListChecks className="h-4 w-4 text-appo-text" />
                          <span>タスク</span>
                        </h3>
                        {selectedDetail.tasks.length > 0 && (
                          <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-sub">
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
                              className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-control border-2 px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                                task.done
                                  ? "border-success/40 bg-success-soft text-success-text line-through opacity-75"
                                  : "border-line bg-surface text-ink"
                              }`}
                            >
                              <CheckSquare
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  task.done ? "text-success" : "text-sub"
                                }`}
                              />
                              <span className="leading-relaxed">{task.text}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-xs font-medium text-sub">抽出されたタスクはありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "out" && (
                    <section className="rounded-card border border-line bg-surface p-4">
                      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <AlertOctagon className="h-4 w-4 text-error" />
                        <span>アウト・注意点（{selectedDetail.outPoints.length}件）</span>
                      </h3>
                      {selectedDetail.outPoints.length > 0 ? (
                        <ul className="mt-2.5 space-y-2">
                          {selectedDetail.outPoints.map((op, idx) => (
                            <li
                              key={idx}
                              className="rounded-control border border-error/40 bg-error-soft px-3 py-2.5 text-xs font-semibold leading-relaxed text-error-text"
                            >
                              ・{op}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-xs font-medium text-sub">特に懸念事項はありません。</p>
                      )}
                    </section>
                  )}

                  {detailTab === "feedback" && selectedDetail.feedback && (
                    <section className="space-y-3 rounded-card border border-line bg-surface p-4">
                      <h3 className="text-sm font-semibold text-ink">AI営業フィードバック</h3>
                      <div className="rounded-control border border-success/40 bg-success-soft/70 p-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-success-text">
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>良かった点（{selectedDetail.feedback.goodPoints.length}件）</span>
                        </p>
                        <ul className="mt-1.5 space-y-1 text-xs font-semibold leading-relaxed text-success-text">
                          {selectedDetail.feedback.goodPoints.map((g, i) => (
                            <li key={i}>・{g}</li>
                          ))}
                        </ul>
                      </div>

                      {selectedDetail.feedback.improvements.length > 0 && (
                        <div className="rounded-control border border-warning/40 bg-warning-soft/70 p-3">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-warning-text">
                            <Lightbulb className="h-3.5 w-3.5" />
                            <span>悪かった点・改善点（{selectedDetail.feedback.improvements.length}件）</span>
                          </p>
                          <ul className="mt-1.5 space-y-1 text-xs font-semibold leading-relaxed text-warning-text">
                            {selectedDetail.feedback.improvements.map((imp, i) => (
                              <li key={i}>・{imp}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="rounded-control border border-main/30 bg-main-soft p-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-main-text">
                          <ArrowRight className="h-3.5 w-3.5" />
                          <span>次回への提案</span>
                        </p>
                        {selectedDetail.feedback.nextAdvices && selectedDetail.feedback.nextAdvices.length > 0 ? (
                          <ul className="mt-1.5 space-y-1 text-xs font-semibold leading-relaxed text-ink">
                            {selectedDetail.feedback.nextAdvices.map((na, i) => (
                              <li key={i}>・{na}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-1 text-xs font-semibold leading-relaxed text-ink">
                            {selectedDetail.feedback.nextAdvice}
                          </p>
                        )}
                      </div>
                    </section>
                  )}
                  </div>
                </div>

                {/* 右カラム（縦画面では下部）：話者分離・ハイライト付き文字起こし */}
                <section
                  data-gurupo-transcriptfix={GURUPO_TRANSCRIPTFIX} data-gurupo-transcriptfix2={GURUPO_TRANSCRIPTFIX2}
                  className="rounded-card border border-line bg-surface p-4 md:col-span-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">文字起こし（話者分離）</h3>
                  </div>

                  {selectedDetail.transcriptTurns.length > 0 && (
                    <div className="mt-2 flex gap-1 overflow-x-auto gurupo-hscroll pb-1">
                      {(["すべて", "要点", "商材提案", "アウト", "フィードバック"] as const).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setTranscriptTagFilter(tag)}
                          className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            transcriptTagFilter === tag
                              ? "border-main bg-main text-on-main"
                              : "border-line bg-surface text-sub"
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
                        const isFlash = flashTurn?.idx === idx;
                        return (
                          <div
                            key={isFlash ? `${idx}-${flashTurn.seq}` : idx}
                            ref={(el) => {
                              turnRefs.current[idx] = el;
                            }}
                            className={`rounded-card border p-3.5 text-xs ${
                              isSummaryMatch
                                ? "border-appo/50 bg-appo-soft/80"
                                : isStaff
                                ? "border-line bg-surface"
                                : "border-line bg-main-soft/60"
                            }${isFlash ? " gurupo-quote-flash" : ""}`}
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-badge px-2 py-0.5 text-[11px] font-semibold ${
                                  isStaff
                                    ? "bg-accent text-white"
                                    : "bg-main text-white"
                                }`}
                              >
                                {turn.speaker}
                              </span>
                              {turn.tags.map((tg) => (
                                <span
                                  key={tg}
                                  className={`rounded-full border px-1.5 py-0.5 text-[11px] font-semibold ${
                                    TAG_STYLES[tg] ?? "border-line bg-surface text-sub"
                                  }`}
                                >
                                  {tg}
                                </span>
                              ))}
                            </div>
                            <p className="mt-2 whitespace-pre-line font-medium leading-relaxed text-ink">
                              {quoteIdx >= 0 && quote ? (
                                <>
                                  {turn.text.slice(0, quoteIdx)}
                                  <span className="rounded bg-appo-soft/80 px-1 py-0.5 font-semibold text-appo-text underline decoration-appo-text decoration-2 underline-offset-4">
                                    {quote}
                                  </span>
                                  {turn.text.slice(quoteIdx + quote.length)}
                                </>
                              ) : hasHighlight ? (
                                <span className="underline decoration-main-text/60 decoration-2 underline-offset-4">
                                  {turn.text}
                                </span>
                              ) : (
                                turn.text
                              )}
                            </p>
                            {turn.highlightReason && (
                              <p className="mt-1.5 rounded-badge bg-white/80 px-2 py-1 text-[11px] font-semibold text-main-text">
                                → {turn.highlightReason}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : selectedDetail.transcript || selectedDetail.sourceTranscript ? (
                    // 取り込んだ原文は sourceTranscript にだけ保存する（gurupo-transcriptfix）
                    <p className="mt-2 whitespace-pre-wrap rounded-control bg-surface p-3 text-xs font-medium leading-relaxed text-sub">
                      {selectedDetail.transcript || selectedDetail.sourceTranscript}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs font-medium text-sub">文字起こしデータはありません。</p>
                  )}
                </section>
              </div>
            </div>
          );
        })()}

        {confirmDeleteId === selectedDetail.id && (
          <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="gurupo-toast-pop w-full max-w-sm space-y-4 rounded-sheet border border-line bg-surface p-5 shadow-raised">
              <h3 className="text-base font-semibold">取材記録を削除しますか？</h3>
              <p className="text-xs font-medium text-sub">
                「{selectedDetail.title}」を削除します。この操作は取り消せません。
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDeleteId(null)}
                  className="min-h-[42px] rounded-control border-2 border-line bg-surface text-xs font-semibold"
                >
                  キャンセル
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete(selectedDetail.id)}
                  className="min-h-[42px] rounded-control bg-error text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                >
                  {deleting ? "削除中..." : "削除する"}
                </button>
              </div>
            </div>
          </div>
          </ModalPortal>
        )}

      </div>
    );
  }

  // 3. 取材トップ画面（予定近い順 ＋ 顧客リスト選択 / 店舗名検索 ＋ 日程別一覧）
  const todayYmd = getLocalTodayYmd();

  return (
    <div className="space-y-5">
      {sessionTopBanner}
        {storeFilter && (
          <div className="sticky -top-2 z-20 flex items-center justify-between gap-2 rounded-control border-2 border-line-strong bg-surface px-3 py-2 shadow-card">
            <p className="min-w-0 truncate text-xs font-semibold text-ink">
              店舗：{storeFilter.name.trim() || "この店舗"} の取材記録
            </p>
            {onClearStoreFilter && (
              <button
                type="button"
                onClick={onClearStoreFilter}
                className="min-h-[44px] shrink-0 rounded-badge px-2 text-xs font-semibold text-main-text"
              >
                すべて表示
              </button>
            )}
          </div>
        )}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-ink">取材</h1>
        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-sub">
          予定 {scheduledStores.length}件
        </span>
      </div>
      <ShortcutSetupGuide variant="list" />

      {session.pendingResume && (
        <section
          ref={resumeDialogRef}
          id="gurupo-resume-dialog"
          tabIndex={-1}
          className="scroll-mt-4 space-y-2.5 rounded-card border border-main bg-main-soft p-4 focus:outline-none"
        >
          <p className="text-sm font-semibold text-main-text">途中の取材を再開しますか？</p>
          <p className="text-xs font-semibold text-ink">
            ステップ{session.pendingResume.activeStep}
            {session.pendingResume.sessionStore
              ? `：${session.pendingResume.sessionStore.name}`
              : ""}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => discardResumeInterview()}
              className="min-h-[40px] rounded-control border-2 border-line bg-surface text-xs font-semibold text-sub"
            >
              破棄する
            </button>
            <button
              type="button"
              onClick={() => {
                const id = session.pendingResume?.sessionStore?.id;
                if (id) rememberStartedInterview(id, getLocalTodayYmd(), profile.uid);
                confirmResumeInterview();
              }}
              className="min-h-[40px] rounded-control bg-main text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              再開する
            </button>
          </div>
        </section>
      )}

      {startNoticeText && (
        <p
          role="status"
          className="rounded-card border border-warning/40 bg-warning-soft px-3.5 py-2.5 text-xs font-semibold text-warning-text"
        >
          {startNoticeText}
        </p>
      )}
      {displayStatus && (
        <p className="rounded-card border border-success/40 bg-success-soft px-3.5 py-2.5 text-xs font-semibold text-success-text">
          {displayStatus}
        </p>
      )}
      {displayError && (
        <p className="rounded-card border border-error/40 bg-error-soft px-3.5 py-2.5 text-xs font-semibold text-error-text">
          <span aria-hidden="true" className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-error text-[11px] font-semibold text-white">×</span>
          {displayError}
        </p>
      )}
      {session.pendingResume && session.errorMsg === BLOCKED_START_RESUME_MESSAGE ? (
        <button
          type="button"
          onClick={() => {
            const el = resumeDialogRef.current;
            if (!el) return;
            const reduce =
              typeof window !== "undefined" &&
              window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
            el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
            el.focus({ preventScroll: true });
          }}
          className="min-h-[44px] w-full rounded-control border-2 border-main bg-surface text-xs font-semibold text-main-text active:opacity-80"
        >
          途中の取材の「再開する」へ
        </button>
      ) : null}
      {session.isSessionActive && session.errorMsg === BLOCKED_START_ACTIVE_MESSAGE ? (
        <button
          type="button"
          onClick={() => {
            setSelectedDetailId(null);
            setSessionViewMode("flow");
          }}
          className="min-h-[44px] w-full rounded-control border-2 border-main bg-surface text-xs font-semibold text-main-text active:opacity-80"
        >
          進行中の取材に戻る
        </button>
      ) : null}

      <section className="space-y-3 rounded-card border border-line bg-surface p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="flex items-center gap-1.5 text-base font-semibold text-ink">
              <CalendarClock className="h-4 w-4 text-main-text" />
              <span>新しい取材を始める</span>
            </h2>
            <p className="mt-0.5 text-xs font-medium text-sub">店舗を選んで「取材開始」を押すと、ボイスメモの録音も始まります。</p>
          </div>
          <button
            type="button"
            onClick={() => void reloadAppts()}
            className="min-h-[44px] shrink-0 rounded-control px-2 text-xs font-medium text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            更新
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sub" />
          <input
            type="search"
            value={storeSearch}
            onChange={(e) => setStoreSearch(e.target.value)}
            placeholder="店舗名・住所で検索..."
            className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface pl-9 pr-3 text-sm font-medium text-ink focus:border-main focus:outline-none"
          />
        </div>

        {/* どこから選ぶか：取材予定／登録店舗／Web・SNS・マップ */}
        <div role="tablist" aria-label="店舗の探し方" className="grid grid-cols-3 gap-1 rounded-control bg-surface-2 p-1">
          {([
            { id: "scheduled", label: "取材予定", count: filteredScheduled.length },
            {
              id: "customers",
              label: "登録店舗",
              count: filteredPendingCustomers.length + filteredInterviewedCustomers.length,
            },
            { id: "external", label: "Web検索", count: storeSearch.trim().length >= 2 ? externalCandidates.length : null },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={storeSourceTab === t.id}
              onClick={() => setStoreSourceTab(t.id)}
              className={`flex min-h-[44px] items-center justify-center gap-1 rounded-[10px] px-1 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                storeSourceTab === t.id
                  ? "bg-surface font-semibold text-ink shadow-sm"
                  : "font-medium text-sub active:bg-surface"
              }`}
            >
              <span className="whitespace-nowrap">{t.label}</span>
              {t.count !== null && (
                <span className="tabular-nums text-[11px] text-sub">{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {loadingAppts ? (
          <div className="flex items-center justify-center gap-2 py-4 text-xs font-medium text-sub">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>店舗リストを読み込み中...</span>
          </div>
        ) : filteredScheduled.length === 0 &&
          filteredOtherCustomers.length === 0 &&
          storeSearch.trim().length < 2 ? (
          <div className="space-y-2.5 rounded-control border border-dashed border-line bg-surface p-4 text-center">
            <p className="text-xs font-medium text-sub">
              該当する店舗がありません。店舗名を2文字以上入力するとWeb・SNS・マップからも候補を検索できます。
            </p>
            <button
              type="button"
              onClick={() => {
                // 進行中・再開待ちの取材があるときは始めない（音声を消さない。gurupo-inapprec2）
                if (!startInterviewWithMode(null)) return;
                setSessionViewMode("flow");
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-control bg-main px-4 text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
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
                <p className="rounded-badge bg-warning-soft px-2.5 py-1.5 text-[11px] font-semibold text-warning-text">
                  取材する店舗をタップして選んでください（まだ選ばれていません）
                </p>
              )}
              {hiddenDuplicateCount > 0 && (
                <p className="text-xs font-medium text-sub">
                  同じ店名・住所の重複 {hiddenDuplicateCount} 件をまとめて表示しています
                </p>
              )}
              {storeSourceTab === "scheduled" && (
              <>
              {nextAfterDone && (
                <button
                  type="button"
                  onClick={() => {
                    setChosenExternalCandidate(null);
                    setChosenStoreId(nextAfterDone.id);
                  }}
                  className={`${GURUPO_NEXT_PICK} ${GURUPO_NEXT_PICK2} flex min-h-[44px] w-full flex-col justify-center rounded-control border border-line bg-surface-2 px-3 py-2.5 text-left`}
                >
                  <p className="text-xs font-medium text-sub">取材が終わりました。次の取材先</p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    次は{nextAfterDone.name}
                    {(nextAfterDone.appointmentTime || nextAfterDone.appointmentDate) ? (
                      <span className="ml-1 text-xs font-medium text-sub">
                        （{nextAfterDone.appointmentDate} {nextAfterDone.appointmentTime}）
                      </span>
                    ) : null}
                  </p>
                </button>
              )}
              {interviewPick.started && interviewPick.next && !nextAfterDone && (
                <button
                  type="button"
                  onClick={() => {
                    setChosenExternalCandidate(null);
                    setChosenStoreId(interviewPick.next!.id);
                  }}
                  className={`${GURUPO_NEXT_PICK} ${GURUPO_NEXT_PICK2} flex min-h-[44px] w-full flex-col justify-center rounded-control border border-line bg-surface-2 px-3 py-2.5 text-left`}
                >
                  <p className="text-xs font-medium text-sub">次の取材先</p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    次は{interviewPick.next.name}
                    {(interviewPick.next.appointmentTime || interviewPick.next.appointmentDate) ? (
                      <span className="ml-1 text-xs font-medium text-sub">
                        （{interviewPick.next.appointmentDate} {interviewPick.next.appointmentTime}）
                      </span>
                    ) : null}
                  </p>
                </button>
              )}
              {filteredScheduled.length > 0 && (
                <p className="text-xs font-medium text-main-text">
                  取材予定が近い店舗（{filteredScheduled.length}件）
                </p>
              )}
              {visibleScheduled.length > 0 && (
              <div className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
              {visibleScheduled.map((st) => {
                const selected = st.id === chosenStoreId;
                const isToday = st.appointmentDate === todayYmd;
                const isCurrent = interviewPick.current?.id === st.id;
                const isNext = Boolean(interviewPick.started && interviewPick.next && interviewPick.next.id === st.id);
                const late = isLateAppointment(st.appointmentDate, st.appointmentTime, todayYmd, nowHmTick);
                const doneBefore = interviewedStoreIdSet.has(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { setChosenExternalCandidate(null); setChosenStoreId(st.id); }}
                    aria-pressed={selected}
                    className={`w-full px-3 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                      selected
                        ? "bg-main-soft ring-1 ring-inset ring-main"
                        : "bg-surface active:bg-surface-2"
                    }`}
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        {isCurrent && !searchLower && (
                          <span className="gurupo-type-badge gurupo-nowrap rounded-badge bg-main px-1.5 py-0.5 font-semibold text-on-main">
                            今の取材
                          </span>
                        )}
                        {isNext && !searchLower && (
                          <span className={`${GURUPO_NEXT_PICK} gurupo-type-badge gurupo-nowrap rounded-badge bg-accent px-1.5 py-0.5 font-semibold text-on-accent`}>
                            次の取材先
                          </span>
                        )}
                        {late && isCurrent && (
                          <span className="gurupo-type-badge gurupo-nowrap rounded-badge bg-surface-2 px-1.5 py-0.5 font-semibold text-sub">
                            遅れ
                          </span>
                        )}
                        {isToday && (
                          <span className="gurupo-type-badge gurupo-nowrap rounded-badge bg-surface-2 px-1.5 py-0.5 font-semibold text-ink">
                            本日
                          </span>
                        )}
                        {doneBefore && (
                          <span className="gurupo-type-badge gurupo-nowrap rounded-badge border border-line bg-surface px-1.5 py-0.5 font-semibold text-sub">
                            取材済み
                          </span>
                        )}
                        <span className="text-xs font-semibold text-ink">
                          {st.appointmentDate || "日付未定"} {st.appointmentTime || ""}
                        </span>
                      </div>
                      {st.interviewerName && (
                        <span className="gurupo-nowrap min-w-0 max-w-full truncate text-xs font-medium text-sub">
                          担当：{st.interviewerName}
                        </span>
                      )}
                    </div>
                    <StoreNameLine name={st.name} className="mt-1" />
                    {st.address && (
                      <p className="mt-0.5 truncate text-xs font-medium text-sub">
                        {st.address}
                      </p>
                    )}
                  </button>
                );
              })}
              </div>
              )}
              {!isSearchingStores && filteredScheduled.length > STORE_LIST_INITIAL && (
                <button
                  type="button"
                  onClick={() => setShowAllScheduled((v) => !v)}
                  className="w-full rounded-badge border border-dashed border-line py-2 text-[11px] font-semibold text-main-text"
                >
                  {showAllScheduled
                    ? "閉じる"
                    : `もっと見る（残り${filteredScheduled.length - STORE_LIST_INITIAL}件）`}
                </button>
              )}

              {filteredScheduled.length === 0 && (
                <p className="rounded-control border border-dashed border-line px-3 py-4 text-center text-xs font-medium text-sub">
                  {isSearchingStores ? "取材予定に該当する店舗はありません。" : "取材予定の店舗はありません。「登録店舗」から選べます。"}
                </p>
              )}
              </>
              )}

              {storeSourceTab === "customers" && (
              <>
              {filteredPendingCustomers.length === 0 && filteredInterviewedCustomers.length === 0 && (
                <p className="rounded-control border border-dashed border-line px-3 py-4 text-center text-xs font-medium text-sub">
                  該当する登録店舗はありません。
                </p>
              )}
              {filteredPendingCustomers.length > 0 && (
                <p className="pt-1 text-xs font-medium text-sub">
                  顧客リストから選択（{filteredPendingCustomers.length}件）
                </p>
              )}
              {visiblePendingCustomers.length > 0 && (
              <div className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
              {visiblePendingCustomers.map((st) => {
                const selected = st.id === chosenStoreId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { setChosenExternalCandidate(null); setChosenStoreId(st.id); }}
                    aria-pressed={selected}
                    className={`w-full px-3 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                      selected
                        ? "bg-main-soft ring-1 ring-inset ring-main"
                        : "bg-surface active:bg-surface-2"
                    }`}
                  >
                    <StoreNameLine name={st.name} />
                    {st.address && (
                      <p className="mt-0.5 truncate text-xs font-medium text-sub">
                        {st.address}
                      </p>
                    )}
                  </button>
                );
              })}
              </div>
              )}
              {!isSearchingStores && filteredPendingCustomers.length > STORE_LIST_INITIAL && (
                <button
                  type="button"
                  onClick={() => setShowAllPending((v) => !v)}
                  className="w-full rounded-badge border border-dashed border-line py-2 text-xs font-semibold text-sub"
                >
                  {showAllPending
                    ? "閉じる"
                    : `もっと見る（残り${filteredPendingCustomers.length - STORE_LIST_INITIAL}件）`}
                </button>
              )}

              {filteredInterviewedCustomers.length > 0 && (
                <p className="pt-1 text-xs font-medium text-sub">
                  取材済みの店舗（{filteredInterviewedCustomers.length}件）
                </p>
              )}
              {visibleInterviewedCustomers.length > 0 && (
              <div className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
              {visibleInterviewedCustomers.map((st) => {
                const selected = st.id === chosenStoreId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { setChosenExternalCandidate(null); setChosenStoreId(st.id); }}
                    aria-pressed={selected}
                    className={`w-full px-3 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                      selected
                        ? "bg-main-soft ring-1 ring-inset ring-main"
                        : "bg-surface active:bg-surface-2"
                    }`}
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="gurupo-type-badge gurupo-nowrap rounded-badge border border-line bg-surface-2 px-1.5 py-0.5 font-semibold text-sub">
                        取材済み
                      </span>
                      <StoreNameLine name={st.name} />
                    </div>
                    {st.address && (
                      <p className="mt-0.5 truncate text-xs font-medium text-sub">
                        {st.address}
                      </p>
                    )}
                  </button>
                );
              })}
              </div>
              )}
              {!isSearchingStores && filteredInterviewedCustomers.length > STORE_LIST_INITIAL && (
                <button
                  type="button"
                  onClick={() => setShowAllInterviewed((v) => !v)}
                  className="w-full rounded-badge border border-dashed border-line py-2 text-xs font-semibold text-sub"
                >
                  {showAllInterviewed
                    ? "閉じる"
                    : `もっと見る（残り${filteredInterviewedCustomers.length - STORE_LIST_INITIAL}件）`}
                </button>
              )}

              </>
              )}

              {storeSourceTab === "external" && storeSearch.trim().length < 2 && (
                <p className="rounded-control border border-dashed border-line px-3 py-4 text-center text-xs font-medium text-sub">
                  上の検索欄に店舗名を2文字以上入れると、Web・SNS・マップから候補を探します。
                </p>
              )}
              {storeSourceTab === "external" && storeSearch.trim().length >= 2 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1 text-xs font-medium text-appo-text">
                      <Globe className="h-3.5 w-3.5" />
                      <span>Web・SNS・マップの店舗候補</span>
                    </p>
                    {searchingExternal && (
                      <span className="flex items-center gap-1 text-xs font-medium text-sub">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        検索中...
                      </span>
                    )}
                  </div>

                  {externalCandidates.length > 0 && (
                  <div className="divide-y divide-line overflow-hidden rounded-control border border-line bg-surface">
                  {externalCandidates.map((cand) => {
                    const isPicked = chosenExternalCandidate?.id === cand.id;
                    const badgeClass =
                      cand.sourceType === "sns"
                        ? "bg-listing-soft text-listing-text"
                        : cand.sourceType === "map"
                        ? "bg-success-soft text-success-text"
                        : "bg-appo-soft text-appo-text";
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => {
                          setChosenExternalCandidate(cand);
                          setChosenStoreId("");
                        }}
                        aria-pressed={isPicked}
                        className={`w-full px-3 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                          isPicked
                            ? "bg-main-soft ring-1 ring-inset ring-main"
                            : "bg-surface active:bg-surface-2"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                            {cand.sourceLabel}
                          </span>
                          {cand.url && (
                            <span className="text-xs font-medium text-sub">URL確認済</span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-ink">{cand.name}</p>
                        {cand.address && (
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-sub">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{cand.address}</span>
                          </p>
                        )}
                      </button>
                    );
                  })}
                  </div>
                  )}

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
                    className={`w-full rounded-control border-2 border-dashed p-2.5 text-left text-xs font-semibold ${
                      chosenExternalCandidate?.id === `manual-${storeSearch.trim()}`
                        ? "border-main bg-main-soft text-main-text"
                        : "border-line bg-surface text-sub"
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
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-card bg-main text-sm font-bold text-white shadow-card active:opacity-80 disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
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

        {/* 選んだ店の文字起こしを Claude で解析して取り込む（gurupo-voicememo）。以前のMeet録音で未解析の記録があればそこへ入れる */}
        <div className="space-y-1.5 border-t border-line pt-3">
          <button
            type="button"
            disabled={!chosenStore}
            onClick={() => {
              if (!chosenStore) return;
              const pendingBot = recordings.find(
                (r) =>
                  r.source === "bot" &&
                  r.transcriptPending &&
                  r.ownerUid === profile.uid &&
                  ((chosenStore.id && r.storeId === chosenStore.id) ||
                    (!chosenStore.id && r.storeName === chosenStore.name))
              );
              openClaudeImport({ id: chosenStore.id, name: chosenStore.name }, pendingBot?.id);
            }}
            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 disabled:text-sub"
          >
            <FileText className="h-4 w-4" />
            <span className="truncate">
              {chosenStore ? "この店の文字起こしをClaudeで解析" : "店舗を選ぶと文字起こしを解析できます"}
            </span>
          </button>
          <p className="text-xs font-medium text-sub">
            ボイスメモの文字起こしを貼って、Claudeで要点・商材提案・フィードバックを作ります。
          </p>
        </div>


        {confirmStartStore && (
          <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
            onClick={() => setConfirmStartStore(null)}
          >
            <div
              className="gurupo-toast-pop w-full max-w-sm space-y-3 rounded-card bg-surface p-5 shadow-raised"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm font-semibold text-ink">この店舗で取材を始めますか？</p>
              <div className="rounded-control border-2 border-main bg-main-soft p-3">
                <StoreNameLine name={confirmStartStore.name} />
                {confirmStartStore.address && (
                  <p className="mt-0.5 text-xs font-medium text-sub">{confirmStartStore.address}</p>
                )}
                {(confirmStartStore.appointmentDate || confirmStartStore.appointmentTime) && (
                  <p className="mt-1 text-xs font-medium text-sub">
                    予定：{confirmStartStore.appointmentDate} {confirmStartStore.appointmentTime}
                  </p>
                )}
                {confirmStartStore.interviewerName && (
                  <p className="gurupo-nowrap truncate text-xs font-medium text-sub">
                    担当：{confirmStartStore.interviewerName}
                  </p>
                )}
              </div>
              <p className="text-xs font-medium text-sub">
                取材の分析結果・タスクはこの店舗に紐づきます。開始すると同時にボイスメモの録音が始まります（ぐるポの中では録音しません）。
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmStartStore(null)}
                  className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold text-sub"
                >
                  選び直す
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = confirmStartStore;
                    setConfirmStartStore(null);
                    // 進行中・再開待ちの取材があるときは始めない（音声を消さない。gurupo-inapprec2）
                    // 取材開始と同時にボイスメモの録音を始める（gurupo-vmstart）
                    if (!startInterviewWithMode(target)) return;
                    setSessionViewMode("flow");
                    if (target.id) {
                      rememberStartedInterview(target.id, getLocalTodayYmd(), profile.uid);
                      clearProposedNext(profile.uid);
                      setNextAfterDone(null);
                    }
                  }}
                  className="min-h-[44px] rounded-control bg-main text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                >
                  取材を開始する
                </button>
              </div>
            </div>
          </div>
          </ModalPortal>
        )}
      </section>

      <section ref={recordListRef} className="scroll-mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">取材一覧（日程別）</h2>
          <span className="text-xs font-medium text-sub">
            {filteredRecordings.length}件
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setManusImportStore(storeFilter ? { id: storeFilter.id, name: storeFilter.name } : null);
            setManusImportRecordId(undefined);
            setManusImportOpen(true);
          }}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-card border border-accent/40 bg-surface px-3 text-xs font-semibold text-accent"
        >
          <FileText className="h-4 w-4" />
          <span>Claudeで解析して取り込む</span>
        </button>

        <div className="flex gap-1.5 overflow-x-auto gurupo-hscroll pb-1">
          {(["すべて", "掲載のみ", "再対応", "契約済み"] as const).map((tab) => (
            <button
              key={tab === "すべて" ? tab : `${OUTCOME_SYMBOL[tab]} ${tab}`}
              type="button"
              onClick={() => setOutcomeFilter(tab)}
              className={`min-h-[34px] shrink-0 rounded-full border-2 px-3 text-xs font-semibold ${
                outcomeFilter === tab
                  ? "border-main bg-main text-on-main"
                  : "border-line bg-surface text-sub"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loadingList ? (
          <div className="flex items-center justify-center gap-2 rounded-card border border-line bg-surface py-8 text-xs font-medium text-sub">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>読み込み中...</span>
          </div>
        ) : groupedByDate.length === 0 ? (
          <div className="rounded-card border border-dashed border-line bg-surface p-6 text-center text-xs font-medium text-sub">
            {storeFilter ? "この店舗の取材記録はまだありません。" : "該当する取材記録はありません。"}
          </div>
        ) : (
          <div className="space-y-6">
            {groupedByDate.map(([ymd, items], gi) => (
              <div key={ymd} className="space-y-2.5">
                <p className="flex items-baseline gap-2 text-xs font-semibold text-ink">
                  <span>{formatDateSectionJa(ymd)}</span>
                  <span className="font-medium tabular-nums text-sub">{items.length}件</span>
                </p>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                {items.map((rec, ri) => {
                  const doneCount = rec.tasks.filter((t) => t.done).length;
                  const isUploadingTemp = rec.status === "uploading";
                  const listScore =
                    rec.analysisSource !== "manus" && rec.scoreCard ? rec.scoreCard : null;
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
                      style={gi === 0 ? { animationDelay: `${Math.min(ri * 40, 300)}ms` } : undefined}
                      className={`${gi === 0 ? "gurupo-card-stagger " : ""}flex h-full w-full flex-col rounded-card border border-line bg-surface p-3.5 text-left shadow-sm transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.99] disabled:opacity-90`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink">{rec.title}</p>
                          <p className="mt-0.5 text-xs font-medium text-sub">
                            {formatDateTimeJa(rec.recordedAt)}・担当：{rec.ownerName}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          {rec.outcome && (
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                OUTCOME_BADGE_STYLES[rec.outcome]
                              }`}
                            >
                              {OUTCOME_SYMBOL[rec.outcome]} {rec.outcome}
                            </span>
                          )}
                          {listScore && (
                            <span className="text-xs font-medium tabular-nums text-sub">
                              <span className="text-base font-semibold text-ink">{listScore.totalScore}</span>
                              /{listScore.maxScore}点
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              rec.recordingType === "interview"
                                ? "bg-appo-soft text-appo-text"
                                : "bg-accent text-white"
                            }`}
                          >
                            {rec.recordingType === "interview" ? "インタビュー" : "全体"}
                          </span>
                          {rec.source === "transcript" && (
                            <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                              文字起こし
                            </span>
                          )}
                          {rec.source === "bot" && (
                            <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                              {rec.transcriptPending ? "未解析" : "以前のMeet録音"}
                            </span>
                          )}
                          {rec.analysisSource === "manus" && (
                            <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                              外部解析
                            </span>
                          )}
                          {(rec.status === "processing" || rec.status === "error") && (
                            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-sub">
                              未解析
                            </span>
                          )}
                        {rec.outcome === "再対応" && rec.followUpDate && (
                          <span className="rounded bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning-text">
                            再対応：{rec.followUpDate}
                          </span>
                        )}
                        {rec.tasks.length > 0 && (
                          <span className="rounded bg-appo-soft px-1.5 py-0.5 text-[11px] font-semibold text-appo-text">
                            タスク {doneCount}/{rec.tasks.length}
                          </span>
                        )}
                      </div>
                      {rec.status === "processing" || rec.status === "error" ? (
                        <p className="mt-2 text-xs font-medium text-sub">
                          解析が終わっていません。文字起こしを貼ってClaudeで解析できます。
                        </p>
                      ) : (
                        rec.summaryPoints[0] && (
                          <p className="mt-2 line-clamp-2 text-xs font-medium text-sub">
                            {rec.summaryPoints[0]}
                          </p>
                        )
                      )}
                    </button>
                  );
                })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

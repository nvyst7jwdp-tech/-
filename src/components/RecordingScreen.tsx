import { useEffect, useMemo, useRef, useState } from "react";
import { ModalPortal } from "./ModalPortal";
import { ConfirmDialog } from "./ConfirmDialog";
import { isTestStoreRecord } from "../lib/testStore";

/** 店名でテスト店を見分ける（取材の記録には店名がある） */
const NO_TEST_IDS: ReadonlySet<string> = new Set<string>();
import {
  INTERVIEW_TASK_DAYS,
  deadlineOf,
  deadlineText,
  deadlineTone,
  isEssentialTask,
} from "../lib/taskDeadline";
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
  Store,
  CheckCircle2,
  Camera,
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
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { isFollowUpOverdue, to100 } from "../lib/score100";
import { canFixRecordStore, isStoreMissing } from "../lib/recordStore";
import type { UserProfile } from "../types/gurupo";
import {
  computeFallbackScoreCard,
  deleteRecordingRecord,
  fetchScheduledInterviews,
  getLocalTodayYmd,
  getLocalNowHm,
  setRecordingStore,
  subscribeRecordings,
  updateRecordingTasks,
  type InterviewOutcome,
  type RecordingRecord,
  type ScheduledInterviewStore,
} from "../services/recordingService";
import { fetchStores, type StoreRecord } from "../services/storesService";
import {
  GURUPO_NEXT_PICK,
  GURUPO_NEXT_PICK2,
  clearProposedNext,
  clearStartedInterview,
  isLateAppointment,
  pickUpcomingInterview,
  appointmentTimeMs,
  compareAppointments,
  INTERVIEW_GRACE_MS,
  rememberProposedNext,
  rememberStartedInterview,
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
import { isImportPending } from "../lib/importPending";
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
import { timeLabel } from "../lib/scheduleMerge";
import {
  beginInterviewSessionState,
  BLOCKED_START_ACTIVE_MESSAGE,
  BLOCKED_START_RESUME_MESSAGE,
  cancelInterviewSessionState,
  clearFinishedRecord,
  confirmResumeInterview,
  discardResumeInterview,
  finishBlockReason,
  finishInterviewNonBlocking,
  flushInterviewOutbox,
  getInterviewSessionState,
  refreshInterviewOutboxCount,
  goToInterviewStep,
  hasUnfinishedInterview,
  showAppToast,
  subscribeInterviewSession,
  updateSessionFields,
  type InterviewStep,
} from "../services/interviewSessionStore";
import {
  GURUPO_STOP_SHORTCUT_NAME,
  isAppleMobileDevice,
  isRecordShortcutSetupDone,
  isShortcutGuideForcedOpen,
  subscribeShortcutGuide,
  openGurupoRecordShortcut,
  openGurupoStopShortcut,
} from "../lib/externalRecorder";
import { ShortcutSetupGuide } from "./ShortcutSetupGuide";
import { notifyOffline, useOnline } from "../lib/network";
import { GenreTile } from "./GenreTile";
import {
  SOURCE_SECTION_LABEL,
  buildDisplaySegments,
  findSourceSegments,
  type SourceSection,
} from "../lib/transcriptLink";
import { getGenreIllust } from "../lib/genreMark";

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

/**
 * 取材中の録音の案内。録音はボイスメモだけで行う（gurupo-voicememo）。
 * 台本（トークスクリプト）が最初の画面に入るよう、いつもは1行にたたみ、「くわしく」で開く。
 * ショートカットを開けなかったとき（案内を強く出すとき）だけ自分で開く。
 */
function VoiceMemoGuide({ step }: { step: InterviewStep }) {
  const apple = isAppleMobileDevice();
  const first = step === 1;
  const [open, setOpen] = useState(() => isShortcutGuideForcedOpen());
  useEffect(() => {
    return subscribeShortcutGuide(() => {
      if (isShortcutGuideForcedOpen()) setOpen(true);
    });
  }, []);
  const needsSetup = apple && !isRecordShortcutSetupDone();
  return (
    <section
      data-gurupo-voicememo="gurupo-voicememo"
      className="rounded-card bg-surface shadow-card"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[44px] w-full items-center gap-2 px-3.5 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        <Mic className="h-4 w-4 shrink-0 text-main-text" aria-hidden="true" />
        <span className="min-w-0 flex-1 text-xs font-medium text-ink">
          録音はボイスメモで。ステップ5まで止めない
          {needsSetup && <span className="ml-1.5 rounded-badge bg-warning-soft px-1.5 py-0.5 text-[11px] font-semibold text-warning-text">ショートカット未設定</span>}
        </span>
        <span className="flex shrink-0 items-center gap-0.5 text-xs font-medium text-sub">
          {open ? "たたむ" : "くわしく"}
          <ChevronDown className={`h-3.5 w-3.5 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </span>
      </button>
      {open && (
        <div className="space-y-2 border-t border-line px-3.5 pb-3.5 pt-2.5">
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
          {apple ? <ShortcutSetupGuide variant="session" /> : null}
        </div>
      )}
    </section>
  );
}

/**
 * 取材を完了して保存したあとの、ボイスメモを開いて録音を止める案内（iPhone / iPad のみ）。
 * 保存を終えてから出す。保存の途中でショートカットへ移ると、端末の都合で保存が止まるおそれがあるため。
 * ショートカット「ぐるポ取材停止」でボイスメモを開く。録音は利用者がボイスメモで止め、文字起こしをコピーして戻る。
 */
/** 停止の案内を出したわけ。saved 以外は、取り込みへすぐ進めないので案内を足す */
type StopReason = "saved" | "failed" | "queued" | "nostore";

const STOP_REASON_NOTE: Record<Exclude<StopReason, "saved">, string> = {
  failed: "保存はまだできていません。入力はそのまま残っています。録音を止めてから、取材の画面の「もう一度保存」を押してください。保存できたら Claude の取り込みに進みます。",
  queued: "電波がないため、取材は送信待ちにしました。電波が戻って保存できたら、取材一覧の「取り込み前」の記録から Claude の取り込みに進めます。",
  nostore: "店舗を選ばずに保存したため、取り込みはまだ開いていません。録音を止めて文字起こしをコピーしたら、下の「Claudeで解析して取り込む」から店舗を選んで取り込んでください。",
};

function VoiceMemoStopPrompt({
  onDone,
  reason = "saved",
  onImport,
}: {
  onDone: () => void;
  reason?: StopReason;
  onImport?: () => void;
}) {
  // 取材を保存したあと（保存に失敗したときも）に出す。ボイスメモは自動では開かず、このボタンで開く
  const [asked, setAsked] = useState(false);
  return (
    <section
      data-gurupo-voicememo-stop="gurupo-voicememo-stop"
      className={`${Q_CARD} space-y-2 p-3.5`}
    >
      <QDecor tone="main" icon={Mic} />
      <p className={qPill("main")}>
        <Mic className="h-3.5 w-3.5" />
        <span>ボイスメモで録音を止めてください</span>
      </p>
      <p className="text-xs font-medium text-sub">
        {asked
          ? "ボイスメモを開きました。赤い停止ボタンで録音を止めて、文字起こしをコピーしてから、ぐるポに戻って貼ってください。止めたら、下のボタンでこの案内を閉じます。"
          : "文字起こしを貼る前に、ボイスメモで録音を止めます。下のボタンでショートカット「" + GURUPO_STOP_SHORTCUT_NAME + "」が動き、ボイスメモが開きます。"}
      </p>
      {reason !== "saved" ? (
        <p
          role="status"
          className={`rounded-control px-3 py-2 text-xs font-medium ${
            reason === "failed" ? "bg-error-soft text-error-text" : "bg-warning-soft text-warning-text"
          }`}
        >
          {STOP_REASON_NOTE[reason]}
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => {
          openGurupoStopShortcut();
          setAsked(true);
        }}
        className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control bg-main text-sm font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
      >
        <Mic className="h-4 w-4" />
        <span>{asked ? "もう一度、ボイスメモを開く" : "ボイスメモを開く"}</span>
      </button>
      <button
        type="button"
        onClick={onDone}
        className="min-h-[44px] w-full rounded-control border border-line bg-surface text-sm font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        ボイスメモで録音を止めた
      </button>
      {reason === "nostore" && onImport ? (
        <button
          type="button"
          onClick={onImport}
          className="min-h-[44px] w-full rounded-control border border-line bg-surface text-sm font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          Claudeで解析して取り込む
        </button>
      ) : null}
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
  掲載のみ: "border-listing/30 bg-listing-soft text-listing-text",
  再対応: "border-warning/30 bg-warning-soft text-warning-text",
  契約済み: "border-success/30 bg-success-soft text-success-text",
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


/** 予定の並び順（日付＋時刻）で比べる */
function compareStoreAppt(a: ScheduledInterviewStore, b: ScheduledInterviewStore): number {
  return compareAppointments(
    { id: a.id, appointmentDate: a.appointmentDate, appointmentTime: a.appointmentTime, storeName: a.name },
    { id: b.id, appointmentDate: b.appointmentDate, appointmentTime: b.appointmentTime, storeName: b.name }
  );
}

/** 一覧用の小さな日付の札（月・日・曜日） */
function MiniDate({ date }: { date: string }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  const wd = d ? "日月火水木金土"[d.getDay()] : "";
  return (
    <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-appo-soft text-appo-text">
      <span className="text-[10px] font-semibold leading-none">{m ? `${Number(m[2])}月` : "日付"}</span>
      <span className="text-lg font-bold leading-tight tabular-nums">{m ? Number(m[3]) : "?"}</span>
      <span className="text-[10px] font-medium leading-none">{wd}</span>
    </span>
  );
}

/** カレンダーのような日付の札（月・日・曜日・時刻） */
function DateTile({ date, time }: { date: string; time: string }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  const wd = d ? "日月火水木金土"[d.getDay()] : "";
  return (
    <span className="flex w-20 shrink-0 flex-col items-center overflow-hidden rounded-2xl bg-main-soft text-center">
      <span className="w-full bg-main py-0.5 text-[11px] font-semibold text-white">{m ? `${Number(m[2])}月` : "日付"}</span>
      <span className="pt-1 text-3xl font-bold leading-none tabular-nums text-main-text">{m ? Number(m[3]) : "?"}</span>
      <span className="text-[11px] font-medium text-main-text">{wd ? `${wd}曜` : "未定"}</span>
      <span className="mb-1.5 mt-0.5 rounded-full bg-surface px-2 text-xs font-semibold tabular-nums text-ink">{time || "--:--"}</span>
    </span>
  );
}

/** 取材一覧のカード左の札：結果ごとの色とアイコン */
const OUTCOME_LOOK: Record<InterviewOutcome, { tile: string; Icon: typeof Mic }> = {
  契約済み: { tile: "bg-contract-soft text-contract-text", Icon: CheckCircle2 },
  再対応: { tile: "bg-warning-soft text-warning-text", Icon: Clock },
  掲載のみ: { tile: "bg-listing-soft text-listing-text", Icon: FileText },
};

/** 点数の円形ゲージ。70点以上は緑、50〜69点は黄、49点以下は赤。0 から伸びる（gurupo-ring-draw） */
function ScoreRing({ score, max, size = 48 }: { score: number; max: number; size?: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (score / max) * 100)) : 0;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const color = pct >= 70 ? "#10B981" : pct >= 50 ? "#F59E0B" : "#EF4444";
  const c = size / 2;
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--color-line, #E7E0D4)" strokeWidth={stroke} />
        <circle
          className="gurupo-ring-draw"
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - pct / 100)}
          transform={`rotate(-90 ${c} ${c})`}
          style={{ ["--ring-len" as string]: `${len}` }}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-sm font-semibold tabular-nums text-ink">{to100(score, max)}</span>
        <span className="mt-0.5 text-[9px] font-medium tabular-nums text-sub">/100</span>
      </span>
    </span>
  );
}

/** 取材一覧のカードの種類・出どころの1行（「インタビュー・文字起こし・Claudeで取り込み済み」など） */
function recordKindLine(rec: Pick<RecordingRecord, "recordingType" | "source" | "analysisSource">): string {
  const parts = [rec.recordingType === "interview" ? "インタビュー" : "全体"];
  if (rec.source === "transcript") parts.push("文字起こし");
  if (rec.source === "bot") parts.push("以前のMeet録音");
  if (rec.analysisSource === "manus") parts.push("Claudeで取り込み済み");
  return parts.join("・");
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
  return <p className={`break-words text-sm font-semibold text-ink ${className}`}>{name}</p>;
}

export function RecordingScreen({
  profile,
  presetStoreId,
  storeFilter,
  onClearStoreFilter,
  startNotice,
  onStartNoticeShown,
  openList,
  openRecordId,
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
  /** ホームの「取材の取り込みが残っています」から来たとき、取材一覧を開く */
  openList?: boolean;
  /** ホームの「取り込みが残っています」で店を押して来たとき、その記録の詳しい画面を開く */
  openRecordId?: string;
}) {
  const [session, setSession] = useState(getInterviewSessionState);
  const [recordings, setRecordings] = useState<RecordingRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(openRecordId ?? null);
  // 店舗未設定の記録で選び直す店（詳しい画面だけで使う）
  const [fixStoreId, setFixStoreId] = useState("");
  const [fixingStore, setFixingStore] = useState(false);
  const [manusImportOpen, setManusImportOpen] = useState(false);
  // 取材を完了して保存したあと、ボイスメモの録音を止めたと確かめるまで出す案内（iPhone / iPad のみ）
  const [stopPromptOpen, setStopPromptOpen] = useState(false);
  const [stopReason, setStopReason] = useState<StopReason>("saved");
  const online = useOnline();
  // 送信待ちの件数を数え直す（送るのは App が、開いたときと電波が戻ったときに行う）
  useEffect(() => {
    refreshInterviewOutboxCount(profile.uid);
  }, [profile.uid]);
  // 「中断して戻る」「破棄する」の確認（取り消せないので、押す前に確かめる）
  const [confirmKind, setConfirmKind] = useState<"cancel" | "discard" | null>(null);
  const [manusImportStore, setManusImportStore] = useState<{ id: string; name: string } | null>(null);
  const [manusImportRecordId, setManusImportRecordId] = useState<string | undefined>();
  /** Claude の取り込み画面を開く（店舗と取り込み先の記録が分かっていれば選択済みにする） */
  const openClaudeImport = (store: { id: string; name: string } | null, recordId?: string) => {
    setManusImportStore(store && store.name ? store : null);
    setManusImportRecordId(store && store.name ? recordId : undefined);
    setManusImportOpen(true);
  };
  const [detailTab, setDetailTab] = useState<DetailAnalysisTab>("summary");
  // 解析結果の項目を押したら、その元になった会話に印を付ける（gurupo-srclink）
  const [activeSource, setActiveSource] = useState<{ section: SourceSection; index: number } | null>(null);
  // スマホ（iPad より狭い画面）は、まとめと文字起こしを切り替えて見る
  const [detailMobileView, setDetailMobileView] = useState<"analysis" | "transcript">("analysis");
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
  /** 取材タブの切り替え：取材予定（次の1件）／取材一覧 */
  const [storeSourceTab, setStoreSourceTab] = useState<"scheduled" | "records">(
    storeFilter || openList ? "records" : "scheduled"
  );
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
    // 保存できた（または送信待ちにした）あとで、次の店の提案と予定の読み直しをする
    if (finishedRecord.storeId) proposeNextAfter(finishedRecord.storeId);
    void reloadAppts();
    // ボイスメモは自動では開かず、案内のボタンで開く。送信待ち・店のない記録は、取り込みの案内も足す
    const reason: StopReason = finishedRecord.queued ? "queued" : !finishedRecord.storeName ? "nostore" : "saved";
    setStopReason(reason);
    if (isAppleMobileDevice()) setStopPromptOpen(true);
    else if (reason === "queued") setLocalStatus("送信待ちにしました。保存できたら、取材一覧の「取り込み前」の記録から Claude の取り込みに進めます。");
    else if (reason === "nostore") setLocalStatus("店舗を選ばずに保存しました。「Claudeで解析して取り込む」から店舗を選んで取り込んでください。");
    // 送信待ち（まだ保存されていない）や店のない記録は、取り込みを開かない
    if (finishedRecord.queued || !finishedRecord.storeName) return;
    setSelectedDetailId(null);
    setManusImportStore({ id: finishedRecord.storeId, name: finishedRecord.storeName });
    setManusImportRecordId(finishedRecord.recordId);
    setManusImportOpen(true);
  }, [finishedRecord]);

  // 保存に失敗したときも、ボイスメモの録音を止める案内を出す（入力は残り、「もう一度保存」で続ける）
  const saveFailedNow = session.saveFailed;
  useEffect(() => {
    if (!saveFailedNow || !isAppleMobileDevice()) return;
    setStopReason("failed");
    setStopPromptOpen(true);
  }, [saveFailedNow]);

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
      if (s.status === "掲載のみ" || s.status === "再訪問" || s.status === "失注" || s.status === "契約済み") {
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
  // 「予定◯件」と「取材予定」のタブは同じ数（重なりをまとめた取材予定の件数。検索ではしぼらない）
  const scheduledCount = useMemo(
    () => dedupedStoreList.items.filter((s) => scheduledIdSet.has(s.id)).length,
    [dedupedStoreList, scheduledIdSet]
  );
  const filteredOtherCustomers = useMemo(
    () =>
      dedupedStoreList.items.filter((s) => !scheduledIdSet.has(s.id) && matchesStoreSearch(s)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dedupedStoreList, scheduledIdSet, searchLower]
  );
  // 取材予定の下に出す登録店舗の候補。まだ取材していない店を先に、取材済みは最近の順で後ろに
  const customerCandidates = useMemo(() => {
    const lastDate = (st: ScheduledInterviewStore) =>
      customerStores.find((c) => c.id === st.id)?.lastInterviewDate || st.appointmentDate || "";
    const pending = filteredOtherCustomers.filter((st) => !interviewedStoreIdSet.has(st.id));
    const done = filteredOtherCustomers
      .filter((st) => interviewedStoreIdSet.has(st.id))
      .sort((a, b) => {
        const da = lastDate(a);
        const db = lastDate(b);
        if (da !== db) return db.localeCompare(da);
        return a.name.localeCompare(b.name, "ja");
      });
    return [...pending, ...done];
  }, [filteredOtherCustomers, interviewedStoreIdSet, customerStores]);
  // 登録店舗のジャンル（店舗タブと同じ目印を札に出す）
  const genreByStoreId = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of customerStores) if (c.genre) m.set(c.id, c.genre);
    return m;
  }, [customerStores]);
  const CANDIDATE_INITIAL = 6;
  const CANDIDATE_INITIAL_WIDE = 12;
  const [showAllCandidates, setShowAllCandidates] = useState(false);
  const [confirmStartStore, setConfirmStartStore] = useState<ScheduledInterviewStore | null>(null);
  const resumeDialogRef = useRef<HTMLElement>(null);
  const isSearchingStores = searchLower.length > 0;

  const startedStoreId =
    (session.isSessionActive && session.sessionStore?.id) ||
    readStartedInterviewId(getLocalTodayYmd(), profile.uid) ||
    "";
  // 先頭に出す取材予定（gurupo-next-pick5）。予定時刻から20分を過ぎたら、取材開始を押していなくても次の予定へ進む。
  // 取材を始めた店は除き、残りでいちばん早い予定を「次の取材先」にする。
  const toPickable = (s: ScheduledInterviewStore) => ({
    id: s.id,
    appointmentDate: s.appointmentDate,
    appointmentTime: s.appointmentTime,
    storeName: s.name,
  });
  const interviewPick = pickUpcomingInterview(scheduledStores, toPickable, {
    nowMs: nowTick,
    startedId: startedStoreId,
  });
  const nowHmTick = getLocalNowHm(new Date(nowTick));

  /** 取材を終えたら、ホームの「次は」に出す店を同じ決め方で覚えておく */
  const proposeNextAfter = (finishedStoreId: string) => {
    const remaining = scheduledStores.filter((s) => s.id !== finishedStoreId);
    const nextStore = pickUpcomingInterview(remaining, toPickable, { nowMs: Date.now() }).hero;
    if (nextStore) rememberProposedNext(nextStore.id, getLocalTodayYmd(), profile.uid);
    else clearProposedNext(profile.uid);
    clearStartedInterview(profile.uid);
  };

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

  // ホームの「取材を始める」から店舗付きで来たら、読み込み後に一度だけ「取材を始めますか？」を出す
  const presetConfirmShownRef = useRef(false);
  useEffect(() => {
    if (!presetStoreId || presetConfirmShownRef.current || loadingAppts) return;
    presetConfirmShownRef.current = true;
    if (chosenStore && !hasUnfinishedInterview()) setConfirmStartStore(chosenStore);
  }, [presetStoreId, loadingAppts, chosenStore]);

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
    setStoreSourceTab("records");
    window.setTimeout(() => recordListRef.current?.scrollIntoView({ block: "start" }), 0);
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

  const stopPrompt = stopPromptOpen ? (
    <VoiceMemoStopPrompt
      reason={stopReason}
      onDone={() => {
        setStopPromptOpen(false);
        setStopReason("saved");
      }}
      onImport={() => {
        setStopPromptOpen(false);
        setStopReason("saved");
        setSelectedDetailId(null);
        openClaudeImport(null);
      }}
    />
  ) : null;

  if (manusImportOpen) {
    return (
      <div className="space-y-3">
        {stopPrompt}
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
      </div>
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

  const resumeDraft = session.pendingResume;
  const confirmDialog =
    confirmKind === "cancel" ? (
      <ConfirmDialog
        title="取材を中断しますか？"
        cancelLabel="取材を続ける"
        confirmLabel="中断する"
        danger
        onCancel={() => setConfirmKind(null)}
        onConfirm={() => {
          setConfirmKind(null);
          // 保存中は中断しない（保存の id が消えて記録が2件になるのを防ぐ）
          if (!session.finishInProgress) cancelInterviewSessionState();
        }}
      >
        <p>
          {session.sessionStore ? `「${session.sessionStore.name}」の` : ""}
          取材を保存せずに終わります。ここまでのチェックと選んだ結果は残りません。
        </p>
        <p>ボイスメモの録音は止まりません。録音を止めるときはボイスメモで止めてください。</p>
      </ConfirmDialog>
    ) : confirmKind === "discard" ? (
      <ConfirmDialog
        title="途中の取材を破棄しますか？"
        cancelLabel="残す"
        confirmLabel="破棄する"
        danger
        onCancel={() => setConfirmKind(null)}
        onConfirm={() => {
          setConfirmKind(null);
          discardResumeInterview();
        }}
      >
        <p>
          {resumeDraft?.sessionStore ? `「${resumeDraft.sessionStore.name}」の` : ""}
          途中の取材（ステップ{resumeDraft?.activeStep ?? 1}まで）を消します。元に戻せません。
        </p>
      </ConfirmDialog>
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
        {confirmDialog}
        {/* 取材中のバー（白地）：脈動する赤い点・店名・経過時間（録音そのものはボイスメモで行う） */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 rounded-card bg-surface px-4 py-3 text-ink shadow-card">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-error-text">
                <span aria-hidden="true" className="gurupo-rec-pulse h-2 w-2 rounded-full bg-red-500" />
                <span>取材中（ボイスメモで録音）</span>
              </p>
              <h1 className="line-clamp-2 break-words text-base font-semibold leading-snug">
                {st ? st.name : "取材セッション"}
              </h1>
            </div>
            <div
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-error-soft px-3 py-1.5 text-error-text"
              aria-label={`経過時間 ${elapsedText}`}
            >
              <Clock className="h-4 w-4" />
              <span className="font-mono text-lg font-semibold tabular-nums">{elapsedText}</span>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setConfirmKind("cancel")}
              disabled={session.finishInProgress}
              data-gurupo-transcriptfix3={GURUPO_TRANSCRIPTFIX3}
              className="min-h-[44px] rounded-control border border-line bg-surface px-3 text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:bg-surface"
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
          <section className={`${Q_CARD} space-y-3 p-4`}>
            <QDecor tone="main" icon={Store} />
            <h2 className={qPill("main")}>
              <Store className="h-3.5 w-3.5" />
              <span>1. ぐるポについて</span>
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
          <section className={`${Q_CARD} space-y-3 p-4`}>
            <QDecor tone="appo" icon={Camera} />
            <h2 className={qPill("appo")}>
              <Camera className="h-3.5 w-3.5" />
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
          <section className={`${Q_CARD} space-y-3 p-4`}>
            <QDecor tone="accent" icon={MessageSquareText} />
            <div className="flex items-center justify-between">
              <h2 className={qPill("accent")}>
                <MessageSquareText className="h-3.5 w-3.5" />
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
          <section className={`${Q_CARD} space-y-3 p-4`}>
            <QDecor tone="listing" icon={FileText} />
            <h2 className={qPill("listing")}>
              <FileText className="h-3.5 w-3.5" />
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
          <section className={`${Q_CARD} space-y-4 p-4`}>
            <QDecor tone="contract" icon={CheckCircle2} />
            <h2 className={qPill("contract")}>
              <CheckCircle2 className="h-3.5 w-3.5" />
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

            {!session.sessionStore?.id && (
              <label className="block space-y-1.5 rounded-card bg-error-soft p-3.5">
                <span className="block text-xs font-semibold text-error-text">取材した店舗を選んでください（必須）</span>
                <select
                  aria-label="取材した店舗"
                  value=""
                  onChange={(e) => {
                    const picked = [...scheduledStores, ...otherCustomerStores].find((x) => x.id === e.target.value);
                    if (picked) updateSessionFields({ sessionStore: picked, errorMsg: "" });
                  }}
                  className="min-h-[46px] w-full rounded-control border border-line bg-surface px-3 text-sm font-medium text-ink"
                >
                  <option value="" disabled>
                    店舗を選ぶ
                  </option>
                  {scheduledStores.length > 0 && (
                    <optgroup label="取材の予定">
                      {scheduledStores.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {otherCustomerStores.length > 0 && (
                    <optgroup label="ほかの顧客">
                      {otherCustomerStores.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </label>
            )}
            {!session.saveFailed && !session.finishInProgress && finishBlockReason(session) && (
              <p role="status" className="rounded-control bg-surface-2 px-3 py-2 text-xs font-medium text-sub">
                {finishBlockReason(session)}
              </p>
            )}
            {session.saveFailed && session.errorMsg && (
              <p role="alert" className="rounded-control bg-error-soft px-3 py-2 text-xs font-medium text-error-text">
                {session.errorMsg}
              </p>
            )}
            {/* 保存に失敗しても、ボイスメモの録音を止める案内はここに出す（iPhone / iPad） */}
            {stopPrompt}
            {session.finishInProgress && (
              <p role="status" className="rounded-control bg-surface-2 px-3 py-2 text-xs font-medium text-sub">
                保存しています。終わるまでこの画面のままお待ちください。
              </p>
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
                disabled={session.finishInProgress || Boolean(finishBlockReason(session))}
                onClick={() => {
                  // 二重タップの2回目は無視する（記録が2件できるのを防ぐ。gurupo-inapprec2）
                  // 保存できたかは finishedRecord で受ける（ボイスメモはそのあとの案内のボタンで開く）
                  finishInterviewNonBlocking(profile);
                }}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-control bg-success text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] disabled:opacity-60"
              >
                <span>
                  {session.finishInProgress
                    ? "保存しています…"
                    : session.saveFailed
                      ? "もう一度保存"
                      : "取材を完了して保存"}
                </span>
              </button>
            </div>
          </section>
        )}
        </div>

        {/* 親指の届く下側の操作バー：経過時間と前へ・次へ（画面下に貼り付く。fixed ではなく sticky） */}
        <div className="sticky bottom-0 z-20 -mx-1 flex items-center gap-2 rounded-card border border-line bg-surface px-3 py-2 shadow-raised">
          <div className="flex min-w-0 flex-1 items-center gap-2" aria-label={`経過時間 ${elapsedText}`}>
            <span aria-hidden="true" className="gurupo-rec-pulse h-2 w-2 shrink-0 rounded-full bg-red-500" />
            <span className="font-mono text-base font-semibold tabular-nums text-ink">{elapsedText}</span>
            <span className="truncate text-[11px] font-medium text-sub">ステップ{step}/5</span>
          </div>
          {step > 1 && (
            <button
              type="button"
              onClick={() => goToInterviewStep((step - 1) as InterviewStep)}
              className="min-h-[44px] shrink-0 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              前へ
            </button>
          )}
          {step < 5 ? (
            <button
              type="button"
              onClick={() => goToInterviewStep((step + 1) as InterviewStep)}
              className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-control bg-main px-4 text-xs font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              <span>次へ</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="shrink-0 text-[11px] font-medium text-sub">最後のステップ</span>
          )}
        </div>
      </div>
    );
  }

  // 2. 取材詳細画面（音声再生 ＋ 文字起こし ＋ 横切替5タブ）
  if (selectedDetail) {
    // 取材のあと必ずやることだけを出す（元の番号は、元になった会話を見るのに使うので残す）
    const essentialTasks = selectedDetail.tasks
      .map((task, tIdx) => ({ task, tIdx }))
      .filter(({ task }) => isEssentialTask(task.text));
    const doneCount = essentialTasks.filter(({ task }) => task.done).length;
    const taskDeadline = deadlineOf(selectedDetail.recordedAt, INTERVIEW_TASK_DAYS);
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

        <section className={`${Q_CARD} p-4`}>
          <QDecor tone="main" icon={FileText} />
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

          {isStoreMissing(selectedDetail) && (
            <div className="mt-3 space-y-2 rounded-control bg-error-soft p-3">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-error-text">
                <Store className="h-4 w-4" />
                店舗未設定
              </p>
              {canFixRecordStore(selectedDetail, profile) ? (
                <>
                  <p className="text-xs font-medium text-error-text">
                    この記録には店が入っていません。取材した店を選ぶと、この記録に店を付けます（まとめや文字起こしは変えません）。
                  </p>
                  <label htmlFor="fix-record-store" className="sr-only">取材した店舗</label>
                  <select
                    id="fix-record-store"
                    value={fixStoreId}
                    onChange={(e) => setFixStoreId(e.target.value)}
                    className="min-h-[44px] w-full rounded-control border border-line bg-surface px-3 text-sm text-ink"
                  >
                    <option value="">店舗を選んでください</option>
                    {scheduledStores.length > 0 && (
                      <optgroup label="取材の予定">
                        {scheduledStores.map((st) => (
                          <option key={st.id} value={st.id}>{st.name}</option>
                        ))}
                      </optgroup>
                    )}
                    {otherCustomerStores.length > 0 && (
                      <optgroup label="ほかの顧客">
                        {otherCustomerStores.map((st) => (
                          <option key={st.id} value={st.id}>{st.name}</option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <button
                    type="button"
                    disabled={!fixStoreId || fixingStore}
                    onClick={async () => {
                      const picked = [...scheduledStores, ...otherCustomerStores].find((st) => st.id === fixStoreId);
                      if (!picked) return;
                      setFixingStore(true);
                      try {
                        await setRecordingStore({ id: selectedDetail.id, title: selectedDetail.title }, { id: picked.id, name: picked.name });
                        setFixStoreId("");
                        showAppToast(`この記録を「${picked.name}」の取材にしました`);
                      } catch (err) {
                        setLocalError(err instanceof Error ? err.message : "店を付けられませんでした。");
                      } finally {
                        setFixingStore(false);
                      }
                    }}
                    className="min-h-[44px] w-full rounded-control bg-main text-sm font-semibold text-white disabled:bg-surface-2 disabled:text-sub motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                  >
                    {fixingStore ? "保存しています…" : "この店の取材にする"}
                  </button>
                </>
              ) : (
                <p className="text-xs font-medium text-error-text">記録した人かリーダーが、店を選び直せます。</p>
              )}
            </div>
          )}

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
            isFollowUpOverdue(selectedDetail, getLocalTodayYmd()) ? (
              <p className="mt-2 flex flex-wrap items-center gap-1.5 rounded-control bg-error-soft px-3 py-1.5 text-xs font-semibold text-error-text">
                <span className="rounded-badge bg-surface px-1.5 py-0.5 text-[12px]">期限切れ</span>
                再対応の日を過ぎています：{selectedDetail.followUpDate} {selectedDetail.followUpTime || ""}
              </p>
            ) : (
              <p className="mt-2 rounded-control bg-warning-soft px-3 py-1.5 text-xs font-semibold text-warning-text">
                再対応予定：{selectedDetail.followUpDate} {selectedDetail.followUpTime || ""}
              </p>
            )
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
          // 文字起こしを会話のまとまりにする（話し手ごと。話し手が無い記録は文の区切りで）（gurupo-srclink）
          const { segments, hasSpeakers } = buildDisplaySegments({
            turns: selectedDetail.transcriptTurns,
            transcript: selectedDetail.transcript || selectedDetail.sourceTranscript || "",
          });
          const fb = selectedDetail.feedback;
          const itemTextOf = (section: SourceSection, index: number): string => {
            if (section === "summary") return selectedDetail.summaryPoints[index] ?? "";
            if (section === "out") return selectedDetail.outPoints[index] ?? "";
            if (section === "task") return selectedDetail.tasks[index]?.text ?? "";
            if (section === "good") return fb?.goodPoints[index] ?? "";
            if (section === "improve") return fb?.improvements[index] ?? "";
            if (section === "next") return fb?.nextAdvices?.[index] ?? fb?.nextAdvice ?? "";
            const pr = selectedDetail.productProposals[index];
            return pr ? [pr.productName, ...(pr.evidences ?? []), pr.evidence].filter(Boolean).join(" ") : "";
          };
          const matchOf = (section: SourceSection, index: number) =>
            findSourceSegments({
              section,
              index,
              itemText: itemTextOf(section, index),
              refs: selectedDetail.sourceRefs,
              segments,
            });
          const activeMatch = activeSource ? matchOf(activeSource.section, activeSource.index) : null;
          const markedSet = new Set(activeMatch?.turns ?? []);
          const activeLabel = activeSource
            ? `${SOURCE_SECTION_LABEL[activeSource.section]}${activeSource.index + 1}`
            : "";
          const isActive = (section: SourceSection, index: number) =>
            activeSource?.section === section && activeSource.index === index;
          const scrollToMarked = (turns: number[]) => {
            if (turns.length === 0) return;
            window.setTimeout(() => {
              const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
              turnRefs.current[turns[0]]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
              setFlashTurn({ idx: turns[0], seq: Date.now() });
            }, 80);
          };
          /** 項目を押したら、元になった会話に印を付けて見せる。スマホは文字起こしに切り替える */
          const showSource = (section: SourceSection, index: number) => {
            setActiveSource({ section, index });
            if (!window.matchMedia?.("(min-width: 768px)").matches) setDetailMobileView("transcript");
            scrollToMarked(matchOf(section, index).turns);
          };
          const canReanalyze =
            selectedDetail.ownerUid === profile.uid && Boolean(selectedDetail.storeName);
          const openReanalyze = () => {
            setManusImportStore({ id: selectedDetail.storeId ?? "", name: selectedDetail.storeName ?? "" });
            setManusImportRecordId(selectedDetail.id);
            setManusImportOpen(true);
          };
          /** 項目の右に付ける「会話」の目印 */
          const sourceHint = (
            <MessageSquareText aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-line-strong" />
          );

          return (
            <div id="analysis-result-anchor" className="scroll-mt-24 space-y-4">
              {/* 取り込み前で採点のない記録は、仮の点数を出さずに「未解析」とだけ出す */}
              {selectedDetail.scoreCard == null && isImportPending(selectedDetail) && (
                <section className={`${Q_CARD} p-4`} aria-label="取材パフォーマンス採点">
                  <p className={qPill("accent")}>取材パフォーマンス採点</p>
                  <p className="mt-2 flex items-center gap-2">
                    <span className="shrink-0 whitespace-nowrap rounded-badge bg-surface-2 px-2 py-0.5 text-[13px] font-semibold text-sub">未解析</span>
                    <span className="text-xs font-medium text-sub">文字起こしを Claude で解析して取り込むと、採点が出ます。</span>
                  </p>
                </section>
              )}
              {/* 取材採点カード（Claude で取り込んだ記録は、Claude が採点したときだけ出す） */}
              {(selectedDetail.analysisSource !== "manus" || selectedDetail.scoreCard) &&
                !(selectedDetail.scoreCard == null && isImportPending(selectedDetail)) && (
              <section className={`${Q_CARD} p-4`}>
                <QDecor tone="accent" icon={ListChecks} />
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className={qPill("accent")}>取材パフォーマンス採点</p>
                    {SCORE_SCHEME_BADGE[getScoreScheme(score)] && (
                      <p className="mt-0.5 inline-block rounded-badge bg-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-sub">
                        {SCORE_SCHEME_BADGE[getScoreScheme(score)]}
                      </p>
                    )}
                    <p className="mt-1 flex items-baseline gap-1 tabular-nums text-ink">
                      <span className="text-4xl font-bold leading-none">{to100(score.totalScore, score.maxScore)}</span>
                      <span className="text-sm font-medium text-sub">/ 100点</span>
                    </p>
                    <div className="mt-2 h-2 w-40 max-w-full overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="gurupo-bar-grow h-full rounded-full bg-main"
                        style={{ width: `${scorePercent(score)}%` }}
                      />
                    </div>
                    {score.maxScore !== 100 && (
                      <p className="mt-1 text-[11px] font-medium tabular-nums text-sub">
                        100点満点に直した点（採点の元の点 {score.totalScore}/{score.maxScore}）
                      </p>
                    )}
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

              {/* スマホは「まとめ」と「文字起こし」を切り替える（iPad 以上は左右に並べる）（gurupo-srclink） */}
              {/* 後ろの項目が透けないよう、地の色の帯で覆う */}
              <div className="sticky top-0 z-10 -mx-3 -mt-2 bg-canvas px-3 pb-2 pt-2 md:hidden">
              <div role="tablist" aria-label="表示の切り替え" className="grid grid-cols-2 gap-1 rounded-full bg-surface-2 p-1">
                {([
                  ["analysis", "まとめ"],
                  ["transcript", "文字起こし"],
                ] as const).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={detailMobileView === id}
                    onClick={() => {
                      setDetailMobileView(id);
                      if (id === "transcript" && activeMatch) scrollToMarked(activeMatch.turns);
                    }}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                      detailMobileView === id ? "bg-surface font-semibold text-ink shadow-card" : "font-medium text-sub"
                    }`}
                  >
                    {id === "transcript" ? <MessageSquareText className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              </div>

              {/* iPad横画面・デスクトップでは左右2カラム表示 */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start">
                <div className={`space-y-4 md:col-span-7 ${detailMobileView === "transcript" ? "hidden md:block" : ""}`}>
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

                  <p className="px-1 text-[11px] font-medium text-sub">
                    項目を押すと、元になった会話に印が付きます。
                  </p>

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
                            const isLinked = isActive("summary", idx);
                            return (
                              <li key={idx}>
                                <button
                                  type="button"
                                  aria-pressed={isLinked}
                                  onClick={() => showSource("summary", idx)}
                                  className={`flex min-h-[44px] w-full items-start gap-2.5 px-3 py-2.5 text-left text-xs font-medium leading-relaxed transition-none [-webkit-tap-highlight-color:transparent] ${
                                    isLinked
                                      ? "bg-warning-soft text-ink"
                                      : "text-ink active:bg-surface-2"
                                  }`}
                                >
                                  <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${
                                      isLinked ? "bg-warning" : "bg-accent"
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  <span className="min-w-0 flex-1 whitespace-pre-line">{pt}</span>
                                  {sourceHint}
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
                                <button
                                  type="button"
                                  aria-pressed={isActive("proposal", idx)}
                                  onClick={() => showSource("proposal", idx)}
                                  className={`flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border px-3 text-[11px] font-medium transition-none [-webkit-tap-highlight-color:transparent] ${
                                    isActive("proposal", idx)
                                      ? "border-warning bg-warning-soft text-warning-text"
                                      : "border-line bg-surface text-sub active:bg-surface-2"
                                  }`}
                                >
                                  <MessageSquareText className="h-3.5 w-3.5" />
                                  <span>元の会話</span>
                                </button>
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
                              {pr.pitch && (
                                <div className="rounded-badge bg-white/80 p-2.5">
                                  <p className="flex items-center gap-1 text-xs font-medium text-accent-text">
                                    <MessageSquareText className="h-3.5 w-3.5" />
                                    次に会ったときの切り出し方
                                  </p>
                                  <p className="mt-0.5 whitespace-pre-line font-medium leading-relaxed text-ink">
                                    {pr.pitch}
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
                        {essentialTasks.length > 0 && (
                          <span className="flex flex-wrap items-center justify-end gap-1">
                            {taskDeadline && doneCount < essentialTasks.length && (
                              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${deadlineTone(taskDeadline)}`}>
                                {deadlineText(taskDeadline)}
                              </span>
                            )}
                            <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-sub">
                              {doneCount} / {essentialTasks.length} 完了
                            </span>
                          </span>
                        )}
                      </div>
                      {essentialTasks.length > 0 ? (
                        <div className="mt-2 divide-y divide-line">
                          {essentialTasks.map(({ task, tIdx }) => (
                            <div key={task.id} className="flex items-stretch gap-1 py-1">
                            <button
                              type="button"
                              aria-pressed={task.done}
                              onClick={() => void toggleTaskDone(selectedDetail, task.id)}
                              className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-control px-2 py-2.5 text-left text-xs font-medium transition-none [-webkit-tap-highlight-color:transparent] ${
                                task.done
                                  ? "text-sub line-through active:bg-surface-2"
                                  : "text-ink active:bg-surface-2"
                              }`}
                            >
                              <CheckSquare
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                  task.done ? "text-success" : "text-sub"
                                }`}
                              />
                              <span className="leading-relaxed">{task.text}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`タスク${tIdx + 1}の元になった会話を見る`}
                              aria-pressed={isActive("task", tIdx)}
                              onClick={() => showSource("task", tIdx)}
                              className={`flex min-h-[44px] w-11 shrink-0 items-center justify-center rounded-control transition-none [-webkit-tap-highlight-color:transparent] ${
                                isActive("task", tIdx)
                                  ? "bg-warning-soft text-warning-text"
                                  : "text-sub active:bg-surface-2"
                              }`}
                            >
                              <MessageSquareText className="h-4 w-4" />
                            </button>
                            </div>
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
                            <li key={idx}>
                              <button
                                type="button"
                                aria-pressed={isActive("out", idx)}
                                onClick={() => showSource("out", idx)}
                                className={`flex min-h-[44px] w-full items-start gap-2 rounded-control border px-3 py-2.5 text-left text-xs font-semibold leading-relaxed text-error-text transition-none [-webkit-tap-highlight-color:transparent] ${
                                  isActive("out", idx)
                                    ? "border-warning bg-warning-soft"
                                    : "border-error/40 bg-error-soft active:bg-surface-2"
                                }`}
                              >
                                <span className="min-w-0 flex-1">・{op}</span>
                                {sourceHint}
                              </button>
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
                            <li key={i}>
                              <button
                                type="button"
                                aria-pressed={isActive("good", i)}
                                onClick={() => showSource("good", i)}
                                className={`flex min-h-[44px] w-full items-start gap-2 rounded-control px-2 py-1.5 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                                  isActive("good", i) ? "bg-warning-soft text-ink" : "active:bg-surface/70"
                                }`}
                              >
                                <span className="min-w-0 flex-1">・{g}</span>
                                {sourceHint}
                              </button>
                            </li>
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
                            <li key={i}>
                              <button
                                type="button"
                                aria-pressed={isActive("improve", i)}
                                onClick={() => showSource("improve", i)}
                                className={`flex min-h-[44px] w-full items-start gap-2 rounded-control px-2 py-1.5 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                                  isActive("improve", i) ? "bg-warning-soft text-ink" : "active:bg-surface/70"
                                }`}
                              >
                                <span className="min-w-0 flex-1">・{imp}</span>
                                {sourceHint}
                              </button>
                            </li>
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
                            {(selectedDetail.feedback.nextAdvices ?? []).map((na, i) => (
                            <li key={i}>
                              <button
                                type="button"
                                aria-pressed={isActive("next", i)}
                                onClick={() => showSource("next", i)}
                                className={`flex min-h-[44px] w-full items-start gap-2 rounded-control px-2 py-1.5 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
                                  isActive("next", i) ? "bg-warning-soft text-ink" : "active:bg-surface/70"
                                }`}
                              >
                                <span className="min-w-0 flex-1">・{na}</span>
                                {sourceHint}
                              </button>
                            </li>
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

                {/* 右カラム（スマホは「文字起こし」に切り替えたとき）：話し手ごとの会話。押した項目の元の会話に印を付ける（gurupo-srclink） */}
                <section
                  data-gurupo-transcriptfix={GURUPO_TRANSCRIPTFIX} data-gurupo-transcriptfix2={GURUPO_TRANSCRIPTFIX2}
                  className={`rounded-card border border-line bg-surface p-4 md:col-span-5 ${detailMobileView === "analysis" ? "hidden md:block" : ""}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">文字起こし</h3>
                    {hasSpeakers && (
                      <span className="flex items-center gap-2 text-[11px] font-medium text-sub">
                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-accent" />営業</span>
                        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-main" />お店</span>
                      </span>
                    )}
                  </div>

                  {activeSource && (
                    <div className="mt-2 flex items-start gap-2 rounded-control bg-warning-soft px-3 py-2 text-xs font-medium text-warning-text">
                      <span className="min-w-0 flex-1">
                        {activeMatch && activeMatch.turns.length > 0
                          ? `「${activeLabel}」の元になった会話に印を付けています${activeMatch.guessed ? "（文章が似ている所からの推定）" : ""}。`
                          : `「${activeLabel}」の元になった会話は見つかりませんでした。`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSource(null);
                          setDetailMobileView("analysis");
                        }}
                        className="-my-1 min-h-[32px] shrink-0 rounded-full border border-warning/40 bg-surface px-2.5 text-[11px] font-semibold text-warning-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                      >
                        <span className="md:hidden">まとめに戻る</span>
                        <span className="hidden md:inline">印を消す</span>
                      </button>
                    </div>
                  )}

                  {segments.length > 0 && !hasSpeakers && (
                    <div className="mt-2 space-y-2 rounded-control bg-canvas px-3 py-2 text-[11px] font-medium text-sub">
                      <p>この文字起こしには話し手の区別がありません。Claudeで解析し直すと、営業とお店の発言に分けて表示します。</p>
                      {canReanalyze && (
                        <button
                          type="button"
                          onClick={openReanalyze}
                          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-control border border-accent/40 bg-surface text-xs font-semibold text-accent-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                        >
                          <FileText className="h-4 w-4" />
                          <span>Claudeで解析し直して話し手を分ける</span>
                        </button>
                      )}
                    </div>
                  )}

                  {segments.length > 0 ? (
                    <div className="mt-3 space-y-4 md:max-h-[640px] md:overflow-y-auto md:pr-1">
                      {segments.map((seg, idx) => {
                        const sales = seg.speaker === "営業";
                        const shop = seg.speaker === "お店";
                        const marked = markedSet.has(idx);
                        const isFlash = flashTurn?.idx === idx;
                        return (
                          <div
                            key={isFlash ? `${idx}-${flashTurn.seq}` : idx}
                            ref={(el) => {
                              turnRefs.current[idx] = el;
                            }}
                            className={`scroll-mt-24 rounded-control px-3 py-2.5 ${
                              marked
                                ? "bg-warning-soft ring-2 ring-warning"
                                : shop
                                ? "bg-main-soft/50"
                                : sales
                                ? "bg-accent-soft/50"
                                : "bg-canvas"
                            }${isFlash ? " gurupo-quote-flash" : ""}`}
                          >
                            {(seg.speaker || marked) && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {seg.speaker && (
                                  <span
                                    className={`text-[11px] font-semibold ${
                                      sales ? "text-accent-text" : shop ? "text-main-text" : "text-sub"
                                    }`}
                                  >
                                    {seg.speaker}
                                  </span>
                                )}
                                {marked && (
                                  <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-semibold text-white">
                                    {activeLabel}
                                  </span>
                                )}
                              </div>
                            )}
                            <p
                              className={`whitespace-pre-line text-[13px] font-medium leading-relaxed text-ink ${
                                seg.speaker || marked ? "mt-1" : ""
                              } ${marked ? "underline decoration-warning decoration-2 underline-offset-4" : ""}`}
                            >
                              {seg.text}
                            </p>
                          </div>
                        );
                      })}
                    </div>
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

  // これからの取材予定でいちばん早い1件を大きく出す（取材を始めたあとは次の取材先）
  const heroStore: ScheduledInterviewStore | null = interviewPick.hero;
  const heroIsNext = interviewPick.started;
  // 次の予定の後ろに続く取材予定（予定時刻から20分以内か先のもの。開始した店は除く）を4件まで
  const upcomingAfterHero = interviewPick.ordered
    .filter((st) => {
      if (st.id === heroStore?.id || (startedStoreId && st.id === startedStoreId)) return false;
      const ms = appointmentTimeMs(st.appointmentDate, st.appointmentTime);
      return ms !== null && ms >= nowTick - INTERVIEW_GRACE_MS && (!heroStore || compareStoreAppt(st, heroStore) >= 0);
    })
    .slice(0, 4);

  // 取材一覧の上に出す数字（取材件数・平均スコア・残りタスク合計）。動作確認用のテスト店の記録は数えない
  const kpiRecordings = filteredRecordings.filter((r) => !isTestStoreRecord(r, NO_TEST_IDS));
  const kpiScored = kpiRecordings.filter((r) => r.scoreCard);
  const kpiAverageScore =
    kpiScored.length > 0
      ? Math.round(
          kpiScored.reduce((sum, r) => {
            const sc = r.scoreCard!;
            return sum + (sc.maxScore > 0 ? (sc.totalScore / sc.maxScore) * 100 : 0);
          }, 0) / kpiScored.length
        )
      : null;
  const kpiOpenTasks = kpiRecordings.reduce(
    (sum, r) => sum + r.tasks.filter((t) => !t.done && isEssentialTask(t.text)).length,
    0
  );

  /** 店舗を押したら、すぐ「この店舗で取材を始めますか？」を出す */
  const pickStore = (st: ScheduledInterviewStore) => {
    setChosenExternalCandidate(null);
    setChosenStoreId(st.id);
    setConfirmStartStore(st);
  };
  const pickExternal = (cand: ExternalStoreCandidate) => {
    setChosenExternalCandidate(cand);
    setChosenStoreId("");
    setConfirmStartStore({
      id: "",
      name: cand.name,
      address: cand.address,
      appointmentDate: "",
      appointmentTime: "",
      interviewerUid: profile.uid,
      interviewerName: profile.name,
      ownerUid: profile.uid,
    });
  };
  /** 店舗の1行。withAppointment なら予定日時と担当も出す */
  const renderStoreRow = (st: ScheduledInterviewStore, withAppointment: boolean) => {
    const selected = st.id !== "" && st.id === chosenStoreId;
    const late =
      withAppointment && isLateAppointment(st.appointmentDate, st.appointmentTime, todayYmd, nowHmTick);
    return (
      <button
        key={st.id}
        type="button"
        aria-pressed={selected}
        onClick={() => pickStore(st)}
        className={`w-full px-3 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] ${
          selected ? "bg-main-soft" : "bg-surface active:bg-surface-2"
        }`}
      >
        {withAppointment && (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              {st.appointmentDate === todayYmd && (
                <span className="gurupo-type-badge gurupo-nowrap rounded-badge bg-surface-2 px-1.5 py-0.5 font-semibold text-ink">
                  本日
                </span>
              )}
              {late && (
                <span className="gurupo-type-badge gurupo-nowrap rounded-badge bg-surface-2 px-1.5 py-0.5 font-semibold text-sub">
                  過ぎた予定
                </span>
              )}
              <span className="text-xs font-medium tabular-nums text-ink">
                {st.appointmentDate || "日付未定"} {timeLabel(st.appointmentTime)}
              </span>
            </div>
            {st.interviewerName && (
              <span className="gurupo-nowrap min-w-0 max-w-full truncate text-xs font-medium text-sub">
                担当：{st.interviewerName}
              </span>
            )}
          </div>
        )}
        <div className={`flex min-w-0 flex-wrap items-center gap-1.5 ${withAppointment ? "mt-1" : ""}`}>
          {!withAppointment && interviewedStoreIdSet.has(st.id) && (
            <span className="gurupo-type-badge gurupo-nowrap rounded-badge border border-line bg-surface-2 px-1.5 py-0.5 font-semibold text-sub">
              取材済み
            </span>
          )}
          <StoreNameLine name={st.name} />
        </div>
        {st.address && <p className="mt-0.5 truncate text-xs font-medium text-sub">{st.address}</p>}
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {confirmDialog}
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
          予定 {scheduledCount}件
        </span>
      </div>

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
              onClick={() => setConfirmKind("discard")}
              className="min-h-[52px] rounded-control border border-line bg-surface text-sm font-semibold text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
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
              className="min-h-[52px] rounded-control bg-main text-sm font-semibold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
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
      {stopPrompt}
      {session.outboxCount > 0 && (
        <div role="status" className="flex items-center gap-2 rounded-card bg-warning-soft px-3.5 py-2 text-warning-text">
          <p className="min-w-0 flex-1 text-xs font-medium">
            送信待ちの取材が{session.outboxCount}件あります。電波が戻ると自動で保存します。
          </p>
          <button
            type="button"
            onClick={() => {
              if (!online) {
                notifyOffline();
                return;
              }
              void flushInterviewOutbox(profile);
            }}
            className="min-h-[44px] shrink-0 rounded-control border border-line bg-surface px-3 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            今送る
          </button>
        </div>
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

      <section className="space-y-3">
        {/* 店舗の検索：登録店舗と取材予定から探し、2文字以上なら Web・SNS・マップの候補も下に出す */}
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sub" />
            <input
              type="search"
              value={storeSearch}
              onChange={(e) => setStoreSearch(e.target.value)}
              placeholder="店舗名・住所で検索"
              className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface pl-9 pr-3 text-sm font-medium text-ink focus:border-main focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => void reloadAppts()}
            className="min-h-[44px] shrink-0 rounded-control border border-line bg-surface px-3 text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            更新
          </button>
        </div>

        {isSearchingStores ? (
          /* 検索結果：取材予定・登録店舗・Web をまとめて出す */
          <div className="space-y-3">
            {loadingAppts ? (
              <div className="flex items-center justify-center gap-2 py-4 text-xs font-medium text-sub">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>店舗リストを読み込み中...</span>
              </div>
            ) : null}
            {filteredScheduled.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-sub">取材予定（{filteredScheduled.length}件）</p>
                <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-sm">
                  {filteredScheduled.map((st) => renderStoreRow(st, true))}
                </div>
              </div>
            )}
            {filteredOtherCustomers.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-sub">登録店舗（{filteredOtherCustomers.length}件）</p>
                <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-sm">
                  {filteredOtherCustomers.map((st) => renderStoreRow(st, false))}
                </div>
              </div>
            )}
            {storeSearch.trim().length < 2 ? (
              filteredScheduled.length === 0 && filteredOtherCustomers.length === 0 ? (
                <p className="rounded-control border border-dashed border-line px-3 py-4 text-center text-xs font-medium text-sub">
                  2文字以上入れると、Web・SNS・マップからも探します。
                </p>
              ) : null
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1 text-xs font-medium text-sub">
                    <Globe className="h-3.5 w-3.5" />
                    <span>Web・SNS・マップの候補</span>
                  </p>
                  {searchingExternal && (
                    <span className="flex items-center gap-1 text-xs font-medium text-sub">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      検索中...
                    </span>
                  )}
                </div>
                <div className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-sm">
                  {externalCandidates.map((cand) => {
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
                        onClick={() => pickExternal(cand)}
                        className="w-full px-3 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
                            {cand.sourceLabel}
                          </span>
                          {cand.url && <span className="text-xs font-medium text-sub">URL確認済</span>}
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
                  <button
                    type="button"
                    onClick={() =>
                      pickExternal({
                        id: `manual-${storeSearch.trim()}`,
                        name: storeSearch.trim(),
                        address: "",
                        sourceType: "web",
                        sourceLabel: "入力店舗名",
                      })
                    }
                    className="w-full px-3 py-3 text-left text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                  >
                    「{storeSearch.trim()}」をそのまま取材店舗にする
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 切り替え：取材予定（次の1件）／取材一覧 */}
            <div role="tablist" aria-label="取材タブの切り替え" className="relative grid grid-cols-2 gap-1 rounded-control bg-surface-2 p-1">
              {/* 選んでいる側の白いピル。左右に滑って移動する（ボタンの外にある飾りなので、中の fixed 要素には影響しない） */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-6px)] rounded-[10px] bg-surface shadow-sm transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${
                  storeSourceTab === "records" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
                }`}
              />
              {([
                { id: "scheduled", label: "取材予定", count: scheduledCount },
                { id: "records", label: "取材一覧", count: filteredRecordings.length },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={storeSourceTab === t.id}
                  onClick={() => setStoreSourceTab(t.id)}
                  className={`relative z-10 flex min-h-[44px] items-center justify-center gap-1 rounded-[10px] px-1 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                    storeSourceTab === t.id ? "font-semibold text-ink" : "font-medium text-sub"
                  }`}
                >
                  <span className="whitespace-nowrap">{t.label}</span>
                  {t.count !== null && <span className="tabular-nums text-[11px] text-sub">{t.count}</span>}
                </button>
              ))}
            </div>

            {storeSourceTab === "scheduled" && (
              /* iPad 以上は左に次の取材予定、右に登録店舗を並べる（左右に大きな余白を残さない） */
              <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
                <div className="space-y-4">
                {loadingAppts ? (
                  <div role="status" aria-label="取材予定を読み込み中" className="space-y-3 rounded-card bg-surface p-5 shadow-card">
                    <div className="h-6 w-28 animate-pulse rounded-full bg-surface-2 motion-reduce:animate-none" />
                    <div className="flex gap-3">
                      <div className="h-20 w-20 animate-pulse rounded-2xl bg-surface-2 motion-reduce:animate-none" />
                      <div className="flex-1 space-y-2">
                        <div className="h-6 w-3/4 animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
                        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
                      </div>
                    </div>
                    <div className="h-14 w-full animate-pulse rounded-full bg-surface-2 motion-reduce:animate-none" />
                  </div>
                ) : heroStore ? (
                  /* 次の取材予定（主役のカード）。押すと「取材を始めますか？」 */
                  <button
                    type="button"
                    onClick={() => pickStore(heroStore)}
                    className={`${GURUPO_NEXT_PICK} ${GURUPO_NEXT_PICK2} block w-full rounded-card bg-surface p-5 text-left shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.99] md:p-6`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="gurupo-nowrap inline-flex items-center gap-1.5 rounded-full bg-main-soft px-3 py-1 text-xs font-semibold text-main-text">
                        <span
                          aria-hidden="true"
                          className="gurupo-rec-pulse h-2 w-2 rounded-full bg-main [--gurupo-pulse-color:rgba(210,70,27,0.45)]"
                        />
                        {heroIsNext ? "次の取材先" : "次の取材予定"}
                      </span>
                      {heroStore.appointmentDate === todayYmd && (
                        <span className="gurupo-nowrap rounded-full bg-appo-soft px-2.5 py-1 text-xs font-semibold text-appo-text">本日</span>
                      )}
                      {isLateAppointment(heroStore.appointmentDate, heroStore.appointmentTime, todayYmd, nowHmTick) && (
                        <span className="gurupo-nowrap rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning-text">
                          予定時刻を過ぎています
                        </span>
                      )}
                      {interviewedStoreIdSet.has(heroStore.id) && (
                        <span className="gurupo-nowrap rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-sub">取材済み</span>
                      )}
                    </div>
                    <div className="mt-4 flex items-start gap-4">
                      {/* カレンダーのような日付の札 */}
                      <DateTile date={heroStore.appointmentDate} time={heroStore.appointmentTime} />
                      <div className="min-w-0 flex-1">
                        {isUnnamedStore(heroStore.name) ? (
                          <StoreNameLine name={heroStore.name} />
                        ) : (
                          <p className="text-xl font-bold leading-snug text-ink md:text-2xl">{heroStore.name}</p>
                        )}
                        {heroStore.address && (
                          <p className="mt-1.5 flex items-start gap-1 text-xs font-medium text-sub">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-main" />
                            <span>{heroStore.address}</span>
                          </p>
                        )}
                        {heroStore.interviewerName && (
                          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-sub">
                            <User className="h-3.5 w-3.5 shrink-0 text-accent" />
                            <span>担当：{heroStore.interviewerName}</span>
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="mt-5 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-main text-base font-semibold text-white">
                      <Play className="h-4 w-4 fill-current" />
                      <span>取材を始める</span>
                    </span>
                  </button>
                ) : (
                  <div className="space-y-3 rounded-card bg-surface p-6 text-center shadow-card">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-text">
                      <Clock className="h-7 w-7" />
                    </span>
                    <p className="text-sm font-medium text-ink">これからの取材予定はありません</p>
                    <p className="text-xs font-medium text-sub">登録店舗から選ぶか、上の検索で探してください。</p>
                    <button
                      type="button"
                      onClick={() => {
                        // 進行中・再開待ちの取材があるときは始めない（gurupo-inapprec2）
                        if (!startInterviewWithMode(null)) return;
                        setSessionViewMode("flow");
                      }}
                      className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      <Play className="h-3.5 w-3.5 fill-current text-main" />
                      <span>店舗未指定で取材開始</span>
                    </button>
                  </div>
                )}

                {!loadingAppts && upcomingAfterHero.length > 0 && (
                  /* このあとの取材予定（次の予定の後ろ、予定時刻から20分以内か先のもの）。押すと「取材を始めますか？」 */
                  <div className="space-y-2">
                    <p className="px-1 text-sm font-semibold text-ink">このあとの取材予定</p>
                    <div className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">
                      {upcomingAfterHero.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => pickStore(st)}
                          className="flex min-h-[64px] w-full items-center gap-3 px-3 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                        >
                          <MiniDate date={st.appointmentDate} />
                          <GenreTile genre={genreByStoreId.get(st.id)} name={st.name} size="sm" />
                          <span className="min-w-0 flex-1">
                            <StoreNameLine name={st.name} className="min-w-0 line-clamp-2 break-words" />
                            <span className="mt-0.5 block truncate text-xs font-medium tabular-nums text-sub">
                              {st.appointmentTime || "時刻未定"}
                              {st.interviewerName ? `・${st.interviewerName}` : ""}
                            </span>
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-line-strong" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                </div>

                {!loadingAppts && customerCandidates.length > 0 && (
                  /* 登録店舗の候補。押すと「取材を始めますか？」。店ごとに色の違う頭文字の札を付ける */
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between px-1">
                      <p className="text-sm font-semibold text-ink">登録店舗から選ぶ</p>
                      <span className="text-xs font-medium tabular-nums text-sub">{customerCandidates.length}件</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {(showAllCandidates ? customerCandidates : customerCandidates.slice(0, CANDIDATE_INITIAL_WIDE)).map((st, ci) => {
                        const { Icon: GenreIcon, tint } = getGenreIllust(genreByStoreId.get(st.id), st.name);
                        // スマホは6件、iPad 以上は12件まで最初から見せる
                        const wideOnly = !showAllCandidates && ci >= CANDIDATE_INITIAL;
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => pickStore(st)}
                            style={{ animationDelay: `${Math.min((ci % CANDIDATE_INITIAL) * 40, 240)}ms` }}
                            className={`gurupo-card-stagger ${wideOnly ? "hidden lg:flex" : "flex"} min-h-[72px] w-full items-center gap-3 rounded-card p-3 text-left shadow-card transition-all duration-200 ease-out [-webkit-tap-highlight-color:transparent] hover:-translate-y-0.5 hover:shadow-raised active:bg-surface-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                              st.id === chosenStoreId ? "bg-main-soft" : "bg-surface"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tint}`}
                            >
                              <GenreIcon className="h-6 w-6" strokeWidth={1.75} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <StoreNameLine name={st.name} className="min-w-0 line-clamp-2 break-words" />
                              <span className="mt-0.5 flex min-w-0 items-center gap-1.5">
                                {interviewedStoreIdSet.has(st.id) && (
                                  <span className="gurupo-nowrap shrink-0 rounded-full bg-contract-soft px-2 py-0.5 text-[11px] font-semibold text-contract-text">
                                    取材済み
                                  </span>
                                )}
                                {st.address && <span className="truncate text-xs font-medium text-sub">{st.address}</span>}
                              </span>
                            </span>
                            <ChevronRight className="h-4 w-4 shrink-0 text-line-strong" />
                          </button>
                        );
                      })}
                    </div>
                    {customerCandidates.length > CANDIDATE_INITIAL && (
                      <button
                        type="button"
                        onClick={() => setShowAllCandidates((v) => !v)}
                        className={`min-h-[48px] w-full rounded-full bg-surface text-sm font-medium text-main-text shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 ${
                          !showAllCandidates && customerCandidates.length <= CANDIDATE_INITIAL_WIDE ? "lg:hidden" : ""
                        }`}
                      >
                        {showAllCandidates ? (
                          "閉じる"
                        ) : (
                          <>
                            <span className="lg:hidden">もっと見る（残り{customerCandidates.length - CANDIDATE_INITIAL}件）</span>
                            <span className="hidden lg:inline">
                              もっと見る（残り{Math.max(0, customerCandidates.length - CANDIDATE_INITIAL_WIDE)}件）
                            </span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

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

      {storeSourceTab === "records" && !isSearchingStores && (
      <section ref={recordListRef} className="scroll-mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">取材一覧（新しい順）</h2>
          <span className="text-xs font-medium text-sub">
            {filteredRecordings.length}件
          </span>
        </div>

        {/* まとめの数字：色の違う3つのタイル */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "取材件数", value: loadingList ? "—" : `${kpiRecordings.length}`, unit: loadingList ? "" : "件", Icon: Mic, tone: "bg-appo-soft text-appo-text" },
            { label: "平均スコア", value: loadingList || kpiAverageScore === null ? "—" : `${kpiAverageScore}`, unit: loadingList || kpiAverageScore === null ? "" : "/100", Icon: ThumbsUp, tone: "bg-contract-soft text-contract-text" },
            { label: "残りタスク", value: loadingList ? "—" : `${kpiOpenTasks}`, unit: loadingList ? "" : "件", Icon: ListChecks, tone: "bg-warning-soft text-warning-text" },
          ].map((k, ki) => (
            <div
              key={k.label}
              style={{ animationDelay: `${ki * 40}ms` }}
              className={`gurupo-card-stagger rounded-card p-3 md:p-4 ${k.tone}`}
            >
              <k.Icon className="h-5 w-5" />
              <p className="mt-2 text-2xl font-bold tabular-nums md:text-3xl">
                {k.value}
                {k.unit && <span className="ml-0.5 text-xs font-semibold">{k.unit}</span>}
              </p>
              <p className="text-[11px] font-medium md:text-xs">{k.label}</p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setManusImportStore(storeFilter ? { id: storeFilter.id, name: storeFilter.name } : null);
            setManusImportRecordId(undefined);
            setManusImportOpen(true);
          }}
          className="gurupo-shimmer-btn flex min-h-[56px] w-full items-center gap-3 rounded-card bg-accent px-4 text-left text-white shadow-raised motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <Sparkles className="gurupo-sparkle-wiggle h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">Claudeで解析して取り込む</span>
            <span className="block truncate text-[11px] font-medium text-white/80">ボイスメモの文字起こしを貼って、結果を取材記録に入れます</span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-white/80" />
        </button>

        <div className="flex gap-2 overflow-x-auto gurupo-hscroll pb-1">
          {(["すべて", "掲載のみ", "再対応", "契約済み"] as const).map((tab) => (
            <button
              key={tab === "すべて" ? tab : `${OUTCOME_SYMBOL[tab]} ${tab}`}
              type="button"
              onClick={() => setOutcomeFilter(tab)}
              className={`min-h-[44px] shrink-0 rounded-full px-4 text-xs font-semibold transition-none [-webkit-tap-highlight-color:transparent] ${
                outcomeFilter === tab ? "bg-ink text-white" : "bg-surface text-sub shadow-card active:bg-surface-2"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loadingList ? (
          /* 読み込み中はカードの形をした灰色の仮の枠を並べる（表示されたときに画面が跳ねない） */
          <div role="status" aria-label="取材記録を読み込み中" className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3 rounded-card bg-surface p-3.5 shadow-card">
                <div className="h-12 w-12 animate-pulse rounded-2xl bg-surface-2 motion-reduce:animate-none" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
                  <div className="h-3 w-full animate-pulse rounded bg-surface-2 motion-reduce:animate-none" />
                </div>
              </div>
            ))}
          </div>
        ) : groupedByDate.length === 0 ? (
          <div className="rounded-card bg-surface p-6 text-center text-xs font-medium text-sub shadow-card">
            {storeFilter ? "この店舗の取材記録はまだありません。" : "該当する取材記録はありません。"}
          </div>
        ) : (
          /* 日付ごとに区切らず新しい順に詰めて並べる（iPad で途中に空きができない）。日付はカードの中に出す */
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {groupedByDate.flatMap(([, items]) => items).map((rec, ri) => {
              const listTasks = rec.tasks.filter((t) => isEssentialTask(t.text));
              const doneCount = listTasks.filter((t) => t.done).length;
              const isUploadingTemp = rec.status === "uploading";
              const listScore = rec.scoreCard ?? null;
              const todayYmdForList = getLocalTodayYmd();
              const look = rec.outcome ? OUTCOME_LOOK[rec.outcome] : null;
              const StatusIcon = look ? look.Icon : Mic;
              return (
                <button
                  key={rec.id}
                  type="button"
                  disabled={isUploadingTemp}
                  onClick={() => {
                    if (!isUploadingTemp) {
                      setDetailTab("summary");
                      setActiveSource(null);
                      setDetailMobileView("analysis");
                      setSelectedDetailId(rec.id);
                    }
                  }}
                  style={ri < 9 ? { animationDelay: `${Math.min(ri * 40, 300)}ms` } : undefined}
                  className={`${ri < 9 ? "gurupo-card-stagger " : ""}flex h-full w-full flex-col rounded-card bg-surface p-3.5 text-left shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.99] disabled:opacity-90`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${look ? look.tile : "bg-surface-2 text-sub"}`}>
                      <StatusIcon className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{rec.title}</p>
                      {isStoreMissing(rec) && (
                        <span className="mt-1 inline-flex rounded-badge bg-error-soft px-1.5 py-0.5 text-[12px] font-semibold text-error-text">店舗未設定</span>
                      )}
                      <p className="mt-0.5 text-xs font-medium text-sub">
                        {formatDateTimeJa(rec.recordedAt)}・{rec.ownerName}
                      </p>
                    </div>
                    {listScore && (
                      <span aria-label={`${to100(listScore.totalScore, listScore.maxScore)}/100点`}>
                        <ScoreRing score={listScore.totalScore} max={listScore.maxScore} />
                      </span>
                    )}
                  </div>
                  {/* 札は結果（再対応は日付つき）と取り込み前だけを1行に並べ、種類・出どころは薄い1行にまとめる */}
                  {(rec.outcome || isImportPending(rec)) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {rec.outcome && (
                        <span className={`inline-flex rounded-badge px-2 py-0.5 text-[12px] font-semibold ${OUTCOME_BADGE_STYLES[rec.outcome]}`}>
                          {OUTCOME_SYMBOL[rec.outcome]} {rec.outcome}
                          {rec.outcome === "再対応" && rec.followUpDate && !isFollowUpOverdue(rec, todayYmdForList) ? `：${rec.followUpDate}` : ""}
                        </span>
                      )}
                      {rec.outcome === "再対応" && rec.followUpDate && isFollowUpOverdue(rec, todayYmdForList) && (
                        <span className="rounded-badge bg-error-soft px-2 py-0.5 text-[12px] font-semibold tabular-nums text-error-text">
                          期限切れ：{rec.followUpDate}
                        </span>
                      )}
                      {isImportPending(rec) && (
                        <span className="rounded-badge bg-warning-soft px-2 py-0.5 text-[12px] font-semibold text-warning-text">取り込み前</span>
                      )}
                    </div>
                  )}
                  <p className="mt-2 text-[12px] font-medium text-sub">
                    {recordKindLine(rec)}
                  </p>
                  {listTasks.length > 0 && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="text-[11px] font-semibold tabular-nums text-sub">
                        タスク {doneCount}/{listTasks.length}
                      </span>
                      <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <span
                          className="gurupo-bar-grow block h-full rounded-full bg-contract"
                          style={{ width: `${Math.round((doneCount / listTasks.length) * 100)}%` }}
                        />
                      </span>
                    </div>
                  )}
                  {rec.status === "processing" || rec.status === "error" ? (
                    <p className="mt-2 text-xs font-medium text-sub">解析が終わっていません。文字起こしを貼ってClaudeで解析できます。</p>
                  ) : (
                    rec.summaryPoints[0] && (
                      <p className="mt-2 line-clamp-2 text-xs font-medium text-sub">{rec.summaryPoints[0]}</p>
                    )
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>
      )}
    </div>
  );
}

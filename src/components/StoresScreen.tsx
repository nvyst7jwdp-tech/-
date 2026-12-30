/// <reference types="vite/client" />
import { applyGeoCache, loadGeoCache } from "../lib/storeGeo";
import { rememberStorePhoto } from "../lib/storePhotoMemo";
import { GooglePlaceDetails } from "./GooglePlaceDetails";
import { resolveMissingStoreGeo } from "../services/storeGeoService";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  MapPin,
  Navigation,
  Phone,
  X,
  AlertCircle,
  AlertTriangle,
  LocateFixed,
  UserPlus,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Globe,
  Check,
  ChevronRight,
  MapPinOff,
} from "lucide-react";
import type { AppTab, UserProfile } from "../types/gurupo";
import {
  CustomerMap,
  REGISTRATION_STATUS_LIST,
  STORE_STATUS_LIST,
  TIME_OPTIONS_5MIN,
  getDefaultApptDateTime,
  type CustomerPin,
  type CustomerStatus,
  type PlaceCandidatePin,
} from "./CustomerMap";
import {
  appendStoreMemo,
  createStore,
  deleteStore,
  deleteStoreMemo,
  fetchStores,
  fetchTeamMembers,
  parseJapaneseAddress,
  saveInferredStoreGenre,
  updateStoreStatus,
  type StoreRecord,
  type TeamMemberOption,
} from "../services/storesService";
import { estimateTravelMinutes } from "../services/travelTimeService";
import { StoreRichMediaSection } from "./StoreRichMediaSection";
import { StoreMemoPanel } from "./StoreMemoPanel";
import { MEMO_MAX_LENGTH, getLegacyNote, type StoreMemo } from "../lib/storeMemo";
import { ModalPortal } from "./ModalPortal";
import {
  RESTAURANT_GENRES,
  fetchStoreRichDetails,
  type CategorizedStorePhoto,
  type ExternalReviewSource,
  type StoreLinkItem,
  type MapAreaBounds,
  searchRestaurantsByPlaceText,
  searchRestaurantsNearby,
  wasLastNearbySearchIncomplete,
  type RestaurantGenre,
} from "../services/placesService";
import { SalesInsightPanel } from "./SalesInsightPanel";
import { isOffline, notifyOffline } from "../lib/network";
import { PRODUCT_MASTER, normalizeProductNameList } from "../data/productMaster";
import { checkAppointmentBuffer, type AppointmentConflictWarning } from "../lib/appointmentScheduleCheck";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { matchRegisteredStores } from "../lib/registeredMatch";
import {
  GEO_DENIED_MESSAGE,
  getCurrentLocation,
  isGeolocationDenied,
  loadLastLocation,
} from "../lib/geoLocation";
import { isHandlingActive, isStoreAssignee, type HandlingInfo } from "../lib/contactHandling";
import { useNowTick } from "../lib/useNowTick";
import { HandlingBadge } from "./HandlingBadge";
import { GenreTile } from "./GenreTile";
import { resolveStoreGenre } from "../lib/genreMark";
import { classifyStoreGenres } from "../services/storeGenreAi";
import { Toast, useToast, useUndoToast } from "./Toast";
import { deleteQueue } from "../lib/pendingDelete";
import { showAppToast } from "../services/interviewSessionStore";
import { StoreTrainingShortcuts } from "./StoreTrainingShortcuts";
import { VisitLogCard } from "./VisitLogCard";
import { NextProductsCard } from "./NextProductsCard";
import { ContractChecklistCard } from "./ContractChecklistCard";
import { ContractTermsCard } from "./ContractTermsCard";
import { CustomerDetailBody, type CustomerDetailTab } from "./CustomerDetailBody";
import { CustomerListCard } from "./CustomerListCard";
import { ProspectListCard } from "./ProspectListCard";
import { DetailPhotoHero, ReviewPeek, ReviewSourceLinks, StoreLinkPills, TalkHookCard } from "./ProspectDetailParts";
import { StageTrack } from "./StoreCardParts";
import { Q_CARD, QDecor, qPill } from "./QDecor";
import { isLostStatus, stageOf } from "../lib/customerNextStep";
import { getLocalTodayYmd } from "../services/recordingService";
import { CustomerFilterBar } from "./CustomerFilterBar";
import { RouteSheet } from "./RouteSheet";
import { loadRouteToday, todayDateKey } from "../lib/routeToday";
import { plannedStopsForToday, type PlannedStop, type UnmatchedPlan } from "../lib/routePlan";
import { fetchMySchedulesOn } from "../services/visitCalendarService";
import { useSheetDrag } from "../lib/useSheetDrag";
import type { SheetLevel } from "../lib/useSheetDrag";

/** スマホの幅（iPad・PC より狭い）か。お店の詳しい画面を開くとき、スマホは下からの画面を全部の高さまで広げる */
function isPhoneWidth(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
}

function formatTravelTimeLabel(minutes?: number, meters?: number): string {
  if (typeof minutes === "number" && Number.isFinite(minutes)) {
    return minutes <= 12 ? `徒歩約${minutes}分` : `移動約${minutes}分`;
  }
  if (typeof meters !== "number" || !Number.isFinite(meters)) return "";
  const estMin = Math.max(1, Math.round((meters / 1000 / 4.5) * 60));
  return estMin <= 15 ? `徒歩約${estMin}分` : `移動約${Math.max(5, Math.round((meters / 1000 / 20) * 60))}分`;
}

/** ステータス変更（C案）：いまのステータスから、ふつう次に進む先 */
const STATUS_NEXT_STEP: Record<CustomerStatus, CustomerStatus | null> = {
  キック: "対応中",
  対応中: "アポ獲得",
  アポ獲得: "契約済み",
  掲載のみ: "契約済み",
  再訪問: "アポ獲得",
  失注: null,
  契約済み: null,
};

/** ステータスごとの一言（次にやること） */
const STATUS_STEP_HINT: Record<CustomerStatus, string> = {
  キック: "これから声をかける",
  対応中: "話を進めている",
  アポ獲得: "取材の日時を決める",
  掲載のみ: "無料の掲載だけ",
  再訪問: "日をおいてもう一度",
  失注: "今回は見送り",
  契約済み: "契約日と商材を入れる",
};

/** 「◯◯に戻す」と出すための進み具合の順 */
const STATUS_ORDER: Record<CustomerStatus, number> = {
  キック: 0,
  対応中: 1,
  再訪問: 1,
  失注: 1,
  アポ獲得: 2,
  掲載のみ: 3,
  契約済み: 4,
};

export function StoresScreen({
  profile,
  onNavigateTab,
  fixedSection,
  onOpenStoreRecords,
  onOpenTraining,
  onApptDone,
  openStatusStoreId,
  openStoreId,
  onStoreOpened,
  onStatusOpened,
}: {
  profile: UserProfile;
  onNavigateTab: (tab: AppTab) => void;
  /** 店舗詳細のカンペから「詳しく学ぶ」：研修タブでその商材を開く */
  onOpenTraining?: (productId: string) => void;
  fixedSection?: "customers" | "prospects";
  /** 「訪問記録」：その店舗の取材記録を開く（取材タブを店舗で絞り込んで表示） */
  onOpenStoreRecords?: (store: { id: string; name: string }) => void;
  /** アポのあとの結果で「実施」を選んだとき、取材タブでこの店の取材の結果を入れる画面を開く */
  onApptDone?: (store: StoreRecord) => void;
  /** ホームの「結果が入っていないアポ」から来たとき、この店を選んで結果（ステータス）を入れる画面を開く */
  openStatusStoreId?: string;
  /** ホームの「今週の取材・アポ」から来たとき、その店の詳しい画面を開く */
  openStoreId?: string;
  onStoreOpened?: () => void;
  /** 上の画面を開いたら呼ぶ（同じ店で二度開かない） */
  onStatusOpened?: () => void;
}) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY ?? "";
  const isLeader = profile.role === "manager" || profile.role === "admin";
  // firestore.rules の stores 更新条件（leader / 登録者 / 取材担当）と同じ
  const canEditStore = (s: { ownerUid?: string; interviewerUid?: string }) =>
    isLeader || s.ownerUid === profile.uid || s.interviewerUid === profile.uid;
  // ステータス変更は担当者（登録者／取材担当）かリーダーだけ。コピーして対応中にしただけの人は不可（画面のみの制御）
  const canChangeStatus = (s: Pick<StoreRecord, "ownerUid" | "interviewerUid">) =>
    isLeader || isStoreAssignee(s, profile.uid);

  // 「顧客（登録済み）」と「店舗（周辺検索の未登録候補）」を明確に分離
  const [sectionTab, setSectionTab] = useState<"customers" | "prospects">(fixedSection ?? "customers");
  // 「提案中の商材」を開いている店舗（押したときだけ取材記録を読む）
  const [trainingStoreId, setTrainingStoreId] = useState<string | null>(null);
  useEffect(() => {
    if (fixedSection) setSectionTab(fixedSection);
  }, [fixedSection]);

  const [stores, setStores] = useState<StoreRecord[]>([]);
  const nowTick = useNowTick(60000);
  const todayYmd = getLocalTodayYmd(new Date(nowTick));
  // コピーで対応中を記録した直後に、この画面の店舗データへ反映する（再取得なし）
  const handleHandlingClaimed = (storeId: string, handling: HandlingInfo) => {
    setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, ...handling } : s)));
  };
  const [teamMembers, setTeamMembers] = useState<TeamMemberOption[]>(() => [
    { uid: profile.uid, name: profile.name },
  ]);
  const userNameMap = useMemo(
    () => new Map(teamMembers.map((m) => [m.uid, m.name])),
    [teamMembers]
  );
  const [loading, setLoading] = useState(true);
  const [toast, showToast] = useToast(2400);
  // 削除の取り消し：画面からはすぐ消し、6秒たってから本当に削除する。タブを離れるときはすぐ削除する
  const undoToast = useUndoToast();
  // 削除を待っている顧客を戻す（タブを切り替えて開き直しても戻せるよう、画面が開くたびに登録する）
  useEffect(() => {
    const off = deleteQueue.registerRestorer("store", (payload) => {
      const { store, index } = payload as { store: StoreRecord; index: number };
      setStores((prev) => {
        if (prev.some((s) => s.id === store.id)) return prev;
        const next = [...prev];
        next.splice(Math.max(0, Math.min(index, next.length)), 0, store);
        return next;
      });
    });
    // 削除を待っている間にタブを切り替えて戻ってきたら、「元に戻す」をもう一度出す
    if (deleteQueue.groupSize("store") > 0) {
      deleteQueue.extendGroup("store");
      showStoreUndo();
    }
    return off;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function showStoreUndo() {
    const n = deleteQueue.groupSize("store");
    undoToast.show(n > 1 ? `${n}件削除しました` : "削除しました", () => {
      deleteQueue.undoGroup("store");
    });
  }

  // 顧客セクション状態
  const [scopeFilter, setScopeFilter] = useState<"mine" | "team">(
    isLeader ? "team" : "mine"
  );
  const effectiveScope: "mine" | "team" = scopeFilter;
  const [customerViewMode, setCustomerViewMode] = useState<"map" | "list">("map");
  const [statusFilter, setStatusFilter] = useState<"すべて" | CustomerStatus>("すべて");
  const [searchText, setSearchText] = useState("");
  const [prefFilter, setPrefFilter] = useState("すべて");
  const [cityFilter, setCityFilter] = useState("すべて");
  const [genreFilters, setGenreFilters] = useState<string[]>([]);
  // AI のジャンル判定が終わったら描き直す
  const [aiGenreVersion, setAiGenreVersion] = useState(0);
  // この画面で、推し量ったジャンルの保存をすでに試した店
  const genreSaveTriedRef = useRef<Set<string>>(new Set());
  const [selectedListStoreId, setSelectedListStoreId] = useState<string | null>(null);
  // 一覧カードで「メモと提案中の商材」を開いているお店
  const [memoListStoreId, setMemoListStoreId] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<{
    id: string;
    lat: number;
    lng: number;
    nonce: number;
  } | null>(null);

  // 店舗（周辺検索候補）セクション状態：地図と候補リストを同一画面に統合
  const [placeQuery, setPlaceQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<RestaurantGenre[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [placeError, setPlaceError] = useState("");
  const [candidates, setCandidates] = useState<PlaceCandidatePin[]>([]);
  const [allAreaCandidates, setAllAreaCandidates] = useState<PlaceCandidatePin[]>([]);
  const [customerSheetLevel, setCustomerSheetLevel] = useState<SheetLevel>(0);
  const customerSheet = useSheetDrag(customerSheetLevel, setCustomerSheetLevel);
  // 顧客タブ：地図や一覧で選んだお店（下からの画面に詳しく出す）
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(null);
  const [customerDetailTab, setCustomerDetailTab] = useState<CustomerDetailTab>("info");
  // 今日の回る順番（選んだお店は端末に覚える）
  const [routeOpen, setRouteOpen] = useState(false);
  const [routeCount, setRouteCount] = useState(() => loadRouteToday(profile.uid).length);
  // 今日の予定タブの自分の予定（開いたときに読む。電波がなければお店のアポだけ）
  const [todaySchedules, setTodaySchedules] = useState<{ storeName: string; date: string; time: string; purpose: string }[] | null>(null);
  useEffect(() => {
    if (!routeOpen) return;
    let alive = true;
    setTodaySchedules(null);
    fetchMySchedulesOn(profile.uid, todayDateKey())
      .then((list) => alive && setTodaySchedules(list))
      .catch(() => alive && setTodaySchedules([]));
    return () => {
      alive = false;
    };
  }, [routeOpen, profile.uid]);
  const [prospectFilterText, setProspectFilterText] = useState("");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(
    // 前に取れた場所があれば、開いた瞬間からその周りを地図に出す
    () => loadLastLocation(),
  );
  const [prospectSheetLevel, setProspectSheetLevel] = useState<0 | 1 | 2>(0);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [genreDrawerOpen, setGenreDrawerOpen] = useState(false);
  const defaultMapCenter = useMemo(
    () => userLocation ?? { lat: 34.6937, lng: 135.5023 },
    [userLocation]
  );
  const [visibleCandidateCount, setVisibleCandidateCount] = useState(50);
  const [loadingMoreCandidates, setLoadingMoreCandidates] = useState(false);
  const [sheetTouchStartY, setSheetTouchStartY] = useState<number | null>(null);
  const [sheetTouchStartTime, setSheetTouchStartTime] = useState<number>(0);
  const [recenterUserTick, setRecenterUserTick] = useState<number>(0);
  const [candidateRichMap, setCandidateRichMap] = useState<Record<string, { photos: CategorizedStorePhoto[]; reviewSources: ExternalReviewSource[]; phone?: string; websiteUrl?: string; gourmetLinks?: StoreLinkItem[]; snsLinks?: StoreLinkItem[]; email?: string; siteText?: string; materialText?: string; loading: boolean }>>({});
  const [candidateTravelMap, setCandidateTravelMap] = useState<Record<string, number>>({});
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const [focusCandidateTarget, setFocusCandidateTarget] = useState<{
    placeId: string;
    lat: number;
    lng: number;
    nonce: number;
  } | null>(null);
  const [detailTabMap, setDetailTabMap] = useState<Record<string, "basic" | "sales" | "photos" | "reviews">>({});
  // スマホでは登録の欄を下に固定するので、メモ欄は押したときだけ開く
  const [candNoteOpenMap, setCandNoteOpenMap] = useState<Record<string, boolean>>({});
  // スマホの下に固定する登録の欄は、ふだんは登録ボタンの1行だけにたたむ（写真や口コミに重なって見にくいため）
  const [candRegOpenMap, setCandRegOpenMap] = useState<Record<string, boolean>>({});
  const [liveSheetHeight, setLiveSheetHeight] = useState<number | null>(null);
  const [sheetDragStartHeight, setSheetDragStartHeight] = useState<number>(64);
  const [candidateStatusMap, setCandidateStatusMap] = useState<
    Record<string, CustomerStatus>
  >({});
  const [candidateApptMap, setCandidateApptMap] = useState<
    Record<string, { date: string; time: string; interviewerUid?: string }>
  >({});
  const [candidateNoteMap, setCandidateNoteMap] = useState<Record<string, string>>({});
  const [candidateErrorMap, setCandidateErrorMap] = useState<Record<string, string>>({});
  const [candidateWarningMap, setCandidateWarningMap] = useState<Record<string, AppointmentConflictWarning | null>>({});
  const [registeringPlaceId, setRegisteringPlaceId] = useState<string | null>(null);

  // 削除確認モーダル
  const [deletingStore, setDeletingStore] = useState<{ id: string; name: string } | null>(
    null
  );

  // ステータス編集モーダル（契約金額は削除・アポ獲得時は日時必須）
  const [editingStore, setEditingStore] = useState<StoreRecord | null>(null);
  // アポ獲得の店の「アポのあとの結果」（実施・再調整・失注）。ほかのステータスを下の一覧から選んだら使わない
  const [apptResult, setApptResult] = useState<"" | "done" | "reschedule" | "lost">("");
  // 変更履歴に残す「変えた理由」（任意）
  const [editReason, setEditReason] = useState("");
  const [apptManualPick, setApptManualPick] = useState(false);
  const [editStatus, setEditStatus] = useState<CustomerStatus>("キック");
  const [editApptDate, setEditApptDate] = useState("");
  const [editApptTime, setEditApptTime] = useState("");
  const [editInterviewerUid, setEditInterviewerUid] = useState(profile.uid);
  const [editContractDate, setEditContractDate] = useState("");
  const [editContractProducts, setEditContractProducts] = useState<string[]>([]);
  const [editError, setEditError] = useState("");
  const [editBufferWarning, setEditBufferWarning] = useState<AppointmentConflictWarning | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  // 位置のない顧客の場所を調べている間（地図の上に「場所を調べています」を出す）
  const [geoResolving, setGeoResolving] = useState(false);
  const [unplacedOpen, setUnplacedOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchStores(profile), fetchTeamMembers(profile)])
      .then(([list, members]) => {
        if (!active) return;
        // 位置のない顧客は、この端末で前に調べた位置で地図に出す。まだのものはあとで調べる（記録は書きかえない）
        const { stores: withGeo, todo } = applyGeoCache(
          list.filter((s) => !deleteQueue.has(`store:${s.id}`)),
          loadGeoCache(typeof window === "undefined" ? null : window.localStorage),
          Date.now()
        );
        setStores(withGeo);
        setTeamMembers(members);
        if (todo.length > 0) {
          // 見つかったお店から順に地図へ出す（10軒ごと）
          const merge = (found: Map<string, { lat: number; lng: number }>) => {
            if (!active || found.size === 0) return;
            setStores((prev) =>
              prev.map((s) => {
                const pos = found.get(s.id);
                return pos && (s.lat === null || s.lng === null) ? { ...s, lat: pos.lat, lng: pos.lng } : s;
              })
            );
          };
          setGeoResolving(true);
          void resolveMissingStoreGeo(todo, mapsApiKey, merge).finally(() => {
            if (active) setGeoResolving(false);
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // 開いただけではお店を探さない（Google に聞く回数を増やさないため）。
    // 前に取れた場所・現在地で地図を合わせるだけにし、探すのは「現在地」「このエリアで検索」「場所名の検索」を押したときだけ
    const last = loadLastLocation();
    if (last) setUserLocation(last);
    void (async () => {
      if (await isGeolocationDenied()) {
        if (active && !last) setPlaceError(GEO_DENIED_MESSAGE);
        return;
      }
      const got = await getCurrentLocation();
      if (!active) return;
      if (got.ok) {
        setUserLocation(got.loc);
      } else if (!last) {
        setPlaceError(
          got.reason === "denied"
            ? GEO_DENIED_MESSAGE
            : "現在地を取れませんでした。「現在地」をもう一度押すか、場所名（例：春日駅）で検索してください。"
        );
      }
    })();

    return () => {
      active = false;
    };
  }, [profile, mapsApiKey]);

  useEffect(() => {
    if (
      !editingStore ||
      editStatus !== "アポ獲得" ||
      !editApptDate ||
      !editApptTime
    ) {
      setEditBufferWarning(null);
      return;
    }
    let cancelled = false;
    checkAppointmentBuffer({
      targetDate: editApptDate,
      targetTime: editApptTime,
      targetInterviewerUid: editInterviewerUid || profile.uid,
      targetLocation: { lat: editingStore.lat, lng: editingStore.lng },
      existingStores: stores,
      excludeStoreId: editingStore.id,
      mapsApiKey,
    }).then((warn) => {
      if (!cancelled) setEditBufferWarning(warn);
    });
    return () => {
      cancelled = true;
    };
  }, [
    editingStore,
    editStatus,
    editApptDate,
    editApptTime,
    editInterviewerUid,
    profile.uid,
    stores,
    mapsApiKey,
  ]);

  const runCandidateBufferCheck = (
    cand: PlaceCandidatePin,
    date: string,
    time: string,
    interviewerUid: string
  ) => {
    if (!date || !time) {
      setCandidateWarningMap((prev) => ({ ...prev, [cand.placeId]: null }));
      return;
    }
    void checkAppointmentBuffer({
      targetDate: date,
      targetTime: time,
      targetInterviewerUid: interviewerUid,
      targetLocation: { lat: cand.lat, lng: cand.lng },
      existingStores: stores,
      mapsApiKey,
    }).then((warn) => {
      setCandidateWarningMap((prev) => ({ ...prev, [cand.placeId]: warn }));
    });
  };

  const resolveOwnerName = (store: StoreRecord) =>
    userNameMap.get(store.ownerUid) || store.ownerName || "担当者";

  // 店舗検索の候補のうち、もうステータスが付いている（顧客として登録済みの）お店。
  // 一覧と地図では薄く出し、ステータスは変えられないようにする
  const registeredByPlace = useMemo(() => matchRegisteredStores(candidates, stores), [candidates, stores]);
  const registeredPlaceIds = useMemo(() => {
    const set = new Set<string>();
    stores.forEach((s) => {
      if (s.placeId) set.add(s.placeId);
    });
    registeredByPlace.forEach((_store, placeId) => set.add(placeId));
    return set;
  }, [stores, registeredByPlace]);

  // 回る順番に出す今日の予定のお店（お店のアポ＋予定タブの予定を店名で顧客につなぐ）
  const routePlan = useMemo<{ planned: PlannedStop[] | null; unmatched: UnmatchedPlan[] }>(() => {
    if (!routeOpen) return { planned: null, unmatched: [] };
    if (todaySchedules === null && navigator.onLine !== false) return { planned: null, unmatched: [] };
    return plannedStopsForToday({ stores, schedules: todaySchedules ?? [], uid: profile.uid, today: todayDateKey() });
  }, [routeOpen, stores, todaySchedules, profile.uid]);

  const scopedStores = useMemo(
    () =>
      stores.filter(
        (s) => effectiveScope === "team" || s.ownerUid === profile.uid || s.interviewerUid === profile.uid
      ),
    [stores, effectiveScope, profile.uid]
  );

  // 「自分の店舗」= アポ獲得者（登録者）または取材担当が自分の店舗
  const mineStoreCount = useMemo(
    () => stores.filter((s) => s.ownerUid === profile.uid || s.interviewerUid === profile.uid).length,
    [stores, profile.uid]
  );
  const hasActiveCustomerFilter =
    statusFilter !== "すべて" ||
    searchText.trim() !== "" ||
    prefFilter !== "すべて" ||
    cityFilter !== "すべて" ||
    genreFilters.length > 0;
  const resetCustomerFilters = () => {
    setStatusFilter("すべて");
    setSearchText("");
    setPrefFilter("すべて");
    setGenreFilters([]);
    setCityFilter("すべて");
  };

  const prefectureOptions = useMemo(() => {
    const set = new Set<string>();
    scopedStores.forEach((s) => {
      const { prefecture } = parseJapaneseAddress(s.address);
      if (prefecture) set.add(prefecture);
    });
    return ["すべて", ...Array.from(set)];
  }, [scopedStores]);

  const cityOptions = useMemo(() => {
    if (prefFilter === "すべて") return ["すべて"];
    const set = new Set<string>();
    scopedStores.forEach((s) => {
      const { prefecture, city } = parseJapaneseAddress(s.address);
      if (prefecture === prefFilter && city) set.add(city);
    });
    return ["すべて", ...Array.from(set)];
  }, [scopedStores, prefFilter]);

  // 獲得順（createdAt 降順）を維持しつつ、ステータス・地域・キーワードで絞り込み
  const filteredCustomers = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return scopedStores.filter((s) => {
      const matchStatus = statusFilter === "すべて" || s.status === statusFilter;
      const resolved = resolveStoreGenre(s.genre, s.name);
      const genreLabel = resolved.bucket?.label ?? "";
      const matchGenre =
        genreFilters.length === 0 || genreFilters.includes(genreLabel || "判定中");
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        resolved.genre.toLowerCase().includes(q) ||
        genreLabel.toLowerCase().includes(q) ||
        s.memos.some((m) => m.text.toLowerCase().includes(q));
      const parsed = parseJapaneseAddress(s.address);
      const matchPref = prefFilter === "すべて" || parsed.prefecture === prefFilter;
      const matchCity = cityFilter === "すべて" || parsed.city === cityFilter;
      return matchStatus && matchGenre && matchQuery && matchPref && matchCity;
    });
    // aiGenreVersion：AI の判定が増えたら絞り込みをやり直す
  }, [scopedStores, statusFilter, searchText, prefFilter, cityFilter, genreFilters, aiGenreVersion]);

  // ジャンルの区分ごとの店数（絞り込みの選択肢に出す）
  const genreCounts = useMemo(() => {
    const counts = new Map<string, number>();
    scopedStores.forEach((s) => {
      const label = resolveStoreGenre(s.genre, s.name).bucket?.label ?? "判定中";
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    return counts;
  }, [scopedStores, aiGenreVersion]);

  // 店名からジャンルが分からない店は、AI（Gemini 無料枠）に区分を決めてもらう（顧客データは書き換えない）
  useEffect(() => {
    if (stores.length === 0) return;
    const timer = window.setTimeout(() => {
      void classifyStoreGenres(stores).then((n) => {
        if (n > 0) setAiGenreVersion((v) => v + 1);
      });
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [stores]);

  // 推し量れたジャンルを、ジャンル未設定の店の顧客データに入れる（書ける店だけ・1回に最大40件）
  useEffect(() => {
    const targets = stores
      .filter((s) => isLeader || s.ownerUid === profile.uid || s.interviewerUid === profile.uid)
      .filter((s) => !genreSaveTriedRef.current.has(s.id))
      .map((s) => ({ s, r: resolveStoreGenre(s.genre, s.name) }))
      .filter(({ r }) => (r.source === "name" || r.source === "ai") && r.bucket)
      .slice(0, 40);
    if (targets.length === 0) return;
    targets.forEach(({ s }) => genreSaveTriedRef.current.add(s.id));
    void (async () => {
      for (const { s, r } of targets) {
        try {
          await saveInferredStoreGenre(s.id, r.genre);
        } catch {
          // 書けなかった店は、次に画面を開いたときにまた試す
        }
      }
    })();
  }, [stores, aiGenreVersion, isLeader, profile.uid]);

  const customerMapPins: CustomerPin[] = useMemo(() => {
    return filteredCustomers
      .filter((s): s is StoreRecord & { lat: number; lng: number } => s.lat !== null && s.lng !== null)
      .map((s) => ({
        id: s.id,
        name: s.name,
        status: s.status,
        lat: s.lat,
        lng: s.lng,
        address: s.address,
        phone: s.phone,
        memo: s.situation,
        placeId: s.placeId,
        isMine: s.ownerUid === profile.uid,
        genre: s.genre,
        ownerName: resolveOwnerName(s),
        appointmentDate: s.appointmentDate,
        lastInterviewDate: s.lastInterviewDate,
        lastInterviewOutcome: s.lastInterviewOutcome,
        isFollowUp: s.isFollowUp,
        contractProducts: s.contractProducts,
        appointmentTime: s.appointmentTime,
        interviewerName: s.interviewerUid ? userNameMap.get(s.interviewerUid) || s.interviewerName : s.interviewerName,
        handlingUid: s.handlingUid,
        handlingName: s.handlingName,
        handlingStartedAt: s.handlingStartedAt,
      }));
  }, [filteredCustomers, profile.uid, userNameMap]);

  // 地図に出せない顧客（いまの絞り込みの中で、場所が分からないもの）
  const unplacedCustomers = useMemo(() => filteredCustomers.filter((s) => s.lat === null || s.lng === null), [filteredCustomers]);

  // 店舗検索の一覧（距離優先順を維持して絞り込み）。登録済みのお店も薄く出す
  const prospectCandidates = useMemo(() => {
    const q = prospectFilterText.trim().toLowerCase();
    const list = candidates.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        (c.genre ?? "").toLowerCase().includes(q)
      );
    });
    if (!activeCandidateId) return list;
    const idx = list.findIndex((c) => c.placeId === activeCandidateId);
    if (idx <= 0) return list;
    return [list[idx], ...list.slice(0, idx), ...list.slice(idx + 1)];
  }, [candidates, prospectFilterText, activeCandidateId]);
  // まだ登録していない候補（件数と、移動時間を調べる対象）
  const unregisteredCandidates = useMemo(
    () => prospectCandidates.filter((c) => !registeredPlaceIds.has(c.placeId)),
    [prospectCandidates, registeredPlaceIds]
  );

  // 地図のピンや一覧で選んだ候補（登録済みになったら一覧に戻る）
  const activeCandidate = useMemo(
    () =>
      activeCandidateId
        ? candidates.find((c) => c.placeId === activeCandidateId) ?? null
        : null,
    [candidates, activeCandidateId]
  );

  // 店舗検索が0件のときに「なぜ0件か」と「次に何をすればいいか」を出す
  const prospectEmptyMessage = searchingPlaces
    ? "周辺の店舗を検索しています..."
    : candidates.length === 0
    ? "まだ探していません。下の「この近くのお店を探す」か、上の「駅名・エリア」、地図の「このエリアで検索」を押すと探します。"
    : prospectFilterText.trim()
    ? `「${prospectFilterText.trim()}」に合う候補がありません。絞り込みの文字を変えてください。`
    : "この周辺の店舗はすべて顧客に登録済みです。地図を動かして「このエリアで検索」を押すか、別の駅名で検索してください。";

  const handleFocusOnMap = (store: StoreRecord) => {
    if (store.lat === null || store.lng === null) {
      showToast("この顧客には位置情報がありません");
      return;
    }
    setFocusTarget({
      id: store.id,
      lat: store.lat,
      lng: store.lng,
      nonce: Date.now(),
    });
    setSectionTab("customers");
    setCustomerViewMode("map");
  };

  // 店舗タブの一覧：お店を開く前の位置を覚え、戻ったら押したお店のところから出す（利用者の依頼。一番上に戻さない）
  const prospectScrollRef = useRef<HTMLDivElement>(null);
  const prospectReturn = useRef<{ top: number; placeId: string; offset: number | null } | null>(null);
  const rememberProspectScroll = (placeId: string) => {
    const el = prospectScrollRef.current;
    // 一覧を見ているときだけ覚える（詳しい画面から別のお店を開いたときは、最初に押したお店に戻す）
    if (!el || activeCandidateId) return;
    const card = el.querySelector<HTMLElement>(`[data-place-id="${CSS.escape(placeId)}"]`);
    const offset = card ? card.getBoundingClientRect().top - el.getBoundingClientRect().top : null;
    prospectReturn.current = { top: el.scrollTop, placeId, offset };
  };
  useLayoutEffect(() => {
    const el = prospectScrollRef.current;
    if (!el) return;
    if (activeCandidateId) {
      el.scrollTop = 0;
      return;
    }
    const back = prospectReturn.current;
    if (!back) return;
    prospectReturn.current = null;
    // 押したお店が、開く前と同じ高さに来るように合わせる（画面の高さが変わっても押したお店から出す）
    const place = () => {
      el.scrollTop = back.top;
      const card = el.querySelector<HTMLElement>(`[data-place-id="${CSS.escape(back.placeId)}"]`);
      if (!card) return;
      const now = card.getBoundingClientRect().top - el.getBoundingClientRect().top;
      el.scrollTop += now - (back.offset ?? 8);
    };
    place();
    // 写真や下からの画面の高さが落ち着いてから、もう一度合わせる
    const raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [activeCandidateId]);

  const handleSelectCandidateOnList = (cand: PlaceCandidatePin) => {
    rememberProspectScroll(cand.placeId);
    setActiveCandidateId(cand.placeId);
    setProspectSheetLevel((lv) => (isPhoneWidth() ? 2 : lv === 0 ? 1 : lv));
    ensureCandidateRichDetails(cand);
    setFocusCandidateTarget({
      placeId: cand.placeId,
      lat: cand.lat,
      lng: cand.lng,
      nonce: Date.now(),
    });
  };

  const handleSelectCandidateOnMap = (cand: PlaceCandidatePin) => {
    setCandidates((prev) =>
      prev.some((c) => c.placeId === cand.placeId) ? prev : [cand, ...prev]
    );
    rememberProspectScroll(cand.placeId);
    setActiveCandidateId(cand.placeId);
    setProspectSheetLevel((lv) => (isPhoneWidth() ? 2 : lv === 0 ? 1 : lv));
    ensureCandidateRichDetails(cand);
  };

  const activeGenreLabel =
    selectedGenres.length === 0 ? "飲食店" : selectedGenres.join("・");

  const toggleGenreAndSearch = (genre: RestaurantGenre, closeDrawer = false) => {
    let nextGenres: RestaurantGenre[];
    if (genre === "すべて") {
      nextGenres = [];
    } else if (selectedGenres.includes(genre)) {
      nextGenres = selectedGenres.filter((g) => g !== genre);
    } else {
      nextGenres = [...selectedGenres, genre];
    }
    setSelectedGenres(nextGenres);
    if (closeDrawer) setGenreDrawerOpen(false);
    // ジャンルを変えただけでは Google に聞き直さない：いま出ているお店の中でしぼる。
    // そのジャンルをこのあたりで探し直すのは「このエリアで検索」「現在地」を押したとき
    if (allAreaCandidates.length > 0) {
      if (nextGenres.length === 0) {
        setCandidates(allAreaCandidates);
      } else {
        const instant = allAreaCandidates.filter((c) =>
          nextGenres.some((ng) => (c.genre || "").includes(ng) || c.name.includes(ng))
        );
        setCandidates(instant);
        if (instant.length === 0) {
          showToast("いま出ているお店にはありません。「このエリアで検索」を押すと、このジャンルで探します");
        }
      }
      setVisibleCandidateCount(50);
    }
  };

  useEffect(() => {
    const origin = userLocation ?? mapCenter;
    if (!origin || unregisteredCandidates.length === 0) return;
    let cancelled = false;
    const targets = unregisteredCandidates.filter((c) => candidateTravelMap[c.placeId] === undefined).slice(0, 12);
    if (targets.length === 0) return;
    void Promise.all(
      targets.map(async (c) => {
        // 一覧の「ここから◯分」は距離からの目安（1軒ずつ Google の経路に聞かない）
        const mins = await estimateTravelMinutes(origin, { lat: c.lat, lng: c.lng }, "");
        return { id: c.placeId, mins };
      })
    ).then((results) => {
      if (cancelled) return;
      setCandidateTravelMap((prev) => {
        const next = { ...prev };
        results.forEach(({ id, mins }) => {
          next[id] = mins;
        });
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [unregisteredCandidates, userLocation, mapCenter, mapsApiKey, candidateTravelMap]);

  /** お店の写真・口コミ・リンクを調べる（店舗の候補と顧客で同じ入れ物を使う。key は placeId か store:顧客ID） */
  const ensureRichDetails = (key: string, target: { name: string; address: string; placeId?: string }) => {
    const cur = candidateRichMap[key];
    if (cur && (cur.loading || cur.photos.length > 0 || cur.reviewSources.length > 0)) return;
    setCandidateRichMap((prev) => ({
      ...prev,
      [key]: { photos: [], reviewSources: [], loading: true },
    }));
    void fetchStoreRichDetails({
      name: target.name,
      address: target.address,
      placeId: target.placeId,
      apiKey: mapsApiKey,
    })
      .then((res) => {
        rememberStorePhoto(key, res.photos[0]?.url);
        setCandidateRichMap((prev) => ({
          ...prev,
          [key]: { photos: res.photos, reviewSources: res.reviewSources, phone: res.phone, websiteUrl: res.websiteUrl, gourmetLinks: res.gourmetLinks, snsLinks: res.snsLinks, email: res.email, siteText: res.siteText, materialText: res.materialText, loading: false },
        }));
      })
      .catch(() => {
        setCandidateRichMap((prev) => ({
          ...prev,
          [key]: { photos: [], reviewSources: [], loading: false },
        }));
      });
  };
  const ensureCandidateRichDetails = (cand: PlaceCandidatePin) =>
    ensureRichDetails(cand.placeId, { name: cand.name, address: cand.address, placeId: cand.placeId });
  // 検索のあとに自動で開いたお店も、写真・口コミ・リンクを取りに行く（一覧や地図から開いたときと同じにする）
  useEffect(() => {
    if (!activeCandidate || prospectSheetLevel === 0) return;
    ensureCandidateRichDetails(activeCandidate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCandidate?.placeId, prospectSheetLevel]);
  const customerRichKey = (st: StoreRecord) => st.placeId || `store:${st.id}`;
  /** 顧客を選んで、下からの画面に詳しく出す */
  const openCustomerDetail = (st: StoreRecord) => {
    setActiveCustomerId(st.id);
    setCustomerDetailTab("info");
    setCustomerSheetLevel((lv) => (lv === 0 ? 1 : lv));
    ensureRichDetails(customerRichKey(st), { name: st.name, address: st.address, placeId: st.placeId });
  };
  const activeCustomer = activeCustomerId ? stores.find((st) => st.id === activeCustomerId) ?? null : null;

  /** お店が多くて調べきれなかったときに、検索結果のお知らせへ足す一言 */
  const moreHint = () =>
    wasLastNearbySearchIncomplete() ? "。お店が多い場所なので、地図を拡大して「このエリアで検索」を押すと、さらに見つかります" : "";

  const handleSearchCurrentLocation = () => {
    if (isOffline()) {
      notifyOffline();
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setPlaceError("お使いの端末では現在地を取得できません。場所名で検索してください。");
      return;
    }
    setPlaceError("");
    setSearchingPlaces(true);
    void getCurrentLocation().then(async (got) => {
      if (!got.ok) {
        setSearchingPlaces(false);
        setPlaceError(
          got.reason === "denied"
            ? GEO_DENIED_MESSAGE
            : "現在地を取れませんでした。少し待ってもう一度押すか、場所名（例：春日駅）で検索してください。"
        );
        return;
      }
      {
        try {
          const loc = got.loc;
          setUserLocation(loc);
          setRecenterUserTick((t) => t + 1);
          const list = await searchRestaurantsNearby(
            loc.lat,
            loc.lng,
            mapsApiKey,
            selectedGenres,
            { strictArea: true, radiusMeters: 1000 }
          );
          setCandidates(list);
          if (selectedGenres.length === 0) setAllAreaCandidates(list);
          setVisibleCandidateCount(50);
          setActiveCandidateId(list[0]?.placeId ?? null);
          setSectionTab("prospects");
          showToast(`周辺の${activeGenreLabel}を${list.length}件見つけました${moreHint()}`);
        } catch (err) {
          setPlaceError(err instanceof Error ? err.message : "検索に失敗しました。");
        } finally {
          setSearchingPlaces(false);
        }
      }
    });
  };

  const handleSearchMapCenter = async (
    center: { lat: number; lng: number },
    bounds?: MapAreaBounds,
    forceRefresh = false
  ) => {
    if (isOffline()) {
      notifyOffline();
      return;
    }
    setPlaceError("");
    setSearchingPlaces(true);
    setMapCenter(center);
    try {
      const list = await searchRestaurantsNearby(
        center.lat,
        center.lng,
        mapsApiKey,
        selectedGenres,
        { bounds, strictArea: true, radiusMeters: 1000, forceRefresh }
      );
      setCandidates(list);
      if (selectedGenres.length === 0) setAllAreaCandidates(list);
      setVisibleCandidateCount(50);
      setActiveCandidateId(list[0]?.placeId ?? null);
      showToast(`指定エリア内の${activeGenreLabel}を${list.length}件見つけました${moreHint()}`);
    } catch (err) {
      setPlaceError(err instanceof Error ? err.message : "検索に失敗しました。");
    } finally {
      setSearchingPlaces(false);
    }
  };

  const handleSearchPlaceText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOffline()) {
      notifyOffline();
      return;
    }
    if (!placeQuery.trim()) return;
    setPlaceError("");
    setSearchingPlaces(true);
    try {
      const list = await searchRestaurantsByPlaceText(
        placeQuery,
        mapsApiKey,
        selectedGenres
      );
      setCandidates(list);
      setActiveCandidateId(list[0]?.placeId ?? null);
      setSectionTab("prospects");
      showToast(`「${placeQuery.trim()}」周辺の${activeGenreLabel}を${list.length}件見つけました${moreHint()}`);
    } catch (err) {
      setPlaceError(err instanceof Error ? err.message : "検索に失敗しました。");
    } finally {
      setSearchingPlaces(false);
    }
  };

  const loadMoreCandidates = async () => {
    if (loadingMoreCandidates) return;
    setVisibleCandidateCount((c) => c + 50);
  };

  const registeringRef = useRef(new Set<string>());
  const handleRegisterCandidate = async (
    candidate: PlaceCandidatePin,
    chosenStatus: CustomerStatus,
    appointment?: {
      date: string;
      time: string;
      interviewerUid?: string;
      interviewerName?: string;
    },
    memoOverride?: string
  ) => {
    // 登録済み・登録しているところなら何もしない（コピーで自動登録するとき、続けて押しても2件にしない）
    if (registeredPlaceIds.has(candidate.placeId) || registeringRef.current.has(candidate.placeId)) return;
    if (chosenStatus === "アポ獲得" && (!appointment?.date || !appointment?.time)) {
      setCandidateErrorMap((prev) => ({
        ...prev,
        [candidate.placeId]: "「アポ獲得」の場合は日付と時間の両方を入力してください。",
      }));
      return;
    }
    setCandidateErrorMap((prev) => ({ ...prev, [candidate.placeId]: "" }));
    registeringRef.current.add(candidate.placeId);
    setRegisteringPlaceId(candidate.placeId);
    try {
      // 「その他」で登録しないよう、店名から推し量れるときはその区分で登録する
      const resolvedGenre =
        resolveStoreGenre(candidate.genre, candidate.name).genre ||
        (selectedGenres.length > 0 && selectedGenres[0] !== "すべて" ? selectedGenres[0] : "その他");
      const created = await createStore(
        profile,
        {
          name: candidate.name,
          address: candidate.address,
          phone: candidate.phone ?? "",
          // situation はシステムの自動文。利用者のメモは memos の1件目として保存する
          situation: `周辺検索から「${chosenStatus}」で登録（${resolvedGenre}）`,
          memo: (memoOverride ?? candidateNoteMap[candidate.placeId] ?? "").trim(),
          status: chosenStatus,
          lat: candidate.lat,
          lng: candidate.lng,
          placeId: candidate.placeId,
          genre: resolvedGenre,
          appointmentDate: appointment?.date,
          appointmentTime: appointment?.time,
          interviewerUid: appointment?.interviewerUid || profile.uid,
          interviewerName:
            appointment?.interviewerName ||
            userNameMap.get(appointment?.interviewerUid || profile.uid) ||
            profile.name,
        },
        mapsApiKey
      );
      setStores((prev) => [created, ...prev]);
      showToast(`${candidate.name} を「${chosenStatus}」で顧客登録しました`);
    } catch (err) {
      setPlaceError(err instanceof Error ? err.message : "登録に失敗しました。");
    } finally {
      registeringRef.current.delete(candidate.placeId);
      setRegisteringPlaceId(null);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingStore) return;
    const target = stores.find((s) => s.id === deletingStore.id);
    if (!target) {
      setDeletingStore(null);
      return;
    }
    const index = stores.findIndex((s) => s.id === target.id);
    const wasSelected = selectedListStoreId === target.id;
    if (isOffline()) {
      notifyOffline();
      return;
    }
    // 画面からはすぐ消す。本当の削除は6秒後（その間は「元に戻す」で戻せる）
    setStores((prev) => prev.filter((s) => s.id !== target.id));
    if (wasSelected) setSelectedListStoreId(null);
    setDeletingStore(null);
    deleteQueue.schedule({
      key: `store:${target.id}`,
      group: "store",
      payload: { store: target, index },
      run: () => deleteStore(target.id),
      onError: (err) => {
        undoToast.hide();
        showAppToast(err instanceof Error ? `削除できませんでした（${err.message}）` : "削除できませんでした");
      },
    });
    showStoreUndo();
  };

  const handleAddMemo = async (storeId: string, text: string) => {
    const target = stores.find((s) => s.id === storeId);
    const memo = await appendStoreMemo(profile, storeId, text, target?.memos.length ?? 0);
    setStores((prev) => prev.map((s) => (s.id === storeId ? { ...s, memos: [memo, ...s.memos] } : s)));
    showToast("メモを追加しました");
  };

  const handleDeleteMemo = async (storeId: string, memo: StoreMemo) => {
    await deleteStoreMemo(storeId, memo);
    setStores((prev) =>
      prev.map((s) => (s.id === storeId ? { ...s, memos: s.memos.filter((m) => m.id !== memo.id) } : s))
    );
    showToast("メモを削除しました");
  };

  // 顧客のメモ欄。追記は stores の更新条件（canEditStore）、削除は本人のメモかリーダーだけ
  const renderMemoPanel = (storeId: string) => {
    const store = stores.find((s) => s.id === storeId);
    if (!store) return null;
    return (
      <StoreMemoPanel
        key={`memo-${store.id}`}
        memos={store.memos}
        legacyNote={getLegacyNote(store.situation)}
        canWrite={canEditStore(store)}
        canDeleteMemo={(m) => isLeader || (m.authorUid !== "" && m.authorUid === profile.uid)}
        onAdd={(text) => handleAddMemo(store.id, text)}
        onDelete={(m) => handleDeleteMemo(store.id, m)}
      />
    );
  };

  // ホームの「結果が入っていないアポ」から来たら、読み込み後にその店を選んで結果を入れる画面を開く
  useEffect(() => {
    if (!openStatusStoreId || loading) return;
    const target = stores.find((s) => s.id === openStatusStoreId);
    onStatusOpened?.();
    if (!target) return;
    setSelectedListStoreId(target.id);
    openEditor(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openStatusStoreId, loading, stores]);

  // ホームの「今週の取材・アポ」から来たら、読み込み後にその店の詳しい画面を開く
  useEffect(() => {
    if (!openStoreId || loading) return;
    const target = stores.find((s) => s.id === openStoreId);
    onStoreOpened?.();
    if (target) openCustomerDetail(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openStoreId, loading, stores]);

  const openEditor = (store: StoreRecord) => {
    if (!canChangeStatus(store)) return;
    setEditingStore(store);
    setApptResult("");
    setApptManualPick(false);
    setEditStatus(STATUS_NEXT_STEP[store.status] ?? store.status);
    setEditApptDate(store.appointmentDate || "");
    setEditApptTime(store.appointmentTime || "");
    setEditInterviewerUid(store.interviewerUid || profile.uid);
    setEditContractDate(store.contractDate || new Date().toISOString().slice(0, 10));
    setEditContractProducts(normalizeProductNameList(store.contractProducts ?? []));
    setEditError("");
    setEditReason("");
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;
    // アポ獲得の店：アポのあとの結果を選ぶ（選ばないと保存しない）
    if (editingStore.status === "アポ獲得" && !apptManualPick) {
      if (!apptResult) {
        setEditError("アポのあとの結果（実施・再調整・失注）を選んでください。");
        return;
      }
      if (apptResult === "done") {
        // 実施：取材タブで、この店の取材の結果を入れる画面を開く（ステータスは取材の結果で変わる）
        const target = editingStore;
        setEditingStore(null);
        if (onApptDone) onApptDone(target);
        else onNavigateTab("recording");
        return;
      }
    }
    if (editStatus === "アポ獲得" && (!editApptDate || !editApptTime)) {
      setEditError("「アポ獲得」の場合は日付と時間の両方を入力してください。");
      return;
    }
    if (editStatus === "契約済み" && !editContractDate) {
      setEditError("「契約済み」の場合は契約日を入力してください。");
      return;
    }
    setSavingEdit(true);
    const interviewerUid = editInterviewerUid || profile.uid;
    const interviewerName = userNameMap.get(interviewerUid) || profile.name;
    try {
      const apptChoice = editingStore.status === "アポ獲得" && !apptManualPick;
      const defaultReason =
        apptChoice && apptResult === "reschedule" ? "再調整（日時を変える）" : apptChoice && apptResult === "lost" ? "失注（断られた）" : "";
      const reasonText = [defaultReason, editReason.trim()].filter(Boolean).join("：");
      const historyEntry = await updateStoreStatus(
        editingStore.id,
        {
          status: editStatus,
          appointmentDate: editApptDate,
          appointmentTime: editApptTime,
          interviewerUid,
          interviewerName,
          contractDate: editContractDate,
          contractProducts: editStatus === "契約済み" ? editContractProducts : [],
        },
        {
          before: {
            status: editingStore.status,
            appointmentDate: editingStore.appointmentDate,
            appointmentTime: editingStore.appointmentTime,
            interviewerName: editingStore.interviewerName,
          },
          by: { uid: profile.uid, name: profile.name },
          reason: reasonText,
        }
      );
      setStores((prev) =>
        prev.map((s) =>
          s.id === editingStore.id
            ? {
                ...s,
                status: editStatus,
                appointmentDate: editStatus === "アポ獲得" ? editApptDate : "",
                appointmentTime: editStatus === "アポ獲得" ? editApptTime : "",
                interviewerUid: editStatus === "アポ獲得" ? interviewerUid : "",
                interviewerName: editStatus === "アポ獲得" ? interviewerName : "",
                contractDate: editStatus === "契約済み" ? editContractDate : "",
                contractProducts: editStatus === "契約済み" ? editContractProducts : [],
                statusHistory: historyEntry ? [historyEntry, ...(s.statusHistory ?? [])] : s.statusHistory,
              }
            : s
        )
      );
      setEditingStore(null);
      showToast("ステータスを更新しました");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-ink">
          {fixedSection === "customers" ? "顧客管理" : fixedSection === "prospects" ? "店舗検索" : "顧客・店舗"}
        </h1>
      </div>

      {/* 「顧客（登録済み）」と「店舗（未登録候補）」の分離タブ（単独タブ時は非表示） */}
      {!fixedSection && (
      <div
        role="tablist"
        aria-label="顧客と店舗の切り替え"
        className="grid grid-cols-2 gap-1.5 rounded-card border border-line bg-surface-2 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === "customers"}
          onClick={() => setSectionTab("customers")}
          className={`min-h-[42px] rounded-control text-xs font-semibold transition-opacity duration-100 active:opacity-80 ${
            sectionTab === "customers"
              ? "bg-accent text-white"
              : "text-sub"
          }`}
        >
          顧客（{scopedStores.length}）
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === "prospects"}
          onClick={() => setSectionTab("prospects")}
          className={`min-h-[42px] rounded-control text-xs font-semibold transition-opacity duration-100 active:opacity-80 ${
            sectionTab === "prospects"
              ? "bg-main text-white"
              : "text-sub"
          }`}
        >
          店舗検索（{unregisteredCandidates.length}）
        </button>
      </div>
      )}

      <Toast message={toast} />
      {undoToast.toast}

      {/* ==================== 顧客（登録済み）セクション ==================== */}
      {sectionTab === "customers" && (
        <div className="space-y-3.5">
          {/* 絞り込み（A案：検索と、範囲・エリア・ジャンル・ステータスのボタン） */}
          <CustomerFilterBar
            value={{
              scope: effectiveScope,
              pref: prefFilter,
              city: cityFilter,
              genres: genreFilters,
              status: statusFilter,
              query: searchText,
            }}
            onChange={(next) => {
              if (next.scope !== undefined) setScopeFilter(next.scope);
              if (next.pref !== undefined) setPrefFilter(next.pref);
              if (next.city !== undefined) setCityFilter(next.city);
              if (next.genres !== undefined) setGenreFilters(next.genres);
              if (next.status !== undefined) setStatusFilter(next.status);
              if (next.query !== undefined) setSearchText(next.query);
            }}
            onReset={resetCustomerFilters}
            resultCount={filteredCustomers.length}
            mineCount={mineStoreCount}
            teamCount={stores.length}
            prefectures={prefectureOptions}
            citiesOf={() => cityOptions}
            genreCounts={genreCounts}
            viewMode={customerViewMode}
            onViewModeChange={setCustomerViewMode}
            onOpenRoute={() => setRouteOpen(true)}
            routeCount={routeCount}
            loading={loading}
          />
          {routeOpen && (
            <RouteSheet
              uid={profile.uid}
              stores={scopedStores}
              userLocation={userLocation}
              mapsApiKey={mapsApiKey}
              planned={routePlan.planned}
              unmatched={routePlan.unmatched}
              onOpenStore={(st) => {
                setRouteOpen(false);
                setRouteCount(loadRouteToday(profile.uid).length);
                openCustomerDetail(st);
              }}
              onClose={() => {
                setRouteOpen(false);
                setRouteCount(loadRouteToday(profile.uid).length);
              }}
            />
          )}

          {!loading && effectiveScope === "mine" && mineStoreCount === 0 && (
            <div className="space-y-2.5 rounded-card border border-dashed border-line bg-surface p-4 text-center">
              <p className="text-sm font-semibold text-ink">あなたの担当店はまだありません</p>
              <p className="text-xs font-medium leading-relaxed text-sub">
                アポ獲得者か取材担当になった店舗が「自分の店舗」に表示されます。チームの顧客は「チーム全体」で確認できます。
              </p>
              {stores.length > 0 && (
                <button
                  type="button"
                  onClick={() => setScopeFilter("team")}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-control bg-accent px-4 text-xs font-semibold text-white"
                >
                  チーム全体を見る（{stores.length}件）
                </button>
              )}
            </div>
          )}

          {!loading && scopedStores.length > 0 && filteredCustomers.length === 0 && hasActiveCustomerFilter && (
            <div className="flex items-center justify-between gap-2 rounded-card border border-line bg-surface px-4 py-3">
              <p className="text-xs font-medium text-sub">絞り込み条件に合う顧客がありません。</p>
              <button
                type="button"
                onClick={resetCustomerFilters}
                className="shrink-0 rounded-badge border border-line-strong bg-surface px-2.5 py-1 text-[11px] font-semibold"
              >
                条件をクリア
              </button>
            </div>
          )}

          {loading ? (
            <p className="py-6 text-center text-xs font-medium text-sub">
              顧客データを読み込み中...
            </p>
          ) : customerViewMode === "map" ? (
            <div className="space-y-0">
              {(geoResolving || unplacedCustomers.length > 0) && (
                <div className="mb-2">
                  <button
                    type="button"
                    aria-expanded={unplacedOpen}
                    disabled={unplacedCustomers.length === 0}
                    onClick={() => setUnplacedOpen((v) => !v)}
                    className="flex min-h-11 w-full items-center gap-2 rounded-control bg-surface px-3 text-left text-[13px] text-ink shadow-card transition-none [-webkit-tap-highlight-color:transparent] enabled:active:bg-surface-2"
                  >
                    <MapPinOff className="h-4 w-4 shrink-0 text-warning-text" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      {unplacedCustomers.length > 0 ? `地図に出せていないお店 ${unplacedCustomers.length}件` : ""}
                      {geoResolving && <span className="ml-1 text-sub">{unplacedCustomers.length > 0 ? "（場所を調べています…）" : "場所を調べています…"}</span>}
                    </span>
                    {unplacedCustomers.length > 0 && <ChevronDown className={`h-4 w-4 shrink-0 text-sub ${unplacedOpen ? "rotate-180" : ""}`} aria-hidden="true" />}
                  </button>
                  {unplacedOpen && unplacedCustomers.length > 0 && (
                    <div className="mt-1 rounded-control bg-surface px-3 py-1 shadow-card">
                      <p className="py-1.5 text-[12px] leading-relaxed text-sub">
                        住所やお店の情報から場所が見つからなかったお店です。お店を開いて住所を直すと、地図に出ます。
                      </p>
                      <ul className="max-h-[40dvh] divide-y divide-line overflow-y-auto">
                        {unplacedCustomers.map((st) => (
                          <li key={st.id}>
                            <button
                              type="button"
                              onClick={() => openCustomerDetail(st)}
                              className="flex min-h-11 w-full items-center gap-2 py-1.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="line-clamp-2 block text-[14px] break-words text-ink">{st.name.trim() || "店名未設定の店舗"}</span>
                                <span className="block truncate text-[12px] text-sub">{st.address.trim() || "住所なし"}</span>
                              </span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              <CustomerMap
                customers={customerMapPins}
                userLocation={userLocation}
                defaultCenter={defaultMapCenter}
                focusTarget={focusTarget}
                mapHeightClass="h-[calc(100dvh-250px-max(env(safe-area-inset-bottom),8px))] min-h-[420px]"
                recenterUserTick={recenterUserTick}
                canDeleteCustomer={(pin) =>
                  isLeader ||
                  stores.some((s) => s.id === pin.id && s.ownerUid === profile.uid)
                }
                onRequestDelete={(pin) =>
                  setDeletingStore({ id: pin.id, name: pin.name.trim() || "店名未設定の店舗" })
                }
                apiKey={mapsApiKey}
                geminiApiKey={geminiApiKey}
                salesRepName={profile.name}
                salesRepUid={profile.uid}
                renderCustomerMemo={(pin) => renderMemoPanel(pin.id)}
                onHandlingClaimed={handleHandlingClaimed}
                hideSelectedCard
                onSelectCustomerOnMap={(pin) => {
                  const st = stores.find((x) => x.id === pin.id);
                  if (st) openCustomerDetail(st);
                }}
              />
              <ModalPortal>
              <section
                aria-label="顧客一覧シート"
                style={customerSheet.style}
                className={`fixed inset-x-0 bottom-[calc(60px+max(env(safe-area-inset-bottom),8px)+var(--gurupo-update-h,0px))] z-30 mx-auto flex max-w-md flex-col overflow-hidden rounded-t-sheet border border-line px-3 pt-2 pb-1 shadow-raised md:max-w-3xl lg:max-w-5xl xl:max-w-6xl ${
                activeCandidate ? "bg-canvas" : "bg-surface"
              }`}
              >
                <div
                  {...customerSheet.handlers}
                  className="flex w-full shrink-0 cursor-grab flex-col items-center gap-1.5 pb-1.5 select-none touch-none"
                >
                  <div className="h-1.5 w-12 rounded-full bg-line-strong" />
                  <div className="flex w-full items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomerSheetLevel((lv) => (lv === 0 ? 1 : lv === 1 ? 2 : 0))}
                      className="min-w-0 flex-1 text-left text-xs font-semibold text-ink"
                    >
                      {activeCustomer ? (
                        // お店の詳細を見ている間は、どのお店か分かるよう店名を上に固定して出す
                        <span className="block truncate text-sm font-semibold text-ink">
                          {activeCustomer.name.trim() || "店名未設定の店舗"}
                        </span>
                      ) : (
                        `登録顧客 ${filteredCustomers.length}件（上にはじくと開きます）`
                      )}
                    </button>
                    {activeCustomer && (
                      <button
                        type="button"
                        onClick={() => setActiveCustomerId(null)}
                        className="min-h-[44px] shrink-0 rounded-full border border-line bg-surface px-3 text-[11px] font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                      >
                        一覧に戻る
                      </button>
                    )}
                  </div>
                </div>
                {customerSheet.showBody && activeCustomer && (
                  <div className="min-h-0 flex-1 overflow-y-auto pb-4">
                    <CustomerDetailBody
                      key={activeCustomer.id}
                      store={activeCustomer}
                      rich={candidateRichMap[customerRichKey(activeCustomer)]}
                      mapsApiKey={mapsApiKey}
                      tab={customerDetailTab}
                      onTab={(t) => {
                        setCustomerDetailTab(t);
                        // 営業情報は長いので、下からの画面を全部の高さまで広げる
                        if (t === "sales") setCustomerSheetLevel(2);
                      }}
                      nowTick={nowTick}
                      ownerName={resolveOwnerName(activeCustomer)}
                      interviewerName={
                        (activeCustomer.interviewerUid && userNameMap.get(activeCustomer.interviewerUid)) ||
                        activeCustomer.interviewerName
                      }
                      canChangeStatus={canChangeStatus(activeCustomer)}
                      onChangeStatus={() => openEditor(activeCustomer)}
                      onOpenRecords={() =>
                        onOpenStoreRecords
                          ? onOpenStoreRecords({ id: activeCustomer.id, name: activeCustomer.name })
                          : onNavigateTab("recording")
                      }
                      onShowOnMap={() => {
                        handleFocusOnMap(activeCustomer);
                        setCustomerSheetLevel(1);
                      }}
                      info={
                        <>
                          <NextProductsCard uid={profile.uid} contractProducts={activeCustomer.contractProducts} onLearnMore={onOpenTraining} />
                          <VisitLogCard
                            profile={profile}
                            storeId={activeCustomer.id}
                            storeName={activeCustomer.name.trim() || "店名未設定の店舗"}
                            storePhone={activeCustomer.phone || undefined}
                          />
                          <ContractChecklistCard
                            uid={profile.uid}
                            storeId={activeCustomer.id}
                            contractProducts={activeCustomer.contractProducts}
                          />
                          <ContractTermsCard
                            key={`terms-${activeCustomer.id}`}
                            profile={{ uid: profile.uid, name: profile.name }}
                            storeId={activeCustomer.id}
                            contractProducts={activeCustomer.contractProducts}
                            terms={activeCustomer.contractTerms ?? []}
                            canEdit={canChangeStatus(activeCustomer)}
                            onSaved={(terms) =>
                              setStores((prev) => prev.map((s) => (s.id === activeCustomer.id ? { ...s, contractTerms: terms } : s)))
                            }
                          />
                          <button
                            type="button"
                            aria-expanded={trainingStoreId === activeCustomer.id}
                            onClick={() => setTrainingStoreId((cur) => (cur === activeCustomer.id ? null : activeCustomer.id))}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-control border border-accent bg-surface px-3 text-[12px] font-bold text-accent"
                          >
                            <ClipboardList className="h-4 w-4" aria-hidden="true" />
                            {trainingStoreId === activeCustomer.id ? "提案中の商材を閉じる" : "提案中の商材（カンペ）"}
                          </button>
                          {trainingStoreId === activeCustomer.id && (
                            <StoreTrainingShortcuts
                              storeId={activeCustomer.id}
                              uid={profile.uid}
                              contractProducts={activeCustomer.contractProducts}
                              onLearnMore={onOpenTraining}
                            />
                          )}
                          {renderMemoPanel(activeCustomer.id)}
                        </>
                      }
                      sales={
                        <SalesInsightPanel
                          key={`cust-sheet-${activeCustomer.id}`}
                          target={{
                            id: activeCustomer.id,
                            name: activeCustomer.name,
                            address: activeCustomer.address,
                            placeId: activeCustomer.placeId,
                          }}
                          mapsApiKey={mapsApiKey}
                          geminiApiKey={geminiApiKey}
                          salesRepName={profile.name}
                          profile={{ uid: profile.uid, name: profile.name }}
                          registeredStoreId={activeCustomer.id}
                          registeredStoreStatus={activeCustomer.status}
                          onHandlingClaimed={handleHandlingClaimed}
                          embedded
                          links={(() => {
                            const r = candidateRichMap[customerRichKey(activeCustomer)];
                            return {
                              phone: activeCustomer.phone || r?.phone || undefined,
                              email: r?.email,
                              websiteUrl: r?.websiteUrl,
                              gourmetLinks: r?.gourmetLinks,
                              snsLinks: r?.snsLinks,
                              siteText: r?.siteText,
                              webText: r?.materialText,
                              reviewSources: r?.reviewSources,
                              loading: Boolean(r?.loading),
                            };
                          })()}
                        />
                      }
                    />
                  </div>
                )}
                {customerSheet.showBody && !activeCustomer && (
                  <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pb-4">
                    {filteredCustomers.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          handleFocusOnMap(st);
                          openCustomerDetail(st);
                        }}
                        className="flex w-full items-center justify-between rounded-control border border-line bg-surface p-2.5 text-left"
                      >
                        <GenreTile genre={st.genre} name={st.name} size="sm" />
                        <div className="min-w-0 flex-1 px-2.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className={`rounded-badge px-1.5 py-0.5 text-[11px] font-semibold ${getStatusToken(st.status).badgeClass}`}>
                              {statusWithSymbol(st.status)}
                            </span>
                            <HandlingBadge store={st} now={nowTick} />
                          </div>
                          <p className="mt-1 line-clamp-2 break-words text-xs font-semibold text-ink">{st.name}</p>
                          <p className="truncate text-xs text-sub">{st.address}</p>
                        </div>
                        <span className="shrink-0 text-xs font-medium text-main-text">詳しく</span>
                      </button>
                    ))}
                  </div>
                )}
              </section>
              </ModalPortal>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="rounded-card border border-line bg-surface p-5 text-center text-xs font-medium text-sub">
              {scopedStores.length === 0
                ? effectiveScope === "mine"
                  ? "担当店が登録されると、ここに一覧で表示されます。"
                  : "まだ顧客が登録されていません。「店舗」タブの周辺検索から登録できます。"
                : "絞り込み条件に合う顧客がありません。"}
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
              {filteredCustomers.map((store, idx) => {
                const salesOpen = selectedListStoreId === store.id;
                const memoOpen = memoListStoreId === store.id;
                const rich = candidateRichMap[customerRichKey(store)];
                return (
                  <CustomerListCard
                    key={store.id}
                    store={store}
                    index={idx}
                    today={todayYmd}
                    nowTick={nowTick}
                    photoUrl={rich?.photos[0]?.url}
                    ownerName={resolveOwnerName(store)}
                    interviewerName={(store.interviewerUid && userNameMap.get(store.interviewerUid)) || store.interviewerName}
                    canDelete={isLeader || store.ownerUid === profile.uid}
                    onDelete={() => setDeletingStore({ id: store.id, name: store.name.trim() || "店名未設定の店舗" })}
                    canChangeStatus={canChangeStatus(store)}
                    onChangeStatus={() => openEditor(store)}
                    onMap={() => handleFocusOnMap(store)}
                    salesOpen={salesOpen}
                    onToggleSales={() => {
                      // 開く中身は1つだけ（営業情報とメモを同時に開かない）
                      setSelectedListStoreId((prev) => (prev === store.id ? null : store.id));
                      setMemoListStoreId(null);
                    }}
                    memoOpen={memoOpen}
                    onToggleMemo={() => {
                      setMemoListStoreId((prev) => (prev === store.id ? null : store.id));
                      setSelectedListStoreId(null);
                    }}
                    onOpenRecords={() =>
                      onOpenStoreRecords ? onOpenStoreRecords({ id: store.id, name: store.name }) : onNavigateTab("recording")
                    }
                    expanded={
                      memoOpen || salesOpen ? (
                        <>
                          {memoOpen && (
                            <>
                              <button
                                type="button"
                                aria-expanded={trainingStoreId === store.id}
                                onClick={() => setTrainingStoreId((cur) => (cur === store.id ? null : store.id))}
                                className="inline-flex min-h-[44px] items-center gap-1 rounded-control border border-accent bg-surface px-3 text-[12px] font-bold text-accent"
                              >
                                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                                {trainingStoreId === store.id ? "提案中の商材を閉じる" : "提案中の商材（カンペ）"}
                              </button>
                              {trainingStoreId === store.id && (
                                <StoreTrainingShortcuts
                                  storeId={store.id}
                                  uid={profile.uid}
                                  contractProducts={store.contractProducts}
                                  onLearnMore={onOpenTraining}
                                />
                              )}
                              {renderMemoPanel(store.id)}
                            </>
                          )}
                          {salesOpen && (
                            <SalesInsightPanel
                              key={`list-${store.id}`}
                              target={{ id: store.id, name: store.name, address: store.address, placeId: store.placeId }}
                              mapsApiKey={mapsApiKey}
                              geminiApiKey={geminiApiKey}
                              salesRepName={profile.name}
                              profile={{ uid: profile.uid, name: profile.name }}
                              registeredStoreId={store.id}
                              registeredStoreStatus={store.status}
                              onHandlingClaimed={handleHandlingClaimed}
                            />
                          )}
                          {isHandlingActive(store, nowTick) && store.handlingUid === profile.uid && !canChangeStatus(store) && (
                            <p className="text-[11px] text-sub">ステータスの変更は担当者のみです</p>
                          )}
                        </>
                      ) : undefined
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== 店舗（周辺検索の未登録候補：地図＋ボトムシート統合UI） ==================== */}
      {sectionTab === "prospects" && (
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            {/* ジャンル絞り込み（複数同時選択対応） */}
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-sub">
              <span>
                {selectedGenres.length === 0
                  ? "ジャンル：すべて（複数選択可）"
                  : `選択中(${selectedGenres.length})：${selectedGenres.join("・")}`}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGenreDrawerOpen((prev) => !prev)}
                className={`min-h-[30px] shrink-0 rounded-full border-2 px-2.5 text-[11px] font-semibold ${
                  genreDrawerOpen
                    ? "border-main bg-main text-on-main"
                    : "border-line-strong bg-canvas text-ink"
                }`}
              >
                {genreDrawerOpen ? "ジャンル閉じる" : `全ジャンル(${RESTAURANT_GENRES.length})`}
              </button>
              <div className="flex flex-1 gap-1 overflow-x-auto gurupo-hscroll pb-0.5">
                {RESTAURANT_GENRES.map((genre) => {
                  const active =
                    genre === "すべて"
                      ? selectedGenres.length === 0
                      : selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenreAndSearch(genre)}
                      className={`min-h-[30px] shrink-0 rounded-full border-2 px-2.5 text-[11px] font-semibold transition-opacity duration-100 active:opacity-80 ${
                        active
                          ? "border-main bg-main text-white"
                          : "border-line bg-surface text-sub"
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            {genreDrawerOpen && (
              <div className="grid max-h-48 grid-cols-3 gap-1.5 overflow-y-auto rounded-card border border-line bg-surface p-2.5 sm:grid-cols-5">
                {RESTAURANT_GENRES.map((genre) => {
                  const active =
                    genre === "すべて"
                      ? selectedGenres.length === 0
                      : selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenreAndSearch(genre)}
                      className={`min-h-[32px] truncate rounded-control border px-2 text-xs font-semibold ${
                        active
                          ? "border-main bg-main text-white"
                          : "border-line bg-surface text-sub"
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleSearchPlaceText} className="flex min-w-0 gap-1.5">
              <input
                type="text"
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="駅名・エリアで検索（例：難波駅）"
                className="min-h-[38px] min-w-0 w-0 flex-1 rounded-control border-2 border-line-strong bg-surface px-3 text-xs font-semibold focus:border-main focus:outline-none"
              />
              <button
                type="submit"
                disabled={searchingPlaces}
                className="min-h-[38px] rounded-control bg-accent px-3 text-xs font-semibold text-white active:opacity-80 disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none"
              >
                検索
              </button>
              <button
                type="button"
                disabled={searchingPlaces}
                onClick={handleSearchCurrentLocation}
                aria-label="現在地周辺を検索"
                className="flex min-h-[38px] items-center gap-1 rounded-control border-2 border-line-strong bg-surface px-2.5 text-xs font-semibold text-ink active:opacity-80 disabled:opacity-60"
              >
                <LocateFixed className="h-4 w-4 text-main-text" />
                <span className="hidden sm:inline">現在地</span>
              </button>
            </form>

            {placeError && (
              <p role="alert" className="text-xs font-semibold text-error-text">
                {placeError}
              </p>
            )}
          </div>

          {/* 広いマップ ＋ スライドアップ式ボトムシート（初期は最小化） */}
          <div className="space-y-0">
            <CustomerMap
              customers={[]}
              candidates={prospectCandidates.slice(0, visibleCandidateCount)}
              registeredPlaceIds={registeredPlaceIds}
              focusCandidateTarget={focusCandidateTarget}
              teamMembers={teamMembers}
              defaultInterviewerUid={profile.uid}
              existingStores={stores}
              onRegisterCandidate={(cand, chosenStatus, appt, memo) =>
                void handleRegisterCandidate(cand, chosenStatus, appt, memo)
              }
              registeringPlaceId={registeringPlaceId}
              showLegend
              showEmptyHint={false}
              mapHeightClass="h-[calc(100dvh-250px-max(env(safe-area-inset-bottom),8px))] min-h-[420px]"
              userLocation={userLocation}
              defaultCenter={defaultMapCenter}
              onCenterChanged={(c) => setMapCenter(c)}
              onSearchThisArea={(c, b) => void handleSearchMapCenter(c, b)}
              recenterUserTick={recenterUserTick}
              onSelectCandidateOnMap={handleSelectCandidateOnMap}
              hideSelectedCard
              searchingArea={searchingPlaces}
              apiKey={mapsApiKey}
              geminiApiKey={geminiApiKey}
              salesRepName={profile.name}
            />

            <ModalPortal>
            <section
              aria-label="周辺検索候補リスト"
              style={{
                height:
                  liveSheetHeight !== null
                    ? `${liveSheetHeight}px`
                    : prospectSheetLevel === 2
                    ? "calc(100dvh - 68px - max(env(safe-area-inset-bottom),8px))"
                    : prospectSheetLevel === 1
                    ? "48dvh"
                    : "60px",
                transition:
                  liveSheetHeight !== null
                    ? "none"
                    : "height 300ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="fixed inset-x-0 bottom-[calc(60px+max(env(safe-area-inset-bottom),8px)+var(--gurupo-update-h,0px))] z-30 mx-auto flex max-w-md flex-col overflow-hidden rounded-t-sheet border border-line bg-surface px-3 pt-2 pb-1 shadow-raised md:max-w-3xl lg:max-w-5xl xl:max-w-6xl"
            >
              <div
                onTouchStart={(e) => {
                  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
                  const baseH =
                    prospectSheetLevel === 2
                      ? Math.round(vh * 0.86)
                      : prospectSheetLevel === 1
                      ? Math.round(vh * 0.48)
                      : 64;
                  setSheetTouchStartY(e.touches[0]?.clientY ?? null);
                  setSheetTouchStartTime(Date.now());
                  setSheetDragStartHeight(baseH);
                  setLiveSheetHeight(baseH);
                }}
                onTouchMove={(e) => {
                  if (sheetTouchStartY === null) return;
                  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
                  const curY = e.touches[0]?.clientY ?? sheetTouchStartY;
                  const dy = sheetTouchStartY - curY;
                  const nextH = Math.max(64, Math.min(Math.round(vh * 0.9), sheetDragStartHeight + dy));
                  setLiveSheetHeight(nextH);
                }}
                onTouchEnd={(e) => {
                  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
                  const h0 = 64;
                  const h1 = Math.round(vh * 0.48);
                  const h2 = Math.round(vh * 0.86);
                  const endY = e.changedTouches[0]?.clientY ?? sheetTouchStartY ?? 0;
                  const dy = (sheetTouchStartY ?? endY) - endY;
                  const dt = Math.max(1, Date.now() - sheetTouchStartTime);
                  const velocity = Math.abs(dy) / dt;
                  const finalH = liveSheetHeight ?? sheetDragStartHeight;
                  setLiveSheetHeight(null);
                  setSheetTouchStartY(null);

                  if (dy > 20) {
                    setProspectSheetLevel((lv) => {
                      if (lv === 1) return 2;
                      if (lv === 0) return finalH >= h1 + (h2 - h1) * 0.45 || velocity >= 0.75 ? 2 : 1;
                      return 2;
                    });
                  } else if (dy < -20) {
                    setProspectSheetLevel((lv) => {
                      if (lv === 1) return 0;
                      if (lv === 2) return finalH <= h0 + (h1 - h0) * 0.45 || velocity >= 0.75 ? 0 : 1;
                      return 0;
                    });
                  } else {
                    const d0 = Math.abs(finalH - h0);
                    const d1 = Math.abs(finalH - h1);
                    const d2 = Math.abs(finalH - h2);
                    if (d0 <= d1 && d0 <= d2) setProspectSheetLevel(0);
                    else if (d1 <= d2) setProspectSheetLevel(1);
                    else setProspectSheetLevel(2);
                  }
                }}
                onPointerDown={(e) => {
                  if (e.pointerType === "mouse") {
                    setSheetTouchStartY(e.clientY);
                    setSheetTouchStartTime(Date.now());
                  }
                }}
                onPointerUp={(e) => {
                  if (e.pointerType === "mouse" && sheetTouchStartY !== null) {
                    const dy = sheetTouchStartY - e.clientY;
                    if (dy > 20) setProspectSheetLevel((lv) => (lv === 0 ? 1 : 2));
                    else if (dy < -20) setProspectSheetLevel((lv) => (lv === 2 ? 1 : 0));
                    setSheetTouchStartY(null);
                  }
                }}
                className="flex w-full shrink-0 cursor-grab flex-col items-center gap-1.5 pb-1.5 select-none touch-none"
              >
                <div className="h-1.5 w-12 rounded-full bg-line-strong" />
                <div className="flex w-full items-center justify-between gap-2 text-xs font-semibold text-ink">
                  <button
                    type="button"
                    onClick={() =>
                      setProspectSheetLevel((lv) => (lv === 0 ? 1 : lv === 1 ? 2 : 0))
                    }
                    className={`min-w-0 flex-1 text-left ${activeCandidate ? "min-h-[24px]" : ""}`}
                  >
                    {activeCandidate ? (
                      // 開いているときは店名を写真の上に出すので、ここでは出さない（2回出さない）。たたんだときだけ出す
                      <span className={prospectSheetLevel === 0 ? "block truncate text-sm font-semibold text-ink" : "sr-only"}>
                        {activeCandidate.name}
                      </span>
                    ) : prospectCandidates.length === 0
                      ? searchingPlaces
                        ? "周辺候補を検索中..."
                        : candidates.length === 0
                        ? "周辺候補：未検索（検索するとここに出ます）"
                        : "周辺候補：0件（タップで理由を表示）"
                      : `周辺候補 ${Math.min(prospectCandidates.length, visibleCandidateCount)} / ${prospectCandidates.length}件${
                          prospectCandidates.length > unregisteredCandidates.length
                            ? `（登録済み ${prospectCandidates.length - unregisteredCandidates.length}件）`
                            : ""
                        }`}
                  </button>
                </div>
              </div>

              {(prospectSheetLevel > 0 || (liveSheetHeight !== null && liveSheetHeight > 84)) && (
                <div className="flex min-h-0 flex-1 flex-col">
                  {!activeCandidate && (
                  <div className="mb-2 mt-1">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sub" />
                      <input
                        type="text"
                        value={prospectFilterText}
                        onChange={(e) => setProspectFilterText(e.target.value)}
                        placeholder="候補を絞り込み"
                        className="min-h-[34px] w-full rounded-badge border border-line-strong bg-surface pl-8 pr-2 text-xs font-medium focus:border-main focus:outline-none"
                      />
                    </div>
                  </div>
                  )}

                  {prospectCandidates.length === 0 ? (
                    <div className="rounded-card bg-surface p-4 text-center shadow-card">
                      <p className="text-xs font-medium text-sub">{prospectEmptyMessage}</p>
                      {candidates.length === 0 && !searchingPlaces && (
                        <button
                          type="button"
                          onClick={handleSearchCurrentLocation}
                          className="mx-auto mt-3 flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2 rounded-control border border-line bg-surface px-4 text-sm font-semibold text-main-text active:bg-surface-2 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                        >
                          <Search className="h-4 w-4" aria-hidden="true" />
                          <span>この近くのお店を探す</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      ref={prospectScrollRef}
                      onScroll={(e) => {
                        if (activeCandidate) return;
                        const el = e.currentTarget;
                        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
                          void loadMoreCandidates();
                        }
                      }}
                      className="min-h-0 flex-1 overflow-y-auto pb-4 pr-0.5"
                    >
                      {activeCandidate ? (
                        (() => {
                          const cand = activeCandidate;
                          const registeredStore = registeredByPlace.get(cand.placeId) ?? stores.find((st) => st.placeId === cand.placeId);
                          const activeDetailTab = detailTabMap[cand.placeId] ?? "basic";
                          const chosenStatus = candidateStatusMap[cand.placeId] ?? "キック";
                          // スマホで下に固定している間だけ、登録の欄を1行にたたむ（「ステータスを選ぶ」で開く）
                          const regPinned = prospectSheetLevel === 2 && activeDetailTab !== "sales" && !registeredStore;
                          const regOpen = !regPinned || Boolean(candRegOpenMap[cand.placeId]);
                          const appt = candidateApptMap[cand.placeId] ?? { date: "", time: "" };
                          const candErr = candidateErrorMap[cand.placeId] ?? "";
                          const distLabel = formatTravelTimeLabel(candidateTravelMap[cand.placeId], cand.distanceMeters);
                          const rich = candidateRichMap[cand.placeId];
                          const phone = cand.phone || rich?.phone || "";
                          const genreInfo = resolveStoreGenre(cand.genre, cand.name);
                          const googleCount = (rich?.reviewSources ?? []).find((s) => s.source === "Google")?.count ?? "";
                          const subtitle = [
                            genreInfo.bucket?.label ?? "",
                            distLabel ?? "",
                          ]
                            .filter(Boolean)
                            .join(" ・ ");
                          const photos: string[] = [];
                          const addPhoto = (u?: string) => {
                            if (u && !photos.includes(u)) photos.push(u);
                          };
                          (rich?.photos ?? []).forEach((rp) => addPhoto(rp.url));
                          const openTab = (id: "basic" | "sales" | "photos" | "reviews") => {
                            setDetailTabMap((prev) => ({ ...prev, [cand.placeId]: id }));
                            // 営業情報は長いので、下からの画面を全部の高さまで広げる
                            if (id === "sales") setProspectSheetLevel(2);
                            ensureCandidateRichDetails(cand);
                          };
                          const actionClass =
                            "flex min-h-[44px] items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-2 text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";
                          const fieldClass =
                            "min-h-[44px] w-full rounded-control border border-line-strong bg-surface px-2 text-sm text-ink focus:border-main focus:outline-none";
                          const registerStage = registeredStore ? stageOf(registeredStore.status) : stageOf(chosenStatus);
                          return (
                            <article aria-label={`${cand.name}の詳細`} className="space-y-3 pt-1 md:space-y-4">
                              {/* 上：写真の格子。店名は写真の上に1回だけ */}
                              <DetailPhotoHero
                                photos={photos}
                                totalPhotos={photos.length}
                                genre={cand.genre}
                                name={cand.name}
                                subtitle={subtitle}
                                loading={Boolean(rich?.loading)}
                                onShowAllPhotos={() => openTab("photos")}
                                onBack={() => setActiveCandidateId(null)}
                                badge={
                                  registeredStore ? (
                                    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${getStatusToken(registeredStore.status).badgeClass}`}>
                                      {statusWithSymbol(registeredStore.status)}
                                    </span>
                                  ) : (
                                    <span className="inline-block rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-bold text-kick-text">未登録</span>
                                  )
                                }
                              />

                              <div className="space-y-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-start md:gap-4 md:space-y-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-5">
                                {/* 左：お店のこと */}
                                <div className="space-y-3 md:space-y-4">
                                  <div className="grid grid-cols-3 gap-2">
                                    {phone ? (
                                      <a href={`tel:${phone}`} className={actionClass}>
                                        <Phone className="h-4 w-4 text-main-text" aria-hidden="true" />
                                        <span>電話</span>
                                      </a>
                                    ) : (
                                      <span className={`${actionClass} text-sub`} aria-disabled="true">
                                        <Phone className="h-4 w-4" aria-hidden="true" />
                                        <span>電話なし</span>
                                      </span>
                                    )}
                                    <a
                                      href={`https://www.google.com/maps/dir/?api=1&destination=${cand.lat},${cand.lng}&destination_place_id=${encodeURIComponent(cand.placeId)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={actionClass}
                                    >
                                      <Navigation className="h-4 w-4 text-main-text" aria-hidden="true" />
                                      <span>経路</span>
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProspectSheetLevel(1);
                                        setFocusCandidateTarget({ placeId: cand.placeId, lat: cand.lat, lng: cand.lng, nonce: Date.now() });
                                      }}
                                      className={actionClass}
                                    >
                                      <LocateFixed className="h-4 w-4 text-main-text" aria-hidden="true" />
                                      <span>地図で見る</span>
                                    </button>
                                  </div>

                                  <section className="rounded-card bg-surface px-4 pb-2 shadow-card">
                                    {/* 切り替え：基本 / 営業情報 / 写真 / 口コミ（登録は右の欄に分けた） */}
                                    <div role="tablist" className="flex border-b border-line">
                                      {([
                                        { id: "basic", label: "基本" },
                                        { id: "sales", label: "営業情報" },
                                        { id: "photos", label: "写真" },
                                        { id: "reviews", label: "口コミ" },
                                      ] as const).map((t) => {
                                        const on = activeDetailTab === t.id;
                                        return (
                                          <button
                                            key={t.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={on}
                                            onClick={() => openTab(t.id)}
                                            className={`relative min-h-[44px] flex-1 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                                              on ? "font-semibold text-main-text" : "font-medium text-sub"
                                            }`}
                                          >
                                            {t.label}
                                            {on && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-main" />}
                                          </button>
                                        );
                                      })}
                                    </div>

                                    {activeDetailTab === "basic" && (
                                      <ul className="divide-y divide-line text-[13px] text-ink">
                                        {cand.address && (
                                          <li className="flex items-start gap-2.5 py-3">
                                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                                            <span className="w-14 shrink-0 text-sub">住所</span>
                                            <span className="min-w-0">{cand.address}</span>
                                          </li>
                                        )}
                                        {phone && (
                                          <li className="flex items-center gap-2.5 py-3">
                                            <Phone className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                                            <span className="w-14 shrink-0 text-sub">電話</span>
                                            <a href={`tel:${phone}`} className="text-main-text">
                                              {phone}
                                            </a>
                                          </li>
                                        )}
                                        <li className="flex items-start gap-2.5 py-3">
                                          <Globe className="mt-0.5 h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                                          <span className="w-14 shrink-0 pt-0.5 text-sub">リンク</span>
                                          <StoreLinkPills
                                            websiteUrl={rich?.websiteUrl}
                                            snsLinks={rich?.snsLinks}
                                            gourmetLinks={rich?.gourmetLinks}
                                            loading={Boolean(rich?.loading)}
                                          />
                                        </li>
                                      </ul>
                                    )}

                                    {activeDetailTab === "sales" && (
                                      <div className="py-3">
                                        <SalesInsightPanel
                                          key={`cand-list-${cand.placeId}`}
                                          target={{ id: cand.placeId, name: cand.name, address: cand.address, placeId: cand.placeId }}
                                          registeredStoreId={registeredStore?.id}
                                          registeredStoreStatus={registeredStore?.status}
                                          onCopyUnregistered={registeredStore ? undefined : () => void handleRegisterCandidate(cand, "対応中")}
                                          mapsApiKey={mapsApiKey}
                                          geminiApiKey={geminiApiKey}
                                          salesRepName={profile.name}
                                          embedded
                                          links={{
                                            phone: phone || undefined,
                                            email: rich?.email,
                                            websiteUrl: rich?.websiteUrl,
                                            gourmetLinks: rich?.gourmetLinks,
                                            snsLinks: rich?.snsLinks,
                                            siteText: rich?.siteText,
                                            webText: rich?.materialText,
                                            reviewSources: rich?.reviewSources,
                                            loading: Boolean(rich?.loading),
                                          }}
                                        />
                                      </div>
                                    )}

                                    {activeDetailTab === "photos" && (
                                      <div className="py-3">
                                        <StoreRichMediaSection
                                          mode="photos"
                                          photos={rich?.photos ?? []}
                                          reviewSources={[]}
                                          loading={Boolean(rich?.loading)}
                                        />
                                      </div>
                                    )}

                                    {activeDetailTab === "reviews" && (
                                      <div className="space-y-3 py-3">
                                        <StoreRichMediaSection
                                          mode="reviews"
                                          photos={[]}
                                          reviewSources={rich?.reviewSources ?? []}
                                          loading={Boolean(rich?.loading)}
                                        />
                                        <ReviewSourceLinks
                                          name={cand.name}
                                          placeId={cand.placeId}
                                          googleCount={googleCount}
                                          links={[...(rich?.gourmetLinks ?? []), ...(rich?.snsLinks ?? [])]}
                                        />
                                      </div>
                                    )}
                                  </section>

                                  {/* Google の写真・評価・口コミ・電話（Google の公式の部品。タブを切り替えても読み直さないよう、ここに1つだけ置く） */}
                                  <GooglePlaceDetails
                                    key={`gpd-${cand.placeId}`}
                                    placeId={cand.placeId}
                                    name={cand.name}
                                    apiKey={mapsApiKey}
                                    className={activeDetailTab === "sales" ? "hidden" : ""}
                                  />

                                  {/* 左下：スマホは口コミを1件、iPad・PC は話のきっかけ（営業情報を開いている間は重なるので出さない） */}
                                  {activeDetailTab !== "reviews" && (
                                    <ReviewPeek sources={rich?.reviewSources ?? []} limit={1} className="md:hidden" />
                                  )}
                                  {activeDetailTab !== "sales" && (
                                    <div className="hidden md:block">
                                      <TalkHookCard
                                        target={{ id: cand.placeId, name: cand.name, address: cand.address, placeId: cand.placeId }}
                                        onOpenSales={() => openTab("sales")}
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* 右：顧客に登録（スマホは画面の下に固定） */}
                                <section
                                  aria-label="顧客に登録"
                                  className={`${Q_CARD} md:static md:mx-0 md:rounded-b-card md:p-5 md:shadow-card ${regOpen ? "p-4" : "p-2.5"} ${
                                    // スマホで全部の高さまで広げたときだけ、登録の欄を下に固定する（たたんだ1行。登録済みの店は固定しない）。
                                    // 営業情報では固定しない（営業文に重なって動いて見えるため。コピーすれば「対応中」で登録される）
                                    regPinned ? "sticky bottom-0 z-10 -mx-3 rounded-b-none shadow-raised" : ""
                                  }`}
                                >
                                  <QDecor tone="main" />
                                  <div className="hidden items-center justify-between gap-2 md:flex">
                                    <span className={qPill("main")}>
                                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                                      {registeredStore ? "登録済み" : "顧客に登録"}
                                    </span>
                                    <span className="text-[11px] text-sub">
                                      {registeredStore ? `担当：${registeredStore.ownerName || "担当者"}` : "どこから始める？"}
                                    </span>
                                  </div>
                                  <div className={regOpen ? "" : "hidden md:block"}>
                                    <StageTrack
                                      index={0}
                                      stage={registerStage}
                                      large
                                      className="px-1 md:mt-4"
                                      lost={registeredStore ? isLostStatus(registeredStore.status) : false}
                                    />
                                  </div>

                                  {registeredStore ? (
                                    <p className="mt-3 text-xs leading-relaxed text-sub">
                                      このお店はもうステータスが付いているので、店舗検索からは変えられません。変えるときは「顧客」の一覧から開いてください。
                                    </p>
                                  ) : (
                                    <div className={`space-y-3 md:mt-4 ${regOpen ? "mt-3" : ""}`}>
                                      <div id={`cand-reg-${cand.placeId}`} className={`space-y-3 ${regOpen ? "" : "hidden md:block"}`}>
                                      <div className="grid grid-cols-3 gap-2" role="group" aria-label="訪問の結果">
                                        {REGISTRATION_STATUS_LIST.map((st) => (
                                          <button
                                            key={st}
                                            type="button"
                                            aria-pressed={chosenStatus === st}
                                            onClick={() => {
                                              setCandidateStatusMap((prev) => ({ ...prev, [cand.placeId]: st }));
                                              setCandidateErrorMap((prev) => ({ ...prev, [cand.placeId]: "" }));
                                              if (st === "アポ獲得") {
                                                const def = getDefaultApptDateTime();
                                                const nextDate = appt.date || def.date;
                                                const nextTime = appt.time || def.time;
                                                if (!appt.date || !appt.time) {
                                                  setCandidateApptMap((prev) => ({
                                                    ...prev,
                                                    [cand.placeId]: { ...appt, date: nextDate, time: nextTime },
                                                  }));
                                                }
                                                runCandidateBufferCheck(cand, nextDate, nextTime, appt.interviewerUid || profile.uid);
                                              }
                                            }}
                                            className={`min-h-[44px] rounded-control border text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                                              chosenStatus === st
                                                ? "border-main bg-main-soft font-bold text-main-text"
                                                : "border-line bg-surface font-medium text-ink active:bg-surface-2"
                                            }`}
                                          >
                                            {st}
                                          </button>
                                        ))}
                                      </div>

                                      {chosenStatus === "アポ獲得" && (
                                        <div className="gurupo-drop-reveal space-y-2">
                                          <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
                                            <input
                                              type="date"
                                              aria-label={`${cand.name}のアポ日付`}
                                              value={appt.date}
                                              onChange={(e) => {
                                                const nextDate = e.target.value;
                                                setCandidateApptMap((prev) => ({ ...prev, [cand.placeId]: { ...appt, date: nextDate } }));
                                                setCandidateErrorMap((prev) => ({ ...prev, [cand.placeId]: "" }));
                                                runCandidateBufferCheck(cand, nextDate, appt.time, appt.interviewerUid || profile.uid);
                                              }}
                                              className={fieldClass}
                                            />
                                            <select
                                              aria-label={`${cand.name}のアポ時間（5分刻み）`}
                                              value={appt.time || getDefaultApptDateTime().time}
                                              onChange={(e) => {
                                                const nextTime = e.target.value;
                                                setCandidateApptMap((prev) => ({ ...prev, [cand.placeId]: { ...appt, time: nextTime } }));
                                                setCandidateErrorMap((prev) => ({ ...prev, [cand.placeId]: "" }));
                                                runCandidateBufferCheck(cand, appt.date, nextTime, appt.interviewerUid || profile.uid);
                                              }}
                                              className={fieldClass}
                                            >
                                              {TIME_OPTIONS_5MIN.map((tm) => (
                                                <option key={tm} value={tm}>
                                                  {tm}
                                                </option>
                                              ))}
                                            </select>
                                            <select
                                              aria-label={`${cand.name}の取材担当`}
                                              value={appt.interviewerUid || profile.uid}
                                              onChange={(e) => {
                                                const nextIv = e.target.value;
                                                setCandidateApptMap((prev) => ({ ...prev, [cand.placeId]: { ...appt, interviewerUid: nextIv } }));
                                                runCandidateBufferCheck(cand, appt.date, appt.time, nextIv);
                                              }}
                                              className={`${fieldClass} col-span-2 lg:col-span-1`}
                                            >
                                              {teamMembers.map((m) => (
                                                <option key={m.uid} value={m.uid}>
                                                  担当：{m.name}
                                                </option>
                                              ))}
                                            </select>
                                          </div>
                                          {candidateWarningMap[cand.placeId] && (
                                            <div role="alert" className="space-y-1 rounded-control bg-warning-soft p-3 text-xs text-warning-text">
                                              <p className="flex items-start gap-1.5 font-semibold">
                                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                                                <span>{candidateWarningMap[cand.placeId]?.message}</span>
                                              </p>
                                              <p className="pl-5">{candidateWarningMap[cand.placeId]?.detail}</p>
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {!candNoteOpenMap[cand.placeId] && !(candidateNoteMap[cand.placeId] ?? "") && (
                                        <button
                                          type="button"
                                          onClick={() => setCandNoteOpenMap((prev) => ({ ...prev, [cand.placeId]: true }))}
                                          className="min-h-[44px] text-xs font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 md:hidden"
                                        >
                                          ＋ メモを書く（任意）
                                        </button>
                                      )}
                                      <textarea
                                        id={`cand-note-${cand.placeId}`}
                                        aria-label="メモ（任意）"
                                        rows={2}
                                        maxLength={MEMO_MAX_LENGTH}
                                        value={candidateNoteMap[cand.placeId] ?? ""}
                                        onChange={(e) => setCandidateNoteMap((prev) => ({ ...prev, [cand.placeId]: e.target.value }))}
                                        placeholder="メモ（任意）：担当者名や、次に行く人への注意など。あとからも足せます"
                                        className={`w-full rounded-control border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-main focus:outline-none ${
                                          candNoteOpenMap[cand.placeId] || (candidateNoteMap[cand.placeId] ?? "") ? "" : "hidden md:block"
                                        }`}
                                      />
                                      </div>

                                      {candErr && <p className="text-xs font-semibold text-error-text">{candErr}</p>}

                                      <div className="flex gap-2">
                                      <button
                                        type="button"
                                        aria-expanded={regOpen}
                                        aria-controls={`cand-reg-${cand.placeId}`}
                                        onClick={() => setCandRegOpenMap((prev) => ({ ...prev, [cand.placeId]: !regOpen }))}
                                        className={`min-h-[48px] shrink-0 items-center gap-1 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 md:hidden ${regPinned ? "flex" : "hidden"}`}
                                      >
                                        {regOpen ? "たたむ" : "ステータスを選ぶ"}
                                        {regOpen ? <ChevronDown className="h-4 w-4" aria-hidden="true" /> : <ChevronUp className="h-4 w-4" aria-hidden="true" />}
                                      </button>
                                      <button
                                        type="button"
                                        disabled={registeringPlaceId === cand.placeId}
                                        onClick={() => {
                                          const ivUid = appt.interviewerUid || profile.uid;
                                          void handleRegisterCandidate(cand, chosenStatus, {
                                            date: appt.date,
                                            time: appt.time,
                                            interviewerUid: ivUid,
                                            interviewerName: userNameMap.get(ivUid) || profile.name,
                                          });
                                        }}
                                        className="flex min-h-[48px] min-w-0 flex-1 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3 text-sm font-semibold text-main-text active:bg-surface-2 disabled:bg-surface-2 disabled:text-sub motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                                      >
                                        <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        <span>
                                          {registeringPlaceId === cand.placeId ? "登録中..." : `「${chosenStatus}」で顧客に登録`}
                                        </span>
                                      </button>
                                      </div>
                                    </div>
                                  )}
                                </section>
                              </div>
                            </article>
                          );
                        })()
                      ) : (
                        <>
                          <div className="grid grid-cols-1 items-start gap-3 pt-1 md:grid-cols-2 lg:grid-cols-3">
                            {prospectCandidates.slice(0, visibleCandidateCount).map((cand, idx) => {
                              const done = registeredByPlace.get(cand.placeId);
                              return (
                                <div key={cand.placeId} data-place-id={cand.placeId} className="min-w-0">
                                <ProspectListCard
                                  cand={cand}
                                  index={idx}
                                  photoUrl={candidateRichMap[cand.placeId]?.photos[0]?.url}
                                  travelMinutes={candidateTravelMap[cand.placeId]}
                                  registered={done ? { status: done.status, ownerName: done.ownerName } : undefined}
                                  onOpen={() => handleSelectCandidateOnList(cand)}
                                  onShowOnMap={() => {
                                    setProspectSheetLevel(1);
                                    setFocusCandidateTarget({ placeId: cand.placeId, lat: cand.lat, lng: cand.lng, nonce: Date.now() });
                                  }}
                                />
                                </div>
                              );
                            })}
                          </div>
                          {visibleCandidateCount < prospectCandidates.length && (
                            <button
                              type="button"
                              onClick={() => void loadMoreCandidates()}
                              className="mt-2 min-h-[44px] w-full rounded-control border border-line bg-surface text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                            >
                              {loadingMoreCandidates ? "読み込み中..." : "さらに読み込む"}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
            </ModalPortal>
          </div>
        </div>
      )}

      {/* ステータス変更（C案：次の一歩を大きく出す。アポ獲得は日時必須・契約済みは契約日必須） */}
      {editingStore && (() => {
        const current = editingStore.status;
        const next = STATUS_NEXT_STEP[current];
        const target = editStatus;
        const tok = getStatusToken(target);
        const tokText = tok.badgeClass.split(" ").find((c) => c.startsWith("text-")) ?? "text-ink";
        const curTok = getStatusToken(current);
        // アポ獲得の店は、まず「アポのあとの結果」を選ぶ
        const apptMode = current === "アポ獲得" && !apptManualPick;
        const cardLabel =
          apptMode && apptResult === "reschedule"
            ? "日時を決め直す"
            : target === next
              ? "次の一歩"
              : target === current
                ? "いまのステータスを直す"
                : "変える先";
        const saveLabel = apptMode
          ? savingEdit
            ? "保存中..."
            : apptResult === "done"
              ? "取材の結果を入れる"
              : apptResult === "reschedule"
                ? "日時を直して保存"
                : apptResult === "lost"
                  ? "失注にする"
                  : "結果を選んでください"
          : savingEdit
          ? "保存中..."
          : target === current
            ? "保存する"
            : target === next
              ? `${target}に進める`
              : `${target}にする`;
        const pick = (st: CustomerStatus) => {
          setEditStatus(st);
          setEditError("");
          setApptManualPick(true);
          setApptResult("");
        };
        const pickResult = (r: "done" | "reschedule" | "lost") => {
          setApptResult(r);
          setEditError("");
          setEditStatus(r === "lost" ? "失注" : "アポ獲得");
        };
        const APPT_RESULTS = [
          { key: "done" as const, label: "実施", hint: "取材をした" },
          { key: "reschedule" as const, label: "再調整", hint: "日時を変える" },
          { key: "lost" as const, label: "失注", hint: "断られた" },
        ];
        const field =
          "min-h-[46px] w-full rounded-control border border-line bg-surface px-3 text-sm font-medium text-ink";
        return (
          <ModalPortal>
            <div className="gurupo-toast-pop fixed inset-0 z-50 bg-ink/30" onClick={() => setEditingStore(null)} aria-hidden="true" />
            <form
              role="dialog"
              aria-modal="true"
              aria-label={`${editingStore.name}のステータスを変える`}
              onSubmit={handleSaveStatus}
              className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[51] mx-auto flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface px-4 pt-2 pb-[max(env(safe-area-inset-bottom),16px)] shadow-raised md:max-w-xl"
            >
              <div className="mx-auto mb-2 h-1.5 w-12 shrink-0 rounded-full bg-line-strong/60" />
              <div className="flex shrink-0 items-center gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-lg ${curTok.badgeClass}`} aria-hidden="true">
                  {curTok.symbol}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="line-clamp-2 break-words text-base font-bold text-ink">{editingStore.name}</h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-sub">
                    いま
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${curTok.badgeClass}`}>{statusWithSymbol(current)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="閉じる"
                  onClick={() => setEditingStore(null)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sub"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pb-1">
                {/* アポ獲得の店：アポのあとの結果を選ぶ（実施・再調整・失注） */}
                {apptMode && (
                  <div className="rounded-card bg-main-soft/60 p-4">
                    <p className="text-[11px] font-semibold text-main-text">アポのあとの結果を選んでください</p>
                    {editingStore.appointmentDate && (
                      <p className="mt-0.5 text-xs text-sub">
                        アポ {editingStore.appointmentDate}
                        {editingStore.appointmentTime ? ` ${editingStore.appointmentTime}` : ""}
                      </p>
                    )}
                    <div className="mt-2.5 grid grid-cols-3 gap-2" role="radiogroup" aria-label="アポのあとの結果">
                      {APPT_RESULTS.map((r) => {
                        const on = apptResult === r.key;
                        return (
                          <button
                            key={r.key}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => pickResult(r.key)}
                            className={`flex min-h-[60px] flex-col items-center justify-center rounded-control px-1 transition-none [-webkit-tap-highlight-color:transparent] ${
                              on ? "bg-main text-white" : "border border-line bg-surface text-ink active:bg-surface-2"
                            }`}
                          >
                            <span className="text-sm font-semibold">{r.label}</span>
                            <span className={`text-[11px] ${on ? "text-white/90" : "text-sub"}`}>{r.hint}</span>
                          </button>
                        );
                      })}
                    </div>
                    {apptResult === "done" && (
                      <p className="mt-2.5 text-xs text-ink">
                        取材タブで、この店の取材の結果（掲載のみ・再対応・契約済み）を入れる画面を開きます。ステータスは取材の結果で変わります。
                      </p>
                    )}
                    {apptResult === "lost" && (
                      <p className="mt-2.5 text-xs text-ink">ステータスを「失注」にし、アポの日時を消します。</p>
                    )}
                  </div>
                )}

                {/* 次の一歩（選んでいる変える先）を大きなカードで */}
                {(!apptMode || apptResult === "reschedule") && (
                <div className="relative overflow-hidden rounded-card bg-linear-to-br from-main-soft to-surface-2/40 p-4">
                  <span aria-hidden="true" className={`pointer-events-none absolute -right-3 -bottom-8 text-[96px] leading-none font-bold opacity-[0.08] ${tokText}`}>
                    {tok.symbol}
                  </span>
                  <p className="text-[11px] font-semibold text-main-text">{cardLabel}</p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-surface text-xl shadow-card ${tokText}`} aria-hidden="true">
                      {tok.symbol}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xl font-bold text-ink">{target}</p>
                      <p className="text-xs text-sub">{STATUS_STEP_HINT[target]}</p>
                    </div>
                  </div>

                  {target === "アポ獲得" && (
                    <div className="relative mt-3 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          aria-label="アポ日付（必須）"
                          value={editApptDate}
                          onChange={(e) => {
                            setEditApptDate(e.target.value);
                            setEditError("");
                          }}
                          className={field}
                        />
                        <input
                          type="time"
                          aria-label="アポ時間（必須）"
                          value={editApptTime}
                          onChange={(e) => {
                            setEditApptTime(e.target.value);
                            setEditError("");
                          }}
                          className={field}
                        />
                      </div>
                      <select
                        aria-label="取材担当"
                        value={editInterviewerUid}
                        onChange={(e) => setEditInterviewerUid(e.target.value)}
                        className={field}
                      >
                        {teamMembers.map((m) => (
                          <option key={m.uid} value={m.uid}>
                            取材担当：{m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {target === "契約済み" && (
                    <div className="relative mt-3 space-y-2">
                      <label className="block">
                        <span className="text-[11px] text-sub">契約日（必須）</span>
                        <input
                          type="date"
                          aria-label="契約日"
                          value={editContractDate}
                          onChange={(e) => {
                            setEditContractDate(e.target.value);
                            setEditError("");
                          }}
                          className={`mt-1 ${field}`}
                        />
                      </label>
                      <p className="text-[11px] text-sub">契約商材（複数選べます・{editContractProducts.length}件）</p>
                      <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto">
                        {PRODUCT_MASTER.map((pm) => {
                          const picked = editContractProducts.includes(pm.name);
                          return (
                            <button
                              key={pm.id}
                              type="button"
                              onClick={() =>
                                setEditContractProducts((prev) =>
                                  picked ? prev.filter((x) => x !== pm.name) : [...prev, pm.name]
                                )
                              }
                              className={`min-h-[40px] rounded-control px-2 py-1 text-left text-[11px] transition-none [-webkit-tap-highlight-color:transparent] ${
                                picked ? "bg-contract-soft font-semibold text-contract-text" : "border border-line bg-surface text-ink"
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

                  {next && target !== next && !apptMode && (
                    <button
                      type="button"
                      onClick={() => pick(next)}
                      className="relative mt-3 min-h-[44px] text-xs font-semibold text-main-text underline-offset-2 transition-none [-webkit-tap-highlight-color:transparent] active:underline"
                    >
                      ‹ 次の一歩（{next}）に戻す
                    </button>
                  )}
                </div>
                )}

                {target === "アポ獲得" && editBufferWarning && (
                  <div role="alert" className="space-y-1 rounded-control bg-warning-soft p-3 text-xs text-warning-text">
                    <p className="flex items-start gap-1.5 font-semibold">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                      <span>{editBufferWarning.message}</span>
                    </p>
                    <p className="pl-5 text-xs font-medium text-warning-text">{editBufferWarning.detail}</p>
                  </div>
                )}

                {/* ほかのステータスに変える・戻す */}
                <div>
                  <p className="mb-1.5 text-[11px] text-sub">{next || apptMode ? "ほかのステータスに変える" : "ステータスを選ぶ"}</p>
                  <div className="overflow-hidden rounded-card bg-canvas">
                    {STORE_STATUS_LIST.filter((st) => st !== next || apptMode).map((st, i) => {
                      const t = getStatusToken(st);
                      // アポのあとの結果を選んでいる間は、下の一覧には印を付けない
                      const on = !apptMode && st === target;
                      const isCur = st === current;
                      const backward = STATUS_ORDER[st] < STATUS_ORDER[current];
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => pick(st)}
                          aria-pressed={on}
                          className={`flex min-h-[48px] w-full items-center gap-3 px-3.5 text-left text-sm transition-none [-webkit-tap-highlight-color:transparent] ${
                            i > 0 ? "border-t border-line" : ""
                          } ${on ? "bg-main-soft" : "active:bg-surface-2"}`}
                        >
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-badge text-xs ${t.badgeClass}`} aria-hidden="true">
                            {t.symbol}
                          </span>
                          <span className={on ? "font-semibold text-main-text" : "text-ink"}>
                            {isCur ? st : backward ? `${st}に戻す` : st}
                          </span>
                          {isCur && <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] text-sub">いま</span>}
                          <span className="ml-auto text-[11px] text-sub">
                            {on ? <Check className="h-4 w-4 text-main" /> : isCur ? (st === "アポ獲得" ? "日時や担当を直す" : st === "契約済み" ? "契約日や商材を直す" : "いまのまま") : STATUS_STEP_HINT[st]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="status-change-reason" className="text-xs font-medium text-sub">
                    変えた理由（任意。変更履歴に残ります）
                  </label>
                  <input
                    id="status-change-reason"
                    value={editReason}
                    maxLength={200}
                    onChange={(e) => setEditReason(e.target.value)}
                    placeholder="例：店長の都合で来週に"
                    className="min-h-[44px] w-full rounded-control border border-line bg-surface px-3 text-sm text-ink placeholder:text-sub"
                  />
                </div>

                {editError && (
                  <p className="flex items-center gap-1.5 rounded-control bg-error-soft px-3 py-2 text-xs font-semibold text-error-text">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{editError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={savingEdit || (apptMode && !apptResult)}
                className="mt-3 min-h-[50px] w-full shrink-0 rounded-card bg-main-soft text-sm font-bold text-main-text disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                {saveLabel}
              </button>
            </form>
          </ModalPortal>
        );
      })()}

      {/* 削除確認モーダル */}
      {deletingStore && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="gurupo-toast-pop w-full max-w-sm space-y-4 rounded-sheet border border-line bg-surface p-5 shadow-raised">
            <h2 className="text-base font-semibold text-ink">顧客を削除しますか？</h2>
            <p className="text-xs font-medium leading-relaxed text-sub">
              「<span className="font-semibold text-ink">{deletingStore.name}</span>」を登録リストから削除します。削除したあと6秒の間は「元に戻す」で戻せます。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDeletingStore(null)}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold text-ink"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-[44px] rounded-control bg-error text-xs font-semibold text-white disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}

/// <reference types="vite/client" />
import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Sparkles,
  Trash2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Calendar,
  ClipboardList,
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
  getDailyMapCacheDate,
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
import { PRODUCT_MASTER, normalizeProductNameList } from "../data/productMaster";
import { checkAppointmentBuffer, type AppointmentConflictWarning } from "../lib/appointmentScheduleCheck";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { matchRegisteredStores } from "../lib/registeredMatch";
import {
  GEO_DENIED_MESSAGE,
  getCurrentLocation,
  isGeolocationDenied,
  loadLastLocation,
  metersBetween,
} from "../lib/geoLocation";
import { isHandlingActive, isStoreAssignee, type HandlingInfo } from "../lib/contactHandling";
import { useNowTick } from "../lib/useNowTick";
import { HandlingBadge } from "./HandlingBadge";
import { GenreTile } from "./GenreTile";
import { resolveStoreGenre } from "../lib/genreMark";
import { classifyStoreGenres } from "../services/storeGenreAi";
import { Toast, useToast } from "./Toast";
import { StoreTrainingShortcuts } from "./StoreTrainingShortcuts";
import { CustomerDetailBody, type CustomerDetailTab } from "./CustomerDetailBody";
import { CustomerFilterBar } from "./CustomerFilterBar";
import { useSheetDrag } from "../lib/useSheetDrag";
import type { SheetLevel } from "../lib/useSheetDrag";

function formatTravelTimeLabel(minutes?: number, meters?: number): string {
  if (typeof minutes === "number" && Number.isFinite(minutes)) {
    return minutes <= 12 ? `徒歩約${minutes}分` : `移動約${minutes}分`;
  }
  if (typeof meters !== "number" || !Number.isFinite(meters)) return "";
  const estMin = Math.max(1, Math.round((meters / 1000 / 4.5) * 60));
  return estMin <= 15 ? `徒歩約${estMin}分` : `移動約${Math.max(5, Math.round((meters / 1000 / 20) * 60))}分`;
}

export function StoresScreen({
  profile,
  onNavigateTab,
  fixedSection,
  onOpenStoreRecords,
  onOpenTraining,
}: {
  profile: UserProfile;
  onNavigateTab: (tab: AppTab) => void;
  /** 店舗詳細のカンペから「詳しく学ぶ」：研修タブでその商材を開く */
  onOpenTraining?: (productId: string) => void;
  fixedSection?: "customers" | "prospects";
  /** 「訪問記録」：その店舗の取材記録を開く（取材タブを店舗で絞り込んで表示） */
  onOpenStoreRecords?: (store: { id: string; name: string }) => void;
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
  const [candidateRichMap, setCandidateRichMap] = useState<Record<string, { photos: CategorizedStorePhoto[]; reviewSources: ExternalReviewSource[]; phone?: string; websiteUrl?: string; gourmetLinks?: StoreLinkItem[]; snsLinks?: StoreLinkItem[]; email?: string; loading: boolean }>>({});
  const [candidateTravelMap, setCandidateTravelMap] = useState<Record<string, number>>({});
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);
  const [focusCandidateTarget, setFocusCandidateTarget] = useState<{
    placeId: string;
    lat: number;
    lng: number;
    nonce: number;
  } | null>(null);
  const [detailTabMap, setDetailTabMap] = useState<Record<string, "status" | "sales" | "photos" | "reviews">>({});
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
  const [deletingBusy, setDeletingBusy] = useState(false);

  // ステータス編集モーダル（契約金額は削除・アポ獲得時は日時必須）
  const [editingStore, setEditingStore] = useState<StoreRecord | null>(null);
  const [editStatus, setEditStatus] = useState<CustomerStatus>("キック");
  const [editApptDate, setEditApptDate] = useState("");
  const [editApptTime, setEditApptTime] = useState("");
  const [editInterviewerUid, setEditInterviewerUid] = useState(profile.uid);
  const [editContractDate, setEditContractDate] = useState("");
  const [editContractProducts, setEditContractProducts] = useState<string[]>([]);
  const [editError, setEditError] = useState("");
  const [editBufferWarning, setEditBufferWarning] = useState<AppointmentConflictWarning | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([fetchStores(profile), fetchTeamMembers(profile)])
      .then(([list, members]) => {
        if (!active) return;
        setStores(list);
        setTeamMembers(members);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    // 開いたらすぐお店を出す：前に取れた場所があればそれで探し、現在地が取れたら（離れていれば）探し直す。
    // 失敗しても黙らず、1回だけやり直し、それでもだめなら理由と次の操作を出す
    const searchAround = async (loc: { lat: number; lng: number }) => {
      if (!mapsApiKey.trim()) return;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const list = await searchRestaurantsNearby(loc.lat, loc.lng, mapsApiKey, "すべて", { targetCount: 60 });
          if (!active) return;
          setCandidates(list);
          setVisibleCandidateCount(50);
          setPlaceError("");
          return;
        } catch {
          if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
        }
      }
      if (active) setPlaceError("お店を読み込めませんでした。「現在地」か場所名の検索で、もう一度探してください。");
    };

    const last = loadLastLocation();
    if (last) {
      setUserLocation(last);
      void searchAround(last);
    }
    void (async () => {
      if (await isGeolocationDenied()) {
        if (active && !last) setPlaceError(GEO_DENIED_MESSAGE);
        return;
      }
      const got = await getCurrentLocation();
      if (!active) return;
      if (got.ok) {
        setUserLocation(got.loc);
        if (!last || metersBetween(last, got.loc) > 300) void searchAround(got.loc);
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
    ? "まだ検索していません。上の「駅名・エリア」で検索するか、現在地ボタンで周辺の店舗を探してください。"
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

  const handleSelectCandidateOnList = (cand: PlaceCandidatePin) => {
    setActiveCandidateId(cand.placeId);
    setProspectSheetLevel((lv) => (lv === 0 ? 1 : lv));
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
    setActiveCandidateId(cand.placeId);
    setProspectSheetLevel((lv) => (lv === 0 ? 1 : lv));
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
    if (allAreaCandidates.length > 0) {
      if (nextGenres.length === 0) {
        setCandidates(allAreaCandidates);
      } else {
        const instant = allAreaCandidates.filter((c) =>
          nextGenres.some((ng) => (c.genre || "").includes(ng) || c.name.includes(ng))
        );
        if (instant.length > 0) setCandidates(instant);
      }
    }
    const center = mapCenter ?? userLocation;
    if (center && mapsApiKey.trim()) {
      setSearchingPlaces(true);
      void searchRestaurantsNearby(center.lat, center.lng, mapsApiKey, nextGenres, {
        strictArea: true,
        radiusMeters: 1000,
      })
        .then((list) => {
          setCandidates(list);
          if (selectedGenres.length === 0) setAllAreaCandidates(list);
          setVisibleCandidateCount(50);
        })
        .catch(() => {})
        .finally(() => setSearchingPlaces(false));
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
        const mins = await estimateTravelMinutes(origin, { lat: c.lat, lng: c.lng }, mapsApiKey);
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
        setCandidateRichMap((prev) => ({
          ...prev,
          [key]: { photos: res.photos, reviewSources: res.reviewSources, phone: res.phone, websiteUrl: res.websiteUrl, gourmetLinks: res.gourmetLinks, snsLinks: res.snsLinks, email: res.email, loading: false },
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
    if (registeredPlaceIds.has(candidate.placeId)) return;
    if (chosenStatus === "アポ獲得" && (!appointment?.date || !appointment?.time)) {
      setCandidateErrorMap((prev) => ({
        ...prev,
        [candidate.placeId]: "「アポ獲得」の場合は日付と時間の両方を入力してください。",
      }));
      return;
    }
    setCandidateErrorMap((prev) => ({ ...prev, [candidate.placeId]: "" }));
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
      setRegisteringPlaceId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingStore) return;
    setDeletingBusy(true);
    try {
      await deleteStore(deletingStore.id);
      setStores((prev) => prev.filter((s) => s.id !== deletingStore.id));
      if (selectedListStoreId === deletingStore.id) setSelectedListStoreId(null);
      showToast(`「${deletingStore.name}」を削除しました`);
      setDeletingStore(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "削除に失敗しました");
    } finally {
      setDeletingBusy(false);
    }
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

  const openEditor = (store: StoreRecord) => {
    if (!canChangeStatus(store)) return;
    setEditingStore(store);
    setEditStatus(store.status);
    setEditApptDate(store.appointmentDate || "");
    setEditApptTime(store.appointmentTime || "");
    setEditInterviewerUid(store.interviewerUid || profile.uid);
    setEditContractDate(store.contractDate || new Date().toISOString().slice(0, 10));
    setEditContractProducts(normalizeProductNameList(store.contractProducts ?? []));
    setEditError("");
  };

  const handleSaveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;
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
      await updateStoreStatus(editingStore.id, {
        status: editStatus,
        appointmentDate: editApptDate,
        appointmentTime: editApptTime,
        interviewerUid,
        interviewerName,
        contractDate: editContractDate,
        contractProducts: editStatus === "契約済み" ? editContractProducts : [],
      });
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
            loading={loading}
          />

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
                className="fixed inset-x-0 bottom-[calc(60px+max(env(safe-area-inset-bottom),8px))] z-30 mx-auto flex max-w-md flex-col overflow-hidden rounded-t-sheet border border-line bg-surface px-3 pt-2 pb-1 shadow-raised md:max-w-3xl lg:max-w-5xl xl:max-w-6xl"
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
                          <button
                            type="button"
                            aria-expanded={trainingStoreId === activeCustomer.id}
                            onClick={() => setTrainingStoreId((cur) => (cur === activeCustomer.id ? null : activeCustomer.id))}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-control border border-accent bg-surface px-3 text-[12px] font-bold text-accent"
                          >
                            <ClipboardList className="h-4 w-4" aria-hidden="true" />
                            {trainingStoreId === activeCustomer.id ? "提案中の商材を閉じる" : "提案中の商材（カンペ・商談モード）"}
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
                          <p className="mt-1 truncate text-xs font-semibold text-ink">{st.name}</p>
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
            <div className="space-y-3">
              {filteredCustomers.map((store) => (
                <article key={store.id} className="rounded-card bg-surface p-4 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1">
                      <span className={`rounded-badge px-2 py-1 text-xs font-semibold ${getStatusToken(store.status).badgeClass}`}>
                        {statusWithSymbol(store.status)}
                      </span>
                      <HandlingBadge store={store} now={nowTick} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-sub">
                        登録者：{resolveOwnerName(store)}
                      </span>
                      {(isLeader || store.ownerUid === profile.uid) && (
                        <button
                          type="button"
                          onClick={() =>
                            setDeletingStore({ id: store.id, name: store.name.trim() || "店名未設定の店舗" })
                          }
                          aria-label={`${store.name.trim() || "店名未設定の店舗"}を削除`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-error/40 bg-error-soft text-error-text active:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <GenreTile genre={store.genre} name={store.name} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-semibold text-ink">
                        {store.name.trim() || (
                          <span className="text-sub">（店名未設定）</span>
                        )}
                      </h2>
                      <StoreGenreLine genre={store.genre} name={store.name} inferred={store.genreInferred} />
                    </div>
                  </div>
                  {store.status === "アポ獲得" &&
                    (store.appointmentDate ||
                      store.appointmentTime ||
                      store.interviewerName) && (
                      <div className="mt-1 space-y-0.5 text-xs font-semibold text-appo-text">
                        {(store.appointmentDate || store.appointmentTime) && (
                          <p className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {store.isFollowUp ? "再対応日時：" : "アポ日時："}{store.appointmentDate} {store.appointmentTime}
                            </span>
                          </p>
                        )}
                        {(store.interviewerUid || store.interviewerName) && (
                          <p className="pl-4.5 text-xs">
                            取材担当：
                            {(store.interviewerUid && userNameMap.get(store.interviewerUid)) ||
                              store.interviewerName}
                          </p>
                        )}
                      </div>
                    )}
                  {store.address && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-sub">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-main-text" />
                      <span>{store.address}</span>
                    </p>
                  )}
                  {(store.lastInterviewDate || store.lastInterviewOutcome) && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-badge bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-ink">
                      <span>最終取材：{store.lastInterviewDate || "—"}</span>
                      {store.lastInterviewOutcome && (
                        <span className="text-main-text">（{store.lastInterviewOutcome}）</span>
                      )}
                    </p>
                  )}
                  {store.contractProducts && store.contractProducts.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {store.contractProducts.map((cp) => (
                        <span
                          key={cp}
                          className="rounded-badge bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text"
                        >
                          契約：{cp}
                        </span>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    aria-expanded={trainingStoreId === store.id}
                    onClick={() => setTrainingStoreId((cur) => (cur === store.id ? null : store.id))}
                    className="mt-2 inline-flex min-h-[44px] items-center gap-1 rounded-control border border-accent bg-surface px-3 text-[12px] font-bold text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <ClipboardList className="h-4 w-4" aria-hidden="true" />
                    {trainingStoreId === store.id ? "提案中の商材を閉じる" : "提案中の商材（カンペ・商談モード）"}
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
                  <div
                    className={`mt-3 grid gap-1.5 ${canChangeStatus(store) ? "grid-cols-4" : "grid-cols-3"}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleFocusOnMap(store)}
                      className="flex min-h-[44px] items-center justify-center gap-1 rounded-control border border-line-strong bg-surface text-xs font-semibold text-ink active:opacity-80"
                    >
                      <MapPin className="h-3.5 w-3.5 text-main-text" />
                      <span>地図</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedListStoreId((prev) => (prev === store.id ? null : store.id))
                      }
                      className={`flex min-h-[44px] items-center justify-center gap-1 rounded-control border text-xs font-semibold active:opacity-80 ${
                        selectedListStoreId === store.id
                          ? "border-main bg-main-soft text-main-text"
                          : "border-line-strong bg-surface text-ink"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-main-text" />
                      <span>営業情報</span>
                    </button>
                    {canChangeStatus(store) && (
                      <button
                        type="button"
                        onClick={() => openEditor(store)}
                        className="min-h-[44px] rounded-control border border-line-strong bg-surface text-xs font-semibold text-ink active:opacity-80"
                      >
                        ステータス
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onOpenStoreRecords
                          ? onOpenStoreRecords({ id: store.id, name: store.name })
                          : onNavigateTab("recording")
                      }
                      className="min-h-[44px] rounded-control bg-main text-xs font-semibold text-on-main motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                    >
                      訪問記録
                    </button>
                  </div>
                  {isHandlingActive(store, nowTick) &&
                    store.handlingUid === profile.uid &&
                    !canChangeStatus(store) && (
                      <p className="mt-1.5 text-[11px] text-sub">
                        ステータスの変更は担当者のみです
                      </p>
                    )}
                  {selectedListStoreId === store.id && (
                    <div className="mt-3">
                      <SalesInsightPanel
                        key={`list-${store.id}`}
                        target={{
                          id: store.id,
                          name: store.name,
                          address: store.address,
                          placeId: store.placeId,
                        }}
                        mapsApiKey={mapsApiKey}
                        geminiApiKey={geminiApiKey}
                        salesRepName={profile.name}
                        profile={{ uid: profile.uid, name: profile.name }}
                        registeredStoreId={store.id}
                        registeredStoreStatus={store.status}
                        onHandlingClaimed={handleHandlingClaimed}
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== 店舗（周辺検索の未登録候補：地図＋ボトムシート統合UI） ==================== */}
      {sectionTab === "prospects" && (
        <div className="space-y-3.5">
          <div className="space-y-1.5">
            {/* ジャンル絞り込み（複数同時選択対応＋毎日自動更新ステータス） */}
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-sub">
              <span>
                {selectedGenres.length === 0
                  ? "ジャンル：すべて（複数選択可）"
                  : `選択中(${selectedGenres.length})：${selectedGenres.join("・")}`}
              </span>
              <span className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-sub">
                毎日自動更新：{getDailyMapCacheDate()}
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
              className="fixed inset-x-0 bottom-[calc(60px+max(env(safe-area-inset-bottom),8px))] z-30 mx-auto flex max-w-md flex-col overflow-hidden rounded-t-sheet border border-line bg-surface px-3 pt-2 pb-1 shadow-raised md:max-w-3xl lg:max-w-5xl xl:max-w-6xl"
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
                    className="min-w-0 flex-1 text-left"
                  >
                    {activeCandidate ? (
                      // お店の詳細を見ている間は、どのお店か分かるよう店名を上に固定して出す
                      <span className="block truncate text-sm font-semibold text-ink">{activeCandidate.name}</span>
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
                  {activeCandidate && (
                    <button
                      type="button"
                      onClick={() => setActiveCandidateId(null)}
                      className="min-h-[44px] shrink-0 rounded-full border border-line bg-surface px-3 text-[11px] font-medium text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      一覧に戻る
                    </button>
                  )}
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
                    <p className="rounded-card border border-line bg-surface p-4 text-center text-xs font-medium text-sub">
                      {prospectEmptyMessage}
                    </p>
                  ) : (
                    <div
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
                          const activeDetailTab = detailTabMap[cand.placeId] ?? "status";
                          const chosenStatus = candidateStatusMap[cand.placeId] ?? "キック";
                          const appt = candidateApptMap[cand.placeId] ?? { date: "", time: "" };
                          const candErr = candidateErrorMap[cand.placeId] ?? "";
                          const distLabel = formatTravelTimeLabel(candidateTravelMap[cand.placeId], cand.distanceMeters);
                          const rich = candidateRichMap[cand.placeId];
                          const phone = cand.phone || rich?.phone || "";
                          const genreInfo = resolveStoreGenre(cand.genre, cand.name);
                          const meta = [genreInfo.bucket?.label ?? "", cand.rating ? `★ ${cand.rating}` : "", distLabel ?? ""].filter(Boolean);
                          const photos: string[] = [];
                          const addPhoto = (u?: string) => {
                            if (u && !photos.includes(u) && photos.length < 8) photos.push(u);
                          };
                          (rich?.photos ?? []).forEach((rp) => addPhoto(rp.url));
                          (cand.previewPhotos ?? []).forEach((u) => addPhoto(u));
                          const actionClass =
                            "flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-control border border-line bg-surface text-[11px] font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";
                          return (
                            <article aria-label={`${cand.name}の詳細`} className="space-y-4 pt-1 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
                              <div className="space-y-4">
                              {/* 店の名前と目印 */}
                              <div className="flex items-start gap-3">
                                <GenreTile genre={cand.genre} name={cand.name} />
                                <div className="min-w-0 flex-1">
                                  <h2 className="text-base font-semibold leading-snug text-ink">{cand.name}</h2>
                                  {meta.length > 0 && (
                                    <p className="mt-0.5 text-xs text-sub">{meta.join("・")}</p>
                                  )}
                                  {cand.address && (
                                    <p className="mt-1 flex items-start gap-1 text-xs text-sub">
                                      <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                                      <span>{cand.address}</span>
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* すぐ使う操作 */}
                              <div className="grid grid-cols-3 gap-2">
                                {phone ? (
                                  <a href={`tel:${phone}`} className={actionClass}>
                                    <Phone className="h-4 w-4 text-main-text" />
                                    <span>電話</span>
                                  </a>
                                ) : (
                                  <span className={`${actionClass} text-sub`} aria-disabled="true">
                                    <Phone className="h-4 w-4" />
                                    <span>電話なし</span>
                                  </span>
                                )}
                                <a
                                  href={`https://www.google.com/maps/dir/?api=1&destination=${cand.lat},${cand.lng}&destination_place_id=${encodeURIComponent(cand.placeId)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={actionClass}
                                >
                                  <Navigation className="h-4 w-4 text-main-text" />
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
                                  <LocateFixed className="h-4 w-4 text-main-text" />
                                  <span>地図で見る</span>
                                </button>
                              </div>

                              {/* 写真（横に流して見る） */}
                              {photos.length > 0 && (
                                <>
                                  {/* スマホ：横に流して見る */}
                                  <div className="-mx-3 flex gap-2 overflow-x-auto px-3 gurupo-hscroll md:hidden">
                                    {photos.map((url, pIdx) => (
                                      <img
                                        key={url}
                                        src={url}
                                        alt={`${cand.name} 写真${pIdx + 1}`}
                                        loading="lazy"
                                        className="h-24 w-32 shrink-0 rounded-control bg-surface-2 object-cover"
                                      />
                                    ))}
                                  </div>
                                  {/* iPad・PC：1枚目を大きく、残りを3列で並べて左側を埋める（端数が出ないよう 1＋3の倍数枚。2〜3枚のときは並べ方を合わせる） */}
                                  {(() => {
                                    const shown = photos.slice(0, photos.length >= 7 ? 7 : photos.length >= 4 ? 4 : photos.length);
                                    const rest = shown.slice(1);
                                    const cols = rest.length === 1 ? "grid-cols-1" : rest.length === 2 ? "grid-cols-2" : "grid-cols-3";
                                    return (
                                      <div className="hidden space-y-2 md:block">
                                        <img
                                          src={shown[0]}
                                          alt={`${cand.name} 写真1`}
                                          loading="lazy"
                                          className="aspect-[16/9] w-full rounded-control bg-surface-2 object-cover"
                                        />
                                        {rest.length > 0 && (
                                          <div className={`grid gap-2 ${cols}`}>
                                            {rest.map((url, pIdx) => (
                                              <img
                                                key={url}
                                                src={url}
                                                alt={`${cand.name} 写真${pIdx + 2}`}
                                                loading="lazy"
                                                className={`w-full rounded-control bg-surface-2 object-cover ${
                                                  rest.length === 1 ? "aspect-[16/9]" : "aspect-[4/3]"
                                                }`}
                                              />
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </>
                              )}

                              </div>
                              <div className="space-y-4">
                              {/* 切り替え：登録 / 営業情報 / 写真 / 口コミ */}
                              <div role="tablist" className="flex border-b border-line">
                                {([
                                  { id: "status", label: registeredStore ? "ステータス" : "登録する" },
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
                                      onClick={() => {
                                        setDetailTabMap((prev) => ({ ...prev, [cand.placeId]: t.id }));
                                        // 営業情報は長いので、下からの画面を全部の高さまで広げる
                                        if (t.id === "sales") setProspectSheetLevel(2);
                                        if (t.id !== "status") ensureCandidateRichDetails(cand);
                                      }}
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

                              {activeDetailTab === "status" && registeredStore && (
                                <div className="space-y-2 rounded-control bg-surface-2 p-4">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className={`rounded-badge px-2 py-1 text-xs font-semibold ${getStatusToken(registeredStore.status).badgeClass}`}>
                                      {statusWithSymbol(registeredStore.status)}
                                    </span>
                                    <span className="text-xs text-sub">登録済み（担当：{registeredStore.ownerName || "担当者"}）</span>
                                  </div>
                                  <p className="text-xs leading-relaxed text-sub">
                                    このお店はもうステータスが付いているので、店舗検索からは変えられません。変えるときは「顧客」の一覧から開いてください。
                                  </p>
                                </div>
                              )}

                              {activeDetailTab === "status" && !registeredStore && (
                                <div className="space-y-4">
                                  <div className="space-y-2">
                                    <p className="text-xs font-medium text-sub">訪問の結果</p>
                                    <div className="grid grid-cols-3 gap-2">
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
                                              ? "border-main bg-main font-semibold text-on-main"
                                              : "border-line bg-surface font-medium text-ink active:bg-surface-2"
                                          }`}
                                        >
                                          {st}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {chosenStatus === "アポ獲得" && (
                                    <div className="space-y-2">
                                      <p className="text-xs font-medium text-sub">アポの日時と取材担当</p>
                                      <div className="grid grid-cols-2 gap-2">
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
                                          className="min-h-[44px] rounded-control border border-line-strong bg-surface px-2 text-sm text-ink focus:border-main focus:outline-none"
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
                                          className="min-h-[44px] rounded-control border border-line-strong bg-surface px-2 text-sm text-ink focus:border-main focus:outline-none"
                                        >
                                          {TIME_OPTIONS_5MIN.map((tm) => (
                                            <option key={tm} value={tm}>
                                              {tm}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                      <select
                                        aria-label={`${cand.name}の取材担当`}
                                        value={appt.interviewerUid || profile.uid}
                                        onChange={(e) => {
                                          const nextIv = e.target.value;
                                          setCandidateApptMap((prev) => ({ ...prev, [cand.placeId]: { ...appt, interviewerUid: nextIv } }));
                                          runCandidateBufferCheck(cand, appt.date, appt.time, nextIv);
                                        }}
                                        className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface px-2 text-sm text-ink focus:border-main focus:outline-none"
                                      >
                                        {teamMembers.map((m) => (
                                          <option key={m.uid} value={m.uid}>
                                            取材担当：{m.name}
                                          </option>
                                        ))}
                                      </select>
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

                                  <div className="space-y-2">
                                    <label htmlFor={`cand-note-${cand.placeId}`} className="block text-xs font-medium text-sub">
                                      メモ（任意）
                                    </label>
                                    <textarea
                                      id={`cand-note-${cand.placeId}`}
                                      rows={2}
                                      maxLength={MEMO_MAX_LENGTH}
                                      value={candidateNoteMap[cand.placeId] ?? ""}
                                      onChange={(e) => setCandidateNoteMap((prev) => ({ ...prev, [cand.placeId]: e.target.value }))}
                                      placeholder="担当者名や、次に行く人への注意など。あとからも足せます"
                                      className="w-full rounded-control border border-line-strong bg-surface px-3 py-2 text-sm text-ink focus:border-main focus:outline-none"
                                    />
                                  </div>

                                  {candErr && <p className="text-xs font-semibold text-error-text">{candErr}</p>}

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
                                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-control bg-main px-3 text-sm font-semibold text-on-main disabled:bg-surface-2 disabled:text-sub motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                                  >
                                    <UserPlus className="h-4 w-4" />
                                    <span>
                                      {registeringPlaceId === cand.placeId ? "登録中..." : `「${chosenStatus}」で顧客に登録`}
                                    </span>
                                  </button>
                                </div>
                              )}

                              {activeDetailTab === "sales" && (
                                <div className="space-y-3">
                                  <SalesInsightPanel
                                    key={`cand-list-${cand.placeId}`}
                                    target={{ id: cand.placeId, name: cand.name, address: cand.address, placeId: cand.placeId }}
                                    registeredStoreId={registeredStore?.id}
                                    registeredStoreStatus={registeredStore?.status}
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
                                      loading: Boolean(rich?.loading),
                                    }}
                                  />
                                </div>
                              )}

                              {activeDetailTab === "photos" && (
                                <StoreRichMediaSection
                                  mode="photos"
                                  photos={rich?.photos ?? []}
                                  reviewSources={[]}
                                  loading={Boolean(rich?.loading)}
                                />
                              )}

                              {activeDetailTab === "reviews" && (
                                <StoreRichMediaSection
                                  mode="reviews"
                                  photos={[]}
                                  reviewSources={rich?.reviewSources ?? []}
                                  loading={Boolean(rich?.loading)}
                                />
                              )}
                              </div>
                            </article>
                          );
                        })()
                      ) : (
                        <>
                          <ul className="divide-y divide-line">
                            {prospectCandidates.slice(0, visibleCandidateCount).map((cand) => {
                              const done = registeredByPlace.get(cand.placeId);
                              const distLabel = formatTravelTimeLabel(candidateTravelMap[cand.placeId], cand.distanceMeters);
                              const genreLabel = resolveStoreGenre(cand.genre, cand.name).bucket?.label ?? "";
                              const meta = [genreLabel, cand.rating ? `★ ${cand.rating}` : "", distLabel ?? ""].filter(Boolean);
                              return (
                                <li key={cand.placeId}>
                                  <button
                                    type="button"
                                    onClick={() => handleSelectCandidateOnList(cand)}
                                    className="flex min-h-[64px] w-full items-center gap-3 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                                  >
                                    <span className={done ? "opacity-40" : undefined}>
                                      <GenreTile genre={cand.genre} name={cand.name} size="sm" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className={`block truncate text-sm font-medium ${done ? "text-sub" : "text-ink"}`}>{cand.name}</span>
                                      {done ? (
                                        <span className="mt-0.5 block truncate text-xs text-sub">
                                          登録済み・{done.status}（{done.ownerName || "担当者"}）
                                        </span>
                                      ) : (
                                        meta.length > 0 && (
                                          <span className="mt-0.5 block truncate text-xs text-sub">{meta.join("・")}</span>
                                        )
                                      )}
                                    </span>
                                    <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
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

      {/* ステータス変更モーダル（契約金額削除・アポ獲得時日時必須） */}
      {editingStore && (
        <ModalPortal>
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleSaveStatus}
            className="gurupo-toast-pop max-h-[88dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-sheet border border-line bg-surface p-5 shadow-raised"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{editingStore.name}</h2>
              <button
                type="button"
                onClick={() => setEditingStore(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STORE_STATUS_LIST.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setEditStatus(st);
                    setEditError("");
                  }}
                  className={`min-h-[42px] rounded-control border-2 text-xs font-semibold ${
                    editStatus === st
                      ? "border-main bg-main text-on-main"
                      : "border-line bg-surface text-ink"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            {editStatus === "アポ獲得" && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-appo-text">
                  アポ獲得日時（必須）＆ 取材担当
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="アポ日付"
                    value={editApptDate}
                    onChange={(e) => {
                      setEditApptDate(e.target.value);
                      setEditError("");
                    }}
                    className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface px-2 text-sm font-semibold"
                  />
                  <input
                    type="time"
                    aria-label="アポ時間"
                    value={editApptTime}
                    onChange={(e) => {
                      setEditApptTime(e.target.value);
                      setEditError("");
                    }}
                    className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface px-2 text-sm font-semibold"
                  />
                </div>
                <select
                  aria-label="取材担当"
                  value={editInterviewerUid}
                  onChange={(e) => setEditInterviewerUid(e.target.value)}
                  className="min-h-[44px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm font-semibold"
                >
                  {teamMembers.map((m) => (
                    <option key={m.uid} value={m.uid}>
                      取材担当：{m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {editStatus === "契約済み" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-success-text">契約日（必須）</p>
                  <input
                    type="date"
                    aria-label="契約日"
                    value={editContractDate}
                    onChange={(e) => {
                      setEditContractDate(e.target.value);
                      setEditError("");
                    }}
                    className="min-h-[46px] w-full rounded-control border-2 border-line-strong bg-surface px-3 text-sm font-semibold"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-sub">
                    契約商材（複数選択可・{editContractProducts.length}件）
                  </p>
                  <div className="mt-1.5 grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto">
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
                          className={`min-h-[36px] rounded-badge border px-2 py-1 text-left text-[11px] font-semibold ${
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
              </div>
            )}
            {editStatus === "アポ獲得" && editBufferWarning && (
              <div
                role="alert"
                className="space-y-1 rounded-control border-2 border-warning bg-warning-soft p-3 text-xs text-warning-text"
              >
                <p className="flex items-start gap-1.5 font-semibold">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <span>{editBufferWarning.message}</span>
                </p>
                <p className="pl-5 text-xs font-medium text-warning-text">
                  {editBufferWarning.detail}
                </p>
              </div>
            )}
            {editError && (
              <p className="flex items-center gap-1.5 rounded-control bg-error-soft px-3 py-2 text-xs font-semibold text-error-text">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{editError}</span>
              </p>
            )}
            <button
              type="submit"
              disabled={savingEdit}
              className="min-h-[48px] w-full rounded-card bg-main text-sm font-bold text-white motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
            >
              {savingEdit ? "保存中..." : "保存する"}
            </button>
          </form>
        </div>
        </ModalPortal>
      )}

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
              「<span className="font-semibold text-ink">{deletingStore.name}</span>」を登録リストから削除します。この操作は取り消せません。
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingStore(null)}
                className="min-h-[44px] rounded-control border-2 border-line bg-surface text-xs font-semibold text-ink"
              >
                キャンセル
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[44px] rounded-control bg-error text-xs font-semibold text-white disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                {deletingBusy ? "削除中..." : "削除する"}
              </button>
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}

/** 一覧のジャンルの文字。店名や AI から決めたものには「推定」を付ける */
function StoreGenreLine({ genre, name, inferred }: { genre?: string; name?: string; inferred?: boolean }) {
  const resolved = resolveStoreGenre(genre, name);
  if (!resolved.genre) {
    return <p className="mt-0.5 text-xs font-medium text-sub">ジャンル判定中</p>;
  }
  return (
    <p className="mt-0.5 text-xs font-medium text-sub">
      {resolved.genre}
      {(resolved.source !== "registered" || inferred) && <span className="ml-1 text-[11px] text-sub/80">（推定）</span>}
    </p>
  );
}

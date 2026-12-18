/// <reference types="vite/client" />
import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Phone, Navigation, X, AlertCircle, AlertTriangle, UserPlus, Check, Trash2, Calendar, ChevronDown, ChevronUp, LocateFixed } from "lucide-react";
import { checkAppointmentBuffer, type AppointmentConflictWarning } from "../lib/appointmentScheduleCheck";
import type { StoreRecord } from "../services/storesService";
import { fetchStoreRichDetails, type CategorizedStorePhoto, type ExternalReviewSource, type MapAreaBounds } from "../services/placesService";
import { StoreRichMediaSection } from "./StoreRichMediaSection";
import { SalesInsightPanel, type StoreLinksProp } from "./SalesInsightPanel";
import { getStatusToken } from "../lib/statusTokens";
import type { HandlingInfo } from "../lib/contactHandling";
import { useNowTick } from "../lib/useNowTick";
import { HandlingBadge } from "./HandlingBadge";
import { getGenreIllust, getGenreMark } from "../lib/genreMark";
import { genrePinImage } from "../lib/genrePinImage";
import { spreadOverlapping } from "../lib/pinSpread";

export const REGISTRATION_STATUS_LIST = [
  "キック",
  "対応中",
  "アポ獲得",
] as const;

export const STORE_STATUS_LIST = [
  "キック",
  "対応中",
  "アポ獲得",
  "掲載のみ",
  "再訪問",
  "失注",
  "契約済み",
] as const;

export type CustomerStatus = (typeof STORE_STATUS_LIST)[number];

export const TIME_OPTIONS_5MIN: string[] = Array.from({ length: 24 * 12 }, (_, idx) => {
  const totalMin = idx * 5;
  const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
  const mm = String(totalMin % 60).padStart(2, "0");
  return `${hh}:${mm}`;
});

export function getDefaultApptDateTime(now = new Date()): { date: string; time: string } {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const mins = now.getHours() * 60 + now.getMinutes();
  const rounded = Math.ceil(mins / 5) * 5;
  const clamped = rounded >= 24 * 60 ? 23 * 60 + 55 : rounded;
  const hh = String(Math.floor(clamped / 60)).padStart(2, "0");
  const mm = String(clamped % 60).padStart(2, "0");
  return { date: `${y}-${m}-${d}`, time: `${hh}:${mm}` };
}

export interface CustomerPin {
  id: string;
  name: string;
  status: CustomerStatus;
  lat: number;
  lng: number;
  address?: string;
  phone?: string;
  memo?: string;
  placeId?: string;
  isMine?: boolean;
  /** ジャンル（ピンのイラストに使う。無ければ店名から推し量る） */
  genre?: string;
  ownerName?: string;
  appointmentDate?: string;
  lastInterviewDate?: string;
  lastInterviewOutcome?: string;
  isFollowUp?: boolean;
  contractProducts?: string[];
  appointmentTime?: string;
  interviewerName?: string;
  handlingUid?: string;
  handlingName?: string;
  handlingStartedAt?: string;
}

export interface PlaceCandidatePin {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  rating?: number;
  distanceMeters?: number;
  genre?: string;
  previewPhotos?: string[];
}

// 状態の記号・色は src/lib/statusTokens.ts に集約（B案）。
const STATUS_STYLE: Record<
  CustomerStatus,
  { pinColor: string; badgeClass: string; dotClass: string; symbol: string }
> = Object.fromEntries(
  STORE_STATUS_LIST.map((st) => {
    const t = getStatusToken(st);
    return [st, { pinColor: t.pinColor, badgeClass: t.outlineBadgeClass, dotClass: t.dotClass, symbol: t.symbol }];
  })
) as Record<CustomerStatus, { pinColor: string; badgeClass: string; dotClass: string; symbol: string }>;

export type GoogleMapsApi = {
  maps: {
    Map: new (
      el: HTMLElement,
      opts: {
        center: { lat: number; lng: number };
        zoom: number;
        mapTypeControl?: boolean;
        streetViewControl?: boolean;
        fullscreenControl?: boolean;
        gestureHandling?: string;
        styles?: unknown[];
      }
    ) => {
      setCenter: (pos: { lat: number; lng: number }) => void;
      panTo: (pos: { lat: number; lng: number }) => void;
      getCenter: () => { lat: () => number; lng: () => number } | undefined;
      getBounds?: () => { getNorthEast: () => { lat: () => number; lng: () => number }; getSouthWest: () => { lat: () => number; lng: () => number } } | undefined;
      setZoom: (zoom: number) => void;
      getZoom: () => number | undefined;
      fitBounds: (bounds: unknown) => void;
      addListener: (event: string, handler: (ev?: { placeId?: string; stop?: () => void }) => void) => { remove?: () => void };
    };
    Marker: new (opts: {
      position: { lat: number; lng: number };
      map: unknown;
      title?: string;
      icon?: unknown;
      label?: { text: string; color?: string; fontSize?: string; fontWeight?: string };
      opacity?: number;
    }) => {
      setMap: (map: unknown) => void;
      setIcon: (icon: unknown) => void;
      setOpacity?: (opacity: number) => void;
      setLabel: (label: { text: string; color?: string; fontSize?: string; fontWeight?: string } | null) => void;
      addListener: (event: string, handler: () => void) => void;
    };
    LatLngBounds: new () => {
      extend: (pos: { lat: number; lng: number }) => void;
    };
    Point: new (x: number, y: number) => unknown;
    Size: new (w: number, h: number) => unknown;
    SymbolPath: {
      CIRCLE: unknown;
    };
    event: {
      clearInstanceListeners: (instance: unknown) => void;
    };
    places?: {
      PlacesService: new (attrContainer: HTMLElement) => {
        nearbySearch: (
          req: {
            location: { lat: number; lng: number };
            radius: number;
            type?: string;
            keyword?: string;
          },
          cb: (results: unknown[] | null, status: string) => void
        ) => void;
        textSearch: (
          req: { query: string },
          cb: (results: unknown[] | null, status: string) => void
        ) => void;
        getDetails: (
          req: { placeId: string; fields: string[] },
          cb: (result: unknown | null, status: string) => void
        ) => void;
      };
    };
  };
};

declare global {
  interface Window {
    google?: GoogleMapsApi;
  }
}

let googleMapsLoader: Promise<GoogleMapsApi> | null = null;

export function loadGoogleMapsScript(apiKey: string): Promise<GoogleMapsApi> {
  if (typeof window !== "undefined" && window.google?.maps?.places) {
    return Promise.resolve(window.google);
  }
  if (googleMapsLoader) return googleMapsLoader;

  googleMapsLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=places&language=ja&region=JP`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google);
      } else {
        googleMapsLoader = null;
        reject(new Error("Google Maps API の読み込みに失敗しました。"));
      }
    };
    script.onerror = () => {
      googleMapsLoader = null;
      reject(new Error("Google Maps スクリプトを取得できませんでした。"));
    };
    document.head.appendChild(script);
  });

  return googleMapsLoader;
}

/** 候補ピン：ジャンルの線のイラストを白い丸に入れた画像（取材タブの札と同じイラスト）。店名からもジャンルを推し量る */
function createCandidateIcon(google: GoogleMapsApi, selected: boolean, genre?: string, name?: string) {
  const img = genrePinImage(genre, name, selected);
  return {
    url: img.url,
    scaledSize: new google.maps.Size(img.width, img.height),
    anchor: new google.maps.Point(img.anchorX, img.anchorY),
    // 評価（★）は丸の下に出す
    labelOrigin: new google.maps.Point(img.anchorX, img.height + 8),
  };
}

/** 顧客ピン：店舗検索の候補と同じジャンルのイラスト。自分の店舗はふちがオレンジ、ほかの人の店舗は薄く出す */
function createCustomerIcon(google: GoogleMapsApi, selected: boolean, isMine: boolean, genre?: string, name?: string) {
  const img = genrePinImage(genre, name, selected, isMine);
  return {
    url: img.url,
    scaledSize: new google.maps.Size(img.width, img.height),
    anchor: new google.maps.Point(img.anchorX, img.anchorY),
    labelOrigin: new google.maps.Point(img.anchorX, img.height + 8),
  };
}

/** ほかの人の店舗のピンの濃さ（自分の店舗を目立たせる） */
const OTHERS_PIN_OPACITY = 0.55;

/** この拡大率から、ピンの下にお店の名前を出す（それより引いた地図では名前が重なって読めないため） */
const NAME_LABEL_ZOOM = 17;

function shortStoreName(name: string): string {
  const n = name.replace(/\s+/g, " ").trim();
  return n.length > 12 ? `${n.slice(0, 12)}…` : n;
}

/** ピンの下に出す文字。選んだお店は名前と評価、寄せた地図では短い名前と評価、引いた地図では評価だけ */
function pinLabel(name: string, rating: number | undefined, selected: boolean, zoom: number) {
  const ratingStr = typeof rating === "number" ? `★${rating.toFixed(1)}` : "";
  const text = selected
    ? `${name} ${ratingStr}`.trim()
    : zoom >= NAME_LABEL_ZOOM
    ? `${shortStoreName(name)} ${ratingStr}`.trim()
    : ratingStr;
  if (!text) return null;
  return { text, color: "#2B2723", fontSize: selected ? "13px" : "12px", fontWeight: "700" };
}

/** ほぼ同じ場所（約10m以内）かどうかを見る目印 */
function spotKey(lat: number, lng: number): string {
  return `${Math.round(lat * 10000)}:${Math.round(lng * 10000)}`;
}

/**
 * 同じ場所に重なったピンは、名前を1つだけ出す（文字が重なって読めなくなるため）。
 * 選んでいるピンがあればそれを、なければ最初のピンに「ほかN件」を付けて出す。
 */
function stackedLabels(
  entries: Map<string, { kind: "customer" | "candidate"; name?: string; rating?: number; spot?: string }>,
  selectedKey: string | null,
  zoom: number
): Map<string, ReturnType<typeof pinLabel>> {
  const groups = new Map<string, string[]>();
  entries.forEach((e, key) => {
    const g = e.spot ?? key;
    groups.set(g, [...(groups.get(g) ?? []), key]);
  });
  const out = new Map<string, ReturnType<typeof pinLabel>>();
  groups.forEach((keys) => {
    const leader = keys.includes(selectedKey ?? "") ? (selectedKey as string) : keys[0];
    keys.forEach((key) => {
      if (key !== leader) {
        out.set(key, null);
        return;
      }
      const e = entries.get(key)!;
      const label = pinLabel(e.name ?? "", e.kind === "candidate" ? e.rating : undefined, key === selectedKey, zoom);
      const more = keys.length - 1;
      if (more > 0 && key !== selectedKey) {
        const text = `${label?.text ?? ""} ほか${more}件`.trim();
        out.set(key, { text, color: "#2B2723", fontSize: "12px", fontWeight: "700" });
      } else {
        out.set(key, label);
      }
    });
  });
  return out;
}

/** 凡例に並べる候補ピンの例 */
const LEGEND_GENRES = ["カフェ", "居酒屋", "ラーメン", "焼肉"] as const;


export function CustomerMap({
  customers,
  candidates = [],
  registeredPlaceIds,
  onRegisterCandidate,
  renderCustomerMemo,
  registeringPlaceId,
  focusTarget,
  focusCandidateTarget,
  onRequestDelete,
  canDeleteCustomer,
  teamMembers = [],
  defaultInterviewerUid = "",
  existingStores = [],
  showLegend = true,
  mapHeightClass = "h-80",
  showEmptyHint = true,
  apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "",
  geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY ?? "",
  salesRepName = "",
  salesRepUid = "",
  onHandlingClaimed,
  defaultCenter = { lat: 34.6937, lng: 135.5023 },
  userLocation = null,
  onCenterChanged,
  onSearchThisArea,
  searchingArea = false,
  recenterUserTick = 0,
  onRecenterUser,
  onSelectCandidateOnMap,
  onSelectCustomerOnMap,
  hideSelectedCard = false,
}: {
  customers: CustomerPin[];
  candidates?: PlaceCandidatePin[];
  registeredPlaceIds?: Set<string>;
  onRegisterCandidate?: (
    candidate: PlaceCandidatePin,
    status: CustomerStatus,
    appointment?: {
      date: string;
      time: string;
      interviewerUid: string;
      interviewerName: string;
    },
    memo?: string
  ) => void;
  /** 登録済みピンの詳細に出すメモ欄（親が権限と保存を持つ）。無いときは従来の memo 表示 */
  renderCustomerMemo?: (customer: CustomerPin) => React.ReactNode;
  teamMembers?: { uid: string; name: string }[];
  defaultInterviewerUid?: string;
  existingStores?: StoreRecord[];
  registeringPlaceId?: string | null;
  focusTarget?: { id: string; lat: number; lng: number; nonce: number } | null;
  focusCandidateTarget?: { placeId: string; lat: number; lng: number; nonce: number } | null;
  onRequestDelete?: (customer: CustomerPin) => void;
  canDeleteCustomer?: (customer: CustomerPin) => boolean;
  showLegend?: boolean;
  mapHeightClass?: string;
  showEmptyHint?: boolean;
  apiKey?: string;
  geminiApiKey?: string;
  salesRepName?: string;
  /** コピー時に「対応中」を記録するためのログイン中ユーザーのuid。無ければ記録しない */
  salesRepUid?: string;
  /** コピーで対応中を記録できた直後に呼ぶ（親の店舗データ更新用） */
  onHandlingClaimed?: (storeId: string, handling: HandlingInfo) => void;
  defaultCenter?: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number } | null;
  onCenterChanged?: (center: { lat: number; lng: number }) => void;
  onSearchThisArea?: (center: { lat: number; lng: number }, bounds?: MapAreaBounds) => void;
  searchingArea?: boolean;
  recenterUserTick?: number;
  onRecenterUser?: () => void;
  onSelectCandidateOnMap?: (candidate: PlaceCandidatePin) => void;
  /** 顧客のピンを押したとき（顧客タブで下からの画面に詳しく出す） */
  onSelectCustomerOnMap?: (customer: CustomerPin) => void;
  hideSelectedCard?: boolean;
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<InstanceType<GoogleMapsApi["maps"]["Map"]> | null>(null);
  const userMarkerRef = useRef<InstanceType<GoogleMapsApi["maps"]["Marker"]> | null>(null);
  const hasInitialCenterRef = useRef(false);
  const lastFitSignatureRef = useRef("");
  const onSelectCandidateRef = useRef(onSelectCandidateOnMap);
  onSelectCandidateRef.current = onSelectCandidateOnMap;
  const onSelectCustomerRef = useRef(onSelectCustomerOnMap);
  onSelectCustomerRef.current = onSelectCustomerOnMap;
  const markersRef = useRef<
    Map<
      string,
      {
        kind: "customer" | "candidate";
        marker: InstanceType<GoogleMapsApi["maps"]["Marker"]>;
        status?: CustomerStatus;
        isMine?: boolean;
        genre?: string;
        name?: string;
        rating?: number;
        /** ほぼ同じ場所のピンをまとめる目印（約10m） */
        spot?: string;
      }
    >
  >(new Map());

  const [selectedKey, setSelectedKey] = useState<{
    kind: "customer" | "candidate";
    id: string;
  } | null>(null);
  const [mapError, setMapError] = useState("");
  const [mapReady, setMapReady] = useState(false);
  // 地図の拡大率（ピンの下に名前を出すかどうかに使う）
  const [zoomLevel, setZoomLevel] = useState(16);
  const zoomRef = useRef(16);
  zoomRef.current = zoomLevel;
  const [draggedCenter, setDraggedCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [candidateStatus, setCandidateStatus] = useState<CustomerStatus>("キック");
  const [candApptDate, setCandApptDate] = useState("");
  const [candApptTime, setCandApptTime] = useState("");
  const [candInterviewerUid, setCandInterviewerUid] = useState(defaultInterviewerUid);
  const [candError, setCandError] = useState("");
  const [candMemo, setCandMemo] = useState("");
  const [candWarning, setCandWarning] = useState<AppointmentConflictWarning | null>(null);
  const [richPhotos, setRichPhotos] = useState<CategorizedStorePhoto[]>([]);
  const [richReviews, setRichReviews] = useState<ExternalReviewSource[]>([]);
  // 営業情報パネルに出す連絡先とリンク（電話・メール・SNS・グルメサイト）
  const [richLinks, setRichLinks] = useState<StoreLinksProp | null>(null);
  const [loadingRich, setLoadingRich] = useState(false);
  const [detailExpanded, setDetailExpanded] = useState(false);
  const nowTick = useNowTick(60000);

  useEffect(() => {
    setCandMemo("");
  }, [selectedKey?.kind, selectedKey?.id]);

  const selectedCustomer =
    selectedKey?.kind === "customer"
      ? customers.find((c) => c.id === selectedKey.id) ?? null
      : null;
  const selectedCandidate =
    selectedKey?.kind === "candidate"
      ? candidates.find((c) => c.placeId === selectedKey.id) ?? null
      : null;

  useEffect(() => {
    const target = selectedCandidate
      ? { name: selectedCandidate.name, address: selectedCandidate.address, placeId: selectedCandidate.placeId }
      : selectedCustomer
      ? { name: selectedCustomer.name, address: selectedCustomer.address ?? "", placeId: selectedCustomer.placeId }
      : null;
    if (!target || hideSelectedCard) {
      setRichPhotos([]);
      setRichReviews([]);
      return;
    }
    let cancelled = false;
    setLoadingRich(true);
    setRichLinks(null);
    void fetchStoreRichDetails({
      name: target.name,
      address: target.address,
      placeId: target.placeId,
      apiKey,
    })
      .then((res) => {
        if (cancelled) return;
        setRichPhotos(res.photos);
        setRichReviews(res.reviewSources);
        setRichLinks({
          phone: res.phone,
          email: res.email,
          websiteUrl: res.websiteUrl,
          gourmetLinks: res.gourmetLinks,
          snsLinks: res.snsLinks,
          siteText: res.siteText,
          reviewSources: res.reviewSources,
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingRich(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCandidate?.placeId, selectedCustomer?.id, apiKey, hideSelectedCard]);

  useEffect(() => {
    if (defaultInterviewerUid && !candInterviewerUid) {
      setCandInterviewerUid(defaultInterviewerUid);
    }
  }, [defaultInterviewerUid, candInterviewerUid]);

  useEffect(() => {
    if (
      !selectedCandidate ||
      candidateStatus !== "アポ獲得" ||
      !candApptDate ||
      !candApptTime
    ) {
      setCandWarning(null);
      return;
    }
    let cancelled = false;
    checkAppointmentBuffer({
      targetDate: candApptDate,
      targetTime: candApptTime,
      targetInterviewerUid: candInterviewerUid || defaultInterviewerUid,
      targetLocation: { lat: selectedCandidate.lat, lng: selectedCandidate.lng },
      existingStores,
      mapsApiKey: apiKey,
    }).then((warn) => {
      if (!cancelled) setCandWarning(warn);
    });
    return () => {
      cancelled = true;
    };
  }, [
    selectedCandidate,
    candidateStatus,
    candApptDate,
    candApptTime,
    candInterviewerUid,
    defaultInterviewerUid,
    existingStores,
    apiKey,
  ]);

  useEffect(() => {
    if (!apiKey.trim()) {
      setMapError("Google Maps APIキー（VITE_GOOGLE_MAPS_API_KEY）が未設定です。");
      return;
    }
    let cancelled = false;
    setMapError("");

    loadGoogleMapsScript(apiKey.trim())
      .then((google) => {
        if (cancelled || !mapContainerRef.current) return;
        if (!mapInstanceRef.current) {
          const map = new google.maps.Map(mapContainerRef.current, {
            center: defaultCenter,
            zoom: 16,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
            gestureHandling: "greedy",
            styles: [
              // Google の地図のお店の印と名前は出さない。こちらのピンと重なったりずれたりして見づらいため、
              // お店はこちらのピンだけにし、名前は地図を寄せたときにピンの下に出す（gurupo-ownlabels）
              { featureType: "poi.business", stylers: [{ visibility: "off" }] },
              { featureType: "poi.medical", stylers: [{ visibility: "off" }] },
              { featureType: "poi.school", stylers: [{ visibility: "off" }] },
              { featureType: "poi.government", stylers: [{ visibility: "off" }] },
            ],
          });
          map.addListener("click", (ev) => {
            if (!ev?.placeId || !google.maps.places) return;
            ev.stop?.();
            const pId = ev.placeId;
            const svc = new google.maps.places.PlacesService(document.createElement("div")) as unknown as {
              getDetails: (
                req: { placeId: string; fields: string[] },
                cb: (res: {
                  place_id?: string;
                  name?: string;
                  formatted_address?: string;
                  rating?: number;
                  types?: string[];
                  geometry?: { location?: { lat: () => number; lng: () => number } };
                } | null, status: string) => void
              ) => void;
            };
            svc.getDetails(
              { placeId: pId, fields: ["place_id", "name", "formatted_address", "rating", "types", "geometry"] },
              (res, status) => {
                if (status !== "OK" || !res || !res.name) return;
                const lat = res.geometry?.location?.lat?.();
                const lng = res.geometry?.location?.lng?.();
                if (typeof lat !== "number" || typeof lng !== "number") return;
                const pin: PlaceCandidatePin = {
                  placeId: res.place_id || pId,
                  name: res.name,
                  address: res.formatted_address || "",
                  lat,
                  lng,
                  rating: typeof res.rating === "number" ? res.rating : undefined,
                };
                map.panTo({ lat, lng });
                map.setZoom(17);
                setCandError("");
                setSelectedKey({ kind: "candidate", id: pin.placeId });
                setDetailExpanded(true);
                onSelectCandidateRef.current?.(pin);
              }
            );
          });
          map.addListener("dragend", () => {
            const c = map.getCenter();
            if (c) {
              const pos = { lat: c.lat(), lng: c.lng() };
              setDraggedCenter(pos);
              if (onCenterChanged) onCenterChanged(pos);
            }
          });
          map.addListener("idle", () => {
            const c = map.getCenter();
            if (c && onCenterChanged) {
              onCenterChanged({ lat: c.lat(), lng: c.lng() });
            }
          });
          map.addListener("zoom_changed", () => {
            const z = map.getZoom();
            if (typeof z === "number") setZoomLevel(z);
          });
          mapInstanceRef.current = map;
        }
        setMapReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setMapError(err instanceof Error ? err.message : "地図の初期化に失敗しました。");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  useEffect(() => {
    const google = window.google;
    const map = mapInstanceRef.current;
    if (!mapReady || !google?.maps || !map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
      userMarkerRef.current = null;
    }

    const pos = userLocation ?? null;
    if (pos) {
      userMarkerRef.current = new google.maps.Marker({
        position: pos,
        map,
        title: "現在地",
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: "#2D5A8C",
          fillOpacity: 1,
          strokeColor: "#FFFFFF",
          strokeWeight: 3,
          scale: 9,
        },
      });
      if (!hasInitialCenterRef.current) {
        hasInitialCenterRef.current = true;
        map.setCenter(pos);
      }
    }
  }, [userLocation, mapReady, customers.length, candidates.length]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map || !recenterUserTick || !userLocation) return;
    map.panTo(userLocation);
    map.setZoom(16);
  }, [recenterUserTick, userLocation, mapReady]);


  // ピンは中身（店・候補・位置・選んだ店以外の表示）が変わったときだけ作り直す。
  // 親の画面が描き直されるたびに新しい配列が渡ってきても、全部のピンを消して作り直さない（チカチカの原因だったため。gurupo-noflicker）
  const customersKey = useMemo(
    () => customers.map((c) => `${c.id}:${c.lat}:${c.lng}:${c.status}:${c.isMine !== false}:${c.name}:${c.genre ?? ""}`).join("|"),
    [customers]
  );
  const candidatesKey = useMemo(
    () => candidates.map((c) => `${c.placeId}:${c.lat}:${c.lng}:${c.genre ?? ""}:${c.rating ?? ""}:${c.name}`).join("|"),
    [candidates]
  );
  const registeredKey = useMemo(
    () => (registeredPlaceIds ? Array.from(registeredPlaceIds).sort().join("|") : ""),
    [registeredPlaceIds]
  );
  // 選んだ店は、ピンを作り直さずに下の別の処理で絵と文字だけを変える
  const selectedKeyRef = useRef(selectedKey);
  selectedKeyRef.current = selectedKey;

  useEffect(() => {
    const google = window.google;
    const map = mapInstanceRef.current;
    if (!mapReady || !google?.maps || !map) return;

    markersRef.current.forEach(({ marker }) => {
      google.maps.event.clearInstanceListeners(marker);
      marker.setMap(null);
    });
    markersRef.current.clear();

    const totalCount = customers.length + candidates.length;
    if (totalCount === 0) return;

    const bounds = new google.maps.LatLngBounds();
    // 同じ建物などで重なるピンは少しずつずらして、全部見えるようにする（下に隠れるお店をなくす）
    const spread = spreadOverlapping([
      ...customers.map((c) => ({ key: `customer:${c.id}`, lat: c.lat, lng: c.lng })),
      ...candidates.map((c) => ({ key: `candidate:${c.placeId}`, lat: c.lat, lng: c.lng })),
    ]);

    customers.forEach((customer) => {
      const isSelected = selectedKeyRef.current?.kind === "customer" && selectedKeyRef.current.id === customer.id;
      const isMine = customer.isMine !== false;
      const marker = new google.maps.Marker({
        position: spread.get(`customer:${customer.id}`) ?? { lat: customer.lat, lng: customer.lng },
        map,
        title: `${customer.name}（${customer.status}）`,
        icon: createCustomerIcon(google, isSelected, isMine, customer.genre, customer.name),
        opacity: isMine || isSelected ? 1 : OTHERS_PIN_OPACITY,
        label: pinLabel(customer.name, undefined, isSelected, zoomRef.current) ?? undefined,
      });
      marker.addListener("click", () => {
        setSelectedKey({ kind: "customer", id: customer.id });
        onSelectCustomerRef.current?.(customer);
      });
      markersRef.current.set(`customer:${customer.id}`, {
        kind: "customer",
        marker,
        status: customer.status,
        isMine,
        name: customer.name,
        genre: customer.genre,
        spot: spotKey(customer.lat, customer.lng),
      });
      bounds.extend({ lat: customer.lat, lng: customer.lng });
    });

    candidates.forEach((cand) => {
      // 登録済み（ステータスが付いている）お店は、店舗検索では薄く出す
      const registered = registeredPlaceIds?.has(cand.placeId) ?? false;
      const isSelected = selectedKeyRef.current?.kind === "candidate" && selectedKeyRef.current.id === cand.placeId;
      const mark = getGenreMark(cand.genre);
      const ratingStr = typeof cand.rating === "number" ? `★${cand.rating.toFixed(1)}` : "";
      const marker = new google.maps.Marker({
        position: spread.get(`candidate:${cand.placeId}`) ?? { lat: cand.lat, lng: cand.lng },
        map,
        title: `${mark} ${cand.name}${ratingStr ? ` (${ratingStr})` : ""}${cand.genre ? ` [${cand.genre}]` : ""}`,
        icon: createCandidateIcon(google, isSelected, cand.genre, cand.name),
        label: pinLabel(cand.name, cand.rating, isSelected, zoomRef.current) ?? undefined,
        ...(registered ? { opacity: 0.4 } : {}),
      });
      marker.addListener("click", () => {
        map.panTo({ lat: cand.lat, lng: cand.lng });
        map.setZoom(17);
        setCandError("");
        setSelectedKey({ kind: "candidate", id: cand.placeId });
        setDetailExpanded(true);
        onSelectCandidateRef.current?.(cand);
      });
      markersRef.current.set(`candidate:${cand.placeId}`, {
        kind: "candidate",
        marker,
        genre: cand.genre,
        name: cand.name,
        rating: cand.rating,
        spot: spotKey(cand.lat, cand.lng),
      });
      bounds.extend({ lat: cand.lat, lng: cand.lng });
    });

    // 同じ場所に重なったピンは名前を1つだけにする
    const sel = selectedKeyRef.current ? `${selectedKeyRef.current.kind}:${selectedKeyRef.current.id}` : null;
    stackedLabels(markersRef.current, sel, zoomRef.current).forEach((label, key) => {
      markersRef.current.get(key)?.marker.setLabel(label);
    });

    const sig = [
      customers.map((c) => c.id).join(","),
      candidates.slice(0, 5).map((c) => c.placeId).join(","),
      String(totalCount),
    ].join("|");
    if (sig !== lastFitSignatureRef.current) {
      lastFitSignatureRef.current = sig;
      if (customers.length > 0) {
        if (customers.length === 1) {
          map.setCenter({ lat: customers[0].lat, lng: customers[0].lng });
        } else {
          map.fitBounds(bounds);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customersKey, candidatesKey, registeredKey, mapReady]);

  // 地図を寄せたり引いたりしたら、ピンの下の文字（名前・評価）を出し直す
  useEffect(() => {
    if (!mapReady) return;
    const sel = selectedKey ? `${selectedKey.kind}:${selectedKey.id}` : null;
    stackedLabels(markersRef.current, sel, zoomLevel).forEach((label, key) => {
      markersRef.current.get(key)?.marker.setLabel(label);
    });
  }, [zoomLevel, mapReady, selectedKey]);

  useEffect(() => {
    const google = window.google;
    if (!mapReady || !google?.maps) return;
    markersRef.current.forEach((entry, key) => {
      const isSelected =
        selectedKey !== null && `${selectedKey.kind}:${selectedKey.id}` === key;
      if (entry.kind === "customer") {
        const isMine = entry.isMine !== false;
        entry.marker.setIcon(createCustomerIcon(google, isSelected, isMine, entry.genre, entry.name));
        entry.marker.setOpacity?.(isMine || isSelected ? 1 : OTHERS_PIN_OPACITY);
      } else {
        entry.marker.setIcon(createCandidateIcon(google, isSelected, entry.genre, entry.name));
      }
    });
  }, [selectedKey, mapReady]);

  useEffect(() => {
    if (!focusTarget) return;
    setSelectedKey({ kind: "customer", id: focusTarget.id });
    const map = mapInstanceRef.current;
    if (mapReady && map) {
      map.setCenter({ lat: focusTarget.lat, lng: focusTarget.lng });
      map.setZoom(17);
    }
  }, [focusTarget, mapReady]);

  useEffect(() => {
    if (!focusCandidateTarget) return;
    setCandError("");
    setSelectedKey({ kind: "candidate", id: focusCandidateTarget.placeId });
    const map = mapInstanceRef.current;
    if (mapReady && map) {
      map.setCenter({ lat: focusCandidateTarget.lat, lng: focusCandidateTarget.lng });
      map.setZoom(17);
    }
  }, [focusCandidateTarget, mapReady]);

  return (
    <div className="space-y-3">
      {showLegend && (
        <div className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold">
          {(() => {
            // 顧客のピンもジャンルのイラスト。自分の店舗はふちがオレンジ、ほかの人の店舗は薄い
            const { Icon, tint } = getGenreIllust("カフェ");
            return (
              <>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-surface ring-2 ring-main">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full ${tint}`}>
                      <Icon className="h-3 w-3" strokeWidth={2} />
                    </span>
                  </span>
                  <span>自分の店舗</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-surface opacity-55 ring-1 ring-line-strong">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full ${tint}`}>
                      <Icon className="h-3 w-3" strokeWidth={2} />
                    </span>
                  </span>
                  <span>ほかの人の店舗</span>
                </span>
              </>
            );
          })()}
          {candidates.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-ink">
              <span aria-hidden="true" className="inline-flex items-center gap-0.5">
                {LEGEND_GENRES.map((g) => {
                  const { Icon, tint } = getGenreIllust(g);
                  return (
                    <span key={g} className={`flex h-6 w-6 items-center justify-center rounded-full ${tint}`}>
                      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                  );
                })}
              </span>
              <span>店舗候補（ジャンルのイラスト）</span>
            </span>
          )}
          <span className="ml-auto text-sub">
            {customers.length > 0 ? `${customers.length}件` : `${candidates.length}件`}
          </span>
        </div>
      )}

      <div style={{ touchAction: "none" }} className={`relative ${mapHeightClass} w-full touch-none overflow-hidden rounded-card border border-line bg-surface-2`}>
        {mapError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-5 text-center">
            <AlertCircle className="h-6 w-6 text-main-text" />
            <p className="text-xs font-semibold text-ink">{mapError}</p>
          </div>
        ) : (
          <>
            <div ref={mapContainerRef} className="h-full w-full" aria-label="マップ" />
            {onSearchThisArea && draggedCenter && (
              <button
                type="button"
                disabled={searchingArea}
                onClick={() => {
                  const target = draggedCenter;
                  setDraggedCenter(null);
                  const b = mapInstanceRef.current?.getBounds?.();
                  const mapBounds = b
                    ? {
                        north: b.getNorthEast().lat(),
                        east: b.getNorthEast().lng(),
                        south: b.getSouthWest().lat(),
                        west: b.getSouthWest().lng(),
                      }
                    : undefined;
                  onSearchThisArea(target, mapBounds);
                }}
                className="absolute left-1/2 top-3 z-20 flex min-h-[36px] -translate-x-1/2 items-center gap-1.5 rounded-full border-2 border-line-strong bg-surface px-4 text-xs font-semibold text-ink shadow-raised active:opacity-80 disabled:opacity-60"
              >
                <span>{searchingArea ? "検索中..." : "このエリアで検索"}</span>
              </button>
            )}
            {userLocation && (
              <button
                type="button"
                aria-label="現在地へ移動"
                onClick={() => {
                  const map = mapInstanceRef.current;
                  if (map) {
                    map.panTo(userLocation);
                    map.setZoom(16);
                  }
                  if (onRecenterUser) onRecenterUser();
                }}
                className="absolute bottom-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border-2 border-line-strong bg-surface text-ink shadow-raised active:opacity-80"
              >
                <LocateFixed className="h-4 w-4 text-appo" />
              </button>
            )}
          </>
        )}
      </div>

      {!hideSelectedCard && selectedCustomer && (
        <article className="gurupo-toast-pop rounded-card border border-line bg-surface p-4 shadow-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-block rounded-badge border px-2 py-0.5 text-xs font-semibold ${
                    STATUS_STYLE[selectedCustomer.status].badgeClass
                  }`}
                >
                  {STATUS_STYLE[selectedCustomer.status].symbol} {selectedCustomer.status}
                </span>
                <HandlingBadge store={selectedCustomer} now={nowTick} />
                {selectedCustomer.ownerName && (
                  <span className="text-xs font-medium text-sub">
                    登録者：{selectedCustomer.ownerName}
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-ink">
                {selectedCustomer.name}
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              {onRequestDelete && (!canDeleteCustomer || canDeleteCustomer(selectedCustomer)) && (
                <button
                  type="button"
                  onClick={() => onRequestDelete(selectedCustomer)}
                  aria-label="顧客を削除"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-error/40 bg-error-soft text-error-text active:opacity-80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                aria-label="詳細を閉じる"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {(selectedCustomer.lastInterviewDate || selectedCustomer.lastInterviewOutcome) && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-badge bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-ink">
              <span>最終取材：{selectedCustomer.lastInterviewDate || "—"}</span>
              {selectedCustomer.lastInterviewOutcome && (
                <span className="text-main-text">（{selectedCustomer.lastInterviewOutcome}）</span>
              )}
            </p>
          )}

          {selectedCustomer.contractProducts && selectedCustomer.contractProducts.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {selectedCustomer.contractProducts.map((cp) => (
                <span
                  key={cp}
                  className="rounded-badge bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text"
                >
                  契約：{cp}
                </span>
              ))}
            </div>
          )}

          {selectedCustomer.status === "アポ獲得" &&
            (selectedCustomer.appointmentDate ||
              selectedCustomer.appointmentTime ||
              selectedCustomer.interviewerName) && (
              <div className="mt-2 space-y-0.5 text-xs font-semibold text-appo-text">
                {(selectedCustomer.appointmentDate || selectedCustomer.appointmentTime) && (
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      アポ日時：{selectedCustomer.appointmentDate} {selectedCustomer.appointmentTime}
                    </span>
                  </p>
                )}
                {selectedCustomer.interviewerName && (
                  <p className="pl-5 text-xs">
                    取材担当：{selectedCustomer.interviewerName}
                  </p>
                )}
              </div>
            )}

          {selectedCustomer.address && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-sub">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-main-text" />
              <span>{selectedCustomer.address}</span>
            </p>
          )}

          {renderCustomerMemo
            ? renderCustomerMemo(selectedCustomer)
            : selectedCustomer.memo && (
                <p className="mt-2 rounded-control bg-canvas px-3 py-2 text-xs font-medium text-sub">
                  {selectedCustomer.memo}
                </p>
              )}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${selectedCustomer.lat},${selectedCustomer.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-control bg-main px-3 text-xs font-semibold text-white transition-opacity duration-100 active:opacity-80"
            >
              <Navigation className="h-4 w-4" />
              <span>経路を開く</span>
            </a>
            {selectedCustomer.phone ? (
              <a
                href={`tel:${selectedCustomer.phone}`}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-control border-2 border-line-strong bg-surface px-3 text-xs font-semibold text-ink transition-opacity duration-100 active:opacity-80"
              >
                <Phone className="h-4 w-4" />
                <span>電話する</span>
              </a>
            ) : (
              <span className="flex min-h-[44px] items-center justify-center rounded-control border-2 border-line bg-canvas text-xs font-semibold text-sub">
                電話番号なし
              </span>
            )}
          </div>
        </article>
      )}

      {!hideSelectedCard && selectedCustomer && (
        <SalesInsightPanel
          key={`cust-${selectedCustomer.id}`}
          target={{
            id: selectedCustomer.id,
            name: selectedCustomer.name,
            address: selectedCustomer.address ?? "",
            placeId: selectedCustomer.placeId,
          }}
          mapsApiKey={apiKey}
          geminiApiKey={geminiApiKey}
          salesRepName={salesRepName}
          profile={salesRepUid ? { uid: salesRepUid, name: salesRepName } : undefined}
          registeredStoreId={selectedCustomer.id}
          links={richLinks ?? { loading: loadingRich }}
          registeredStoreStatus={selectedCustomer.status}
          onHandlingClaimed={onHandlingClaimed}
        />
      )}

      {!hideSelectedCard && selectedCandidate && (
        <article className="gurupo-toast-pop rounded-card border border-main bg-main-soft p-4 shadow-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block rounded-badge bg-warning px-2 py-0.5 text-xs font-semibold text-white">
                店舗（未登録）
              </span>
              <h3 className="mt-1.5 text-base font-semibold text-ink">
                {selectedCandidate.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedKey(null)}
              aria-label="閉じる"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-sub">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-main-text" />
              <span className="truncate">{selectedCandidate.address}</span>
            </p>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedCandidate.lat},${selectedCandidate.lng}&destination_place_id=${encodeURIComponent(selectedCandidate.placeId)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-badge border border-line-strong bg-surface px-2 py-1 text-[11px] font-semibold text-ink"
            >
              <Navigation className="h-3 w-3 text-main-text" />
              <span>経路</span>
            </a>
          </div>
          {selectedCandidate.phone && (
            <a
              href={`tel:${selectedCandidate.phone}`}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-ink underline"
            >
              <Phone className="h-3 w-3 text-main-text" />
              <span>{selectedCandidate.phone}</span>
            </a>
          )}
          <button
            type="button"
            aria-expanded={detailExpanded}
            onClick={() => setDetailExpanded((v) => !v)}
            className="mt-2.5 flex min-h-[34px] w-full items-center justify-center gap-1 rounded-control border border-line bg-surface text-xs font-semibold text-ink"
          >
            <span>{detailExpanded ? "詳細を閉じる" : "▼ ステータス・営業情報・写真・口コミを開く"}</span>
            {detailExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {detailExpanded && onRegisterCandidate && (
            <div className="mt-3 space-y-2">
              {!registeredPlaceIds?.has(selectedCandidate.placeId) && (
                <>
                  <div>
                    <p className="mb-1 text-xs font-medium text-sub">
                      登録ステータスを選択
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {REGISTRATION_STATUS_LIST.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setCandidateStatus(st);
                            setCandError("");
                            if (st === "アポ獲得" && (!candApptDate || !candApptTime)) {
                              const def = getDefaultApptDateTime();
                              if (!candApptDate) setCandApptDate(def.date);
                              if (!candApptTime) setCandApptTime(def.time);
                            }
                          }}
                          className={`min-h-[34px] rounded-badge border-2 px-1 text-[11px] font-semibold transition-opacity duration-100 active:opacity-80 ${
                            candidateStatus === st
                              ? "border-main bg-main text-on-main"
                              : "border-line bg-surface text-sub"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  {candidateStatus === "アポ獲得" && (
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-appo-text">
                        アポ日時（必須）＆ 取材担当
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="date"
                          aria-label="アポ日付"
                          value={candApptDate}
                          onChange={(e) => {
                            setCandApptDate(e.target.value);
                            setCandError("");
                          }}
                          className="min-h-[38px] rounded-badge border-2 border-line-strong bg-surface px-2 text-xs font-semibold"
                        />
                        <select
                          aria-label="アポ時間（5分刻み）"
                          value={candApptTime}
                          onChange={(e) => {
                            setCandApptTime(e.target.value);
                            setCandError("");
                          }}
                          className="min-h-[38px] rounded-badge border-2 border-line-strong bg-surface px-2 text-xs font-semibold"
                        >
                          {TIME_OPTIONS_5MIN.map((tm) => (
                            <option key={tm} value={tm}>
                              {tm}
                            </option>
                          ))}
                        </select>
                      </div>
                      <select
                        aria-label="取材担当"
                        value={candInterviewerUid || defaultInterviewerUid}
                        onChange={(e) => setCandInterviewerUid(e.target.value)}
                        className="min-h-[38px] w-full rounded-badge border-2 border-line-strong bg-surface px-2 text-xs font-semibold"
                      >
                        {(teamMembers.length > 0
                          ? teamMembers
                          : [{ uid: defaultInterviewerUid, name: salesRepName || "自分" }]
                        ).map((m) => (
                          <option key={m.uid} value={m.uid}>
                            取材担当：{m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              )}
              {candWarning && (
                <div
                  role="alert"
                  className="space-y-1 rounded-control border-2 border-warning bg-warning-soft p-2.5 text-xs text-warning-text"
                >
                  <p className="flex items-start gap-1.5 font-semibold">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                    <span>{candWarning.message}</span>
                  </p>
                  <p className="pl-5 text-xs font-medium text-warning-text">
                    {candWarning.detail}
                  </p>
                </div>
              )}
              {!registeredPlaceIds?.has(selectedCandidate.placeId) && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-sub" htmlFor="cand-memo">
                    メモ（任意）
                  </label>
                  <textarea
                    id="cand-memo"
                    value={candMemo}
                    onChange={(e) => setCandMemo(e.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder="担当者名や、次に行く人への注意など。あとからも足せます"
                    className="w-full rounded-badge border-2 border-line-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink focus:border-main focus:outline-none"
                  />
                </div>
              )}
              {candError && (
                <p className="text-xs font-semibold text-error-text">{candError}</p>
              )}
              <button
                type="button"
                disabled={
                  registeringPlaceId === selectedCandidate.placeId ||
                  registeredPlaceIds?.has(selectedCandidate.placeId)
                }
                onClick={() => {
                  if (candidateStatus === "アポ獲得" && (!candApptDate || !candApptTime)) {
                    setCandError("「アポ獲得」の場合は日付と時間の両方を入力してください。");
                    return;
                  }
                  onRegisterCandidate(
                    selectedCandidate,
                    candidateStatus,
                    candidateStatus === "アポ獲得"
                      ? (() => {
                          const targetUid = candInterviewerUid || defaultInterviewerUid;
                          const matched = teamMembers.find((m) => m.uid === targetUid);
                          return {
                            date: candApptDate,
                            time: candApptTime,
                            interviewerUid: targetUid,
                            interviewerName: matched?.name || salesRepName,
                          };
                        })()
                      : undefined,
                    candMemo.trim()
                  );
                }}
                className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-control bg-main px-3 text-xs font-semibold text-white transition-opacity duration-100 active:opacity-80 disabled:opacity-100 disabled:bg-surface-2 disabled:text-sub disabled:border disabled:border-line disabled:shadow-none"
              >
                {registeredPlaceIds?.has(selectedCandidate.placeId) ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>登録済み（顧客へ移動）</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" />
                    <span>
                      {registeringPlaceId === selectedCandidate.placeId
                        ? "登録中..."
                        : `「${candidateStatus}」で顧客登録`}
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </article>
      )}

      {!hideSelectedCard && (selectedCustomer || (selectedCandidate && detailExpanded)) && (
        <StoreRichMediaSection
          photos={richPhotos}
          reviewSources={richReviews}
          loading={loadingRich}
        />
      )}

      {!hideSelectedCard && selectedCandidate && detailExpanded && (
        <SalesInsightPanel
          key={`cand-${selectedCandidate.placeId}`}
          target={{
            id: selectedCandidate.placeId,
            name: selectedCandidate.name,
            address: selectedCandidate.address,
            placeId: selectedCandidate.placeId,
          }}
          mapsApiKey={apiKey}
          geminiApiKey={geminiApiKey}
          salesRepName={salesRepName}
          links={richLinks ?? { loading: loadingRich }}
          onCopyUnregistered={
            onRegisterCandidate && !registeredPlaceIds?.has(selectedCandidate.placeId)
              ? () => onRegisterCandidate(selectedCandidate, "対応中")
              : undefined
          }
        />
      )}

      {showEmptyHint && customers.length + candidates.length > 0 && !selectedCustomer && !selectedCandidate && (
        <p className="rounded-card border border-line bg-surface px-4 py-3 text-center text-xs font-medium text-sub">
          地図上のピンをタップすると、詳細と営業情報が表示されます。
        </p>
      )}
    </div>
  );
}

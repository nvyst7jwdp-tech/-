import { useEffect, useMemo, useRef, useState } from "react";
import {
  Car,
  CalendarClock,
  Check,
  Footprints,
  MapPinned,
  Navigation,
  Phone,
  RefreshCw,
  Route,
  Search,
  TrainFront,
  Undo2,
  X,
} from "lucide-react";
import type { StoreRecord } from "../services/storesService";
import {
  distanceMeters,
  estimateMove,
  googleMapsLegUrl,
  googleMapsRouteUrls,
  routeLegs,
  routeTotals,
  type MoveKind,
  type RouteMode,
} from "../lib/routeOrder";
import {
  etaChain,
  formatClock,
  orderRouteWithAnchors,
  toMinutes,
  type PlannedStop,
  type UnmatchedPlan,
} from "../lib/routePlan";
import { fetchLegMinutes } from "../services/travelTimeService";
import { statusWithSymbol } from "../lib/statusTokens";
import {
  hasRouteToday,
  loadRouteExtra,
  loadRouteMode,
  loadRouteToday,
  saveRouteExtra,
  saveRouteMode,
  saveRouteToday,
} from "../lib/routeToday";
import { useOnline } from "../lib/network";
import { ModalPortal } from "./ModalPortal";

/**
 * 顧客タブの「回る順番」（利用者の依頼）。
 * - 今日の予定（お店のアポ・予定タブの予定）のお店を上に出し、まだ選んでいない日は最初から選んでおく。
 * - 予定の時間の順は変えずに、ほかのお店を移動が少なく済む所へ入れる。順番の計算は端末の中だけ。
 * - 「徒歩・車・電車」を選ぶと、電波があれば今出たときの時間を Google の経路で調べる
 *   （車は道の混み具合、電車は今からの時刻表）。開いている間は5分ごとに今いる所から調べ直す。
 * - お店ごとに着く時刻と、予定に間に合うか。回り終えたお店は「済」で外し、残りで計算し直す。
 */
const MAX_STOPS = 25;
const REFRESH_MS = 5 * 60 * 1000;
const STAY_CHOICES = [15, 30, 45, 60];

const KIND_LABEL: Record<MoveKind, string> = { walk: "徒歩", car: "車で", train: "電車で", move: "移動" };
const KIND_ICON: Record<MoveKind, typeof Footprints> = {
  walk: Footprints,
  car: Car,
  train: TrainFront,
  move: Navigation,
};
const MODES: { id: RouteMode; label: string }[] = [
  { id: "auto", label: "おまかせ" },
  { id: "walk", label: "徒歩" },
  { id: "car", label: "車" },
  { id: "train", label: "電車" },
];

function kmLabel(m: number): string {
  return m < 1000 ? `${Math.round(m / 10) * 10}m` : `${(m / 1000).toFixed(1)}km`;
}

function minutesOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
}

type Located = StoreRecord & { lat: number; lng: number };
type LatLng = { lat: number; lng: number };

export function RouteSheet({
  uid,
  stores,
  userLocation,
  mapsApiKey = "",
  planned = null,
  unmatched = [],
  onOpenStore,
  onClose,
}: {
  uid: string;
  /** 選べるお店（いまの範囲の顧客） */
  stores: StoreRecord[];
  userLocation: LatLng | null;
  /** Google の経路で時間を調べるときのキー（なければ目安だけ） */
  mapsApiKey?: string;
  /** 今日の予定のお店（読み込み中は null） */
  planned?: PlannedStop[] | null;
  /** 今日の予定のうち、顧客に見つからなかったもの */
  unmatched?: UnmatchedPlan[];
  onOpenStore: (store: StoreRecord) => void;
  onClose: () => void;
}) {
  const located = useMemo(
    () => stores.filter((s): s is Located => typeof s.lat === "number" && typeof s.lng === "number"),
    [stores]
  );
  const noPlaceCount = stores.length - located.length;
  // 今日まだ一度も選んでいなければ、予定のお店を最初から選んでおく（開いた時点で決める）
  const [freshDay] = useState(() => !hasRouteToday(uid));
  const autoPicked = useRef(false);
  const [picked, setPicked] = useState<string[]>(() =>
    loadRouteToday(uid).filter((id) => located.some((s) => s.id === id))
  );
  const [step, setStep] = useState<"pick" | "route">(() => (picked.length > 0 ? "route" : "pick"));
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<RouteMode>(() => loadRouteMode());
  const [extra] = useState(() => loadRouteExtra(uid));
  const [done, setDone] = useState<string[]>(extra.done);
  const [stay, setStay] = useState<number>(extra.stay);
  const online = useOnline();
  const [here, setHere] = useState<LatLng | null>(userLocation);
  const [now, setNow] = useState(() => new Date());
  const [tick, setTick] = useState(0);

  const plannedById = useMemo(() => {
    const m = new Map<string, PlannedStop>();
    (planned ?? []).forEach((p) => m.set(p.storeId, p));
    return m;
  }, [planned]);

  useEffect(() => {
    if (autoPicked.current || !freshDay || planned === null) return;
    autoPicked.current = true;
    const ids = planned.map((p) => p.storeId).filter((id) => located.some((s) => s.id === id));
    if (ids.length > 0) setPicked((prev) => (prev.length > 0 ? prev : ids.slice(0, MAX_STOPS)));
  }, [freshDay, planned, located]);

  useEffect(() => {
    saveRouteToday(uid, picked);
  }, [uid, picked]);
  useEffect(() => {
    saveRouteExtra(uid, done, stay);
  }, [uid, done, stay]);
  useEffect(() => {
    saveRouteMode(mode);
  }, [mode]);
  useEffect(() => {
    if (userLocation) setHere((prev) => prev ?? userLocation);
  }, [userLocation]);

  // 今いる所を測り直す（調べ直すとき・5分ごと）
  const relocate = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setHere({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, maximumAge: 60_000, timeout: 10_000 }
    );
  };

  // 時計は1分ごと、調べ直しは5分ごと（順番の画面を開いている間だけ）
  useEffect(() => {
    if (step !== "route") return;
    const clock = window.setInterval(() => setNow(new Date()), 60_000);
    const again = window.setInterval(() => {
      relocate();
      setNow(new Date());
      setTick((n) => n + 1);
    }, REFRESH_MS);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(again);
    };
  }, [step]);

  // 選ぶ一覧：今日の予定のお店（時間順）と、ほかのお店（今いる所から近い順。分からなければ店名順）
  const pickList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = located
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q))
      .map((s) => ({ store: s, meters: here ? distanceMeters(here, s) : null, plan: plannedById.get(s.id) ?? null }));
    // 押すたびに並びが変わって指の下の行がずれないよう、選んだかどうかでは並べ替えない
    const plannedRows = rows
      .filter((r) => r.plan)
      .sort((a, b) => (a.plan?.time || "99:99").localeCompare(b.plan?.time || "99:99"));
    const otherRows = rows
      .filter((r) => !r.plan)
      .sort((a, b) =>
        a.meters !== null && b.meters !== null ? a.meters - b.meters : a.store.name.localeCompare(b.store.name, "ja")
      );
    return { plannedRows, otherRows };
  }, [located, query, here, plannedById]);

  const route = useMemo(() => {
    const stops = picked.map((id) => located.find((s) => s.id === id)).filter((s): s is Located => Boolean(s));
    const remaining = stops.filter((s) => !done.includes(s.id));
    const finished = stops.filter((s) => done.includes(s.id));
    const anchors = remaining
      .filter((s) => plannedById.get(s.id)?.time)
      .sort((a, b) => (plannedById.get(a.id)?.time ?? "").localeCompare(plannedById.get(b.id)?.time ?? ""));
    const others = remaining.filter((s) => !plannedById.get(s.id)?.time);
    const order = orderRouteWithAnchors(here, anchors, others);
    const legs = routeLegs(here, order, mode).map((leg, i) => ({
      ...leg,
      from: (i === 0 ? here : order[i - 1]) as LatLng | null,
    }));
    return {
      order,
      legs,
      finished,
      hasAnchors: anchors.length > 0,
      urls: googleMapsRouteUrls(here, order, 9, mode),
    };
  }, [picked, located, done, plannedById, here, mode]);

  // 徒歩・車・電車を選んでいて電波があれば、今出たときの時間を区間ごとに順に調べる
  // （2区間目からは、前のお店を出る時刻に出たときの時間）
  const sig = `${mode}|${route.order.map((s) => s.id).join(",")}|${here ? `${here.lat.toFixed(4)},${here.lng.toFixed(4)}` : "-"}|${stay}|${tick}`;
  const [live, setLive] = useState<{ sig: string; minutes: (number | null)[]; at: Date } | null>(null);
  const [checking, setChecking] = useState(false);
  const canAsk = step === "route" && mode !== "auto" && online && Boolean(mapsApiKey.trim());
  useEffect(() => {
    if (!canAsk || route.legs.length === 0) return;
    let alive = true;
    setChecking(true);
    void (async () => {
      const startAt = new Date();
      const startMin = minutesOfDay(startAt);
      let t = startMin;
      const out: (number | null)[] = [];
      for (const leg of route.legs) {
        let got: number | null = null;
        if (leg.from && leg.kind !== "move") {
          const depart = new Date(startAt.getTime() + (t - startMin) * 60_000);
          got = await fetchLegMinutes(leg.from, leg.stop, leg.kind, mapsApiKey, depart);
          if (!alive) return;
        }
        out.push(got);
        const appt = toMinutes(plannedById.get(leg.stop.id)?.time ?? "");
        const arrive = t + (got ?? leg.minutes);
        t = (appt !== null ? Math.max(arrive, appt) : arrive) + stay;
      }
      if (!alive) return;
      setLive({ sig, minutes: out, at: startAt });
      setNow(new Date());
      setChecking(false);
    })();
    return () => {
      alive = false;
      setChecking(false);
    };
    // sig に手段・順番・今いる所・いる時間・調べ直しの回数が入っている
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAsk, sig]);

  const liveNow = live && live.sig === sig && mode !== "auto" ? live : null;
  const legs = route.legs.map((leg, i) => {
    const got = liveNow?.minutes[i];
    return { ...leg, checked: typeof got === "number", minutes: typeof got === "number" ? got : leg.minutes };
  });
  const etas = etaChain(
    minutesOfDay(now),
    legs.map((l) => l.minutes),
    stay,
    legs.map((l) => plannedById.get(l.stop.id)?.time || null)
  );
  const totals = routeTotals(legs);
  const askable = legs.filter((l) => l.from && l.kind !== "move");
  const checkedCount = askable.filter((l) => l.checked).length;
  const lateCount = etas.filter((e) => e.late !== null && e.late > 0).length;

  const toggle = (id: string) => {
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_STOPS) return prev;
      return [...prev, id];
    });
  };
  const refreshNow = () => {
    relocate();
    setNow(new Date());
    setTick((n) => n + 1);
  };

  const rowBase =
    "flex min-h-[56px] w-full items-center gap-3 border-b border-line px-1 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";
  const iconBtn =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-sub transition-none active:bg-surface-2";

  const pickRow = ({ store, meters, plan }: { store: Located; meters: number | null; plan: PlannedStop | null }) => {
    const on = picked.includes(store.id);
    const mv = meters !== null ? estimateMove(meters) : null;
    return (
      <button key={store.id} type="button" onClick={() => toggle(store.id)} aria-pressed={on} className={rowBase}>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
            on ? "border-main bg-main text-on-main" : "border-line-strong bg-surface"
          }`}
        >
          {on && <Check className="h-4 w-4" strokeWidth={2.6} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm ${on ? "font-semibold text-ink" : "font-medium text-ink"}`}>
            {store.name || "店名未設定の店舗"}
          </span>
          <span className="block truncate text-[11px] text-sub">
            {plan ? `${plan.time ? `${plan.time} ` : ""}${plan.purpose}` : statusWithSymbol(store.status)}
            {store.address ? `・${store.address}` : ""}
          </span>
        </span>
        {mv && (
          <span className="shrink-0 text-[11px] text-sub">
            {mv.walk ? "徒歩" : "移動"}約{mv.minutes}分
          </span>
        )}
      </button>
    );
  };

  const summaryNote =
    mode === "auto"
      ? "まっすぐの距離からの目安です。道のりや電車の乗りかえは入っていません。"
      : !online
        ? "電波がないため、まっすぐの距離からの目安です。"
        : !mapsApiKey.trim()
          ? "まっすぐの距離からの目安です。"
          : checking
            ? "今の時間で調べています…"
            : askable.length > 0 && checkedCount === askable.length
              ? mode === "car"
                ? "今の道の混み具合で調べた時間です。"
                : mode === "train"
                  ? "今からの時刻表で調べた時間です（乗りかえと駅までの徒歩を含みます）。"
                  : "Google の経路で調べた時間です。"
              : checkedCount > 0
                ? "一部はまっすぐの距離からの目安です（Google の経路で調べられなかった区間）。"
                : "まっすぐの距離からの目安です。";

  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-label="今日の回る順番"
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface pt-2 pb-[max(env(safe-area-inset-bottom),12px)] shadow-raised md:max-w-xl"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line-strong/60" />
        <div className="flex items-center justify-between px-4 pb-2">
          <h3 className="flex items-center gap-1.5 text-base font-bold text-ink">
            <Route className="h-4.5 w-4.5 text-main-text" strokeWidth={2} />
            今日の回る順番
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-11 w-11 items-center justify-center rounded-full text-sub transition-none active:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === "pick" ? (
          <>
            <div className="px-4">
              <label className="flex min-h-[44px] items-center gap-2 rounded-full bg-surface-2 px-4">
                <Search className="h-4 w-4 shrink-0 text-sub" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="店名・住所で探す"
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-sub focus:outline-none"
                />
              </label>
            </div>
            <div className="mt-1 min-h-0 flex-1 overflow-y-auto px-4">
              <p className="flex items-center gap-1.5 pt-2 pb-1 text-xs font-semibold text-ink">
                <CalendarClock className="h-3.5 w-3.5 text-main-text" />
                今日の予定のお店
              </p>
              {planned === null ? (
                <p className="py-3 text-xs text-sub">予定を読み込んでいます…</p>
              ) : pickList.plannedRows.length === 0 ? (
                <p className="py-3 text-xs text-sub">
                  {query.trim() ? "当てはまる予定のお店はありません" : "今日の予定に入っているお店はありません"}
                </p>
              ) : (
                pickList.plannedRows.map(pickRow)
              )}
              {unmatched.length > 0 && !query.trim() && (
                <p className="py-2 text-[11px] leading-relaxed text-sub">
                  顧客に見つからない予定：
                  {unmatched.map((u) => `${u.time ? `${u.time} ` : ""}${u.name}`).join("、")}
                  （店名が顧客と同じなら自動で並びます）
                </p>
              )}
              <p className="pt-4 pb-1 text-xs font-semibold text-ink">ほかのお店</p>
              <p className="pb-1 text-[11px] text-sub">
                {here ? "今いる所から近い順" : "店名順（今いる所が分からないため）"}・{MAX_STOPS}軒まで
                {noPlaceCount > 0 && `・場所が未登録の${noPlaceCount}軒は出していません`}
              </p>
              {pickList.otherRows.length === 0 ? (
                <p className="py-6 text-center text-xs text-sub">選べるお店がありません</p>
              ) : (
                pickList.otherRows.map(pickRow)
              )}
            </div>
            <div className="flex items-center gap-3 border-t border-line px-4 pt-3">
              <p className="min-w-0 flex-1 text-xs text-sub">
                <span className="text-base font-semibold text-ink">{picked.length}</span> 軒を選択中
              </p>
              {picked.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPicked([]);
                    setDone([]);
                  }}
                  className="min-h-[44px] shrink-0 px-2 text-xs text-sub transition-none active:bg-surface-2"
                >
                  選び直す
                </button>
              )}
              <button
                type="button"
                disabled={picked.length === 0}
                onClick={() => {
                  setNow(new Date());
                  setStep("route");
                }}
                className="min-h-[48px] shrink-0 rounded-control border border-main/30 bg-main-soft px-5 text-sm font-semibold text-main-text disabled:opacity-40 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                順番を決める
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto px-4">
              <div className="mb-2 rounded-card bg-surface-2 px-4 py-3">
                <p className="text-xs text-sub">
                  {here ? "今いる所から" : "1軒目から"}・残り{route.order.length}軒
                  {route.finished.length > 0 && `（済 ${route.finished.length}軒）`}
                </p>
                {route.order.length > 0 ? (
                  <>
                    <p className="mt-0.5 text-lg font-semibold text-ink">
                      移動 約{totals.minutes}分
                      <span className="ml-1.5 text-xs font-normal text-sub">（{kmLabel(totals.meters)}）</span>
                    </p>
                    <p className="text-xs text-ink">
                      今出ると、最後のお店を出るのは {formatClock(etas[etas.length - 1]?.leave ?? 0)} ごろ
                      {lateCount > 0 && (
                        <span className="ml-1 font-semibold text-error">（{lateCount}軒が予定に遅れます）</span>
                      )}
                    </p>
                  </>
                ) : (
                  <p className="mt-0.5 text-base font-semibold text-ink">今日のお店は全部回りました</p>
                )}
                <p className="mt-1 text-[11px] leading-relaxed text-sub">
                  {summaryNote}
                  {route.hasAnchors && " 予定の時間の順は変えずに、ほかのお店を間に入れています。"}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="text-[11px] text-sub">1軒にいる時間</span>
                  <div role="group" aria-label="1軒にいる時間" className="flex gap-1">
                    {STAY_CHOICES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={stay === m}
                        onClick={() => setStay(m)}
                        className={`min-h-[44px] min-w-[44px] rounded-full border px-2 text-[11px] transition-none [-webkit-tap-highlight-color:transparent] ${
                          stay === m
                            ? "border-main/30 bg-main-soft font-semibold text-main-text"
                            : "border-line bg-surface text-sub active:bg-surface-2"
                        }`}
                      >
                        {m}分
                      </button>
                    ))}
                  </div>
                </div>
                {mode !== "auto" && (
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-sub">
                      {liveNow ? `${formatClock(minutesOfDay(liveNow.at))}に調べました・5分ごとに調べ直します` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={refreshNow}
                      disabled={!online || checking}
                      className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs text-ink transition-none active:bg-surface-2 disabled:opacity-40"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      今の時間で調べ直す
                    </button>
                  </div>
                )}
              </div>
              <div
                role="group"
                aria-label="移動の手段"
                className="mb-2 grid grid-cols-4 gap-1 rounded-control border border-line bg-surface p-1"
              >
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={mode === m.id}
                    onClick={() => setMode(m.id)}
                    className={`min-h-[44px] rounded-[10px] text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                      mode === m.id ? "bg-main-soft font-semibold text-main-text" : "text-sub active:bg-surface-2"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <ol>
                {legs.map((leg, i) => {
                  const s = leg.stop;
                  const plan = plannedById.get(s.id);
                  const eta = etas[i];
                  const Icon = KIND_ICON[leg.kind];
                  return (
                    <li key={s.id}>
                      {leg.from && (
                        <p className="flex items-center gap-1.5 py-1 pl-2.5 text-[11px] text-sub">
                          <Icon className="h-3.5 w-3.5" />
                          {i === 0 ? "今いる所から " : ""}
                          {KIND_LABEL[leg.kind]}約{leg.minutes}分・{kmLabel(leg.meters)}
                          {mode !== "auto" && !leg.checked && !checking && <span>（目安）</span>}
                        </p>
                      )}
                      <div className="flex items-center gap-2 border-b border-line py-1.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-main-soft text-xs font-semibold text-main-text">
                          {i + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenStore(s)}
                          className="min-h-[44px] min-w-0 flex-1 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                        >
                          <span className="block truncate text-sm font-medium text-ink">
                            {s.name || "店名未設定の店舗"}
                          </span>
                          <span className="line-clamp-2 text-[11px] text-sub">
                            <span className="text-ink">{eta ? `${formatClock(eta.arrive)}着` : ""}</span>
                            {plan && eta && eta.late !== null && (
                              <span className={eta.late > 0 ? "font-semibold text-error" : "text-success"}>
                                {eta.late > 0 ? `・${Math.ceil(eta.late)}分遅れ` : "・間に合う"}
                              </span>
                            )}
                            {plan && `・予定${plan.time ? ` ${plan.time}` : ""} ${plan.purpose}`}
                            {!plan && s.address ? `・${s.address}` : ""}
                          </span>
                        </button>
                        {s.phone && (
                          <a
                            href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
                            aria-label={`${s.name}に電話`}
                            className={iconBtn}
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                        <a
                          href={googleMapsLegUrl(leg.from, s, mode)}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${s.name}への経路（${i === 0 ? "今いる所" : "前のお店"}から）`}
                          className={iconBtn}
                        >
                          <Navigation className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            // 回り終えたら、今いる所（そのお店のあたり）から残りを計算し直す
                            setDone((prev) => [...prev, s.id]);
                            relocate();
                            setNow(new Date());
                          }}
                          aria-label={`${s.name}を回り終えた`}
                          className="flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-full border border-line px-3 text-xs text-ink transition-none active:bg-surface-2"
                        >
                          済
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {route.finished.length > 0 && (
                <div className="mt-3">
                  <p className="pb-1 text-xs font-semibold text-sub">回り終えたお店</p>
                  {route.finished.map((s) => (
                    <div key={s.id} className="flex items-center gap-2 border-b border-line py-1.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sub">
                        <Check className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1 line-clamp-2 break-words text-sm text-sub">{s.name}</span>
                      <button
                        type="button"
                        onClick={() => setDone((prev) => prev.filter((x) => x !== s.id))}
                        aria-label={`${s.name}を残りに戻す`}
                        className="flex h-11 shrink-0 items-center gap-1 rounded-full border border-line px-3 text-xs text-sub transition-none active:bg-surface-2"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        戻す
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 border-t border-line px-4 pt-3 sm:flex-row sm:items-center">
              {mode === "train" && route.order.length > 0 && (
                <p className="flex min-h-[48px] items-center text-[11px] leading-relaxed text-sub sm:flex-1">
                  電車の経路は Google マップでまとめて開けないため、お店ごとの経路のボタンで1区間ずつ開きます。
                </p>
              )}
              {route.urls.map((url, i) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-main/30 bg-main-soft px-4 text-sm font-semibold text-main-text sm:flex-1 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
                >
                  <MapPinned className="h-4 w-4" />
                  {route.urls.length > 1
                    ? `Googleマップで順に開く（${i + 1}/${route.urls.length}）`
                    : "Googleマップで順に開く"}
                </a>
              ))}
              <button
                type="button"
                onClick={() => setStep("pick")}
                className="flex min-h-[48px] w-full items-center justify-center rounded-control border border-line bg-surface text-sm text-ink transition-none active:bg-surface-2 sm:w-auto sm:px-5"
              >
                お店を選び直す
              </button>
            </div>
          </>
        )}
      </section>
    </ModalPortal>
  );
}

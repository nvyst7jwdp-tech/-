import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Footprints,
  MapPinned,
  Navigation,
  Phone,
  Route,
  Search,
  X,
} from "lucide-react";
import type { StoreRecord } from "../services/storesService";
import {
  distanceMeters,
  estimateMove,
  googleMapsRouteUrls,
  orderRoute,
  routeLegs,
  routeTotals,
} from "../lib/routeOrder";
import { statusWithSymbol } from "../lib/statusTokens";
import { loadRouteToday, saveRouteToday } from "../lib/routeToday";
import { ModalPortal } from "./ModalPortal";

/**
 * 顧客タブの「回る順番」（利用者の依頼）。
 * 今日行くお店を選ぶと、今いる所から移動の少ない順に並べ、区間ごとと合計の移動時間の目安を出す。
 * 計算は端末の中だけ（地図の会社に問い合わせない）なので、電波がなくても順番は出せる。
 * 選んだお店は、その日のうちは端末に覚える（gurupo_route_today_v1:{uid}）。
 */
const MAX_STOPS = 25;

function moveLabel(minutes: number, walk: boolean): string {
  return `${walk ? "徒歩" : "移動"}約${minutes}分`;
}

function kmLabel(m: number): string {
  return m < 1000
    ? `${Math.round(m / 10) * 10}m`
    : `${(m / 1000).toFixed(1)}km`;
}

type Located = StoreRecord & { lat: number; lng: number };

export function RouteSheet({
  uid,
  stores,
  userLocation,
  onOpenStore,
  onClose,
}: {
  uid: string;
  /** 選べるお店（いまの範囲の顧客） */
  stores: StoreRecord[];
  userLocation: { lat: number; lng: number } | null;
  onOpenStore: (store: StoreRecord) => void;
  onClose: () => void;
}) {
  const located = useMemo(
    () =>
      stores.filter(
        (s): s is Located =>
          typeof s.lat === "number" && typeof s.lng === "number",
      ),
    [stores],
  );
  const noPlaceCount = stores.length - located.length;
  const [picked, setPicked] = useState<string[]>(() =>
    loadRouteToday(uid).filter((id) => located.some((s) => s.id === id)),
  );
  const [step, setStep] = useState<"pick" | "route">(() =>
    picked.length > 0 ? "route" : "pick",
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    saveRouteToday(uid, picked);
  }, [uid, picked]);

  // 選ぶ一覧：今いる所から近い順（分からなければ店名順）
  const pickList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = located
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q),
      )
      .map((s) => ({
        store: s,
        meters: userLocation ? distanceMeters(userLocation, s) : null,
      }));
    // 押すたびに並びが変わって指の下の行がずれないよう、選んだかどうかでは並べ替えない
    rows.sort((a, b) => {
      if (a.meters !== null && b.meters !== null) return a.meters - b.meters;
      return a.store.name.localeCompare(b.store.name, "ja");
    });
    return rows;
  }, [located, query, userLocation]);

  const route = useMemo(() => {
    const stops = picked
      .map((id) => located.find((s) => s.id === id))
      .filter((s): s is Located => Boolean(s));
    const order = orderRoute(userLocation, stops);
    const legs = routeLegs(userLocation, order);
    return {
      order,
      legs,
      totals: routeTotals(legs),
      urls: googleMapsRouteUrls(userLocation, order),
    };
  }, [picked, located, userLocation]);

  const toggle = (id: string) => {
    setPicked((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_STOPS) return prev;
      return [...prev, id];
    });
  };

  const rowBase =
    "flex min-h-[56px] w-full items-center gap-3 border-b border-line px-1 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

  return (
    <ModalPortal>
      <div
        className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30"
        onClick={onClose}
        aria-hidden="true"
      />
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
              <p className="mt-2 text-[11px] text-sub">
                {userLocation
                  ? "今いる所から近い順"
                  : "店名順（今いる所が分からないため）"}
                ・{MAX_STOPS}軒まで
                {noPlaceCount > 0 &&
                  `・場所が未登録の${noPlaceCount}軒は出していません`}
              </p>
            </div>
            <div className="mt-1 min-h-0 flex-1 overflow-y-auto px-4">
              {pickList.length === 0 ? (
                <p className="py-8 text-center text-xs text-sub">
                  選べるお店がありません
                </p>
              ) : (
                pickList.map(({ store, meters }) => {
                  const on = picked.includes(store.id);
                  const mv = meters !== null ? estimateMove(meters) : null;
                  return (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => toggle(store.id)}
                      aria-pressed={on}
                      className={rowBase}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          on
                            ? "border-main bg-main text-on-main"
                            : "border-line-strong bg-surface"
                        }`}
                      >
                        {on && <Check className="h-4 w-4" strokeWidth={2.6} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-sm ${on ? "font-semibold text-ink" : "font-medium text-ink"}`}
                        >
                          {store.name || "店名未設定の店舗"}
                        </span>
                        <span className="block truncate text-[11px] text-sub">
                          {statusWithSymbol(store.status)}
                          {store.address ? `・${store.address}` : ""}
                        </span>
                      </span>
                      {mv && (
                        <span className="shrink-0 text-[11px] text-sub">
                          {moveLabel(mv.minutes, mv.walk)}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
            <div className="flex items-center gap-3 border-t border-line px-4 pt-3">
              <p className="min-w-0 flex-1 text-xs text-sub">
                <span className="text-base font-semibold text-ink">
                  {picked.length}
                </span>{" "}
                軒を選択中
              </p>
              {picked.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPicked([])}
                  className="min-h-[44px] shrink-0 px-2 text-xs text-sub transition-none active:bg-surface-2"
                >
                  選び直す
                </button>
              )}
              <button
                type="button"
                disabled={picked.length === 0}
                onClick={() => setStep("route")}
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
                  {userLocation ? "今いる所から" : "1軒目から"}・
                  {route.order.length}軒
                </p>
                <p className="mt-0.5 text-lg font-semibold text-ink">
                  移動 約{route.totals.minutes}分
                  <span className="ml-1.5 text-xs font-normal text-sub">
                    （{kmLabel(route.totals.meters)}）
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-sub">
                  まっすぐの距離からの目安です。道のりや電車の乗りかえは入っていません。
                </p>
              </div>
              <ol>
                {route.legs.map((leg, i) => {
                  const s = leg.stop;
                  return (
                    <li key={s.id}>
                      {(i > 0 || userLocation) && (
                        <p className="flex items-center gap-1.5 py-1 pl-2.5 text-[11px] text-sub">
                          {leg.walk ? (
                            <Footprints className="h-3.5 w-3.5" />
                          ) : (
                            <Navigation className="h-3.5 w-3.5" />
                          )}
                          {i === 0 ? "今いる所から " : ""}
                          {moveLabel(leg.minutes, leg.walk)}・
                          {kmLabel(leg.meters)}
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
                          <span className="block truncate text-[11px] text-sub">
                            {s.address}
                          </span>
                        </button>
                        {s.phone && (
                          <a
                            href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
                            aria-label={`${s.name}に電話`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-sub transition-none active:bg-surface-2"
                          >
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat.toFixed(6)},${s.lng.toFixed(6)}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${s.name}への経路`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-sub transition-none active:bg-surface-2"
                        >
                          <Navigation className="h-4 w-4" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="flex flex-col gap-2 border-t border-line px-4 pt-3 sm:flex-row">
              {route.urls.map((url, i) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-control border border-main/30 bg-main-soft sm:flex-1 px-4 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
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
                className="flex min-h-[48px] w-full items-center justify-center rounded-control border border-line bg-surface text-sm text-ink sm:w-auto sm:px-5 transition-none active:bg-surface-2"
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

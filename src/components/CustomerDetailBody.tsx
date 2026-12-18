import { useEffect, useState, type ReactNode } from "react";
import { Calendar, ClipboardList, LocateFixed, MapPin, Navigation, Phone } from "lucide-react";
import type { StoreRecord } from "../services/storesService";
import type { CategorizedStorePhoto, ExternalReviewSource } from "../services/placesService";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { resolveStoreGenre } from "../lib/genreMark";
import { GenreTile } from "./GenreTile";
import { HandlingBadge } from "./HandlingBadge";
import { StoreRichMediaSection } from "./StoreRichMediaSection";
import { StatusHistoryList } from "./StatusHistoryList";
import { GooglePlaceDetails } from "./GooglePlaceDetails";

/* =====================================================================
   顧客タブ：地図や一覧でお店を選んだときに、下からの画面に出す詳しい中身
   店舗タブの周辺候補と同じ並び（名前 → すぐ使う操作 → 写真 → 切り替え：基本／営業情報／写真／口コミ）
   ===================================================================== */

export type CustomerDetailTab = "info" | "sales" | "photos" | "reviews";

export function CustomerDetailBody({
  store,
  rich,
  mapsApiKey = "",
  tab,
  onTab,
  nowTick,
  ownerName,
  interviewerName,
  canChangeStatus,
  onChangeStatus,
  onOpenRecords,
  onShowOnMap,
  info,
  sales,
}: {
  store: StoreRecord;
  rich?: { photos: CategorizedStorePhoto[]; reviewSources: ExternalReviewSource[]; phone?: string; loading: boolean };
  /** 地図のキー（Google の公式の部品で写真・評価・口コミを出すのに使う。今あるキーのまま） */
  mapsApiKey?: string;
  tab: CustomerDetailTab;
  onTab: (tab: CustomerDetailTab) => void;
  nowTick: number;
  ownerName: string;
  interviewerName?: string;
  canChangeStatus: boolean;
  onChangeStatus: () => void;
  onOpenRecords: () => void;
  onShowOnMap: () => void;
  /** 「基本」に足すもの（提案中の商材・メモ） */
  info: ReactNode;
  /** 「営業情報」の中身 */
  sales: ReactNode;
}) {
  const name = store.name.trim() || "店名未設定の店舗";
  const [googleShown, setGoogleShown] = useState(false);
  useEffect(() => {
    if (tab === "photos" || tab === "reviews") setGoogleShown(true);
  }, [tab]);
  const phone = store.phone || rich?.phone || "";
  const genreLabel = resolveStoreGenre(store.genre, store.name).bucket?.label ?? "";
  const photos = (rich?.photos ?? []).map((p) => p.url).filter((u, i, a) => u && a.indexOf(u) === i).slice(0, 8);
  const hasPos = store.lat !== null && store.lng !== null;
  const routeHref = hasPos
    ? `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}${store.placeId ? `&destination_place_id=${encodeURIComponent(store.placeId)}` : ""}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(store.address || name)}`;
  const actionClass =
    "flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-control border border-line bg-surface text-[11px] font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

  return (
    <article aria-label={`${name}の詳細`} className="space-y-4 pt-1 md:grid md:grid-cols-2 md:items-start md:gap-6 md:space-y-0">
      <div className="space-y-4">
        {/* 店の名前と目印 */}
        <div className="flex items-start gap-3">
          <GenreTile genre={store.genre} name={store.name} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1">
              <span className={`rounded-badge px-2 py-0.5 text-[11px] font-semibold ${getStatusToken(store.status).badgeClass}`}>
                {statusWithSymbol(store.status)}
              </span>
              <HandlingBadge store={store} now={nowTick} />
            </div>
            <h2 className="mt-1 text-base font-semibold leading-snug text-ink">{name}</h2>
            <p className="mt-0.5 text-xs text-sub">{[genreLabel, `登録者：${ownerName}`].filter(Boolean).join("・")}</p>
            {store.address && (
              <p className="mt-1 flex items-start gap-1 text-xs text-sub">
                <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                <span>{store.address}</span>
              </p>
            )}
          </div>
        </div>

        {/* すぐ使う操作 */}
        <div className="grid grid-cols-4 gap-2">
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
          <a href={routeHref} target="_blank" rel="noopener noreferrer" className={actionClass}>
            <Navigation className="h-4 w-4 text-main-text" />
            <span>経路</span>
          </a>
          <button type="button" onClick={onShowOnMap} disabled={!hasPos} className={`${actionClass} disabled:text-sub`}>
            <LocateFixed className="h-4 w-4 text-main-text" />
            <span>地図で見る</span>
          </button>
          <button type="button" onClick={onOpenRecords} className={actionClass}>
            <ClipboardList className="h-4 w-4 text-main-text" />
            <span>訪問記録</span>
          </button>
        </div>

        {/* 写真（横に流して見る） */}
        {photos.length > 0 && (
          <div className="-mx-3 flex gap-2 overflow-x-auto px-3 gurupo-hscroll md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
            {photos.slice(0, 6).map((url, i) => (
              <img
                key={url}
                src={url}
                alt={`${name} 写真${i + 1}`}
                loading="lazy"
                className={`h-24 w-32 shrink-0 rounded-control bg-surface-2 object-cover md:h-auto md:w-full ${
                  i === 0 ? "md:col-span-3 md:aspect-[16/9]" : "md:aspect-[4/3]"
                }`}
              />
            ))}
          </div>
        )}
        {rich?.loading && photos.length === 0 && (
          <div className="gurupo-skeleton h-24 rounded-control bg-surface-2" aria-label="写真を読み込み中" />
        )}
      </div>

      <div className="space-y-4">
        {/* 切り替え：基本 / 営業情報 / 写真 / 口コミ */}
        <div role="tablist" className="flex border-b border-line">
          {(
            [
              { id: "info", label: "基本" },
              { id: "sales", label: "営業情報" },
              { id: "photos", label: "写真" },
              { id: "reviews", label: "口コミ" },
            ] as const
          ).map((t) => {
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onTab(t.id)}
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

        {tab === "info" && (
          <div className="space-y-3">
            {/* 顧客ステータスと取材の結果を並べる（どちらが今の状態かを見比べられるように） */}
            <div className="grid grid-cols-2 divide-x divide-line rounded-card bg-surface shadow-card">
              <div className="min-w-0 p-3">
                <p className="text-[11px] font-medium text-sub">顧客ステータス</p>
                <span className={`mt-1 inline-flex rounded-badge px-2 py-0.5 text-xs font-semibold ${getStatusToken(store.status).badgeClass}`}>
                  {statusWithSymbol(store.status)}
                </span>
              </div>
              <div className="min-w-0 p-3">
                <p className="text-[11px] font-medium text-sub">取材の結果</p>
                {store.lastInterviewOutcome ? (
                  <>
                    <p className="mt-1 text-sm font-semibold text-ink">{store.lastInterviewOutcome}</p>
                    <p className="text-[11px] font-medium tabular-nums text-sub">{store.lastInterviewDate || "日付なし"}</p>
                  </>
                ) : (
                  <p className="mt-1 text-xs font-medium text-sub">まだ取材していません</p>
                )}
              </div>
            </div>
            {(store.appointmentDate || store.appointmentTime || store.lastInterviewDate || (store.contractProducts?.length ?? 0) > 0) && (
              <div className="space-y-1.5 rounded-control bg-surface-2 p-3 text-xs">
                {store.status === "アポ獲得" && (store.appointmentDate || store.appointmentTime) && (
                  <p className="flex items-center gap-1 font-semibold text-appo-text">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {store.isFollowUp ? "再対応日時：" : "アポ日時："}
                      {store.appointmentDate} {store.appointmentTime}
                      {interviewerName ? `（取材担当：${interviewerName}）` : ""}
                    </span>
                  </p>
                )}
                {(store.lastInterviewDate || store.lastInterviewOutcome) && (
                  <p className="font-medium text-ink">
                    最終取材：{store.lastInterviewDate || "—"}
                    {store.lastInterviewOutcome && <span className="text-main-text">（{store.lastInterviewOutcome}）</span>}
                  </p>
                )}
                {store.contractProducts && store.contractProducts.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {store.contractProducts.map((cp) => (
                      <span key={cp} className="rounded-badge bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text">
                        契約：{cp}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
            {canChangeStatus && (
              <button
                type="button"
                onClick={onChangeStatus}
                className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface text-xs font-semibold text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
              >
                ステータスを変える
              </button>
            )}
            <StatusHistoryList entries={store.statusHistory ?? []} />
            {info}
          </div>
        )}

        {tab === "sales" && <div className="space-y-3">{sales}</div>}

        {tab === "photos" && (
          <StoreRichMediaSection mode="photos" photos={rich?.photos ?? []} reviewSources={[]} loading={Boolean(rich?.loading)} />
        )}

        {tab === "reviews" && (
          <StoreRichMediaSection mode="reviews" photos={[]} reviewSources={rich?.reviewSources ?? []} loading={Boolean(rich?.loading)} />
        )}

        {/* Google の写真・評価・口コミ（Google の公式の部品）。「写真」か「口コミ」を初めて開いたときに1回だけ読み、
            そのあとはタブを切り替えても読み直さない（隠すだけ） */}
        {googleShown && (
          <GooglePlaceDetails
            placeId={store.placeId}
            name={name}
            apiKey={mapsApiKey}
            className={tab === "photos" || tab === "reviews" ? "" : "hidden"}
          />
        )}
      </div>
    </article>
  );
}

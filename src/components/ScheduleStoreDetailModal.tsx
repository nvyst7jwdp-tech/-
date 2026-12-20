import { useEffect, useState } from "react";
import { MapPin, Navigation, Phone, X } from "lucide-react";
import {
  fetchStoreRichDetails,
  type StoreRichDetailsResult,
} from "../services/placesService";
import type { StoreRecord } from "../services/storesService";
import { buildStoreRouteHref } from "../lib/storeRoute";
import { SalesInsightPanel } from "./SalesInsightPanel";
import { StoreRichMediaSection } from "./StoreRichMediaSection";
import { ModalPortal } from "./ModalPortal";
import { formatMemoDate, getLegacyNote } from "../lib/storeMemo";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import type { HandlingInfo } from "../lib/contactHandling";
import { useNowTick } from "../lib/useNowTick";
import { HandlingBadge } from "./HandlingBadge";
import { StoreTrainingShortcuts } from "./StoreTrainingShortcuts";

type DetailTab = "status" | "sales" | "photos" | "reviews";

export function ScheduleStoreDetailModal({
  storeName,
  address,
  storeRecord,
  salesRepName,
  salesRepUid,
  onClose,
  onLearnMore,
}: {
  storeName: string;
  address?: string;
  storeRecord?: StoreRecord | null;
  salesRepName: string;
  /** コピー時に「対応中」を記録するログイン中ユーザーのuid */
  salesRepUid?: string;
  onClose: () => void;
  /** 提案中の商材のカンペから「詳しく学ぶ」：研修タブでその商材を開く */
  onLearnMore?: (productId: string) => void;
}) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY ?? "";
  const [activeTab, setActiveTab] = useState<DetailTab>("status");
  const [rich, setRich] = useState<StoreRichDetailsResult | null>(null);
  const [loadingRich, setLoadingRich] = useState(true);
  const nowTick = useNowTick(60000);
  // コピーで対応中を記録した直後に、この画面の店舗データへ反映する
  const [claimedHandling, setClaimedHandling] = useState<HandlingInfo | null>(null);
  const handlingSource: HandlingInfo = claimedHandling ?? storeRecord ?? {};

  const resolvedAddress = storeRecord?.address || address || "";
  const resolvedPhone = storeRecord?.phone || rich?.phone || "";
  const resolvedPlaceId = storeRecord?.placeId || `sched-${storeName}`;

  useEffect(() => {
    let active = true;
    setLoadingRich(true);
    void fetchStoreRichDetails({
      name: storeName,
      address: resolvedAddress,
      placeId: storeRecord?.placeId,
      apiKey: mapsApiKey,
    })
      .then((res) => {
        if (active) setRich(res);
      })
      .finally(() => {
        if (active) setLoadingRich(false);
      });
    return () => {
      active = false;
    };
  }, [storeName, resolvedAddress, storeRecord?.placeId, mapsApiKey]);

  const routeHref = buildStoreRouteHref(storeName, resolvedAddress, storeRecord);

  return (
    <ModalPortal>
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3"
    >
      <div className="gurupo-toast-pop flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-sheet border border-line bg-surface shadow-raised">
        <div className="flex items-start justify-between gap-2 border-b border-line bg-surface px-4 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-base font-semibold text-ink">{storeName}</h2>
              {storeRecord?.status && (
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${getStatusToken(storeRecord.status).badgeClass}`}>
                  {statusWithSymbol(storeRecord.status)}
                </span>
              )}
              {storeRecord?.status && <HandlingBadge store={handlingSource} now={nowTick} />}
            </div>
            {resolvedAddress && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-sub">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-main-text" />
                  <span>{resolvedAddress}</span>
                </span>
                <a
                  href={routeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-badge border border-line-strong bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink"
                >
                  <Navigation className="h-3 w-3 text-main-text" />
                  <span>経路</span>
                </a>
              </div>
            )}
            {resolvedPhone && (
              <a
                href={`tel:${resolvedPhone}`}
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-ink underline"
              >
                <Phone className="h-3 w-3 text-main-text" />
                <span>{resolvedPhone}</span>
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {/* リンク3分類 */}
          {(rich?.websiteUrl ||
            (rich?.gourmetLinks && rich.gourmetLinks.length > 0) ||
            (rich?.snsLinks && rich.snsLinks.length > 0)) && (
            <div className="space-y-1.5 rounded-control border border-line bg-surface p-2.5 text-xs">
              {rich.websiteUrl && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-sub">ウェブサイト:</span>
                  <a
                    href={rich.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-badge border border-line bg-surface px-2 py-0.5 font-semibold text-ink underline"
                  >
                    公式サイト
                  </a>
                </div>
              )}
              {rich.gourmetLinks && rich.gourmetLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-sub">グルメサイト:</span>
                  {rich.gourmetLinks.map((gl, idx) => (
                    <a
                      key={idx}
                      href={gl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-badge border border-warning/40 bg-warning-soft px-2 py-0.5 font-semibold text-warning-text underline"
                    >
                      {gl.label}
                    </a>
                  ))}
                </div>
              )}
              {rich.snsLinks && rich.snsLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-sub">公式SNS:</span>
                  {rich.snsLinks.map((sl, idx) => (
                    <a
                      key={idx}
                      href={sl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`rounded-badge border px-2 py-0.5 font-semibold underline ${
                        /instagram/i.test(sl.label) || /instagram\.com/i.test(sl.url)
                          ? "border-listing/40 bg-listing-soft text-listing-text"
                          : "border-appo/40 bg-appo-soft text-appo-text"
                      }`}
                    >
                      {sl.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4タブ */}
          <div
            role="tablist"
            className="grid grid-cols-4 gap-1 rounded-control border border-line bg-surface-2 p-1"
          >
            {(
              [
                { id: "status", label: "ステータス" },
                { id: "sales", label: "営業情報パネル" },
                { id: "photos", label: "写真" },
                { id: "reviews", label: "口コミ" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[32px] truncate rounded-badge px-1 text-[11px] font-semibold ${
                  activeTab === t.id ? "bg-accent text-white" : "text-sub"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "status" && storeRecord?.id && (
            <StoreTrainingShortcuts
              storeId={storeRecord.id}
              uid={salesRepUid ?? ""}
              contractProducts={storeRecord.contractProducts}
              onLearnMore={onLearnMore}
            />
          )}
          {activeTab === "status" && (
            <div className="space-y-2 rounded-card border border-line bg-surface p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="font-medium text-sub">ステータス</span>
                <span className="font-semibold text-ink">
                  {storeRecord?.status || "予定連携"}
                </span>
              </div>
              {storeRecord?.appointmentDate && (
                <div className="flex justify-between">
                  <span className="font-medium text-sub">アポ日時</span>
                  <span className="font-semibold text-ink">
                    {storeRecord.appointmentDate} {storeRecord.appointmentTime || ""}
                  </span>
                </div>
              )}
              {(storeRecord?.interviewerName || storeRecord?.ownerName) && (
                <div className="flex justify-between">
                  <span className="font-medium text-sub">担当者</span>
                  <span className="font-semibold text-ink">
                    {storeRecord.interviewerName || storeRecord.ownerName}
                  </span>
                </div>
              )}
              {(storeRecord?.memos?.length ?? 0) > 0 || getLegacyNote(storeRecord?.situation) ? (
                <div className="space-y-1.5 rounded-control bg-surface p-2.5">
                  <p className="text-xs font-medium text-sub">メモ</p>
                  {(storeRecord?.memos ?? []).slice(0, 3).map((m) => (
                    <div key={m.id} className="rounded-badge bg-canvas px-2.5 py-1.5">
                      <p className="text-xs font-medium text-sub">
                        {m.authorName || "名前なし"}　{formatMemoDate(m.createdAt)}
                      </p>
                      <p className="mt-0.5 whitespace-pre-line break-words font-semibold text-ink">{m.text}</p>
                    </div>
                  ))}
                  {(storeRecord?.memos?.length ?? 0) > 3 && (
                    <p className="text-xs font-medium text-sub">
                      ほか{(storeRecord?.memos?.length ?? 0) - 3}件は顧客タブで見られます
                    </p>
                  )}
                  {getLegacyNote(storeRecord?.situation) && (
                    <p className="whitespace-pre-line break-words font-semibold text-ink">
                      {getLegacyNote(storeRecord?.situation)}
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {activeTab === "sales" && (
            <SalesInsightPanel
              key={`sched-sales-${resolvedPlaceId}`}
              target={{
                id: resolvedPlaceId,
                name: storeName,
                address: resolvedAddress,
                placeId: storeRecord?.placeId,
              }}
              mapsApiKey={mapsApiKey}
              geminiApiKey={geminiApiKey}
              salesRepName={salesRepName}
              profile={salesRepUid ? { uid: salesRepUid, name: salesRepName } : undefined}
              registeredStoreId={storeRecord?.id}
              links={{
                phone: resolvedPhone || undefined,
                email: rich?.email,
                websiteUrl: rich?.websiteUrl,
                gourmetLinks: rich?.gourmetLinks,
                snsLinks: rich?.snsLinks,
                siteText: rich?.siteText,
                webText: rich?.materialText,
                reviewSources: rich?.reviewSources,
                loading: loadingRich,
              }}
              registeredStoreStatus={storeRecord?.status}
              onHandlingClaimed={(_storeId, handling) => setClaimedHandling(handling)}
            />
          )}

          {activeTab === "photos" && (
            <StoreRichMediaSection
              mode="photos"
              photos={rich?.photos ?? []}
              reviewSources={[]}
              loading={loadingRich}
            />
          )}

          {activeTab === "reviews" && (
            <StoreRichMediaSection
              mode="reviews"
              photos={[]}
              reviewSources={rich?.reviewSources ?? []}
              loading={loadingRich}
            />
          )}
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}

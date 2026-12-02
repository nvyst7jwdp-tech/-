import { useEffect, useState } from "react";
import { MapPin, Navigation, Phone, X } from "lucide-react";
import {
  fetchStoreRichDetails,
  type StoreRichDetailsResult,
} from "../services/placesService";
import type { StoreRecord } from "../services/storesService";
import { SalesInsightPanel } from "./SalesInsightPanel";
import { StoreRichMediaSection } from "./StoreRichMediaSection";

type DetailTab = "status" | "sales" | "photos" | "reviews";

export function ScheduleStoreDetailModal({
  storeName,
  address,
  storeRecord,
  salesRepName,
  onClose,
}: {
  storeName: string;
  address?: string;
  storeRecord?: StoreRecord | null;
  salesRepName: string;
  onClose: () => void;
}) {
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY ?? "";
  const [activeTab, setActiveTab] = useState<DetailTab>("status");
  const [rich, setRich] = useState<StoreRichDetailsResult | null>(null);
  const [loadingRich, setLoadingRich] = useState(true);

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

  const routeHref =
    storeRecord?.lat && storeRecord?.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${storeRecord.lat},${storeRecord.lng}${
          storeRecord.placeId ? `&destination_place_id=${encodeURIComponent(storeRecord.placeId)}` : ""
        }`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${storeName} ${resolvedAddress}`.trim())}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3"
    >
      <div className="gurupo-toast-pop flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border-2 border-[#1C1A16] bg-[#FBF9F4] shadow-2xl">
        <div className="flex items-start justify-between gap-2 border-b border-[#D5CEC0] bg-white px-4 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-base font-extrabold text-[#1C1A16]">{storeName}</h2>
              {storeRecord?.status && (
                <span className="rounded-full bg-[#1C1A16] px-2 py-0.5 text-[10px] font-extrabold text-white">
                  {storeRecord.status}
                </span>
              )}
            </div>
            {resolvedAddress && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#575249]">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D94E2B]" />
                  <span>{resolvedAddress}</span>
                </span>
                <a
                  href={routeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#1C1A16] bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#1C1A16]"
                >
                  <Navigation className="h-3 w-3 text-[#D94E2B]" />
                  <span>経路</span>
                </a>
              </div>
            )}
            {resolvedPhone && (
              <a
                href={`tel:${resolvedPhone}`}
                className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#1C1A16] underline"
              >
                <Phone className="h-3 w-3 text-[#D94E2B]" />
                <span>{resolvedPhone}</span>
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFEAE0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {/* リンク3分類 */}
          {(rich?.websiteUrl ||
            (rich?.gourmetLinks && rich.gourmetLinks.length > 0) ||
            (rich?.snsLinks && rich.snsLinks.length > 0)) && (
            <div className="space-y-1.5 rounded-xl border border-[#D5CEC0] bg-white p-2.5 text-[11px]">
              {rich.websiteUrl && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-extrabold text-[#575249]">ウェブサイト:</span>
                  <a
                    href={rich.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#D5CEC0] bg-[#FBF9F4] px-2 py-0.5 font-extrabold text-[#1C1A16] underline"
                  >
                    公式サイト
                  </a>
                </div>
              )}
              {rich.gourmetLinks && rich.gourmetLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-extrabold text-[#575249]">グルメサイト:</span>
                  {rich.gourmetLinks.map((gl, idx) => (
                    <a
                      key={idx}
                      href={gl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 font-extrabold text-amber-950 underline"
                    >
                      {gl.label}
                    </a>
                  ))}
                </div>
              )}
              {rich.snsLinks && rich.snsLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-extrabold text-[#575249]">公式SNS:</span>
                  {rich.snsLinks.map((sl, idx) => (
                    <a
                      key={idx}
                      href={sl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`rounded-lg border px-2 py-0.5 font-extrabold underline ${
                        /instagram/i.test(sl.label) || /instagram\.com/i.test(sl.url)
                          ? "border-pink-300 bg-pink-50 text-pink-950"
                          : "border-blue-200 bg-blue-50 text-blue-950"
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
            className="grid grid-cols-4 gap-1 rounded-xl border border-[#D5CEC0] bg-[#EFEAE0] p-1"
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
                className={`min-h-[32px] truncate rounded-lg px-1 text-[10px] font-extrabold ${
                  activeTab === t.id ? "bg-[#1C1A16] text-white" : "text-[#474239]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "status" && (
            <div className="space-y-2 rounded-2xl border border-[#D5CEC0] bg-white p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-[#575249]">ステータス</span>
                <span className="font-extrabold text-[#1C1A16]">
                  {storeRecord?.status || "予定連携"}
                </span>
              </div>
              {storeRecord?.appointmentDate && (
                <div className="flex justify-between">
                  <span className="font-bold text-[#575249]">アポ日時</span>
                  <span className="font-extrabold text-[#1C1A16]">
                    {storeRecord.appointmentDate} {storeRecord.appointmentTime || ""}
                  </span>
                </div>
              )}
              {(storeRecord?.interviewerName || storeRecord?.ownerName) && (
                <div className="flex justify-between">
                  <span className="font-bold text-[#575249]">担当者</span>
                  <span className="font-extrabold text-[#1C1A16]">
                    {storeRecord.interviewerName || storeRecord.ownerName}
                  </span>
                </div>
              )}
              {storeRecord?.situation && (
                <div className="rounded-xl bg-[#FBF9F4] p-2.5">
                  <p className="text-[11px] font-extrabold text-[#575249]">備考・メモ</p>
                  <p className="mt-1 whitespace-pre-line font-bold text-[#1C1A16]">
                    {storeRecord.situation}
                  </p>
                </div>
              )}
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
  );
}

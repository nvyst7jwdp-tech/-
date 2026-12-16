import { ChevronRight, LocateFixed, MapPin, Navigation, Phone, Star } from "lucide-react";
import type { PlaceCandidatePin } from "./CustomerMap";
import { resolveStoreGenre } from "../lib/genreMark";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { isLostStatus, stageOf } from "../lib/customerNextStep";
import { CARD_ICON_BTN, CARD_ICON_OFF, CardPhotoBand, RingBox, StageTrack, staggerDelay } from "./StoreCardParts";

/* =====================================================================
   店舗タブ（周辺検索の候補）の一覧カード。顧客タブの一覧カードと同じ形。
   上：お店の写真（なければジャンルの色と大きなイラスト）・「未登録」か登録済みのステータス・評価
   中：店名・ジャンルと住所・道のり（未登録ならどの段も空き）｜ 右に「ここから」の移動時間の輪
   下：電話・経路・地図で見る、白地に細い線の「詳しく見る」（登録は詳しい画面の「登録する」で）
   ===================================================================== */

/** 距離からおおよその移動時間（分）。店舗タブの「徒歩約◯分／移動約◯分」と同じ見積もり */
function estimateMinutes(meters: number): number {
  const walkMin = Math.max(1, Math.round((meters / 1000 / 4.5) * 60));
  return walkMin <= 15 ? walkMin : Math.max(5, Math.round((meters / 1000 / 20) * 60));
}

export function ProspectListCard({
  cand,
  index,
  photoUrl,
  travelMinutes,
  registered,
  onOpen,
  onShowOnMap,
}: {
  cand: PlaceCandidatePin;
  index: number;
  photoUrl?: string;
  /** ここからの移動時間（分）。分からないときは undefined */
  travelMinutes?: number;
  /** 登録済みなら、その状態と担当 */
  registered?: { status: string; ownerName?: string };
  onOpen: () => void;
  onShowOnMap: () => void;
}) {
  const genreLabel = resolveStoreGenre(cand.genre, cand.name).bucket?.label ?? "";
  const mins =
    typeof travelMinutes === "number" && Number.isFinite(travelMinutes)
      ? travelMinutes
      : typeof cand.distanceMeters === "number" && Number.isFinite(cand.distanceMeters)
      ? estimateMinutes(cand.distanceMeters)
      : null;
  // 移動時間が分からないときの見積もりと同じ決め方（歩いて15分までは徒歩、それより遠いと車・電車）
  const walk = mins !== null && (typeof travelMinutes === "number" ? mins <= 12 : mins <= 15);
  const routeHref = `https://www.google.com/maps/dir/?api=1&destination=${cand.lat},${cand.lng}&destination_place_id=${encodeURIComponent(cand.placeId)}`;

  return (
    <article
      aria-label={cand.name}
      style={staggerDelay(index)}
      className={`gurupo-card-stagger overflow-hidden rounded-card bg-surface shadow-card`}
    >
      <CardPhotoBand
        index={index}
        photoUrl={photoUrl}
        genre={cand.genre}
        name={cand.name}
        topLeft={
          registered ? (
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${getStatusToken(registered.status).badgeClass}`}>
              {statusWithSymbol(registered.status)}
            </span>
          ) : (
            <span className="rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-bold text-main-text shadow-sm">未登録</span>
          )
        }
        topRight={
          typeof cand.rating === "number" && cand.rating > 0 ? (
            <span className="m-1.5 inline-flex items-center gap-0.5 rounded-full bg-surface/85 px-2 py-0.5 text-[11px] font-semibold text-ink">
              <Star className="h-3 w-3 fill-listing text-listing" aria-hidden="true" />
              {cand.rating.toFixed(1)}
            </span>
          ) : undefined
        }
      />

      <div className="p-4 pt-3">
        <div className="flex gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="line-clamp-2 break-words text-base font-semibold text-ink">{cand.name}</h2>
            <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-sub">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{[genreLabel, cand.address].filter(Boolean).join("・") || "住所なし"}</span>
            </p>
            {registered && (
              <p className="mt-2 truncate rounded-control bg-surface-2 px-2.5 py-1.5 text-xs text-sub">
                登録済み（担当：{registered.ownerName || "担当者"}）
              </p>
            )}
            <StageTrack
              index={index}
              stage={registered ? stageOf(registered.status) : null}
              lost={registered ? isLostStatus(registered.status) : false}
            />
          </div>

          <RingBox
            index={index}
            tone={walk ? "main" : "appo"}
            label="ここから"
            value={mins === null ? "—" : String(mins)}
            fill={mins === null ? 0 : 1 - Math.min(mins, 30) / 30}
            caption={mins === null ? "距離なし" : `${walk ? "徒歩" : "移動"}${mins}分`}
          />
        </div>

        <div className="mt-3 flex items-center gap-2">
          {cand.phone ? (
            <a href={`tel:${cand.phone}`} aria-label="電話" className={`${CARD_ICON_BTN} ${CARD_ICON_OFF}`}>
              <Phone className="h-4 w-4 text-main-text" />
            </a>
          ) : (
            <span aria-label="電話番号なし" className={`${CARD_ICON_BTN} border-line bg-surface-2 text-sub`}>
              <Phone className="h-4 w-4" />
            </span>
          )}
          <a href={routeHref} target="_blank" rel="noopener noreferrer" aria-label="経路" className={`${CARD_ICON_BTN} ${CARD_ICON_OFF}`}>
            <Navigation className="h-4 w-4 text-main-text" />
          </a>
          <button type="button" onClick={onShowOnMap} aria-label="地図で見る" className={`${CARD_ICON_BTN} ${CARD_ICON_OFF}`}>
            <LocateFixed className="h-4 w-4 text-main-text" />
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-control border border-line bg-surface px-3 text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            <span>詳しく見る</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

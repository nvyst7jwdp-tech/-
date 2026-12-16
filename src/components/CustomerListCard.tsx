import type { ReactNode } from "react";
import { Calendar, ClipboardList, MapPin, NotebookPen, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import type { StoreRecord } from "../services/storesService";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { resolveStoreGenre } from "../lib/genreMark";
import { isLostStatus, nextStepOf, stageOf } from "../lib/customerNextStep";
import { CARD_ICON_BTN, CARD_ICON_OFF, CARD_ICON_ON, CardPhotoBand, RingBox, StageTrack, staggerDelay } from "./StoreCardParts";
import { HandlingBadge } from "./HandlingBadge";

/* =====================================================================
   顧客タブの一覧カード（A＋C を合わせた形）
   上：お店の写真（なければジャンルの色と大きなイラスト）・ステータス・登録者
   中：店名・住所・最新のメモ・「キック → アポ → 掲載 → 契約」の道のり ｜ 右に「次にやること」の輪
   下：地図・営業情報・メモと商材・ステータス、白地に細い線の「訪問記録」（目立たせすぎない）
   動きは index.css の .gurupo-card-stagger / .gurupo-photo-reveal / .gurupo-line-grow / .gurupo-ring-in（transform なし）
   ===================================================================== */

export function CustomerListCard({
  store,
  index,
  today,
  nowTick,
  photoUrl,
  ownerName,
  interviewerName,
  canDelete,
  onDelete,
  canChangeStatus,
  onChangeStatus,
  onMap,
  salesOpen,
  onToggleSales,
  memoOpen,
  onToggleMemo,
  onOpenRecords,
  expanded,
}: {
  store: StoreRecord;
  /** 何枚目か（順に浮かばせるため） */
  index: number;
  /** 今日（YYYY-MM-DD） */
  today: string;
  nowTick: number;
  /** 調べてあるお店の写真（なければジャンルの色とイラスト） */
  photoUrl?: string;
  ownerName: string;
  interviewerName?: string;
  canDelete: boolean;
  onDelete: () => void;
  canChangeStatus: boolean;
  onChangeStatus: () => void;
  onMap: () => void;
  salesOpen: boolean;
  onToggleSales: () => void;
  memoOpen: boolean;
  onToggleMemo: () => void;
  onOpenRecords: () => void;
  /** 開いた中身（メモ・提案中の商材・営業情報） */
  expanded?: ReactNode;
}) {
  const name = store.name.trim() || "店名未設定の店舗";
  const genreLabel = resolveStoreGenre(store.genre, store.name).bucket?.label ?? "";
  const stage = stageOf(store.status);
  const next = nextStepOf(store, today);
  const latestMemo = store.memos[0]?.text ?? "";
  const iconBtn = CARD_ICON_BTN;
  const off = CARD_ICON_OFF;
  const on = CARD_ICON_ON;

  return (
    <article
      aria-label={name}
      style={staggerDelay(index)}
      className={`gurupo-card-stagger overflow-hidden rounded-card bg-surface shadow-card`}
    >
      {/* 上：写真（なければジャンルの色と大きなイラスト） */}
      <CardPhotoBand
        index={index}
        photoUrl={photoUrl}
        genre={store.genre}
        name={store.name}
        topLeft={
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${getStatusToken(store.status).badgeClass}`}>
            {statusWithSymbol(store.status)}
          </span>
        }
        topRight={
          <>
            <span className="rounded-full bg-surface/85 px-2 py-0.5 text-[11px] font-semibold text-ink">{ownerName}</span>
            {canDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label={`${name}を削除`}
                className="flex h-11 w-11 items-center justify-center transition-none [-webkit-tap-highlight-color:transparent]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface/85 text-error-text active:bg-error-soft">
                  <Trash2 className="h-3.5 w-3.5" />
                </span>
              </button>
            )}
          </>
        }
      />

      <div className="p-4 pt-3">
        <div className="flex gap-3">
          {/* 左：名前・住所・メモ・道のり */}
          <div className="min-w-0 flex-1">
            <HandlingBadge store={store} now={nowTick} />
            <h2 className="line-clamp-2 break-words text-base font-semibold text-ink">{name}</h2>
            <p className="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-sub">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{[genreLabel, store.address].filter(Boolean).join("・") || "住所なし"}</span>
            </p>
            {store.status === "アポ獲得" && (store.appointmentDate || store.appointmentTime) && (
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-appo-text">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {store.isFollowUp ? "再対応" : "アポ"} {store.appointmentDate} {store.appointmentTime}
                  {interviewerName ? `・${interviewerName}` : ""}
                </span>
              </p>
            )}
            {latestMemo && (
              <p className="mt-2 truncate rounded-control bg-surface-2 px-2.5 py-1.5 text-xs text-sub">{latestMemo}</p>
            )}
            {store.contractProducts && store.contractProducts.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {store.contractProducts.slice(0, 2).map((cp) => (
                  <span key={cp} className="rounded-badge bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text">
                    契約：{cp}
                  </span>
                ))}
                {store.contractProducts.length > 2 && (
                  <span className="px-1 text-[11px] text-sub">ほか{store.contractProducts.length - 2}</span>
                )}
              </div>
            )}

            {/* 道のり：キック → アポ → 掲載 → 契約 */}
            <StageTrack index={index} stage={stage} lost={isLostStatus(store.status)} />
          </div>

          {/* 右：次にやること（輪と日数） */}
          <RingBox
            index={index}
            tone={next.tone}
            label={next.label}
            value={next.days === null ? "—" : String(next.days)}
            fill={next.fill}
            caption={next.days === null ? "記録なし" : `${next.days}日`}
          />
        </div>

        {/* 下：操作 */}
        <div className="mt-3 flex items-center gap-2">
          <button type="button" onClick={onMap} aria-label="地図で見る" className={`${iconBtn} ${off}`}>
            <MapPin className="h-4 w-4 text-main-text" />
          </button>
          <button type="button" onClick={onToggleSales} aria-label="営業情報" aria-pressed={salesOpen} className={`${iconBtn} ${salesOpen ? on : off}`}>
            <Sparkles className="h-4 w-4 text-main-text" />
          </button>
          <button
            type="button"
            onClick={onToggleMemo}
            aria-label="メモと提案中の商材"
            aria-pressed={memoOpen}
            className={`${iconBtn} ${memoOpen ? on : off}`}
          >
            <NotebookPen className="h-4 w-4 text-main-text" />
          </button>
          {canChangeStatus && (
            <button type="button" onClick={onChangeStatus} aria-label="ステータスを変える" className={`${iconBtn} ${off}`}>
              <RefreshCw className="h-4 w-4 text-main-text" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenRecords}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>訪問記録</span>
          </button>
        </div>

        {expanded && <div className="mt-3 space-y-3">{expanded}</div>}
      </div>
    </article>
  );
}

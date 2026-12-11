import type { ReactNode } from "react";
import { Calendar, ClipboardList, MapPin, NotebookPen, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import type { StoreRecord } from "../services/storesService";
import { getStatusToken, statusWithSymbol } from "../lib/statusTokens";
import { getGenreIllust, resolveStoreGenre } from "../lib/genreMark";
import { nextStepOf, stageOf, type NextStepTone } from "../lib/customerNextStep";
import { HandlingBadge } from "./HandlingBadge";

/* =====================================================================
   顧客タブの一覧カード（A＋C を合わせた形）
   上：お店の写真（なければジャンルの色と大きなイラスト）・ステータス・登録者
   中：店名・住所・最新のメモ・「キック → アポ → 掲載 → 契約」の道のり ｜ 右に「次にやること」の輪
   下：地図・営業情報・メモと商材・ステータス、主な「訪問記録」
   動きは index.css の .gurupo-card-stagger / .gurupo-photo-reveal / .gurupo-line-grow / .gurupo-ring-in（transform なし）
   ===================================================================== */

const STAGES = ["キック", "アポ", "掲載", "契約"] as const;

/** Tailwind が見つけられるよう、色ごとのクラスを書き並べておく */
const TONE: Record<NextStepTone, { ring: string; box: string; text: string }> = {
  main: { ring: "text-main", box: "bg-main-soft/70", text: "text-main-text" },
  appo: { ring: "text-appo", box: "bg-appo-soft/70", text: "text-appo-text" },
  listing: { ring: "text-listing", box: "bg-listing-soft/70", text: "text-listing-text" },
  contract: { ring: "text-contract", box: "bg-contract-soft/70", text: "text-contract-text" },
  kick: { ring: "text-kick", box: "bg-surface-2/80", text: "text-kick-text" },
  error: { ring: "text-error", box: "bg-error-soft/70", text: "text-error-text" },
};

const RING_R = 24;
const RING_LEN = 2 * Math.PI * RING_R;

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
  const { Icon, tint } = getGenreIllust(store.genre, store.name);
  const genreLabel = resolveStoreGenre(store.genre, store.name).bucket?.label ?? "";
  const stage = stageOf(store.status);
  const next = nextStepOf(store, today);
  const tone = TONE[next.tone];
  const latestMemo = store.memos[0]?.text ?? "";
  const delay = (extra = 0) => ({ animationDelay: `${Math.min(index, 8) * 50 + extra}ms` });
  const iconBtn =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-control border transition-none [-webkit-tap-highlight-color:transparent]";
  const off = "border-line bg-surface text-ink active:bg-surface-2";
  const on = "border-main bg-main-soft text-main-text";

  return (
    <article
      aria-label={name}
      style={delay()}
      className={`gurupo-card-stagger overflow-hidden rounded-card bg-surface shadow-card`}
    >
      {/* 上：写真（なければジャンルの色と大きなイラスト） */}
      <div style={delay(80)} className={`gurupo-photo-reveal relative h-24 overflow-hidden md:h-28 ${photoUrl ? "bg-surface-2" : tint}`}>
        {photoUrl ? (
          <img src={photoUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Icon aria-hidden="true" strokeWidth={1.3} className="absolute -right-3 -bottom-7 h-32 w-32 opacity-30" />
        )}
        <span className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${getStatusToken(store.status).badgeClass}`}>
          {statusWithSymbol(store.status)}
        </span>
        <div className="absolute top-1 right-1 flex items-center gap-1">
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
        </div>
      </div>

      <div className="p-4 pt-3">
        <div className="flex gap-3">
          {/* 左：名前・住所・メモ・道のり */}
          <div className="min-w-0 flex-1">
            <HandlingBadge store={store} now={nowTick} />
            <h2 className="truncate text-base font-semibold text-ink">{name}</h2>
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
            <div className="mt-3" aria-label={`いまの段：${STAGES[stage]}`}>
              <div className="relative flex h-4 items-center justify-between">
                <span aria-hidden="true" className="absolute inset-x-1.5 top-[7px] h-0.5 rounded-full bg-surface-2">
                  <span
                    style={{ ...delay(150), width: `${(stage / 3) * 100}%` }}
                    className="gurupo-line-grow block h-full rounded-full bg-linear-to-r from-main to-main-glow"
                  />
                </span>
                {STAGES.map((label, k) => (
                  <span
                    key={label}
                    aria-hidden="true"
                    className={`relative h-3.5 w-3.5 rounded-full border-2 ${
                      k <= stage ? "border-main bg-main" : "border-surface-2 bg-surface"
                    } ${k === stage ? "outline-4 outline-main-soft" : ""}`}
                  />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-sub">
                {STAGES.map((label, k) => (
                  <span key={label} className={k === stage ? "font-bold text-main-text" : undefined}>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 右：次にやること（輪と日数） */}
          <div className={`flex w-[104px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center ${tone.box}`}>
            <span className="text-[10px] leading-tight font-medium text-sub">{next.label}</span>
            <svg viewBox="0 0 64 64" className={`h-14 w-14 ${tone.ring}`} aria-hidden="true">
              <circle cx="32" cy="32" r={RING_R} fill="none" className="stroke-surface" strokeWidth="7" />
              <circle
                cx="32"
                cy="32"
                r={RING_R}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={RING_LEN}
                strokeDashoffset={RING_LEN * (1 - next.fill)}
                transform="rotate(-90 32 32)"
                style={{ ...delay(120), ["--ring-len" as string]: `${RING_LEN}` }}
                className="gurupo-ring-in"
              />
              <text x="32" y="37.5" textAnchor="middle" className="fill-ink text-[17px] font-bold">
                {next.days ?? "—"}
              </text>
            </svg>
            <span className={`text-xs font-bold ${tone.text}`}>{next.days === null ? "記録なし" : `${next.days}日`}</span>
          </div>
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
            className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-control bg-main px-3 text-xs font-semibold text-on-main motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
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

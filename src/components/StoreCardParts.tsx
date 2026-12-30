import type { ReactNode } from "react";
import { getGenreIllust } from "../lib/genreMark";
import type { NextStepTone } from "../lib/customerNextStep";

/* =====================================================================
   お店のカード（顧客タブ・店舗タブで同じ形）の部品
   写真の帯・「キック → アポ → 掲載 → 契約」の道のり・右の輪
   動きは index.css の .gurupo-photo-reveal / .gurupo-line-grow / .gurupo-ring-in（transform なし）
   ===================================================================== */

export const STAGES = ["キック", "アポ", "掲載", "契約"] as const;

/** Tailwind が見つけられるよう、色ごとのクラスを書き並べておく */
export const RING_TONE: Record<NextStepTone, { ring: string; box: string; text: string }> = {
  main: { ring: "text-main", box: "bg-main-soft/70", text: "text-main-text" },
  appo: { ring: "text-appo", box: "bg-appo-soft/70", text: "text-appo-text" },
  listing: { ring: "text-listing", box: "bg-listing-soft/70", text: "text-listing-text" },
  contract: { ring: "text-contract", box: "bg-contract-soft/70", text: "text-contract-text" },
  kick: { ring: "text-kick", box: "bg-surface-2/80", text: "text-kick-text" },
  error: { ring: "text-error", box: "bg-error-soft/70", text: "text-error-text" },
};

const RING_R = 24;
const RING_LEN = 2 * Math.PI * RING_R;

/** 何枚目かで動きを少しずつずらす */
export const staggerDelay = (index: number, extra = 0) => ({ animationDelay: `${Math.min(index, 8) * 50 + extra}ms` });

/** 上の帯：お店の写真（なければジャンルの色と大きなイラスト）。左上・右上に札を置ける */
export function CardPhotoBand({
  index,
  photoUrl,
  genre,
  name,
  topLeft,
  topRight,
  heightClass = "h-24 md:h-28",
}: {
  /** 帯の高さ（省くと顧客タブのカードの高さ） */
  heightClass?: string;
  index: number;
  photoUrl?: string;
  genre?: string;
  name?: string;
  topLeft?: ReactNode;
  topRight?: ReactNode;
}) {
  const { Icon, tint } = getGenreIllust(genre, name);
  return (
    <div style={staggerDelay(index, 80)} className={`gurupo-photo-reveal relative w-full overflow-hidden ${heightClass} ${photoUrl ? "bg-surface-2" : tint}`}>
      {photoUrl ? (
        <img src={photoUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Icon aria-hidden="true" strokeWidth={1.3} className="absolute -right-3 -bottom-7 h-32 w-32 opacity-30" />
      )}
      {topLeft && <div className="absolute top-2.5 left-2.5">{topLeft}</div>}
      {topRight && <div className="absolute top-1 right-1 flex items-center gap-1">{topRight}</div>}
    </div>
  );
}

/** 道のり：キック → アポ → 掲載 → 契約（stage が null なら、まだどの段でもない） */
export function StageTrack({
  index,
  stage,
  large = false,
  className = "mt-3",
  lost = false,
}: {
  index: number;
  stage: 0 | 1 | 2 | 3 | null;
  /** お店の詳しい画面の登録の欄で、大きく出すとき */
  large?: boolean;
  className?: string;
  /** 失注の店：道のりを出さず「失注（見送り）」と出す */
  lost?: boolean;
}) {
  if (lost) {
    return (
      <div className={className} aria-label="失注（見送り）">
        <span
          className={`inline-flex items-center rounded-full bg-error-soft px-2.5 py-1 font-bold text-error-text ${large ? "text-sm" : "text-[11px]"}`}
        >
          × 失注（見送り）
        </span>
      </div>
    );
  }
  const cur = stage ?? -1;
  const dot = large ? "h-5 w-5" : "h-3.5 w-3.5";
  return (
    <div className={className} aria-label={stage === null ? "まだ登録していません" : `いまの段：${STAGES[stage]}`}>
      <div className={`relative flex items-center justify-between ${large ? "h-5" : "h-4"}`}>
        <span
          aria-hidden="true"
          className={`absolute rounded-full bg-surface-2 ${large ? "inset-x-2.5 top-2 h-1" : "inset-x-1.5 top-[7px] h-0.5"}`}
        >
          <span
            style={{ ...staggerDelay(index, 150), width: `${(Math.max(0, cur) / 3) * 100}%` }}
            className="gurupo-line-grow block h-full rounded-full bg-linear-to-r from-main to-main-glow"
          />
        </span>
        {STAGES.map((label, k) => (
          <span
            key={label}
            aria-hidden="true"
            className={`relative ${dot} rounded-full border-2 ${k <= cur ? "border-main bg-main" : "border-surface-2 bg-surface"} ${
              k === cur ? "outline-4 outline-main-soft" : ""
            }`}
          />
        ))}
      </div>
      <div className={`flex justify-between text-sub ${large ? "mt-1.5 text-xs" : "mt-1 text-[10px]"}`}>
        {STAGES.map((label, k) => (
          <span key={label} className={k === cur ? "font-bold text-main-text" : undefined}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** 右の輪：小さな見出し・輪の中の数字・下の文字 */
export function RingBox({
  index,
  tone,
  label,
  value,
  fill,
  caption,
}: {
  index: number;
  tone: NextStepTone;
  label: string;
  value: string;
  /** 輪の塗り（0〜1） */
  fill: number;
  caption: string;
}) {
  const t = RING_TONE[tone];
  return (
    <div className={`flex w-[104px] shrink-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2.5 text-center ${t.box}`}>
      <span className="text-[10px] leading-tight font-medium text-sub">{label}</span>
      <svg viewBox="0 0 64 64" className={`h-14 w-14 ${t.ring}`} aria-hidden="true">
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
          strokeDashoffset={RING_LEN * (1 - Math.max(0, Math.min(1, fill)))}
          transform="rotate(-90 32 32)"
          style={{ ...staggerDelay(index, 120), ["--ring-len" as string]: `${RING_LEN}` }}
          className="gurupo-ring-in"
        />
        <text x="32" y="37.5" textAnchor="middle" className="fill-ink text-[17px] font-bold">
          {value}
        </text>
      </svg>
      <span className={`text-xs font-bold ${t.text}`}>{caption}</span>
    </div>
  );
}

/** 下の小さな操作ボタン（44px 四方） */
export const CARD_ICON_BTN =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-control border transition-none [-webkit-tap-highlight-color:transparent]";
export const CARD_ICON_OFF = "border-line bg-surface text-ink active:bg-surface-2";
export const CARD_ICON_ON = "border-main bg-main-soft text-main-text";

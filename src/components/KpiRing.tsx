import type { ReactNode } from "react";
import { CountUpNumber } from "./CountUpNumber";

type Kpi = { kick: number; appointment: number; listingOnly: number; contract: number };

/**
 * 実績のドーナツグラフ。キック・アポ・掲載・契約の割合を輪で見せ、真ん中に合計を出す。
 * 色は見分けやすさを確かめた組み合わせ（灰・青・オレンジ・緑）。色だけに頼らないよう、横に名前と件数を並べる。
 */
const PARTS = [
  { key: "kick", label: "キック", stroke: "stroke-kick", dot: "bg-kick" },
  { key: "appointment", label: "アポ", stroke: "stroke-appo", dot: "bg-appo" },
  { key: "listingOnly", label: "掲載", stroke: "stroke-main", dot: "bg-main" },
  { key: "contract", label: "契約", stroke: "stroke-contract", dot: "bg-contract" },
] as const;

const SIZE = 120;
const STROKE = 14;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;
const GAP = 2;

export function KpiRing({
  kpi,
  trigger,
  caption,
  center,
}: {
  kpi: Kpi;
  trigger: unknown;
  caption: string;
  /** 真ん中に出すもの（省くと「合計 N件」） */
  center?: ReactNode;
}) {
  const total = PARTS.reduce((n, p) => n + kpi[p.key], 0);
  const shown = PARTS.filter((p) => kpi[p.key] > 0).length;
  let start = 0;
  const segments = PARTS.map((p) => {
    const v = kpi[p.key];
    const len = total > 0 ? (v / total) * C : 0;
    const seg = { ...p, v, len, start };
    start += len;
    return seg;
  }).filter((s) => s.v > 0);

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`${caption}の実績 合計${total}件。${PARTS.map((p) => `${p.label}${kpi[p.key]}件`).join("、")}`}
        >
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" strokeWidth={STROKE} className="stroke-surface-2" />
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {segments.map((s) => (
              <circle
                key={s.key}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={R}
                fill="none"
                strokeWidth={STROKE}
                className={s.stroke}
                strokeDasharray={`${Math.max(s.len - (shown > 1 ? GAP : 0), 0.5)} ${C}`}
                strokeDashoffset={-s.start}
              >
                <title>{`${s.label} ${s.v}件（${Math.round((s.v / total) * 100)}%）`}</title>
              </circle>
            ))}
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {center ?? (
            <>
              <span className="text-[11px] font-medium text-sub">合計</span>
              <span className="text-2xl leading-none font-bold tabular-nums text-ink">
                <CountUpNumber value={total} trigger={trigger} />
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-sub">件</span>
            </>
          )}
        </div>
      </div>
      <ul className="grid min-w-0 flex-1 grid-cols-1 gap-y-1.5 min-[380px]:grid-cols-2 min-[380px]:gap-x-3">
        {PARTS.map((p) => {
          const v = kpi[p.key];
          return (
            <li key={p.key} className="flex min-h-[36px] items-center gap-2">
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${p.dot}`} />
              <span className="text-xs font-medium text-sub">{p.label}</span>
              <span className="ml-auto text-lg leading-none font-semibold tabular-nums text-ink">
                <CountUpNumber value={v} trigger={trigger} />
              </span>
              <span className="w-8 text-right text-[11px] font-medium tabular-nums text-sub">
                {total > 0 ? `${Math.round((v / total) * 100)}%` : "—"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

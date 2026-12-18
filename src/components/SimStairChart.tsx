// 月ごとの階段のグラフ（試算タブと「お店に見せる」で同じものを使う）。金額は渡された月の差だけから描く
import { useLayoutEffect, useRef, useState } from "react";
import { monthTicks, niceStep, stairPath, tickLabel } from "../lib/simChart";

export function StairChart({ diff, chartMonths, caption = true }: { diff: number; chartMonths: number; caption?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const on = () => setW(el.clientWidth);
    on();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(on) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const H = 190;
  const right = 40;
  const top = 18;
  const bottom = 26;
  const plotW = Math.max(0, w - right);
  const plotH = H - top - bottom;
  const monthly = Math.abs(diff);
  const max = monthly * chartMonths;
  const step = niceStep(max || 1);
  const maxY = Math.max(step, Math.ceil((max * 1.08) / step) * step);
  const ticks: number[] = [];
  for (let v = 0; v <= maxY + 1e-9; v += step) ticks.push(v);
  const path = stairPath(monthly, chartMonths, plotW, plotH, top, maxY);
  const yOf = (v: number) => top + plotH - (v / maxY) * plotH;
  return (
    <figure className="m-0">
      <div ref={wrap} className="relative h-[190px] w-full">
        {w > 0 && (
          <svg width={w} height={H} role="img" aria-label={`${chartMonths}か月の差の積み上がり`} className="block">
            {ticks.map((v) => (
              <g key={v}>
                <line x1={0} x2={plotW} y1={yOf(v)} y2={yOf(v)} className="stroke-sim-line" strokeWidth={1} />
                <text x={plotW + 8} y={yOf(v) + 4} className="fill-sim-sub text-[12px]">
                  {tickLabel(v)}
                </text>
              </g>
            ))}
            {monthTicks(chartMonths).map((t) => (
              <text key={t.m} x={(t.m / chartMonths) * plotW} y={H - 6} textAnchor={t.m === chartMonths ? "end" : "middle"} className="fill-sim-sub text-[12px]">
                {t.label}
              </text>
            ))}
            {monthly > 0 && (
              <>
                <path d={path.area} className="gurupo-sim-fade fill-sim-accent-soft" />
                <path d={path.line} pathLength={1} fill="none" strokeWidth={2.5} strokeLinejoin="round" className="gurupo-sim-line stroke-sim-accent" />
                <circle cx={path.end.x} cy={path.end.y} r={6} strokeWidth={2.5} className="gurupo-sim-fade fill-sim-bg stroke-sim-accent" />
              </>
            )}
          </svg>
        )}
      </div>
      {caption && <figcaption className="px-4 pt-1 text-[11px] text-sim-sub">この月×{chartMonths}の目安</figcaption>}
    </figure>
  );
}

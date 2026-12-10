import type { TrainingChart } from "../data/trainingLessonTypes";

const ORIGIN_LABEL: Record<TrainingChart["origin"], string> = {
  third_party: "公式以外のデータ",
  official_calc: "公式の金額から計算",
  official: "各社の公式料金",
};

function fmt(n: number, digits: number): string {
  return n.toLocaleString("ja-JP", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function fmtDate(ymd: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  return m ? `${m[1]}/${Number(m[2])}/${Number(m[3])}` : ymd;
}

/** 強調した項目との差の文字（例：「この商材より＋330円」）。同じなら「この商材と同じ」 */
function diffText(value: number, base: number, unit: string, digits: number): string {
  const d = Math.round((value - base) * 10 ** digits) / 10 ** digits;
  if (d === 0) return "この商材と同じ";
  return `この商材より${d > 0 ? "＋" : "−"}${fmt(Math.abs(d), digits)}${unit}`;
}

/** ドーナツの色。朱と焦茶の2色と、その薄い色だけを使う（パレット外の色は使わない） */
// 薄い色は白に混ぜた色を直接指定する（透明だと下の輪の色が透けて暗く見えるため）
const DONUT_COLORS = ["#6D4FE8", "#D2461B", "#D8A18E", "#D6CEC9", "#AD9D94"];

/**
 * ドーナツ型の円グラフ（全体の中の割合）。円周を100とした円の線の長さで各部分を描く。
 * 色だけに頼らないよう、右に名前と%の凡例を必ず出す。
 */
function DonutBody({ chart }: { chart: TrainingChart }) {
  const digits = chart.digits ?? 0;
  const total = chart.items.reduce((a, i) => a + i.value, 0);
  let offset = 0;
  const parts = chart.items.map((it, idx) => {
    const len = total > 0 ? (it.value / total) * 100 : 0;
    const part = { it, len, start: offset, color: DONUT_COLORS[idx % DONUT_COLORS.length] };
    offset += len;
    return part;
  });
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <svg viewBox="0 0 42 42" className="h-40 w-40 shrink-0" role="img" aria-label={chart.title}>
        <circle cx="21" cy="21" r="15.9155" fill="none" stroke="currentColor" strokeWidth="6" className="text-surface-2" />
        {parts.map((p) => (
          <circle
            key={p.it.label}
            cx="21"
            cy="21"
            r="15.9155"
            fill="none"
            stroke={p.color}
            strokeWidth={p.it.highlight ? 7 : 6}
            strokeDasharray={`${p.len} ${100 - p.len}`}
            strokeDashoffset={25 - p.start}
          />
        ))}
        {parts
          .filter((p) => p.len >= 8)
          .map((p, i) => {
            const mid = ((p.start + p.len / 2) / 100) * 2 * Math.PI - Math.PI / 2;
            const x = 21 + 15.9155 * Math.cos(mid);
            const y = 21 + 15.9155 * Math.sin(mid) + 1.1;
            const dark = p.color === DONUT_COLORS[0] || p.color === DONUT_COLORS[1];
            return (
              <text
                key={`pct-${i}`}
                x={x}
                y={y}
                textAnchor="middle"
                fill={dark ? "#FFFFFF" : "#6D4FE8"}
                style={{ fontSize: "3px", fontWeight: 700 }}
              >
                {fmt(p.it.value, 0)}%
              </text>
            );
          })}
        {chart.centerLabel && (
          <text x="21" y="22.5" textAnchor="middle" className="fill-current text-ink" style={{ fontSize: "4px", fontWeight: 700 }}>
            {chart.centerLabel}
          </text>
        )}
      </svg>
      <ul className="w-full min-w-0 space-y-1.5">
        {parts.map((p) => (
          <li key={p.it.label} className="flex items-start gap-2 text-xs">
            <span className="mt-0.5 h-3 w-3 shrink-0 rounded-[3px]" style={{ background: p.color }} aria-hidden="true" />
            <span className={`min-w-0 flex-1 [overflow-wrap:anywhere] ${p.it.highlight ? "font-bold text-[#D2461B]" : "text-ink"}`}>
              {p.it.label}
            </span>
            <span className="shrink-0 whitespace-nowrap text-sm font-bold tabular-nums text-ink">
              {fmt(p.it.value, digits)}
              {chart.unit}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 研修の横棒グラフ。この商材は朱色（#D2461B）、ほかは焦茶（#6D4FE8）の薄い色。
 * 動きは付けない（index.css に transform を足さない約束のため、棒の長さは幅の % だけで決める）。
 */
export function TrainingDataChart({ chart }: { chart: TrainingChart }) {
  const digits = chart.digits ?? 0;
  const max = Math.max(...chart.items.map((i) => i.value), 0);
  const base = chart.showDiff ? chart.items.find((i) => i.highlight) : undefined;
  const links = chart.sources.filter((s) => /^https?:\/\//.test(s.url));

  return (
    <figure className="space-y-2 rounded-card border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-[6px] px-1.5 py-0.5 text-xs font-semibold ${
            chart.origin === "third_party"
              ? "border border-[#6D4FE8]/40 bg-surface-2 text-[#6D4FE8]"
              : "border border-[#D2461B]/40 bg-main-soft/60 text-[#D2461B]"
          }`}
        >
          {ORIGIN_LABEL[chart.origin]}
        </span>
        <figcaption className="text-sm font-bold text-ink">{chart.title}</figcaption>
      </div>
      {chart.caption && <p className="text-xs text-sub">{chart.caption}</p>}

      {chart.kind === "donut" ? (
        <DonutBody chart={chart} />
      ) : (
        <ul className="space-y-3" aria-label={chart.title}>
          {chart.items.map((it) => {
            const pct = max > 0 ? Math.max(2, Math.round((it.value / max) * 100)) : 0;
            return (
              <li key={it.label} className="text-xs">
                <div className="mb-0.5 flex items-baseline justify-between gap-2">
                  <span className={`min-w-0 [overflow-wrap:anywhere] ${it.highlight ? "font-bold text-[#D2461B]" : "text-ink"}`}>
                    {it.label}
                    {it.highlight && <span className="ml-1 text-[11px] font-semibold">（この商材）</span>}
                  </span>
                  <span
                    className={`shrink-0 whitespace-nowrap tabular-nums ${
                      it.highlight ? "text-base font-bold text-[#D2461B]" : "text-sm font-semibold text-ink"
                    }`}
                  >
                    {fmt(it.value, digits)}
                    {chart.unit}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-5 min-w-0 flex-1 rounded-[4px] bg-surface-2" aria-hidden="true">
                    <div
                      className={`h-5 rounded-[4px] ${it.highlight ? "bg-[#D2461B]" : "bg-[#6D4FE8]/35"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {base && !it.highlight && (
                    <span
                      className={`shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums ${
                        it.value < base.value ? "text-[#D2461B]" : it.value > base.value ? "text-ink" : "text-sub"
                      }`}
                    >
                      {diffText(it.value, base.value, chart.unit, digits)}
                    </span>
                  )}
                </div>
                {it.sub && <p className="mt-0.5 text-[11px] text-sub">{it.sub}</p>}
              </li>
            );
          })}
        </ul>
      )}

      {chart.notes && chart.notes.length > 0 && (
        <ul className="space-y-0.5">
          {chart.notes.map((n) => (
            <li key={n} className="text-[11px] text-sub [overflow-wrap:anywhere]">
              ※{n}
            </li>
          ))}
        </ul>
      )}

      {links.length > 0 && (
        <p className="text-[11px] text-sub [overflow-wrap:anywhere]">
          出典：
          {links.map((s, i) => (
            <span key={s.url}>
              {i > 0 && "／"}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[#D2461B] underline">
                {s.label}
              </a>
              （{fmtDate(s.checkedDate)}確認）
            </span>
          ))}
        </p>
      )}
    </figure>
  );
}

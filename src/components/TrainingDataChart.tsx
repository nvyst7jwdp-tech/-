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

/**
 * 研修の横棒グラフ。この商材は朱色（#B0431D）、ほかは焦茶（#5B3A29）の薄い色。
 * 動きは付けない（index.css に transform を足さない約束のため、棒の長さは幅の % だけで決める）。
 */
export function TrainingDataChart({ chart }: { chart: TrainingChart }) {
  const digits = chart.digits ?? 0;
  const max = Math.max(...chart.items.map((i) => i.value), 0);
  const links = chart.sources.filter((s) => /^https?:\/\//.test(s.url));

  return (
    <figure className="space-y-2 rounded-card border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-[6px] px-1.5 py-0.5 text-xs font-semibold ${
            chart.origin === "third_party"
              ? "border border-[#5B3A29]/40 bg-surface-2 text-[#5B3A29]"
              : "border border-[#B0431D]/40 bg-main-soft/60 text-[#B0431D]"
          }`}
        >
          {ORIGIN_LABEL[chart.origin]}
        </span>
        <figcaption className="text-sm font-bold text-ink">{chart.title}</figcaption>
      </div>
      {chart.caption && <p className="text-xs text-sub">{chart.caption}</p>}

      <ul className="space-y-2" aria-label={chart.title}>
        {chart.items.map((it) => {
          const pct = max > 0 ? Math.max(2, Math.round((it.value / max) * 100)) : 0;
          return (
            <li key={it.label} className="text-xs">
              <div className="mb-0.5 flex items-baseline justify-between gap-2">
                <span className={`min-w-0 [overflow-wrap:anywhere] ${it.highlight ? "font-bold text-[#B0431D]" : "text-ink"}`}>
                  {it.label}
                  {it.highlight && <span className="ml-1 text-[11px] font-semibold">（この商材）</span>}
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap tabular-nums ${
                    it.highlight ? "font-bold text-[#B0431D]" : "font-semibold text-ink"
                  }`}
                >
                  {fmt(it.value, digits)}
                  {chart.unit}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-surface-2" aria-hidden="true">
                <div
                  className={`h-3 rounded-full ${it.highlight ? "bg-[#B0431D]" : "bg-[#5B3A29]/35"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {it.sub && <p className="mt-0.5 text-[11px] text-sub">{it.sub}</p>}
            </li>
          );
        })}
      </ul>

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
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[#B0431D] underline">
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

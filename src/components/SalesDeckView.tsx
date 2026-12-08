import { ChevronLeft, ChevronRight, CircleAlert, CircleHelp, Lightbulb, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { SalesDeck, SalesSlide } from "../data/salesDecks";
import type { Money, Source } from "../data/trainingLessonTypes";
import { Badge, Illust, deckIcon, pickIcon } from "./salesDeckIllust";
import type { LucideIcon } from "lucide-react";

// 商談モード：お店の前で iPad・スマホで1枚ずつ見せる営業資料。
// iPad/iPhone Safari で fixed 要素が浮くため、transform は使わない。

const BROWN = "text-[#5B3A29]";
const ACCENT = "text-[#B0431D]";

function yen(n: number): string {
  return `${n.toLocaleString("ja-JP")}円`;
}

/** 順番に出す項目の遅れ（ミリ秒） */
function delay(i: number, base = 120, step = 90) {
  return { animationDelay: `${base + i * step}ms` };
}

/** 金額を 0 から数え上げて見せる（動きを減らす設定では最初から最終値） */
function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(() =>
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? value : 0,
  );
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 700;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(value * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{yen(shown)}</>;
}

/** 確認済みの金額だけ数字にする */
function amount(m: Money): number | null {
  return m.status === "confirmed" && typeof m.amountYen === "number" ? m.amountYen : null;
}

function SourceLine({ ids, sources }: { ids: string[]; sources: Source[] }) {
  const list = ids.map((id) => sources.find((s) => s.id === id)).filter((s): s is Source => !!s);
  if (list.length === 0) return null;
  return (
    <p className="mt-4 text-[11px] text-sub [overflow-wrap:anywhere]">
      出典：
      {list.map((s, i) => (
        <span key={s.id}>
          {i > 0 && "／"}
          <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${ACCENT} underline`}>
            {s.label}
          </a>
        </span>
      ))}
      （{list[0].checkedDate} 確認）
    </p>
  );
}

function SlideTitle({ children }: { children: ReactNode }) {
  return <h2 className={`mb-3 text-2xl font-bold leading-snug ${BROWN} md:mb-5 md:text-4xl lg:text-5xl`}>{children}</h2>;
}

/** 条件・注意は畳んでおく（必要なときにタップで開く） */
function Notes({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <details className="mt-4 rounded-card border border-line bg-surface px-4 py-3">
      <summary className="flex min-h-[32px] cursor-pointer items-center gap-2 text-sm font-semibold text-sub">
        <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
        条件・注意（{notes.length}件）
      </summary>
      <ul className="sd-notes mt-2 space-y-1.5 text-xs leading-relaxed text-ink [overflow-wrap:anywhere]">
        {notes.map((n) => (
          <li key={n}>※ {n}</li>
        ))}
      </ul>
    </details>
  );
}

/** 「8,380円（税込）」のような値を、本体と小さな補足に分ける */
function CellValue({ v }: { v: string }) {
  const m = v.match(/^(.+?)（(.+)）$/);
  if (!m) return <>{v}</>;
  return (
    <>
      <span className="whitespace-nowrap">{m[1]}</span>
      <span className="block text-[11px] font-normal text-sub">{m[2]}</span>
    </>
  );
}

function NextIcon({ text }: { text: string }) {
  const Icon = pickIcon(text, ChevronRight);
  return <Icon aria-hidden="true" className="h-7 w-7 shrink-0 text-[#5B3A29]/70 md:h-10 md:w-10" strokeWidth={1.8} />;
}

/** 表紙に出す「ひと目でわかる数字」と「できること」の見出し（資料の中の確認済みデータだけから作る） */
type CoverSummary = {
  stats: { plan: string; label: string; value: string; sub: string; isText: boolean }[];
  benefits: string[];
  statSourceIds: string[];
};

function moneySub(m: Money): string {
  return [m.unit ? `/${m.unit}` : "", m.tax === "不明" ? "" : m.tax].filter(Boolean).join("・");
}

function coverSummary(slides: SalesSlide[]): CoverSummary {
  const stats: CoverSummary["stats"] = [];
  const texts: CoverSummary["stats"] = [];
  let statSourceIds: string[] = [];
  for (const sl of slides) {
    if (stats.length >= 3) break;
    // 料金のページだけを使う（エアコンのラインアップのような「お見積り」のページは数字にしない）
    if (sl.kind === "priceList" && /料金|費用|手数料|年会費|プラン/.test(sl.title) && !/お見積り/.test(sl.title)) {
      for (const p of sl.plans) {
        for (const it of p.items) {
          // 見出しは項目名。プラン名は小さく上に添える（項目名が「月額」だけならプラン名を見出しに）
          const plain = /^(月額|料金|年会費)$/.test(it.label) || p.items.length === 1;
          const plan = plain ? "" : p.name;
          const label = plain ? p.name : it.label;
          const n = it.money ? amount(it.money) : null;
          if (it.money && n !== null)
            stats.push({ plan, label, value: `${yen(n)}${it.money.minimum ? "〜" : ""}`, sub: moneySub(it.money), isText: false });
          else if (it.text && it.text.length <= 14) texts.push({ plan, label, value: it.text, sub: "", isText: true });
        }
      }
      statSourceIds = sl.sourceIds;
    } else if (sl.kind === "price") {
      for (const r of sl.rows) {
        const nums = r.parts.map((x) => amount(x.money));
        if (nums.every((x) => x !== null))
          stats.push({ plan: "", label: r.name, value: yen((nums as number[]).reduce((a, b) => a + b, 0)), sub: "/月・税込", isText: false });
      }
      statSourceIds = sl.sourceIds;
    }
  }
  const benefits = slides.flatMap((sl) => (sl.kind === "solution" ? sl.items.map((it) => it.head) : [])).slice(0, 3);
  // 金額が1つもなければ「ひと目でわかる料金」は出さない
  return { stats: stats.length > 0 ? [...stats, ...texts].slice(0, 3) : [], benefits, statSourceIds };
}

/** 「できること」は1つずつ大きく見せるため、表示用に1枚ずつへ分ける */
type ViewSlide =
  | SalesSlide
  | { kind: "point"; title: string; no: number; total: number; head: string; body: string; sourceIds: string[] };

function expandSlides(slides: SalesSlide[]): ViewSlide[] {
  return slides.flatMap((s): ViewSlide[] => {
    if (s.kind !== "solution" || s.items.length < 2) return [s];
    return s.items.map((it, i) => ({
      kind: "point",
      title: s.title,
      no: i + 1,
      total: s.items.length,
      head: it.head,
      body: it.body,
      sourceIds: it.sourceIds,
    }));
  });
}

/** 今の料金と比べる（入力した金額と、確認済みの金額だけで計算） */
function Simulation({ slide }: { slide: Extract<SalesSlide, { kind: "simulation" }> }) {
  const [planIdx, setPlanIdx] = useState(0);
  const [withProvider, setWithProvider] = useState(true);
  const [current, setCurrent] = useState("");
  const plan = slide.plans[planIdx];
  const line = amount(plan.line);
  const provider = amount(plan.provider);
  const lineInit = amount(slide.lineInitial);
  const provInit = amount(slide.providerInitial);
  const ready = line !== null && provider !== null && lineInit !== null && provInit !== null;
  const after = ready ? line + (withProvider ? provider : 0) : null;
  const initial = ready ? lineInit + (withProvider ? provInit : 0) : null;
  const now = Number(current.replace(/[^0-9]/g, ""));
  const hasNow = current.trim() !== "" && Number.isFinite(now) && now > 0;
  const perMonth = hasNow && after !== null ? now - after : null;
  const total = perMonth !== null && initial !== null ? perMonth * slide.months - initial : null;

  const chip = (on: boolean) =>
    `min-h-[44px] rounded-control border px-3 text-sm font-semibold ${
      on ? "border-[#B0431D] bg-[#B0431D] text-white" : "border-line bg-surface text-ink"
    }`;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">建物のタイプ</p>
        <div className="flex flex-wrap gap-2">
          {slide.plans.map((p, i) => (
            <button key={p.name} type="button" className={chip(i === planIdx)} onClick={() => setPlanIdx(i)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">比べる範囲</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chip(withProvider)} onClick={() => setWithProvider(true)}>
            回線＋プロバイダ
          </button>
          <button type="button" className={chip(!withProvider)} onClick={() => setWithProvider(false)}>
            回線だけ
          </button>
        </div>
      </div>
      <label className="block space-y-2">
        <span className="text-sm font-semibold text-ink">
          今の月額（{withProvider ? "回線＋プロバイダの合計" : "回線だけ"}・税込）
        </span>
        <span className="flex items-center gap-2">
          <input
            inputMode="numeric"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="例：7000"
            className="min-h-[48px] w-40 rounded-control border border-line bg-surface px-3 text-lg tabular-nums text-ink"
          />
          <span className="text-sm text-ink">円 / 月</span>
        </span>
      </label>

      {after !== null && initial !== null && (
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-card border border-line bg-surface-2/60 p-3">
            <p className="text-xs text-sub">乗り換えたあとの月額</p>
            <p className={`text-xl font-bold tabular-nums ${ACCENT}`}>{yen(after)}</p>
            <p className="text-[11px] text-sub">
              回線 {yen(line as number)}
              {withProvider && ` ＋ プロバイダ ${yen(provider as number)}`}
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface-2/60 p-3">
            <p className="text-xs text-sub">1か月の差</p>
            <p className={`text-xl font-bold tabular-nums ${perMonth !== null && perMonth < 0 ? "text-ink" : ACCENT}`}>
              {perMonth === null ? "—" : perMonth >= 0 ? `${yen(perMonth)} 安く` : `${yen(-perMonth)} 高く`}
            </p>
            <p className="text-[11px] text-sub">今の月額 − 乗り換えたあとの月額</p>
          </div>
          <div className="rounded-card border border-line bg-surface-2/60 p-3">
            <p className="text-xs text-sub">{slide.months}か月の差（初期費用を引いたあと）</p>
            <p className={`text-xl font-bold tabular-nums ${total !== null && total < 0 ? "text-ink" : ACCENT}`}>
              {total === null ? "—" : total >= 0 ? `${yen(total)} 安く` : `${yen(-total)} 高く`}
            </p>
            <p className="text-[11px] text-sub">
              1か月の差 × {slide.months} − 初期費用 {yen(initial)}
            </p>
          </div>
        </div>
      )}
      <ul className="space-y-1 text-xs text-sub">
        {slide.notes.map((n) => (
          <li key={n}>※ {n}</li>
        ))}
      </ul>
    </div>
  );
}

function SlideBody({
  slide,
  sources,
  coverIcon,
  summary,
}: {
  slide: ViewSlide;
  sources: Source[];
  coverIcon: LucideIcon;
  summary: CoverSummary;
}) {
  switch (slide.kind) {
    case "cover":
      return (
        <div className="flex flex-1 flex-col justify-center gap-4 md:gap-6">
          <div className="flex flex-col gap-4 md:flex-row-reverse md:items-center md:gap-12">
            <Illust icon={coverIcon} size="sm" />
            <div className="min-w-0 flex-1">
              <h1 className={`text-[1.75rem] font-bold leading-tight ${BROWN} md:text-4xl lg:text-[2.75rem]`}>{slide.title}</h1>
              <p className="mt-3 text-base leading-relaxed text-ink md:mt-4 md:text-xl lg:text-2xl">{slide.catch}</p>
              <ul className="mt-4 space-y-2.5 md:mt-5 md:space-y-2.5">
                {slide.points.map((p, i) => (
                  <li
                    key={p}
                    className="sd-item flex items-center gap-3 text-base font-bold text-ink md:gap-4 md:text-xl lg:text-2xl"
                    style={delay(i, 350, 120)}
                  >
                    <Badge icon={pickIcon(p)} />
                    <span className="min-w-0">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {summary.stats.length > 0 && (
            <div>
              <p className={`mb-2 text-sm font-bold ${ACCENT} md:text-lg`}>ひと目でわかる料金</p>
              <div className={`grid gap-2 md:gap-5 ${summary.stats.length === 3 ? "grid-cols-3" : summary.stats.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
                {summary.stats.map((st, i) => (
                  <div
                    key={st.plan + st.label + st.value}
                    className="sd-item flex min-w-0 flex-col justify-center rounded-card border border-[#B0431D]/30 bg-surface px-2.5 py-2.5 md:px-5 md:py-3"
                    style={delay(i, 700, 140)}
                  >
                    {st.plan && <p className="truncate text-[10px] text-sub md:text-sm">{st.plan}</p>}
                    <p className="text-xs font-bold leading-snug text-ink md:text-lg">{st.label}</p>
                    <p
                      className={`mt-1 font-bold tabular-nums leading-tight ${ACCENT} ${
                        st.isText ? "text-sm md:text-2xl" : "text-lg md:text-4xl"
                      }`}
                    >
                      {st.value}
                    </p>
                    {st.sub && <p className="text-[10px] font-semibold text-sub md:text-sm">{st.sub}</p>}
                  </div>
                ))}
              </div>
              <SourceLine ids={summary.statSourceIds} sources={sources} />
            </div>
          )}
          {summary.benefits.length > 0 && (
            <div className="hidden md:[@media(min-height:860px)]:block">
              <p className={`mb-2 text-lg font-bold ${ACCENT}`}>できること</p>
              <ol className="grid grid-cols-3 gap-5">
                {summary.benefits.map((b, i) => (
                  <li
                    key={b}
                    className="sd-item flex items-center gap-4 rounded-card bg-[#5B3A29] px-5 py-3 text-lg font-bold text-white lg:text-xl"
                    style={delay(i, 1000, 140)}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg">{i + 1}</span>
                    <span className="min-w-0">{b}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      );
    case "problems":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <ul className="grid flex-1 auto-rows-fr gap-3 md:grid-cols-3 md:gap-5">
            {slide.items.map((t, i) => (
              <li
                key={t}
                style={delay(i)}
                className="sd-item flex items-center gap-4 rounded-card border border-line bg-surface p-5 text-lg font-bold leading-snug text-ink md:flex-col md:justify-center md:gap-6 md:p-8 md:text-center md:text-2xl"
              >
                <Badge icon={pickIcon(t, CircleHelp)} tone="brown" big />
                <span className="min-w-0">{t}</span>
              </li>
            ))}
          </ul>
        </>
      );
    case "solution":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <ol className="grid gap-3 md:grid-cols-3">
            {slide.items.map((it, i) => (
              <li key={it.head} className="rounded-card border border-line bg-surface p-4">
                <p className={`text-sm font-bold ${ACCENT}`}>{i + 1}</p>
                <p className="mt-1 text-base font-bold text-ink">{it.head}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink">{it.body}</p>
              </li>
            ))}
          </ol>
          <SourceLine ids={[...new Set(slide.items.flatMap((i) => i.sourceIds))]} sources={sources} />
        </>
      );
    case "point":
      return (
        <div className="flex flex-1 flex-col">
          <p className={`text-base font-bold ${ACCENT} md:text-xl`}>
            {slide.title}　{slide.no} / {slide.total}
          </p>
          <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center md:flex-row md:gap-12 md:text-left">
            <Illust icon={pickIcon(`${slide.head} ${slide.body}`, Lightbulb)} size="md" />
            <div className="min-w-0 flex-1">
              <h2 className={`text-3xl font-bold leading-snug ${BROWN} md:text-5xl lg:text-6xl`}>{slide.head}</h2>
              <p className="mt-4 text-lg leading-relaxed text-ink md:mt-6 md:text-2xl lg:text-3xl">{slide.body}</p>
            </div>
          </div>
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </div>
      );
    case "compare":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <div className="max-w-full overflow-x-auto rounded-control border border-line">
            <table className="w-full border-collapse text-sm text-ink md:text-lg">
              <thead>
                <tr className="bg-surface-2">
                  <th className="px-2 py-2 text-left font-semibold" />
                  <th className="px-2 py-2 text-left font-semibold">{slide.columns[0]}</th>
                  <th className="min-w-[6rem] bg-[#B0431D] px-2 py-2 text-left font-semibold text-white">{slide.columns[1]}</th>
                </tr>
              </thead>
              <tbody>
                {slide.rows.map((r, i) => (
                  <tr key={r.label} className="sd-fade border-t border-line align-top" style={delay(i)}>
                    <th className="w-[30%] px-2 py-3 text-left text-xs font-semibold text-sub md:px-4 md:text-base">{r.label}</th>
                    <td className="px-2 py-3">
                      <CellValue v={r.values[0]} />
                    </td>
                    <td className={`bg-[#B0431D]/5 px-2 py-3 text-base font-bold ${ACCENT}`}>
                      <CellValue v={r.values[1]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Notes notes={slide.note ? [slide.note] : []} />
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "cases":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {slide.items.map((c) => (
              <div key={c.who} className="rounded-card border border-line bg-surface p-4">
                <p className="text-xs font-semibold text-sub">{c.who}</p>
                <p className="mt-1 text-base font-bold text-ink">{c.head}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm tabular-nums">
                  <span className="rounded-control bg-surface-2 px-2 py-1 text-ink">{c.before}</span>
                  <ChevronRight aria-hidden="true" className="h-4 w-4 text-sub" />
                  <span className="rounded-control bg-[#B0431D]/10 px-2 py-1 font-semibold text-[#B0431D]">{c.after}</span>
                </div>
                <p className={`mt-3 text-base font-bold ${ACCENT}`}>{c.result}</p>
                {c.note && <p className="mt-1 text-xs text-sub">※ {c.note}</p>}
              </div>
            ))}
          </div>
          {slide.note && <p className="mt-3 text-xs text-sub">※ {slide.note}</p>}
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "price":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <div className="grid gap-3 md:grid-cols-2">
            {slide.rows.map((r) => {
              const nums = r.parts.map((p) => amount(p.money));
              const total = nums.every((n) => n !== null) ? (nums as number[]).reduce((a, b) => a + b, 0) : null;
              return (
                <div key={r.name} className="rounded-card border border-line bg-surface p-4">
                  <p className="text-base font-bold text-ink">{r.name}</p>
                  <p className={`mt-2 text-3xl font-bold tabular-nums ${ACCENT}`}>
                    {total === null ? "—" : <CountUp value={total} />}
                    <span className="ml-1 text-sm font-semibold text-sub">/月・税込</span>
                  </p>
                  <ul className="mt-2 space-y-0.5 text-sm text-ink">
                    {r.parts.map((p, i) => (
                      <li key={p.label} className="flex justify-between gap-2">
                        <span>{p.label}</span>
                        <span className="tabular-nums">{nums[i] === null ? "—" : yen(nums[i] as number)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <div className="mt-3 rounded-card border border-line bg-surface p-4">
            <p className="text-sm font-bold text-ink">初期費用（税込）</p>
            <ul className="mt-2 space-y-1 text-sm text-ink">
              {slide.extras.map((e) => {
                const n = amount(e.money);
                return (
                  <li key={e.label} className="flex justify-between gap-2">
                    <span className="min-w-0">{e.label}</span>
                    <span className="shrink-0 tabular-nums">{n === null ? "—" : yen(n)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <Notes notes={slide.notes} />
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "priceList":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <div className="grid flex-1 auto-rows-fr gap-3 md:grid-cols-2 md:gap-5">
            {slide.plans.map((p, i) => (
              <div key={p.name} className="sd-item flex flex-col overflow-hidden rounded-card border border-line bg-surface" style={delay(i, 100, 140)}>
                <div className="bg-[#5B3A29] px-4 py-2.5 text-white md:px-6 md:py-3">
                  <p className="text-base font-bold md:text-xl">{p.name}</p>
                  {p.sub && <p className="text-xs text-white/80">{p.sub}</p>}
                </div>
                <ul className="flex flex-1 flex-col divide-y divide-line text-base text-ink md:text-lg">
                  {p.items.map((it) => {
                    const n = it.money ? amount(it.money) : null;
                    const suffix = it.money ? [it.money.unit ? `/${it.money.unit}` : "", it.money.tax === "不明" ? "" : it.money.tax].filter(Boolean).join("・") : "";
                    return (
                      <li key={it.label} className="flex flex-1 items-center justify-between gap-3 px-4 py-3 md:px-6 md:py-4">
                        <span className="min-w-0">{it.label}</span>
                        <span className={it.money ? "shrink-0 text-right" : "min-w-0 max-w-[60%] text-right"}>
                          {it.money ? (
                            <>
                              <span className={`text-xl font-bold tabular-nums ${ACCENT} md:text-3xl`}>
                                {n === null ? "—" : <CountUp value={n} />}
                                {it.money.minimum && "〜"}
                              </span>
                              {suffix && <span className="block text-[11px] text-sub">{suffix}</span>}
                            </>
                          ) : (
                            <span className={`text-base font-bold ${ACCENT} md:text-xl`}>{it.text}</span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <Notes notes={slide.notes} />
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "simulation":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <Simulation slide={slide} />
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "flow":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <div className={`grid flex-1 auto-rows-fr gap-3 md:gap-5 ${slide.routes.length > 1 ? "md:grid-cols-2" : ""}`}>
            {slide.routes.map((r) => {
              // 道が1本なら iPad では横に並べる（2本なら縦のまま並べて比べる）
              const across = slide.routes.length === 1;
              return (
                <div key={r.name} className="flex flex-col rounded-card border border-line bg-surface p-4 md:p-6">
                  <p className="text-base font-bold text-ink md:text-xl">{r.name}</p>
                  <ol className={`mt-2 flex flex-1 flex-col ${across ? "md:my-auto md:flex-none md:flex-row md:py-6" : ""}`}>
                    {r.steps.map((s, i) => {
                      const Icon = pickIcon(s, ChevronRight);
                      return (
                        <li
                          key={s}
                          className={`sd-item flex min-h-[64px] flex-1 items-center gap-3 text-lg text-ink md:text-xl ${
                            across ? "md:flex-col md:justify-start md:gap-5 md:px-3 md:text-center md:text-2xl" : ""
                          }`}
                          style={delay(i, 150, 160)}
                        >
                          {i < r.steps.length - 1 && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-[21px] top-1/2 h-full w-0.5 bg-[#B0431D]/30 ${
                                across ? "md:left-1/2 md:top-8 md:h-0.5 md:w-full" : ""
                              }`}
                            />
                          )}
                          <span
                            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#B0431D] text-white ${
                              across ? "md:h-16 md:w-16" : ""
                            }`}
                          >
                            <Icon aria-hidden="true" className={`h-5 w-5 ${across ? "md:h-8 md:w-8" : ""}`} strokeWidth={2} />
                            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface bg-[#5B3A29] text-[10px] font-bold">
                              {i + 1}
                            </span>
                          </span>
                          <span className="min-w-0 font-semibold">{s}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })}
          </div>
          <Notes notes={slide.notes} />
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "faq":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <dl className="grid flex-1 auto-rows-fr gap-3 md:gap-4">
            {slide.items.map((f, i) => (
              <div key={f.q} className="sd-item flex flex-col justify-center rounded-card border border-line bg-surface p-4 md:p-6" style={delay(i)}>
                <dt className="text-base font-bold text-ink md:text-xl">
                  <span className={ACCENT}>Q. </span>
                  {f.q}
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-ink md:text-lg">
                  <span className={`font-bold ${BROWN}`}>A. </span>
                  {f.a}
                </dd>
              </div>
            ))}
          </dl>
          <SourceLine ids={slide.sourceIds} sources={sources} />
        </>
      );
    case "next":
      return (
        <>
          <SlideTitle>{slide.title}</SlideTitle>
          <ol className="grid flex-1 auto-rows-fr gap-3 md:gap-5">
            {slide.steps.map((s, i) => (
              <li key={s} className="sd-item flex items-center gap-4 rounded-card border border-line bg-surface p-5 text-lg font-bold text-ink md:gap-6 md:p-8 md:text-2xl" style={delay(i, 120, 130)}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B0431D] text-lg font-bold text-white md:h-14 md:w-14 md:text-2xl">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">{s}</span>
                <NextIcon text={s} />
              </li>
            ))}
          </ol>
        </>
      );
  }
}

/** 全画面の商談モード。← → キー・スワイプ・下のボタンでめくる。Esc で閉じる */
export function SalesDeckView({ deck, onClose }: { deck: SalesDeck; onClose: () => void }) {
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const slides = useMemo(() => expandSlides(deck.slides), [deck]);
  const coverIcon = useMemo(() => deckIcon(deck.productIds, deck.productName), [deck]);
  const summary = useMemo(() => coverSummary(deck.slides), [deck]);
  const total = slides.length;
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const touchX = useRef<number | null>(null);
  const go = useCallback(
    (n: number) => {
      setDir(n < 0 ? -1 : 1);
      setIdx((cur) => Math.min(total - 1, Math.max(0, cur + n)));
    },
    [total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // めくったら上から見せる
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [idx]);

  const slide = slides[Math.min(idx, total - 1)];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${deck.productName} 商談モード`}
      className="fixed inset-0 z-50 flex flex-col bg-canvas"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
        <p className={`min-w-0 truncate text-sm font-semibold ${BROWN}`}>{deck.productName}</p>
        <div className="flex items-center gap-2">
          <span className="text-xs tabular-nums text-sub">
            {idx + 1} / {total}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="商談モードを閉じる"
            className="flex h-11 w-11 items-center justify-center rounded-control text-ink hover:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div
        ref={bodyRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-10 md:py-6"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start === null || end === undefined) return;
          const t = e.target as HTMLElement;
          if (t.closest("input, .overflow-x-auto")) return;
          if (end - start < -60) go(1);
          else if (end - start > 60) go(-1);
        }}
      >
        <div className="mx-auto flex min-h-full max-w-6xl flex-col">
          <div key={idx} className={`flex flex-1 flex-col ${dir < 0 ? "sd-in-prev" : "sd-in-next"}`}>
            <SlideBody slide={slide} sources={deck.sources} coverIcon={coverIcon} summary={summary} />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={idx === 0}
          className="inline-flex min-h-[48px] items-center gap-1 rounded-control px-3 text-sm font-semibold text-ink disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
          前へ
        </button>
        <div className="flex flex-wrap justify-center gap-1.5" aria-hidden="true">
          {slides.map((s, i) => (
            <span key={i} className={`sd-dot h-2 rounded-full ${i === idx ? "w-5 bg-[#B0431D]" : "w-2 bg-line-strong"}`} title={s.kind} />
          ))}
        </div>
        <button
          type="button"
          onClick={() => (idx === total - 1 ? onClose() : go(1))}
          className="inline-flex min-h-[48px] items-center gap-1 rounded-control bg-[#B0431D] px-4 text-sm font-semibold text-white"
        >
          {idx === total - 1 ? "閉じる" : "次へ"}
          {idx < total - 1 && <ChevronRight className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}

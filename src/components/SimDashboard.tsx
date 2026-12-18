// 試算タブの見た目（利用者が画像で決めた形）：期間の札・変えたときの額・月ごとの階段のグラフ・商材の行・内訳のドーナツ・条件の行・お店に見せる。
// 金額はどれも今の計算（simCalc・simElectric）の結果だけを出す。ここで新しい数字は作らない。
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BadgePercent,
  Building2,
  Cable,
  CreditCard,
  Droplets,
  Globe,
  Landmark,
  Music,
  Radio,
  Router,
  Smartphone,
  Wallet,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Factory,
  Flame,
  Gauge,
  Leaf,
  MapPin,
  Monitor,
  Plug,
  Receipt,
  SlidersHorizontal,
  Store,
  Sun,
  TriangleAlert,
  Wifi,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useCountUp } from "../hooks/useCountUp";
import { SIM_PERIODS, SIM_PERIOD_KEY, donutSegments, monthTicks, niceStep, periodAmount, periodOf, stairPath, tickLabel, type SimPeriod } from "../lib/simChart";
import { STALE_MESSAGE, oldestDate } from "../lib/priceStaleness";
import { ModalPortal } from "./ModalPortal";
import { SimShopView, todayJa, type ShopShare } from "./SimShopView";
import { StaleBadge } from "./StaleBadge";
import { TAP, dateJa, yen, type CardData } from "./SimParts";

/** 条件の1行。押すと下からの画面で field（今の入力欄）を開く */
export interface CondRow {
  key: string;
  label: string;
  value: string;
  icon: LucideIcon;
  field: ReactNode;
}

const num = (n: number) => Math.abs(Math.round(n)).toLocaleString("ja-JP");

/** 内訳の項目の印 */
function lineIcon(label: string): LucideIcon {
  if (/基本/.test(label)) return Gauge;
  if (/電力量|使用|従量|通話|通信/.test(label)) return Zap;
  if (/燃料|調整|調達/.test(label)) return Flame;
  if (/再エネ|賦課/.test(label)) return Leaf;
  if (/値引|割引|キャッシュ|還元/.test(label)) return BadgePercent;
  if (/手数料|決済/.test(label)) return CircleDollarSign;
  if (/回線|ネット|Wi|プロバイダ/.test(label)) return Wifi;
  if (/機器|レンタル|端末|設備/.test(label)) return Plug;
  if (/季|夏/.test(label)) return Sun;
  return Receipt;
}

/** 商材の行の丸の印（並び順で変える） */
const NET_ICONS = [Wifi, Globe, Router, Cable];
const MONEY_ICONS = [CreditCard, Wallet, Landmark, CircleDollarSign];
const PRODUCT_ICONS: Record<string, LucideIcon[]> = {
  electric: [Zap, Plug, Store, Sun, Leaf, Building2, Factory],
  fiber: NET_ICONS,
  flets: NET_ICONS,
  router: [Router, Wifi, Globe],
  shopwifi: [Wifi, Router],
  payment: MONEY_ICONS,
  card: MONEY_ICONS,
  bank: [Landmark, Wallet],
  bgm: [Music, Radio],
  mobile: [Smartphone],
  water: [Droplets],
};
function productIcon(categoryId: string, i: number): LucideIcon {
  const list = PRODUCT_ICONS[categoryId] ?? [Store, Plug, Building2, Receipt, Wifi, Gauge];
  return list[i % list.length];
}

type Layout = "phone" | "phoneLand" | "tablet" | "wide";
function useSimLayout(): Layout {
  const get = (): Layout => {
    if (typeof window === "undefined" || !window.matchMedia) return "phone";
    if (window.matchMedia("(min-width: 1024px)").matches) return "wide";
    if (window.matchMedia("(orientation: landscape) and (max-height: 500px)").matches) return "phoneLand";
    if (window.matchMedia("(min-width: 768px)").matches) return "tablet";
    return "phone";
  };
  const [layout, setLayout] = useState<Layout>(get);
  useEffect(() => {
    const on = () => setLayout(get());
    window.addEventListener("resize", on);
    window.addEventListener("orientationchange", on);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("orientationchange", on);
    };
  }, []);
  return layout;
}

function loadPeriod(): SimPeriod {
  try {
    return periodOf(localStorage.getItem(SIM_PERIOD_KEY)).id;
  } catch {
    return "3y";
  }
}

const SECTION_TITLE = "text-[13px] text-sim-sub";

export function SimDashboard({
  categoryId,
  current,
  items,
  conditions,
  conditionNote,
  share,
  checkedDates,
  more,
}: {
  categoryId: string;
  current: CardData;
  items: CardData[];
  conditions: CondRow[];
  /** 条件の下の一言（請求額との差など） */
  conditionNote?: ReactNode;
  share: ShopShare;
  /** 計算に使った料金の確認日 */
  checkedDates: string[];
  /** 試算の前提・出典など（いちばん下にたたんで出す） */
  more?: ReactNode;
}) {
  const layout = useSimLayout();
  const [period, setPeriod] = useState<SimPeriod>(loadPeriod);
  useEffect(() => {
    try {
      localStorage.setItem(SIM_PERIOD_KEY, period);
    } catch {
      /* 覚えられなくても試算はできる */
    }
  }, [period]);
  const p = periodOf(period);

  const canCompare = current.monthly > 0;
  const usable = items.filter((c) => !c.unavailable);
  const fallback = items.find((c) => c.focus && !c.unavailable) ?? usable.find((c) => c.best) ?? usable[0];
  const [pickedKey, setPickedKey] = useState<string | undefined>(fallback?.key);
  const focusKey = items.find((c) => c.focus)?.key;
  useEffect(() => {
    if (focusKey) setPickedKey(focusKey);
  }, [focusKey]);
  const selected = usable.find((c) => c.key === pickedKey) ?? fallback;
  const [openCond, setOpenCond] = useState<CondRow | null>(null);
  const [shop, setShop] = useState(false);

  const diff = selected && canCompare && selected.diff !== null ? selected.diff : null;
  const oldest = oldestDate(checkedDates);
  const hasMinus = (selected?.breakdown ?? []).some((b) => b.yen < 0);

  const tabs = (
    <div role="tablist" aria-label="期間" className="flex border-b border-sim-line px-4">
      {SIM_PERIODS.map((x) => {
        const on = x.id === period;
        return (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => setPeriod(x.id)}
            className={`relative h-12 w-[84px] shrink-0 text-[15px] ${TAP} ${on ? "font-bold text-sim-ink" : "text-sim-sub active:bg-sim-seg/60"}`}
          >
            {x.label}
            {on && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-sim-accent" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );

  const hero = <Hero key={`${period}:${selected?.key}`} name={selected?.name} diff={diff} months={p.months} label={p.label} canCompare={canCompare} />;
  const chart = <StairChart key={`${period}:${selected?.key}`} diff={diff ?? 0} chartMonths={p.chartMonths} />;

  const products = (
    <section aria-label="商材別（月の料金）">
      <h2 className={`${SECTION_TITLE} mb-1`}>商材別（月の料金）</h2>
      <ul>
        {items.map((c, i) => (
          <ProductRow
            key={c.key}
            c={c}
            icon={productIcon(categoryId, i)}
            on={c.key === selected?.key}
            canCompare={canCompare}
            onPick={() => !c.unavailable && setPickedKey(c.key)}
          />
        ))}
      </ul>
      {(current.warnings?.length ?? 0) > 0 && <Warnings items={current.warnings!} />}
    </section>
  );

  const donut = selected ? (
    <section aria-label={`${selected.name}の内訳`} key={selected.key} className="gurupo-sim-fade">
      <h2 className={`${SECTION_TITLE} mb-2`}>{selected.name}の内訳</h2>
      <Breakdown name={selected.name} monthly={selected.monthly} rows={selected.breakdown ?? []} big={layout !== "phone"} />
    </section>
  ) : null;

  const conds = (
    <section aria-label="条件">
      <h2 className={`${SECTION_TITLE} mb-1`}>条件</h2>
      <ul>
        {conditions.map((r) => (
          <li key={r.key}>
            <button
              type="button"
              onClick={() => setOpenCond(r)}
              className={`flex min-h-[60px] w-full items-center gap-3 py-2 text-left active:bg-sim-seg/60 ${TAP}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sim-seg text-sim-ink" aria-hidden="true">
                <r.icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="min-w-0 flex-1 text-[15px] text-sim-ink">{r.label}</span>
              <span className="max-w-[55%] truncate text-right text-[15px] font-semibold text-sim-ink">{r.value}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-sim-sub" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {conditionNote && <p className="mt-1 text-[12px] leading-relaxed text-sim-sub">{conditionNote}</p>}
    </section>
  );

  const canShow = !!selected && canCompare && selected.diff !== null;
  const action = (
    <section aria-label="アクション">
      <h2 className={`${SECTION_TITLE} mb-1`}>アクション</h2>
      {canShow && (selected!.stale || current.stale) && <p className="mb-1 text-[12px] leading-snug text-warning-text">{STALE_MESSAGE}</p>}
      <button
        type="button"
        disabled={!canShow}
        onClick={() => setShop(true)}
        className={`flex min-h-[60px] w-full items-center gap-3 py-2 text-left enabled:active:bg-sim-seg/60 disabled:opacity-60 ${TAP}`}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sim-accent text-white" aria-hidden="true">
          <Monitor className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold text-sim-ink">お店に見せる</span>
          {!canShow && <span className="block text-[12px] text-sim-sub">今の料金を入れると開けます</span>}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-sim-sub" aria-hidden="true" />
      </button>
    </section>
  );

  const notes = (
    <section aria-label="注記" className="space-y-2">
      <p className="text-[12px] leading-relaxed text-sim-sub">
        商談前に公式ページで最新を確認してください{oldest ? `（料金の確認日 ${dateJa(oldest)}〜）` : ""}。
        {hasMinus ? "マイナスの項目（燃料費調整額・値引きなど）は輪に入れていません。" : ""}
      </p>
      {more}
    </section>
  );

  const pad = "px-4";
  let body: ReactNode;
  if (layout === "wide") {
    body = (
      <>
        {tabs}
        <div className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,1fr)] divide-x divide-sim-line">
          <div className="space-y-3 pt-4 pb-6">
            <div className={pad}>{hero}</div>
            {chart}
          </div>
          <div className={`space-y-6 py-4 ${pad}`}>
            {products}
            {conds}
            {action}
          </div>
          <div className={`space-y-5 py-4 ${pad}`}>
            {donut}
            {notes}
          </div>
        </div>
      </>
    );
  } else if (layout === "tablet") {
    body = (
      <>
        {tabs}
        <div className={`pt-4 ${pad}`}>{hero}</div>
        <div className="mt-3">{chart}</div>
        <div className={`mt-4 grid grid-cols-2 gap-8 pb-6 ${pad}`}>
          <div className="space-y-6">
            {products}
            {conds}
            {action}
          </div>
          <div className="space-y-5">
            {donut}
            {notes}
          </div>
        </div>
      </>
    );
  } else if (layout === "phoneLand") {
    body = (
      <div className="grid grid-cols-2 divide-x divide-sim-line">
        <div className="space-y-3 pb-6">
          {tabs}
          <div className={pad}>{hero}</div>
          {chart}
          <div className={`pt-3 ${pad}`}>{donut}</div>
        </div>
        <div className={`space-y-6 py-3 ${pad}`}>
          {products}
          {action}
          {conds}
          {notes}
        </div>
      </div>
    );
  } else {
    body = (
      <div className="pb-6">
        {tabs}
        <div className={`pt-4 ${pad}`}>{hero}</div>
        <div className="mt-3">{chart}</div>
        <div className={`mt-6 space-y-7 ${pad}`}>
          {products}
          {donut}
          {conds}
          {action}
          {notes}
        </div>
      </div>
    );
  }

  return (
    <>
      {body}
      {openCond && (
        <CondSheet title={openCond.label} onClose={() => setOpenCond(null)}>
          {conditions.find((r) => r.key === openCond.key)?.field ?? openCond.field}
        </CondSheet>
      )}
      {shop && selected && canShow && (
        <SimShopView
          onClose={() => setShop(false)}
          data={{
            kind: share.kind,
            name: selected.name,
            plan: selected.sub,
            currentLabel: share.currentName,
            current: current.monthly,
            monthly: selected.monthly,
            diff: selected.diff ?? 0,
            initial: selected.initial,
            payback: selected.payback,
            conditions: share.conditions,
            asOf: todayJa(),
          }}
        />
      )}
    </>
  );
}

function Hero({ name, diff, months, label, canCompare }: { name?: string; diff: number | null; months: number; label: string; canCompare: boolean }) {
  const amount = diff === null ? 0 : periodAmount(diff, months);
  const shown = useCountUp(amount);
  if (!name || diff === null) {
    return (
      <div className="py-2 text-center">
        <p className="text-[14px] text-sim-sub">{canCompare ? "比べられる商材がありません" : "条件に今の料金を入れると、変えたときの差が出ます"}</p>
      </div>
    );
  }
  const word = diff > 0 ? "安くなる額" : diff < 0 ? "高くなる額" : "変わる額";
  return (
    <div className="gurupo-sim-fade text-center">
      <p className="text-[14px] leading-snug text-sim-sub">
        {name}に変えると、{label}で{word}
      </p>
      <p className="mt-1 text-sim-ink">
        <span className={`text-[27px] leading-none font-bold tracking-tight ${diff < 0 ? "text-sim-up" : ""}`}>{num(shown)}</span>
        <span className="ml-0.5 text-[15px] font-semibold">円</span>
      </p>
    </div>
  );
}

function StairChart({ diff, chartMonths }: { diff: number; chartMonths: number }) {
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
      <figcaption className="px-4 pt-1 text-[11px] text-sim-sub">この月×{chartMonths}の目安</figcaption>
    </figure>
  );
}

function ProductRow({ c, icon: Icon, on, canCompare, onPick }: { c: CardData; icon: LucideIcon; on: boolean; canCompare: boolean; onPick: () => void }) {
  const [open, setOpen] = useState(false);
  const d = c.diff;
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        disabled={!!c.unavailable}
        onClick={onPick}
        className={`flex min-h-[64px] w-full items-center gap-3 py-2 text-left enabled:active:bg-sim-seg/60 ${TAP}`}
      >
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${on ? "bg-sim-accent text-white" : "bg-sim-seg text-sim-ink"}`} aria-hidden="true">
          <Icon className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] leading-snug font-semibold text-sim-ink">{c.name}</span>
          {c.unavailable ? (
            <span className="block text-[12.5px] leading-snug text-sim-sub">{c.unavailable}</span>
          ) : canCompare && d !== null ? (
            <span className="block text-[13px] leading-snug text-sim-sub">
              {d === 0 ? (
                "いまと同じ"
              ) : (
                <>
                  いまより 月 <b className={d > 0 ? "text-sim-down" : "text-sim-up"}>{num(d)}</b> 円 {d > 0 ? "安い" : "高い"}
                </>
              )}
              {c.best && <span className="block text-[12px] font-semibold text-sim-down">この条件で最安</span>}
            </span>
          ) : null}
        </span>
        {!c.unavailable && (
          <span className="shrink-0 text-sim-ink">
            <span className="text-[17px] font-bold">{num(c.monthly)}</span>
            <span className="ml-0.5 text-[12px]">円</span>
          </span>
        )}
      </button>
      {c.stale && <StaleBadge className="mb-2 ml-14" />}
      {on && !c.unavailable && (
        <div className="gurupo-sim-fade mb-2 ml-14 space-y-1.5 text-[12px] text-sim-sub">
          {c.sub && <p className="leading-snug">{c.sub}</p>}
          {canCompare && d !== null && (
            <p>
              初期費用 {c.initial ? yen(c.initial) : "0円"}・回収 {c.payback ? `約${c.payback}か月` : c.initial ? "回収できない差" : "なし"}
            </p>
          )}
          {(c.warnings?.length ?? 0) > 0 && <Warnings items={c.warnings!} />}
          {c.control && <div className="text-sim-ink">{c.control}</div>}
          {c.details && (
            <>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className={`-ml-1 flex min-h-11 items-center gap-1 px-1 text-[13px] text-sim-sub active:bg-sim-seg/60 ${TAP}`}
              >
                {open ? "くわしい内訳をたたむ" : "くわしい内訳・割引・出典"}
                <ChevronDown className={`h-4 w-4 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              {open && <div className="text-sim-ink">{c.details}</div>}
            </>
          )}
        </div>
      )}
    </li>
  );
}

function Warnings({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1">
      {items.map((w) => (
        <li key={w} className="flex gap-1.5 text-[12px] leading-snug text-warning-text">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{w}</span>
        </li>
      ))}
    </ul>
  );
}

/** 内訳のドーナツ（プラスの項目だけ）と行。帯か行を押すとその帯だけ色を付ける */
function Breakdown({ name, monthly, rows, big }: { name: string; monthly: number; rows: { label: string; yen: number }[]; big: boolean }) {
  const segs = useMemo(() => donutSegments(rows), [rows]);
  const largest = segs.reduce<number>((b, s, i) => (s.fraction > (segs[b]?.fraction ?? -1) ? i : b), 0);
  const [pick, setPick] = useState<string | null>(null);
  const onLabel = segs.some((s) => s.row.label === pick) ? pick : (segs[largest]?.row.label ?? null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const shown = useCountUp(monthly);
  const R = 74;
  const SW = 48;
  const C = 2 * Math.PI * R;
  const gap = segs.length > 1 ? 3 : 0;
  return (
    <div>
      {segs.length >= 2 && (
        <div className={`relative mx-auto aspect-square ${big ? "w-[min(100%,360px)]" : "w-[80%] max-w-[340px]"}`}>
          <svg viewBox="0 0 200 200" className="block h-full w-full" role="img" aria-label={`${name}の月額の内訳`}>
            <g transform="rotate(-90 100 100)">
              {segs.map((s) => {
                const len = Math.max(0, s.fraction * C - gap);
                const on = s.row.label === onLabel;
                return (
                  <circle
                    key={s.row.label}
                    cx={100}
                    cy={100}
                    r={R}
                    fill="none"
                    strokeWidth={SW}
                    strokeDasharray={drawn ? `${len} ${C}` : `0 ${C}`}
                    strokeDashoffset={-s.start * C}
                    onClick={() => setPick(s.row.label)}
                    className={`gurupo-sim-arc cursor-pointer ${on ? "stroke-sim-accent" : "stroke-sim-seg"}`}
                  />
                );
              })}
            </g>
            <circle cx={100} cy={100} r={R - SW / 2} className="fill-sim-bg" />
            <circle cx={100} cy={100} r={R - SW / 2 - 5} fill="none" strokeWidth={4} className="stroke-sim-accent" />
          </svg>
          {segs.map((s) => {
            if (s.fraction < 0.07) return null;
            const a = (s.start + s.fraction / 2) * 2 * Math.PI - Math.PI / 2;
            const Icon = lineIcon(s.row.label);
            const on = s.row.label === onLabel;
            return (
              <span
                key={s.row.label}
                className={`pointer-events-none absolute -ml-2.5 -mt-2.5 ${on ? "text-white" : "text-sim-ink"}`}
                style={{ left: `${50 + (R / 2) * Math.cos(a)}%`, top: `${50 + (R / 2) * Math.sin(a)}%` }}
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
            );
          })}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="max-w-[44%] text-[12px] leading-tight text-sim-sub">{name}の月額</span>
            <span className="mt-1 text-sim-ink">
              <span className="text-[20px] font-bold">{num(shown)}</span>
              <span className="ml-0.5 text-[12px]">円</span>
            </span>
          </div>
        </div>
      )}
      <ul className={segs.length >= 2 ? "mt-3" : ""}>
        {rows.map((r) => {
          const plus = r.yen > 0;
          const on = plus && r.label === onLabel && segs.length >= 2;
          return (
            <li key={r.label}>
              <button
                type="button"
                disabled={!plus || segs.length < 2}
                onClick={() => setPick(r.label)}
                className={`flex min-h-11 w-full items-center gap-3 text-left enabled:active:bg-sim-seg/60 ${TAP}`}
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${plus ? (on ? "bg-sim-accent" : "bg-sim-seg ring-1 ring-sim-sub/30") : "border border-dashed border-sim-sub"}`}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 text-[15px] text-sim-ink">{r.label}</span>
                <span className={`shrink-0 ${r.yen < 0 ? "text-sim-down" : "text-sim-ink"}`}>
                  <span className="text-[15px] font-bold">
                    {r.yen < 0 ? "−" : ""}
                    {num(r.yen)}
                  </span>
                  <span className="ml-0.5 text-[12px]">円</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CondSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50">
        <button type="button" aria-label="閉じる" onClick={onClose} className="absolute inset-0 bg-sim-sub/40 [-webkit-tap-highlight-color:transparent]" />
        <section
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="gurupo-sheet-rise absolute inset-x-0 bottom-0 mx-auto max-h-[85dvh] max-w-xl overflow-y-auto rounded-t-sheet bg-sim-bg px-4 pt-2 pb-[max(env(safe-area-inset-bottom),16px)] text-sim-ink"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-sim-sub" aria-hidden="true" />
            <h2 className="flex-1 text-[16px] font-semibold">{title}</h2>
            <button type="button" aria-label="閉じる" onClick={onClose} className={`flex h-11 w-11 items-center justify-center rounded-full active:bg-sim-seg ${TAP}`}>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="pb-2">{children}</div>
          <button
            type="button"
            onClick={onClose}
            className={`mt-2 min-h-12 w-full rounded-full bg-sim-accent text-[15px] font-semibold text-sim-ink motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] [-webkit-tap-highlight-color:transparent]`}
          >
            決める
          </button>
        </section>
      </div>
    </ModalPortal>
  );
}

/** 条件の行の印（名前から選ぶ） */
export function condIcon(label: string): LucideIcon {
  if (/エリア/.test(label)) return MapPin;
  if (/会社|プラン|今の契約|いまの契約/.test(label)) return Receipt;
  if (/契約|kVA|アンペア/.test(label)) return Gauge;
  if (/動力/.test(label)) return Factory;
  if (/季節/.test(label)) return Sun;
  if (/燃料|調整/.test(label)) return Flame;
  if (/値引|割引/.test(label)) return BadgePercent;
  if (/請求|料金|金額|円/.test(label)) return CircleDollarSign;
  if (/使用量|kWh/.test(label)) return Zap;
  if (/日|月/.test(label)) return CalendarDays;
  return SlidersHorizontal;
}

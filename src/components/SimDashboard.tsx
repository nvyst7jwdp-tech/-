// 試算タブの見た目（利用者が画像で決めた形）：期間の札・くらべる商材のカード・変えたときの額・月ごとの階段のグラフ・条件（つまみ・行・スイッチ）・内訳のドーナツ・お店に見せる。
// 金額はどれも今の計算（simCalc・simElectric）の結果だけを出す。ここで新しい数字は作らない。
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BadgePercent,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  CalendarDays,
  Factory,
  Flame,
  Gauge,
  Leaf,
  MapPin,
  Monitor,
  Plug,
  Receipt,
  SlidersHorizontal,
  Sun,
  TriangleAlert,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useCountUp } from "../hooks/useCountUp";
import { SIM_PERIODS, SIM_PERIOD_KEY, donutSegments, periodAmount, periodOf, type SimPeriod } from "../lib/simChart";
import { compareRows } from "../lib/simShop";
import { STALE_MESSAGE, oldestDate } from "../lib/priceStaleness";
import { SimCenterDialog, SimPickDialog, SimSlider, SimSwitchRow, type CondRow } from "./SimControls";
import { SimShopView, todayJa, type ShopShare } from "./SimShopView";
import { StairChart } from "./SimStairChart";
import { StaleBadge } from "./StaleBadge";
import { TAP, dateJa, yen, type CardData } from "./SimParts";

export type { CondRow };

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
  current,
  items,
  conditions,
  conditionNote,
  share,
  checkedDates,
  more,
}: {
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
  const [openKey, setOpenKey] = useState<string | null>(null);
  const openCond = conditions.find((r) => r.key === openKey);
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

  // カードの並べ方：スマホは横にすべらせる、iPad縦は4列（5つ以上は横にすべらせる）、iPad横・PCは左の列に2列
  const total = items.length + 1;
  const cardMode: "scroll" | "grid4" | "grid2" = layout === "wide" ? "grid2" : layout === "tablet" && total <= 4 ? "grid4" : "scroll";
  const cards = (
    <CompareCards
      mode={cardMode}
      wideCard={layout === "tablet"}
      current={current}
      items={items}
      selectedKey={selected?.key}
      focusKey={focusKey}
      canCompare={canCompare}
      onPick={setPickedKey}
      onCurrent={conditions.some((r) => r.key === "current" && r.kind !== "slider" && r.kind !== "toggle") ? () => setOpenKey("current") : undefined}
    />
  );
  const stale = (selected?.stale || current.stale) && <StaleBadge className="mt-2" />;

  const hero = <Hero key={`${period}:${selected?.key}`} name={selected?.name} diff={diff} months={p.months} label={p.label} canCompare={canCompare} />;
  const chart = <StairChart key={`${period}:${selected?.key}`} diff={diff ?? 0} chartMonths={p.chartMonths} />;

  const donut = selected ? (
    <section aria-label={`${selected.name}の内訳`} key={selected.key} className="gurupo-sim-fade">
      <h2 className={`${SECTION_TITLE} mb-2`}>{selected.name}の内訳</h2>
      <Breakdown name={selected.name} monthly={selected.monthly} rows={selected.breakdown ?? []} big={layout !== "phone"} />
    </section>
  ) : null;

  const detail = (
    <section aria-label="選んだ商材のくわしいこと">
      <h2 className={`${SECTION_TITLE} mb-1`}>選んだ商材のくわしいこと</h2>
      {selected ? <ProductDetail key={selected.key} c={selected} canCompare={canCompare} /> : <p className="text-[12px] text-sim-sub">比べられる商材がありません</p>}
      {(current.warnings?.length ?? 0) > 0 && (
        <div className="mt-2">
          <Warnings items={current.warnings!} />
        </div>
      )}
    </section>
  );

  const conds = (
    <section aria-label="条件">
      <h2 className={`${SECTION_TITLE} mb-1`}>条件{conditions.some((r) => r.kind === "slider") ? "（つまみを横に動かす）" : ""}</h2>
      <ul>
        {conditions.map((r) => (
          <li key={r.key}>
            {r.kind === "slider" ? (
              <SimSlider label={r.label} unit={r.unit} value={r.value} min={r.min} max={r.max} step={r.step} help={r.help} onChange={r.onChange} />
            ) : r.kind === "toggle" ? (
              <SimSwitchRow label={r.label} icon={r.icon} on={r.on} disabled={r.disabled} help={r.help} onChange={r.onChange} />
            ) : (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setOpenKey(r.key)}
                className={`flex min-h-[60px] w-full items-center gap-3 py-2 text-left active:bg-sim-seg/60 ${TAP}`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sim-seg text-sim-ink" aria-hidden="true">
                  <r.icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="max-w-[45%] shrink-0 text-[15px] text-sim-ink">{r.label}</span>
                <span className="min-w-0 flex-1 text-right text-[15px] leading-snug font-semibold break-words text-sim-ink">{r.value}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-sim-sub" aria-hidden="true" />
              </button>
            )}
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
        <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] divide-x divide-sim-line">
          <div className="space-y-4 pt-4 pb-6">
            <div className={pad}>
              {cards}
              {stale}
            </div>
            <div className={pad}>{hero}</div>
            {chart}
          </div>
          <div className={`py-4 ${pad}`}>{conds}</div>
          <div className={`space-y-5 py-4 ${pad}`}>
            {donut}
            {detail}
            {action}
            {notes}
          </div>
        </div>
      </>
    );
  } else if (layout === "tablet") {
    body = (
      <>
        {tabs}
        <div className="pt-4">
          {cards}
          {stale && <div className={pad}>{stale}</div>}
        </div>
        <div className={`pt-5 ${pad}`}>{hero}</div>
        <div className="mt-3">{chart}</div>
        <div className={`mt-5 grid grid-cols-2 gap-8 pb-6 ${pad}`}>
          <div>{conds}</div>
          <div className="space-y-5">
            {donut}
            {detail}
            {action}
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
          <div className={`space-y-5 pt-3 ${pad}`}>
            {donut}
            {detail}
          </div>
        </div>
        <div className="space-y-5 py-3">
          <div>
            {cards}
            {stale && <div className={pad}>{stale}</div>}
          </div>
          <div className={`space-y-6 ${pad}`}>
            {conds}
            {action}
            {notes}
          </div>
        </div>
      </div>
    );
  } else {
    body = (
      <div className="pb-6">
        {tabs}
        <div className="pt-3">
          {cards}
          {stale && <div className={pad}>{stale}</div>}
        </div>
        <div className={`pt-5 ${pad}`}>{hero}</div>
        <div className="mt-3">{chart}</div>
        <div className={`mt-6 space-y-7 ${pad}`}>
          {conds}
          {donut}
          {detail}
          {action}
          {notes}
        </div>
      </div>
    );
  }

  return (
    <>
      {body}
      {openCond?.kind === "pick" && <SimPickDialog key={openCond.key} row={openCond} onClose={() => setOpenKey(null)} />}
      {openCond?.kind === "custom" && openCond.dialog(() => setOpenKey(null))}
      {openCond?.kind === "field" && (
        <SimCenterDialog title={openCond.label} onClose={() => setOpenKey(null)} onDecide={() => setOpenKey(null)}>
          <div className="pt-1">{openCond.field}</div>
        </SimCenterDialog>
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
            table: compareRows(current.breakdown, selected.breakdown),
            conditions: share.conditions,
            asOf: todayJa(),
          }}
        />
      )}
    </>
  );
}

/** くらべる商材をえらぶ：左端に「いまの契約」（押すと今の契約を選ぶ・入れる画面）、その右に商材のカード */
function CompareCards({
  mode,
  wideCard,
  current,
  items,
  selectedKey,
  focusKey,
  canCompare,
  onPick,
  onCurrent,
}: {
  mode: "scroll" | "grid4" | "grid2";
  wideCard: boolean;
  current: CardData;
  items: CardData[];
  selectedKey?: string;
  focusKey?: string;
  canCompare: boolean;
  onPick: (key: string) => void;
  /** 「いまの契約」のカードを押したとき（今の契約を選ぶ・入れる画面を開く） */
  onCurrent?: () => void;
}) {
  const scroll = mode === "scroll";
  // 選んでいるカード（はじめの「この条件で最安」・研修カンペの「試算する」から来た商材）を、横の並びの見える所まで動かす。
  // 自分で押して選んだときは動かさない
  const box = useRef<HTMLDivElement | null>(null);
  const selectedEl = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const el = selectedEl.current;
    const wrap = box.current;
    if (!el || !wrap || wrap.scrollWidth <= wrap.clientWidth) return;
    // 見えていないときだけ動かす。カードの頭で止まる並びなので、選んだカードが入るいちばん左のカードの頭に合わせる（「いまの契約」をなるべく残す）
    const fits = (start: number) => el.offsetLeft >= start && el.offsetLeft + el.offsetWidth <= start + wrap.clientWidth;
    if (fits(wrap.scrollLeft)) return;
    for (const c of Array.from(wrap.children) as HTMLElement[]) {
      const start = Math.max(0, c.offsetLeft - 16);
      if (fits(start)) {
        wrap.scrollLeft = start;
        break;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, scroll]);
  const size = scroll ? `shrink-0 snap-start ${wideCard ? "w-[186px]" : "w-[138px]"}` : "min-w-0";
  const base = `relative flex min-h-[136px] flex-col rounded-[18px] border-2 px-3 pt-2.5 pb-3 text-left ${size}`;
  return (
    <section aria-label="くらべる商材をえらぶ">
      <div className={`mb-1.5 flex items-baseline justify-between ${scroll ? "px-4" : mode === "grid4" ? "px-4" : ""}`}>
        <h2 className={SECTION_TITLE}>くらべる商材をえらぶ</h2>
        {scroll && <span className="text-[12px] text-sim-sub">横にスライド ›</span>}
      </div>
      <div
        ref={box}
        className={
          scroll
            ? "relative flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            : mode === "grid4"
              ? "grid grid-cols-4 gap-2.5 px-4"
              : "grid grid-cols-2 gap-2.5"
        }
      >
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`いまの契約：${current.name}。押して変える`}
          disabled={!onCurrent}
          onClick={onCurrent}
          className={`${base} ${TAP} ${current.unset ? "border-dashed border-sim-accent bg-sim-accent-soft/40" : "border-transparent bg-sim-seg/60"} enabled:active:bg-sim-seg`}
        >
          <span className="flex h-4 w-full items-center justify-between gap-1 text-[11px] leading-4 font-semibold text-sim-sub">
            <span>いまの契約</span>
            {onCurrent && (
              <span className="flex items-center text-sim-ink">
                {current.unset ? "えらぶ" : "変える"}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            )}
          </span>
          <span className="mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold break-words text-sim-ink">{current.name}</span>
          {current.sub && <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug break-words text-sim-sub">{current.sub}</span>}
          <span className="mt-auto pt-2 text-sim-ink">
            <span className="text-[19px] leading-none font-bold">{num(current.monthly)}</span>
            <span className="ml-0.5 text-[12px] font-semibold">円</span>
          </span>
          <span className="mt-1 text-[12px] leading-4 font-semibold text-sim-sub">月の料金</span>
        </button>
        {items.map((c) => {
          const on = c.key === selectedKey;
          const d = c.diff;
          return (
            <button
              key={c.key}
              ref={on ? selectedEl : undefined}
              type="button"
              aria-pressed={on}
              disabled={!!c.unavailable}
              onClick={() => onPick(c.key)}
              className={`${base} ${TAP} ${on ? "border-sim-accent bg-sim-accent-soft/40" : "border-sim-line bg-sim-bg enabled:active:bg-sim-seg/60"}`}
            >
              <span className="h-4 pr-6 text-[11px] leading-4 font-semibold text-sim-down">{c.best && !c.unavailable ? "この条件で最安" : ""}</span>
              {on && (
                <span className="absolute top-2 right-2 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-sim-accent text-white" aria-hidden="true">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              )}
              <span className={`mt-0.5 line-clamp-2 text-[15px] leading-snug font-bold break-words ${c.unavailable ? "text-sim-sub" : "text-sim-ink"}`}>{c.name}</span>
              {c.unavailable ? (
                <span className="mt-1 line-clamp-4 text-[11px] leading-snug break-words text-sim-sub">{c.unavailable}</span>
              ) : (
                <>
                  {c.sub && <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug break-words text-sim-sub">{c.sub}</span>}
                  <span className="mt-auto pt-2 text-sim-ink">
                    <span className="text-[19px] leading-none font-bold">{num(c.monthly)}</span>
                    <span className="ml-0.5 text-[12px] font-semibold">円</span>
                  </span>
                  <span className={`mt-1 min-h-4 text-[12px] leading-4 font-bold ${d !== null && d < 0 ? "text-sim-up" : "text-sim-down"}`}>
                    {!canCompare || d === null ? "" : d === 0 ? "いまと同じ" : `月 ${num(d)} 円 ${d > 0 ? "安い" : "高い"}`}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** 選んだ商材のくわしいこと（プランの説明・初期費用と回収・注意・プランの選び方・くわしい内訳と出典） */
function ProductDetail({ c, canCompare }: { c: CardData; canCompare: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="gurupo-sim-fade space-y-1.5 text-[12px] text-sim-sub">
      <p className="text-[14px] font-semibold text-sim-ink">{c.name}</p>
      {c.sub && <p className="leading-snug">{c.sub}</p>}
      {canCompare && c.diff !== null && (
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

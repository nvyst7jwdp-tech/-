import { useEffect, useMemo, useRef, useState } from "react";
import { PRODUCT_MASTER } from "../data/productMaster";
import { categoryOf, SIM_CATEGORIES, SIM_CATEGORY_GROUPS, SIM_CATEGORY_PRODUCT_IDS } from "../data/simCategories";
import SimElectric, { ELEC_DEFAULT, type ElecState } from "./SimElectric";
import SimGeneric, { GEN_DEFAULT, type GenState } from "./SimGeneric";
import { TAP } from "./SimParts";

const STORE_KEY = "gurupo_sim_compare_v1";

interface Saved {
  cat: string;
  elec: ElecState;
  gen: Record<string, GenState>;
}

function load(): Saved {
  const base: Saved = { cat: "electric", elec: ELEC_DEFAULT, gen: {} };
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    if (!raw) return base;
    const v = JSON.parse(raw) as Partial<Saved>;
    return {
      cat: SIM_CATEGORIES.some((c) => c.id === v.cat) ? v.cat! : base.cat,
      elec: { ...ELEC_DEFAULT, ...(v.elec ?? {}) },
      gen: v.gen ?? {},
    };
  } catch {
    return base;
  }
}

/**
 * シミュレーションタブ「今の料金と比べる」：種類の切り替えの下に、期間の札・変えたときの額・グラフ・商材の行・
 * くらべる商材のカード・条件（つまみ・行・スイッチ）・内訳のドーナツを並べる（SimDashboard。利用者が画像で決めた形）。
 * 入れた条件は種類を切り替えても消えない（端末の今のタブの間だけ覚える）。
 */
export default function SimScreen({ openRequest }: { openRequest?: { id: string; n: number } | null }) {
  const [saved, setSaved] = useState<Saved>(load);
  const [focusId, setFocusId] = useState<string | undefined>();
  const [handled, setHandled] = useState(0);
  useEffect(() => {
    if (!openRequest || openRequest.n === handled) return;
    setHandled(openRequest.n);
    const c = categoryOf(openRequest.id);
    if (c) {
      setSaved((s) => ({ ...s, cat: c.id }));
      setFocusId(openRequest.id);
    }
  }, [openRequest, handled]);
  // つまみを動かしている間は毎回は書かず、指を離して少ししてから今までと同じ場所へ保存する（画面を離れるときはすぐ）
  const latest = useRef(saved);
  latest.current = saved;
  const write = useRef(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(latest.current));
    } catch {
      /* 保存できなくても試算はできる */
    }
  }).current;
  useEffect(() => {
    const id = window.setTimeout(write, 250);
    return () => window.clearTimeout(id);
  }, [saved, write]);
  useEffect(() => {
    window.addEventListener("pagehide", write);
    return () => {
      window.removeEventListener("pagehide", write);
      write();
    };
  }, [write]);

  const cat = SIM_CATEGORIES.find((c) => c.id === saved.cat) ?? SIM_CATEGORIES[0];
  const notAvailable = useMemo(() => PRODUCT_MASTER.filter((p) => !SIM_CATEGORY_PRODUCT_IDS.includes(p.id)), []);

  return (
    <div className="-mx-3 -mt-2 -mb-4 min-h-full bg-sim-bg pb-4 text-sim-ink">
      <h1 className="sr-only">試算（今の料金と比べる）</h1>
      <nav aria-label="商材の種類" className="overflow-x-auto px-4 pt-1">
        <div className="flex w-max gap-5">
          {SIM_CATEGORY_GROUPS.map((g) => (
            <div key={g.field} role="group" aria-label={g.field} className="shrink-0">
              <p className="pt-1 text-[11px] text-sim-sub">{g.field}</p>
              <div className="flex gap-1">
                {g.categories.map((c) => {
                  const on = c.id === cat.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      ref={on ? (el) => el?.scrollIntoView({ block: "nearest", inline: "center" }) : undefined}
                      onClick={() => {
                        setSaved((s) => ({ ...s, cat: c.id }));
                        setFocusId(undefined);
                      }}
                      className={`relative min-h-11 shrink-0 px-2 text-[14px] ${TAP} ${on ? "font-semibold text-sim-ink" : "text-sim-sub active:bg-sim-seg/60"}`}
                    >
                      {c.label}
                      {on && <span className="absolute inset-x-2 bottom-1 h-[2px] bg-sim-accent" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div key={cat.id} className="gurupo-sim-fade">
      {cat.kind === "electric" ? (
        <SimElectric state={saved.elec} onChange={(elec) => setSaved((s) => ({ ...s, elec }))} focusId={focusId} />
      ) : (
        <SimGeneric
          key={cat.id}
          category={cat}
          state={saved.gen[cat.id] ?? GEN_DEFAULT}
          onChange={(g) => setSaved((s) => ({ ...s, gen: { ...s.gen, [cat.id]: g } }))}
          focusId={focusId}
        />
      )}
      </div>

      {notAvailable.length > 0 && (
        <details className="mx-4 border-t border-sim-line pt-1">
          <summary className="flex min-h-11 cursor-pointer items-center text-[13px] text-sim-sub">試算できない商材（{notAvailable.length}）</summary>
          <p className="mt-1 text-[12px] leading-relaxed text-sim-sub">
            料金が見積もりで決まるもの・公式に金額が出ていないもの・今の料金と比べる形ではないもの（デリバリー・紹介など）は、試算に入れていません。
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-sim-ink">{notAvailable.map((p) => p.name).join("・")}</p>
        </details>
      )}
    </div>
  );
}

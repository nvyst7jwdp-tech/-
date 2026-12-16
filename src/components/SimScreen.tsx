import { useEffect, useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { PRODUCT_MASTER } from "../data/productMaster";
import { categoryOf, SIM_CATEGORIES, SIM_CATEGORY_GROUPS, SIM_CATEGORY_PRODUCT_IDS } from "../data/simCategories";
import SimElectric, { ELEC_DEFAULT, type ElecState } from "./SimElectric";
import SimGeneric, { GEN_DEFAULT, type GenState } from "./SimGeneric";
import { TAP } from "./SimParts";
import { QDecor, Q_CARD, qPill } from "./QDecor";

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
 * シミュレーションタブ「今の料金と比べる」：上の条件カード1つに入れた条件で、
 * 今の契約と同じ種類の商材を横並び（スマホは横スワイプ）で比べる。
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
  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(saved));
    } catch {
      /* 保存できなくても試算はできる */
    }
  }, [saved]);

  const cat = SIM_CATEGORIES.find((c) => c.id === saved.cat) ?? SIM_CATEGORIES[0];
  const notAvailable = useMemo(() => PRODUCT_MASTER.filter((p) => !SIM_CATEGORY_PRODUCT_IDS.includes(p.id)), []);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-3 pb-6">
      <header className={`${Q_CARD} p-4 md:p-5`}>
        <QDecor tone="main" icon={Calculator} />
        <span className={qPill("main")}>シミュレーション</span>
        <h1 className="mt-2 text-[20px] font-semibold text-ink md:text-[22px]">今の料金と比べる</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-sub">条件を1回入れると、今の契約と同じ種類の商材を同じ条件で並べて比べます。</p>
      </header>

      <nav aria-label="商材の種類" className="-mx-3 overflow-x-auto px-3">
        <div className="flex w-max gap-4 pb-0.5">
          {SIM_CATEGORY_GROUPS.map((g) => (
            <div key={g.field} role="group" aria-label={g.field} className="shrink-0">
              <p className="mb-1 px-1 text-[11px] text-sub">{g.field}</p>
              <div className="flex gap-2">
                {g.categories.map((c) => {
                  const on = c.id === cat.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setSaved((s) => ({ ...s, cat: c.id }));
                        setFocusId(undefined);
                      }}
                      className={`min-h-11 shrink-0 rounded-full border px-4 text-[14px] ${TAP} ${
                        on ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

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

      {notAvailable.length > 0 && (
        <details className="rounded-card bg-surface px-4 py-3 shadow-card">
          <summary className="flex min-h-11 cursor-pointer items-center text-[13px] text-sub">試算できない商材（{notAvailable.length}）</summary>
          <p className="mt-1 text-[12px] leading-relaxed text-sub">
            料金が見積もりで決まるもの・公式に金額が出ていないもの・今の料金と比べる形ではないもの（デリバリー・紹介など）は、試算に入れていません。
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-ink">{notAvailable.map((p) => p.name).join("・")}</p>
        </details>
      )}
    </div>
  );
}

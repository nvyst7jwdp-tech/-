import { useEffect, useMemo, useState } from "react";
import { Calculator, Check, ChevronRight, ExternalLink, Minus, Plus, X } from "lucide-react";
import { PRODUCT_GENRES, PRODUCT_MASTER } from "../data/productMaster";
import { TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";
import { materialDomain } from "../data/brandIcons";
import { SIM_PRODUCT_IDS, useSimModel } from "../data/simModels";
import type { SimLine, SimModel } from "../data/simTypes";
import { inputDefaults, latestSimDate, simulate } from "../lib/simCalc";
import { BrandIcon } from "./BrandIcon";
import { GENRE_ICON } from "./TrainingFun";
import { ModalPortal } from "./ModalPortal";
import { QDecor, Q_CARD, qPill } from "./QDecor";

const TAP =
  "transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const yen = (n: number) => `${Math.abs(Math.round(n)).toLocaleString("ja-JP")}円`;
const dateJa = (d: string) => d.replace(/-/g, "/");

function GenreBubble({ genre }: { genre: string }) {
  const Icon = GENRE_ICON[genre as keyof typeof GENRE_ICON] ?? Calculator;
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-main/10 text-main" aria-hidden="true">
      <Icon className="h-5 w-5" strokeWidth={1.9} />
    </span>
  );
}

function ProductMark({ id, genre, size = 40 }: { id: string; genre: string; size?: number }) {
  const m = TRAINING_MATERIALS_BY_ID[id];
  return <BrandIcon domain={m ? materialDomain(m) : undefined} size={size} fallback={<GenreBubble genre={genre} />} />;
}

/**
 * シミュレーションタブ（利用者が C 案を選んだ）：商材の一覧から選ぶと、下から試算の画面が出る。
 * お店の今の月の料金と、公式で確かめた料金で計算した「替えたあとの月の料金」を比べる。
 */
export default function SimScreen({ openRequest }: { openRequest?: { id: string; n: number } | null }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [handled, setHandled] = useState(0);
  useEffect(() => {
    if (!openRequest || openRequest.n === handled) return;
    setHandled(openRequest.n);
    if (SIM_PRODUCT_IDS.includes(openRequest.id)) setOpenId(openRequest.id);
  }, [openRequest, handled]);

  const groups = useMemo(() => {
    const have = new Set(SIM_PRODUCT_IDS);
    return PRODUCT_GENRES.map((g) => ({ genre: g, items: PRODUCT_MASTER.filter((p) => p.genre === g && have.has(p.id)) })).filter(
      (g) => g.items.length > 0,
    );
  }, []);
  const notAvailable = useMemo(() => PRODUCT_MASTER.filter((p) => !SIM_PRODUCT_IDS.includes(p.id)), []);
  const open = openId ? PRODUCT_MASTER.find((p) => p.id === openId) : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 pb-6">
      <header className={`${Q_CARD} p-4 md:p-5`}>
        <QDecor tone="main" icon={Calculator} />
        <span className={qPill("main")}>シミュレーション</span>
        <h1 className="mt-2 text-[20px] font-semibold text-ink md:text-[22px]">今の料金と比べる</h1>
        <p className="mt-1 text-[13px] leading-relaxed text-sub">
          商材を選んで、お店の今の月の料金を入れると、替えたときの月・年の差が出ます。金額は公式で確かめた料金だけで計算します。
        </p>
      </header>

      {groups.length === 0 ? (
        <p className="rounded-card bg-surface p-6 text-center text-sm text-sub shadow-card">試算できる商材はまだありません。</p>
      ) : (
        groups.map((g) => (
          <section key={g.genre} aria-label={g.genre}>
            <h2 className="mb-1.5 px-1 text-[13px] text-sub">{g.genre}</h2>
            <ul className="grid divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card md:grid-cols-2 md:divide-y-0">
              {g.items.map((p) => (
                <li key={p.id} className="min-w-0 md:border-b md:border-line md:odd:border-r">
                  <button
                    type="button"
                    onClick={() => setOpenId(p.id)}
                    className={`flex min-h-[64px] w-full items-center gap-3 px-3.5 py-2.5 text-left active:bg-surface-2 ${TAP}`}
                  >
                    <ProductMark id={p.id} genre={p.genre} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{p.name}</span>
                      <span className="block truncate text-[11px] text-sub">今の料金と比べる</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {notAvailable.length > 0 && (
        <details className="rounded-card bg-surface px-4 py-3 shadow-card">
          <summary className={`flex min-h-11 cursor-pointer items-center text-[13px] text-sub ${TAP}`}>
            試算できない商材（{notAvailable.length}）
          </summary>
          <p className="mt-1 text-[12px] leading-relaxed text-sub">
            料金が見積もりで決まるもの・公式に金額が出ていないもの・今の料金と比べる形ではないもの（デリバリー・紹介など）は、試算に入れていません。
          </p>
          <p className="mt-2 text-[12px] leading-relaxed text-ink">{notAvailable.map((p) => p.name).join("・")}</p>
        </details>
      )}

      {open && <SimSheet key={open.id} productId={open.id} name={open.name} genre={open.genre} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function SimSheet({ productId, name, genre, onClose }: { productId: string; name: string; genre: string; onClose: () => void }) {
  const model = useSimModel(productId);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`${name}で試算`}
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface shadow-raised md:max-w-3xl lg:max-w-5xl"
      >
        <div className="shrink-0 border-b border-line px-4 pt-2 pb-2">
          <div className="mx-auto mb-1 h-1.5 w-12 rounded-full bg-line-strong/60" />
          <div className="flex items-center gap-3">
            <ProductMark id={productId} genre={genre} size={36} />
            <h2 className="min-w-0 flex-1 truncate text-[16px] font-semibold text-ink">{name}で試算</h2>
            <button type="button" onClick={onClose} aria-label="閉じる" className={`flex h-11 w-11 items-center justify-center rounded-full active:bg-surface-2 ${TAP}`}>
              <X className="h-5 w-5 text-sub" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]">
          {model === null ? (
            <p className="py-10 text-center text-sm text-sub">読み込み中…</p>
          ) : model === undefined ? (
            <p className="py-10 text-center text-sm text-sub">この商材の試算は読み込めませんでした。</p>
          ) : (
            <SimBody model={model} />
          )}
        </div>
      </section>
    </ModalPortal>
  );
}

function Stepper({
  label,
  unit,
  value,
  min,
  max,
  step,
  help,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  help?: string;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className="py-2.5">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 text-[14px] text-ink">{label}</span>
        <button
          type="button"
          aria-label={`${label}を減らす`}
          onClick={() => onChange(clamp(value - step))}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface active:bg-surface-2 ${TAP}`}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <label className="flex h-11 w-[7.5rem] shrink-0 items-center gap-1 rounded-control border border-line bg-surface px-2 focus-within:border-main">
          <input
            type="number"
            inputMode="decimal"
            value={Number.isFinite(value) ? value : 0}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
            aria-label={label}
            className="min-w-0 flex-1 bg-transparent text-right text-[16px] text-ink outline-none"
          />
          <span className="shrink-0 text-[12px] text-sub">{unit}</span>
        </label>
        <button
          type="button"
          aria-label={`${label}を増やす`}
          onClick={() => onChange(clamp(value + step))}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface active:bg-surface-2 ${TAP}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {help && <p className="mt-1 text-[12px] leading-relaxed text-sub">{help}</p>}
    </div>
  );
}

function SimBody({ model }: { model: SimModel }) {
  const [planId, setPlanId] = useState(model.plans[0].id);
  const [current, setCurrent] = useState(model.currentDefault);
  const [values, setValues] = useState<Record<string, number>>(() => inputDefaults(model));
  const [enabled, setEnabled] = useState<Set<string>>(new Set());
  const plan = model.plans.find((p) => p.id === planId) ?? model.plans[0];
  const r = simulate(model, plan.id, current, values, enabled);
  const options = plan.lines.filter((l): l is Extract<SimLine, { kind: "discount" }> => l.kind === "discount" && !!l.optional);
  const srcNo = new Map(model.sources.map((s, i) => [s.id, i + 1]));
  const refs = (ids: string[]) => (
    <span className="ml-1 text-[11px] text-sub">{ids.map((id) => `［${srcNo.get(id) ?? "?"}］`).join("")}</span>
  );
  const max = Math.max(current, r.monthly, 1);
  const down = r.diff > 0;
  const same = r.diff === 0;
  const linesById = new Map(plan.lines.map((l) => [l.label, l]));

  return (
    <div className="grid gap-x-8 lg:grid-cols-2">
      {/* 入れるところ */}
      <div>
        {model.plans.length > 1 && (
          <fieldset className="mb-2">
            <legend className="mb-1.5 text-[13px] text-sub">{model.planLabel}</legend>
            <div className="flex flex-wrap gap-2">
              {model.plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === plan.id}
                  onClick={() => setPlanId(p.id)}
                  className={`min-h-11 rounded-full border px-3.5 text-[13px] ${TAP} ${
                    p.id === plan.id ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface text-ink active:bg-surface-2"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            {plan.note && <p className="mt-1.5 text-[12px] leading-relaxed text-sub">{plan.note}</p>}
          </fieldset>
        )}
        <div className="divide-y divide-line border-y border-line">
          <Stepper
            label={model.currentLabel}
            unit="円"
            value={current}
            min={0}
            max={10_000_000}
            step={100}
            help={model.currentHelp}
            onChange={setCurrent}
          />
          {model.inputs.map((i) => (
            <Stepper
              key={i.id}
              label={i.label}
              unit={i.unit}
              value={values[i.id] ?? i.default}
              min={i.min}
              max={i.max}
              step={i.step}
              help={i.help}
              onChange={(v) => setValues((prev) => ({ ...prev, [i.id]: v }))}
            />
          ))}
        </div>
        {options.length > 0 && (
          <div className="mt-3">
            <p className="mb-1 text-[13px] text-sub">当てはまる割引</p>
            <ul className="divide-y divide-line border-y border-line">
              {options.map((l) => {
                const on = enabled.has(l.label);
                return (
                  <li key={l.label}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setEnabled((prev) => {
                          const next = new Set(prev);
                          if (next.has(l.label)) next.delete(l.label);
                          else next.add(l.label);
                          return next;
                        })
                      }
                      className={`flex min-h-12 w-full items-center gap-3 py-2 text-left active:bg-surface-2 ${TAP}`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${on ? "border-main bg-main text-white" : "border-line-strong bg-surface"}`}
                        aria-hidden="true"
                      >
                        {on && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] text-ink">
                          {l.label}（月 {yen(l.yen)} 引き）
                        </span>
                        {l.condition && <span className="block text-[12px] text-sub">{l.condition}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* 結果 */}
      <div className="mt-4 lg:mt-0">
        <div className="rounded-card bg-surface-2/60 px-4 py-4">
          <p className="text-[13px] text-sub">替えたときの月の差（目安）</p>
          <p className={`mt-1 text-[30px] font-semibold leading-tight ${down ? "text-main-text" : "text-ink"}`}>
            {same ? "同じ" : `${yen(r.diff)} ${down ? "下がる" : "上がる"}`}
          </p>
          {!same && (
            <p className="mt-0.5 text-[14px] text-ink">
              年にすると {yen(r.yearly)} {down ? "下がる" : "上がる"}
            </p>
          )}
          <div className="mt-3 space-y-2" aria-hidden="true">
            {[
              { label: "今", v: current, cls: "bg-line-strong" },
              { label: "替えたら", v: r.monthly, cls: "bg-main" },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-2 text-[12px]">
                <span className="w-14 shrink-0 text-sub">{b.label}</span>
                <span className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-line/50">
                  <span className={`block h-full rounded-full ${b.cls}`} style={{ width: `${Math.max(2, (b.v / max) * 100)}%` }} />
                </span>
                <span className="w-24 shrink-0 text-right text-ink">{yen(b.v)}</span>
              </div>
            ))}
          </div>
        </div>

        <h3 className="mt-4 text-[13px] text-sub">替えたあとの月の料金の内訳（{plan.name}）</h3>
        <dl className="mt-1 divide-y divide-line border-y border-line text-[14px]">
          {r.rows.map((row) => {
            const line = linesById.get(row.label);
            return (
              <div key={row.label} className="flex items-baseline gap-2 py-2">
                <dt className="min-w-0 flex-1 text-ink">
                  {row.label}
                  {row.detail && <span className="ml-1 text-[12px] text-sub">（{row.detail}）</span>}
                  {line && refs(line.sourceIds)}
                </dt>
                <dd className="shrink-0 text-ink">
                  {row.minus ? "−" : ""}
                  {yen(row.yen)}
                </dd>
              </div>
            );
          })}
          <div className="flex items-baseline gap-2 py-2 font-semibold">
            <dt className="flex-1 text-ink">合計（月）</dt>
            <dd className="text-ink">{yen(r.monthly)}</dd>
          </div>
        </dl>

        {(plan.initial?.length ?? 0) > 0 && (
          <>
            <h3 className="mt-4 text-[13px] text-sub">始めるときにかかるもの</h3>
            <dl className="mt-1 divide-y divide-line border-y border-line text-[14px]">
              {plan.initial!.map((x) => (
                <div key={x.label} className="py-2">
                  <div className="flex items-baseline gap-2">
                    <dt className="min-w-0 flex-1 text-ink">
                      {x.label}
                      {refs(x.sourceIds)}
                    </dt>
                    <dd className="shrink-0 text-ink">{yen(x.yen)}</dd>
                  </div>
                  {x.note && <p className="mt-0.5 text-[12px] text-sub">{x.note}</p>}
                </div>
              ))}
            </dl>
            {r.paybackMonths !== null && (
              <p className="mt-1.5 text-[13px] text-ink">月の差で、約{r.paybackMonths}か月で取り戻せる計算です。</p>
            )}
          </>
        )}

        <p className="mt-4 text-[12px] leading-relaxed text-sub">
          確認日：{dateJa(latestSimDate(model))}。金額は確認日時点の公式の料金（税込）です。商談前に公式ページで最新を確認してください。
        </p>

        <h3 className="mt-4 text-[13px] text-sub">試算の前提</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-ink">
          {model.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        {model.excluded.length > 0 && (
          <>
            <h3 className="mt-3 text-[13px] text-sub">試算に入れていないもの</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-ink">
              {model.excluded.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </>
        )}
        <h3 className="mt-3 text-[13px] text-sub">出典</h3>
        <ol className="mt-1 divide-y divide-line border-y border-line text-[13px]">
          {model.sources.map((s, i) => (
            <li key={s.id}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex min-h-11 items-center gap-2 py-2 text-ink active:bg-surface-2 ${TAP}`}
              >
                <span className="shrink-0 text-sub">［{i + 1}］</span>
                <span className="min-w-0 flex-1">
                  {s.label}
                  <span className="ml-1 text-[11px] text-sub">確認日 {dateJa(s.checkedDate)}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sub" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

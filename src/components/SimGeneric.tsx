// 試算タブの電気以外：条件カード（今の料金と共通の入力）1つで、同じ種類の商材を並べて比べる
import { Check } from "lucide-react";
import { PRODUCT_MASTER } from "../data/productMaster";
import { useSimModels } from "../data/simModels";
import type { SimCategory } from "../data/simCategories";
import type { SimInput, SimLine, SimModel } from "../data/simTypes";
import { simulate } from "../lib/simCalc";
import { Notes, NumberStepper, SelectField, SourceList, hasStaleDate, TAP, yen, type CardData } from "./SimParts";
import { SimDashboard, condIcon, type CondRow } from "./SimDashboard";

export interface GenState {
  /** 今の月の料金（null なら最初の商材の初期値） */
  current: number | null;
  values: Record<string, number>;
  plans: Record<string, string>;
  enabled: Record<string, string[]>;
}

export const GEN_DEFAULT: GenState = { current: null, values: {}, plans: {}, enabled: {} };

export default function SimGeneric({
  category,
  state,
  onChange,
  focusId,
}: {
  category: SimCategory;
  state: GenState;
  onChange: (s: GenState) => void;
  focusId?: string;
}) {
  const models = useSimModels(category.productIds);
  if (models === null) return <p className="p-6 text-center text-sm text-sim-sub">読み込み中…</p>;
  const list = category.productIds.map((id) => models[id]).filter((m): m is SimModel => !!m);
  if (!list.length) return <p className="p-6 text-center text-sm text-sim-sub">この種類の料金を読み込めませんでした。</p>;
  return <GenericBody category={category} models={list} state={state} onChange={onChange} focusId={focusId} />;
}

function GenericBody({
  category,
  models,
  state,
  onChange,
  focusId,
}: {
  category: SimCategory;
  models: SimModel[];
  state: GenState;
  onChange: (s: GenState) => void;
  focusId?: string;
}) {
  const first = models[0];
  const current = state.current ?? first.currentDefault;
  // 入力は同じ id をまとめて、すべての商材で共有する
  const inputs: SimInput[] = [];
  for (const m of models) for (const i of m.inputs) if (!inputs.some((x) => x.id === i.id)) inputs.push(i);
  const values = Object.fromEntries(inputs.map((i) => [i.id, state.values[i.id] ?? i.default]));
  const nameOf = (id: string) => PRODUCT_MASTER.find((p) => p.id === id)?.name ?? id;

  const rows = models.map((m) => {
    const planId = state.plans[m.productId] ?? m.plans[0].id;
    const enabled = new Set(state.enabled[m.productId] ?? []);
    return { m, planId, enabled, r: simulate(m, planId, current, values, enabled) };
  });
  const best = rows.length >= 2 && current > 0 ? Math.min(...rows.map((x) => x.r.monthly)) : null;

  const toggle = (pid: string, label: string) => {
    const cur = new Set(state.enabled[pid] ?? []);
    if (cur.has(label)) cur.delete(label);
    else cur.add(label);
    onChange({ ...state, enabled: { ...state.enabled, [pid]: [...cur] } });
  };

  const items: CardData[] = rows.map(({ m, planId, enabled, r }) => {
    const plan = r.plan;
    const srcNo = new Map(m.sources.map((s, i) => [s.id, i + 1]));
    const refs = (ids: string[]) => <span className="ml-1 text-[11px] text-sub">{ids.map((id) => `［${srcNo.get(id) ?? "?"}］`).join("")}</span>;
    const byLabel = new Map(plan.lines.map((l) => [l.label, l]));
    const options = plan.lines.filter((l): l is Extract<SimLine, { kind: "discount" }> => l.kind === "discount" && !!l.optional);
    const stale = hasStaleDate(m.sources.map((s) => s.checkedDate));
    const diff = current > 0 ? r.diff : 0;
    return {
      key: m.productId,
      name: nameOf(m.productId),
      sub: m.plans.length > 1 ? undefined : plan.name,
      monthly: r.monthly,
      diff,
      initial: r.initialTotal,
      payback: r.paybackMonths,
      best: best !== null && r.monthly === best,
      focus: focusId === m.productId,
      stale,
      breakdown: r.rows.map((row) => ({ label: row.label, yen: row.minus ? -row.yen : row.yen })),
      control:
        m.plans.length > 1 ? (
          <SelectField
            label={m.planLabel}
            value={planId}
            options={m.plans.map((p) => ({ value: p.id, label: p.name }))}
            onChange={(v) => onChange({ ...state, plans: { ...state.plans, [m.productId]: v } })}
            wide
          />
        ) : undefined,
      details: (
        <div className="text-[13px]">
          {plan.note && <p className="mb-1.5 text-[12px] leading-relaxed text-sub">{plan.note}</p>}
          <dl className="divide-y divide-line border-y border-line">
            {r.rows.map((row) => (
              <div key={row.label} className="flex items-baseline gap-2 py-1.5">
                <dt className="min-w-0 flex-1 text-ink">
                  {row.label}
                  {byLabel.get(row.label) && refs(byLabel.get(row.label)!.sourceIds)}
                  {row.detail && <span className="block text-[11px] text-sub">{row.detail}</span>}
                </dt>
                <dd className="shrink-0 text-ink">
                  {row.minus ? "−" : ""}
                  {yen(row.yen)}
                </dd>
              </div>
            ))}
            <div className="flex items-baseline gap-2 py-1.5 font-semibold">
              <dt className="flex-1 text-ink">合計（月）</dt>
              <dd className="text-ink">{yen(r.monthly)}</dd>
            </div>
          </dl>
          {options.length > 0 && (
            <>
              <p className="mt-2.5 text-[12px] text-sub">当てはまる割引</p>
              <ul className="divide-y divide-line border-y border-line">
                {options.map((l) => {
                  const on = enabled.has(l.label);
                  return (
                    <li key={l.label}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(m.productId, l.label)}
                        className={`flex min-h-11 w-full items-center gap-2.5 py-1.5 text-left active:bg-surface-2 ${TAP}`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${on ? "border-main bg-main text-on-main" : "border-line-strong bg-surface"}`}
                          aria-hidden="true"
                        >
                          {on && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-ink">
                            {l.label}（月 {yen(l.yen)} 引き）
                          </span>
                          {l.condition && <span className="block text-[11px] text-sub">{l.condition}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {(plan.initial?.length ?? 0) > 0 && (
            <>
              <p className="mt-2.5 text-[12px] text-sub">始めるときにかかるもの</p>
              <dl className="divide-y divide-line border-y border-line">
                {plan.initial!.map((x) => (
                  <div key={x.label} className="py-1.5">
                    <div className="flex items-baseline gap-2">
                      <dt className="min-w-0 flex-1 text-ink">
                        {x.label}
                        {refs(x.sourceIds)}
                      </dt>
                      <dd className="shrink-0 text-ink">{yen(x.yen)}</dd>
                    </div>
                    {x.note && <p className="text-[11px] text-sub">{x.note}</p>}
                  </div>
                ))}
              </dl>
            </>
          )}
          <Notes title="試算の前提" items={m.assumptions} />
          <Notes title="試算に入れていないもの" items={m.excluded} />
          <h3 className="mt-3 mb-1 text-[13px] text-sub">出典</h3>
          <SourceList sources={m.sources} />
        </div>
      ),
    };
  });

  const currentCard: CardData = {
    key: "current",
    name: "今の契約",
    sub: first.currentLabel,
    isCurrent: true,
    monthly: current,
    diff: null,
    warnings: current > 0 ? [] : ["条件の「" + first.currentLabel + "」に今の料金を入れてください"],
  };

  const conditions: CondRow[] = [
    {
      key: "current",
      label: first.currentLabel,
      value: `${current.toLocaleString("ja-JP")}円`,
      icon: condIcon("請求"),
      field: (
        <NumberStepper
          label={first.currentLabel}
          unit="円"
          value={current}
          min={0}
          max={10_000_000}
          step={100}
          help={first.currentHelp}
          onChange={(v) => onChange({ ...state, current: v })}
        />
      ),
    },
    ...inputs.map((i) => ({
      key: i.id,
      label: i.label,
      value: `${values[i.id].toLocaleString("ja-JP")}${i.unit}`,
      icon: condIcon(i.label),
      field: (
        <NumberStepper
          label={i.label}
          unit={i.unit}
          value={values[i.id]}
          min={i.min}
          max={i.max}
          step={i.step}
          help={i.help}
          onChange={(v) => onChange({ ...state, values: { ...state.values, [i.id]: v } })}
        />
      ),
    })),
  ];

  return (
    <SimDashboard
      categoryId={category.id}
      current={currentCard}
      items={items}
      conditions={conditions}
      conditionNote={`${category.hint ? category.hint : ""}プランは商材を選ぶと下で選べます。金額は確認日時点の公式の料金（税込）です。`}
      checkedDates={models.flatMap((m) => m.sources.map((s) => s.checkedDate))}
      share={{
        kind: category.label,
        conditions: inputs.map((i) => `${i.label}：${values[i.id].toLocaleString("ja-JP")}${i.unit}`),
      }}
    />
  );
}

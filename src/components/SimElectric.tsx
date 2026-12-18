// 試算タブの電気：条件カード1つで、今の契約（大手電力の料金表から計算）と電気の商材を同じ条件で並べる
import { useMemo } from "react";
import { useElecConfig } from "../data/simElectricLoad";
import { AREAS, type AreaId, type ElecConfig } from "../data/simElectricTypes";
import {
  fuelMonthWarning,
  calcCurrent,
  calcOffering,
  computedCurrent,
  currentOptions,
  defaultCurrent,
  groupTotals,
  needLight,
  needPower,
  paybackMonths,
  type CurrentSel,
  type ElecCond,
  type ElecResult,
  type FuelBasis,
} from "../lib/simElectric";
import { Notes, NumberStepper, Segmented, SelectField, SourceList, hasStaleDate, yen, type CardData } from "./SimParts";
import { SimDashboard, condIcon, type CondRow } from "./SimDashboard";

export interface ElecState {
  area: AreaId;
  lightKwh: number;
  lightKva: number;
  powerKw: number;
  powerKwh: number;
  season: "summer" | "other";
  fuel: boolean;
  /** 調整額の単価：今月（公式の最新の月）か過去12か月の平均か。前に保存した条件にはないので、ないときは今月 */
  fuelBasis?: FuelBasis;
  national: boolean;
  /** 今の契約の選択（currentOptions の value）。空なら大手電力の使えるプラン */
  current: string;
  /** 請求額（検算用。「ほかの会社」を選んだときは比べるもと） */
  bill: number;
}

export const ELEC_DEFAULT: ElecState = {
  area: "kyushu",
  lightKwh: 400,
  lightKva: 4,
  powerKw: 8,
  powerKwh: 500,
  season: "other",
  fuel: true,
  fuelBasis: "latest",
  national: false,
  current: "",
  bill: 0,
};

export default function SimElectric({
  state,
  onChange,
  focusId,
}: {
  state: ElecState;
  onChange: (next: ElecState) => void;
  focusId?: string;
}) {
  const cfg = useElecConfig();
  if (cfg === null) return <p className="p-6 text-center text-sm text-sim-sub">読み込み中…</p>;
  if (cfg === undefined) return <p className="p-6 text-center text-sm text-sim-sub">電気の単価を読み込めませんでした。</p>;
  return <ElectricBody cfg={cfg} state={state} onChange={onChange} focusId={focusId} />;
}

function ElectricBody({ cfg, state, onChange, focusId }: { cfg: ElecConfig; state: ElecState; onChange: (s: ElecState) => void; focusId?: string }) {
  const set = <K extends keyof ElecState>(k: K, v: ElecState[K]) => onChange({ ...state, [k]: v });
  const options = useMemo(() => currentOptions(cfg, state.area), [cfg, state.area]);
  const picked = options.find((o) => o.value === state.current);
  const sel: CurrentSel = picked?.sel ?? defaultCurrent(cfg, state.area, state.lightKva);
  const selValue = picked?.value ?? (sel.kind === "plan" ? `${sel.offeringId}:${sel.planId}` : "manual");
  const cond: ElecCond = {
    area: state.area,
    lightKwh: state.lightKwh,
    lightKva: state.lightKva,
    powerKw: state.powerKw,
    powerKwh: state.powerKwh,
    season: state.season,
    fuel: state.fuel,
    fuelBasis: state.fuelBasis ?? "latest",
    national: state.national && !!cfg.national,
  };
  const avg12 = state.fuel && cond.fuelBasis === "avg12";
  const manual = sel.kind === "manual";
  const current = calcCurrent(cfg, sel, cond, state.bill);
  const products = cfg.offerings.filter((o) => !o.utility);
  const results = products.map((o) => ({ o, r: calcOffering(cfg, o, sel, cond) }));
  const ok = results.filter((x) => x.r.available);
  const canCompare = current.monthly > 0;
  const best = ok.length >= 2 && canCompare ? Math.min(...ok.map((x) => x.r.monthly)) : null;

  // 出典の番号（今の契約→商材の順に、使った順）
  const srcById = new Map(cfg.sources.map((s) => [s.id, s]));
  const order: string[] = [];
  const add = (r: ElecResult) => {
    for (const p of r.parts) for (const row of p.rows) for (const id of row.sourceIds) if (!order.includes(id)) order.push(id);
  };
  add(current);
  results.forEach((x) => add(x.r));
  const no = new Map(order.map((id, i) => [id, i + 1]));
  const refs = (ids: string[]) => <span className="ml-1 text-[11px] text-sub">{ids.map((id) => `［${no.get(id) ?? "?"}］`).join("")}</span>;
  const usedSources = order.map((id) => srcById.get(id)).filter((s): s is NonNullable<typeof s> => !!s);
  const staleOf = (r: ElecResult) => {
    const dates = r.parts.flatMap((p) => p.rows.flatMap((x) => x.sourceIds.map((id) => srcById.get(id)?.checkedDate ?? "")).filter(Boolean));
    return hasStaleDate(dates);
  };

  const partWarnings = (r: ElecResult, isCurrent: boolean) => {
    const w: string[] = [];
    for (const p of r.parts) {
      if (p.kept) w.push(`${p.part}はこの商材にないので、今の契約（${p.company}・${p.plan}）のまま計算`);
      if (p.fuelMissing && !p.kept) w.push(`${p.part}の燃料費調整は公式の単価がないので入れていません`);
      if (p.fuelAvgMissing && !p.kept) w.push(`${p.part}の調整額は過去12か月の公式の単価がそろっていないので、今月の単価で計算しています`);
      if (p.outOfRange && isCurrent) w.push(`${p.plan}は、入れた契約の大きさでは使えないプランです`);
    }
    // 決まりが変わった月の注意は、電灯と動力で同じ月なら1つにまとめる
    const short = new Map<string, string[]>();
    for (const p of r.parts) if (p.fuelAvgShort && !p.kept) short.set(p.fuelAvgShort, [...(short.get(p.fuelAvgShort) ?? []), p.part]);
    for (const [m, parts] of short) w.push(`${parts.join("と")}の調整額は${m}に決まりが変わったので、それより前の月は平均に入れていません`);
    return w;
  };

  const details = (r: ElecResult) => (
    <div className="text-[13px]">
      <dl className="divide-y divide-line">
        {groupTotals(r).map((g) => (
          <div key={g.group} className="flex items-baseline justify-between gap-2 py-1.5">
            <dt className="text-ink">{g.group}</dt>
            <dd className="text-ink">
              {g.yen < 0 ? "−" : ""}
              {yen(g.yen)}
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-2 py-1.5 font-semibold">
          <dt className="text-ink">合計（月）</dt>
          <dd className="text-ink">{yen(r.monthly)}</dd>
        </div>
      </dl>
      {r.parts.map((p) => (
        <div key={p.part} className="mt-2.5">
          <p className="text-[12px] text-sub">
            {p.part}：{p.company}・{p.plan}
            {p.kept ? "（今のまま）" : ""}
          </p>
          <ul className="mt-1 divide-y divide-line border-y border-line">
            {p.rows.map((row) => (
              <li key={row.label} className="py-1.5">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 text-ink">
                    {row.label}
                    {refs(row.sourceIds)}
                    {row.detail && <span className="block text-[11px] text-sub">{row.detail}</span>}
                  </span>
                  <span className="shrink-0 text-ink">
                    {row.yen < 0 ? "−" : ""}
                    {yen(row.yen)}
                  </span>
                </span>
                {row.note && <span className="mt-0.5 block text-[11px] leading-snug text-sub">中身：{row.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );

  const partsLabel = (r: ElecResult) => r.parts.map((p) => `${p.part}：${p.kept ? "今のまま" : p.plan}`).join("／");

  const currentCard: CardData = {
    key: "current",
    name: manual ? "今の契約（請求額）" : (picked?.label ?? current.name),
    sub: manual ? "入れた請求額で比べます" : partsLabel(current),
    isCurrent: true,
    monthly: current.monthly,
    diff: null,
    warnings: manual ? (state.bill > 0 ? [] : ["条件カードに今の請求額を入れてください"]) : partWarnings(current, true),
    stale: !manual && staleOf(current),
  };

  const items: CardData[] = results.map(({ o, r }) => {
    const diff = canCompare && r.available ? current.monthly - r.monthly : null;
    return {
      key: o.id,
      name: o.name,
      sub: r.available ? partsLabel(r) : undefined,
      monthly: r.monthly,
      diff: r.available ? (diff ?? 0) : null,
      initial: r.initialTotal,
      payback: diff !== null ? paybackMonths(r.initialTotal, diff) : null,
      best: best !== null && r.available && r.monthly === best,
      focus: !!focusId && o.productIds.includes(focusId),
      unavailable: r.available ? undefined : r.reason,
      warnings: r.available ? [...partWarnings(r, false), ...(!manual && !avg12 && fuelMonthWarning(current, r) ? [fuelMonthWarning(current, r)!] : [])] : [],
      stale: r.available && staleOf(r),
      details: r.available ? details(r) : undefined,
      breakdown: r.available ? groupTotals(r).map((g) => ({ label: g.group, yen: g.yen })) : undefined,
    };
  });

  const computed = computedCurrent(cfg, sel, cond);
  const fuelMonths = [...new Set(cfg.offerings.flatMap((o) => Object.values(o.areas).flatMap((t) => [...(t?.light ?? []).map((p) => p.fuel?.month), t?.power?.fuel?.month])).filter((m): m is string => !!m))];
  const extrasNotes = [
    ...new Set(
      cfg.offerings.flatMap((o) =>
        Object.values(o.areas).flatMap((t) => [...(t?.light ?? []).flatMap((p) => p.extras ?? []), ...(t?.power?.extras ?? [])].map((x) => `${o.name}の${x.label}：${x.note}`)),
      ),
    ),
  ];

  const conditions: CondRow[] = [
    {
      key: "area",
      label: "エリア",
      value: AREAS.find((a) => a.id === state.area)?.label ?? "",
      icon: condIcon("エリア"),
      field: (
              <SelectField
                label="エリア"
                help="お店のある電力会社のエリア。沖縄は入っていません"
                value={state.area}
                options={AREAS.map((a) => ({ value: a.id, label: a.label }))}
                onChange={(v) => onChange({ ...state, area: v as AreaId, current: "" })}
              />
      ),
    },
    {
      key: "current",
      label: "今の電力会社とプラン",
      value: manual ? "ほかの会社（請求額）" : (picked?.label ?? current.name),
      icon: condIcon("今の電力会社とプラン"),
      field: (
              <SelectField
                label="今の電力会社とプラン"
                help="検針票に書かれた会社とプラン。今の料金はここで選んだ料金表と、下の使用量・契約から計算します。見つからないときは「ほかの会社（請求額で比べる）」"
                value={selValue}
                options={options.map((o) => ({ value: o.value, label: o.label }))}
                onChange={(v) => set("current", v)}
                wide
              />
      ),
    },
    {
      key: "lightKwh",
      label: "電灯の月の使用量",
      value: `${state.lightKwh.toLocaleString("ja-JP")} kWh`,
      icon: condIcon("電灯の月の使用量"),
      field: (
              <NumberStepper label="電灯の月の使用量" unit="kWh" value={state.lightKwh} min={0} max={20000} step={10} help="検針票の電灯（照明・コンセント）の「ご使用量」。電灯の契約がなければ0" onChange={(v) => set("lightKwh", v)} />
      ),
    },
    {
      key: "lightKva",
      label: "電灯の契約",
      value: `${state.lightKva} kVA`,
      icon: condIcon("電灯の契約"),
      field: (
              <NumberStepper
                label="電灯の契約"
                unit="kVA"
                value={state.lightKva}
                min={0}
                max={50}
                step={1}
                help="アンペア契約は10A＝1kVA（例：40Aなら4）。kW・kVA の契約は検針票の数字をそのまま。従量電灯Bは6kVA（60A）まで、それより大きいと従量電灯Cなど"
                onChange={(v) => set("lightKva", v)}
              />
      ),
    },
    {
      key: "powerKw",
      label: "動力の契約",
      value: `${state.powerKw} kW`,
      icon: condIcon("動力の契約"),
      field: (
              <NumberStepper label="動力の契約" unit="kW" value={state.powerKw} min={0} max={49} step={1} help="検針票の低圧電力（動力・200V）の契約電力。動力がなければ0" onChange={(v) => set("powerKw", v)} />
      ),
    },
    {
      key: "powerKwh",
      label: "動力の月の使用量",
      value: `${state.powerKwh.toLocaleString("ja-JP")} kWh`,
      icon: condIcon("動力の月の使用量"),
      field: (
              <NumberStepper label="動力の月の使用量" unit="kWh" value={state.powerKwh} min={0} max={30000} step={10} help="検針票の動力の「ご使用量」" onChange={(v) => set("powerKwh", v)} />
      ),
    },
    {
      key: "season",
      label: "動力の季節",
      value: state.season === "summer" ? "夏季" : "その他季",
      icon: condIcon("動力の季節"),
      field: (
              <Segmented
                label="動力の季節"
                help="動力の電力量料金は夏季（多くは7月〜9月）とその他季で単価が違います。電灯は季節で変わりません"
                value={state.season}
                options={[
                  { value: "other", label: "その他季" },
                  { value: "summer", label: "夏季" },
                ]}
                onChange={(v) => set("season", v)}
              />
      ),
    },
    {
      key: "fuel",
      label: "燃料費調整",
      value: !state.fuel ? "含めない" : avg12 ? "過去12か月" : "今月",
      icon: condIcon("燃料費調整"),
      field: (
              <Segmented
                label="燃料費調整"
                help={`今月：今の契約と商材それぞれの公式の最新の単価（${fuelMonths.join("・") || "月は出典に"}）。過去12か月：会社ごとに公式の単価の最新の月までの12か月の平均（国の値引きの前の単価）。電気の市場の値段で大きく動く月をならして比べられます。含めない：基本料金と電力量料金だけで比べます。アルカナの調達調整額もここに入ります`}
                value={!state.fuel ? "out" : (state.fuelBasis ?? "latest")}
                options={[
                  { value: "latest", label: "今月" },
                  { value: "avg12", label: "過去12か月" },
                  { value: "out", label: "含めない" },
                ]}
                onChange={(v) => onChange(v === "out" ? { ...state, fuel: false } : { ...state, fuel: true, fuelBasis: v })}
              />
      ),
    },
    {
      key: "national",
      label: "国の値引き",
      value: cond.national ? "含める" : "含めない",
      icon: condIcon("国の値引き"),
      field: (
              <Segmented
                label="国の値引き"
                help={
                  cfg.national
                    ? `電気・ガス料金支援（${cfg.national.month}は1kWhあたり${cfg.national.yen}円）。含めるときは、今の契約と商材の両方に同じく当てます。${cfg.national.note}`
                    : "国の値引きの単価を公式で確かめられていないので、入れられません"
                }
                value={state.national && cfg.national ? "in" : "out"}
                options={[
                  { value: "out", label: "含めない" },
                  { value: "in", label: "含める" },
                ]}
                onChange={(v) => set("national", v === "in")}
              />
      ),
    },
    {
      key: "bill",
      label: manual ? "今の請求額" : "請求額（検算）",
      value: state.bill > 0 ? `${state.bill.toLocaleString("ja-JP")}円` : "入れていない",
      icon: condIcon("請求額"),
      field: (
              <NumberStepper
                label={manual ? "今の請求額" : "請求額（検算）"}
                unit="円"
                value={state.bill}
                min={0}
                max={10_000_000}
                step={100}
                help={
                  manual
                    ? "検針票の電灯と動力の請求額の合計（税込）。燃料費調整の入れ方を上の切り替えとそろえ、国の値引きは値引きの前の額にします"
                    : "検針票の請求額（税込）を入れると、料金表で計算した額と比べられます。0なら比べません"
                }
                onChange={(v) => set("bill", v)}
              />
      ),
    },
  ];

  return (
    <>
      <SimDashboard
        categoryId="electric"
        current={currentCard}
        items={items}
        conditions={conditions}
        conditionNote={
          <>
          {manual ? (
            computed > 0 ? (
              <>参考：このエリアの大手電力の料金表で計算すると {yen(computed)}</>
            ) : (
              <>このエリアの大手電力の料金表は、公式で確かめられていないので入っていません。今の請求額で比べます</>
            )
          ) : state.bill > 0 ? (
            <>
              料金表で計算 {yen(computed)}／入れた請求額 {yen(state.bill)}（差 {computed - state.bill >= 0 ? "＋" : "−"}
              {yen(computed - state.bill)}）。燃料費調整・国の値引き・検針の日数で差が出ます
            </>
          ) : (
            <>今の料金は、選んだ料金表で計算した {yen(computed)} です</>
          )}
</>
        }
        checkedDates={usedSources.map((x) => x.checkedDate)}
        share={{
          kind: "電気",
          currentName: manual ? undefined : currentCard.name,
          conditions: [
            `エリア：${AREAS.find((a) => a.id === state.area)?.label ?? ""}`,
            ...(needLight(cond) ? [`電灯 月${state.lightKwh.toLocaleString("ja-JP")}kWh・${state.lightKva}kVA`] : []),
            ...(needPower(cond) ? [`動力 ${state.powerKw}kW・月${state.powerKwh.toLocaleString("ja-JP")}kWh（${state.season === "summer" ? "夏季" : "その他季"}）`] : []),
            !state.fuel ? "燃料費調整を含まない" : avg12 ? "燃料費調整は過去12か月の平均" : "燃料費調整は今月の単価",
            ...(cond.national ? ["国の値引きを含む"] : []),
          ],
        }}
        more={
      <details className="text-sim-ink">
        <summary className="flex min-h-11 cursor-pointer items-center text-[13px] text-sim-sub">試算の前提・中身・出典</summary>
        {!manual && (
          <>
            <h3 className="mt-2 mb-1 text-[13px] text-sub">今の契約の内訳（{currentCard.name}）</h3>
            {details(current)}
          </>
        )}
        <p className="mt-1 text-[12px] leading-relaxed text-sub">
          金額は確認日時点の公式の料金（税込）です。商談前に公式ページで最新を確認してください。
        </p>
        <Notes
          title="試算の前提"
          items={[
            "年の目安は「この月×12」の目安です。電気は月や季節で使用量が変わります",
            "商材の電灯は、入れた契約の大きさで使えるプランのうち、この条件で安いほうで計算しています",
            "商材に電灯（動力）がないときは、その部分を今の契約のまま足して、同じ条件で比べています",
            "動力の基本料金は力率85%のときの額です",
            "燃料費調整の単価は、会社ごとに公式に出ている一番新しい月の分です（会社で月が違うことがあります。月は内訳に出ます）",
            `再エネ賦課金は国が決める単価（1kWhあたり${cfg.levy.yen}円・${cfg.levy.period}）で、今の契約も商材も同じです`,
            "電気代は円未満を切り捨てています。最低料金や月ごとの細かい端数の扱いは会社で少し違います",
          ]}
        />
        <Notes
          title="その他調整額などの中身"
          items={[
            ...extrasNotes,
            "今の契約（大手電力の規制料金）の約款・料金表には、容量拠出金にあたる別の項目はありません（料金は基本料金・電力量料金・燃料費調整・再エネ賦課金）。ドコモでんき・アルカナおうち電気も同じです",
          ]}
        />
        <Notes
          title="このエリアの大手電力の注意"
          items={
            cfg.offerings.some((o) => o.utility && o.areas[state.area])
              ? cfg.offerings.filter((o) => o.utility && o.areas[state.area]).flatMap((o) => o.notes.map((n) => `${o.name}：${n}`))
              : ["このエリアの大手電力の料金表は、公式ページを開いて確かめられていないので入っていません。今の請求額で比べてください"]
          }
        />
        <Notes title="商材ごとの注意" items={products.flatMap((o) => o.notes.map((n) => `${o.name}：${n}`))} />
        <Notes title="試算に入れていないもの" items={[...new Set(cfg.offerings.flatMap((o) => o.excluded.map((n) => `${o.name}：${n}`)))]} />
        <h3 className="mt-3 mb-1 text-[13px] text-sub">出典</h3>
        <SourceList sources={usedSources} />
      </details>
        }
      />
    </>
  );
}

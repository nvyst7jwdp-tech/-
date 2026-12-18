// 試算タブの電気以外：「いまの契約」を選ぶ画面。会社 → プランの順に上から選ぶ。
// プランは「いま申し込めるプラン」「受付が終わったプラン」に分け、個人向け・法人向けの札を付ける。
// 料金で計算できないプランと「ほかの会社」は、今の料金を入れてくらべる。
import { useEffect, useRef, useState } from "react";
import type { SimCurrentCatalog, SimCurrentPlan, SimModel } from "../data/simTypes";
import { MANUAL, canCalc, currentKey, findCurrent } from "../lib/simCurrent";
import { SimCenterDialog } from "./SimControls";
import { segmentLabel } from "./SimCurrentPlanDialog";
import { NumberStepper, TAP } from "./SimParts";

export interface GenCurrentPick {
  /** "会社の id:プランの id" か "manual" */
  plan: string;
  amount: number;
}

const STEP_TITLE = "mt-3 mb-1.5 text-[13px] text-sim-sub";
const chip = (on: boolean) =>
  `flex min-h-11 items-center rounded-full border px-3.5 text-[14.5px] leading-tight ${TAP} ${
    on ? "border-sim-accent bg-sim-accent-soft/60 font-bold text-sim-ink" : "border-sim-line bg-sim-bg text-sim-ink active:bg-sim-seg/60"
  }`;

function Tags({ p }: { p: SimCurrentPlan }) {
  return (
    <span className="ml-1.5 inline-flex gap-1 align-[1px]">
      {segmentLabel(p.segment).map((t) => (
        <span key={t} className={`rounded-full px-1.5 text-[11px] leading-[18px] font-normal ${t === "法人" ? "bg-sim-accent-soft text-sim-ink" : "bg-sim-seg text-sim-sub"}`}>
          {t}
        </span>
      ))}
    </span>
  );
}

export function SimGenCurrentDialog({
  catalog,
  models,
  selected,
  amount,
  amountLabel,
  amountHelp,
  onDecide,
  onClose,
}: {
  catalog: SimCurrentCatalog;
  models: SimModel[];
  selected: string | undefined;
  amount: number;
  amountLabel: string;
  amountHelp?: string;
  onDecide: (p: GenCurrentPick) => void;
  onClose: () => void;
}) {
  const picked = findCurrent(catalog, selected);
  // まだ選んでいないときは、最初の会社のいま申し込める最初のプランを仮に選んでおく
  const firstKey = (c: SimCurrentCatalog["companies"][number] | undefined) => {
    const p = c ? ([...c.plans.filter((x) => x.status === "open"), ...c.plans][0] ?? null) : null;
    return c && p ? currentKey(c, p) : MANUAL;
  };
  const [dValue, setDValue] = useState<string>(picked ? selected! : selected === MANUAL ? MANUAL : firstKey(catalog.companies[0]));
  const [dCompany, setDCompany] = useState<string>(picked?.company.id ?? (selected === MANUAL ? MANUAL : (catalog.companies[0]?.id ?? MANUAL)));
  const [dAmount, setDAmount] = useState(amount);
  const company = catalog.companies.find((c) => c.id === dCompany);
  const now = findCurrent(catalog, dValue);
  const billMode = !now || !canCalc(now.plan, models);

  const pickCompany = (id: string) => {
    if (id === dCompany) return;
    setDCompany(id);
    setDValue(firstKey(catalog.companies.find((x) => x.id === id)));
  };

  const rows = (title: string, list: SimCurrentPlan[]) =>
    company &&
    list.length > 0 && (
      <div key={title}>
        <p className="mt-2 text-[12px] text-sim-sub">{title}</p>
        <ul role="radiogroup" aria-label={title} className="divide-y divide-sim-line">
          {list.map((p) => {
            const v = currentKey(company, p);
            const on = v === dValue;
            const calc = canCalc(p, models);
            return (
              <li key={p.id}>
                <button type="button" role="radio" aria-checked={on} onClick={() => setDValue(v)} className={`flex min-h-[56px] w-full items-center gap-3 py-2 text-left active:bg-sim-seg/60 ${TAP}`}>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-sim-accent bg-sim-accent" : "border-sim-sub/40 bg-sim-bg"}`} aria-hidden="true">
                    {on && <span className="h-2 w-2 rounded-full bg-sim-bg" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[15.5px] leading-snug break-words ${on ? "font-bold" : ""}`}>
                      {p.name}
                      <Tags p={p} />
                    </span>
                    <span className="block text-[12px] leading-snug text-sim-sub">
                      {calc ? "公式の料金で計算" : `${amountLabel}を入れてくらべる${p.reason ? `（${p.reason}）` : ""}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );

  // 料金を入れるプランを選んだら、下の欄を見える所まで出す（開いたときは動かさない）
  const box = useRef<HTMLDivElement | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (billMode) box.current?.scrollIntoView({ block: "nearest" });
  }, [billMode, dValue]);

  return (
    <SimCenterDialog
      title="いまの契約をえらぶ"
      onClose={onClose}
      onDecide={() => {
        onDecide({ plan: dValue, amount: dAmount });
        onClose();
      }}
    >
      <h3 className={STEP_TITLE}>1. 会社（請求書・明細に書かれた会社）</h3>
      <div role="radiogroup" aria-label="会社" className="flex flex-wrap gap-2">
        {catalog.companies.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={c.id === dCompany} onClick={() => pickCompany(c.id)} className={chip(c.id === dCompany)}>
            {c.name}
          </button>
        ))}
        <button
          type="button"
          role="radio"
          aria-checked={dCompany === MANUAL}
          onClick={() => {
            setDCompany(MANUAL);
            setDValue(MANUAL);
          }}
          className={chip(dCompany === MANUAL)}
        >
          ほかの会社
        </button>
      </div>

      {catalog.notes?.map((n) => (
        <p key={n} className="mt-1.5 text-[12px] leading-relaxed text-sim-sub">
          {n}
        </p>
      ))}

      {company && (
        <>
          <h3 className={STEP_TITLE}>2. プラン</h3>
          {rows(
            "いま申し込めるプラン",
            company.plans.filter((p) => p.status === "open"),
          )}
          {rows(
            "受付が終わったプラン（前から契約している方）",
            company.plans.filter((p) => p.status === "closed"),
          )}
        </>
      )}

      {billMode && (
        <div ref={box} className="pb-1">
          <h3 className={STEP_TITLE}>{company ? "3" : "2"}. {amountLabel}</h3>
          <NumberStepper
            label={amountLabel}
            unit="円"
            value={dAmount}
            min={0}
            max={10_000_000}
            step={100}
            help={amountHelp ?? "請求書・明細の月の額（税込）。このプランは公式の料金で計算できないので、この額でくらべます"}
            onChange={setDAmount}
          />
        </div>
      )}
    </SimCenterDialog>
  );
}

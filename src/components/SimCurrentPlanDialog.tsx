// 試算タブの電気：「いまの契約」を選ぶ画面。エリア → 会社 → プランの順に上から選ぶ。
// プランは「いま申し込めるプラン」「受付が終わったプラン」に分け、個人向け・法人向けの札を付ける。
// 料金表で計算できないプラン（時間帯で単価が変わる など）は名前で選んで、請求額を入れてくらべる。
import { useEffect, useMemo, useRef, useState } from "react";
import { AREAS, type AreaId, type ElecConfig, type PlanSegment } from "../data/simElectricTypes";
import { currentCompanies, currentOptions, defaultCurrent, type CurrentOption } from "../lib/simElectric";
import { SimCenterDialog } from "./SimControls";
import { NumberStepper, TAP } from "./SimParts";

export interface CurrentPick {
  area: AreaId;
  /** currentOptions の value */
  current: string;
  bill: number;
}

const STEP_TITLE = "mt-3 mb-1.5 text-[13px] text-sim-sub";
const chip = (on: boolean) =>
  `flex min-h-11 items-center rounded-full border px-3.5 text-[14.5px] leading-tight ${TAP} ${
    on ? "border-sim-accent bg-sim-accent-soft/60 font-bold text-sim-ink" : "border-sim-line bg-sim-bg text-sim-ink active:bg-sim-seg/60"
  }`;

export function segmentLabel(seg: PlanSegment): string[] {
  return seg === "home" ? ["個人"] : seg === "biz" ? ["法人"] : ["個人", "法人"];
}

function Tags({ o }: { o: CurrentOption }) {
  if (o.companyId === "other") return null;
  return (
    <span className="ml-1.5 inline-flex gap-1 align-[1px]">
      {segmentLabel(o.segment).map((t) => (
        <span key={t} className={`rounded-full px-1.5 text-[11px] leading-[18px] font-normal ${t === "法人" ? "bg-sim-accent-soft text-sim-ink" : "bg-sim-seg text-sim-sub"}`}>
          {t}
        </span>
      ))}
    </span>
  );
}

export function SimCurrentPlanDialog({
  cfg,
  area,
  selected,
  lightKva,
  bill,
  onDecide,
  onClose,
}: {
  cfg: ElecConfig;
  area: AreaId;
  /** いま選んでいる currentOptions の value */
  selected: string;
  lightKva: number;
  bill: number;
  onDecide: (p: CurrentPick) => void;
  onClose: () => void;
}) {
  const [dArea, setDArea] = useState<AreaId>(area);
  const [dValue, setDValue] = useState(selected);
  const [dBill, setDBill] = useState(bill);
  const options = useMemo(() => currentOptions(cfg, dArea), [cfg, dArea]);
  const companies = useMemo(() => currentCompanies(options), [options]);
  const picked = options.find((o) => o.value === dValue);
  const [dCompany, setDCompany] = useState<string>(picked?.companyId ?? companies[0]?.id ?? "other");
  const company = companies.find((c) => c.id === dCompany) ?? companies[0];

  const firstOf = (list: CurrentOption[]) => list[0]?.value ?? "manual";
  const pickArea = (a: AreaId) => {
    if (a === dArea) return;
    const sel = defaultCurrent(cfg, a, lightKva);
    setDArea(a);
    setDValue(sel.kind === "plan" ? `${sel.offeringId}:${sel.planId}` : "manual");
    setDCompany(sel.kind === "plan" ? sel.offeringId : (currentCompanies(currentOptions(cfg, a))[0]?.id ?? "other"));
  };
  const pickCompany = (id: string) => {
    if (id === dCompany) return;
    setDCompany(id);
    const c = companies.find((x) => x.id === id);
    if (!c) return;
    // その会社の、契約の大きさで使える最初のプラン（大手電力は従量電灯）を仮に選ぶ
    const sel = c.utility ? defaultCurrent(cfg, dArea, lightKva) : null;
    const v = sel?.kind === "plan" && sel.offeringId === id ? `${sel.offeringId}:${sel.planId}` : firstOf([...c.open, ...c.closed]);
    setDValue(v);
  };

  const rows = (title: string, list: CurrentOption[]) =>
    list.length > 0 && (
      <div key={title}>
        {company && company.id !== "other" && <p className="mt-2 text-[12px] text-sim-sub">{title}</p>}
        <ul role="radiogroup" aria-label={title} className="divide-y divide-sim-line">
          {list.map((o) => {
            const on = o.value === dValue;
            return (
              <li key={o.value}>
                <button type="button" role="radio" aria-checked={on} onClick={() => setDValue(o.value)} className={`flex min-h-[56px] w-full items-center gap-3 py-2 text-left active:bg-sim-seg/60 ${TAP}`}>
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-sim-accent bg-sim-accent" : "border-sim-sub/40 bg-sim-bg"}`} aria-hidden="true">
                    {on && <span className="h-2 w-2 rounded-full bg-sim-bg" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[15.5px] leading-snug break-words ${on ? "font-bold" : ""}`}>
                      {o.plan}
                      <Tags o={o} />
                    </span>
                    <span className="block text-[12px] leading-snug text-sim-sub">{o.mode === "calc" ? (o.value.endsWith(":power") ? "料金表で計算（電灯の使用量と契約容量は0にします）" : "料金表で計算") : `請求額を入れてくらべる${o.reason ? `（${o.reason}）` : ""}`}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );

  const billMode = picked ? picked.mode === "bill" : dValue === "manual";
  // 請求額でくらべるプランを選んだら、下の請求額の欄を見える所まで出す（開いたときは動かさない）
  const billBox = useRef<HTMLDivElement | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (billMode) billBox.current?.scrollIntoView({ block: "nearest" });
  }, [billMode, dValue]);

  return (
    <SimCenterDialog
      title="いまの契約をえらぶ"
      onClose={onClose}
      onDecide={() => {
        onDecide({ area: dArea, current: dValue, bill: dBill });
        onClose();
      }}
    >
      <h3 className={STEP_TITLE}>1. エリア</h3>
      <div role="radiogroup" aria-label="エリア" className="flex flex-wrap gap-2">
        {AREAS.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={a.id === dArea} onClick={() => pickArea(a.id)} className={chip(a.id === dArea)}>
            {a.label}
          </button>
        ))}
      </div>

      <h3 className={STEP_TITLE}>2. 電力会社（検針票に書かれた会社）</h3>
      <div role="radiogroup" aria-label="電力会社" className="flex flex-wrap gap-2">
        {companies.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={c.id === company?.id} onClick={() => pickCompany(c.id)} className={chip(c.id === company?.id)}>
            {c.name}
          </button>
        ))}
      </div>
      {!companies.some((c) => c.utility) && (
        <p className="mt-1.5 text-[12px] leading-relaxed text-sim-sub">このエリアの電力会社の料金表は、公式で確かめられていないので入っていません。「ほかの会社」で請求額を入れてくらべます。</p>
      )}

      <h3 className={STEP_TITLE}>3. プラン</h3>
      {company && [rows("いま申し込めるプラン", company.open), rows("受付が終わったプラン（前から契約している方）", company.closed)]}

      {billMode && (
        <div ref={billBox} className="pb-1">
          <h3 className={STEP_TITLE}>4. 今の請求額</h3>
          <NumberStepper
            label="今の請求額"
            unit="円"
            value={dBill}
            min={0}
            max={10_000_000}
            step={100}
            help="検針票の電灯と動力の請求額の合計（税込）。このプランは料金表で計算できないので、この額でくらべます"
            onChange={setDBill}
          />
        </div>
      )}
    </SimCenterDialog>
  );
}

import type { ReactNode } from "react";
import type { LessonExtras, Money, PlanPriceRow } from "../data/trainingLessonTypes";

const DASH = "—";

/** 確認済み（status: confirmed）かつ金額が数値のものだけ数字として扱う。それ以外は null */
function confirmedYen(m: Money | undefined): number | null {
  if (!m || m.status !== "confirmed" || typeof m.amountYen !== "number") return null;
  return m.amountYen;
}

function yen(n: number): string {
  return `${n.toLocaleString("ja-JP")}円`;
}

/** マスの下に出す補足（例：「/月・税込」）。単位も税区分も分からなければ空。#41 の MoneyCompareView と同じ形 */
function moneyNote(m: Pick<Money, "unit" | "tax">): string {
  return [m.unit ? `/${m.unit}` : "", m.tax === "不明" ? "" : m.tax].filter(Boolean).join("・");
}

/** 金額のマス。確認済みの数字だけ「6,380円」＋下に小さく「/月・税込」。それ以外は「—」 */
function MoneyCell({ m, note }: { m: Money | undefined; note?: string }) {
  const n = confirmedYen(m);
  if (n === null || !m) return <span className="text-sub">{DASH}</span>;
  const sub = note ?? moneyNote(m);
  return (
    <>
      <span className="whitespace-nowrap font-semibold tabular-nums text-[#D2461B]">
        {yen(n)}
        {m.minimum && "〜"}
      </span>
      {sub && <span className="block whitespace-nowrap text-[11px] font-normal text-sub">{sub}</span>}
    </>
  );
}

const TH = "whitespace-nowrap px-1.5 py-2 text-left align-bottom font-semibold sm:px-2.5";
const TD = "px-1.5 py-2 align-top sm:px-2.5";
const TH_NUM = "whitespace-nowrap px-1.5 py-2 text-right align-bottom font-semibold sm:px-2.5";
const TD_NUM = "px-1.5 py-2 text-right align-top sm:px-2.5";

function TableFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h4 className="text-xs font-semibold text-[#6D4FE8]">{title}</h4>
      <div className="max-w-full min-w-0 overflow-x-auto rounded-control border border-line">{children}</div>
    </div>
  );
}

type PriceKey = "initial" | "construction" | "monthly";
const PRICE_KEYS: PriceKey[] = ["monthly", "initial", "construction"];
const DEFAULT_LABELS: Record<PriceKey | "perk", string> = {
  monthly: "月額",
  initial: "初期費用",
  construction: "工事費",
  perk: "特典",
};

/**
 * 初月の支払いの概算 = 表に出ている列（初期費用・工事費・月額）の足し算。
 * 出ている列がすべて確認済みの数字で、税区分が同じときだけ。最低の金額（〜）を含むときは「〜」を付ける。
 */
function firstMonth(
  p: PlanPriceRow,
  keys: PriceKey[],
  label: (k: PriceKey) => string,
): { total: number; basis: string; tax: Money["tax"]; minimum: boolean } | null {
  const order: PriceKey[] = ["initial", "construction", "monthly"];
  const used = order.filter((k) => keys.includes(k));
  if (used.length === 0) return null;
  const moneys = used.map((k) => p[k]);
  if (moneys.some((m) => confirmedYen(m) === null)) return null;
  const ms = moneys as Money[];
  if (ms.some((m) => m.tax !== ms[0].tax)) return null;
  const total = ms.reduce((sum, m) => sum + (m.amountYen as number), 0);
  const basis = used
    .map((k, i) => `${label(k)} ${yen(ms[i].amountYen as number)}${ms[i].minimum ? "〜" : ""}`)
    .join(" ＋ ");
  return { total, basis, tax: ms[0].tax, minimum: ms.some((m) => !!m.minimum) };
}

export function PricingTables({ extras }: { extras: LessonExtras }) {
  const campaignRows = (extras.costCompare ?? []).filter((r) => r.campaign);
  const afterRows = (extras.costCompare ?? []).filter((r) => r.item.includes("月額"));
  const label = (k: PriceKey | "perk") => extras.labels?.[k] ?? DEFAULT_LABELS[k];
  // データの無い列（どのプランにも無い）は出さない
  const keys = PRICE_KEYS.filter((k) => extras.plans.some((p) => p[k] !== undefined));
  const showPerk = extras.plans.some((p) => !!p.perk?.trim());
  // キャンペーンが無い商材は②を出さない。見出しの番号は出す表だけで振る
  const showCampaign = campaignRows.length > 0;
  const showEstimate = extras.estimate !== false;
  const no = (n: number) => ["①", "②", "③"][n - 1];
  const campaignNo = 2;
  const estimateNo = showCampaign ? 3 : 2;

  return (
    <div className="space-y-4">
      <TableFrame title={`${no(1)} 基本料金の比較`}>
        <table className="w-full border-collapse text-xs text-ink">
          <thead>
            <tr className="bg-surface-2">
              <th className={TH}>プラン</th>
              {keys.map((k) => (
                <th key={k} className={TH_NUM}>
                  {label(k)}
                </th>
              ))}
              {showPerk && <th className={TH}>{label("perk")}</th>}
            </tr>
          </thead>
          <tbody>
            {extras.plans.map((p, i) => (
              <tr key={p.name} className={i % 2 === 1 ? "bg-surface-2/60" : ""}>
                <td className={`${TD} min-w-[6.5rem] font-semibold`}>{p.name}</td>
                {keys.map((k) => (
                  <td key={k} className={TD_NUM}>
                    <MoneyCell m={p[k]} />
                  </td>
                ))}
                {showPerk && <td className={`${TD} min-w-[9rem]`}>{p.perk?.trim() || DASH}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </TableFrame>

      {showCampaign && (
        <TableFrame title={`${no(campaignNo)} キャンペーンの比較`}>
          <table className="w-full border-collapse text-xs text-ink">
            <thead>
              <tr className="bg-surface-2">
                <th className={TH}>キャンペーン</th>
                <th className={TH}>内容</th>
                <th className={TH}>期間</th>
                <th className={TH}>条件</th>
                <th className={TH}>終了日</th>
              </tr>
            </thead>
            <tbody>
              {campaignRows.map((r, i) => {
                const c = r.campaign!;
                const after = "text" in r.afterCampaign ? r.afterCampaign : null;
                // 適用後が確認済みの金額なら「ファミリーの月額 4,730円（通常 5,478円）」の形で出す
                const afterYen = after ? null : confirmedYen(r.afterCampaign as Money);
                const normalYen = confirmedYen(r.normal);
                return (
                  <tr key={`${r.item}-${c.name}`} className={i % 2 === 1 ? "bg-surface-2/60" : ""}>
                    <td className={`${TD} whitespace-nowrap font-semibold`}>{c.name}</td>
                    <td className={`${TD} min-w-[8rem]`}>
                      {after && after.status === "confirmed" ? (
                        after.text
                      ) : afterYen !== null ? (
                        <>
                          {r.item}{" "}
                          <span className="whitespace-nowrap font-semibold tabular-nums text-[#D2461B]">
                            {yen(afterYen)}
                          </span>
                          {normalYen !== null && (
                            <span className="block whitespace-nowrap text-[11px] text-sub">通常 {yen(normalYen)}</span>
                          )}
                        </>
                      ) : (
                        DASH
                      )}
                    </td>
                    <td className={`${TD} min-w-[5rem]`}>{c.period ?? DASH}</td>
                    <td className={`${TD} min-w-[11rem]`}>
                      {c.conditions && c.conditions.length > 0 ? c.conditions.join("／") : DASH}
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>{c.endDate ?? DASH}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableFrame>
      )}

      {showEstimate && (
        <TableFrame title={`${no(estimateNo)} 導入後の概算（確認済みの数字の足し算のみ）`}>
          <table className="w-full border-collapse text-xs text-ink">
            <thead>
              <tr className="bg-surface-2">
                <th className={TH}>項目</th>
                <th className={TH_NUM}>金額</th>
              </tr>
            </thead>
            <tbody>
              {extras.plans.map((p) => {
                const fm = firstMonth(p, keys, label);
                return (
                  <tr key={`fm-${p.name}`} className="border-t border-line align-top">
                    <td className={TD}>
                      {p.name}：初月の支払いの概算
                      {fm && <span className="mt-0.5 block text-[11px] text-sub">{fm.basis}</span>}
                    </td>
                    <td className={TD_NUM}>
                      {fm ? (
                        <>
                          <span className="whitespace-nowrap font-semibold tabular-nums text-[#D2461B]">
                            {yen(fm.total)}
                            {fm.minimum && "〜"}
                          </span>
                          {fm.tax !== "不明" && (
                            <span className="block whitespace-nowrap text-[11px] font-normal text-sub">{fm.tax}</span>
                          )}
                        </>
                      ) : (
                        <span className="text-sub">{DASH}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {afterRows.map((r) => {
                const m = "text" in r.afterCampaign ? undefined : r.afterCampaign;
                const n = confirmedYen(m);
                return (
                  <tr key={`after-${r.item}`} className="border-t border-line align-top">
                    <td className={TD}>
                      {r.item}：キャンペーン後の月額
                      {n !== null && (
                        <span className="mt-0.5 block text-[11px] text-sub">
                          「キャンペーン適用後」の確認済みの金額
                        </span>
                      )}
                    </td>
                    <td className={TD_NUM}>
                      <MoneyCell m={m} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableFrame>
      )}

      {extras.sources.length > 0 && (
        <p className="text-xs text-sub">
          出典：
          {extras.sources.map((s, i) => (
            <span key={s.id}>
              {i > 0 && "／"}
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-[#D2461B] underline">
                {s.label}
              </a>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

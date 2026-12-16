// 顧客の詳しい画面の「このお店に次に勧める商材」。契約済みの分野の埋まり具合と、次に話す分野・商材を出す。
// 商材を押すとカンペを重ねて開く（タブは移動しない）。
import { Suspense, lazy, useState, type ComponentType } from "react";
import { Bike, Check, CreditCard, Megaphone, Music, Phone, Sparkles, Users, Wifi, Zap } from "lucide-react";
import { PRODUCT_MASTER } from "../data/productMaster";
import { STUDY_FIELDS } from "../data/studyFields";
import type { ServiceCategory } from "../data/trainingServices";
import { coveredFields, nextFields, productIdsFromNames } from "../lib/nextProducts";

const TrainingCheatSheet = lazy(() => import("./TrainingCheatSheet").then((m) => ({ default: m.TrainingCheatSheet })));

const FIELD_STYLE: Record<ServiceCategory, { icon: ComponentType<{ className?: string }>; tile: string }> = {
  "回線・ネット": { icon: Wifi, tile: "bg-appo-soft text-appo-text" },
  "電気・ガス": { icon: Zap, tile: "bg-warning-soft text-warning-text" },
  "お金・決済": { icon: CreditCard, tile: "bg-contract-soft text-contract-text" },
  "集客・予約": { icon: Megaphone, tile: "bg-main-soft text-main-text" },
  デリバリー: { icon: Bike, tile: "bg-progress-soft text-progress-text" },
  "お店の設備": { icon: Music, tile: "bg-listing-soft text-listing-text" },
  "電話・携帯": { icon: Phone, tile: "bg-accent-soft text-accent-text" },
  "人・運営": { icon: Users, tile: "bg-kick-soft text-kick-text" },
};

const nameOf = (id: string) => PRODUCT_MASTER.find((p) => p.id === id)?.name ?? id;
const SHOW = 4;

export function NextProductsCard({
  uid,
  contractProducts,
  onLearnMore,
}: {
  uid: string;
  contractProducts?: string[];
  onLearnMore?: (productId: string) => void;
}) {
  const contractIds = productIdsFromNames(contractProducts ?? []);
  const covered = coveredFields(contractIds);
  const next = nextFields(contractIds);
  const [open, setOpen] = useState<string | null>(null);
  const [more, setMore] = useState<ServiceCategory | null>(null);
  if (next.length === 0) return null;

  return (
    <section aria-label="このお店に次に勧める商材" className="rounded-card bg-surface px-4 pt-3 pb-1 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
          <Sparkles className="h-4 w-4 text-main" aria-hidden="true" />
          このお店に次に勧める商材
        </h3>
        <span className="shrink-0 text-[12px] text-sub">契約 {covered.length}／8分野</span>
      </div>
      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="分野ごとの契約">
        {STUDY_FIELDS.map((f) => {
          const on = covered.includes(f);
          const Icon = FIELD_STYLE[f].icon;
          return (
            <li
              key={f}
              title={f}
              className={`flex h-8 items-center gap-1 rounded-full px-2 text-[11px] ${on ? FIELD_STYLE[f].tile : "bg-surface-2 text-sub/70"}`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{f}</span>
              {on && <Check className="h-3 w-3" aria-label="契約済み" />}
            </li>
          );
        })}
      </ul>
      <ol className="mt-2 divide-y divide-line border-t border-line">
        {next.map((n, i) => {
          const Icon = FIELD_STYLE[n.field].icon;
          const all = more === n.field;
          const ids = all ? n.productIds : n.productIds.slice(0, SHOW);
          return (
            <li key={n.field} className="py-2.5">
              <div className="flex items-start gap-2.5">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${FIELD_STYLE[n.field].tile}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink">
                    <span className="mr-1 text-sub">{i + 1}.</span>
                    {n.field}
                  </span>
                  <span className="block text-[12px] leading-snug text-sub">{n.why}</span>
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 pl-[46px]">
                {ids.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setOpen(id)}
                    className="min-h-11 rounded-full border border-line bg-surface px-3 text-[12px] text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                  >
                    {nameOf(id)}
                  </button>
                ))}
                {n.productIds.length > SHOW && (
                  <button
                    type="button"
                    onClick={() => setMore(all ? null : n.field)}
                    className="min-h-11 rounded-full px-3 text-[12px] text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                  >
                    {all ? "たたむ" : `ほか${n.productIds.length - SHOW}件`}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="border-t border-line py-2 text-[11px] text-sub">商材を押すとカンペが開きます。契約済みの商材から選んでいます。</p>
      {open && (
        <Suspense fallback={null}>
          <TrainingCheatSheet
            productId={open}
            uid={uid}
            onClose={() => setOpen(null)}
            onLearnMore={
              onLearnMore
                ? () => {
                    const id = open;
                    setOpen(null);
                    onLearnMore(id);
                  }
                : undefined
            }
          />
        </Suspense>
      )}
    </section>
  );
}

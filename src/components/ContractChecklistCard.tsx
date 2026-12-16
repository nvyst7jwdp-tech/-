// 顧客の詳しい画面の「契約の日の確認リスト」。提案中・契約済みの商材ごとに、
// 研修の資料（勉強）の確認リストを下からの画面で開き、チェックを端末に残す（出直しを防ぐ）。
import { useEffect, useMemo, useState } from "react";
import { Check, ChevronRight, ClipboardCheck, FileText, Plus, X } from "lucide-react";
import { PRODUCT_MASTER } from "../data/productMaster";
import { FIELD_PRODUCTS, STUDY_FIELDS } from "../data/studyFields";
import { hasTrainingDeck, useTrainingDeck } from "../data/trainingDecks";
import { FIBER_CONTRACT_CHECKLISTS } from "../data/fiberContractChecklists";
import { productIdsFromNames } from "../lib/nextProducts";
import { checkKey, contractChecklist, loadChecked, progressOf, saveChecked } from "../lib/contractChecklist";
import { fetchLatestProposedProducts } from "../services/storeProposals";
import { ModalPortal } from "./ModalPortal";

const nameOf = (id: string) => PRODUCT_MASTER.find((p) => p.id === id)?.name ?? id;

export function ContractChecklistCard({
  uid,
  storeId,
  contractProducts,
}: {
  uid: string;
  storeId: string;
  contractProducts?: string[];
}) {
  const [proposed, setProposed] = useState<string[]>([]);
  const [extra, setExtra] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    setProposed([]);
    setExtra([]);
    fetchLatestProposedProducts(storeId, uid)
      .then((names) => alive && setProposed(productIdsFromNames(names)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [storeId, uid]);

  const contractIds = productIdsFromNames(contractProducts ?? []);
  const ids = [...new Set([...proposed, ...contractIds, ...extra])];

  return (
    <section aria-label="契約の日の確認リスト" className="rounded-card bg-surface px-4 pt-3 pb-1 shadow-card">
      <h3 className="flex items-center gap-1.5 text-[14px] font-semibold text-ink">
        <ClipboardCheck className="h-4 w-4 text-main" aria-hidden="true" />
        契約の日の確認リスト
      </h3>
      <p className="mt-0.5 text-[12px] leading-snug text-sub">必要な書類と聞いておくことを、行く前と当日に確かめます。</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {ids.map((id) => {
          const n = loadChecked(uid, storeId, id).length;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setOpen(id)}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[12px] text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
            >
              {nameOf(id)}
              {proposed.includes(id) && !contractIds.includes(id) && <span className="text-[11px] text-sub">提案中</span>}
              {contractIds.includes(id) && <span className="text-[11px] text-sub">契約済み</span>}
              {n > 0 && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-success-soft px-1.5 text-[11px] text-success-text">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {n}
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-[12px] text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          ほかの商材
        </button>
      </div>
      <p className="border-t border-line py-2 mt-2 text-[11px] text-sub">
        {ids.length === 0 ? "提案中・契約済みの商材がまだありません。「ほかの商材」から選べます。" : "チェックはこの端末に残ります。"}
      </p>

      {picking && (
        <PickSheet
          onPick={(id) => {
            setExtra((cur) => (cur.includes(id) ? cur : [...cur, id]));
            setPicking(false);
            setOpen(id);
          }}
          onClose={() => setPicking(false)}
        />
      )}
      {open && (
        <ChecklistSheet
          uid={uid}
          storeId={storeId}
          productId={open}
          onClose={() => {
            setOpen(null);
            setVersion((v) => v + 1);
          }}
        />
      )}
    </section>
  );
}

function SheetFrame({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-label={label}
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface pt-2 pb-[max(env(safe-area-inset-bottom),12px)] shadow-raised md:max-w-xl"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line-strong/60" />
        <div className="flex items-center justify-between gap-2 px-4 pb-2">
          <h3 className="flex min-w-0 items-center gap-1.5 text-base font-bold text-ink">
            <ClipboardCheck className="h-4.5 w-4.5 shrink-0 text-main-text" strokeWidth={2} />
            <span className="truncate">{label}</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sub transition-none active:bg-surface-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </section>
    </ModalPortal>
  );
}

function PickSheet({ onPick, onClose }: { onPick: (id: string) => void; onClose: () => void }) {
  return (
    <SheetFrame label="商材を選ぶ" onClose={onClose}>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
        {STUDY_FIELDS.map((f) => (
          <div key={f} className="py-2">
            <p className="text-[12px] font-semibold text-sub">{f}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {FIELD_PRODUCTS[f].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onPick(id)}
                  className="min-h-11 rounded-full border border-line bg-surface px-3 text-[12px] text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                >
                  {nameOf(id)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </SheetFrame>
  );
}

function ChecklistSheet({
  uid,
  storeId,
  productId,
  onClose,
}: {
  uid: string;
  storeId: string;
  productId: string;
  onClose: () => void;
}) {
  const deck = useTrainingDeck(productId);
  const loading = hasTrainingDeck(productId) && deck === null;
  const fiber = FIBER_CONTRACT_CHECKLISTS[productId];
  const groups = useMemo(() => contractChecklist(deck ?? undefined, fiber?.groups), [deck, fiber]);
  const [checked, setChecked] = useState<string[]>(() => loadChecked(uid, storeId, productId));
  const { done, total } = progressOf(groups, checked);
  const fromDeck = groups.some((g) => !g.common);

  const toggle = (key: string) => {
    setChecked((cur) => {
      const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
      saveChecked(uid, storeId, productId, next);
      return next;
    });
  };
  const clear = () => {
    setChecked([]);
    saveChecked(uid, storeId, productId, []);
  };
  const latest = (deck?.sources ?? fiber?.sources ?? []).map((s) => s.checkedDate).sort().at(-1);

  return (
    <SheetFrame label={`${nameOf(productId)}の確認リスト`} onClose={onClose}>
      <div className="px-4 pb-2">
        <div className="flex items-center justify-between text-[12px] text-sub">
          <span>
            済み <span className="font-semibold text-ink">{done}</span>／{total}
          </span>
          {done > 0 && (
            <button type="button" onClick={clear} className="min-h-11 px-2 text-main-text transition-none active:bg-surface-2">
              チェックを外す
            </button>
          )}
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full rounded-full bg-success" style={{ width: total ? `${(done / total) * 100}%` : 0 }} />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
        {loading && <p className="py-6 text-center text-[13px] text-sub">読み込んでいます…</p>}
        {!loading && !fromDeck && (
          <p className="mt-1 rounded-control bg-surface-2 px-3 py-2 text-[12px] leading-snug text-sub">
            この商材の確認リストは研修の資料にまだありません。どの商材でも確かめることだけ出しています。書類はカンペと公式ページで確かめてください。
          </p>
        )}
        {!loading &&
          groups.map((g) => (
            <div key={g.title} className="pt-3">
              <p className="flex items-center gap-1 text-[12px] font-semibold text-sub">
                {g.bring && <FileText className="h-3.5 w-3.5 text-main-text" aria-hidden="true" />}
                {g.title}
              </p>
              <ul className="mt-1 divide-y divide-line">
                {g.items.map((t) => {
                  const key = checkKey(g.title, t);
                  const on = checked.includes(key);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => toggle(key)}
                        className="flex min-h-11 w-full items-start gap-2.5 py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${on ? "border-success bg-success text-on-main" : "border-line-strong bg-surface"}`}
                        >
                          {on && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                        <span className={`text-[13px] leading-snug ${on ? "text-sub line-through" : "text-ink"}`}>{t}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        {!loading && (
          <p className="mt-3 flex items-start gap-1 border-t border-line pt-2 text-[11px] leading-snug text-sub">
            <ChevronRight className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            {fromDeck
              ? `${deck ? "研修の資料（勉強）の確認リスト" : "研修の光回線の資料にある公式の申込の流れ"}から${latest ? `（出典の確認日 ${latest} まで）` : ""}。商談前に公式ページで最新を確認してください。`
              : "商談前に公式ページで最新を確認してください。"}
          </p>
        )}
        {!loading && !deck && fiber && (
          <ul className="mt-1 space-y-0.5 pb-1">
            {fiber.sources.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center text-[12px] text-main-text underline underline-offset-2"
                >
                  {s.label}（{s.checkedDate}）
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SheetFrame>
  );
}

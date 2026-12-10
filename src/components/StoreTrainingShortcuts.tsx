import { Suspense, lazy, useEffect, useState } from "react";
import { ClipboardList, Presentation } from "lucide-react";
import { PRODUCT_MASTER, normalizeProductName } from "../data/productMaster";
import { fetchLatestProposedProducts } from "../services/storeProposals";

// カンペと商談モードは押したときに読み込む（店舗タブの表示を重くしない）
const TrainingCheatSheet = lazy(() =>
  import("./TrainingCheatSheet").then((m) => ({ default: m.TrainingCheatSheet }))
);
const StoreDeckOverlay = lazy(() => import("./StoreDeckOverlay").then((m) => ({ default: m.StoreDeckOverlay })));

/** 商材名 → 商材ID（商材マスタにあるものだけ） */
function idsFromNames(names: string[]): { id: string; name: string }[] {
  const out: { id: string; name: string }[] = [];
  for (const raw of names) {
    const name = normalizeProductName(raw.trim());
    const hit = PRODUCT_MASTER.find((p) => p.name === name);
    if (hit && !out.some((x) => x.id === hit.id)) out.push({ id: hit.id, name: hit.name });
  }
  return out;
}

/**
 * 店舗詳細に出す「提案中の商材」。最新の取材で選ばれた提案商材と、契約商材のそれぞれに
 * 「カンペ」「商談モード」のボタンを付ける。押すとその場に重ねて開く（タブは移動しない）。
 */
export function StoreTrainingShortcuts({
  storeId,
  uid,
  contractProducts,
  onLearnMore,
}: {
  storeId?: string;
  uid: string;
  contractProducts?: string[];
  /** カンペの「詳しく学ぶ」：研修タブでその商材の10章を開く */
  onLearnMore?: (productId: string) => void;
}) {
  const [proposed, setProposed] = useState<string[] | null>(null);
  const [deckIds, setDeckIds] = useState<Set<string> | null>(null);
  const [open, setOpen] = useState<{ id: string; kind: "sheet" | "deck" } | null>(null);

  useEffect(() => {
    let active = true;
    setProposed(null);
    if (!storeId) {
      setProposed([]);
      return;
    }
    fetchLatestProposedProducts(storeId, uid)
      .then((names) => active && setProposed(names))
      .catch(() => active && setProposed([]));
    return () => {
      active = false;
    };
  }, [storeId, uid]);

  // 商談資料がある商材か（資料データは別に読み込む）
  useEffect(() => {
    let active = true;
    void import("../data/salesDecks").then((m) => {
      if (!active) return;
      setDeckIds(new Set(PRODUCT_MASTER.filter((p) => m.getSalesDeck(p.id)).map((p) => p.id)));
    });
    return () => {
      active = false;
    };
  }, []);

  const proposedItems = idsFromNames(proposed ?? []);
  const contractItems = idsFromNames(contractProducts ?? []).filter((c) => !proposedItems.some((p) => p.id === c.id));
  const rows = [
    ...proposedItems.map((p) => ({ ...p, label: "提案中" })),
    ...contractItems.map((p) => ({ ...p, label: "契約" })),
  ];

  if (proposed === null) {
    return <p className="mt-2 text-[12px] font-semibold text-sub">提案中の商材を確認しています…</p>;
  }
  if (rows.length === 0) {
    return (
      <p className="mt-2 rounded-control bg-surface-2 px-3 py-2 text-[12px] font-semibold text-sub">
        取材で選んだ提案商材・契約商材はまだありません（研修タブの「現場」から探せます）
      </p>
    );
  }

  return (
    <div className="mt-2 rounded-control border border-line bg-surface-2/60 p-2">
      <p className="mb-1.5 px-0.5 text-[12px] font-bold text-[#6D4FE8]">提案中の商材（研修）</p>
      <ul className="space-y-1.5">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-1.5">
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold text-sub">{r.label}</span>
              <span className="block truncate text-[13px] font-bold text-ink">{r.name}</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen({ id: r.id, kind: "sheet" })}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-control border border-[#6D4FE8] bg-surface px-2.5 text-[12px] font-bold text-[#6D4FE8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              カンペ
            </button>
            {deckIds?.has(r.id) && (
              <button
                type="button"
                onClick={() => setOpen({ id: r.id, kind: "deck" })}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-control bg-[#D2461B] px-2.5 text-[12px] font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <Presentation className="h-4 w-4" aria-hidden="true" />
                商談モード
              </button>
            )}
          </li>
        ))}
      </ul>
      {open && (
        <Suspense fallback={null}>
          {open.kind === "sheet" ? (
            <TrainingCheatSheet
              productId={open.id}
              uid={uid}
              onClose={() => setOpen(null)}
              onLearnMore={
                onLearnMore
                  ? () => {
                      const id = open.id;
                      setOpen(null);
                      onLearnMore(id);
                    }
                  : undefined
              }
            />
          ) : (
            <StoreDeckOverlay productId={open.id} onClose={() => setOpen(null)} />
          )}
        </Suspense>
      )}
    </div>
  );
}

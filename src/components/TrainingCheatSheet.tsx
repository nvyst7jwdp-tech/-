import { useEffect, useMemo, useState } from "react";
import { BookOpen, Calculator, CalendarCheck, ChevronDown, ChevronLeft, ChevronUp } from "lucide-react";
import { formatCheckedDate, getFieldSheet, pushRecent } from "../data/trainingField";
import { ModalPortal } from "./ModalPortal";
import { requestSim } from "../lib/simRequest";
import { canSimulate as hasSim } from "../data/simCategories";

/**
 * 1枚カンペ（現場用）。スマホ1画面に収まるよう、要点だけを出す。演出は付けない。
 * 下に「試算する」（試算できる商材だけ）「詳しく学ぶ」を固定（片手で押せる位置）。
 * body 直下に出す（下部ナビや画面切替の動きの影響を受けないように）。
 */
export function TrainingCheatSheet({
  productId,
  uid,
  onClose,
  onLearnMore,
  inTraining,
}: {
  productId: string;
  /** 渡すと「最近見た商材」に記録する */
  uid?: string;
  onClose: () => void;
  /** 「詳しく学ぶ」：その商材の10章を開く。無ければボタンを出さない */
  onLearnMore?: () => void;
  /** 研修タブから開くときだけ、研修と同じ色にする */
  inTraining?: boolean;
}) {
  const canSim = hasSim(productId);
  const sheet = useMemo(() => getFieldSheet(productId), [productId]);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    if (uid && sheet) pushRecent(uid, productId);
  }, [uid, productId, sheet]);

  // 戻るキー（Esc）で閉じる
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!sheet) return null;
  const unchecked = !sheet.priceCheckedDate;

  return (
    <ModalPortal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${sheet.productName} カンペ`}
        className={`fixed inset-0 z-50 flex flex-col bg-canvas ${inTraining ? "tr-theme" : ""}`}
      >
        {/* 上：戻る・商材名・料金確認日 */}
        <div className="shrink-0 border-b border-line bg-surface px-2 pb-2 pt-[max(env(safe-area-inset-top),8px)]">
          <div className="mx-auto flex w-full max-w-md items-center gap-1">
            <button
              type="button"
              onClick={onClose}
              aria-label="カンペを閉じる"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-main-text hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-sub">{sheet.genre}・カンペ</p>
              <h2 className="truncate text-[17px] font-bold leading-tight text-accent">{sheet.productName}</h2>
            </div>
          </div>
          <div className="mx-auto mt-1.5 w-full max-w-md px-1 [@media(max-height:700px)]:mt-1">
            <p
              className={`flex items-center gap-1.5 rounded-control px-2.5 py-1.5 text-[13px] font-bold [@media(max-height:700px)]:py-1 ${
                unchecked ? "bg-main text-white" : "bg-accent/10 text-accent"
              }`}
            >
              <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              料金の最終確認日：{formatCheckedDate(sheet.priceCheckedDate)}
              {unchecked && <span className="font-semibold">（金額は公式で確認）</span>}
            </p>
          </div>
        </div>

        {/* 中：料金の要点・断り文句 */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-md space-y-4 px-3 py-3 [@media(max-height:700px)]:space-y-2.5 [@media(max-height:700px)]:py-2">
            <section aria-labelledby="cs-price">
              <h3 id="cs-price" className="mb-1.5 [@media(max-height:700px)]:mb-1 text-[13px] font-bold text-main">
                料金の要点
              </h3>
              {sheet.pricePoints.length > 0 ? (
                <ul className="space-y-1.5 [@media(max-height:700px)]:space-y-1">
                  {sheet.pricePoints.map((p, i) => (
                    <li key={i} className="rounded-control border border-line bg-surface px-3 py-2 text-[14px] leading-snug text-ink [@media(max-height:700px)]:py-1.5 [@media(max-height:700px)]:text-[13px]">
                      {p}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-sub">料金の要点は未登録です（公式で確認）</p>
              )}
            </section>

            <section aria-labelledby="cs-faq">
              <h3 id="cs-faq" className="mb-1.5 [@media(max-height:700px)]:mb-1 text-[13px] font-bold text-main">
                よく出る断り文句と返し方
              </h3>
              {sheet.faqs.length > 0 ? (
                <ul className="space-y-1.5 [@media(max-height:700px)]:space-y-1">
                  {sheet.faqs.map((f, i) => {
                    const open = openFaq === i;
                    return (
                      <li key={i} className="overflow-hidden rounded-control border border-line bg-surface">
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() => setOpenFaq(open ? null : i)}
                          className="flex min-h-[48px] w-full items-center gap-2 px-3 py-2 text-left text-[14px] font-bold leading-snug text-ink [@media(max-height:700px)]:min-h-[44px] [@media(max-height:700px)]:py-1.5 [@media(max-height:700px)]:text-[13px]"
                        >
                          <span className="min-w-0 flex-1">{f.question}</span>
                          {open ? (
                            <ChevronUp className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-5 w-5 shrink-0 text-sub" aria-hidden="true" />
                          )}
                        </button>
                        {open && (
                          <p className="border-t border-line bg-accent/5 px-3 py-2 text-[14px] leading-relaxed text-ink">
                            {f.answer}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-sub">断り文句は未登録です</p>
              )}
            </section>
          </div>
        </div>

        {/* 下：主なボタン（親指が届く位置に固定） */}
        <div className="shrink-0 border-t border-line bg-surface px-3 pt-2 pb-[max(env(safe-area-inset-bottom),10px)]">
          <div className={`mx-auto grid w-full max-w-md ${onLearnMore && canSim ? "grid-cols-2" : "grid-cols-1"} gap-2`}>
            {canSim ? (
            <button
              type="button"
              onClick={() => {
                // シミュレーションタブを開き、この商材の試算を開く
                const id = productId;
                onClose();
                requestSim(id);
              }}
              className="flex min-h-[56px] [@media(max-height:700px)]:min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-control bg-surface px-1 text-[13px] font-bold text-ink shadow-card transition-none [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <Calculator className="h-5 w-5" aria-hidden="true" />
              試算する
            </button>
            ) : null}
            {onLearnMore ? (
              <button
                type="button"
                onClick={onLearnMore}
                className="flex min-h-[56px] [@media(max-height:700px)]:min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-control bg-accent px-1 text-[13px] font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                詳しく学ぶ
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}

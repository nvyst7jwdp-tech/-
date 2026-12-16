// メニューの「データを書き出す」（リーダー・管理者だけ）：顧客か訪問の結果を CSV で書き出す。
// iPhone・iPad では共有シート（「ファイルに保存」など）、共有できない端末ではファイルとして保存する。
// 開いたときに先に読み込んでおき、「書き出す」を押した流れのまま共有する（iPhone は押してから時間がたつと共有を開けないため）。
import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, Store, X, CalendarCheck } from "lucide-react";
import { ModalPortal } from "./ModalPortal";
import { PRODUCT_MASTER } from "../data/productMaster";
import { fetchStores, type StoreRecord } from "../services/storesService";
import { fetchAllVisitLogs } from "../services/visitLogService";
import { getTodayDateString } from "../services/homeDataService";
import type { VisitLog } from "../lib/visitLog";
import type { UserProfile } from "../types/gurupo";
import { csvFileName, customerCsv, visitCsv } from "../lib/csvExport";

type Kind = "customers" | "visits";
const productName = (id: string) => PRODUCT_MASTER.find((p) => p.id === id)?.name ?? id;

/** 共有か保存。共有できない・押してから時間がたって共有を開けないときはファイルとして保存する */
async function saveCsv(name: string, csv: string): Promise<"done" | "cancelled" | "unsupported"> {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const file = typeof File !== "undefined" ? new File([blob], name, { type: "text/csv" }) : null;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (file && nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: name });
      return "done";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return "cancelled";
      // NotAllowedError など：ファイルとして保存に進む
    }
  }
  const a = document.createElement("a");
  if (!("download" in a)) return "unsupported";
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  // すぐ消すと保存の名前が付かないことがあるので、少し待ってから片付ける
  window.setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 30_000);
  return "done";
}

export function DataExportSheet({ profile, onClose, onDone }: { profile: UserProfile; onClose: () => void; onDone: (msg: string) => void }) {
  const [kind, setKind] = useState<Kind>("customers");
  const [data, setData] = useState<{ stores: StoreRecord[]; logs: VisitLog[] } | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchStores(profile), fetchAllVisitLogs()])
      .then(([stores, logs]) => active && setData({ stores, logs }))
      .catch((err) => active && setError(err instanceof Error ? err.message : "読み込めませんでした。"));
    return () => {
      active = false;
    };
  }, [profile]);

  const count = data ? (kind === "customers" ? data.stores.length : data.logs.length) : 0;

  const run = async () => {
    if (!data || busy) return;
    setNotice("");
    if (count === 0) {
      setNotice("書き出すデータがありません");
      return;
    }
    const today = getTodayDateString();
    const csv = kind === "customers" ? customerCsv(data.stores, data.logs, productName) : visitCsv(data.logs, data.stores);
    const name = csvFileName(kind === "customers" ? "顧客" : "訪問の結果", today);
    setBusy(true);
    const r = await saveCsv(name, csv);
    setBusy(false);
    if (r === "unsupported") {
      setNotice("この端末のブラウザでは書き出せません。パソコンのブラウザか、iPhone・iPad の Safari で試してください。");
      return;
    }
    if (r === "done") onDone(`${name} を書き出しました`);
  };

  const rows: { id: Kind; label: string; sub: string; Icon: typeof Store; n: number | null }[] = [
    { id: "customers", label: "顧客", sub: "店名・住所・ジャンル・ステータス・担当・契約商材・次の連絡の日", Icon: Store, n: data ? data.stores.length : null },
    { id: "visits", label: "訪問の結果", sub: "日付・店名・担当・結果・理由・次の連絡の日", Icon: CalendarCheck, n: data ? data.logs.length : null },
  ];

  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-label="データを書き出す"
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[88dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface pt-2 pb-[max(env(safe-area-inset-bottom),12px)] shadow-raised md:max-w-xl"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line-strong/60" />
        <div className="flex items-center justify-between gap-2 px-4">
          <h3 className="flex min-w-0 items-center gap-1.5 text-base font-bold text-ink">
            <FileSpreadsheet className="h-4.5 w-4.5 shrink-0 text-main-text" strokeWidth={2} />
            <span className="truncate">データを書き出す</span>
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
        <p className="px-4 pb-2 text-[12px] leading-relaxed text-sub">
          CSV（Excel で開けます）で書き出します。メモと電話番号は入れません。
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div role="radiogroup" aria-label="書き出すもの" className="divide-y divide-line border-y border-line">
            {rows.map((r) => {
              const on = kind === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setKind(r.id);
                    setNotice("");
                  }}
                  className={`flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left transition-none [-webkit-tap-highlight-color:transparent] ${on ? "bg-main-soft" : "active:bg-surface-2"}`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${on ? "bg-surface text-main-text" : "bg-surface-2 text-sub"}`}>
                    <r.Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[15px] ${on ? "font-semibold text-main-text" : "text-ink"}`}>{r.label}</span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-sub">{r.sub}</span>
                  </span>
                  <span className="shrink-0 text-[13px] tabular-nums text-sub">{r.n === null ? "…" : `${r.n}件`}</span>
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-main" : "border-line-strong"}`}
                  >
                    {on && <span className="h-2.5 w-2.5 rounded-full bg-main" />}
                  </span>
                </button>
              );
            })}
          </div>
          {error && (
            <p role="alert" className="px-4 pt-3 text-[13px] text-error-text">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="px-4 pt-3 text-[13px] text-warning-text">
              {notice}
            </p>
          )}
        </div>
        <div className="px-4 pt-3">
          <button
            type="button"
            disabled={!data || busy}
            onClick={() => void run()}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-control bg-main px-4 text-sm font-semibold text-on-main disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {data ? "書き出す" : "読み込んでいます…"}
          </button>
        </div>
      </section>
    </ModalPortal>
  );
}

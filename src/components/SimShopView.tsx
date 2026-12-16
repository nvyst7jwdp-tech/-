// 試算の結果を、お店（店主）に見せる1枚。営業用の注記は出さず、今との差を大きく出す。
// 「画像で送る」で同じ中身の画像を作り、LINE などに送れる（送れない端末では画像を保存する）。
import { useEffect, useState } from "react";
import { Send, X } from "lucide-react";
import { yen } from "./SimParts";
import { isOffline, notifyOffline } from "../lib/network";

export interface ShopShare {
  /** 種類の名前（例：電気・光回線） */
  kind: string;
  /** 比べた条件（例：「エリア：九州」） */
  conditions: string[];
  /** 今の契約の名前（例：九州電力・従量電灯B） */
  currentName?: string;
}

export interface ShopData {
  kind: string;
  name: string;
  plan?: string;
  currentLabel?: string;
  current: number;
  monthly: number;
  /** 今 − この商材（プラスなら下がる） */
  diff: number;
  initial?: number;
  payback?: number | null;
  conditions: string[];
  /** 計算した日（YYYY年M月D日） */
  asOf: string;
}

export function todayJa(d = new Date()): string {
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

/** 差の見出し（お店向けの言い方） */
export function diffHeadline(diff: number): { text: string; tone: "down" | "up" | "same" } {
  const d = Math.round(diff);
  if (d > 0) return { text: `月 約${yen(d)} 下がる見込み`, tone: "down" };
  if (d < 0) return { text: `月 約${yen(d)} 上がる見込み`, tone: "up" };
  return { text: "今とほぼ同じ", tone: "same" };
}

export function shopRows(s: ShopData): [string, string][] {
  const rows: [string, string][] = [];
  if (s.diff !== 0) rows.push(["1年の目安", `約${yen(s.diff * 12)} ${s.diff > 0 ? "下がる" : "上がる"}（この月×12）`]);
  rows.push(["始めるときの費用", s.initial ? yen(s.initial) : "0円"]);
  if (s.initial && s.payback) rows.push(["費用をとり戻すまで", `約${s.payback}か月`]);
  return rows;
}

export const SHOP_NOTE = (asOf: string) =>
  `${asOf}時点の公式の料金（税込）をもとに、同じ条件で計算した目安です。実際の請求額は、使い方や毎月の調整額などで変わります。お申し込みの前に、最新の料金をご案内します。`;

export function SimShopView({ data, onClose }: { data: ShopData; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const head = diffHeadline(data.diff);
  const max = Math.max(data.current, data.monthly, 1);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const send = async () => {
    if (isOffline()) {
      notifyOffline();
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const blob = await drawShopImage(data);
      const file = new File([blob], `料金のくらべ_${data.name}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${data.kind}の料金のくらべ` });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        setMsg("画像を保存しました");
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setMsg("画像を作れませんでした。もう一度お試しください");
    } finally {
      setBusy(false);
    }
  };

  const tone = head.tone === "down" ? "text-success-text" : head.tone === "up" ? "text-error-text" : "text-ink";
  return (
    <div role="dialog" aria-modal="true" aria-label="お店に見せる" className="fixed inset-0 z-50 flex flex-col bg-canvas">
      <div className="flex shrink-0 items-center justify-between px-3 pt-[max(env(safe-area-inset-top),0.5rem)]">
        <p className="px-1 text-[12px] text-sub">お店に見せる画面</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="flex h-11 w-11 items-center justify-center rounded-full text-sub transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <article className="mx-auto max-w-xl rounded-card bg-surface px-5 py-6 shadow-card md:px-8 md:py-8">
          <p className="text-[13px] text-sub">{data.kind}の料金のくらべ</p>
          <h2 className="mt-1 text-[20px] leading-snug font-semibold text-ink md:text-[24px]">
            {data.name}
            {data.plan && <span className="ml-1 text-[14px] font-normal text-sub">（{data.plan}）</span>}
            <span className="block text-[15px] font-normal text-sub">にすると</span>
          </h2>
          <p className={`mt-4 text-[30px] leading-tight font-semibold tracking-tight md:text-[38px] ${tone}`}>{head.text}</p>

          <dl className="mt-6 space-y-3">
            {[
              { label: `今${data.currentLabel ? `（${data.currentLabel}）` : ""}`, v: data.current, now: true },
              { label: data.name, v: data.monthly, now: false },
            ].map((b) => (
              <div key={b.label}>
                <div className="flex items-baseline justify-between gap-3 text-[14px]">
                  <dt className="min-w-0 truncate text-sub">{b.label}</dt>
                  <dd className="shrink-0 text-ink">
                    <span className="text-[20px] font-semibold">{Math.round(b.v).toLocaleString("ja-JP")}</span>
                    <span className="ml-0.5 text-[12px] text-sub">円／月</span>
                  </dd>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full rounded-full ${b.now ? "bg-sub/40" : "bg-main"}`} style={{ width: `${Math.max(4, (b.v / max) * 100)}%` }} />
                </div>
              </div>
            ))}
          </dl>

          <dl className="mt-6 divide-y divide-line border-y border-line text-[14px]">
            {shopRows(data).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 py-2.5">
                <dt className="text-sub">{k}</dt>
                <dd className="text-right text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          {data.conditions.length > 0 && (
            <>
              <h3 className="mt-5 text-[13px] text-sub">比べた条件</h3>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {data.conditions.map((c) => (
                  <li key={c} className="rounded-full bg-surface-2 px-2.5 py-1 text-[12px] text-ink">
                    {c}
                  </li>
                ))}
              </ul>
            </>
          )}
          <p className="mt-5 text-[12px] leading-relaxed text-sub">{SHOP_NOTE(data.asOf)}</p>
        </article>
      </div>
      <div className="shrink-0 border-t border-line bg-surface px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 flex-1 rounded-control border border-line bg-surface text-[15px] text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
          >
            閉じる
          </button>
          <button
            type="button"
            onClick={send}
            disabled={busy}
            className="flex min-h-12 flex-[2] items-center justify-center gap-2 rounded-control bg-main text-[15px] font-semibold text-on-main disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {busy ? "画像を作っています…" : "画像で送る"}
          </button>
        </div>
        {msg && (
          <p className="mx-auto mt-2 max-w-xl text-center text-[12px] text-sub" role="status">
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}

/** 画面と同じ中身の画像（縦長 1080×可変）を作る。色は index.css の決まった色を読む */
export async function drawShopImage(s: ShopData): Promise<Blob> {
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  const C = {
    surface: color("surface"),
    surface2: color("surface-2"),
    line: color("line"),
    ink: color("ink"),
    sub: color("sub"),
    main: color("main"),
    down: color("success-text"),
    up: color("error-text"),
  };
  const FONT = `-apple-system, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", sans-serif`;
  const W = 1080;
  const PAD = 72;
  const inner = W - PAD * 2;
  const measure = document.createElement("canvas").getContext("2d")!;
  const wrap = (text: string, font: string, width: number): string[] => {
    measure.font = font;
    const lines: string[] = [];
    let line = "";
    for (const ch of [...text]) {
      if (measure.measureText(line + ch).width > width && line) {
        lines.push(line);
        line = ch;
      } else line += ch;
    }
    if (line) lines.push(line);
    return lines;
  };
  const head = diffHeadline(s.diff);
  const fTitle = `600 54px ${FONT}`;
  const fHead = `700 76px ${FONT}`;
  const fBody = `400 34px ${FONT}`;
  const fSmall = `400 28px ${FONT}`;
  const titleLines = wrap(s.name, fTitle, inner);
  const planLines = s.plan ? wrap(s.plan, fSmall, inner) : [];
  const headLines = wrap(head.text, fHead, inner);
  const note = wrap(SHOP_NOTE(s.asOf), fSmall, inner);
  const condText = s.conditions.join("／");
  const cond = condText ? wrap(condText, fSmall, inner) : [];
  const rows = shopRows(s);
  const H =
    PAD + 48 + titleLines.length * 68 + planLines.length * 42 + 52 + headLines.length * 92 + 40 + 2 * 120 + 30 + rows.length * 72 + 40 + (cond.length ? 50 + cond.length * 42 + 30 : 0) + note.length * 42 + PAD;

  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = C.surface;
  g.fillRect(0, 0, W, H);
  g.textBaseline = "top";
  let y = PAD;
  const text = (t: string, font: string, fill: string, x = PAD, align: CanvasTextAlign = "left") => {
    g.font = font;
    g.fillStyle = fill;
    g.textAlign = align;
    g.fillText(t, x, y);
  };
  text(`${s.kind}の料金のくらべ`, fSmall, C.sub);
  y += 48;
  for (const l of titleLines) {
    text(l, fTitle, C.ink);
    y += 68;
  }
  for (const l of planLines) {
    text(l, fSmall, C.sub);
    y += 42;
  }
  text("にすると", fBody, C.sub);
  y += 52;
  for (const l of headLines) {
    text(l, fHead, head.tone === "down" ? C.down : head.tone === "up" ? C.up : C.ink);
    y += 92;
  }
  y += 40;
  const max = Math.max(s.current, s.monthly, 1);
  const bars: [string, number, string][] = [
    [`今${s.currentLabel ? `（${s.currentLabel}）` : ""}`, s.current, C.sub],
    [s.name, s.monthly, C.main],
  ];
  for (const [label, v, fill] of bars) {
    const shortLabel = wrap(label, fBody, inner - 360)[0] ?? label;
    text(shortLabel, fBody, C.sub);
    text(`${Math.round(v).toLocaleString("ja-JP")}円／月`, `600 40px ${FONT}`, C.ink, W - PAD, "right");
    y += 58;
    g.fillStyle = C.surface2;
    roundRect(g, PAD, y, inner, 26, 13);
    g.fill();
    g.globalAlpha = fill === C.sub ? 0.45 : 1;
    g.fillStyle = fill;
    roundRect(g, PAD, y, Math.max(26, (v / max) * inner), 26, 13);
    g.fill();
    g.globalAlpha = 1;
    y += 62;
  }
  y += 30;
  g.fillStyle = C.line;
  g.fillRect(PAD, y, inner, 2);
  for (const [k, v] of rows) {
    y += 20;
    text(k, fBody, C.sub);
    text(v, fBody, C.ink, W - PAD, "right");
    y += 52;
    g.fillStyle = C.line;
    g.fillRect(PAD, y, inner, 2);
  }
  y += 40;
  if (cond.length) {
    text("比べた条件", fSmall, C.sub);
    y += 50;
    for (const l of cond) {
      text(l, fSmall, C.ink);
      y += 42;
    }
    y += 30;
  }
  for (const l of note) {
    text(l, fSmall, C.sub);
    y += 42;
  }
  return new Promise((resolve, reject) => cv.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

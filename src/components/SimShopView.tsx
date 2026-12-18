// 試算の結果を、お店（店主）に見せる1枚。試算タブと同じミントの見た目（白い地・枠と影なし・細い区切り線）。
// 営業用の注記と出典は出さない。「画像で送る」で同じ中身・同じ色の画像を作り、LINE などに送れる（送れない端末では画像を保存する）。
import { useEffect, useState } from "react";
import { Share, X } from "lucide-react";
import { isOffline, notifyOffline } from "../lib/network";
import { monthTicks, niceStep, stairPath, tickLabel } from "../lib/simChart";
import { SHOP_NOTE, cellDiff, cellYen, periodTiles, shopHeadline, startRows, type CompareRow } from "../lib/simShop";
import { StairChart } from "./SimStairChart";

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
  /** 内訳をくらべる表（今の契約と商材の両方に内訳があるときだけ。なければ空） */
  table: CompareRow[];
  conditions: string[];
  /** 計算した日（YYYY年M月D日） */
  asOf: string;
}

export function todayJa(d = new Date()): string {
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

const n = (v: number) => Math.round(v).toLocaleString("ja-JP");
const TONE = { down: "text-sim-down", up: "text-sim-up", same: "text-sim-sub" } as const;
const LABEL = "text-[13px] text-sim-sub";

export function SimShopView({ data, onClose }: { data: ShopData; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const head = shopHeadline(data.diff);
  const max = Math.max(data.current, data.monthly, 1);
  const tone = head.tone === "same" ? "text-sim-ink" : TONE[head.tone];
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

  const bars: { label: string; v: number; now: boolean }[] = [
    { label: `いま${data.currentLabel ? `（${data.currentLabel}）` : ""}`, v: data.current, now: true },
    { label: data.name, v: data.monthly, now: false },
  ];
  const totalDiff = cellDiff(Math.round(data.monthly) - Math.round(data.current));

  // 1 見出し・2 棒・3 札
  const top = (
    <>
      <p className={LABEL}>{data.kind}の料金のくらべ</p>
      <h2 className="mt-1 text-[17px] leading-snug font-bold break-words text-sim-ink">
        {data.name}にすると
        {data.plan && <span className="block text-[12px] font-normal text-sim-sub">{data.plan}</span>}
      </h2>
      <p className="mt-3 leading-tight font-bold text-sim-ink">
        {head.tone === "same" ? (
          <span className="text-[26px] lg:text-[32px]">{head.post}</span>
        ) : (
          <>
            <span className="text-[19px] md:text-[22px] lg:text-[28px]">月 </span>
            <span className={`text-[40px] leading-none tracking-tight md:text-[44px] lg:text-[58px] ${tone}`}>{n(head.amount)}</span>
            <span className="text-[19px] whitespace-nowrap md:text-[22px] lg:text-[28px]"> 円 {head.post}</span>
          </>
        )}
      </p>

      <dl className="mt-5 space-y-4">
        {bars.map((b) => (
          <div key={b.label}>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="min-w-0 text-[15px] leading-snug break-words text-sim-ink">{b.label}</dt>
              <dd className="shrink-0 text-sim-ink">
                <span className="text-[22px] leading-none font-bold">{n(b.v)}</span>
                <span className="ml-0.5 text-[13px] font-semibold">円</span>
              </dd>
            </div>
            <div className="mt-2 h-3.5">
              <div className={`h-full rounded-full ${b.now ? "bg-sim-seg" : "bg-sim-accent"}`} style={{ width: `${Math.max(4, (b.v / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </dl>

      {head.tone !== "same" && (
        <section aria-label="どれくらい変わるか" className="mt-6">
          <h3 className={LABEL}>どれくらい変わるか</h3>
          <ul className="mt-2 grid grid-cols-3 gap-2.5">
            {periodTiles(data.diff).map((t) => (
              <li key={t.label} className="rounded-[18px] bg-sim-accent-soft/40 px-1 py-4 text-center">
                <span className="block text-[13px] text-sim-sub">{t.label}</span>
                <span className={`mt-1 block whitespace-nowrap ${tone}`}>
                  <span className={`leading-none font-bold md:text-[19px] ${n(t.yen).length > 6 ? "text-[15px]" : "text-[18px]"}`}>{n(t.yen)}</span>
                  <span className="ml-0.5 text-[11px] font-semibold">円</span>
                </span>
                {t.note && <span className="mt-1 block text-[11px] leading-snug text-sim-sub">{t.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );

  // 4 3年でたまる差
  const chart = head.tone !== "same" && (
    <section aria-label="3年でたまる差" className="mt-6">
      <h3 className={`${LABEL} px-5 md:px-8 lg:px-0`}>3年でたまる差</h3>
      <div className="mt-2 lg:-ml-14">
        <StairChart diff={data.diff} chartMonths={36} caption={false} />
      </div>
    </section>
  );

  // 5 内訳をくらべる表・6 始めるとき・7 条件と注意・8 画像で送る
  const cell = "py-3 text-right text-[14px] tabular-nums";
  const bottom = (
    <>
      {data.table.length > 0 && (
        <section aria-label="内訳をくらべる（1か月）">
          <h3 className={LABEL}>内訳をくらべる（1か月）</h3>
          <table className="mt-1 w-full border-collapse">
            <thead>
              <tr className="border-b border-sim-line text-[12px] text-sim-sub">
                <th scope="col" className="py-2 text-left font-normal">
                  項目
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  いま
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  変えたら
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  差
                </th>
              </tr>
            </thead>
            <tbody>
              {data.table.map((r) => {
                const d = cellDiff(r.diff);
                return (
                  <tr key={r.label} className="border-b border-sim-line">
                    <th scope="row" className="py-3 pr-2 text-left text-[14px] font-normal break-words text-sim-ink">
                      {r.label}
                    </th>
                    <td className={`${cell} text-sim-ink`}>{cellYen(r.now)}</td>
                    <td className={`${cell} pl-3 text-sim-ink`}>{cellYen(r.next)}</td>
                    <td className={`${cell} pl-3 font-bold ${TONE[d.tone]}`}>{d.text}</td>
                  </tr>
                );
              })}
              <tr>
                <th scope="row" className="py-3 pr-2 text-left text-[14px] font-bold text-sim-ink">
                  月の合計
                </th>
                <td className={`${cell} font-bold text-sim-ink`}>{n(data.current)}円</td>
                <td className={`${cell} pl-3 font-bold text-sim-ink`}>{n(data.monthly)}円</td>
                <td className={`${cell} pl-3 font-bold ${TONE[totalDiff.tone]}`}>{totalDiff.text}</td>
              </tr>
            </tbody>
          </table>
        </section>
      )}

      <section aria-label="始めるとき" className={data.table.length > 0 ? "mt-5" : ""}>
        <h3 className={LABEL}>始めるとき</h3>
        <dl className="mt-1 divide-y divide-sim-line border-t border-sim-line">
          {startRows(data.initial, data.payback).map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-3 py-3">
              <dt className="text-[14px] text-sim-sub">{k}</dt>
              <dd className="text-right text-[15px] font-bold text-sim-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {data.conditions.length > 0 && (
        <section aria-label="くらべた条件" className="mt-5">
          <h3 className={LABEL}>くらべた条件</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {data.conditions.map((c) => (
              <li key={c} className="rounded-full bg-sim-seg/70 px-3 py-1.5 text-[12.5px] text-sim-ink">
                {c}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-4 text-[12px] leading-relaxed text-sim-sub">{SHOP_NOTE(data.asOf)}</p>

      <button
        type="button"
        onClick={send}
        disabled={busy}
        className="mt-5 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-sim-accent text-[16px] font-bold text-sim-ink disabled:opacity-60 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] [-webkit-tap-highlight-color:transparent]"
      >
        <Share className="h-4 w-4" aria-hidden="true" />
        {busy ? "画像を作っています…" : "画像で送る"}
      </button>
      {msg && (
        <p className="mt-2 text-center text-[12px] text-sim-sub" role="status">
          {msg}
        </p>
      )}
    </>
  );

  return (
    <div role="dialog" aria-modal="true" aria-label="お店に見せる" className="gurupo-sim-fade fixed inset-0 z-50 overflow-y-auto bg-sim-bg text-sim-ink">
      <button
        type="button"
        onClick={onClose}
        aria-label="閉じる"
        className="fixed top-[max(env(safe-area-inset-top),0.5rem)] right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-sim-bg text-sim-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-sim-seg"
      >
        <X className="h-6 w-6" aria-hidden="true" />
      </button>
      {/* スマホ・iPad縦は1列、iPad横・PCは2列（左＝見出し〜グラフ、右＝表〜画像で送る） */}
      <div className="mx-auto max-w-2xl pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)] lg:grid lg:min-h-full lg:max-w-none lg:grid-cols-2 lg:divide-x lg:divide-sim-line lg:pt-0 lg:pb-0">
        <div className="lg:py-12 lg:pr-12 lg:pl-14">
          <div className="px-5 pr-14 md:px-8 lg:px-0">{top}</div>
          {chart}
        </div>
        <div className="mt-6 px-5 md:px-8 lg:mt-0 lg:px-12 lg:py-12">{bottom}</div>
      </div>
    </div>
  );
}

/** 画面と同じ中身・同じ色の画像（横1080・縦は中身に合わせる）を作る。色は index.css の決まった色を読む */
export async function drawShopImage(s: ShopData): Promise<Blob> {
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  const C = {
    bg: color("sim-bg"),
    ink: color("sim-ink"),
    sub: color("sim-sub"),
    line: color("sim-line"),
    seg: color("sim-seg"),
    accent: color("sim-accent"),
    soft: color("sim-accent-soft"),
    down: color("sim-down"),
    up: color("sim-up"),
  };
  const FONT = `-apple-system, "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", sans-serif`;
  const W = 1080;
  const PAD = 64;
  const inner = W - PAD * 2;
  const font = (px: number, weight = 400) => `${weight} ${px}px ${FONT}`;
  const head = shopHeadline(s.diff);
  const toneColor = head.tone === "down" ? C.down : head.tone === "up" ? C.up : C.ink;
  const changes = head.tone !== "same";

  // 2回なぞる：1回目は高さを測るだけ、2回目に描く
  const paint = (g: CanvasRenderingContext2D, draw: boolean): number => {
    g.textBaseline = "top";
    let y = PAD;
    const width = (t: string, f: string) => {
      g.font = f;
      return g.measureText(t).width;
    };
    const wrap = (t: string, f: string, w: number): string[] => {
      const lines: string[] = [];
      let line = "";
      for (const ch of [...t]) {
        if (width(line + ch, f) > w && line) {
          lines.push(line);
          line = ch;
        } else line += ch;
      }
      if (line) lines.push(line);
      return lines;
    };
    const text = (t: string, f: string, fill: string, x = PAD, align: CanvasTextAlign = "left", yy = y) => {
      if (!draw) return;
      g.font = f;
      g.fillStyle = fill;
      g.textAlign = align;
      g.fillText(t, x, yy);
    };
    const rule = (yy = y) => {
      if (!draw) return;
      g.fillStyle = C.line;
      g.fillRect(PAD, yy, inner, 2);
    };
    const pill = (x: number, yy: number, w: number, h: number, fill: string) => {
      if (!draw) return;
      g.fillStyle = fill;
      roundRect(g, x, yy, w, h, Math.min(h / 2, 40));
      g.fill();
    };

    // 1 見出し
    text(`${s.kind}の料金のくらべ`, font(30), C.sub);
    y += 48;
    for (const l of wrap(`${s.name}にすると`, font(42, 700), inner)) {
      text(l, font(42, 700), C.ink);
      y += 58;
    }
    if (s.plan)
      for (const l of wrap(s.plan, font(28), inner)) {
        text(l, font(28), C.sub);
        y += 40;
      }
    y += 26;
    if (changes) {
      const fS = font(56, 700);
      const fL = font(116, 700);
      const amount = Math.round(head.amount).toLocaleString("ja-JP");
      const parts: [string, string, string][] = [
        ["月 ", fS, C.ink],
        [amount, fL, toneColor],
        [" 円", fS, C.ink],
      ];
      let x = PAD;
      for (const [t, f, fill] of parts) {
        text(t, f, fill, x, "left", f === fL ? y : y + 52);
        x += width(t, f);
      }
      const post = ` ${head.post}`;
      if (x + width(post, fS) <= W - PAD) {
        text(post, fS, C.ink, x, "left", y + 52);
        y += 132;
      } else {
        y += 132;
        text(head.post, fS, C.ink);
        y += 76;
      }
    } else {
      text(head.post, font(64, 700), C.ink);
      y += 92;
    }
    y += 30;

    // 2 いまと商材の棒
    const max = Math.max(s.current, s.monthly, 1);
    const bars: [string, number, string][] = [
      [`いま${s.currentLabel ? `（${s.currentLabel}）` : ""}`, s.current, C.seg],
      [s.name, s.monthly, C.accent],
    ];
    for (const [label, v, fill] of bars) {
      const amount = `${Math.round(v).toLocaleString("ja-JP")}`;
      const amountW = width(amount, font(56, 700)) + width("円", font(30, 600)) + 8;
      const lines = wrap(label, font(36), inner - amountW - 30);
      text("円", font(30, 600), C.ink, W - PAD, "right", y + 22);
      text(amount, font(56, 700), C.ink, W - PAD - width("円", font(30, 600)) - 8, "right", y - 4);
      for (const l of lines) {
        text(l, font(36), C.ink);
        y += 50;
      }
      y += 20;
      pill(PAD, y, Math.max(34, (v / max) * inner), 34, fill);
      y += 34 + 40;
    }

    if (changes) {
      // 3 1か月・1年・3年の札
      y += 14;
      text("どれくらい変わるか", font(30), C.sub);
      y += 54;
      const tiles = periodTiles(s.diff);
      const gap = 24;
      const tw = (inner - gap * 2) / 3;
      const th = 220;
      tiles.forEach((t, i) => {
        const x = PAD + i * (tw + gap);
        if (draw) {
          g.globalAlpha = 0.45;
          g.fillStyle = C.soft;
          roundRect(g, x, y, tw, th, 44);
          g.fill();
          g.globalAlpha = 1;
        }
        const cx = x + tw / 2;
        text(t.label, font(30), C.sub, cx, "center", y + 34);
        const num = t.yen.toLocaleString("ja-JP");
        const nw = width(num, font(48, 700));
        const uw = width("円", font(28, 600));
        const sx = cx - (nw + uw + 6) / 2;
        text(num, font(48, 700), toneColor, sx, "left", y + 84);
        text("円", font(28, 600), toneColor, sx + nw + 6, "left", y + 102);
        if (t.note) text(t.note, font(24), C.sub, cx, "center", y + 160);
      });
      y += th + 54;

      // 4 3年でたまる差（階段のグラフ）
      text("3年でたまる差", font(30), C.sub);
      y += 54;
      const ch = 380;
      const right = 96;
      const topPad = 30;
      const plotW = W - PAD - right;
      const plotH = ch - topPad - 60;
      const monthly = Math.abs(s.diff);
      const step = niceStep(monthly * 36 || 1);
      const maxY = Math.max(step, Math.ceil((monthly * 36 * 1.08) / step) * step);
      if (draw) {
        const yOf = (v: number) => y + topPad + plotH - (v / maxY) * plotH;
        for (let v = 0; v <= maxY + 1e-9; v += step) {
          g.fillStyle = C.line;
          g.fillRect(0, yOf(v), plotW, 2);
          text(tickLabel(v), font(26), C.sub, plotW + 18, "left", yOf(v) - 14);
        }
        for (const t of monthTicks(36)) text(t.label, font(26), C.sub, (t.m / 36) * plotW, t.m === 36 ? "right" : "center", y + ch - 40);
        const path = stairPath(monthly, 36, plotW, plotH, y + topPad, maxY);
        g.globalAlpha = 0.9;
        g.fillStyle = C.soft;
        g.fill(new Path2D(path.area));
        g.globalAlpha = 1;
        g.strokeStyle = C.accent;
        g.lineWidth = 6;
        g.lineJoin = "round";
        g.stroke(new Path2D(path.line));
        g.beginPath();
        g.arc(path.end.x, path.end.y, 14, 0, Math.PI * 2);
        g.fillStyle = C.bg;
        g.fill();
        g.stroke();
      }
      y += ch + 40;
    }

    // 5 内訳をくらべる表（内訳が両方にあるときだけ）
    const cols = [W - PAD - 420, W - PAD - 200, W - PAD];
    if (s.table.length) {
      text("内訳をくらべる（1か月）", font(30), C.sub);
      y += 54;
      text("項目", font(26), C.sub);
      ["いま", "変えたら", "差"].forEach((t, i) => text(t, font(26), C.sub, cols[i], "right"));
      y += 46;
      rule();
      for (const r of s.table) {
        const lines = wrap(r.label, font(32), cols[0] - 170 - PAD);
        const d = cellDiff(r.diff);
        text(cellYen(r.now), font(32), C.ink, cols[0], "right", y + 24);
        text(cellYen(r.next), font(32), C.ink, cols[1], "right", y + 24);
        text(d.text, font(32, 700), d.tone === "down" ? C.down : d.tone === "up" ? C.up : C.sub, cols[2], "right", y + 24);
        y += 24;
        for (const l of lines) {
          text(l, font(32), C.ink);
          y += 44;
        }
        y += 24;
        rule();
      }
      const td = cellDiff(Math.round(s.monthly) - Math.round(s.current));
      text("月の合計", font(32, 700), C.ink, PAD, "left", y + 24);
      text(`${Math.round(s.current).toLocaleString("ja-JP")}円`, font(32, 700), C.ink, cols[0], "right", y + 24);
      text(`${Math.round(s.monthly).toLocaleString("ja-JP")}円`, font(32, 700), C.ink, cols[1], "right", y + 24);
      text(td.text, font(32, 700), td.tone === "down" ? C.down : td.tone === "up" ? C.up : C.sub, cols[2], "right", y + 24);
      y += 92 + 30;
    }

    // 6 始めるとき
    text("始めるとき", font(30), C.sub);
    y += 54;
    rule();
    for (const [k, v] of startRows(s.initial, s.payback)) {
      text(k, font(32), C.sub, PAD, "left", y + 24);
      text(v, font(34, 700), C.ink, W - PAD, "right", y + 22);
      y += 92;
      rule();
    }
    y += 40;

    // 7 くらべた条件の札・計算した日と注意
    if (s.conditions.length) {
      text("くらべた条件", font(30), C.sub);
      y += 54;
      let x = PAD;
      const fC = font(28);
      for (const c of s.conditions) {
        const w = Math.min(inner, width(c, fC) + 56);
        if (x + w > W - PAD && x > PAD) {
          x = PAD;
          y += 76;
        }
        if (draw) {
          g.globalAlpha = 0.7;
          pill(x, y, w, 60, C.seg);
          g.globalAlpha = 1;
        }
        text(wrap(c, fC, inner - 56)[0] ?? c, fC, C.ink, x + 28, "left", y + 15);
        x += w + 16;
      }
      y += 60 + 36;
    }
    for (const l of wrap(SHOP_NOTE(s.asOf), font(26), inner)) {
      text(l, font(26), C.sub);
      y += 40;
    }
    return y + PAD;
  };

  const probe = document.createElement("canvas").getContext("2d")!;
  const H = Math.ceil(paint(probe, false));
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const g = cv.getContext("2d")!;
  g.fillStyle = C.bg;
  g.fillRect(0, 0, W, H);
  paint(g, true);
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

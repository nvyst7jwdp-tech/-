// 試算タブの条件の部品：横に動かすつまみ（スライダー）・切り替えスイッチ・画面の中央に出す選ぶ画面
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Info, X, type LucideIcon } from "lucide-react";
import { ModalPortal } from "./ModalPortal";
import { TAP } from "./SimParts";

/** 条件の1つ。選ぶもの（行→中央の画面）・数（つまみ）・オン／オフ（スイッチ）・今までの入力欄（行→中央の画面） */
export type CondRow =
  | {
      kind: "pick";
      key: string;
      label: string;
      value: string;
      icon: LucideIcon;
      /** 選ぶ画面の題名（なければ「◯◯をえらぶ」） */
      title?: string;
      help?: string;
      selected: string;
      options: { value: string; label: string; sub?: string }[];
      onPick: (v: string) => void;
    }
  | { kind: "slider"; key: string; label: string; unit: string; value: number; min: number; max: number; step: number; help?: string; onChange: (v: number) => void }
  | { kind: "toggle"; key: string; label: string; icon: LucideIcon; on: boolean; disabled?: boolean; help?: string; onChange: (v: boolean) => void }
  | { kind: "field"; key: string; label: string; value: string; icon: LucideIcon; field: ReactNode }
  /** 自分の選ぶ画面を持つ行（電気の「いまの契約」など）。dialog は閉じる関数を受け取って画面を返す */
  | { kind: "custom"; key: string; label: string; value: string; icon: LucideIcon; dialog: (close: () => void) => ReactNode };

function HelpButton({ label, open, onToggle }: { label: string; open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-label={`${label}の説明`}
      aria-expanded={open}
      onClick={onToggle}
      className={`-my-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${open ? "text-sim-down" : "text-sim-sub"} active:bg-sim-seg/60 ${TAP}`}
    >
      <Info className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function HelpText({ children }: { children: ReactNode }) {
  return <p className="mt-1 rounded-[12px] bg-sim-seg/50 px-3 py-2 text-[12px] leading-relaxed text-sim-sub">{children}</p>;
}

/** これより刻みの数が多い範囲は、つまみの位置を3乗の目盛りにする */
const CURVE_FROM = 400;
const POS_MAX = 1000;

/** 数の条件：左に名前、右に今の値（押すと数字を打てる）、下に線とつまみ、その下に最小と最大 */
export function SimSlider({
  label,
  unit,
  value,
  min,
  max,
  step,
  help,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  help?: string;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 100) / 100));
  // 動かしている間は手元の値をすぐ出し、計算へは1こまに1回だけ渡す
  const [draft, setDraft] = useState<number | null>(null);
  const pending = useRef<number | null>(null);
  const raf = useRef(0);
  const send = useRef(onChange);
  send.current = onChange;
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const push = (v: number) => {
    setDraft(v);
    pending.current = v;
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      if (pending.current !== null) send.current(pending.current);
      pending.current = null;
      setDraft(null);
    });
  };
  const shown = draft ?? value;
  const [typing, setTyping] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const commitTyped = () => {
    if (typing !== null && typing.trim() !== "") onChange(clamp(Number(typing) || 0));
    setTyping(null);
  };
  // 範囲が刻みに比べてとても広い条件（例：0〜20,000kWh を10きざみ）は、まっすぐの目盛りだと小さい数が左端に固まって合わせられない。
  // 最小・最大・刻みは変えずに、つまみの位置だけ小さい数のほうを広く取る（位置の3乗）。左右のキーは今までどおり1刻みずつ
  const curved = max > min && (max - min) / step > CURVE_FROM;
  const span = max - min;
  const toPos = (v: number) => (span > 0 ? Math.min(1, Math.max(0, (v - min) / span)) : 0);
  const f = curved ? Math.cbrt(toPos(shown)) : toPos(shown);
  const fromRaw = (raw: number) => clamp(min + Math.round((span * Math.pow(raw / POS_MAX, 3)) / step) * step);
  return (
    <div className="py-2">
      <div className="flex min-h-11 items-center gap-1">
        <span className="flex min-w-0 flex-1 items-center text-[15px] text-sim-ink">
          <span className="min-w-0">{label}</span>
          {help && <HelpButton label={label} open={helpOpen} onToggle={() => setHelpOpen((v) => !v)} />}
        </span>
        {typing !== null ? (
          <label className="flex h-11 shrink-0 items-baseline gap-1 border-b-2 border-sim-accent">
            <input
              type="number"
              inputMode="decimal"
              autoFocus
              value={typing}
              min={min}
              max={max}
              step={step}
              aria-label={`${label}（数字で入れる）`}
              onChange={(e) => setTyping(e.target.value)}
              onBlur={commitTyped}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTyped();
                if (e.key === "Escape") setTyping(null);
              }}
              className="h-11 w-[6.5rem] bg-transparent text-right text-[21px] font-bold text-sim-ink outline-none"
            />
            <span className="text-[12px] font-semibold text-sim-ink">{unit}</span>
          </label>
        ) : (
          <button
            type="button"
            aria-label={`${label}を数字で入れる（今 ${shown.toLocaleString("ja-JP")}${unit}）`}
            onClick={() => setTyping(String(shown))}
            className={`-mr-1 flex min-h-11 min-w-11 shrink-0 items-baseline justify-end gap-1 rounded-[10px] px-1 pt-2 text-sim-ink active:bg-sim-seg/60 ${TAP}`}
          >
            <span className="text-[21px] leading-none font-bold">{shown.toLocaleString("ja-JP")}</span>
            <span className="text-[12px] font-semibold">{unit}</span>
          </button>
        )}
      </div>
      <input
        type="range"
        className="gurupo-sim-range"
        style={{ "--f": f } as CSSProperties}
        aria-label={label}
        aria-valuetext={`${shown.toLocaleString("ja-JP")}${unit}`}
        min={curved ? 0 : min}
        max={curved ? POS_MAX : max}
        step={curved ? 1 : step}
        value={curved ? Math.round(f * POS_MAX) : shown}
        onChange={(e) => push(curved ? fromRaw(Number(e.target.value)) : clamp(Number(e.target.value)))}
        onKeyDown={(e) => {
          if (!curved) return;
          const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          push(clamp(shown + d * step));
        }}
      />
      <div className="-mt-1 flex justify-between text-[11px] text-sim-sub" aria-hidden="true">
        <span>{min.toLocaleString("ja-JP")}</span>
        <span>{max.toLocaleString("ja-JP")}</span>
      </div>
      {help && helpOpen && <HelpText>{help}</HelpText>}
    </div>
  );
}

/** オン／オフの条件：丸の印・名前・切り替えスイッチ */
export function SimSwitchRow({ label, icon: Icon, on, disabled, help, onChange }: { label: string; icon: LucideIcon; on: boolean; disabled?: boolean; help?: string; onChange: (v: boolean) => void }) {
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <div>
      <div className="flex min-h-[60px] items-center gap-3 py-2">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sim-seg text-sim-ink" aria-hidden="true">
          <Icon className="h-5 w-5" strokeWidth={1.8} />
        </span>
        <span className="flex min-w-0 flex-1 items-center text-[15px] text-sim-ink">
          <span className="min-w-0">{label}</span>
          {help && <HelpButton label={label} open={helpOpen} onToggle={() => setHelpOpen((v) => !v)} />}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={label}
          disabled={disabled}
          onClick={() => onChange(!on)}
          className={`flex h-11 w-[58px] shrink-0 items-center disabled:opacity-50 ${TAP}`}
        >
          <span className={`flex h-8 w-[54px] items-center rounded-full px-[3px] ${on ? "justify-end bg-sim-accent" : "justify-start bg-sim-line"}`}>
            <span className="h-[26px] w-[26px] rounded-full bg-sim-bg shadow-sm" />
          </span>
        </button>
      </div>
      {help && helpOpen && <HelpText>{help}</HelpText>}
    </div>
  );
}

/** キーボードが出ているときも隠れないよう、見えている範囲（visualViewport）に合わせる */
function useVisibleBox(): CSSProperties {
  const read = (): CSSProperties => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    return vv ? { top: vv.offsetTop, height: vv.height } : { top: 0, height: "100dvh" };
  };
  const [box, setBox] = useState<CSSProperties>(read);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const on = () => setBox(read());
    vv.addEventListener("resize", on);
    vv.addEventListener("scroll", on);
    return () => {
      vv.removeEventListener("resize", on);
      vv.removeEventListener("scroll", on);
    };
  }, []);
  return box;
}

/** 試算タブの選ぶ画面：画面の中央（幅は520pxまで・角丸24px・後ろは薄い幕）。出る動きは濃さだけ */
export function SimCenterDialog({
  title,
  onClose,
  onDecide,
  decideLabel = "決める",
  children,
}: {
  title: string;
  onClose: () => void;
  onDecide: () => void;
  decideLabel?: string;
  children: ReactNode;
}) {
  const box = useVisibleBox();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <ModalPortal>
      <div className="fixed inset-x-0 z-50 flex items-center justify-center p-4" style={box}>
        <button type="button" aria-label="閉じる" onClick={onClose} className="gurupo-sim-fade absolute inset-0 bg-sim-sub/40 [-webkit-tap-highlight-color:transparent]" />
        <section
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="gurupo-sim-fade relative flex max-h-full w-full max-w-[520px] flex-col rounded-[24px] bg-sim-bg px-5 pt-4 pb-5 text-sim-ink shadow-xl md:px-7 md:pt-5 md:pb-6"
        >
          <div className="flex shrink-0 items-center gap-2 border-b border-sim-line pb-2">
            <h2 className="min-w-0 flex-1 text-[17px] font-bold">{title}</h2>
            <button type="button" aria-label="閉じる" onClick={onClose} className={`-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:bg-sim-seg ${TAP}`}>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
          <button
            type="button"
            onClick={onDecide}
            className="mt-4 min-h-[52px] w-full shrink-0 rounded-full bg-sim-accent text-[16px] font-bold text-sim-ink motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] [-webkit-tap-highlight-color:transparent]"
          >
            {decideLabel}
          </button>
        </section>
      </div>
    </ModalPortal>
  );
}

/** 選ぶ条件の画面：丸い印つきの行から1つ選び、「決める」で決める（×はそのまま閉じる） */
export function SimPickDialog({ row, onClose }: { row: Extract<CondRow, { kind: "pick" }>; onClose: () => void }) {
  const [draft, setDraft] = useState(row.selected);
  return (
    <SimCenterDialog
      title={row.title ?? `${row.label}をえらぶ`}
      onClose={onClose}
      onDecide={() => {
        if (draft !== row.selected) row.onPick(draft);
        onClose();
      }}
    >
      <ul role="radiogroup" aria-label={row.label} className="divide-y divide-sim-line">
        {row.options.map((o) => {
          const on = o.value === draft;
          return (
            <li key={o.value}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setDraft(o.value)}
                className={`flex min-h-[60px] w-full items-center gap-3 py-2.5 text-left active:bg-sim-seg/60 ${TAP}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${on ? "border-sim-accent bg-sim-accent" : "border-sim-sub/40 bg-sim-bg"}`}
                  aria-hidden="true"
                >
                  {on && <span className="h-2 w-2 rounded-full bg-sim-bg" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[15.5px] leading-snug ${on ? "font-bold" : ""}`}>{o.label}</span>
                  {o.sub && <span className="block text-[12px] leading-snug text-sim-sub">{o.sub}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {row.help && <p className="mt-2 text-[12px] leading-relaxed text-sim-sub">{row.help}</p>}
    </SimCenterDialog>
  );
}

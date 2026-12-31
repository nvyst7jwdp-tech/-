// メニュータブの部品：白いカード（見出しの行つき）と、細い区切り線の行。
// 色はホームと同じ `hm-theme` の中で使う（色の値は書かない）。
import type { ReactNode } from "react";
import { ChevronDown, ChevronRight, type LucideIcon } from "lucide-react";

/** まとまりの白いカード。上に「薄い地のアイコン・見出し・右の小さな字」の行 */
export function MenuCard({
  icon: Icon,
  title,
  right,
  children,
}: {
  icon: LucideIcon;
  title: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-card bg-surface px-5 pb-2 pt-4 shadow-hm">
      <div className="flex items-center gap-3 pb-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-hm-icon text-ink">
          <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <h2 className="hm-h min-w-0 flex-1 text-[17px] leading-snug text-ink">{title}</h2>
        {right ? <span className="hm-note shrink-0 text-xs">{right}</span> : null}
      </div>
      {children}
    </section>
  );
}

/** カードの中の1行（高さ54px以上）。左に項目名、右に今の値と > */
export function MenuRow({
  label,
  note,
  value,
  onClick,
  open,
  disabled,
}: {
  label: ReactNode;
  /** 項目名の下の小さな説明 */
  note?: ReactNode;
  value?: ReactNode;
  onClick: () => void;
  /** 下に中身を開く行のとき：開いているか */
  open?: boolean;
  disabled?: boolean;
}) {
  const Chevron = open ? ChevronDown : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-expanded={open === undefined ? undefined : open}
      className="flex min-h-[54px] w-full items-center gap-3 border-t border-line py-2 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-canvas disabled:opacity-60"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug text-ink">{label}</span>
        {note ? <span className="hm-note mt-0.5 block text-xs leading-snug">{note}</span> : null}
      </span>
      {value ? <span className="shrink-0 text-[13px] text-sub">{value}</span> : null}
      <Chevron className="h-4 w-4 shrink-0 text-sub" aria-hidden="true" />
    </button>
  );
}

/** 行の下に開く中身（濃さだけ150msで出す。動きを減らす設定では止まる） */
export function MenuRowBody({ children }: { children: ReactNode }) {
  return <div className="gurupo-sim-fade pb-4 pt-1">{children}</div>;
}

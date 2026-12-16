// 研修スライドの見た目を分かりやすくする部品：章の見出し（大きなアイコンつき）と、スクロールで順に出てくる枠。
// 動きは opacity と left だけ（transform は使わない。index.css の「動きの共通ルール」どおり）。
import {
  Ban,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Gift,
  Layers,
  Library,
  ListOrdered,
  MessageCircle,
  MessagesSquare,
  Receipt,
  Scale,
  Sparkles,
  Store,
  Trophy,
  Truck,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { ChapterKind } from "../data/trainingLessonTypes";
import type { DeckAudience } from "../data/trainingDeckTypes";

const CHAPTER_ICON: Record<ChapterKind, LucideIcon> = {
  overview: BookOpen,
  fit_and_pitch: Store,
  plans: Receipt,
  initial_campaign: Gift,
  bundle_discount: Layers,
  comparison: Scale,
  flow: ClipboardCheck,
  objections: MessagesSquare,
  summary: Trophy,
  quiz_sources: Library,
  store_flow: Truck,
  plan_compare: Wallet,
  strengths: Sparkles,
  sales_flow: ListOrdered,
  sales_talk: MessageCircle,
  donts: Ban,
  prep: ClipboardList,
};

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * 画面に入ったら一度だけ true になる（動きを減らす設定・IntersectionObserver がない環境では最初から true）。
 * 章ジャンプなどで一気に通り過ぎた枠も、画面より上にあれば表示済みにする（中身が見えないままにならないように）。
 */
function useShown<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [shown, setShown] = useState(() => prefersReducedMotion() || typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (shown) return;
    const el = ref.current;
    if (!el) return;
    let done = false;
    let raf = 0;
    const finish = () => {
      if (done) return;
      done = true;
      setShown(true);
    };
    // 枠の上端が画面の下端（少し手前）より上にあれば表示する。通り過ぎた枠もこれで表示される。
    const check = () => {
      raf = 0;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) finish();
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(check);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) finish();
        else check();
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0 },
    );
    io.observe(el);
    // 中の箱がスクロールする場合も拾うため capture で受ける
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [shown]);
  return { ref, shown };
}

/** スクロールで画面に入ったときに、少し右からすっと出る枠 */
export function Reveal({ children, delayMs = 0, className = "" }: { children: ReactNode; delayMs?: number; className?: string }) {
  const { ref, shown } = useShown<HTMLDivElement>();
  const style: CSSProperties | undefined = shown && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined;
  return (
    <div ref={ref} className={`tr-reveal ${className}`} data-shown={shown ? "true" : undefined} style={style}>
      {children}
    </div>
  );
}

/** 章の頭：章番号・大きなアイコン・見出し・「この章で」 */
export function ChapterHero({
  kind,
  no,
  shortLabel,
  title,
  lead,
}: {
  kind: ChapterKind;
  no: number;
  shortLabel: string;
  title: string;
  lead?: string;
}) {
  const Icon = CHAPTER_ICON[kind] ?? BookOpen;
  const { ref, shown } = useShown<HTMLDivElement>();
  return (
    <div ref={ref} className="tr-reveal mb-4 flex items-center gap-4 md:mb-5 md:gap-5" data-shown={shown ? "true" : undefined}>
      <div aria-hidden="true" className="relative h-16 w-16 shrink-0 md:h-24 md:w-24">
        <div className={`absolute inset-0 rounded-full bg-main/10 ${shown ? "sd-breathe" : ""}`} />
        <div className="absolute inset-[12%] rounded-full bg-main/15" />
        <div className="absolute inset-[28%]">
          <Icon className={`h-full w-full text-main ${shown ? "sd-draw" : ""}`} strokeWidth={1.7} />
        </div>
        <span className="absolute -left-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-accent text-xs font-bold text-white md:h-8 md:w-8 md:text-sm">
          {no}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-main md:text-sm">
          第{no}章　{shortLabel}
        </p>
        <h4 className="text-xl font-bold leading-snug text-accent md:text-3xl">{title}</h4>
        {lead && (
          <p className="mt-1.5 inline-flex max-w-full rounded-full bg-main/10 px-3 py-1 text-sm font-semibold text-main md:text-base">
            この章で：{lead}
          </p>
        )}
      </div>
    </div>
  );
}

const AUDIENCE_LABEL: Record<DeckAudience, string> = { store: "お店に見せる", sales: "営業用", both: "お店・営業" };

/**
 * 資料型の研修スライドの章の頭（レポート型。利用者が B 案を選んだ）：
 * 大きな細い章番号「03」・小さな分類・見出し・この章の結論を、下の細い線で区切る。
 */
export function DeckHero({
  no,
  shortLabel,
  title,
  conclusion,
  audience,
}: {
  no: number;
  shortLabel: string;
  title: string;
  conclusion?: string;
  audience?: DeckAudience;
}) {
  const { ref, shown } = useShown<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className="tr-reveal mb-8 grid grid-cols-1 gap-1 border-b border-line pb-6 md:mb-10 md:grid-cols-[120px_1fr] md:gap-5 md:pb-8"
      data-shown={shown ? "true" : undefined}
    >
      <div aria-hidden="true" className="text-[48px] font-light leading-[0.9] tracking-[-0.04em] text-main md:text-[72px]">
        {String(no).padStart(2, "0")}
      </div>
      <div className="min-w-0">
        <p className="text-xs tracking-[0.14em] text-sub">
          <span className="sr-only">第{no}章　</span>
          {shortLabel}
          {audience ? `　／　${AUDIENCE_LABEL[audience]}` : ""}
        </p>
        <h4 className="mt-1.5 text-[23px] font-bold leading-snug text-ink md:text-[30px]">{title}</h4>
        {conclusion && (
          <p className="mt-2.5 max-w-[42em] text-[15px] leading-[1.8] text-sub md:text-base">
            <span className="sr-only">この章の結論：</span>
            {conclusion}
          </p>
        )}
      </div>
    </div>
  );
}

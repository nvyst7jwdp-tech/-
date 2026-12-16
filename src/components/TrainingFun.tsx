// 研修タブの「触って楽しい」部品：正解の花火、達成リング、済スタンプ、称号、連続正解、数字のカウントアップ。
// 動きは opacity・色・幅・left・SVG の線（stroke-dashoffset）だけ。transform・filter は使わない（index.css の共通ルール）。
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  AirVent,
  Bike,
  Building2,
  CreditCard,
  Flame,
  Music,
  Smartphone,
  Sparkles,
  Users,
  Utensils,
  Wifi,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ProductGenre } from "../data/productMaster";
import type { ServiceCategory } from "../data/trainingServices";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** ジャンル（お客さま側）と研修の分野（その他サービスと同じ8分野）の絵 */
export const GENRE_ICON: Record<ProductGenre | ServiceCategory, LucideIcon> = {
  デリバリー: Bike,
  ぐるポ: Utensils,
  USEN関連: Music,
  "光回線・インターネット": Wifi,
  エアコン: AirVent,
  クレジットカード: CreditCard,
  電気: Zap,
  "不動産・売却関連": Building2,
  法人携帯: Smartphone,
  その他: Sparkles,
  "回線・ネット": Wifi,
  "電気・ガス": Zap,
  "お金・決済": CreditCard,
  "集客・予約": Utensils,
  "お店の設備": AirVent,
  "電話・携帯": Smartphone,
  "人・運営": Users,
};

/** 済んだ項目の数で決まる称号。total に届いたら「殿堂入り」 */
const RANKS: { min: number; name: string }[] = [
  { min: 0, name: "研修スタート" },
  { min: 1, name: "見習い" },
  { min: 5, name: "一人前" },
  { min: 12, name: "頼れる先輩" },
  { min: 25, name: "エース" },
  { min: 40, name: "マスター" },
];
export function rankOf(passed: number, total: number): { name: string; next?: { name: string; need: number; from: number; to: number } } {
  if (total > 0 && passed >= total) return { name: "殿堂入り" };
  const steps = [...RANKS.filter((r) => r.min < total), { min: total, name: "殿堂入り" }];
  let i = 0;
  steps.forEach((r, idx) => {
    if (passed >= r.min) i = idx;
  });
  const nx = steps[i + 1];
  return { name: steps[i].name, next: nx ? { name: nx.name, need: nx.min - passed, from: steps[i].min, to: nx.min } : undefined };
}

/** 数字が 0 から増えていく（動きを減らす設定では最初から最終値） */
export function CountUp({ value, durationMs = 900 }: { value: number; durationMs?: number }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs]);
  return <>{shown}</>;
}

/** 円の達成リング。線の長さ（stroke-dashoffset）だけで伸びる */
export function ProgressRing({
  value,
  total,
  size = 96,
  stroke = 9,
  trackClass = "text-white/20",
  barClass = "text-white",
}: {
  value: number;
  total: number;
  size?: number;
  stroke?: number;
  trackClass?: string;
  barClass?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target = total === 0 ? 0 : value / total;
  const [p, setP] = useState(() => (prefersReducedMotion() ? target : 0));
  useEffect(() => {
    const id = requestAnimationFrame(() => setP(target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="currentColor" className={trackClass} />
      {/* 12時から時計回り：始点を上にするため、円ではなく path で描く */}
      <path
        d={`M ${size / 2} ${stroke / 2} a ${r} ${r} 0 1 1 0 ${2 * r} a ${r} ${r} 0 1 1 0 ${-2 * r}`}
        fill="none"
        strokeWidth={stroke}
        strokeLinecap="round"
        stroke="currentColor"
        className={`tr-ring ${barClass}`}
        style={{ strokeDasharray: c, strokeDashoffset: c * (1 - p), opacity: p > 0 ? 1 : 0 }}
      />
    </svg>
  );
}

/**
 * 花火：中心から火花の線が外へ飛んで消える。親は position: relative。
 * key を変えると、もう一度はじける。pointer-events は通さない（下のボタンを押せる）。
 */
export function Burst({ big = false, className = "" }: { big?: boolean; className?: string }) {
  const n = big ? 16 : 12;
  const r1 = big ? 16 : 12;
  const r2 = big ? 58 : 42;
  const colors = ["#B84D27", "#80608F", "#9A5B00", "#B84D27"];
  const rays = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (i % 2 ? 0.18 : 0);
    const len = i % 2 ? r2 * 0.78 : r2;
    return {
      x1: 64 + Math.cos(a) * r1,
      y1: 64 + Math.sin(a) * r1,
      x2: 64 + Math.cos(a) * len,
      y2: 64 + Math.sin(a) * len,
      color: colors[i % colors.length],
      delay: (i % 3) * 40,
    };
  });
  return (
    <svg
      viewBox="0 0 128 128"
      aria-hidden="true"
      className={`pointer-events-none absolute ${big ? "h-56 w-56" : "h-36 w-36"} ${className}`}
    >
      <circle cx="64" cy="64" r={r1 + 4} fill="none" stroke="#B84D27" strokeWidth="2.5" className="tr-burst-ring" />
      {rays.map((ray, i) => (
        <line
          key={i}
          {...ray}
          stroke={ray.color}
          strokeWidth={big ? 3.2 : 2.6}
          strokeLinecap="round"
          className="tr-spark"
          style={{ animationDelay: `${ray.delay}ms` } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** はんこ風の「済」スタンプ。丸が描かれてから文字が出る */
export function DoneStamp({ label = "済", size = 40 }: { label?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="クイズ全問正解済み" className="tr-stamp shrink-0">
      <circle cx="20" cy="20" r="17" fill="#B84D27" fillOpacity="0.08" stroke="#B84D27" strokeWidth="2.4" className="tr-stamp-ring" />
      <circle cx="20" cy="20" r="13.5" fill="none" stroke="#B84D27" strokeWidth="0.9" className="tr-stamp-ring" />
      <text
        x="20"
        y="21"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={label.length > 1 ? 9.5 : 15}
        fontWeight={700}
        fill="#B84D27"
        className="tr-stamp-text"
      >
        {label}
      </text>
    </svg>
  );
}

/** 連続正解のバッジ（2問以上で表示） */
export function StreakBadge({ streak }: { streak: number }) {
  if (streak < 2) return null;
  return (
    <span
      key={streak}
      className="tr-pop inline-flex items-center gap-1 rounded-full bg-main px-2.5 py-1 text-xs font-bold text-white"
      aria-live="polite"
    >
      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
      {streak}問連続正解！
    </span>
  );
}

/** 正解・不正解の大きな文字（はじけるように出る） */
export function AnswerFlash({ correct }: { correct: boolean }) {
  return (
    <div className="relative flex items-center justify-center py-1">
      {correct && <Burst />}
      <span
        className={`tr-pop relative text-2xl font-bold md:text-3xl ${correct ? "text-main" : "text-accent"}`}
        aria-hidden="true"
      >
        {correct ? "◎ 正解！" : "おしい…！"}
      </span>
    </div>
  );
}

/** 並んだ結果（true/false）の、最後から数えた連続正解の数 */
export function trailingStreak(results: boolean[]): number {
  let s = 0;
  for (let i = results.length - 1; i >= 0; i -= 1) {
    if (!results[i]) break;
    s += 1;
  }
  return s;
}

import { useState } from "react";
import type { PointerEvent, TouchEvent } from "react";

/**
 * 下から出る一覧シートを、指で上下にはじいて開け閉めするための仕組み（店舗タブの周辺候補と同じ動き）。
 * 段は 0（閉じる）・1（半分）・2（ほぼ全部）。指を離したら、はじいた向きと速さで近い段に合わせる。
 */
export type SheetLevel = 0 | 1 | 2;

const CLOSED_H = 64;
const half = (vh: number) => Math.round(vh * 0.48);
const full = (vh: number) => Math.round(vh * 0.86);
const viewH = () => (typeof window !== "undefined" ? window.innerHeight : 800);

export function useSheetDrag(level: SheetLevel, setLevel: (next: SheetLevel | ((lv: SheetLevel) => SheetLevel)) => void) {
  const [startY, setStartY] = useState<number | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [startH, setStartH] = useState(CLOSED_H);
  const [liveH, setLiveH] = useState<number | null>(null);

  const heightOf = (lv: SheetLevel, vh: number) => (lv === 2 ? full(vh) : lv === 1 ? half(vh) : CLOSED_H);

  const handlers = {
    onTouchStart: (e: TouchEvent) => {
      const h = heightOf(level, viewH());
      setStartY(e.touches[0]?.clientY ?? null);
      setStartTime(Date.now());
      setStartH(h);
      setLiveH(h);
    },
    onTouchMove: (e: TouchEvent) => {
      if (startY === null) return;
      const vh = viewH();
      const dy = startY - (e.touches[0]?.clientY ?? startY);
      setLiveH(Math.max(CLOSED_H, Math.min(Math.round(vh * 0.9), startH + dy)));
    },
    onTouchEnd: (e: TouchEvent) => {
      const vh = viewH();
      const h0 = CLOSED_H;
      const h1 = half(vh);
      const h2 = full(vh);
      const endY = e.changedTouches[0]?.clientY ?? startY ?? 0;
      const dy = (startY ?? endY) - endY;
      const velocity = Math.abs(dy) / Math.max(1, Date.now() - startTime);
      const finalH = liveH ?? startH;
      setLiveH(null);
      setStartY(null);
      if (dy > 20) {
        setLevel((lv) => (lv === 0 ? (finalH >= h1 + (h2 - h1) * 0.45 || velocity >= 0.75 ? 2 : 1) : 2));
      } else if (dy < -20) {
        setLevel((lv) => (lv === 2 ? (finalH <= h0 + (h1 - h0) * 0.45 || velocity >= 0.75 ? 0 : 1) : 0));
      } else {
        const d0 = Math.abs(finalH - h0);
        const d1 = Math.abs(finalH - h1);
        const d2 = Math.abs(finalH - h2);
        setLevel(d0 <= d1 && d0 <= d2 ? 0 : d1 <= d2 ? 1 : 2);
      }
    },
    onPointerDown: (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setStartY(e.clientY);
      setStartTime(Date.now());
    },
    onPointerUp: (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || startY === null) return;
      const dy = startY - e.clientY;
      if (dy > 20) setLevel((lv) => (lv === 0 ? 1 : 2));
      else if (dy < -20) setLevel((lv) => (lv === 2 ? 1 : 0));
      setStartY(null);
    },
  };

  /** シートの高さ（指で動かしている間はその高さ、離したら段の高さへ 0.3 秒で寄せる） */
  const style = {
    height:
      liveH !== null
        ? `${liveH}px`
        : level === 2
        ? "calc(100dvh - 68px - max(env(safe-area-inset-bottom),8px))"
        : level === 1
        ? "48dvh"
        : "60px",
    transition: liveH !== null ? "none" : "height 300ms cubic-bezier(0.22, 1, 0.36, 1)",
  };

  /** 中身を出すか（閉じていても、指で引き上げている途中なら出す） */
  const showBody = level > 0 || (liveH !== null && liveH > 84);

  return { handlers, style, showBody };
}

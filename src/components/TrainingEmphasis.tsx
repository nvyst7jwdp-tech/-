import type { ReactNode } from "react";
import { Bookmark } from "lucide-react";

/** 1つの文字列で強調する箇所の上限（`==語==` と自動の印を合わせて）。1文を全部塗らないための歯止め */
export const MAX_MARKS = 3;
const DELIM = "==";

/** 印の見た目：蛍光ペン風（下半分に主色の薄い塗り）＋太字＋主色の下線。transform は使わない */
const MARK_CLASS =
  "box-decoration-clone rounded-[2px] bg-transparent bg-linear-to-b from-transparent from-45% to-main/30 to-45% px-0.5 font-bold text-ink underline decoration-main decoration-[3px] underline-offset-[3px]";

type Seg = { text: string; manual: boolean };

/** `==語==` で文字列を分ける。閉じられていない `==`・空の `====`・MAX_MARKS を超えた分は、文字のまま（plain）に残す */
function splitManual(text: string): { segs: Seg[]; manualCount: number } {
  const segs: Seg[] = [];
  let plain = "";
  let manualCount = 0;
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf(DELIM, i);
    if (open < 0) {
      plain += text.slice(i);
      break;
    }
    const close = text.indexOf(DELIM, open + DELIM.length);
    if (close < 0) {
      // 閉じられていない == 以降は、すべて文字のまま
      plain += text.slice(i);
      break;
    }
    const inner = text.slice(open + DELIM.length, close);
    if (inner === "" || manualCount >= MAX_MARKS) {
      // 空の ==== や上限を超えた分は、== ごと文字のまま
      plain += text.slice(i, close + DELIM.length);
      i = close + DELIM.length;
      continue;
    }
    plain += text.slice(i, open);
    if (plain) segs.push({ text: plain, manual: false });
    plain = "";
    segs.push({ text: inner, manual: true });
    manualCount += 1;
    i = close + DELIM.length;
  }
  if (plain) segs.push({ text: plain, manual: false });
  return { segs, manualCount };
}

type Auto = { start: number; end: number; kind: number };

// 自動の印の対象。優先順は 金額(0) → 率(1) → 期間(2)。
// 後読み（lookbehind）は古い Safari で構文エラーになるので使わず、前後の文字は下の関数で調べる。
const MONEY_RE = /\d+(?:,\d{3})*(?:\.\d+)?(?:億|万|千)?円/g;
const RATE_RE = /\d+(?:\.\d+)?[%％]/g;
const MONTHS_RE = /\d+(?:\.\d+)?(?:か月|ヶ月|カ月|ケ月|ヵ月)間?/g;
const YEARS_RE = /\d+年間?/g;
const DAYS_RE = /\d+日間?/g;

/** 1つの文字列から、自動で印を付ける候補を探す（重なりは先に見つけた優先順の高いものを残す） */
function findAutoMarks(text: string): Auto[] {
  const found: Auto[] = [];
  const add = (re: RegExp, kind: number, accept?: (m: RegExpMatchArray, idx: number) => boolean) => {
    for (const m of text.matchAll(re)) {
      const idx = m.index ?? 0;
      const end = idx + m[0].length;
      if (accept && !accept(m, idx)) continue;
      if (found.some((f) => idx < f.end && end > f.start)) continue;
      found.push({ start: idx, end, kind });
    }
  };
  add(MONEY_RE, 0);
  add(RATE_RE, 1);
  add(MONTHS_RE, 2);
  // 年：西暦（2024年 など3桁以上）と和暦（令和8年 など）は対象にしない
  add(YEARS_RE, 2, (m, idx) => {
    const digits = /^\d+/.exec(m[0])?.[0] ?? "";
    if (digits.length >= 3) return false;
    return !/(令和|平成|昭和)$/.test(text.slice(Math.max(0, idx - 2), idx));
  });
  // 日：日付（12月6日）と、期間ではない「1日」（1日3回 など）は対象にしない。
  // 毎日・本日・当日・翌日は数字が付かないので、そもそも当てはまらない
  add(DAYS_RE, 2, (m, idx) => {
    if (text.charAt(idx - 1) === "月") return false;
    const digits = /^\d+/.exec(m[0])?.[0] ?? "";
    return !(digits === "1" && !m[0].endsWith("間"));
  });
  return found;
}

/**
 * 文字列の強調を描く。
 * 1. `==語==` をマーカー（蛍光ペン風＋太字＋下線）にする。
 * 2. データに印が無くても、金額（6,380円・万円）・率（35%）・期間（13か月・2年・14日）を同じ印にする。
 *    西暦の年・日付・単位の無い数字は対象外。`==語==` を優先し、残りの枠（MAX_MARKS まで）に 金額→率→期間 の順で入れる。
 * - 印が1つも無い文字列は、文字列をそのまま返す（要素も余白も足さないので、見た目は今と同じ）。
 * - 閉じられていない `==`、空の `====`、上限を超えた分は、文字のまま出す。例外は投げない。
 */
export function renderEmphasis(text: string): ReactNode {
  if (typeof text !== "string" || text === "") return text;
  if (!text.includes(DELIM) && !/\d/.test(text)) return text;

  const { segs, manualCount } = splitManual(text);
  const budget = MAX_MARKS - manualCount;

  // 自動の印：すべての「文字のまま」の部分から候補を集め、優先順（金額→率→期間、同じ種類なら前から）で枠の数だけ選ぶ
  const picked = new Map<number, Auto[]>();
  if (budget > 0) {
    const all: (Auto & { seg: number })[] = [];
    segs.forEach((seg, si) => {
      if (seg.manual) return;
      findAutoMarks(seg.text).forEach((a) => all.push({ ...a, seg: si }));
    });
    all
      .sort((a, b) => a.kind - b.kind || a.seg - b.seg || a.start - b.start)
      .slice(0, budget)
      .forEach((a) => picked.set(a.seg, [...(picked.get(a.seg) ?? []), a]));
  }

  if (manualCount === 0 && picked.size === 0) return text;

  const parts: ReactNode[] = [];
  let key = 0;
  const mark = (t: string) => (
    <mark key={`m${key++}`} className={MARK_CLASS}>
      {t}
    </mark>
  );
  segs.forEach((seg, si) => {
    if (seg.manual) {
      parts.push(mark(seg.text));
      return;
    }
    const autos = (picked.get(si) ?? []).sort((a, b) => a.start - b.start);
    let at = 0;
    for (const a of autos) {
      if (a.start > at) parts.push(seg.text.slice(at, a.start));
      parts.push(mark(seg.text.slice(a.start, a.end)));
      at = a.end;
    }
    if (at < seg.text.length) parts.push(seg.text.slice(at));
  });
  return <>{parts}</>;
}

/** 要点ボックス（spec §1）。1章に1つ・3行まで（4行目以降は出さない）。
 *  左線 6px 主色・地 main-soft・ラベル「ここだけは覚える」は accent 地に白文字＋しおり・行頭に①②③ */
export function KeyPointBox({ items }: { items: string[] }) {
  const lines = (Array.isArray(items) ? items : [])
    .filter((s) => typeof s === "string" && s.trim() !== "")
    .slice(0, 3);
  if (lines.length === 0) return null;
  return (
    <div className="rounded-card border-l-[6px] border-main bg-main-soft p-4">
      <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-2 py-1 text-xs font-bold text-white">
        <Bookmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ここだけは覚える
      </div>
      <ol className="space-y-2 text-sm font-bold leading-relaxed text-ink">
        {lines.map((it, i) => (
          <li key={i} className="flex items-start gap-2">
            <span
              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-main text-xs font-bold text-white"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <span>{renderEmphasis(it)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

import type { ReactNode } from "react";
import { Bookmark } from "lucide-react";

/** 1つの文字列で強調する箇所の上限。超えた分の == は普通の文字として出す */
export const MAX_MARKS = 3;
const DELIM = "==";

/**
 * 文字列の `==語==` をマーカー（太字＋下線 3px 主色＋地 main-soft）に変える。
 * - `==` が無ければ文字列をそのまま返す（要素も余白も足さないので、見た目は今と同じ）。
 * - 閉じられていない `==`、空の `====`、MAX_MARKS を超えた分は、文字のまま出す。例外は投げない。
 */
export function renderEmphasis(text: string): ReactNode {
  if (typeof text !== "string" || !text.includes(DELIM)) return text;
  const parts: ReactNode[] = [];
  let plain = "";
  let marks = 0;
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
    if (inner === "" || marks >= MAX_MARKS) {
      // 空の ==== や上限を超えた分は、== ごと文字のまま
      plain += text.slice(i, close + DELIM.length);
      i = close + DELIM.length;
      continue;
    }
    plain += text.slice(i, open);
    if (plain) parts.push(plain);
    plain = "";
    parts.push(
      <mark
        key={`m${marks}`}
        className="rounded-[2px] bg-main-soft font-bold text-ink underline decoration-main decoration-[3px] underline-offset-[3px]"
      >
        {inner}
      </mark>
    );
    marks += 1;
    i = close + DELIM.length;
  }
  if (plain) parts.push(plain);
  if (marks === 0) return text;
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

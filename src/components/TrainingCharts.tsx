import React from "react";
import type { DifferentiationPoint } from "../data/trainingTypes";

export function DifferentiationChart({
  productName,
  items,
}: {
  productName: string;
  items: DifferentiationPoint[];
}) {
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-ink">
            同ジャンル他サービスとの違い・差別化ポイント
          </span>
          <p className="text-xs text-sub">
            「{productName}」を他社と比べてどう使い分けるか一目で比較
          </p>
        </div>
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white">
          競合比較
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-control border border-line bg-surface p-3 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-badge bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-sub">
                vs {item.rival}
              </span>
              <span className="rounded-badge bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text">
                勝ち筋：{item.winPoint}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed font-medium text-sub">
              {item.difference}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BeforeAfterVisual({
  solvedIssues,
  caseStudies,
}: {
  solvedIssues: string[];
  caseStudies: string[];
}) {
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4">
      <div className="mb-2.5 text-xs font-medium text-sub">
        導入イメージ図解（Before 課題 → After 導入効果）
      </div>
      <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-11">
        <div className="rounded-control border border-error/40 bg-surface p-3 md:col-span-5">
          <span className="rounded bg-error-soft px-2 py-0.5 text-[11px] font-semibold text-error-text">
            BEFORE（導入前の悩み）
          </span>
          <p className="mt-1.5 text-xs font-semibold text-sub">
            {solvedIssues[0] ?? "現状のコスト・集客・業務負荷の課題"}
          </p>
        </div>
        <div className="flex justify-center md:col-span-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-main text-xs font-semibold text-white">
            →
          </div>
        </div>
        <div className="rounded-control border border-success/40 bg-surface p-3 md:col-span-5">
          <span className="rounded bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success-text">
            AFTER（導入後の変化）
          </span>
          <p className="mt-1.5 text-xs font-semibold text-sub">
            {caseStudies[0] ?? "課題解決・売上や業務効率の改善"}
          </p>
        </div>
      </div>
    </div>
  );
}

type GenreDiagram = { left: string[]; mid: string[]; right: string[] };

const GENRE_DIAGRAM_DEFAULT: GenreDiagram = {
  left: ["課題ヒアリング", "ニーズ確認"],
  mid: ["条件マッチング", "適正案内・比較"],
  right: ["成約", "満足度"],
};

function pickGenreDiagram(genre: string): GenreDiagram {
  if (genre === "デリバリー") {
    return { left: ["飲食店", "調理・梱包"], mid: ["アプリ集客", "配達網活用"], right: ["顧客", "新規売上"] };
  }
  if (genre === "ぐるポ" || genre === "USEN関連") {
    return { left: ["店舗運営", "インフラ"], mid: ["集客・決済", "BGM・光・電気", "一括最適化"], right: ["利益", "UP"] };
  }
  if (genre === "光回線・インターネット" || genre === "法人携帯") {
    return { left: ["現行回線", "料金・速度確認"], mid: ["新規 / 転用", "事業者変更", "セット割・高速化"], right: ["通信", "快適"] };
  }
  if (genre === "エアコン" || genre === "電気") {
    return { left: ["現在の設備", "電気代・年式"], mid: ["省エネ更新", "単価・プラン", "見直し", "明細で試算"], right: ["固定費", "削減"] };
  }
  return GENRE_DIAGRAM_DEFAULT;
}

function DiagramBox({ lines, accent = false }: { lines: string[]; accent?: boolean }) {
  return (
    <div
      className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-control border-2 px-2 py-3 text-center ${
        accent ? "border-main bg-main-soft" : "border-line-strong bg-surface"
      }`}
    >
      {lines.map((line, i) => (
        <span
          key={`${i}-${line}`}
          className={`text-xs leading-snug ${i === 0 ? "font-semibold text-ink" : "font-medium text-sub"}`}
        >
          {line}
        </span>
      ))}
    </div>
  );
}

/**
 * ジャンルごとの流れ図。色でジャンルを分けず、ジャンル名と流れの言葉を文字で出す（中立色＋主色の矢印だけ）。
 * 図は SVG ではなく HTML で組む。SVG だと幅に合わせて文字ごと縮み、iPhone SE の幅で 8px 台になるため。
 * 文字は常に 12px（実効 11px 以上）。幅が狭いとき（420px 未満）は縦に積み、広いときは横に並べる。
 * 文字 #2A1F17 / #66574A は #FFFCF6 上で 15.7:1 / 6.8:1、薄い朱の箱 #FBE9E1 上でも 13.7:1 / 5.9:1、枠 #8E7B66 は 3.96:1、矢印・主色 #B0431D は 5.59:1。
 */
export function GenreVisualIllustration({ genre }: { genre: string }) {
  const d = pickGenreDiagram(genre);
  const label = `${genre}の流れ：${d.left.join(" ")} → ${d.mid.join(" ")} → ${d.right.join(" ")}`;
  return (
    <div className="gurupo-genre-diagram rounded-control border border-line bg-surface-2 p-2">
      <p className="mb-2 px-1 text-xs font-semibold text-ink">ジャンル：{genre}</p>
      <div
        role="img"
        aria-label={label}
        className="flex flex-col items-stretch gap-1 min-[420px]:grid min-[420px]:grid-cols-[1fr_auto_1.3fr_auto_0.8fr] min-[420px]:items-stretch min-[420px]:gap-1.5"
      >
        <DiagramBox lines={d.left} />
        <span aria-hidden="true" className="flex items-center justify-center text-sm font-semibold text-main">
          <span className="min-[420px]:hidden">↓</span>
          <span className="hidden min-[420px]:inline">→</span>
        </span>
        <DiagramBox lines={d.mid} accent />
        <span aria-hidden="true" className="flex items-center justify-center text-sm font-semibold text-main">
          <span className="min-[420px]:hidden">↓</span>
          <span className="hidden min-[420px]:inline">→</span>
        </span>
        <DiagramBox lines={d.right} />
      </div>
    </div>
  );
}

export function FlowDiagram({ steps }: { steps: string[] }) {
  return (
    <div className="rounded-card border border-line bg-surface-2 p-4">
      <div className="mb-3 text-xs font-medium text-sub">提案〜導入の基本フロー図解</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        {steps.map((step, idx) => (
          <div
            key={`${idx}-${step}`}
            className="relative flex items-center gap-2 rounded-control border border-line bg-surface p-3 shadow-xs"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-main text-xs font-semibold text-white">
              {idx + 1}
            </span>
            <span className="text-xs font-semibold leading-snug text-ink">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

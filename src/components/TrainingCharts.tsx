import React from "react";
import type { TrainingMetric } from "../data/trainingTypes";

const COLOR_MAP: Record<TrainingMetric["color"], { bar: string; bg: string; text: string }> = {
  indigo: { bar: "#4f46e5", bg: "#eef2ff", text: "#3730a3" },
  emerald: { bar: "#10b981", bg: "#ecfdf5", text: "#065f46" },
  amber: { bar: "#f59e0b", bg: "#fffbeb", text: "#92400e" },
  rose: { bar: "#f43f5e", bg: "#fff1f2", text: "#9f1239" },
  sky: { bar: "#0ea5e9", bg: "#f0f9ff", text: "#075985" },
};

export function MetricsBarChart({ metrics }: { metrics: TrainingMetric[] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-bold tracking-wide text-slate-500">
          商材特性グラフ（営業視点 100点評価目安）
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
          導入判断チャート
        </span>
      </div>
      <div className="space-y-3">
        {metrics.map((m) => {
          const palette = COLOR_MAP[m.color] || COLOR_MAP.indigo;
          const widthPct = Math.max(8, Math.min(100, m.score));
          return (
            <div key={m.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">{m.label}</span>
                <span
                  className="rounded-md px-1.5 py-0.5 text-[11px] font-bold"
                  style={{ backgroundColor: palette.bg, color: palette.text }}
                >
                  {m.score} / 100
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${widthPct}%`, backgroundColor: palette.bar }}
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">{m.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GenreVisualIllustration({ genre }: { genre: string }) {
  if (genre === "デリバリー") {
    return (
      <svg viewBox="0 0 320 120" className="h-28 w-full rounded-xl bg-gradient-to-r from-orange-50 to-amber-50 p-2">
        <rect x="14" y="28" width="76" height="64" rx="10" fill="#fff" stroke="#fb923c" strokeWidth="2" />
        <text x="52" y="56" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#c2410c">飲食店</text>
        <text x="52" y="74" textAnchor="middle" fontSize="9" fill="#ea580c">調理・梱包</text>
        <path d="M96 60 L124 60" stroke="#f97316" strokeWidth="3" strokeDasharray="4 3" />
        <polygon points="124,55 134,60 124,65" fill="#f97316" />
        <rect x="138" y="22" width="84" height="76" rx="12" fill="#ffedd5" stroke="#f97316" strokeWidth="2" />
        <circle cx="180" cy="48" r="14" fill="#f97316" />
        <path d="M173 48 L178 53 L188 43" stroke="#fff" strokeWidth="2.5" fill="none" />
        <text x="180" y="78" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#9a3412">アプリ集客</text>
        <text x="180" y="90" textAnchor="middle" fontSize="9" fill="#c2410c">配達網活用</text>
        <path d="M226 60 L248 60" stroke="#f97316" strokeWidth="3" strokeDasharray="4 3" />
        <polygon points="248,55 258,60 248,65" fill="#f97316" />
        <rect x="260" y="28" width="48" height="64" rx="10" fill="#fff" stroke="#fb923c" strokeWidth="2" />
        <text x="284" y="56" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#c2410c">顧客</text>
        <text x="284" y="74" textAnchor="middle" fontSize="9" fill="#ea580c">新規売上</text>
      </svg>
    );
  }
  if (genre === "ぐるポ" || genre === "USEN関連") {
    return (
      <svg viewBox="0 0 320 120" className="h-28 w-full rounded-xl bg-gradient-to-r from-indigo-50 to-sky-50 p-2">
        <circle cx="62" cy="60" r="34" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
        <text x="62" y="56" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3730a3">店舗運営</text>
        <text x="62" y="71" textAnchor="middle" fontSize="9" fill="#4f46e5">インフラ</text>
        <path d="M102 60 L126 60" stroke="#4f46e5" strokeWidth="3" />
        <polygon points="126,55 136,60 126,65" fill="#4f46e5" />
        <rect x="140" y="20" width="90" height="80" rx="12" fill="#fff" stroke="#4f46e5" strokeWidth="2" />
        <text x="185" y="45" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#312e81">集客・決済</text>
        <text x="185" y="62" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#312e81">BGM・光・電気</text>
        <rect x="154" y="72" width="62" height="16" rx="8" fill="#4f46e5" />
        <text x="185" y="83" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fff">一括最適化</text>
        <path d="M234 60 L254 60" stroke="#10b981" strokeWidth="3" />
        <polygon points="254,55 264,60 254,65" fill="#10b981" />
        <circle cx="286" cy="60" r="24" fill="#d1fae5" stroke="#10b981" strokeWidth="2" />
        <text x="286" y="57" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065f46">利益</text>
        <text x="286" y="71" textAnchor="middle" fontSize="9" fill="#047857">UP</text>
      </svg>
    );
  }
  if (genre === "光回線・インターネット" || genre === "法人携帯") {
    return (
      <svg viewBox="0 0 320 120" className="h-28 w-full rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 p-2">
        <rect x="16" y="24" width="84" height="72" rx="10" fill="#fff" stroke="#0284c7" strokeWidth="2" />
        <text x="58" y="52" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0369a1">現行回線</text>
        <text x="58" y="70" textAnchor="middle" fontSize="9" fill="#0284c7">料金・速度確認</text>
        <path d="M106 60 L130 60" stroke="#0284c7" strokeWidth="3" />
        <polygon points="130,55 140,60 130,65" fill="#0284c7" />
        <rect x="144" y="18" width="88" height="84" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
        <text x="188" y="44" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0c4a6e">新規 / 転用</text>
        <text x="188" y="60" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0c4a6e">事業者変更</text>
        <text x="188" y="78" textAnchor="middle" fontSize="9" fill="#0369a1">セット割・高速化</text>
        <path d="M236 60 L256 60" stroke="#10b981" strokeWidth="3" />
        <polygon points="256,55 266,60 256,65" fill="#10b981" />
        <rect x="268" y="24" width="40" height="72" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
        <text x="288" y="56" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065f46">通信</text>
        <text x="288" y="72" textAnchor="middle" fontSize="9" fill="#047857">快適</text>
      </svg>
    );
  }
  if (genre === "エアコン" || genre === "電気") {
    return (
      <svg viewBox="0 0 320 120" className="h-28 w-full rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 p-2">
        <rect x="16" y="24" width="84" height="72" rx="10" fill="#fff" stroke="#059669" strokeWidth="2" />
        <text x="58" y="52" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065f46">現在の設備</text>
        <text x="58" y="70" textAnchor="middle" fontSize="9" fill="#059669">電気代・年式</text>
        <path d="M106 60 L130 60" stroke="#059669" strokeWidth="3" />
        <polygon points="130,55 140,60 130,65" fill="#059669" />
        <rect x="144" y="20" width="88" height="80" rx="12" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
        <text x="188" y="48" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#064e3b">省エネ更新</text>
        <text x="188" y="64" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#064e3b">単価・プラン見直し</text>
        <text x="188" y="82" textAnchor="middle" fontSize="9" fill="#047857">明細で試算</text>
        <path d="M236 60 L256 60" stroke="#059669" strokeWidth="3" />
        <polygon points="256,55 266,60 256,65" fill="#059669" />
        <circle cx="288" cy="60" r="22" fill="#fff" stroke="#059669" strokeWidth="2" />
        <text x="288" y="57" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#065f46">固定費</text>
        <text x="288" y="71" textAnchor="middle" fontSize="9" fill="#059669">削減</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 120" className="h-28 w-full rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 p-2">
      <rect x="16" y="24" width="84" height="72" rx="10" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
      <text x="58" y="54" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5b21b6">課題ヒアリング</text>
      <text x="58" y="72" textAnchor="middle" fontSize="9" fill="#7c3aed">ニーズ確認</text>
      <path d="M106 60 L130 60" stroke="#7c3aed" strokeWidth="3" />
      <polygon points="130,55 140,60 130,65" fill="#7c3aed" />
      <rect x="144" y="20" width="88" height="80" rx="12" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
      <text x="188" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#4c1d95">条件マッチング</text>
      <text x="188" y="70" textAnchor="middle" fontSize="9" fill="#6d28d9">適正案内・比較</text>
      <path d="M236 60 L256 60" stroke="#7c3aed" strokeWidth="3" />
      <polygon points="256,55 266,60 256,65" fill="#7c3aed" />
      <circle cx="288" cy="60" r="22" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
      <text x="288" y="57" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#5b21b6">成約</text>
      <text x="288" y="71" textAnchor="middle" fontSize="9" fill="#7c3aed">満足度</text>
    </svg>
  );
}

export function FlowDiagram({ steps }: { steps: string[] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 text-xs font-bold text-slate-600">提案〜導入の基本フロー図解</div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        {steps.map((step, idx) => (
          <div
            key={`${idx}-${step}`}
            className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xs"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              {idx + 1}
            </span>
            <span className="text-xs font-semibold leading-snug text-slate-800">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

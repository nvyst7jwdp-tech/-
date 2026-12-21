import { useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, Sparkles } from "lucide-react";
import { buildClaudeResearchPrompt, hasInsightContent, readInsightFields, type InsightFields } from "../lib/salesScriptTemplates";

/**
 * 営業情報を claude.ai で調べて取り込む（利用者の依頼）。
 * 依頼文をコピー → claude.ai に貼って送る → 返ってきた答えを貼る → 取り込む。
 * アプリから Claude は呼ばない（無料のまま）。入れるのは店名・住所・見つけたリンクだけ。
 */
export function ClaudeResearchCard({
  storeName,
  address,
  links,
  hasInsight,
  onImport,
}: {
  storeName: string;
  address: string;
  links: string[];
  /** もう営業情報が入っているか（入っていれば「入れかえる」と書く） */
  hasInsight: boolean;
  onImport: (fields: InsightFields) => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);

  const fields = text.trim() ? readInsightFields(text) : null;
  const usable = fields && hasInsightContent(fields) ? fields : null;

  const copyPrompt = async () => {
    const prompt = buildClaudeResearchPrompt({ name: storeName, address, links });
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
  };

  const row = "flex min-h-[44px] items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2";

  return (
    <div className="rounded-control bg-surface shadow-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[52px] w-full items-center gap-2 rounded-control px-3 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        <Sparkles className="h-4 w-4 shrink-0 text-main-text" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-ink">Claude で調べて取り込む</span>
          <span className="block text-xs text-sub">Instagram や口コミまで調べた中身にできます</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-sub ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="space-y-3 border-t border-line p-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">1. 依頼文をコピーして、claude.ai に貼って送る</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => void copyPrompt()} className={row}>
                {copied ? <Check className="h-4 w-4 text-success-text" /> : <Copy className="h-4 w-4" />}
                {copied ? "コピーしました" : "依頼文をコピー"}
              </button>
              <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className={row}>
                <ExternalLink className="h-4 w-4" />
                claude.ai を開く
              </a>
            </div>
            <p className="text-xs leading-relaxed text-sub">依頼文に入るのは、店名・住所・見つかったリンクだけです。</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="claude-research-answer" className="block text-xs font-semibold text-ink">
              2. Claude の答えを全部コピーして、ここに貼る
            </label>
            <textarea
              id="claude-research-answer"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setDone(false);
              }}
              rows={4}
              placeholder="Claude の答えをここに貼り付け"
              className="w-full rounded-control border border-line bg-surface p-3 text-sm leading-relaxed text-ink placeholder:text-sub"
            />
            {text.trim() && !fields && (
              <p className="text-xs leading-relaxed text-error-text">読み取れませんでした。Claude の答えを { } の所まで全部コピーして貼ってください。</p>
            )}
            {fields && !usable && (
              <p className="text-xs leading-relaxed text-warning-text">答えの中身が空でした。Claude に「もう一度ウェブで調べてください」と送ってみてください。</p>
            )}
            {usable && (
              <div className="space-y-1 rounded-control bg-surface-2 p-3 text-xs leading-relaxed text-sub">
                <p className="font-semibold text-ink">
                  読み取れました（強み {usable.strengths.length}件・理由の根拠 {usable.reasons.length}件）
                </p>
                {usable.slots.highlight && <p className="break-words">選んだ理由：{usable.slots.highlight}</p>}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!usable || done}
            onClick={() => {
              if (!usable) return;
              onImport(usable);
              setDone(true);
            }}
            className="flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-control bg-main-soft px-3 text-sm font-semibold text-main-text disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            {done ? "取り込みました" : hasInsight ? "この内容に入れかえる" : "この内容を取り込む"}
          </button>
        </div>
      )}
    </div>
  );
}

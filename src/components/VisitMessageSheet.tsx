// 訪問のあとの連絡文：残した訪問の結果から、お店へ送るお礼・次の約束の下書きを作る。
// LINE とメールを切り替え、画面で直してから「コピー」「LINEで送る」「メールで開く」。AI は使わない。
import { useEffect, useState } from "react";
import { Copy, Mail, MessageCircle, Send, X } from "lucide-react";
import { ModalPortal } from "./ModalPortal";
import { loadMailSignature } from "../services/mailSignatureStore";
import { buildVisitMessage, lineShareUrl, mailtoUrl, type MessageChannel } from "../lib/visitMessage";
import type { VisitLog } from "../lib/visitLog";

const TAP = "transition-none [-webkit-tap-highlight-color:transparent]";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 古い端末向け：見えない入力欄に入れてコピーする
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const okCopy = document.execCommand("copy");
    ta.remove();
    return okCopy;
  }
}

export function VisitMessageSheet({ log, accountName, onClose }: { log: VisitLog; accountName: string; onClose: () => void }) {
  const [channel, setChannel] = useState<MessageChannel>("line");
  const sig = loadMailSignature();
  const make = (ch: MessageChannel) =>
    buildVisitMessage(
      { result: log.result, reason: log.reason, storeName: log.storeName, repName: sig.name || accountName, nextDate: log.nextDate, signature: sig },
      ch,
    );
  const [subject, setSubject] = useState(() => make("line").subject);
  const [body, setBody] = useState(() => make("line").body);
  const [copied, setCopied] = useState("");

  // LINE とメールを切り替えたら下書きを作り直す（直したものは切り替えると戻る）
  useEffect(() => {
    const m = make(channel);
    setSubject(m.subject);
    setBody(m.body);
    setCopied("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel]);

  const copy = async () => {
    const text = channel === "mail" && subject ? `件名：${subject}\n\n${body}` : body;
    setCopied((await copyText(text)) ? "コピーしました" : "コピーできませんでした。文を長押しして選んでください");
  };

  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-[60] bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-label="お店への連絡文"
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[61] mx-auto flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-sheet bg-surface pt-2 pb-[max(env(safe-area-inset-bottom),12px)] shadow-raised md:max-w-xl"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 rounded-full bg-line-strong/60" />
        <div className="flex items-center justify-between gap-2 px-4">
          <h3 className="flex min-w-0 items-center gap-1.5 text-base font-bold text-ink">
            <Send className="h-4.5 w-4.5 shrink-0 text-main-text" strokeWidth={2} />
            <span className="truncate">お店への連絡文</span>
          </h3>
          <button type="button" onClick={onClose} aria-label="閉じる" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sub active:bg-surface-2 ${TAP}`}>
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="px-4 text-[12px] leading-relaxed text-sub">
          {log.storeName}・{log.result}
          {log.reason ? `（${log.reason}）` : ""}の下書きです。送る前に読み直して、必要なら直してください。
        </p>
        <div role="tablist" aria-label="送り方" className="mx-4 mt-2 grid grid-cols-2 gap-1 rounded-control bg-surface-2 p-1">
          {(
            [
              ["line", "LINE", MessageCircle],
              ["mail", "メール", Mail],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={channel === id}
              onClick={() => setChannel(id)}
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] text-[14px] ${TAP} ${
                channel === id ? "bg-surface font-semibold text-main-text shadow-card" : "text-sub"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 pt-3">
          {channel === "mail" && (
            <label className="block">
              <span className="text-[12px] text-sub">件名</span>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-control border border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-main"
              />
            </label>
          )}
          <label className="block">
            <span className="text-[12px] text-sub">本文</span>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={channel === "mail" ? 14 : 9}
              className="mt-1 w-full rounded-control border border-line bg-surface p-3 text-[14px] leading-relaxed text-ink outline-none focus:border-main"
            />
          </label>
          {!sig.url && !sig.contact && channel === "mail" && (
            <p className="text-[12px] text-sub">署名の URL・連絡先は、メニューの「営業文の名乗りと署名」で入れられます。</p>
          )}
          {copied && (
            <p role="status" className="text-[12px] text-success-text">
              {copied}
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 px-4 pt-3">
          <button
            type="button"
            onClick={() => void copy()}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-control border border-line bg-surface text-[14px] text-ink active:bg-surface-2 ${TAP}`}
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            コピー
          </button>
          <a
            href={channel === "line" ? lineShareUrl(body) : mailtoUrl(subject, body)}
            target={channel === "line" ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center gap-1.5 rounded-control bg-main text-[14px] font-semibold text-on-main motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
          >
            {channel === "line" ? <MessageCircle className="h-4 w-4" aria-hidden="true" /> : <Mail className="h-4 w-4" aria-hidden="true" />}
            {channel === "line" ? "LINEで送る" : "メールで開く"}
          </a>
        </div>
      </section>
    </ModalPortal>
  );
}

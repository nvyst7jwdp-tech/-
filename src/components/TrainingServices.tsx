import { useEffect, useMemo, useState, type ComponentType } from "react";
import {
  Bike,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Lightbulb,
  Megaphone,
  MessageCircle,
  Music,
  Phone,
  Search,
  Users,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import {
  SERVICE_CATEGORIES,
  SERVICE_TOPICS,
  loadLearnedServices,
  saveLearnedServices,
  type ServiceCategory,
  type ServiceTopic,
} from "../data/trainingServices";
import { WORDS_BY_ID } from "../data/trainingWords";
import { ModalPortal } from "./ModalPortal";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { staggerDelay } from "./StoreCardParts";

/**
 * 研修タブ「その他サービス」：扱っている商材以外も含めた、お店まわりのサービスの基礎知識。
 * 分類で絞る・探す → カードを押すと下から詳しい画面（しくみ・主な会社・お店が気にすること・話のつなぎ方・関係するワード）。
 * 「覚えた」の印は端末に人ごとに残す。動きは共通のもの（.gurupo-card-stagger / .gurupo-sheet-rise / .gurupo-bar-grow）だけ。
 */

export const SERVICE_CATEGORY_STYLE: Record<ServiceCategory, { icon: ComponentType<{ className?: string }>; tile: string }> = {
  "回線・ネット": { icon: Wifi, tile: "bg-appo-soft text-appo-text" },
  "電気・ガス": { icon: Zap, tile: "bg-warning-soft text-warning-text" },
  "お金・決済": { icon: CreditCard, tile: "bg-contract-soft text-contract-text" },
  "集客・予約": { icon: Megaphone, tile: "bg-main-soft text-main-text" },
  デリバリー: { icon: Bike, tile: "bg-progress-soft text-progress-text" },
  "お店の設備": { icon: Music, tile: "bg-listing-soft text-listing-text" },
  "電話・携帯": { icon: Phone, tile: "bg-accent-soft text-accent-text" },
  "人・運営": { icon: Users, tile: "bg-kick-soft text-kick-text" },
};

const chip = (on: boolean) =>
  `inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
    on ? "bg-main-soft font-semibold text-main-text" : "border border-line bg-surface text-ink active:bg-surface-2"
  }`;

export function TrainingServices({ uid, onOpenWord }: { uid: string; onOpenWord: (wordId: string) => void }) {
  const [category, setCategory] = useState<ServiceCategory | null>(null);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [learned, setLearned] = useState<string[]>(() => loadLearnedServices(uid));
  useEffect(() => setLearned(loadLearnedServices(uid)), [uid]);

  const q = query.trim().toLowerCase();
  const list = useMemo(
    () =>
      SERVICE_TOPICS.filter(
        (t) =>
          (!category || t.category === category) &&
          (!q ||
            [t.title, t.summary, ...(t.players ?? []), ...t.howItWorks].some((s) => s.toLowerCase().includes(q)))
      ),
    [category, q]
  );
  const counts = useMemo(() => {
    const out = {} as Record<ServiceCategory, number>;
    for (const c of SERVICE_CATEGORIES) out[c] = SERVICE_TOPICS.filter((t) => t.category === c).length;
    return out;
  }, []);

  const toggleLearned = (id: string) => {
    setLearned((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveLearnedServices(uid, next);
      return next;
    });
  };

  const learnedCount = SERVICE_TOPICS.filter((t) => learned.includes(t.id)).length;
  const pct = Math.round((learnedCount / SERVICE_TOPICS.length) * 100);
  const openIdx = openId ? list.findIndex((t) => t.id === openId) : -1;
  const open = openIdx >= 0 ? list[openIdx] : SERVICE_TOPICS.find((t) => t.id === openId) ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      {/* 上：説明と覚えた数 */}
      <section className={`${Q_CARD} p-4 md:p-5`}>
        <QDecor tone="appo" icon={Lightbulb} />
        <p className={qPill("appo")}>その他サービス</p>
        <p className="mt-2 text-sm text-ink">
          回線・電気・決済・集客など、お店のまわりにあるサービスの「業界の当たり前」をまとめました。
        </p>
        <div className="mt-3 flex items-center gap-3">
          <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
            <span
              className="gurupo-bar-grow block h-full rounded-full bg-linear-to-r from-main to-main-glow"
              style={{ width: `${pct}%` }}
            />
          </span>
          <span className="shrink-0 text-xs text-sub">
            覚えた <b className="text-base text-ink tabular-nums">{learnedCount}</b> / {SERVICE_TOPICS.length}
          </span>
        </div>
      </section>

      {/* 探す・分類 */}
      <div className="space-y-2.5">
        <label className="flex min-h-[46px] items-center gap-2 rounded-control bg-surface px-3.5 shadow-card">
          <Search className="h-4 w-4 shrink-0 text-sub" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="サービスや会社の名前で探す（例：光コラボ、PayPay）"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-sub"
          />
          {query && (
            <button type="button" aria-label="消す" onClick={() => setQuery("")} className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-2">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" onClick={() => setCategory(null)} className={chip(category === null)}>
            すべて <span className="text-[11px] text-sub">{SERVICE_TOPICS.length}</span>
          </button>
          {SERVICE_CATEGORIES.map((c) => {
            const Icon = SERVICE_CATEGORY_STYLE[c].icon;
            return (
              <button key={c} type="button" onClick={() => setCategory(category === c ? null : c)} className={chip(category === c)}>
                <Icon className="h-3.5 w-3.5" />
                {c} <span className="text-[11px] text-sub">{counts[c]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* カードの一覧（スマホ1列・iPad縦2列・iPad横3列） */}
      {list.length === 0 ? (
        <p className="rounded-card bg-surface p-6 text-center text-xs text-sub shadow-card">見つかりませんでした。言葉を変えて探してみてください。</p>
      ) : (
        <ul key={`${category ?? "all"}-${q}`} className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((t, i) => {
            const st = SERVICE_CATEGORY_STYLE[t.category];
            const Icon = st.icon;
            const done = learned.includes(t.id);
            return (
              <li key={t.id} style={staggerDelay(i)} className="gurupo-card-stagger">
                <button
                  type="button"
                  onClick={() => setOpenId(t.id)}
                  className="flex h-full w-full flex-col gap-2 rounded-card bg-surface p-4 text-left shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                >
                  <span className="flex items-center gap-2.5">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${st.tile}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] text-sub">{t.category}</span>
                      <span className="block text-sm font-semibold text-ink">{t.title}</span>
                    </span>
                    {done && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-contract-soft text-contract-text" aria-label="覚えた">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </span>
                  <span className="line-clamp-3 text-xs leading-relaxed text-sub">{t.summary}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {open && (
        <ServiceSheet
          topic={open}
          learned={learned.includes(open.id)}
          onToggleLearned={() => toggleLearned(open.id)}
          onClose={() => setOpenId(null)}
          onPrev={openIdx > 0 ? () => setOpenId(list[openIdx - 1].id) : undefined}
          onNext={openIdx >= 0 && openIdx < list.length - 1 ? () => setOpenId(list[openIdx + 1].id) : undefined}
          onOpenWord={(id) => {
            setOpenId(null);
            onOpenWord(id);
          }}
        />
      )}
    </div>
  );
}

function ServiceSheet({
  topic,
  learned,
  onToggleLearned,
  onClose,
  onPrev,
  onNext,
  onOpenWord,
}: {
  topic: ServiceTopic;
  learned: boolean;
  onToggleLearned: () => void;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onOpenWord: (id: string) => void;
}) {
  const st = SERVICE_CATEGORY_STYLE[topic.category];
  const Icon = st.icon;
  const h = "text-xs font-semibold text-ink";
  return (
    <ModalPortal>
      <div className="gurupo-toast-pop fixed inset-0 z-50 bg-ink/30" onClick={onClose} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={topic.title}
        className="gurupo-sheet-rise fixed inset-x-0 bottom-0 z-[51] mx-auto flex max-h-[90dvh] w-full max-w-2xl flex-col rounded-t-sheet bg-surface pt-2 pb-[max(env(safe-area-inset-bottom),12px)] shadow-raised"
      >
        <div className="mx-auto mb-2 h-1.5 w-12 shrink-0 rounded-full bg-line-strong/60" />
        <div className="flex shrink-0 items-center gap-3 px-4">
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-control ${st.tile}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-sub">{topic.category}</p>
            <h2 className="text-base font-bold text-ink">{topic.title}</h2>
          </div>
          <button type="button" aria-label="閉じる" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sub">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div key={topic.id} className="gurupo-drop-reveal mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-2">
          <p className="rounded-card bg-linear-to-br from-appo-soft to-surface p-3.5 text-sm leading-relaxed text-ink">{topic.summary}</p>

          <div>
            <p className={h}>しくみ</p>
            <ol className="mt-2 space-y-2">
              {topic.howItWorks.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-main-soft text-[11px] font-bold text-main-text">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>

          {topic.players && topic.players.length > 0 && (
            <div>
              <p className={h}>主な会社・サービス</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {topic.players.map((p) => (
                  <span key={p} className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] text-ink">{p}</span>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className={h}>お店が気にすること</p>
            <ul className="mt-2 space-y-1.5">
              {topic.storeConcerns.map((s, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-main" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className={h}>話のつなぎ方</p>
            <div className="mt-2 space-y-2">
              {topic.talk.map((s, i) => (
                <p key={i} className="flex gap-2 rounded-control bg-accent-soft/70 p-3 text-[13px] leading-relaxed text-ink">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{s}</span>
                </p>
              ))}
            </div>
          </div>

          {topic.words && topic.words.length > 0 && (
            <div>
              <p className={h}>関係するワード</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {topic.words.map((id) => {
                  const w = WORDS_BY_ID[id];
                  if (!w) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onOpenWord(id)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-line bg-surface px-3 text-[11px] text-ink transition-none active:bg-surface-2"
                    >
                      {w.term}
                      <ChevronRight className="h-3 w-3 text-sub" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-2 flex shrink-0 items-center gap-2 border-t border-line px-4 pt-3">
          <button
            type="button"
            aria-label="前のサービス"
            disabled={!onPrev}
            onClick={onPrev}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sub disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleLearned}
            aria-pressed={learned}
            className={`flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-card text-sm font-bold motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] ${
              learned ? "bg-contract-soft text-contract-text" : "border border-line bg-surface text-main-text"
            }`}
          >
            <Check className="h-4 w-4" />
            {learned ? "覚えた" : "覚えたら押す"}
          </button>
          <button
            type="button"
            aria-label="次のサービス"
            disabled={!onNext}
            onClick={onNext}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-sub disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </ModalPortal>
  );
}

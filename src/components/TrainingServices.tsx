import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  AlertTriangle,
  Award,
  Bike,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  Dices,
  ExternalLink,
  Globe,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  Megaphone,
  MessageCircle,
  Music,
  Phone,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  Target,
  ThumbsUp,
  Users,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import {
  SERVICE_CATEGORIES,
  SERVICE_TOPICS,
  SERVICE_TOPICS_BY_ID,
  loadPassedServices,
  savePassedServices,
  type ServiceCategory,
  type ServiceTopic,
} from "../data/trainingServices";
import { SERVICE_DEEP, searchLinksFor, type ServiceDeep } from "../data/trainingServiceDeep";
import { WORDS_BY_ID } from "../data/trainingWords";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { staggerDelay } from "./StoreCardParts";
import { Burst, CountUp, DoneStamp, ProgressRing, rankOf } from "./TrainingFun";

/**
 * 研修タブ「その他サービス」：扱っている商材以外も含めた、お店まわりのサービスの基礎知識。
 * 勉強と同じ形：上に称号と「済」の輪、今日のおすすめ、探す・分類、カードの一覧。
 * カードを押すと詳しい画面（ゴール・3つの要点・しくみ・主な会社と公式サイト・よいところ・お店が気にすること・
 * 話のつなぎ方・よくある質問と返し方・注意点・クイズ・関係するワード・もっと調べる）。
 * クイズ5問に全問正解すると「済」。記録は端末に人ごとに残す。金額や率の数字は書かない。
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
  `relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 overflow-hidden rounded-full px-3.5 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
    on ? "bg-accent font-semibold text-white" : "border border-line bg-surface text-ink active:bg-surface-2"
  }`;

function dayHash(): number {
  const d = new Date();
  const s = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-svc`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function TrainingServices({ uid, onOpenWord }: { uid: string; onOpenWord: (wordId: string) => void }) {
  const [category, setCategory] = useState<ServiceCategory | null>(null);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [viewDir, setViewDir] = useState<"in" | "back" | null>(null);
  const [passed, setPassed] = useState<string[]>(() => loadPassedServices(uid));
  const [pickId, setPickId] = useState<string | null>(null);
  useEffect(() => setPassed(loadPassedServices(uid)), [uid]);

  const q = query.trim().toLowerCase();
  const list = useMemo(
    () =>
      SERVICE_TOPICS.filter((t) => {
        if (category && t.category !== category) return false;
        if (!q) return true;
        const d = SERVICE_DEEP[t.id];
        return [t.title, t.summary, ...(t.players ?? []), ...t.howItWorks, ...(d?.keyPoints ?? [])].some((s) =>
          s.toLowerCase().includes(q)
        );
      }),
    [category, q]
  );

  const markPassed = (id: string) =>
    setPassed((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      savePassedServices(uid, next);
      return next;
    });

  const open = (id: string) => {
    setViewDir("in");
    setOpenId(id);
  };
  const back = () => {
    setViewDir("back");
    setOpenId(null);
  };

  const topic = openId ? SERVICE_TOPICS_BY_ID[openId] : undefined;
  if (topic) {
    const seq = list.some((t) => t.id === topic.id) ? list : SERVICE_TOPICS;
    const i = seq.findIndex((t) => t.id === topic.id);
    return (
      <div key={topic.id} className={`tr-scope ${viewDir ? "tr-view-in" : ""}`}>
        <ServiceLesson
          topic={topic}
          passed={passed.includes(topic.id)}
          onPassed={() => markPassed(topic.id)}
          onBack={back}
          prev={i > 0 ? seq[i - 1] : undefined}
          next={i >= 0 && i < seq.length - 1 ? seq[i + 1] : undefined}
          onOpen={(id) => {
            setViewDir("in");
            setOpenId(id);
          }}
          onOpenWord={onOpenWord}
        />
      </div>
    );
  }

  const total = SERVICE_TOPICS.length;
  const passedCount = SERVICE_TOPICS.filter((t) => passed.includes(t.id)).length;
  const rank = rankOf(passedCount, total);
  const pool = SERVICE_TOPICS.filter((t) => !passed.includes(t.id));
  const pick = (pickId ? SERVICE_TOPICS_BY_ID[pickId] : undefined) ?? (pool.length ? pool[dayHash() % pool.length] : undefined);
  const shuffle = () => {
    const c = pool.filter((t) => t.id !== pick?.id);
    if (c.length) setPickId(c[Math.floor(Math.random() * c.length)].id);
  };

  return (
    <div key="list" className={`tr-scope mx-auto max-w-6xl space-y-4 pb-20 ${viewDir === "back" ? "tr-view-back" : ""}`}>
      {/* 上：済の輪・称号 */}
      <div className="relative overflow-hidden rounded-card bg-linear-to-br from-appo to-accent p-4 text-white shadow-card md:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute -top-12 -right-10 h-44 w-44 rounded-full bg-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute right-24 -bottom-16 h-36 w-36 rounded-full bg-main/25" />
        <div className="relative flex items-center gap-4 md:gap-6">
          <div className="relative">
            <ProgressRing value={passedCount} total={total} size={104} stroke={10} />
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <span className="text-2xl font-bold">
                <CountUp value={passedCount} />
              </span>
              <span className="mt-1 text-xs text-white/75">/ {total} 済</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              その他サービスの称号
            </p>
            <p key={rank.name} className="tr-pop text-2xl leading-tight font-bold md:text-3xl">
              {rank.name}
            </p>
            {rank.next ? (
              <>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
                  <div
                    className="tr-bar h-full rounded-full bg-white"
                    style={{
                      width: `${Math.max(4, Math.round(((passedCount - rank.next.from) / Math.max(1, rank.next.to - rank.next.from)) * 100))}%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-xs text-white/85">
                  あと <span className="text-sm font-bold text-white">{rank.next.need}</span> 項目で「{rank.next.name}」
                </p>
              </>
            ) : (
              <p className="mt-1 text-xs text-white/85">全項目のクイズに全問正解しました。おみごと！</p>
            )}
          </div>
        </div>
        <p className="relative mt-3 text-xs text-white/80">
          回線・電気・決済・集客など、お店のまわりのサービス全{total}項目（{SERVICE_CATEGORIES.length}分類）。各項目のクイズ5問に全問正解すると「済」のはんこが押されます。
        </p>
      </div>

      {/* 今日のおすすめ */}
      <div className={`${Q_CARD} p-4`}>
        <QDecor tone="appo" icon={Dices} />
        <div className="flex items-center justify-between gap-2">
          <p className={qPill("appo")}>
            <Dices className="h-3.5 w-3.5" aria-hidden="true" />
            今日のおすすめ
          </p>
          {pool.length > 0 && <span className="text-xs text-sub">まだ済んでいない {pool.length}項目から</span>}
        </div>
        {pick ? (
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div key={pick.id} className="gurupo-toast-pop flex min-h-[64px] min-w-0 flex-1 items-center gap-3 rounded-control bg-surface-2/60 px-3 py-2">
              <CategoryTile category={pick.category} />
              <div className="min-w-0">
                <p className="truncate text-xs text-sub">{pick.category}</p>
                <p className="truncate text-base font-bold text-ink md:text-lg">{pick.title}</p>
              </div>
            </div>
            <div className="flex gap-2 sm:w-64 sm:flex-col">
              <button
                type="button"
                onClick={() => open(pick.id)}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-1 rounded-control bg-main-soft px-3 text-sm font-semibold text-main-text motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97]"
              >
                これを学ぶ
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={pool.length < 2}
                onClick={shuffle}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-sm font-semibold text-accent-text transition-none active:bg-surface-2 disabled:opacity-50"
              >
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                おまかせで選ぶ
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm font-semibold text-success-text">全部の項目が「済」です。気になる項目をおさらいしましょう。</p>
        )}
      </div>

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
          {([null, ...SERVICE_CATEGORIES] as const).map((c) => {
            const items = c ? SERVICE_TOPICS.filter((t) => t.category === c) : SERVICE_TOPICS;
            const done = items.filter((t) => passed.includes(t.id)).length;
            const on = category === c;
            const Icon = c ? SERVICE_CATEGORY_STYLE[c].icon : Layers;
            return (
              <button key={c ?? "all"} type="button" aria-pressed={on} onClick={() => setCategory(c)} className={chip(on)}>
                <Icon className={`h-3.5 w-3.5 ${on ? "text-white" : "text-main"}`} />
                {c ?? "すべて"}
                <span className={`text-[11px] tabular-nums ${on ? "text-white/80" : "text-sub"}`}>
                  {done}/{items.length}
                </span>
                <span
                  aria-hidden="true"
                  className={`tr-bar absolute bottom-0 left-0 h-[3px] ${on ? "bg-white/70" : "bg-main/60"}`}
                  style={{ width: `${items.length ? Math.round((done / items.length) * 100) : 0}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* カードの一覧（スマホ1列・iPad縦2列・iPad横3列） */}
      <p className="px-1 text-xs font-medium text-sub">項目を選ぶ（{list.length}件）</p>
      {list.length === 0 ? (
        <p className="rounded-card bg-surface p-6 text-center text-xs text-sub shadow-card">見つかりませんでした。言葉を変えて探してみてください。</p>
      ) : (
        <ul key={`${category ?? "all"}-${q}`} className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {list.map((t, i) => {
            const done = passed.includes(t.id);
            const d = SERVICE_DEEP[t.id];
            return (
              <li key={t.id} style={staggerDelay(i)} className="gurupo-card-stagger">
                <button
                  type="button"
                  onClick={() => open(t.id)}
                  className="flex h-full w-full flex-col gap-2 rounded-card bg-surface p-4 text-left shadow-card transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                >
                  <span className="flex items-center gap-2.5">
                    <CategoryTile category={t.category} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] text-sub">{t.category}</span>
                      <span className="block text-sm font-semibold text-ink">{t.title}</span>
                    </span>
                    {done ? <DoneStamp size={34} /> : <ChevronRight className="h-4 w-4 shrink-0 text-sub" />}
                  </span>
                  <span className="line-clamp-2 text-xs leading-relaxed text-sub">{t.summary}</span>
                  {d && (
                    <span className="mt-auto flex flex-wrap gap-1.5 pt-1 text-[11px] text-sub">
                      <span className="rounded-full bg-surface-2 px-2 py-0.5">要点 {d.keyPoints.length}</span>
                      <span className="rounded-full bg-surface-2 px-2 py-0.5">質問と返し方 {d.faq.length}</span>
                      <span className="rounded-full bg-surface-2 px-2 py-0.5">クイズ {d.quizzes.length}問</span>
                      {d.officialLinks.length > 0 && (
                        <span className="rounded-full bg-appo-soft px-2 py-0.5 text-appo-text">公式サイト {d.officialLinks.length}</span>
                      )}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function CategoryTile({ category, big = false }: { category: ServiceCategory; big?: boolean }) {
  const st = SERVICE_CATEGORY_STYLE[category];
  const Icon = st.icon;
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-control ${st.tile} ${big ? "h-14 w-14" : "h-10 w-10"}`}>
      <Icon className={big ? "h-7 w-7" : "h-5 w-5"} />
    </span>
  );
}

/* ───────── 詳しい画面 ───────── */

type SectionDef = { id: string; label: string };

function sectionsFor(t: ServiceTopic, d: ServiceDeep | undefined): SectionDef[] {
  const out: SectionDef[] = [];
  if (d) out.push({ id: "points", label: "3つの要点" });
  out.push({ id: "how", label: "しくみ" });
  if ((t.players?.length ?? 0) > 0 || (d?.officialLinks.length ?? 0) > 0) out.push({ id: "players", label: "主な会社・公式サイト" });
  if (d) out.push({ id: "benefits", label: "お店にとってよいところ" });
  out.push({ id: "concerns", label: "お店が気にすること" });
  out.push({ id: "talk", label: "話のつなぎ方" });
  if (d) {
    out.push({ id: "faq", label: "よくある質問と返し方" });
    out.push({ id: "cautions", label: "注意点" });
    out.push({ id: "quiz", label: "クイズ" });
  }
  if ((t.words?.length ?? 0) > 0) out.push({ id: "words", label: "関係するワード" });
  out.push({ id: "more", label: "もっと調べる" });
  return out;
}

const secId = (topicId: string, id: string) => `svc-${topicId}-${id}`;

function ServiceLesson({
  topic,
  passed,
  onPassed,
  onBack,
  prev,
  next,
  onOpen,
  onOpenWord,
}: {
  topic: ServiceTopic;
  passed: boolean;
  onPassed: () => void;
  onBack: () => void;
  prev?: ServiceTopic;
  next?: ServiceTopic;
  onOpen: (id: string) => void;
  onOpenWord: (id: string) => void;
}) {
  const d = SERVICE_DEEP[topic.id];
  const sections = sectionsFor(topic, d);
  // 開いたら（前・次で移ったときも）いちばん上から見せる
  useEffect(() => {
    document.getElementById("svc-top")?.scrollIntoView({ block: "start" });
  }, [topic.id]);
  const numOf = (id: string) => sections.findIndex((s) => s.id === id) + 1;
  const jump = (id: string) => {
    const el = document.getElementById(secId(topic.id, id));
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <div id="svc-top" className="mx-auto max-w-6xl scroll-mt-3 space-y-4 pb-24">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-none active:bg-surface-2"
      >
        <ChevronLeft className="h-4 w-4" />
        その他サービス一覧
      </button>

      {/* 上：項目の名前・ひとこと・ゴール */}
      <header className={`${Q_CARD} p-4 md:p-6`}>
        <QDecor tone="appo" icon={Lightbulb} />
        <div className="flex items-start gap-3">
          <CategoryTile category={topic.category} big />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-sub">{topic.category}</p>
            <h2 className="text-xl leading-snug font-bold text-ink md:text-2xl">{topic.title}</h2>
          </div>
          {passed && <DoneStamp size={48} />}
        </div>
        <p className="mt-3 rounded-control bg-linear-to-br from-appo-soft to-surface p-3.5 text-sm leading-relaxed text-ink">{topic.summary}</p>
        {d && d.goals.length > 0 && (
          <div className="mt-3">
            <p className={qPill("main")}>
              <Target className="h-3.5 w-3.5" />
              この項目のゴール
            </p>
            <ul className="mt-2 grid gap-1.5 md:grid-cols-2">
              {d.goals.map((g, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-main" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>

      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:items-start lg:gap-4">
        {/* 目次：スマホ・iPad縦は横に流す、iPad横・PCは左に固定 */}
        <nav
          aria-label="目次"
          className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 lg:sticky lg:top-3 lg:mx-0 lg:mb-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:rounded-card lg:bg-surface lg:p-2 lg:shadow-card"
        >
          {sections.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jump(s.id)}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-3 text-xs text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2 lg:rounded-control lg:border-0 lg:px-2.5 lg:text-left"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-main-soft text-[10px] font-bold text-main-text">{i + 1}</span>
              {s.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-4">
          {d && (
            <Section topicId={topic.id} id="points" n={numOf("points")} title="3つの要点" icon={Sparkles}>
              <ol className="grid gap-2.5 md:grid-cols-3">
                {d.keyPoints.map((p, i) => (
                  <li key={i} className="rounded-control bg-linear-to-br from-main-soft/70 to-surface p-3.5">
                    <span className="text-2xl font-bold text-main/70 tabular-nums">{i + 1}</span>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink">{p}</p>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          <Section topicId={topic.id} id="how" n={numOf("how")} title="しくみ" icon={Lightbulb}>
            <ol className="space-y-2.5">
              {topic.howItWorks.map((s, i) => (
                <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-appo-soft text-[11px] font-bold text-appo-text">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </Section>

          {numOf("players") > 0 && (
            <Section topicId={topic.id} id="players" n={numOf("players")} title="主な会社・公式サイト" icon={Globe}>
              {topic.players && topic.players.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {topic.players.map((p) => (
                    <span key={p} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-ink">{p}</span>
                  ))}
                </div>
              )}
              {d && d.officialLinks.length > 0 && (
                <ul className="mt-3 grid gap-2 md:grid-cols-2">
                  {d.officialLinks.map((l) => (
                    <li key={l.url}>
                      <LinkRow title={l.title} summary={l.summary} url={l.url} badge="公式サイト" tone="appo" />
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-[11px] text-sub">会社の名前は例です（順番に意味はありません）。料金や条件は、公式の最新の案内で確かめてください。</p>
            </Section>
          )}

          {d && (
            <Section topicId={topic.id} id="benefits" n={numOf("benefits")} title="お店にとってよいところ" icon={ThumbsUp}>
              <ul className="grid gap-2 md:grid-cols-2">
                {d.benefits.map((s, i) => (
                  <li key={i} className="flex gap-2 rounded-control bg-contract-soft/60 p-3 text-[13px] leading-relaxed text-ink">
                    <ThumbsUp className="mt-0.5 h-4 w-4 shrink-0 text-contract" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section topicId={topic.id} id="concerns" n={numOf("concerns")} title="お店が気にすること" icon={ClipboardCheck}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-sub">よく気にされること</p>
                <ul className="mt-2 space-y-1.5">
                  {topic.storeConcerns.map((s, i) => (
                    <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-main" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {d && d.checkPoints.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-sub">お店で見せてもらう・確かめること</p>
                  <ul className="mt-2 space-y-1.5">
                    {d.checkPoints.map((s, i) => (
                      <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                        <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-appo" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Section>

          <Section topicId={topic.id} id="talk" n={numOf("talk")} title="話のつなぎ方" icon={MessageCircle}>
            <div className="grid gap-2 md:grid-cols-2">
              {topic.talk.map((s, i) => (
                <p key={i} className="flex gap-2 rounded-control bg-accent-soft/70 p-3 text-[13px] leading-relaxed text-ink">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{s}</span>
                </p>
              ))}
            </div>
          </Section>

          {d && (
            <Section topicId={topic.id} id="faq" n={numOf("faq")} title="よくある質問と返し方" icon={HelpCircle}>
              <div className="divide-y divide-line overflow-hidden rounded-control bg-surface-2/40">
                {d.faq.map((f, i) => (
                  <FaqRow key={i} q={f.q} a={f.a} check={f.check} defaultOpen={i === 0} />
                ))}
              </div>
            </Section>
          )}

          {d && (
            <Section topicId={topic.id} id="cautions" n={numOf("cautions")} title="注意点" icon={AlertTriangle}>
              <ul className="space-y-2">
                {d.cautions.map((s, i) => (
                  <li key={i} className="flex gap-2 rounded-control bg-warning-soft/60 p-3 text-[13px] leading-relaxed text-ink">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {d && (
            <Section topicId={topic.id} id="quiz" n={numOf("quiz")} title={`クイズ（${d.quizzes.length}問）`} icon={ListChecks}>
              <ServiceQuizBox key={topic.id} deep={d} passed={passed} onPassed={onPassed} />
            </Section>
          )}

          {topic.words && topic.words.length > 0 && (
            <Section topicId={topic.id} id="words" n={numOf("words")} title="関係するワード" icon={Layers}>
              <div className="flex flex-wrap gap-1.5">
                {topic.words.map((id) => {
                  const w = WORDS_BY_ID[id];
                  if (!w) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onOpenWord(id)}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3 text-xs text-ink transition-none active:bg-surface-2"
                    >
                      {w.term}
                      <ChevronRight className="h-3 w-3 text-sub" />
                    </button>
                  );
                })}
              </div>
            </Section>
          )}

          <Section topicId={topic.id} id="more" n={numOf("more")} title="もっと調べる" icon={Search}>
            <ul className="grid gap-2 md:grid-cols-2">
              {d?.officialLinks.map((l) => (
                <li key={l.url}>
                  <LinkRow title={l.title} summary={l.summary} url={l.url} badge="公式サイト" tone="appo" />
                </li>
              ))}
              {searchLinksFor(d?.searchQuery ?? topic.title).map((l) => (
                <li key={l.url}>
                  <LinkRow title={l.title} url={l.url} badge={l.platform} tone="kick" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-sub">検索の結果には公式ではないものも出ます。料金・条件は必ず公式の案内で確かめてください。</p>
          </Section>

          {/* 前・次 */}
          <div className="grid grid-cols-2 gap-2">
            {prev ? (
              <button
                type="button"
                onClick={() => onOpen(prev.id)}
                className="flex min-h-[56px] items-center gap-2 rounded-card bg-surface p-3 text-left shadow-card transition-none active:bg-surface-2"
              >
                <ChevronLeft className="h-4 w-4 shrink-0 text-sub" />
                <span className="min-w-0">
                  <span className="block text-[11px] text-sub">前の項目</span>
                  <span className="block truncate text-xs font-semibold text-ink">{prev.title}</span>
                </span>
              </button>
            ) : (
              <span />
            )}
            {next ? (
              <button
                type="button"
                onClick={() => onOpen(next.id)}
                className="flex min-h-[56px] items-center justify-end gap-2 rounded-card bg-surface p-3 text-right shadow-card transition-none active:bg-surface-2"
              >
                <span className="min-w-0">
                  <span className="block text-[11px] text-sub">次の項目</span>
                  <span className="block truncate text-xs font-semibold text-ink">{next.title}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
              </button>
            ) : (
              <span />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({
  topicId,
  id,
  n,
  title,
  icon: Icon,
  children,
}: {
  topicId: string;
  id: string;
  n: number;
  title: string;
  icon: ComponentType<{ className?: string }>;
  children: ReactNode;
}) {
  return (
    <section id={secId(topicId, id)} className="scroll-mt-3 rounded-card bg-surface p-4 shadow-card md:p-5">
      <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-ink">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-main to-main-glow text-xs text-white">{n}</span>
        <Icon className="h-4 w-4 text-sub" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function LinkRow({ title, summary, url, badge, tone }: { title: string; summary?: string; url: string; badge: string; tone: "appo" | "kick" }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[56px] items-center gap-3 rounded-control border border-line bg-surface p-3 transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
    >
      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${tone === "appo" ? "bg-appo-soft text-appo-text" : "bg-kick-soft text-kick-text"}`}>{badge}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-ink">{title}</span>
        {summary && <span className="mt-0.5 block text-[11px] leading-relaxed text-sub">{summary}</span>}
      </span>
      <ExternalLink className="h-4 w-4 shrink-0 text-sub" />
    </a>
  );
}

function FaqRow({ q, a, check, defaultOpen }: { q: string; a: string; check?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[52px] w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-error-soft text-[11px] font-bold text-error-text">Q</span>
        <span className="min-w-0 flex-1 text-[13px] font-semibold text-ink">{q}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-sub ${open ? "rotate-180" : ""}`} />
      </button>
      <div className="gurupo-accordion-body" data-open={open ? "true" : "false"}>
        <div className="gurupo-accordion-inner">
          <div className="space-y-2 px-3.5 pb-3.5">
            <p className="flex gap-2.5 rounded-control bg-surface p-3 text-[13px] leading-relaxed text-ink">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-contract-soft text-[11px] font-bold text-contract-text">A</span>
              <span>{a}</span>
            </p>
            {check && (
              <p className="flex gap-2 pl-1 text-xs leading-relaxed text-sub">
                <ClipboardCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-appo" />
                <span>{check}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiceQuizBox({ deep, passed, onPassed }: { deep: ServiceDeep; passed: boolean; onPassed: () => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const qs = deep.quizzes;
  const answered = Object.keys(answers).length;
  const correct = qs.filter((q, i) => answers[i] === q.answer).length;
  const finished = answered === qs.length;
  const perfect = finished && correct === qs.length;
  const reported = useRef(false);
  useEffect(() => {
    if (perfect && !reported.current) {
      reported.current = true;
      onPassed();
    }
  }, [perfect, onPassed]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-sub">
        <span>
          {answered} / {qs.length} 問 ・ 正解 <b className="text-ink tabular-nums">{correct}</b>
        </span>
        {passed && <span className="rounded-full bg-contract-soft px-2 py-0.5 text-contract-text">済</span>}
      </div>
      <ol className="grid gap-3 xl:grid-cols-2">
        {qs.map((q, i) => {
          const chosen = answers[i];
          const done = chosen !== undefined;
          return (
            <li key={i} className="rounded-control bg-surface-2/40 p-3.5">
              <p className="text-[13px] font-semibold text-ink">
                <span className="mr-1.5 text-main">Q{i + 1}.</span>
                {q.q}
              </p>
              <div className="mt-2 grid gap-1.5">
                {q.choices.map((c, k) => {
                  const isAns = k === q.answer;
                  const cls = !done
                    ? "border border-line bg-surface active:bg-surface-2"
                    : isAns
                      ? "bg-success-soft text-success-text"
                      : k === chosen
                        ? "bg-error-soft text-error-text"
                        : "bg-surface text-sub";
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={done}
                      onClick={() => setAnswers((a) => ({ ...a, [i]: k }))}
                      className={`flex min-h-[44px] items-center gap-2 rounded-control px-3 py-2 text-left text-[13px] leading-snug transition-none [-webkit-tap-highlight-color:transparent] ${cls} ${!done ? "text-ink" : ""}`}
                    >
                      {done && isAns && <Check className="h-4 w-4 shrink-0" />}
                      {done && !isAns && k === chosen && <X className="h-4 w-4 shrink-0" />}
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>
              {done && (
                <p className="gurupo-drop-reveal mt-2 text-xs leading-relaxed text-sub">
                  <b className={chosen === q.answer ? "text-success-text" : "text-error-text"}>{chosen === q.answer ? "正解！" : "ざんねん。"}</b>
                  {q.explain}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {finished && (
        <div className={`relative flex flex-col items-center gap-2 overflow-hidden rounded-card p-4 text-center ${perfect ? "bg-contract-soft" : "bg-surface-2/60"}`}>
          {perfect && <Burst big className="top-1/2 left-1/2 -mt-[72px] -ml-[72px]" />}
          {perfect && <DoneStamp size={56} />}
          <p className="text-sm font-bold text-ink">
            {perfect ? "全問正解！「済」のはんこを押しました" : `${qs.length}問中 ${correct}問 正解。全問正解で「済」になります`}
          </p>
          {!perfect && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm text-ink transition-none active:bg-surface-2"
            >
              <RotateCcw className="h-4 w-4" />
              もう一度ときなおす
            </button>
          )}
        </div>
      )}
    </div>
  );
}

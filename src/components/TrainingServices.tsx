import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { SERVICE_BANK_SIZE, hasServiceBank, serviceBankIds } from "../data/serviceQuizBank";
import {
  AlertTriangle,
  Bike,
  Check,
  ChevronDown,
  ChevronLeft,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  ExternalLink,
  Layers,
  Lightbulb,
  Megaphone,
  MessageCircle,
  Music,
  Phone,
  RotateCcw,
  Search,
  Shuffle,
  Star,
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
  type ServiceCategory,
  type ServiceTopic,
} from "../data/trainingServices";
import { SERVICE_DEEP, searchLinksFor, type ServiceDeep, type ServiceQuiz } from "../data/trainingServiceDeep";
import { WORDS_BY_ID } from "../data/trainingWords";
import { SERVICE_ITEMS, SERVICE_ITEMS_BY_ID, type ServiceItem } from "../data/trainingServiceItems";
import { TRAINING_MATERIALS, TRAINING_MATERIALS_BY_ID } from "../data/trainingMaterials";
import { SERVICE_QUIZ_PROGRESS_KEY, isQuizPassed, loadQuizProgress, type QuizProgressMap } from "../lib/quizProgress";
import { LEVEL_COUNT, clearedLevels, legacyClearedLevels, loadLevelMap, serviceLevelKey, type LevelMap } from "../lib/quizLevels";
import { loadPassedIds, quizIdsFor } from "../lib/trainingPassed";
import { SERVICE_ITEM_DOMAINS } from "../data/brandIcons";
import { BrandIcon } from "./BrandIcon";
import { QDecor, Q_CARD, qPill } from "./QDecor";
import { DeckHero } from "./TrainingReveal";
import { hasServiceFacts } from "../data/serviceFacts";
import { ServiceFactsBody, useServiceFactsConclusion } from "./ServiceFactsSection";
import { Burst, CountUp, DoneStamp, rankOf } from "./TrainingFun";
import {
  TR_FIELD,
  TR_GRID,
  TR_ITEM,
  TrActions,
  TrBottomBar,
  TrDone,
  TrFieldTiles,
  TrHero,
  TrItemCard,
  TrLayout,
  TrMark,
  TrMarkBox,
  TrSection,
  TrViewMark,
} from "./TrainingKit";

/**
 * 研修タブ「その他サービス」：扱っている商材以外も含めた、お店まわりのサービスの基礎知識。
 * 勉強と同じ形：上に称号と「済」の輪、今日のおすすめ、探す・分類、カードの一覧。
 * カードを押すと詳しい画面（ゴール・3つの要点・しくみ・主な会社と公式サイト・よいところ・お店が気にすること・
 * 話のつなぎ方・よくある質問と返し方・注意点・クイズ・関係するワード・もっと調べる）。
 * クイズ（問題集のある項目は90問、ないものは5問）に全問正解すると「済」。記録は端末に人ごとに残す。金額や率の数字は書かない。
 */

export const SERVICE_CATEGORY_STYLE: Record<ServiceCategory, { icon: ComponentType<{ className?: string }>; tile: string }> = {
  "回線・ネット": { icon: Wifi, tile: "bg-sim-seg text-sim-ink" },
  "電気・ガス": { icon: Zap, tile: "bg-sim-seg text-sim-ink" },
  "お金・決済": { icon: CreditCard, tile: "bg-sim-seg text-sim-ink" },
  "集客・予約": { icon: Megaphone, tile: "bg-sim-seg text-sim-ink" },
  デリバリー: { icon: Bike, tile: "bg-sim-seg text-sim-ink" },
  "お店の設備": { icon: Music, tile: "bg-sim-seg text-sim-ink" },
  "電話・携帯": { icon: Phone, tile: "bg-sim-seg text-sim-ink" },
  "人・運営": { icon: Users, tile: "bg-sim-seg text-sim-ink" },
};

function dayHash(): number {
  const d = new Date();
  const s = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}-svc`;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

type OpenRef = { kind: "topic" | "item"; id: string };

const TONE_TILE: Record<ServiceCategory, string> = Object.fromEntries(
  SERVICE_CATEGORIES.map((c) => [c, SERVICE_CATEGORY_STYLE[c].tile])
) as Record<ServiceCategory, string>;

export function TrainingServices({
  uid,
  onOpenWord,
  onOpenStudy,
  openRequest,
  onOpenQuiz,
  tabs,
}: {
  uid: string;
  onOpenWord: (wordId: string) => void;
  onOpenStudy: (productId: string) => void;
  /** 勉強タブの「まず基礎」などから来たとき、その項目を開く */
  openRequest?: { kind: "topic" | "item"; id: string; n: number } | null;
  /** 研修タブの「クイズ」で、その項目のクイズを開く */
  onOpenQuiz: (kind: "topic" | "item", id: string) => void;
  /** スマホ横で右の列の上に出す切り替え */
  tabs?: ReactNode;
}) {
  const [category, setCategory] = useState<ServiceCategory | "すべて">("すべて");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  // 90問のクイズの進み具合（読むだけ。クイズタブで付く）
  const svcProgress = useMemo(() => loadQuizProgress(uid, SERVICE_QUIZ_PROGRESS_KEY), [uid]);
  const svcLevels = useMemo(() => loadLevelMap(uid), [uid]);
  const [opened, setOpened] = useState<OpenRef | null>(null);
  const [viewDir, setViewDir] = useState<"in" | "back" | null>(null);
  // 「済」はクイズタブで付く。ここでは読むだけ
  const [passed, setPassed] = useState<string[]>(() => loadPassedServices(uid));
  const [pickId, setPickId] = useState<string | null>(null);
  useEffect(() => setPassed(loadPassedServices(uid)), [uid]);
  // 勉強のジャンルまとめの「済」（勉強タブと同じ数え方。読むだけ）
  const overviewPassed = useMemo(() => {
    const ids = loadPassedIds(uid);
    const progress = loadQuizProgress(uid);
    return TRAINING_MATERIALS.filter((m) => m.isGenreOverview && isQuizPassed(ids, m.productId, quizIdsFor(m), progress[m.productId])).map(
      (m) => m.productId,
    );
  }, [uid]);
  const handledRequest = useRef(0);
  useEffect(() => {
    if (!openRequest || openRequest.n === handledRequest.current) return;
    handledRequest.current = openRequest.n;
    setViewDir("in");
    setOpened({ kind: openRequest.kind, id: openRequest.id });
  }, [openRequest]);

  const q = query.trim().toLowerCase();
  const hits = useMemo(() => {
    if (!q) return null;
    const has = (arr: (string | undefined)[]) => arr.some((s) => s && s.toLowerCase().includes(q));
    return {
      items: SERVICE_ITEMS.filter((s) => has([s.name, s.short, s.company, s.group, ...s.overview])),
      topics: SERVICE_TOPICS.filter((t) => has([t.title, t.summary, ...(t.players ?? []), ...t.howItWorks])),
    };
  }, [q]);

  const open = (ref: OpenRef) => {
    setViewDir("in");
    setOpened(ref);
  };
  const back = () => {
    setViewDir("back");
    setOpened(null);
  };

  if (opened?.kind === "topic" && SERVICE_TOPICS_BY_ID[opened.id]) {
    const topic = SERVICE_TOPICS_BY_ID[opened.id];
    const seq = SERVICE_TOPICS.filter((t) => t.category === topic.category);
    const i = seq.findIndex((t) => t.id === topic.id);
    return (
      <div key={topic.id} className={`tr-scope pt-3 ${viewDir ? "tr-view-in" : ""}`}>
        <TrViewMark kind="detail" />
        <ServiceLesson
          topic={topic}
          passed={passed.includes(topic.id)}
          onQuiz={() => onOpenQuiz("topic", topic.id)}
          onBack={back}
          prev={i > 0 ? seq[i - 1] : undefined}
          next={i >= 0 && i < seq.length - 1 ? seq[i + 1] : undefined}
          onOpen={(id) => open({ kind: "topic", id })}
          onOpenWord={onOpenWord}
        />
      </div>
    );
  }
  if (opened?.kind === "item" && SERVICE_ITEMS_BY_ID[opened.id]) {
    const item = SERVICE_ITEMS_BY_ID[opened.id];
    const seq = SERVICE_ITEMS.filter((s) => s.category === item.category);
    const i = seq.findIndex((s) => s.id === item.id);
    return (
      <div key={item.id} className={`tr-scope pt-3 ${viewDir ? "tr-view-in" : ""}`}>
        <TrViewMark kind="detail" />
        <ItemLesson
          item={item}
          passed={passed.includes(item.id)}
          onQuiz={() => onOpenQuiz("item", item.id)}
          onBack={back}
          prev={i > 0 ? seq[i - 1] : undefined}
          next={i >= 0 && i < seq.length - 1 ? seq[i + 1] : undefined}
          onOpen={(id) => open({ kind: "item", id })}
          onOpenWord={onOpenWord}
          onOpenStudy={onOpenStudy}
        />
      </div>
    );
  }

  const allIds = [...SERVICE_ITEMS.map((s) => s.id), ...SERVICE_TOPICS.map((t) => t.id)];
  const total = allIds.length;
  const passedCount = allIds.filter((id) => passed.includes(id)).length;
  const rank = rankOf(passedCount, total);
  const pool = SERVICE_ITEMS.filter((s) => !passed.includes(s.id));
  const pick = (pickId ? SERVICE_ITEMS_BY_ID[pickId] : undefined) ?? (pool.length ? pool[dayHash() % pool.length] : undefined);
  const shuffle = () => {
    const c = pool.filter((s) => s.id !== pick?.id);
    if (c.length) setPickId(c[Math.floor(Math.random() * c.length)].id);
  };
  // 「まず基礎」の丸いボタン：いまの分野の、まだ済んでいない基礎（なければ最初の基礎）を開く
  const basicsPool = category === "すべて" ? SERVICE_TOPICS : SERVICE_TOPICS.filter((t) => t.category === category);
  const nextBasic = basicsPool.find((t) => !passed.includes(t.id)) ?? basicsPool[0];
  const searching = q.length > 0;
  const listProps = { passed, progress: svcProgress, levels: svcLevels, onOpenTopic: (id: string) => open({ kind: "topic", id }), onOpenItem: (id: string) => open({ kind: "item", id }) };

  return (
    <div key="list" className={`tr-scope flex flex-1 flex-col ${viewDir === "back" ? "tr-view-back" : ""}`}>
      <TrLayout
        trlTabs={tabs}
        hero={
          <TrHero
            label="その他サービス"
            title={rank.name}
            titleSub="あなたの称号"
            big={<CountUp value={passedCount} />}
            unit={`/ ${total} 済`}
            lines={["お店まわりのサービスの基礎知識です。"]}
            wideLines={["まず基礎から読むのがおすすめです。"]}
            stats={[
              { label: "まず基礎", value: SERVICE_TOPICS.filter((t) => passed.includes(t.id)).length, unit: `/ ${SERVICE_TOPICS.length}` },
              { label: "サービス", value: SERVICE_ITEMS.filter((x) => passed.includes(x.id)).length, unit: `/ ${SERVICE_ITEMS.length}` },
              { label: "クイズ", value: passedCount, unit: "済" },
            ]}
          />
        }
        side={
          <TrActions
            left={{ icon: Search, label: "探す", onClick: () => setSearchOpen((v) => !v), pressed: searchOpen || searching }}
            center={{ icon: Lightbulb, label: "まず基礎", onClick: () => nextBasic && open({ kind: "topic", id: nextBasic.id }), disabled: !nextBasic }}
            right={{ icon: Shuffle, label: "おまかせ", onClick: shuffle, disabled: pool.length < 2 }}
          />
        }
      >
        {(searchOpen || searching) && (
          <label className={TR_FIELD}>
            <Search className="h-5 w-5 shrink-0 text-sim-sub" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="サービスや会社の名前で探す（例：フレッツ光、Airペイ）"
              className="min-w-0 flex-1 bg-transparent py-2 text-ink outline-none placeholder:text-sim-sub"
            />
            {query && (
              <button type="button" aria-label="消す" onClick={() => setQuery("")} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sim-sub">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
        )}
        {!hits && <TrFieldTiles value={category} onChange={setCategory} fields={SERVICE_CATEGORIES} />}

        {hits ? (
          <div className="space-y-7 pb-6">
            {hits.items.length + hits.topics.length === 0 && (
              <p className={`${TR_ITEM} p-6 text-center text-sm text-sim-sub`}>見つかりませんでした。言葉を変えて探してみてください。</p>
            )}
            {hits.items.length > 0 && (
              <TrSection title="サービス" sub={`${hits.items.length}件`} icon={Search}>
                <ul className={TR_GRID}>
                  {hits.items.map((x) => (
                    <ItemCard key={x.id} item={x} {...listProps} />
                  ))}
                </ul>
              </TrSection>
            )}
            {hits.topics.length > 0 && (
              <TrSection title="まず基礎" sub={`${hits.topics.length}項目`} icon={Lightbulb}>
                <ul className={TR_GRID}>
                  {hits.topics.map((t) => (
                    <TopicCard key={t.id} topic={t} {...listProps} />
                  ))}
                </ul>
              </TrSection>
            )}
          </div>
        ) : (
          <div key={category} className="gurupo-drop-reveal space-y-7 pb-6">
            {(category === "すべて" ? SERVICE_CATEGORIES : [category]).map((c) => (
              <CategoryBlock key={c} category={c} overviewPassed={overviewPassed} onOpenStudy={onOpenStudy} {...listProps} />
            ))}
          </div>
        )}
      </TrLayout>
      <TrBottomBar
        label="今日のおすすめ"
        sub={pick ? `${pick.name} ・ ${pick.category}` : "全部のサービスが「済」です。気になるものをおさらいしましょう。"}
        action={pick ? { label: "これを読む", onClick: () => open({ kind: "item", id: pick.id }) } : undefined}
      />
    </div>
  );
}

type ListProps = {
  passed: string[];
  progress: QuizProgressMap;
  levels: LevelMap;
  onOpenTopic: (id: string) => void;
  onOpenItem: (id: string) => void;
};

/** クイズの進み具合（90問の問題集があればクリアしたレベルの数、なければ「済」かどうか） */
function quizProgressOf(id: string, fallback: number, passed: boolean, progress: QuizProgressMap, levels: LevelMap) {
  if (hasServiceBank(id)) {
    // 問題集のある項目は、クリアしたレベルの数（今までのセットからの引きつぎも合わせる。「済」は全部クリア）
    const n = clearedLevels(levels[serviceLevelKey(id)], legacyClearedLevels(progress[id], serviceBankIds(id)), passed).length;
    return { pct: (n / LEVEL_COUNT) * 100, label: `${n} / ${LEVEL_COUNT} レベル` };
  }
  return { pct: passed ? 100 : 0, label: `クイズ ${passed ? fallback : 0}/${fallback}` };
}

function TopicCard({ topic, passed, progress, levels, onOpenTopic }: { topic: ServiceTopic } & ListProps) {
  const done = passed.includes(topic.id);
  const count = SERVICE_DEEP[topic.id]?.quizzes.length ?? 0;
  return (
    <li className="min-w-0">
      <TrItemCard
        mark={
          <TrMarkBox>
            <Star className="h-6 w-6 fill-current" strokeWidth={0} />
          </TrMarkBox>
        }
        title={topic.title}
        sub={`まず基礎 ・ ${topic.summary}`}
        progress={count > 0 ? quizProgressOf(topic.id, count, done, progress, levels) : undefined}
        right={done ? <TrDone /> : undefined}
        onClick={() => onOpenTopic(topic.id)}
      />
    </li>
  );
}

function ItemCard({ item, passed, progress, levels, onOpenItem }: { item: ServiceItem } & ListProps) {
  const done = passed.includes(item.id);
  return (
    <li className="min-w-0">
      <TrItemCard
        mark={<TrMark domain={SERVICE_ITEM_DOMAINS[item.id]} fallback={item.mark} />}
        title={item.name}
        sub={item.short}
        progress={quizProgressOf(item.id, item.quizzes.length, done, progress, levels)}
        right={done ? <TrDone /> : undefined}
        onClick={() => onOpenItem(item.id)}
      />
    </li>
  );
}

/** 1つの分野：ジャンルまとめ・まず基礎・小分けごとのサービス */
function CategoryBlock({
  category,
  overviewPassed,
  onOpenStudy,
  ...list
}: {
  category: ServiceCategory;
  overviewPassed: string[];
  onOpenStudy: (productId: string) => void;
} & ListProps) {
  const catItems = SERVICE_ITEMS.filter((s) => s.category === category);
  const catTopics = SERVICE_TOPICS.filter((t) => t.category === category);
  const groups = [...new Set(catItems.map((s) => s.group))];
  // 勉強タブのジャンルまとめ（この分野の商材をまとめた資料）。押すと勉強で開く
  const overviews = TRAINING_MATERIALS.filter((m) => m.isGenreOverview && m.genre === category);
  const ids = [...catItems.map((x) => x.id), ...catTopics.map((t) => t.id)];
  const done = ids.filter((id) => list.passed.includes(id)).length;
  const kinds = [catTopics.length > 0 ? "まず基礎" : "", catItems.length > 0 ? "サービス1つずつ" : ""].filter(Boolean).join("と");
  return (
    <TrSection title={category} sub={`${kinds || "ジャンルまとめ"} ・ ${done}/${ids.length}`} icon={SERVICE_CATEGORY_STYLE[category].icon}>
      <ul className={TR_GRID}>
        {overviews.map((m) => (
          <li key={m.productId} className="min-w-0">
            <TrItemCard
              mark={
                <TrMarkBox>
                  <BookOpen className="h-6 w-6" />
                </TrMarkBox>
              }
              title={m.productName}
              sub={`ジャンルまとめ（勉強で開きます） ・ ${m.tagline}`}
              right={overviewPassed.includes(m.productId) ? <TrDone /> : <ChevronRight className="h-5 w-5 shrink-0 text-sim-sub" />}
              onClick={() => onOpenStudy(m.productId)}
            />
          </li>
        ))}
        {catTopics.map((t) => (
          <TopicCard key={t.id} topic={t} {...list} />
        ))}
        {groups.map((g) => {
          const items = catItems.filter((x) => x.group === g);
          return [
            groups.length > 1 || catTopics.length > 0 ? (
              <li key={`g-${g}`} className="col-span-full px-1 pt-1 text-[13px] text-sim-sub">
                {g}（{items.length}件）
              </li>
            ) : null,
            ...items.map((x) => <ItemCard key={x.id} item={x} {...list} />),
          ];
        })}
      </ul>
      {catItems.length === 0 && catTopics.length === 0 && overviews.length === 0 && (
        <p className={`${TR_ITEM} p-5 text-center text-sm text-sim-sub`}>この分野のサービスは勉強タブに入っています。</p>
      )}
    </TrSection>
  );
}

export function MarkTile({ item, big = false, huge = false }: { item: ServiceItem; big?: boolean; huge?: boolean }) {
  const px = huge ? 56 : big ? 48 : 40;
  const size = huge ? "h-14 w-14 text-xl" : big ? "h-12 w-12 text-lg" : "h-10 w-10 text-base";
  const letter = (
    <span className={`flex shrink-0 items-center justify-center rounded-control font-bold ${TONE_TILE[item.category]} ${size}`} aria-hidden="true">
      {item.mark}
    </span>
  );
  return <BrandIcon domain={SERVICE_ITEM_DOMAINS[item.id]} size={px} fallback={letter} />;
}

/** まず基礎の一覧（勉強タブの「まず基礎」でも使う） */
export function BasicsPanel({ topics, passed, onOpen }: { topics: ServiceTopic[]; passed: string[]; onOpen: (id: string) => void }) {
  return (
    <ul className={TR_GRID}>
      {topics.map((t) => (
        <li key={t.id} className="min-w-0">
          <TrItemCard
            mark={
              <TrMarkBox>
                <Star className="h-6 w-6 fill-current" strokeWidth={0} />
              </TrMarkBox>
            }
            title={t.title}
            sub={`${t.category} ・ ${t.summary}`}
            right={passed.includes(t.id) ? <TrDone /> : <ChevronRight className="h-5 w-5 shrink-0 text-sim-sub" />}
            onClick={() => onOpen(t.id)}
          />
        </li>
      ))}
    </ul>
  );
}

export function CategoryTile({ category, big = false }: { category: ServiceCategory; big?: boolean }) {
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
  if (hasServiceFacts(t.id)) out.push({ id: "facts", label: "公式で確かめたこと" });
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

/**
 * まず基礎の詳しい画面。embedded＝勉強のジャンルまとめの章として出すとき（戻る・前後の項目は章の側の帯に任せる）。
 */
export function ServiceLesson({
  topic,
  passed,
  onQuiz,
  onBack,
  prev,
  next,
  onOpen,
  onOpenWord,
  embedded = false,
}: {
  embedded?: boolean;
  topic: ServiceTopic;
  passed: boolean;
  onQuiz: () => void;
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
    <div id="svc-top" className={`mx-auto max-w-6xl scroll-mt-32 space-y-4 ${embedded ? "w-full pb-6" : "pb-24"}`}>
      {!embedded && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-none active:bg-surface-2"
        >
          <ChevronLeft className="h-4 w-4" />
          その他サービス一覧
        </button>
      )}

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
          className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 lg:sticky lg:top-24 lg:mx-0 lg:mb-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:rounded-card lg:bg-surface lg:p-2 lg:shadow-card"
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
            <Section topicId={topic.id} id="points" n={numOf("points")} title="3つの要点" label={topic.title} conclusion={"まずこの3つを押さえる"}>
              <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
                {d.keyPoints.map((p, i) => (
                  <li key={i} className="border-t-[1.5px] border-ink pt-4">
                    <span className="text-[32px] leading-none font-light text-main tabular-nums">{pad2(i)}</span>
                    <p className="mt-3 text-[14px] leading-relaxed text-ink">{p}</p>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          <Section topicId={topic.id} id="how" n={numOf("how")} title="しくみ" label={topic.title} conclusion={"しくみをつかんで、お店に一言で説明できるようにする"}>
            <ol className="border-t border-line">
              {topic.howItWorks.map((s, i) => (
                <li key={i} className={ROW}>
                  <span className={NUM}>{pad2(i)}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </Section>

          {numOf("players") > 0 && (
            <Section topicId={topic.id} id="players" n={numOf("players")} title="主な会社・公式サイト" label={topic.title} conclusion={"会社の名前は例。料金や条件は公式の最新の案内で確かめる"}>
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
                    <li key={l.url} className="min-w-0">
                      <LinkRow title={l.title} summary={l.summary} url={l.url} badge="公式サイト" tone="appo" />
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-2 text-[11px] text-sub">会社の名前は例です（順番に意味はありません）。料金や条件は、公式の最新の案内で確かめてください。</p>
            </Section>
          )}

          {d && (
            <Section topicId={topic.id} id="benefits" n={numOf("benefits")} title="お店にとってよいところ" label={topic.title} conclusion={"お店にとってのよいところを、具体的に言えるようにする"}>
              <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-8">
                {d.benefits.map((s, i) => (
                  <li key={i} className={ROW}>
                    <ThumbsUp className="mt-1 h-4 w-4 shrink-0 text-contract" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section topicId={topic.id} id="concerns" n={numOf("concerns")} title="お店が気にすること" label={topic.title} conclusion={"お店が気にすることを先に知り、その場で確かめる"}>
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

          <Section topicId={topic.id} id="talk" n={numOf("talk")} title="話のつなぎ方" label={topic.title} conclusion={"今の話題から、自然にこの話へつなぐ"}>
            <div className="grid border-t border-line md:grid-cols-2 md:gap-x-8">
              {topic.talk.map((s, i) => (
                <p key={i} className={ROW}>
                  <MessageCircle className="mt-1 h-4 w-4 shrink-0 text-accent" />
                  <span>{s}</span>
                </p>
              ))}
            </div>
          </Section>

          {hasServiceFacts(topic.id) && <FactsSection ownerId={topic.id} n={numOf("facts")} label={topic.title} />}

          {d && (
            <Section topicId={topic.id} id="faq" n={numOf("faq")} title="よくある質問と返し方" label={topic.title} conclusion={`よく聞かれる${d?.faq.length ?? 0}つの質問と返し方`}>
              <div className="divide-y divide-line border-y border-line">
                {d.faq.map((f, i) => (
                  <FaqRow key={i} q={f.q} a={f.a} check={f.check} defaultOpen />
                ))}
              </div>
            </Section>
          )}

          {d && (
            <Section topicId={topic.id} id="cautions" n={numOf("cautions")} title="注意点" label={topic.title} conclusion={"あとで困らないよう、先に伝えておくこと"}>
              <ul className="border-t border-line">
                {d.cautions.map((s, i) => (
                  <li key={i} className={ROW}>
                    <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-warning" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {d && (
            <Section topicId={topic.id} id="quiz" n={numOf("quiz")} title={`クイズ（${quizCountOf(topic.id, d.quizzes.length)}問）`} label={topic.title} conclusion={`${quizCountOf(topic.id, d.quizzes.length)}問すべて正解で「済」になる`}>
              <QuizEntry count={quizCountOf(topic.id, d.quizzes.length)} passed={passed} onOpen={onQuiz} />
            </Section>
          )}

          {topic.words && topic.words.length > 0 && (
            <Section topicId={topic.id} id="words" n={numOf("words")} title="関係するワード" label={topic.title} conclusion={"意味があやふやな言葉は、ワードで確かめる"}>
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

          <Section topicId={topic.id} id="more" n={numOf("more")} title="もっと調べる" label={topic.title} conclusion={"料金・条件は、公式の最新の案内で確かめる"}>
            <ul className="grid gap-2 md:grid-cols-2">
              {d?.officialLinks.map((l) => (
                <li key={l.url} className="min-w-0">
                  <LinkRow title={l.title} summary={l.summary} url={l.url} badge="公式サイト" tone="appo" />
                </li>
              ))}
              {searchLinksFor(d?.searchQuery ?? topic.title).map((l) => (
                <li key={l.url} className="min-w-0">
                  <LinkRow title={l.title} url={l.url} badge={l.platform} tone="kick" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-sub">検索の結果には公式ではないものも出ます。料金・条件は必ず公式の案内で確かめてください。</p>
          </Section>

          {/* 前・次 */}
          <div className={embedded ? "hidden" : "grid grid-cols-2 gap-2"}>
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
  label,
  conclusion,
  children,
}: {
  topicId: string;
  id: string;
  n: number;
  title: string;
  label: string;
  conclusion?: string;
  children: ReactNode;
}) {
  // レポート型：大きな細い番号・名前・この章の結論・細い区切り線（勉強の研修スライドと同じ DeckHero）
  return (
    <section id={secId(topicId, id)} className="scroll-mt-28 rounded-[22px] bg-surface px-5 pt-7 pb-10 shadow-card sm:px-8 md:px-11 md:pt-10 md:pb-12">
      <DeckHero no={n} shortLabel={label} title={title} conclusion={conclusion} />
      {children}
    </section>
  );
}

/** 「公式で確かめたこと」の章（開いたときに中身を読み込む） */
function FactsSection({ ownerId, n, label }: { ownerId: string; n: number; label: string }) {
  const conclusion = useServiceFactsConclusion(ownerId);
  return (
    <Section topicId={ownerId} id="facts" n={n} title="公式で確かめたこと" label={label} conclusion={conclusion}>
      <ServiceFactsBody id={ownerId} />
    </Section>
  );
}

/** レポート型の一覧の1行（細い区切り線だけ。色の面は使わない） */
const ROW = "flex gap-2.5 border-b border-line py-3 text-[14px] leading-relaxed text-ink";
const NUM = "w-7 shrink-0 text-[20px] leading-none font-light tabular-nums text-main";
const pad2 = (i: number) => String(i + 1).padStart(2, "0");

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

/** 資料の中のクイズの入口。クイズは研修タブの「クイズ」で解く（利用者の依頼で資料から外した） */
/** クイズの問題数（問題集があれば90問） */
const quizCountOf = (id: string, fallback: number) => (hasServiceBank(id) ? SERVICE_BANK_SIZE : fallback);

function QuizEntry({ count, passed, onOpen }: { count: number; passed: boolean; onOpen: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-0 flex-1 text-[14px] leading-relaxed text-ink">
        {passed ? `${count}問すべて正解して「済」が付いています。もう一度ためすこともできます。` : `${count}問のクイズは、研修タブの「クイズ」で解きます。全問正解で「済」が付きます。`}
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex min-h-[48px] items-center gap-1.5 rounded-control border border-line bg-surface px-4 text-sm font-semibold text-main-text transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
      >
        クイズタブで挑戦
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ServiceQuizBox({ quizzes, passed, onPassed }: { quizzes: ServiceQuiz[]; passed: boolean; onPassed: () => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const qs = quizzes;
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

/* ───────── サービス1つずつの詳しい画面 ───────── */

function ItemLesson({
  item,
  passed,
  onQuiz,
  onBack,
  prev,
  next,
  onOpen,
  onOpenWord,
  onOpenStudy,
}: {
  item: ServiceItem;
  passed: boolean;
  onQuiz: () => void;
  onBack: () => void;
  prev?: ServiceItem;
  next?: ServiceItem;
  onOpen: (id: string) => void;
  onOpenWord: (id: string) => void;
  onOpenStudy: (productId: string) => void;
}) {
  const studies = (item.studyIds ?? []).map((id) => TRAINING_MATERIALS_BY_ID[id]).filter(Boolean);
  const sections: SectionDef[] = [
    { id: "overview", label: "どんなサービス" },
    { id: "strengths", label: "強み・特ちょう" },
    { id: "fit", label: "向いているお店" },
    { id: "compare", label: "ほかとの違い" },
    ...(hasServiceFacts(item.id) ? [{ id: "facts", label: "公式で確かめたこと" }] : []),
    { id: "faq", label: "よくある質問と返し方" },
    { id: "cautions", label: "注意点" },
    { id: "quiz", label: "クイズ" },
    ...((item.words?.length ?? 0) > 0 ? [{ id: "words", label: "関係するワード" }] : []),
    ...(studies.length > 0 ? [{ id: "study", label: "勉強でくわしく" }] : []),
    { id: "more", label: "公式サイト・調べる" },
  ];
  const numOf = (id: string) => sections.findIndex((s) => s.id === id) + 1;
  const jump = (id: string) => {
    const el = document.getElementById(secId(item.id, id));
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };
  useEffect(() => {
    document.getElementById("svc-top")?.scrollIntoView({ block: "start" });
  }, [item.id]);
  const dot = (cls: string) => <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${cls}`} />;

  return (
    <div id="svc-top" className="mx-auto max-w-6xl scroll-mt-32 space-y-4 pb-24">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-line bg-surface px-3.5 text-sm text-ink transition-none active:bg-surface-2"
      >
        <ChevronLeft className="h-4 w-4" />
        その他サービス一覧
      </button>

      <header className={`${Q_CARD} p-4 md:p-6`}>
        <QDecor tone="appo" icon={SERVICE_CATEGORY_STYLE[item.category].icon as never} />
        <div className="flex items-start gap-3">
          <MarkTile item={item} huge />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-sub">
              {item.category} ・ {item.group}
            </p>
            <h2 className="text-xl leading-snug font-bold text-ink md:text-2xl">{item.name}</h2>
            <p className="mt-0.5 text-[13px] text-sub">{item.short}</p>
          </div>
          {passed && <DoneStamp size={48} />}
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {item.company && (
            <div className="rounded-control bg-surface-2/60 px-3 py-2">
              <dt className="text-[11px] text-sub">運営</dt>
              <dd className="text-[13px] font-semibold text-ink">{item.company}</dd>
            </div>
          )}
          {item.facts.map((f) => (
            <div key={f.label} className="rounded-control bg-surface-2/60 px-3 py-2">
              <dt className="text-[11px] text-sub">{f.label}</dt>
              <dd className="text-[13px] font-semibold text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:items-start lg:gap-4">
        <nav
          aria-label="目次"
          className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1 lg:sticky lg:top-24 lg:mx-0 lg:mb-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:rounded-card lg:bg-surface lg:p-2 lg:shadow-card"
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
          <Section topicId={item.id} id="overview" n={numOf("overview")} title="どんなサービス" label={item.name} conclusion={item.short}>
            <div className="space-y-2">
              {item.overview.map((s, i) => (
                <p key={i} className="max-w-[46em] text-[15px] leading-[1.9] text-ink">{s}</p>
              ))}
            </div>
          </Section>

          <Section topicId={item.id} id="strengths" n={numOf("strengths")} title="強み・特ちょう" label={item.name} conclusion={"選ばれる理由を、お店の言葉で言えるようにする"}>
            <ol className="grid gap-6 md:grid-cols-2 md:gap-x-8">
              {item.strengths.map((p, i) => (
                <li key={i} className="border-t-[1.5px] border-ink pt-4">
                  <span className="text-[32px] leading-none font-light text-main tabular-nums">{pad2(i)}</span>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink">{p}</p>
                </li>
              ))}
            </ol>
          </Section>

          <Section topicId={item.id} id="fit" n={numOf("fit")} title="向いているお店" label={item.name} conclusion={"向いているお店と、合わないかもしれないお店を見分ける"}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-contract-text">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  向いている
                </p>
                <ul className="mt-2 space-y-1.5">
                  {item.fitFor.map((s, i) => (
                    <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                      {dot("bg-contract")}
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-sub">
                  <X className="h-3.5 w-3.5" />
                  合わないかも
                </p>
                <ul className="mt-2 space-y-1.5">
                  {item.notFor.map((s, i) => (
                    <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                      {dot("bg-line-strong")}
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          <Section topicId={item.id} id="compare" n={numOf("compare")} title="ほかとの違い" label={item.name} conclusion={"比べられたときに、違いを一言で言えるようにする"}>
            <ul className="border-t border-line">
              {item.compare.map((s, i) => (
                <li key={i} className={ROW}>
                  <Layers className="mt-1 h-4 w-4 shrink-0 text-appo" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Section>

          {hasServiceFacts(item.id) && <FactsSection ownerId={item.id} n={numOf("facts")} label={item.name} />}

          <Section topicId={item.id} id="faq" n={numOf("faq")} title="よくある質問と返し方" label={item.name} conclusion={`よく聞かれる${item.faq.length}つの質問と返し方`}>
            <div className="divide-y divide-line border-y border-line">
              {item.faq.map((f, i) => (
                <FaqRow key={i} q={f.q} a={f.a} check={f.check} defaultOpen />
              ))}
            </div>
          </Section>

          <Section topicId={item.id} id="cautions" n={numOf("cautions")} title="注意点" label={item.name} conclusion={"あとで困らないよう、先に伝えておくこと"}>
            <ul className="border-t border-line">
              {item.cautions.map((s, i) => (
                <li key={i} className={ROW}>
                  <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-warning" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section topicId={item.id} id="quiz" n={numOf("quiz")} title={`クイズ（${quizCountOf(item.id, item.quizzes.length)}問）`} label={item.name} conclusion={`${quizCountOf(item.id, item.quizzes.length)}問すべて正解で「済」になる`}>
            <QuizEntry count={quizCountOf(item.id, item.quizzes.length)} passed={passed} onOpen={onQuiz} />
          </Section>

          {item.words && item.words.length > 0 && (
            <Section topicId={item.id} id="words" n={numOf("words")} title="関係するワード" label={item.name} conclusion={"意味があやふやな言葉は、ワードで確かめる"}>
              <div className="flex flex-wrap gap-1.5">
                {item.words.map((id) => {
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

          {studies.length > 0 && (
            <Section topicId={item.id} id="study" n={numOf("study")} title="勉強でくわしく" label={item.name} conclusion={"関係が深い商材を、勉強タブでくわしく学べる"}>
              <p className="mb-2 text-xs text-sub">関係が深い商材です。勉強タブでくわしく学べます。</p>
              <ul className="grid gap-2 md:grid-cols-2">
                {studies.map((m) => (
                  <li key={m.productId} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenStudy(m.productId)}
                      className="flex min-h-[56px] w-full items-center gap-3 rounded-control border border-line bg-surface p-3 text-left transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
                    >
                      <span className="shrink-0 rounded-full bg-main-soft px-2 py-0.5 text-[10px] font-semibold text-main-text">勉強</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-ink">{m.productName}</span>
                        <span className="mt-0.5 block truncate text-[11px] text-sub">{m.tagline}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-sub" />
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section topicId={item.id} id="more" n={numOf("more")} title="公式サイト・調べる" label={item.name} conclusion={"料金・条件は、公式の最新の案内で確かめる"}>
            <ul className="grid gap-2 md:grid-cols-2">
              {item.officialLinks.map((l) => (
                <li key={l.url} className="min-w-0">
                  <LinkRow title={l.title} summary={l.summary} url={l.url} badge="公式サイト" tone="appo" />
                </li>
              ))}
              {searchLinksFor(item.searchQuery).map((l) => (
                <li key={l.url} className="min-w-0">
                  <LinkRow title={l.title} url={l.url} badge={l.platform} tone="kick" />
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-sub">
              {item.officialLinks.length === 0 ? "公式サイトはこちらから開けることを確かめられなかったため、検索から開いてください。" : ""}
              料金・条件は必ず公式の最新の案内で確かめてください。
            </p>
          </Section>

          <div className="grid grid-cols-2 gap-2">
            {prev ? (
              <button
                type="button"
                onClick={() => onOpen(prev.id)}
                className="flex min-h-[56px] items-center gap-2 rounded-card bg-surface p-3 text-left shadow-card transition-none active:bg-surface-2"
              >
                <ChevronLeft className="h-4 w-4 shrink-0 text-sub" />
                <span className="min-w-0">
                  <span className="block text-[11px] text-sub">前のサービス</span>
                  <span className="block truncate text-xs font-semibold text-ink">{prev.name}</span>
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
                  <span className="block text-[11px] text-sub">次のサービス</span>
                  <span className="block truncate text-xs font-semibold text-ink">{next.name}</span>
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

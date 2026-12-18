import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronRight, Lightbulb, Search, Shuffle, Star } from "lucide-react";
import {
  TR_FIELD,
  TR_GRID,
  TR_ITEM,
  TrActions,
  TrBottomBar,
  TrDone,
  TrFieldTiles,
  TrHeader,
  TrHelpButton,
  TrHero,
  TrItemCard,
  TrLayout,
  TrMark,
  TrMarkBox,
  TrSection,
  TrTabs,
  TrViewMark,
  TrViewProvider,
  fieldIcon,
  initialOf,
  todayLabel,
  type TrView,
} from "./TrainingKit";
import { STUDY_FIELDS } from "../data/studyFields";
import {
  TRAINING_MATERIALS,
  TRAINING_MATERIALS_BY_ID,
  type ProductTrainingMaterial,
} from "../data/trainingMaterials";
import { cleanProgress, correctCountOf, isQuizPassed, loadQuizProgress, usesQuizSets } from "../lib/quizProgress";
import { loadPassedIds, quizIdsFor } from "../lib/trainingPassed";
import { TrainingQuiz, type QuizRequest, type QuizTarget } from "./TrainingQuiz";
import { TrainingLessonView } from "./TrainingLessonView";
import { Toast, useToast } from "./Toast";
import { BasicsPanel, TrainingServices } from "./TrainingServices";
import { materialDomain } from "../data/brandIcons";
import { SERVICE_TOPICS, loadPassedServices, type ServiceCategory } from "../data/trainingServices";

/** 商材ごとのワードの数（レッスンの下の「この商材のワード」に出す） */
const WORD_COUNT: Record<string, number> = {};
for (const w of WORDS) for (const p of w.products ?? []) WORD_COUNT[p] = (WORD_COUNT[p] ?? 0) + 1;

import { TrainingWords } from "./TrainingWords";
import { WORDS } from "../data/trainingWords";
import { loadTrainingMode, saveTrainingMode, type TrainingMode } from "../data/trainingField";
import { CountUp, prefersReducedMotion, rankOf } from "./TrainingFun";

const MODES = [
  { key: "study", label: "勉強" },
  { key: "services", label: "その他サービス" },
  { key: "words", label: "ワード" },
  { key: "quiz", label: "クイズ" },
] as const satisfies readonly { key: TrainingMode; label: string }[];
const MODE_HELP = [
  { label: "勉強", text: "商材をじっくり読む資料" },
  { label: "その他サービス", text: "回線・電気など、お店まわりのサービスの基礎知識" },
  { label: "ワード", text: "専門用語の辞典" },
  { label: "クイズ", text: "覚えたか確かめる。全問正解で「済」" },
] as const;

/** 研修を開く頼み。chapterId があればその章へ（メニューの「金額の確認日」から） */
export type StudyRequest = { id: string; n: number; chapterId?: string };

/** 勉強側（今までの研修タブ）。openRequest が変わると、その商材のレッスンを開く */
function TrainingStudy({
  uid,
  openRequest,
  onOpenBasics,
  onOpenProductWords,
  onOpenQuiz,
  tabs,
}: {
  uid: string;
  /** スマホ横で右の列の上に出す切り替え */
  tabs: ReactNode;
  openRequest?: StudyRequest | null;
  onOpenBasics: (topicId: string) => void;
  onOpenProductWords: (productId: string) => void;
  /** 研修タブの「クイズ」で、その商材のクイズを開く */
  onOpenQuiz: (productId: string) => void;
}) {
  const [selectedGenre, setSelectedGenre] = useState<ServiceCategory | "すべて">("すべて");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [basicsOpen, setBasicsOpen] = useState(false);
  // null のときは一覧（項目の選択）。選ぶとレッスン画面になり、「＜ 研修一覧」で戻る
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  // 「済」の記録はクイズタブで付く。ここでは読むだけ（タブを切り替えると読み直す）
  const [passedIds] = useState<string[]>(() => loadPassedIds(uid));
  // 「おまかせで選ぶ」のルーレット。id が null のあいだは「今日のおすすめ」を表示
  const [spin, setSpin] = useState<{ spinning: boolean; id: string | null; tick: number; landed: boolean }>({
    spinning: false,
    id: null,
    tick: 0,
    landed: false,
  });
  const spinTimers = useRef<number[]>([]);
  // 一覧と商材の画面切り替えの向き（開く＝右から、戻る＝左から）
  const [viewDir, setViewDir] = useState<"in" | "back" | null>(null);
  const openMaterial = (id: string) => {
    setViewDir("in");
    setSelectedMaterialId(id);
  };
  const backToList = () => {
    setViewDir("back");
    setSelectedMaterialId(null);
  };
  // 現場のカンペや店舗の「詳しく学ぶ」から来たとき、その商材を開く
  const handledRequest = useRef(0);
  const [jumpTo, setJumpTo] = useState<{ chapterId: string; n: number } | null>(null);
  useEffect(() => {
    if (!openRequest || openRequest.n === handledRequest.current) return;
    handledRequest.current = openRequest.n;
    if (!TRAINING_MATERIALS_BY_ID[openRequest.id]) return;
    setViewDir("in");
    setSelectedMaterialId(openRequest.id);
    setJumpTo(openRequest.chapterId ? { chapterId: openRequest.chapterId, n: openRequest.n } : null);
  }, [openRequest]);
  // 区切りの保存だけを知らせる通知（1問ごとには出さない）
  const [toast, notify] = useToast(2600);
  useEffect(() => () => spinTimers.current.forEach((t) => window.clearTimeout(t)), []);

  // 問題が 11 問以上の商材のクイズ進捗（端末だけに保存。ユーザーごと）。読むだけ
  const [progressMap] = useState(() => loadQuizProgress(uid));

  // 「済」か。11 問以上の商材は、古い「済」の記録を消さずに、今の進捗で全問が正解済みのときだけ済として数える
  const isPassedMaterial = (m: ProductTrainingMaterial) =>
    isQuizPassed(passedIds, m.productId, quizIdsFor(m), progressMap[m.productId]);

  const passedCount = TRAINING_MATERIALS.filter(isPassedMaterial).length;

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TRAINING_MATERIALS.filter((mat) => {
      if (selectedGenre !== "すべて" && mat.genre !== selectedGenre) return false;
      if (!q) return true;
      return (
        mat.productName.toLowerCase().includes(q) ||
        mat.genre.toLowerCase().includes(q) ||
        mat.tagline.toLowerCase().includes(q) ||
        mat.overview.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      // 分野の順（その他サービスと同じ）に並べ、同じ分野ではジャンルまとめを先に
      const fa = STUDY_FIELDS.indexOf(a.genre as ServiceCategory);
      const fb = STUDY_FIELDS.indexOf(b.genre as ServiceCategory);
      if (fa !== fb) return (fa < 0 ? 99 : fa) - (fb < 0 ? 99 : fb);
      return Number(!!b.isGenreOverview) - Number(!!a.isGenreOverview);
    });
  }, [selectedGenre, searchQuery]);

  const material: ProductTrainingMaterial | undefined = selectedMaterialId
    ? TRAINING_MATERIALS_BY_ID[selectedMaterialId]
    : undefined;

  const handleSelectMaterial = (id: string) => {
    setJumpTo(null);
    openMaterial(id);
  };

  if (material) {
    return (
      <div key={material.productId} className={`tr-scope flex flex-1 flex-col ${viewDir ? "tr-view-in" : ""}`}>
        <TrViewMark kind="lesson" />
        <TrainingLessonView
          uid={uid}
          material={material}
          onBack={backToList}
          onOpenQuiz={() => onOpenQuiz(material.productId)}
          onNotify={notify}
          jumpTo={jumpTo}
          footer={
            (WORD_COUNT[material.productId] ?? 0) > 0 ? (
              <TrItemCard
                mark={
                  <TrMarkBox>
                    <BookOpen className="h-6 w-6" strokeWidth={1.9} />
                  </TrMarkBox>
                }
                title={`この商材のワード（${WORD_COUNT[material.productId]}語）`}
                sub={`${material.productName}を話すときに出てくる言葉を、ワードでまとめて見る`}
                right={<ChevronRight className="h-5 w-5 shrink-0 text-sim-sub" aria-hidden="true" />}
                onClick={() => onOpenProductWords(material.productId)}
              />
            ) : null
          }
        />
        <Toast message={toast} />
      </div>
    );
  }

  const total = TRAINING_MATERIALS.length;
  const rank = rankOf(passedCount, total);
  // おまかせの候補：まだ「済」になっていない商材（ジャンルまとめは除く）
  const pool = TRAINING_MATERIALS.filter((m) => !m.isGenreOverview && !isPassedMaterial(m));
  const todayPick = pool.length > 0 ? pool[dayHash() % pool.length] : undefined;
  const pick = (spin.id ? TRAINING_MATERIALS_BY_ID[spin.id] : undefined) ?? todayPick;

  const startSpin = () => {
    if (pool.length === 0 || spin.spinning) return;
    const randomId = (avoid?: string) => {
      const c = pool.length > 1 ? pool.filter((m) => m.productId !== avoid) : pool;
      return c[Math.floor(Math.random() * c.length)].productId;
    };
    if (prefersReducedMotion()) {
      setSpin((s) => ({ spinning: false, id: randomId(s.id ?? todayPick?.productId), tick: s.tick + 1, landed: true }));
      return;
    }
    // だんだん遅くなって止まる（下の帯の名前が切り替わる）
    const delays = [60, 60, 70, 70, 80, 90, 105, 125, 150, 185, 230, 290, 370];
    let at = 0;
    let prev = spin.id ?? todayPick?.productId;
    setSpin((s) => ({ ...s, spinning: true, landed: false }));
    delays.forEach((d, k) => {
      at += d;
      const t = window.setTimeout(() => {
        const id = randomId(prev);
        prev = id;
        const last = k === delays.length - 1;
        setSpin((s) => ({ spinning: !last, id, tick: s.tick + 1, landed: last }));
      }, at);
      spinTimers.current.push(t);
    });
  };

  // 進み具合（0〜100）：90問の商材は正解した数、ほかは「済」かどうか
  const pctOf = (m: ProductTrainingMaterial) => {
    if (isPassedMaterial(m)) return 100;
    const ids = quizIdsFor(m);
    if (m.isGenreOverview || !usesQuizSets(ids.length)) return 0;
    return Math.round((correctCountOf(cleanProgress(progressMap[m.productId], ids), ids) / ids.length) * 100);
  };
  const fieldCount = (f: ServiceCategory) => {
    const items = TRAINING_MATERIALS.filter((m) => m.genre === f);
    return { done: items.filter(isPassedMaterial).length, total: items.length };
  };
  const searching = searchQuery.trim().length > 0;
  const fields = selectedGenre === "すべて" ? STUDY_FIELDS.filter((f) => filteredMaterials.some((m) => m.genre === f)) : [selectedGenre];

  const card = (item: ProductTrainingMaterial) => {
    const pct = pctOf(item);
    return (
      <li key={item.productId} className="min-w-0">
        <TrItemCard
          mark={
            item.isGenreOverview ? (
              <TrMarkBox>
                <Star className="h-6 w-6 fill-current" strokeWidth={0} />
              </TrMarkBox>
            ) : (
              <TrMark domain={materialDomain(item)} fallback={initialOf(item.productName)} />
            )
          }
          title={item.productName}
          sub={item.tagline || (item.isGenreOverview ? `ジャンルまとめ・${item.genre}` : item.genre)}
          progress={{ pct, label: `${pct}%` }}
          right={isPassedMaterial(item) ? <TrDone /> : undefined}
          onClick={() => handleSelectMaterial(item.productId)}
        />
      </li>
    );
  };

  return (
    <div key="list" className={`tr-scope flex flex-1 flex-col ${viewDir === "back" ? "tr-view-back" : ""}`}>
      <Toast message={toast} />
      <TrLayout
        trlTabs={tabs}
        hero={
          <TrHero
            label={`${todayLabel()} ・ 研修`}
            title={rank.name}
            titleSub="あなたの称号"
            big={<CountUp value={passedCount} />}
            unit={`/ ${total} 済`}
            lines={[rank.next ? `あと${rank.next.need}項目で「${rank.next.name}」です。` : "全項目のクイズに全問正解しました。おみごと！"]}
            wideLines={pick ? ["今日のおすすめから始めましょう。"] : undefined}
            stats={STUDY_FIELDS.slice(0, 3).map((f) => {
              const c = fieldCount(f);
              return { label: f, value: c.done, unit: `/ ${c.total}`, onClick: () => setSelectedGenre(f), ariaLabel: `${f}を見る` };
            })}
          />
        }
        side={
          <TrActions
            left={{ icon: Search, label: "検索", onClick: () => setSearchOpen((v) => !v), pressed: searchOpen || searching }}
            center={{ icon: Shuffle, label: "おまかせ", onClick: startSpin, disabled: spin.spinning || pool.length < 2 }}
            right={{ icon: Lightbulb, label: "まず基礎", onClick: () => setBasicsOpen((v) => !v), pressed: basicsOpen }}
          />
        }
      >
        {(searchOpen || searching) && (
          <label className={TR_FIELD}>
            <Search className="h-5 w-5 shrink-0 text-sim-sub" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="商材名・キーワードで検索（例：ぐるポ、ドコモ光）"
              className="min-w-0 flex-1 bg-transparent py-2 text-ink outline-none placeholder:text-sim-sub"
            />
          </label>
        )}
        <TrFieldTiles value={selectedGenre} onChange={setSelectedGenre} />

        {/* まず基礎（その他サービスの分野の基礎。押すとその他サービスで開く） */}
        {basicsOpen && <StudyBasics key={selectedGenre} uid={uid} genre={selectedGenre} onOpen={onOpenBasics} />}

        {/* 一覧（レッスンは選ぶと別画面） */}
        <div key={`${selectedGenre}|${searchQuery}`} className="gurupo-drop-reveal space-y-7 pb-6">
          {searching ? (
            <TrSection title="検索の結果" sub={`${filteredMaterials.length}件`} icon={Search}>
              <ul className={TR_GRID}>{filteredMaterials.map(card)}</ul>
            </TrSection>
          ) : (
            fields.map((f) => {
              const items = filteredMaterials.filter((m) => m.genre === f);
              const c = fieldCount(f);
              const overview = items.find((m) => m.isGenreOverview);
              return (
                <TrSection key={f} title={f} sub={
                    <>
                      {overview?.tagline && <span className="min-w-0 truncate">{overview.tagline}</span>}
                      <span className="shrink-0 whitespace-pre">{overview?.tagline ? " ・ " : ""}{c.done}/{c.total}</span>
                    </>
                  } icon={fieldIcon(f)}>
                  <ul className={TR_GRID}>{items.map(card)}</ul>
                </TrSection>
              );
            })
          )}
          {filteredMaterials.length === 0 && (
            <p className={`${TR_ITEM} p-6 text-center text-sm text-sim-sub`}>当てはまる研修項目がありません。キーワードを変えてみてください。</p>
          )}
        </div>
      </TrLayout>
      <TrBottomBar
        label={spin.spinning ? "えらんでいます…" : spin.landed ? "これに決まり！" : "今日のおすすめ"}
        sub={pick ? `${pick.productName} ・ ${pick.genre}` : "全部の商材が「済」です。気になる商材をおさらいしましょう。"}
        action={pick ? { label: "これを学ぶ", onClick: () => handleSelectMaterial(pick.productId), disabled: spin.spinning } : undefined}
      />
    </div>
  );
}

/** 勉強タブの「まず基礎」（操作の「まず基礎」を押すと出る）。押すとその他サービスで開く */
function StudyBasics({ uid, genre, onOpen }: { uid: string; genre: ServiceCategory | "すべて"; onOpen: (id: string) => void }) {
  const passed = useMemo(() => loadPassedServices(uid), [uid]);
  const topics = genre === "すべて" ? SERVICE_TOPICS : SERVICE_TOPICS.filter((t) => t.category === genre);
  if (topics.length === 0) return <p className={`${TR_ITEM} p-5 text-center text-sm text-sim-sub`}>この分野の「まず基礎」はまだありません。</p>;
  const done = topics.filter((t) => passed.includes(t.id)).length;
  return (
    <TrSection title="まず基礎" sub={`${genre === "すべて" ? "全分野" : genre} ・ ${topics.length}項目 ・ 済 ${done}`} icon={Lightbulb}>
      <BasicsPanel topics={topics} passed={passed} onOpen={onOpen} />
    </TrSection>
  );
}

/** 日付から決まる数（「今日のおすすめ」が1日の中では変わらないように） */
function dayHash(): number {
  const d = new Date();
  const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  let h = 0;
  for (let i = 0; i < key.length; i += 1) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * 研修タブ：「勉強」（商材をじっくり）・「その他サービス」（回線・電気など業界の知識）・「ワード」（専門用語）・「クイズ」の切り替え。
 * クイズは資料の中から外し、「クイズ」にまとめた（利用者の依頼）。資料の最後の入口から、その商材・サービスのクイズを開く。
 * 以前の「現場」は利用者の判断で外した。前回開いていた方を人ごとに端末に保存し、次もそちらで開く。
 * openRequest（店舗タブなどからの「詳しく学ぶ」）が来たら、勉強側でその商材を開く。
 */
export function TrainingScreen({ uid, openRequest }: { uid: string; openRequest?: StudyRequest | null }) {
  const [mode, setMode] = useState<TrainingMode>(() => loadTrainingMode(uid));
  const [studyRequest, setStudyRequest] = useState<StudyRequest | null>(null);
  const [wordRequest, setWordRequest] = useState<{ id: string; n: number } | null>(null);
  const [productWordsRequest, setProductWordsRequest] = useState<{ id: string; n: number } | null>(null);
  const [serviceRequest, setServiceRequest] = useState<{ kind: "topic" | "item"; id: string; n: number } | null>(null);
  const [quizRequest, setQuizRequest] = useState<QuizRequest | null>(null);
  const changeMode = (next: TrainingMode) => {
    setMode(next);
    saveTrainingMode(uid, next);
  };
  const learnMore = (id: string, chapterId?: string) => {
    changeMode("study");
    setStudyRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1, chapterId }));
  };
  const openProductWords = (id: string) => {
    changeMode("words");
    setProductWordsRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1 }));
  };
  const openServiceTopic = (id: string) => {
    changeMode("services");
    setServiceRequest((prev) => ({ kind: "topic", id, n: (prev?.n ?? 0) + 1 }));
  };
  const openService = (kind: "topic" | "item", id: string) => {
    changeMode("services");
    setServiceRequest((prev) => ({ kind, id, n: (prev?.n ?? 0) + 1 }));
  };
  // 資料（勉強・その他サービス・ワード）からクイズタブを開く
  const openQuiz = (req: QuizTarget) => {
    changeMode("quiz");
    setQuizRequest((prev): QuizRequest => ({ ...req, n: (prev?.n ?? 0) + 1 }));
  };
  const openWord = (id: string) => {
    changeMode("words");
    setWordRequest((prev) => ({ id, n: (prev?.n ?? 0) + 1 }));
  };
  // 外から来た「詳しく学ぶ」
  const handledOuter = useRef(0);
  useEffect(() => {
    if (!openRequest || openRequest.n === handledOuter.current) return;
    handledOuter.current = openRequest.n;
    learnMore(openRequest.id, openRequest.chapterId);
  }, [openRequest]);

  const [view, setView] = useState<TrView>("list");
  const tabs = <TrTabs items={MODES} value={mode} onChange={changeMode} label="研修の中身" />;

  return (
    <TrViewProvider value={setView}>
    <div className="tr-theme flex min-h-[calc(100dvh-5rem)] flex-col">
      {/* 資料を開いている間は、資料の側の帯（戻る・商材名）を出す */}
      {view !== "lesson" && (
        <TrHeader title="研修" right={<TrHelpButton title="研修の使い方" rows={MODE_HELP} />} tabs={tabs} hideOnTrl={view === "list"} />
      )}
      {mode === "services" ? (
        <TrainingServices
          uid={uid}
          onOpenWord={openWord}
          onOpenStudy={learnMore}
          openRequest={serviceRequest}
          onOpenQuiz={(kind, id) => openQuiz({ kind: "service", serviceKind: kind, id })}
          tabs={tabs}
        />
      ) : mode === "words" ? (
        <TrainingWords
          uid={uid}
          focusRequest={wordRequest}
          productRequest={productWordsRequest}
          onOpenQuiz={(range) => openQuiz({ kind: "words", ...range })}
          onOpenMeaningQuiz={() => openQuiz({ kind: "meaning" })}
          tabs={tabs}
        />
      ) : mode === "quiz" ? (
        <TrainingQuiz
          uid={uid}
          request={quizRequest}
          onOpenStudy={learnMore}
          onOpenService={openService}
          onOpenWord={openWord}
          tabs={tabs}
        />
      ) : (
        <TrainingStudy
          uid={uid}
          openRequest={studyRequest}
          onOpenBasics={openServiceTopic}
          onOpenProductWords={openProductWords}
          onOpenQuiz={(id) => openQuiz({ kind: "product", id })}
          tabs={tabs}
        />
      )}
    </div>
    </TrViewProvider>
  );
}

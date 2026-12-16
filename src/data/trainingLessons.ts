import type { ProductTrainingMaterial } from "./trainingTypes";
import {
  getFiberChapterContent,
  getFiberChecklist,
  getFiberQuizzes,
  getFiberSources,
} from "./trainingLessonContentFiber";
import type { TrainingQuizQuestion } from "./trainingTypes";
import { beforeAfterItemsFor } from "./trainingBeforeAfter";
import type {
  Block,
  Chapter,
  ChapterKind,
  PracticeCheckItem,
  Source,
  TrainingLesson,
} from "./trainingLessonTypes";

import { getLessonExtras } from "./trainingLessonExtras";
import { chartBlocksFor } from "./trainingChartsFiber";
import { getTrainingDeck } from "./trainingDecks";
import type { TrainingDeck } from "./trainingDeckTypes";

export const FIBER_GENRE = "光回線・インターネット";

/**
 * 章の枠（順番どおり）。章の数・並びはここと buildTrainingLesson で変えられる。
 * 研修資料の型に合わせる：ゴール（概要の頭）→ 本題（課題→解決策→実践）→ まとめ・振り返り → 出典。
 * lead は「この章で伝えること」（1章1メッセージ）。商材によらない、章の目的だけを書く。
 */
const CHAPTER_FRAMES: { kind: ChapterKind; title: string; shortLabel: string; lead: string }[] = [
  { kind: "overview", title: "概要", shortLabel: "概要", lead: "この商材を一言で説明できるようになる" },
  {
    kind: "fit_and_pitch",
    title: "向いている人・提案",
    shortLabel: "向いている人・提案",
    lead: "お店の悩みと、この商材で解決できることを結びつける",
  },
  { kind: "plans", title: "基本料金の全プラン", shortLabel: "基本料金", lead: "料金を正しく伝える" },
  {
    kind: "initial_campaign",
    title: "初期費用と、キャンペーン後の実際の金額",
    shortLabel: "初期費用・キャンペーン",
    lead: "最初にかかるお金と、割引が終わったあとの金額を伝える",
  },
  { kind: "bundle_discount", title: "セット割", shortLabel: "セット割", lead: "セット割の対象かどうかを確かめる" },
  { kind: "comparison", title: "他との違い", shortLabel: "他との違い", lead: "比べられたときに選ばれる理由を話せるようにする" },
  { kind: "flow", title: "申込の流れ", shortLabel: "申込の流れ", lead: "申込から使い始めるまでの手順と、準備するものを案内する" },
  {
    kind: "objections",
    title: "断り文句と返し方・注意点",
    shortLabel: "断り文句・注意点",
    lead: "よくある断り文句に返せるようにし、注意点を先に伝える",
  },
  {
    kind: "summary",
    title: "まとめ・振り返り",
    shortLabel: "まとめ・振り返り",
    lead: "要点を振り返り、クイズと実践チェックで覚えたかを確かめる",
  },
  // クイズは実践チェック欄のクイズタブだけ（spec §11 案A）。入口の行は「まとめ・振り返り」の章に出す
  { kind: "quiz_sources", title: "出典と要確認事項", shortLabel: "出典・要確認", lead: "情報のもとと、商談の前に確かめることを見る" },
];

/** 研修のゴール（研修資料の型：What / Why / How）。既存のデータだけから組み立てる */
function goalBlock(m: ProductTrainingMaterial, checklist: PracticeCheckItem[]): Block[] {
  const what = (m.tagline || m.productName).trim();
  const why = m.solvedIssues.slice(0, 2);
  const how = checklist.map((c) => c.label);
  return what ? [{ type: "goal", what, why, how }] : [];
}

/** 導入イメージ。5件以上の専用データがあればそれを、無ければ従来どおり先頭の1組 */
function beforeAfterBlocks(m: ProductTrainingMaterial): Block[] {
  const items = beforeAfterItemsFor(m.productId);
  if (items && items.length > 0) return [{ type: "beforeAfter", items }];
  return m.solvedIssues.length > 0 && m.caseStudies.length > 0 ? [{ type: "beforeAfter" }] : [];
}

function blocksFor(kind: ChapterKind, m: ProductTrainingMaterial): Block[] {
  // previewCount を付けたリストは、最初の3件＋「もっと見る（あとN件）」で出す
  // caseStyle を付けた事例の要点は、1文ずつ左線＋囲みで目立たせる
  const list = (
    title: string,
    items: string[],
    tone?: "warning",
    previewCount?: number,
    caseStyle?: boolean
  ): Block[] =>
    items.length > 0
      ? [
          {
            type: "bullets",
            title,
            items,
            tone,
            ...(previewCount ? { previewCount } : {}),
            ...(caseStyle ? { caseStyle } : {}),
          },
        ]
      : [];

  const extras = getLessonExtras(m.productId);
  switch (kind) {
    case "overview":
      return [
        { type: "image", slideNo: 1 },
        { type: "overview" },
        ...list("商談前の要点（これだけは押さえる）", m.keyPoints),
        ...(m.scaleAndStats
          ? ([{ type: "callout", tone: "info", body: m.scaleAndStats }] as Block[])
          : []),
      ];
    case "fit_and_pitch":
      return [
        { type: "fit" },
        ...list("導入で解決できる課題", m.solvedIssues, undefined, 3, true),
        ...list("利便性・運用メリット", m.convenience, undefined, 3),
        ...beforeAfterBlocks(m),
        ...list("導入事例・活用イメージ", m.caseStudies, undefined, undefined, true),
      ];
    case "plans":
      // 構造化した料金データ（lessonExtras）がある商材だけ3表を出す。無ければ「料金の表は準備中です」
      return [
        { type: "image", slideNo: 2 },
        ...list("料金体系・キャンペーン・特典詳細", m.pricingAndCampaigns),
        extras
          ? { type: "pricingTables", extras }
          : { type: "pending", label: "料金の表" },
      ];
    case "initial_campaign":
      return [
        { type: "image", slideNo: 5 },
        { type: "pending", label: "初期費用とキャンペーン後の実際の金額" },
      ];
    case "bundle_discount":
      return [{ type: "pending", label: "セット割の情報" }];
    case "comparison":
      // 先頭に商材の強み（章2から移動）。違いのデータが無くても強みだけは出す
      return [
        ...list("商材の強み", m.strengths, undefined, 3),
        ...(m.differentiation.length > 0 ? ([{ type: "differentiation" }] as Block[]) : []),
      ];
    case "flow":
      return [
        { type: "image", slideNo: 3 },
        ...(m.requirements.length > 0 ? ([{ type: "requirements" }] as Block[]) : []),
      ];
    case "objections":
      return [
        { type: "image", slideNo: 4 },
        ...(m.faqCounters.length > 0 ? ([{ type: "faq" }] as Block[]) : []),
        ...list("提案・運用時の注意点（リスク回避）", m.cautions, "warning", 3),
      ];
    case "summary":
      // 要点ボックス（3行まで）。クイズと実践チェックの入口は画面側（TrainingLessonView）で章の頭に出す
      return m.keyPoints.length > 0 ? [{ type: "keypoint", items: m.keyPoints.slice(0, 3) }] : [];
    case "quiz_sources":
      return [
        ...(m.references.length > 0 ? ([{ type: "references" }] as Block[]) : []),
        ...(m.needsConfirmation.length > 0
          ? ([{ type: "needsConfirmation" }] as Block[])
          : []),
      ];
    default:
      // 資料型の研修スライドだけで使う章（store_flow など）は、ここでは組み立てない
      return [];
  }
}

const CHAPTER_ID_PREFIX = "ch-";

function checklistFor(m: ProductTrainingMaterial): PracticeCheckItem[] {
  const id = (kind: ChapterKind) => `${CHAPTER_ID_PREFIX}${kind}`;
  // 特定の金額や条件は書かない、一般的な確認項目だけにする
  if (m.genre === FIBER_GENRE) {
    return [
      { id: "new-or-switch", label: "新規か、転用・事業者変更かを確かめた", relatedChapterId: id("overview") },
      { id: "fit", label: "お客様の状況に合う提案かを確かめた", relatedChapterId: id("fit_and_pitch") },
      { id: "home-speed", label: "戸建かマンションか、速さを確かめた", relatedChapterId: id("plans") },
      {
        id: "initial-campaign",
        label: "初期費用と、キャンペーン後の実際の金額を説明できる",
        relatedChapterId: id("initial_campaign"),
      },
      { id: "bundle", label: "セット割の対象か確かめた", relatedChapterId: id("bundle_discount") },
      { id: "cancel-fee", label: "解約金・工事費の注意を伝えた", relatedChapterId: id("objections") },
    ];
  }
  return [
    { id: "overview", label: "サービスの内容を一言で説明できる", relatedChapterId: id("overview") },
    { id: "fit", label: "お客様の状況に合う提案かを確かめた", relatedChapterId: id("fit_and_pitch") },
    { id: "price", label: "料金と、キャンペーンの条件を説明できる", relatedChapterId: id("plans") },
    { id: "flow", label: "申込の流れと必要なものを案内した", relatedChapterId: id("flow") },
    { id: "cautions", label: "注意点を伝えた", relatedChapterId: id("objections") },
    { id: "counter", label: "断り文句への返し方を確認した", relatedChapterId: id("objections") },
  ];
}

/** セット割の章を出すか。実データ（exists が yes / official_check）の bundle ブロックがあるときだけ true */
function hasBundleData(blocks: Block[]): boolean {
  return blocks.some((b) => b.type === "bundle" && !!b.bundle && b.bundle.exists !== "no");
}

/** 既存の ProductTrainingMaterial から、章立てのレッスンを組み立てる */
/**
 * 資料型の研修スライド（trainingDeck*.ts）がある商材は、その章を並べ、最後に「まとめ・振り返り」と「出典と要確認事項」を足す。
 * まとめの章にはクイズと実践チェックの入口が出る（今までと同じ）。
 */
/** 今までの章の中身（buildTrainingLesson と同じ組み立て）。資料型でも消さずに残すために使う。「準備中」は除く */
function legacyChapterBlocks(kind: ChapterKind, m: ProductTrainingMaterial, checklist: PracticeCheckItem[]): Block[] {
  const base = [...(getFiberChapterContent(m.productId, kind) ?? blocksFor(kind, m)), ...chartBlocksFor(m.productId, kind)];
  const blocks: Block[] =
    kind === "overview"
      ? [
          ...goalBlock(m, checklist),
          ...(m.genreSummary ? ([{ type: "genreSummary", body: m.genreSummary }] as Block[]) : []),
          ...base,
        ]
      : base;
  return blocks
    .filter((b) => b.type !== "pending")
    .map((b) => (b.type === "references" ? ({ type: "references", fromMaterial: true } as Block) : b));
}

function lessonFromDeck(material: ProductTrainingMaterial, deck: TrainingDeck): TrainingLesson {
  const checklist: PracticeCheckItem[] = deck.checklist.map((c) => ({ id: c.id, label: c.label, relatedChapterId: c.chapterId }));
  const chapters: Chapter[] = deck.chapters.map((c) => {
    const fresh = c.blocks.map((block) => ({ type: "deck", block }) as Block);
    const kept = (c.keep?.kinds ?? []).flatMap((k) => legacyChapterBlocks(k, material, checklist));
    return {
      id: c.id,
      kind: c.kind,
      title: c.title,
      shortLabel: c.shortLabel,
      conclusion: c.conclusion,
      audience: c.audience,
      blocks: c.keep?.at === "start" ? [...kept, ...fresh] : [...fresh, ...kept],
    };
  });
  const keptSummary = legacyChapterBlocks("summary", material, checklist);
  const keptSources = legacyChapterBlocks("quiz_sources", material, checklist);
  chapters.push(
    {
      id: `${CHAPTER_ID_PREFIX}summary`,
      kind: "summary",
      title: "まとめ・振り返り",
      shortLabel: "まとめ",
      conclusion: "要点を振り返り、クイズと実践チェックで覚えたかを確かめる",
      audience: "both",
      // 今までの要点（強調マークつき）を残し、そのあとに資料型の要点を足す
      blocks: [
        ...keptSummary,
        ...(deck.summary.length > 0
          ? ([{ type: keptSummary.length > 0 ? "bullets" : "keypoint", ...(keptSummary.length > 0 ? { title: "あわせて押さえること" } : {}), items: deck.summary }] as Block[])
          : []),
      ],
    },
    {
      id: `${CHAPTER_ID_PREFIX}quiz_sources`,
      kind: "quiz_sources",
      title: "出典と要確認事項",
      shortLabel: "出典・要確認",
      conclusion: "数字のもとと、商談の前に確かめることを見る",
      audience: "both",
      blocks: [
        { type: "deck", block: { type: "sources" } },
        ...(deck.toConfirm.length > 0
          ? ([{ type: "bullets", title: "商談の前に確かめること（要確認）", items: deck.toConfirm, tone: "warning" }] as Block[])
          : []),
        // 今までの参考リンク（公式・YouTube・検索・SNS）と要確認事項も残す
        ...keptSources,
      ],
    },
  );
  return {
    productId: material.productId,
    chapters,
    practice: { checklist },
    sources: deck.sources.map((s) => ({ ...s })),
    quizzes: getFiberQuizzes(material.productId),
  };
}

/** 「この章の結論」の1行。今までのデータの最初の1文を使い（数字や言い切りを新しく作らない）、長すぎるときは章の目的にする */
function firstLine(items: (string | undefined)[], fallback: string): string {
  for (const raw of items) {
    const t = (raw ?? "").trim();
    if (!t) continue;
    const one = t.split(/(?<=。)/)[0].replace(/。$/, "").trim();
    // かっこが閉じていない（文の途中で切れた）ものは使わない
    const open = (one.match(/[（(「]/g) ?? []).length;
    const close = (one.match(/[）)」]/g) ?? []).length;
    if (open === close && one.length >= 8 && one.length <= 60) return one;
  }
  return fallback;
}

function reportConclusion(kind: ChapterKind, m: ProductTrainingMaterial, lead: string): string {
  switch (kind) {
    case "overview":
      // 「何を学ぶか」に出る tagline と重ねないよう、説明文の最初の1文を先に使う
      return firstLine([m.overview, ...m.keyPoints, m.tagline], lead);
    case "fit_and_pitch":
      return firstLine([...m.recommendedFor.slice(0, 2).map((r) => `${r}に向いている`), ...m.solvedIssues], lead);
    case "plans":
      return firstLine(m.pricingAndCampaigns, lead);
    case "comparison":
      return firstLine(m.strengths, lead);
    case "flow":
      return firstLine(
        m.flowSteps.length > 0 ? [`${m.flowSteps.length}つの手順で進む（最初は「${m.flowSteps[0]}」）`, `${m.flowSteps.length}つの手順で進む`] : [],
        lead,
      );
    case "objections":
      return firstLine(m.cautions, lead);
    default:
      return lead;
  }
}

/**
 * 研修スライドを組み立てる。deck は資料型（useTrainingDeck で読み込んだもの）。
 * 省くと読み込み済みの資料型を使い、なければ今までの研修スライドにする。
 */
export function buildTrainingLesson(
  material: ProductTrainingMaterial,
  deck: TrainingDeck | null | undefined = getTrainingDeck(material.productId),
): TrainingLesson {
  if (deck) return lessonFromDeck(material, deck);
  const bundleKind: ChapterKind = "bundle_discount";
  const showBundle = hasBundleData(getFiberChapterContent(material.productId, bundleKind) ?? []);
  const frames = CHAPTER_FRAMES.filter((f) => f.kind !== bundleKind || showBundle);
  const bundleChapterId = `${CHAPTER_ID_PREFIX}${bundleKind}`;
  // セット割の章を出さないときは、その章を指す項目を外す
  const checklist = (getFiberChecklist(material.productId) ?? checklistFor(material)).filter(
    (item) => showBundle || item.relatedChapterId !== bundleChapterId,
  );
  const chapters: Chapter[] = frames.map((f) => {
    // 専用データファイルに中身がある章はそれを使い、ない章は既存の組み立て（→なければ「準備中」）
    // グラフ（公式以外のデータなど）がある章は、その章の最後に足す
    const baseBlocks = [
      ...(getFiberChapterContent(material.productId, f.kind) ?? blocksFor(f.kind, material)),
      ...chartBlocksFor(material.productId, f.kind),
    ];
    // 概要章の先頭：この研修のゴール → （あれば）ジャンル全体のまとめ
    const blocks: Block[] =
      f.kind === "overview"
        ? [
            ...goalBlock(material, checklist),
            ...(material.genreSummary ? ([{ type: "genreSummary", body: material.genreSummary }] as Block[]) : []),
            ...baseBlocks,
          ]
        : baseBlocks;
    // 中身が何もない章は「準備中」にする
    return {
      id: `${CHAPTER_ID_PREFIX}${f.kind}`,
      kind: f.kind,
      title: f.title,
      shortLabel: f.shortLabel,
      lead: f.lead,
      // レポート型：章の頭に「この章の結論」を1行出す（中身は今までのまま、「もっと見る」なしで全部出す）
      conclusion: reportConclusion(f.kind, material, f.lead),
      // 他社との違い・断り文句は営業用、ほかはお店にも見せられる
      audience: f.kind === "comparison" || f.kind === "objections" ? ("sales" as const) : ("both" as const),
      blocks: blocks.filter((b) => b.type !== "pending"),
    };
  });
  // レポート型では「準備中」を出さない。中身のない章は外す（まとめ・出典は残す）
  const shown = chapters.filter((c) => c.blocks.length > 0 || c.kind === "summary" || c.kind === "quiz_sources");
  const shownIds = new Set(shown.map((c) => c.id));
  const fallbackId = shownIds.has(`${CHAPTER_ID_PREFIX}plans`) ? `${CHAPTER_ID_PREFIX}plans` : `${CHAPTER_ID_PREFIX}summary`;
  // 外した章を指す実践チェックは、id はそのままで行き先だけ近い章にする
  const shownChecklist = checklist.map((item) =>
    !item.relatedChapterId || shownIds.has(item.relatedChapterId) ? item : { ...item, relatedChapterId: fallbackId },
  );

  const fiberSources = getFiberSources(material.productId);
  const sources: Source[] =
    fiberSources ??
    material.references.map((r, i) => ({
      id: `ref-${i + 1}`,
      label: r.title,
      url: r.url,
      checkedDate: material.checkedDate,
    }));

  return {
    productId: material.productId,
    chapters: shown,
    practice: { checklist: shownChecklist },
    sources,
    quizzes: getFiberQuizzes(material.productId),
  };
}

/** 研修クイズ。光回線で取り込み済みならその3問、なければ既存の material.quizzes */
export function quizzesFor(material: ProductTrainingMaterial): TrainingQuizQuestion[] {
  return getFiberQuizzes(material.productId) ?? material.quizzes;
}

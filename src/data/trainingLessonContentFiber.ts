// 光回線の章の中身（商材ごと・章ごとに差し替え可能）。
// ここに書いた章はそのまま表示し、書いていない章は trainingLessons.ts の既存の組み立て（→なければ「準備中」）を使う。
// リサーチ・コピー担当は、できた章を下の FIBER_CHAPTER_CONTENT に productId 単位で足していく。
import type { Block, ChapterKind, CostCompareRow, Money, PlanTable } from "./trainingLessonTypes";

export type ChapterContentMap = Partial<Record<ChapterKind, Block[]>>;

const CHECKED = "2026-12-03";

function yen(amountYen: number, note?: string, unit?: Money["unit"]): Money {
  return { amountYen, tax: "税込", unit, status: "confirmed", note, sourceIds: [], checkedDate: CHECKED };
}

// ===== ドコモ光（T）新規・ペアあり（ISP：GMO） prod-4-7 =====
// 出どころ：提供条件書「ドコモ光基本プラン」料金表（NTT東日本の提供分）／公式ビジュアル対応表（2026/12/3確認）

const PROVIDERS = ["タイプA", "タイプB", "単独タイプ", "ahamo光"] as const;

// [速度, 住居, 各プロバイダの [2年定期あり, 定期契約なし]]
const DOCOMO_PLAN_ROWS: [string, string, [number, number][]][] = [
  ["1ギガ", "戸建", [[5720, 7370], [5940, 7590], [5500, 7150], [4950, 6600]]],
  ["1ギガ", "マンション", [[4400, 5500], [4620, 5720], [4180, 5280], [3630, 4730]]],
  ["10ギガ", "戸建", [[6380, 8030], [6600, 8250], [5940, 7590], [5610, 7260]]],
  ["10ギガ", "マンション", [[6380, 8030], [6600, 8250], [5940, 7590], [5610, 7260]]],
];

const fmt = (n: number) => `${n.toLocaleString("ja-JP")}円`;

const DOCOMO_PLAN_TABLE: PlanTable = {
  columns: [
    { key: "provider", label: "プロバイダ", align: "left" },
    { key: "teiki", label: "2年定期あり", align: "right" },
    { key: "none", label: "定期契約なし", align: "right" },
  ],
  groups: DOCOMO_PLAN_ROWS.map(([speed, home, prices]) => ({
    label: `${speed}・${home}`,
    rows: PROVIDERS.map((provider, i) => ({
      cells: { provider, teiki: fmt(prices[i][0]), none: fmt(prices[i][1]) },
    })),
  })),
  footnotes: [
    "月額はすべて税込（公式の料金図の表記）。",
    "プロバイダ GMOとくとくBB はタイプA。単独タイプはプロバイダを別に契約（別料金）。",
    "「ドコモ光ミニからの移行割引中」の行は、この表では省略しています。",
    "出典：提供条件書「ドコモ光基本プラン」料金表（NTT東日本の提供分）／公式ビジュアル対応表（2026/12/3確認）",
  ],
};

const DOCOMO_COST_ROWS: CostCompareRow[] = [
  {
    item: "契約事務手数料",
    normal: yen(4950, undefined, "回"),
    afterCampaign: { text: "4,950円　変わらない", status: "confirmed" },
  },
  {
    item: "工事料（新規・代表例）",
    normal: yen(28600, "新規・代表例", "回"),
    afterCampaign: { text: "実質0円（工事料相当をdポイントで進呈）", status: "confirmed" },
    campaign: {
      name: "ドコモ光 新規工事料実質0円特典",
      kind: "point_refund",
      period: "2025/4/1〜（終了日の記載なし）",
      timing: "利用開始月の7か月後から24か月分割で進呈",
    },
  },
  {
    item: "土日休日の派遣工事",
    normal: yen(3300, "別途", "回"),
    afterCampaign: { text: "別途 3,300円", status: "confirmed" },
  },
  {
    item: "初期費用の合計（土日休日を除く）",
    normal: yen(33550),
    afterCampaign: { text: "4,950円 ＋ dポイント 28,600円分", status: "confirmed" },
  },
];

const DOCOMO_FIBER: ChapterContentMap = {
  plans: [
    { type: "image", slideNo: 2 },
    { type: "planTable", table: DOCOMO_PLAN_TABLE },
  ],
  initial_campaign: [
    { type: "image", slideNo: 5 },
    { type: "costCompare", rows: DOCOMO_COST_ROWS },
    {
      type: "bullets",
      title: "キャンペーン（ドコモ光 新規工事料実質0円特典）",
      items: [
        "工事料相当を、dポイントで進呈（利用開始月の7か月後から24か月分割）",
        "対象：新規／光回線再利用",
        "対象外：フレッツ光・CATVからの切り替え",
        "ペアありの場合、ポイントはペア回線に進呈される",
      ],
    },
    {
      type: "callout",
      tone: "warning",
      body: "このキャンペーンは、ぐるポ経由の手続きでも対象です（2026/12/3 りくさん確認）。ただし、公式ページの条件文との差が対応表の確認メモに残っています。",
    },
  ],
  bundle_discount: [
    {
      type: "bundle",
      bundle: {
        exists: "yes",
        name: "ドコモ光セット割",
        targetMobiles: ["同じファミリー割引グループ内の対象プランの携帯"],
        discount: yen(1210, "スマホとセットで、スマホ料金から永年最大", "月"),
        appliesTo: "mobile_bill",
        conditions: [
          "出典：公式の図（2026/12/3確認）",
          "未確認：ペアなしの契約でセット割が適用されるかは、公式に明記がなく未確認（対応表の確認メモ）",
        ],
      },
    },
  ],
};

/** productId ごとの光回線の章の中身。章（kind）単位で足せる */
export const FIBER_CHAPTER_CONTENT: Record<string, ChapterContentMap> = {
  "prod-4-7": DOCOMO_FIBER,
};

export function getFiberChapterContent(productId: string, kind: ChapterKind): Block[] | undefined {
  const blocks = FIBER_CHAPTER_CONTENT[productId]?.[kind];
  return blocks && blocks.length > 0 ? blocks : undefined;
}

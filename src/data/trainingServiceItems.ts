/**
 * 研修タブ「その他サービス」：サービス1つずつの中身（フレッツ光・NURO光・Airペイ・食べログ など）。
 * 勉強タブに入っている商材は入れない（利用者の指示）。関係が深いものは studyIds で勉強へつなぐ。
 * 決まり：ここには金額・手数料率・割合の数字は書かない（公式で確かめた数字は src/data/serviceFacts/<id>.ts の「公式で確かめたこと」に出典つきで書く）。
 * 公式サイトは開けることを確かめたものだけ。
 * 迷う事実（会社名・地域・しくみ）は書かない。
 */
import type { ServiceCategory } from "./trainingServices.ts";
import type { ServiceFaq, ServiceLink, ServiceQuiz } from "./trainingServiceDeep.ts";
import { SERVICE_ITEMS_PART1 } from "./trainingServiceItemsPart1.ts";
import { SERVICE_ITEMS_PART2 } from "./trainingServiceItemsPart2.ts";
import { SERVICE_ITEMS_PART3 } from "./trainingServiceItemsPart3.ts";

export interface ServiceItem {
  id: string;
  category: ServiceCategory;
  /** 分野の中の小分け（例：光コラボ・独自回線・工事なし） */
  group: string;
  name: string;
  /** タイルに出す1〜2文字（例：「フ」「N」） */
  mark: string;
  /** ひとこと（30字くらいまで） */
  short: string;
  /** 運営している会社（確かなときだけ） */
  company?: string;
  /** 早見表（例：{ label: "回線の種類", value: "独自回線" }）。2〜4件 */
  facts: { label: string; value: string }[];
  /** どんなサービスか（2〜4文） */
  overview: string[];
  /** 強み・特ちょう（3〜4） */
  strengths: string[];
  /** 向いているお店（2〜3） */
  fitFor: string[];
  /** 向いていないお店・合わない場合（1〜3） */
  notFor: string[];
  /** ほかとの違い（2〜3） */
  compare: string[];
  /** よくある質問と返し方（3） */
  faq: ServiceFaq[];
  /** 注意点（2〜3） */
  cautions: string[];
  /** クイズ（5問） */
  quizzes: ServiceQuiz[];
  /** 公式サイト（開けることを確かめたものだけ） */
  officialLinks: ServiceLink[];
  /** 検索のリンクに使う言葉 */
  searchQuery: string;
  /** 関係が深い勉強タブの商材（productId） */
  studyIds?: string[];
  /** 関係するワード（ワードの id） */
  words?: string[];
}

export const SERVICE_ITEMS: ServiceItem[] = [...SERVICE_ITEMS_PART1, ...SERVICE_ITEMS_PART2, ...SERVICE_ITEMS_PART3];

export const SERVICE_ITEMS_BY_ID: Record<string, ServiceItem> = Object.fromEntries(SERVICE_ITEMS.map((s) => [s.id, s]));

export type ReferencePlatform =
  | "公式サイト"
  | "YouTube"
  | "Google"
  | "Yahoo!"
  | "Instagram"
  | "TikTok"
  | "比較・解説";

export interface TrainingMetric {
  label: string;
  score: number; // 1 to 100
  note: string;
  color: "indigo" | "emerald" | "amber" | "rose" | "sky";
}

export interface DifferentiationPoint {
  rival: string;
  difference: string;
  winPoint: string;
}

export interface TrainingFaqCounter {
  question: string;
  counterTalk: string;
  checkPoint: string;
  category?: string; // 4字まで（料金・契約・導入 など）。10件以上あれば絞り込みのチップを出す
}

export interface TrainingQuizQuestion {
  id: string;
  aspect: string;
  question: string;
  choices: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  explanation: string;
  // 以下は任意（無くても動く）。問題が増えたときの出典・章への導線に使う
  /** この問題が関わる章。あれば解説の下に「章3 基本料金より」を出し、タップでその章へ移動する */
  chapterKind?: import("./trainingLessonTypes").ChapterKind;
  level?: 1 | 2 | 3;
  /** クイズのレベル（1〜10）。あとから足す問題に付ける。無い問題は並びのまま10問ずつレベル1〜9（src/lib/quizLevels.ts） */
  quizLevel?: number;
  sourceIds?: string[];
  checkedDate?: string;
}

export interface TrainingReference {
  platform: ReferencePlatform;
  title: string;
  summary: string;
  url: string;
}

export interface ProductTrainingMaterial {
  productId: string;
  productName: string;
  genre: string;
  isGenreOverview?: boolean;
  /** ジャンル全体で解決できる課題のまとめ（1〜3文）。値があるときだけ詳細の冒頭に出す */
  genreSummary?: string;
  tagline: string;
  overview: string;
  keyPoints: string[];
  solvedIssues: string[];
  scaleAndStats: string;
  strengths: string[];
  convenience: string[];
  pricingAndCampaigns: string[];
  requirements: string[];
  caseStudies: string[];
  cautions: string[];
  differentiation: DifferentiationPoint[];
  metrics: TrainingMetric[];
  recommendedFor: string[];
  notRecommendedFor: string[];
  flowSteps: string[];
  faqCounters: TrainingFaqCounter[];
  quizzes: TrainingQuizQuestion[];
  references: TrainingReference[];
  checkedDate: string;
  needsConfirmation: string[];
}

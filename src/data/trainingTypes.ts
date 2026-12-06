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
}

export interface TrainingReference {
  platform: ReferencePlatform;
  title: string;
  summary: string;
  url: string;
}

/** 研修レッスン用の構造化データ（料金表・出典）。値は取り込み担当が別PRで入れる */
export interface LessonExtras {
  costCompare?: import("./trainingLessonTypes").CostCompareRow[];
  planTable?: import("./trainingLessonTypes").PlanTable;
  sources?: import("./trainingLessonTypes").Source[];
}

export interface ProductTrainingMaterial {
  productId: string;
  productName: string;
  genre: string;
  isGenreOverview?: boolean;
  tagline: string;
  overview: string;
  keyPoints: string[];
  solvedIssues: string[];
  scaleAndStats: string;
  strengths: string[];
  convenience: string[];
  pricingAndCampaigns: string[];
  /** 構造化した料金データ（任意）。無い商材は従来どおりの表示。金額は confirmed のものだけ入れる */
  lessonExtras?: LessonExtras;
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

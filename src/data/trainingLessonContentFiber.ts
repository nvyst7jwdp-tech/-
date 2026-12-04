// 光回線の章の中身（商材ごと・章ごとに差し替え可能）。
// 中身の本体は fiberLessonContent.generated.ts（content/hikari の JSON と _talk.md から生成）。
import type { Block, ChapterKind, PracticeCheckItem, Source } from "./trainingLessonTypes";
import type { TrainingQuizQuestion } from "./trainingTypes";
import { FIBER_LESSONS, type FiberLessonPack, type FiberTalkFaq, type FiberTalkFit } from "./fiberLessonContent.generated";

export type { FiberLessonPack, FiberTalkFaq, FiberTalkFit };
export { FIBER_LESSONS };

export function getFiberLessonPack(productId: string): FiberLessonPack | undefined {
  return FIBER_LESSONS[productId];
}

export function getFiberChapterContent(productId: string, kind: ChapterKind): Block[] | undefined {
  const blocks = FIBER_LESSONS[productId]?.chapters[kind];
  return blocks && blocks.length > 0 ? blocks : undefined;
}

export function getFiberChecklist(productId: string): PracticeCheckItem[] | undefined {
  const list = FIBER_LESSONS[productId]?.checklist;
  return list && list.length > 0 ? list : undefined;
}

export function getFiberSources(productId: string): Source[] | undefined {
  const list = FIBER_LESSONS[productId]?.sources;
  return list && list.length > 0 ? list : undefined;
}

export function getFiberQuizzes(productId: string): TrainingQuizQuestion[] | undefined {
  const list = FIBER_LESSONS[productId]?.quizzes;
  return list && list.length > 0 ? list : undefined;
}

/** talk.md の章2。パックがある商材はカタログ側のリストを使わない（空なら空のまま）。 */
export function getFiberFit(productId: string): FiberTalkFit | undefined {
  const pack = FIBER_LESSONS[productId];
  if (!pack) return undefined;
  return pack.fit ?? { recommendedFor: [], notRecommendedFor: [] };
}

/** talk.md の章8の断り文句表。パックがある商材はカタログ側のFAQを使わない。 */
export function getFiberFaqs(productId: string): FiberTalkFaq[] | undefined {
  const pack = FIBER_LESSONS[productId];
  if (!pack) return undefined;
  return pack.faqs ?? [];
}


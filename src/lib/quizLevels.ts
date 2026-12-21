// クイズのレベル（利用者の依頼）。画面に依存しない決まりだけを置く。
// 1つの商材・サービスにレベル1〜10と「ごちゃまぜ」。1回10問で、全問正解するとそのレベルをクリア。
// 今ある90問（10問ずつ9セット）は、並びのままレベル1〜9。レベル10は、本物の問題が入るまでレベル1〜9から10問（総まとめ）。
// 記録は新しい保存場所（gurupo_quiz_levels_v1:{uid}）に足す。今までの進み具合（◯/9 セット）は読むだけで、消さない・書きかえない。
import { QUIZ_SET_SIZE, allCorrect, cleanProgress, questionsOfSet, setStatus, type QuizIdLike, type QuizProgress } from "./quizProgress.ts";

export const LEVEL_COUNT = 10;
/** 1回に出す問題の数 */
export const LEVEL_RUN_SIZE = 10;
/** 「ごちゃまぜ」を指す番号（レベル10の次） */
export const MIX_LEVEL = LEVEL_COUNT + 1;
/** 今ある問題集が入るレベルの数（レベル1〜9） */
const BANK_LEVELS = LEVEL_COUNT - 1;

/**
 * 問題。quizLevel（1〜10）があればそのレベルに入れる＝あとから問題を足すときに使う（1レベルに10問より多くてもよい）。
 * 無い問題は、並びのまま10問ずつレベル1〜9に入れる（今の問題集）。
 * （問題集の level は難しさの印で、レベルとは別のもの）
 */
export type LevelQuestion = QuizIdLike & { quizLevel?: number };

const validLevel = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= LEVEL_COUNT;

/** 問題をレベルごとに分ける。返すのは長さ10の配列（[0]＝レベル1 … [9]＝レベル10） */
export function questionsByLevel<T extends LevelQuestion>(questions: readonly T[]): T[][] {
  const out: T[][] = Array.from({ length: LEVEL_COUNT }, () => []);
  let plain = 0;
  for (const q of questions) {
    if (validLevel(q.quizLevel)) {
      out[q.quizLevel - 1].push(q);
      continue;
    }
    // レベルの付いていない問題：並びのまま10問ずつ。レベル9をこえる分はレベル9に入れる（捨てない）
    out[Math.min(Math.floor(plain / QUIZ_SET_SIZE), BANK_LEVELS - 1)].push(q);
    plain += 1;
  }
  return out;
}

/** レベル10が「総まとめ」（レベル1〜9から出す）か。レベル10の問題がまだ無いとき */
export const isSummaryLevel = (byLevel: readonly unknown[][]): boolean => (byLevel[LEVEL_COUNT - 1]?.length ?? 0) === 0;

const shuffled = <T,>(a: readonly T[], rand: () => number): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** そのレベルで出せる問題（まぜる前）。総まとめはレベル1〜9、ごちゃまぜはレベル1〜10の全部 */
export function levelPool<T>(byLevel: readonly T[][], level: number): T[] {
  if (level === MIX_LEVEL) return byLevel.flat();
  if (level === LEVEL_COUNT && isSummaryLevel(byLevel)) return byLevel.slice(0, BANK_LEVELS).flat();
  return [...(byLevel[level - 1] ?? [])];
}

/**
 * そのレベルがどの部分の問題か（問題集の aspect から、多い順に2つまで）。
 * 総まとめ・ごちゃまぜは決まった言葉。aspect の無い問題だけのレベルは空。
 */
export function levelTopic(byLevel: readonly { aspect?: string }[][], level: number): string {
  if (level === MIX_LEVEL) return "全部のレベルから";
  if (level === LEVEL_COUNT && isSummaryLevel(byLevel)) return "総まとめ";
  const count = new Map<string, number>();
  for (const q of byLevel[level - 1] ?? []) {
    const a = q.aspect?.trim();
    if (a) count.set(a, (count.get(a) ?? 0) + 1);
  }
  // 多い順（同じ数なら先に出てきた順＝Map の並び）
  return [...count.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, 2)
    .map(([a]) => a)
    .join("・");
}

/** 1回ぶんの問題：そのレベルの問題をまぜて10問（10問より少ないレベルはあるだけ） */
export function pickLevelRun<T>(byLevel: readonly T[][], level: number, rand: () => number = Math.random): T[] {
  return shuffled(levelPool(byLevel, level), rand).slice(0, LEVEL_RUN_SIZE);
}

/* ───────── 記録 ───────── */

export interface LevelRecord {
  /** クリアしたレベル（1〜10） */
  cleared: number[];
  /** 「ごちゃまぜ」を全問正解したか */
  mix: boolean;
  /** レベルごとの、1回でいちばん多く正解した数（キーはレベルの番号。ごちゃまぜは 11） */
  best: Record<string, number>;
  updatedAt: string;
}
export type LevelMap = Record<string, LevelRecord>;

export const emptyLevelRecord = (): LevelRecord => ({ cleared: [], mix: false, best: {}, updatedAt: "" });

export const QUIZ_LEVELS_KEY = "gurupo_quiz_levels_v1";
/** その他サービスの記録のキー（勉強の商材の id と重ならないように） */
export const serviceLevelKey = (id: string) => `svc:${id}`;

function readRecord(raw: unknown): LevelRecord | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const r = raw as Record<string, unknown>;
  const cleared = Array.isArray(r.cleared) ? Array.from(new Set(r.cleared.filter(validLevel))).sort((a, b) => a - b) : [];
  const best: Record<string, number> = {};
  if (typeof r.best === "object" && r.best !== null) {
    for (const [k, v] of Object.entries(r.best as Record<string, unknown>)) {
      const lv = Number(k);
      if (Number.isInteger(lv) && lv >= 1 && lv <= MIX_LEVEL && typeof v === "number" && Number.isFinite(v) && v >= 0) best[k] = Math.floor(v);
    }
  }
  return { cleared, mix: r.mix === true, best, updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : "" };
}

/** 保存された文字から記録を読む。形がちがう所は捨てる（例外は投げない） */
export function parseLevelMap(raw: string | null): LevelMap {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const out: LevelMap = {};
    for (const [id, v] of Object.entries(parsed as Record<string, unknown>)) {
      const rec = readRecord(v);
      if (rec) out[id] = rec;
    }
    return out;
  } catch {
    return {};
  }
}

export function loadLevelMap(uid: string): LevelMap {
  try {
    return parseLevelMap(localStorage.getItem(`${QUIZ_LEVELS_KEY}:${uid}`));
  } catch {
    return {};
  }
}

export function saveLevelMap(uid: string, map: LevelMap): void {
  try {
    localStorage.setItem(`${QUIZ_LEVELS_KEY}:${uid}`, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

/**
 * 今までの進み具合（◯/9 セット）から引きつぐレベル：10問すべて正解済みのセットは、同じ番号のレベルをクリアとみなす。
 * 今までの保存は読むだけ（ここでは何も書かない）。
 */
export function legacyClearedLevels(progress: QuizProgress | undefined, ids: QuizIdLike[]): number[] {
  const p = cleanProgress(progress, ids);
  const out: number[] = [];
  for (let k = 1; k <= BANK_LEVELS; k += 1) if (setStatus(p, questionsOfSet(ids, k)) === "done") out.push(k);
  return out;
}

/** 今までの進み具合で、全問（90問）が正解済みか＝今までの「済」の条件 */
export const legacyAllCorrect = (progress: QuizProgress | undefined, ids: QuizIdLike[]): boolean => allCorrect(cleanProgress(progress, ids), ids);

/**
 * クリアしたレベル（小さい順）。新しい記録と、今までのセットからの引きつぎを合わせる。
 * すでに「済」のもの（alreadyPassed）は、レベル1〜10を全部クリアとして出す＝「済」は「済」のまま。
 */
export function clearedLevels(rec: LevelRecord | undefined, legacy: readonly number[], alreadyPassed: boolean): number[] {
  if (alreadyPassed) return Array.from({ length: LEVEL_COUNT }, (_, i) => i + 1);
  const set = new Set<number>([...(rec?.cleared ?? []), ...legacy].filter(validLevel));
  return [...set].sort((a, b) => a - b);
}

/** レベル1〜10を全部クリアしたか＝「済」 */
export const allLevelsCleared = (cleared: readonly number[]): boolean => {
  const set = new Set(cleared);
  for (let k = 1; k <= LEVEL_COUNT; k += 1) if (!set.has(k)) return false;
  return true;
};

/** つぎに進むレベル（まだクリアしていない一番小さいレベル）。全部クリアなら null */
export function nextLevel(cleared: readonly number[]): number | null {
  const set = new Set(cleared);
  for (let k = 1; k <= LEVEL_COUNT; k += 1) if (!set.has(k)) return k;
  return null;
}

/**
 * そのレベルに挑戦できるか。レベル1はいつでも、ほかは前のレベルをクリアすると開く。クリアしたレベルは何度でも。
 * 「ごちゃまぜ」はレベル10をクリアすると開く。
 */
export function isLevelOpen(level: number, cleared: readonly number[]): boolean {
  if (level === MIX_LEVEL) return cleared.includes(LEVEL_COUNT);
  if (!validLevel(level)) return false;
  return level === 1 || cleared.includes(level) || cleared.includes(level - 1);
}

/** 1回の結果を記録に足す。全問正解（1問以上）でクリア。ベストは多いほうを残す。クリアは取り消さない */
export function recordLevelRun(
  rec: LevelRecord | undefined,
  level: number,
  right: number,
  total: number,
  now: string = new Date().toISOString(),
): LevelRecord {
  const base = rec ?? emptyLevelRecord();
  if (level !== MIX_LEVEL && !validLevel(level)) return base;
  const perfect = total > 0 && right === total;
  const key = String(level);
  const best = { ...base.best, [key]: Math.max(base.best[key] ?? 0, right) };
  if (level === MIX_LEVEL) return { ...base, mix: base.mix || perfect, best, updatedAt: now };
  const cleared = perfect && !base.cleared.includes(level) ? [...base.cleared, level].sort((a, b) => a - b) : base.cleared;
  return { ...base, cleared, best, updatedAt: now };
}

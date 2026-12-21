// 研修の章の絵（利用者が用意した15枚。public/training-chapter-art/ に名前を変えずに置く）。
// 絵は章の種類ごとに1枚で、どの商材でも同じ。割り当てはこのファイルだけで決める。
// 決め方：章の名前の言葉（種類があいまいな章）→ 章の種類 の順。どれにも当たらない章は絵なし（生成りの面と分野のアイコン）。
import type { ChapterKind } from "./trainingLessonTypes";

export const CHAPTER_ART_DIR = "/training-chapter-art";
/** 絵の大きさ（どれも同じ） */
export const CHAPTER_ART_SIZE = { width: 960, height: 720 } as const;

export const CHAPTER_ART_FILES = [
  "01-gaiyo",
  "02-ryokin",
  "03-shikumi",
  "04-moshikomi",
  "05-kirikae",
  "06-shinki",
  "07-erabikata",
  "08-option",
  "09-tsuyomi",
  "10-hikaku",
  "11-kotowari",
  "12-chui",
  "13-kakunin",
  "14-matome",
  "15-shutten",
] as const;
/**
 * あとから届く絵（「向いているお店」「場面ごとの一言」）。ファイルを同じ場所に置くだけで出る。
 * 置くまでは開けないので、章の一覧は今までどおり生成りの面と分野のアイコンを出す（ChapterArtTile が開けない絵を外す）。
 */
export const CHAPTER_ART_LATER = ["16-muiteiru", "17-hitokoto"] as const;
export type ChapterArt = (typeof CHAPTER_ART_FILES)[number] | (typeof CHAPTER_ART_LATER)[number];

/**
 * 絵のファイルを置いたら true にする（置く前に読みに行って、開けない絵を出さないため）。
 * 確かめ（scripts/trainingChapterArt.test.ts）：true のときは15枚がそろっていること。
 */
export const CHAPTER_ART_READY: boolean = true;
export const CHAPTER_ART_EXT = "jpg";

/** 種類だけで決まる章 */
const BY_KIND: Partial<Record<ChapterKind, ChapterArt>> = {
  overview: "01-gaiyo",
  plans: "02-ryokin",
  initial_campaign: "02-ryokin",
  plan_compare: "07-erabikata",
  strengths: "09-tsuyomi",
  comparison: "10-hikaku",
  objections: "11-kotowari",
  donts: "12-chui",
  prep: "13-kakunin",
  summary: "14-matome",
  quiz_sources: "15-shutten",
};

/** 種類があいまいな章（流れ・お店での動き・提案など）は、章の名前の言葉で決める。上から順に見る */
const BY_WORD: [RegExp, ChapterArt][] = [
  [/切り替え|切替|転用|乗りかえ|乗り換え|のりかえ/, "05-kirikae"],
  [/新規|工事/, "06-shinki"],
  [/オプション|機器/, "08-option"],
  [/しくみ|仕組み/, "03-shikumi"],
  [/申込|申し込み|流れ|始め方|はじめ方/, "04-moshikomi"],
  [/えらび方|選び方|プラン/, "07-erabikata"],
  [/料金|費用|手数料/, "02-ryokin"],
  [/強み/, "09-tsuyomi"],
  [/比較|違い|ちがい/, "10-hikaku"],
  [/断り文句|よくある質問/, "11-kotowari"],
  [/注意|言ってはいけない/, "12-chui"],
  [/確認|チェック/, "13-kakunin"],
  [/向いているお店/, "16-muiteiru"],
  [/場面ごとの一言/, "17-hitokoto"],
];

/** 名前の言葉でも決まらないときの、種類ごとの絵 */
const KIND_DEFAULT: Partial<Record<ChapterKind, ChapterArt>> = {
  flow: "04-moshikomi",
  store_flow: "03-shikumi",
  sales_flow: "04-moshikomi",
};

/** 名前の言葉を先に見る種類（中身が商材ごとにちがう章） */
const WORD_FIRST: ChapterKind[] = ["flow", "store_flow", "sales_flow", "fit_and_pitch", "bundle_discount", "sales_talk"];

export function chapterArtOf(chapter: { kind: ChapterKind; title: string; shortLabel: string }): ChapterArt | null {
  if (!WORD_FIRST.includes(chapter.kind)) {
    const direct = BY_KIND[chapter.kind];
    if (direct) return direct;
  }
  // 流れの章は名前の文も見る。向いているお店・場面ごとの一言などは短い名前だけを見る（文の中の言葉でちがう絵にしないため）
  const flowLike = chapter.kind === "flow" || chapter.kind === "store_flow" || chapter.kind === "sales_flow";
  const words = flowLike ? `${chapter.shortLabel} ${chapter.title}` : chapter.shortLabel;
  for (const [re, art] of BY_WORD) if (re.test(words)) return art;
  return KIND_DEFAULT[chapter.kind] ?? null;
}

/** 絵の置き場所。絵がまだ無い・当てはまらない章は null（生成りの面と分野のアイコンを出す） */
export function chapterArtSrc(chapter: { kind: ChapterKind; title: string; shortLabel: string }): string | null {
  if (!CHAPTER_ART_READY) return null;
  const art = chapterArtOf(chapter);
  return art ? `${CHAPTER_ART_DIR}/${art}.${CHAPTER_ART_EXT}` : null;
}

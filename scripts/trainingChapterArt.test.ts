// 研修の章の絵の割り当てと、「読んだ章」の記録の確かめ
import { existsSync } from "node:fs";
import {
  CHAPTER_ART_EXT,
  CHAPTER_ART_FILES,
  CHAPTER_ART_LATER,
  CHAPTER_ART_READY,
  chapterArtOf,
  chapterArtSrc,
} from "../src/data/trainingChapterArt.ts";
import { ALL_TRAINING_DECKS } from "../src/data/trainingDeckList.ts";
import { addReadChapter, nextUnreadIndex } from "../src/lib/trainingRead.ts";
import type { ChapterKind } from "../src/data/trainingLessonTypes.ts";

let pass = 0;
let fail = 0;
const ok = (cond: boolean, name: string) => {
  if (cond) pass += 1;
  else {
    fail += 1;
    console.error("NG:", name);
  }
};
const art = (kind: ChapterKind, shortLabel: string, title = shortLabel) => chapterArtOf({ kind, shortLabel, title });

ok(CHAPTER_ART_FILES.length === 15 && new Set(CHAPTER_ART_FILES).size === 15, "絵は15枚");

// 種類で決まる章
ok(art("overview", "概要") === "01-gaiyo", "概要");
ok(art("plans", "費用の一覧") === "02-ryokin" && art("initial_campaign", "初期費用・キャンペーン") === "02-ryokin", "料金・費用");
ok(art("plan_compare", "プランの比較") === "07-erabikata", "えらび方・プラン");
ok(art("strengths", "強み") === "09-tsuyomi", "強み");
ok(art("comparison", "他との違い") === "10-hikaku", "比較");
ok(art("objections", "断り文句・注意点") === "11-kotowari", "断り文句");
ok(art("donts", "言ってはいけない") === "12-chui", "注意");
ok(art("prep", "商談前の確認") === "13-kakunin", "確認リスト");
ok(art("summary", "まとめ・振り返り") === "14-matome", "まとめ");
ok(art("quiz_sources", "出典・要確認") === "15-shutten", "出典と要確認");
// 種類があいまいな章は名前の言葉で決める
ok(art("store_flow", "切り替えで変わること") === "05-kirikae", "切り替え");
ok(art("store_flow", "工事の流れ") === "06-shinki", "工事（「流れ」より先に見る）");
ok(art("store_flow", "しくみ・使い方") === "03-shikumi", "しくみ");
ok(art("flow", "申込〜開始") === "04-moshikomi" && art("sales_flow", "商談の流れ") === "04-moshikomi", "申込・流れ");
ok(art("store_flow", "注文〜売上") === "03-shikumi", "お店での動きは、言葉で決まらなければ「しくみ」");
ok(art("bundle_discount", "オプション・機器") === "08-option", "オプション・機器");
// どれにも当たらない章は絵なし（生成りの面と分野のアイコン）
ok(art("fit_and_pitch", "向いているお店") === "16-muiteiru", "向いているお店は、あとから届く絵の場所");
ok(art("sales_talk", "場面ごとの一言") === "17-hitokoto", "場面ごとの一言は、あとから届く絵の場所");
ok(art("fit_and_pitch", "向いているお店", "切り替えに向いているお店・申込の条件") === "16-muiteiru", "向いているお店は、名前の文の中の言葉で絵を決めない");
ok(art("fit_and_pitch", "向いている人") === null, "当てはまらない章は絵なし");
ok(CHAPTER_ART_LATER.length === 2 && CHAPTER_ART_LATER.every((f) => !(CHAPTER_ART_FILES as readonly string[]).includes(f)), "あとから届く絵は2枚で、15枚と名前が重ならない");

// 資料型の全部の章：絵は15枚のどれか、または絵なし。種類で決まる章は商材がちがっても同じ絵
const byKind = new Map<string, Set<string | null>>();
for (const d of ALL_TRAINING_DECKS) {
  for (const c of d.chapters) {
    const a = chapterArtOf(c);
    ok(a === null || ([...CHAPTER_ART_FILES, ...CHAPTER_ART_LATER] as readonly string[]).includes(a), `${d.productId} ${c.id}：15枚かあとから届く2枚のどれか`);
    if (!byKind.has(c.kind)) byKind.set(c.kind, new Set());
    byKind.get(c.kind)?.add(a);
  }
}
for (const k of ["overview", "plans", "plan_compare", "strengths", "comparison", "objections", "donts", "prep"]) {
  ok((byKind.get(k)?.size ?? 1) === 1, `${k} の章はどの商材でも同じ絵`);
}

// 絵を置いたら（CHAPTER_ART_READY）、15枚がそろっていること。置く前は読みに行かない
if (CHAPTER_ART_READY) {
  for (const f of CHAPTER_ART_FILES) ok(existsSync(new URL(`../public/training-chapter-art/${f}.${CHAPTER_ART_EXT}`, import.meta.url)), `${f} がある`);
  ok(chapterArtSrc({ kind: "overview", shortLabel: "概要", title: "概要" }) === `/training-chapter-art/01-gaiyo.${CHAPTER_ART_EXT}`, "置き場所");
} else {
  ok(chapterArtSrc({ kind: "overview", shortLabel: "概要", title: "概要" }) === null, "絵を置くまでは絵なしで出す");
}

// 読んだ章
const m1 = addReadChapter({}, "p", "a");
ok(m1.p.length === 1 && addReadChapter(m1, "p", "a") === m1, "同じ章を2回入れない（何も変えない）");
ok(addReadChapter(m1, "q", "a").p === m1.p, "ほかの商材の記録は変えない");
ok(nextUnreadIndex(["a", "b", "c"], ["a"]) === 1 && nextUnreadIndex(["a", "b"], ["b", "a"]) === -1, "つぎに読む章");
ok(nextUnreadIndex(["a", "b", "c"], ["b"]) === 0, "飛ばして読んだときは、読んでいない最初の章");

console.log(`trainingChapterArt: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);

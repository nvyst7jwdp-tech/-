/**
 * 研修タブ「その他サービス」の詳しい中身（勉強と同じくらいの濃さにするための追加分）。
 * 1項目ごとに：この項目のゴール・3つの要点・お店にとってよいところ・注意点・お店で確かめること・
 * よくある質問と返し方・クイズ（5問）・公式サイト。
 * 決まり：ここには金額・手数料率・割合の数字は書かない（公式で確かめた数字は src/data/serviceFacts/<id>.ts に出典つきで書く）。
 * 公式サイトは、開けることを確かめたものだけ載せる。検索のリンク（Google・Yahoo!・YouTube）は検索語から作る。
 */
import { SERVICE_DEEP_PART1 } from "./trainingServiceDeepPart1.ts";
import { SERVICE_DEEP_PART2 } from "./trainingServiceDeepPart2.ts";

export interface ServiceFaq {
  /** お店から言われること */
  q: string;
  /** 返し方 */
  a: string;
  /** 返す前・あとに確かめること */
  check?: string;
}

export interface ServiceQuiz {
  q: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explain: string;
}

export interface ServiceLink {
  title: string;
  summary: string;
  url: string;
}

export interface ServiceDeep {
  /** この項目で話せるようになること（2〜3） */
  goals: string[];
  /** これだけは覚える3つの要点 */
  keyPoints: string[];
  /** お店にとってよいところ（3〜4） */
  benefits: string[];
  /** 注意点・話すときに気をつけること（2〜4） */
  cautions: string[];
  /** お店で見せてもらう・確かめるもの（2〜4） */
  checkPoints: string[];
  /** よくある質問と返し方（3） */
  faq: ServiceFaq[];
  /** クイズ（5問） */
  quizzes: ServiceQuiz[];
  /** 公式サイト（開けることを確かめたものだけ） */
  officialLinks: ServiceLink[];
  /** 検索のリンクに使う言葉 */
  searchQuery: string;
}

export const SERVICE_DEEP: Record<string, ServiceDeep> = { ...SERVICE_DEEP_PART1, ...SERVICE_DEEP_PART2 };

export type SearchLink = { platform: "Google" | "Yahoo!" | "YouTube"; title: string; url: string };

/** 検索のリンク（いつでも開ける） */
export function searchLinksFor(query: string): SearchLink[] {
  const q = encodeURIComponent(query);
  return [
    { platform: "Google", title: `Google で「${query}」を調べる`, url: `https://www.google.com/search?q=${q}` },
    { platform: "Yahoo!", title: `Yahoo! で「${query}」を調べる`, url: `https://search.yahoo.co.jp/search?p=${q}` },
    { platform: "YouTube", title: `YouTube で「${query}」の解説を見る`, url: `https://www.youtube.com/results?search_query=${q}` },
  ];
}

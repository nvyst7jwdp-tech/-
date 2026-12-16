/**
 * AIタブだけが使う「参考情報」（研修タブには出さない）。商材（prod-*）とその他サービス（まず基礎・サービス1つずつ）ごとに
 * src/data/askReference/<id>.ts に `export const REF: AskReference` で書き、AIタブでしぼったときだけ読み込む。
 * 公式以外のサイト（比較・口コミ・業界のニュース）・SNS・公式のよくある質問などから、営業がお店で聞かれそうなことを集める。
 * 決まり：
 * - 金額・率などの数字は、出典が「公式」か「国・自治体」のときだけ書く。それ以外の出典の文には数字を書かない（「高いという声がある」などにする）。
 * - 口コミ・SNS は「〜という声がある」「〜と紹介されている」の形で書き、言い切らない。特定の個人がわかる書き方はしない。
 * - 「一番安い」「No.1」など根拠のない言い切りは書かない。「準備中」は書かない。
 */
export type AskRefKind = "公式" | "国・自治体" | "比較・解説サイト" | "口コミ" | "SNS" | "ニュース";

export interface AskRefSource {
  id: string;
  label: string;
  url: string;
  kind: AskRefKind;
  /** YYYY-MM-DD（見た日） */
  checkedDate: string;
}

export interface AskReference {
  /** 話題ごとの参考（評判・よくある不満・使い方のコツ・向き不向き・他社との違い・業界の動き など）。15〜40 */
  points: { topic: string; text: string; sourceIds: string[] }[];
  /** お店や営業から聞かれそうな質問と答え。20〜40 */
  qa: { q: string; a: string; sourceIds: string[] }[];
  sources: AskRefSource[];
}

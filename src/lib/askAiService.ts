/* AIタブ：その他サービス（まず基礎・サービス1つずつ）と「公式で確かめたこと」を、AIに渡す文章にする */
import type { ServiceTopic } from "../data/trainingServices";
import type { ServiceDeep } from "../data/trainingServiceDeep";
import type { ServiceItem } from "../data/trainingServiceItems";
import type { ServiceFacts } from "../data/serviceFactsTypes";

/** その他サービスの資料の文字数の上限 */
export const ASK_SERVICE_MAX = 8000;
/** 「公式で確かめたこと」の文字数の上限 */
export const ASK_FACTS_MAX = 10000;

const plain = (t: string) => String(t ?? "").replace(/\s+/g, " ").trim();
const list = (title: string, xs: string[] | undefined) => (xs && xs.length > 0 ? [`【${title}】`, ...xs.map((x) => `- ${plain(x)}`)] : []);
const cut = (t: string, max: number) => (t.length > max ? t.slice(0, max - 1) + "…" : t);

export function serviceTopicText(t: ServiceTopic, d: ServiceDeep | undefined, max = ASK_SERVICE_MAX): string {
  const out = [
    `【ひとこと】${plain(t.summary)}`,
    ...list("しくみ", t.howItWorks),
    ...list("主な会社", t.players),
    ...list("お店が気にすること", t.storeConcerns),
    ...list("話のつなぎ方", t.talk),
  ];
  if (d) {
    out.push(...list("要点", d.keyPoints), ...list("お店にとってよいところ", d.benefits), ...list("注意点", d.cautions), ...list("お店で確かめること", d.checkPoints));
    out.push(...list("よくある質問と返し方", d.faq.map((f) => `Q：${f.q} A：${f.a}`)));
  }
  return cut(out.join("\n"), max);
}

export function serviceItemText(s: ServiceItem, max = ASK_SERVICE_MAX): string {
  const out = [
    `【ひとこと】${plain(s.short)}${s.company ? `（運営：${plain(s.company)}）` : ""}`,
    ...list("早見表", s.facts.map((f) => `${f.label}：${f.value}`)),
    ...list("どんなサービス", s.overview),
    ...list("強み", s.strengths),
    ...list("向いているお店", s.fitFor),
    ...list("向いていないお店", s.notFor),
    ...list("ほかとの違い", s.compare),
    ...list("よくある質問と返し方", s.faq.map((f) => `Q：${f.q} A：${f.a}`)),
    ...list("注意点", s.cautions),
  ];
  return cut(out.join("\n"), max);
}

export function factsText(f: ServiceFacts, max = ASK_FACTS_MAX): string {
  const out = [`【結論】${plain(f.conclusion)}`];
  for (const g of f.groups) out.push(`【${plain(g.title)}】`, ...g.rows.map((r) => `- ${plain(r.label)}：${plain(r.value)}`));
  if (f.notes && f.notes.length > 0) out.push(...list("補足", f.notes.map((n) => n.text)));
  if (f.toConfirm.length > 0) out.push(...list("要確認（公式に書かれていない・お店ごとに違う）", f.toConfirm));
  out.push(`【出典の確認日】${f.sources.map((s) => `${plain(s.label)} ${s.checkedDate}`).join("・")}`);
  return cut(out.join("\n"), max);
}

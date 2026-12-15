/** 参考情報（askReference）を AI に渡す文章にする（node のテストからも読むので import.meta.glob を使わない） */
import type { AskReference } from "../data/askReferenceTypes";

/** AIに渡す参考情報の文字数の上限 */
export const ASK_REF_MAX = 12000;

export function referenceContext(ref: AskReference, max = ASK_REF_MAX): string {
  const kindOf = (ids: string[]) => {
    const kinds = [...new Set(ids.map((id) => ref.sources.find((s) => s.id === id)?.kind).filter(Boolean))];
    return kinds.length > 0 ? `（${kinds.join("・")}）` : "";
  };
  const out: string[] = [];
  for (const p of ref.points) out.push(`- ${p.topic}：${p.text}${kindOf(p.sourceIds)}`);
  if (ref.qa.length > 0) out.push("【よく聞かれること】", ...ref.qa.map((x) => `- Q：${x.q} A：${x.a}${kindOf(x.sourceIds)}`));
  out.push(`【参考にしたページ】${ref.sources.map((s) => `${s.label}（${s.kind}・${s.checkedDate}）`).join("・")}`);
  let text = out.join("\n");
  if (text.length > max) text = text.slice(0, max - 1) + "…";
  return text;
}

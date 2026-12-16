/** AIタブの「参考情報」（公式以外も含む）を、しぼったときだけ読み込み、AIに渡す文章にする */
import type { AskReference } from "./askReferenceTypes";
import { referenceContext } from "../lib/askReferenceText";

const LOADERS = import.meta.glob<AskReference>("./askReference/*.ts", { import: "REF" });
const BY_ID: Record<string, () => Promise<AskReference>> = Object.fromEntries(
  Object.entries(LOADERS).map(([p, l]) => [p.replace(/^.*\//, "").replace(/\.ts$/, ""), l])
);

export async function loadAskReference(id: string): Promise<string> {
  const load = BY_ID[id];
  if (!load) return "";
  try {
    return referenceContext(await load());
  } catch {
    return "";
  }
}

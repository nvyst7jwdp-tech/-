/* =====================================================================
   AIタブ「AIに聞く」：研修の資料をもとに、商材や営業の質問に答える。
   - 相手は Gemini の無料枠（文章だけ）。資料にないこと・金額は作らせない。
   - ここは試せる形の処理だけ（資料の要約・指示・返事の整え・質問の札）。
   ===================================================================== */

import type { DeckBlock, DeckCell, TrainingDeck } from "../data/trainingDeckTypes";

export interface AskMessage {
  role: "user" | "ai";
  text: string;
  /** ネットで調べた答え（Google 検索つき）のとき、その出典 */
  web?: { title: string; url: string }[];
}

/** 指示に入れる資料の形（研修データの一部だけ） */
export interface AskMaterialInput {
  productName: string;
  tagline?: string;
  overview?: string;
  keyPoints?: string[];
  solvedIssues?: string[];
  strengths?: string[];
  convenience?: string[];
  pricingAndCampaigns?: string[];
  requirements?: string[];
  cautions?: string[];
  recommendedFor?: string[];
  notRecommendedFor?: string[];
  flowSteps?: string[];
  differentiation?: { rival: string; difference: string; winPoint: string }[];
  faqCounters?: { question: string; counterTalk: string }[];
  needsConfirmation?: string[];
  checkedDate?: string;
}

/** 資料の文字数の上限（無料枠で速く返すため、長すぎる資料は切る） */
export const ASK_CONTEXT_MAX = 6000;
/** くわしい研修資料（資料型）の文字数の上限。無料枠でも速く返せる長さにする */
export const ASK_DECK_MAX = 16000;
/** 相手に渡す会話の数（新しいものだけ） */
export const ASK_HISTORY_MAX = 8;

const clean = (t: string) => String(t ?? "").replace(/\s+/g, " ").trim();

/** 研修の資料を、AIに渡す短い文章にまとめる */
export function materialContext(m: AskMaterialInput, max = ASK_CONTEXT_MAX): string {
  const out: string[] = [];
  const line = (title: string, text?: string) => {
    const t = clean(text ?? "");
    if (t) out.push(`【${title}】${t}`);
  };
  const list = (title: string, items?: string[]) => {
    const xs = (items ?? []).map(clean).filter(Boolean);
    if (xs.length > 0) out.push(`【${title}】`, ...xs.map((x) => `- ${x}`));
  };
  out.push(`商材：${clean(m.productName)}${m.checkedDate ? `（資料の確認日：${clean(m.checkedDate)}）` : ""}`);
  line("ひとことで", m.tagline);
  line("概要", m.overview);
  list("要点", m.keyPoints);
  list("解決できる困りごと", m.solvedIssues);
  list("強み", m.strengths);
  list("便利なところ", m.convenience);
  list("料金・キャンペーン（資料の確認日時点）", m.pricingAndCampaigns);
  list("申し込みに必要なもの・条件", m.requirements);
  list("導入の流れ", m.flowSteps);
  list("向いているお店", m.recommendedFor);
  list("向いていないお店", m.notRecommendedFor);
  list(
    "ほかとの違い",
    (m.differentiation ?? []).map((d) => `${clean(d.rival)}：${clean(d.difference)}（勝てるところ：${clean(d.winPoint)}）`)
  );
  list(
    "よくある質問・断り文句と返し方",
    (m.faqCounters ?? []).map((f) => `${clean(f.question)} → ${clean(f.counterTalk)}`)
  );
  list("注意すること", m.cautions);
  list("要確認（資料では確かめられていない）", m.needsConfirmation);
  let text = out.join("\n");
  if (text.length > max) text = text.slice(0, max - 1) + "…";
  return text;
}

/** 表のマスの文字（目印つきのマスは文字だけ） */
const cellText = (c: DeckCell) => clean(typeof c === "string" ? c : c.text);
/** 強調の印（==こう==）を外す */
const plain = (t: string) => clean(t).replace(/==(.+?)==/g, "$1");

function deckBlockLines(b: DeckBlock): string[] {
  const out: string[] = [];
  const items = (title: string | undefined, xs: string[]) => {
    if (title) out.push(`■${plain(title)}`);
    out.push(...xs.map((x) => `- ${plain(x)}`));
  };
  switch (b.type) {
    case "kpis":
      items(undefined, b.items.map((k) => `${k.label}：${k.value}${k.unit ?? ""}${k.note ? `（${k.note}）` : ""}`));
      break;
    case "table":
      out.push(`■${plain(b.title)}（確認日：${b.checked.map((c) => `${c.label} ${c.date}`).join("・")}）`);
      if (b.lead) out.push(plain(b.lead));
      for (const r of b.rows) {
        out.push(`- ${plain(r.head)}：${r.cells.map((c, i) => `${plain(b.columns[i + 1] ?? "")}＝${cellText(c)}`).join("／")}`);
      }
      for (const n of b.notes ?? []) out.push(`※${plain(n)}`);
      break;
    case "steps":
      items(b.title, b.steps.map((s, i) => `${i + 1}. ${s.title}：${s.body}${s.days ? `（${s.days}）` : ""}${s.say ? ` 言い方：${s.say}` : ""}`));
      if (b.note) out.push(`※${plain(b.note)}`);
      break;
    case "stepsPair":
      items(b.left.title, b.left.steps);
      items(b.right.title, b.right.steps);
      break;
    case "cards":
      items(b.title, b.items.map((c) => `${c.title}：${c.body}`));
      break;
    case "split":
      for (const x of [...b.left, ...b.right]) out.push(...deckBlockLines(x));
      break;
    case "points":
      items(b.title, b.items);
      break;
    case "bars":
      items(`${b.title}（単位：${b.unit}）`, b.items.map((x) => `${x.label}：${x.value}${x.estimate ? "（見込み）" : ""}`));
      break;
    case "talks":
      items("場面ごとの一言", b.items.map((t) => `${t.scene}：「${t.line}」${t.point ? `（${t.point}）` : ""}`));
      break;
    case "objections":
      items("断り文句と返し方", b.items.map((o) => `「${o.say}」→ ${o.answer}${o.check ? `（確認：${o.check}）` : ""}`));
      break;
    case "donts":
      items("言ってはいけないこと", b.items.map((d) => `${d.text}（理由：${d.why}${d.instead ? `／代わりに：${d.instead}` : ""}）`));
      break;
    case "checklist":
      for (const g of b.groups) items(`確認：${g.title}`, g.items);
      break;
    case "strengths":
      items("強み", b.items.map((x) => `${x.what}：${x.why}（言い方：${x.pitch}／根拠：${x.evidence}）`));
      break;
    case "simulation":
      items(b.sim.title, b.sim.assumptions);
      break;
    case "note":
      out.push(`※${plain(b.body)}`);
      break;
    default:
      break;
  }
  return out;
}

/** くわしい研修資料（資料型）を、AIに渡す文章にまとめる。数字のもとの確認日も入れる */
export function deckContext(deck: TrainingDeck, max = ASK_DECK_MAX): string {
  const out: string[] = [];
  for (const c of deck.chapters) {
    out.push(`【${plain(c.title)}】結論：${plain(c.conclusion)}`);
    for (const b of c.blocks) out.push(...deckBlockLines(b));
  }
  if (deck.summary.length > 0) out.push("【まとめ】", ...deck.summary.map((x) => `- ${plain(x)}`));
  if (deck.toConfirm.length > 0) out.push("【要確認（公式で確かめられていない）】", ...deck.toConfirm.map((x) => `- ${plain(x)}`));
  if (deck.sources.length > 0) out.push(`【出典の確認日】${deck.sources.map((s) => `${plain(s.label)} ${s.checkedDate}`).join("・")}`);
  let text = out.join("\n");
  if (text.length > max) text = text.slice(0, max - 1) + "…";
  return text;
}

/** 質問の札（押すとその質問を送る） */
export function questionChips(productName?: string | null): string[] {
  if (productName) {
    return [
      `${productName}をひとことで言うと？`,
      `${productName}が向いているお店は？`,
      `${productName}をすすめるときの話し方は？`,
      `${productName}でよくある断り文句と返し方は？`,
      `${productName}の申し込みに必要なものは？`,
      `${productName}で注意すること・言ってはいけないことは？`,
    ];
  }
  return [
    "取材のはじめのあいさつで気をつけることは？",
    "お店の困りごとを上手に聞き出すには？",
    "「今は忙しいから」と言われたらどう返す？",
    "お店に合う商材の選び方は？",
    "次のアポにつなげる一言は？",
  ];
}

function transcriptOf(history: AskMessage[]): string {
  return history.map((m) => `${m.role === "user" ? "営業" : "AI"}：${m.text}`).join("\n");
}

/** AIへの指示 */
export function buildAskPrompt(params: {
  question: string;
  history?: AskMessage[];
  /** 選んだ商材の資料（materialContext の結果）。なければ営業全般の質問 */
  context?: string;
}): string {
  const { question, history = [], context } = params;
  const recent = history.slice(-ASK_HISTORY_MAX);
  return [
    "あなたは、飲食店まわりのサービスを案内する営業チーム（ぐるポ）の先輩です。後輩の営業から質問を受けて答えます。",
    "ぐるポはグルメ好きが集まるSNSで、営業はお店の取材をしながら、集客・デリバリー・決済・回線・電気などのサービスも案内しています。",
    "",
    ...(context
      ? ["【研修の資料】", context, ""]
      : ["【研修の資料】なし（商材をしぼっていない質問。営業の進め方・話し方の一般的なコツとして答える）", ""]),
    "【ルール】",
    "- やさしい日本語で、結論から短く答える。全体で300文字以内。箇条書きは3つまで（「・」で始める）。",
    "- 商材やサービスのことは、上の資料に書いてあることだけをもとに答える。資料にないことは作らず「資料にはありません。下の「ネットで調べる」で探せます」と答える。",
    "- 「公式以外も含む参考情報」（比較サイト・口コミ・SNS など）から答えるときは、言い切らずに「〜という声があります」「〜と紹介されています」の形にする。数字は公式の資料のものだけを使う。",
    "- 資料の中で書き方が食い違うときは、確認日の新しいほう（くわしい研修資料）を使う。「要確認」と書いてあることは、言い切らずに「公式で確かめが必要です」と答える。",
    "- 金額・割合・期間などの数字は、資料（研修の資料・公式で確かめたこと）に書いてあるものだけを使う。数字を出したときは最後に「商談前に公式ページで最新を確認してください」と添える。",
    "- 「一番安い」「必ず売上が上がる」など根拠のない言い切りはしない。ほかの会社を悪く言わない。",
    "- お店に言うときの言い方を聞かれたら、そのまま話せる話し言葉の例を1つ出す。",
    "- 見出しや太字の記号（#・*）は使わない。",
    "",
    ...(recent.length > 0 ? ["【ここまでのやり取り】", transcriptOf(recent), ""] : []),
    `【いまの質問】${clean(question)}`,
    "",
    "答えだけを書いてください。",
  ].join("\n");
}

/** 資料にないことを、Google 検索で調べて答えるときの指示 */
export function buildWebAskPrompt(params: { question: string; history?: AskMessage[]; subject?: string }): string {
  const { question, history = [], subject } = params;
  const recent = history.slice(-ASK_HISTORY_MAX).map(({ role, text }) => ({ role, text }));
  return [
    "あなたは、飲食店まわりのサービスを案内する営業チーム（ぐるポ）の先輩です。後輩の営業の質問に、Google 検索で調べて答えます。",
    ...(subject ? [`いま話している商材・サービス：${clean(subject)}`] : []),
    "",
    "【ルール】",
    "- やさしい日本語で、結論から短く答える。全体で300文字以内。箇条書きは3つまで（「・」で始める）。",
    "- できるだけその会社の公式サイトや国の機関の情報をもとにする。公式以外（比較サイト・口コミ・SNS）からのことは「〜という声があります」の形で、言い切らない。",
    "- 金額・割合・期間を出すときは、どこの情報か（公式か、それ以外か）を書き、最後に「商談前に公式ページで最新を確認してください」と添える。",
    "- 調べても分からないことは、分からないと答える。作らない。",
    "- 「一番安い」「必ず売上が上がる」など根拠のない言い切りはしない。ほかの会社を悪く言わない。",
    "- 見出しや太字の記号（#・*）は使わない。",
    "",
    ...(recent.length > 0 ? ["【ここまでのやり取り】", transcriptOf(recent), ""] : []),
    `【いまの質問】${clean(question)}`,
    "",
    "答えだけを書いてください。",
  ].join("\n");
}

const MAX_ANSWER_CHARS = 600;

/** AIの返事を、画面に出せる形に整える */
export function tidyAnswer(raw: string): string {
  let t = String(raw ?? "")
    .replace(/```[a-z]*\n?|```/gi, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*[-*]\s+/gm, "・")
    .replace(/[*_`]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (t.length > MAX_ANSWER_CHARS) t = t.slice(0, MAX_ANSWER_CHARS - 1) + "…";
  return t;
}

/* =====================================================================
   AIタブ「AIに聞く」：研修の資料をもとに、商材や営業の質問に答える。
   - 相手は Gemini の無料枠（文章だけ）。資料にないこと・金額は作らせない。
   - ここは試せる形の処理だけ（資料の要約・指示・返事の整え・質問の札）。
   ===================================================================== */

export interface AskMessage {
  role: "user" | "ai";
  text: string;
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
    "- 商材のことは、上の研修の資料に書いてあることだけをもとに答える。資料にないことは作らず「資料にはないので、公式ページで確認してください」と答える。",
    "- 金額・割合・期間などの数字は、資料に書いてあるものだけを使う。数字を出したときは最後に「商談前に公式ページで最新を確認してください」と添える。",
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

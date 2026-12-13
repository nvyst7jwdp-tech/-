/* =====================================================================
   ロープレ（お店の人との練習）の中身。画面とは分けて、試せる形にしておく。
   - 相手役の返事は Gemini（無料枠）の文章だけ。音声の AI は使わない。
   - 返事を作る指示・整える処理・フィードバックの読み取りをここに置く。
   - 金額や率の数字は言わせない（公式で確かめたものしか書かない決まり）。
   ===================================================================== */

export interface RoleplayPersona {
  id: "busy" | "careful" | "maybe";
  label: string;
  /** 選ぶ画面に出す一言 */
  hint: string;
  /** AI に渡す、相手役の性格 */
  behavior: string;
  /** 最初に相手が言う一言（AI を呼ばずに出す） */
  opening: string;
}

export const ROLEPLAY_PERSONAS: RoleplayPersona[] = [
  {
    id: "busy",
    label: "忙しい店長",
    hint: "手短に話さないと切られます",
    behavior:
      "仕込みや接客で忙しい店長。話が長いと遮る。結論が先に出ないと「で、何ですか？」と聞く。用件が短くわかれば少し聞く。",
    opening: "はい、どうされました？いま仕込み中なので、手短にお願いします。",
  },
  {
    id: "careful",
    label: "慎重な店主",
    hint: "費用や手間をしつこく確認します",
    behavior:
      "これまで営業で嫌な思いをしたことがある慎重な店主。費用・縛り・手間・解約のしかたを具体的に確かめる。あいまいな答えには納得せず、根拠を求める。",
    opening: "はい、いらっしゃいませ。営業の方ですか？うちはあまり新しいことはしない方針なんですが。",
  },
  {
    id: "maybe",
    label: "迷っている店主",
    hint: "興味はあるけど決めきれません",
    behavior:
      "話には興味があるが、忙しさや不安で決めきれない店主。「検討します」「また今度」と言いがち。不安に寄り添って具体的な次の一歩を示されると前向きになる。",
    opening: "いらっしゃいませ。あ、前に少しお電話いただいた件ですかね。どんなお話でしたっけ？",
  },
];

export function getPersona(id: string): RoleplayPersona {
  return ROLEPLAY_PERSONAS.find((p) => p.id === id) ?? ROLEPLAY_PERSONAS[0];
}

/** 営業側が話せる回数。無料枠の上限に当たりにくくするため、短めにしておく */
export const MAX_REP_TURNS = 8;

export interface RoleplayMessage {
  role: "owner" | "rep";
  text: string;
}

export interface RoleplayProductInfo {
  name: string;
  summary?: string;
  targetFit?: string;
}

const MAX_REPLY_CHARS = 110;
const MAX_REPLY_SENTENCES = 3;

function productLines(p: RoleplayProductInfo): string {
  const lines = [`商材名：${p.name}`];
  if (p.summary) lines.push(`ざっくり：${p.summary}`);
  if (p.targetFit) lines.push(`向いているお店：${p.targetFit}`);
  return lines.join("\n");
}

function transcriptOf(history: RoleplayMessage[]): string {
  return history
    .map((m) => `${m.role === "owner" ? "店の人" : "営業"}：${m.text}`)
    .join("\n");
}

/** 相手役（お店の人）の次の返事を作る指示 */
export function buildOwnerPrompt(params: {
  product: RoleplayProductInfo;
  persona: RoleplayPersona;
  history: RoleplayMessage[];
}): string {
  const { product, persona, history } = params;
  return [
    "あなたは飲食店の店長・店主です。営業の練習相手として、お店の人になりきって返事をします。",
    "",
    "【営業が勧めている商材】",
    productLines(product),
    "",
    `【あなたの性格】${persona.label}。${persona.behavior}`,
    "",
    "【ルール】",
    "- 返事は日本語の話し言葉で、1〜3文、全体で100文字以内。",
    "- 金額・料金・割合・日数などの数字は自分から言わない。聞かれたら「資料で確認します」などと流す。",
    "- 営業の言葉に実際に反応する。いい話し方なら少し前向きに、わかりにくい・押しが強いなら渋る。",
    "- 営業を手伝わない。答えを教えたり、営業トークの添削をしたりしない。",
    "- 「」や名前の見出し（店の人：など）は付けず、返事の文だけを書く。",
    "",
    "【ここまでの会話】",
    transcriptOf(history),
    "",
    "店の人としての次の返事だけを書いてください。",
  ].join("\n");
}

/** AI の返事を、画面と読み上げに出せる形に整える */
export function tidyOwnerReply(raw: string): string {
  let t = String(raw ?? "")
    .replace(/```[a-z]*\n?|```/gi, "")
    .replace(/[*_#>`]/g, "")
    .replace(/^\s*(店の人|店長|店主|相手)\s*[：:]\s*/u, "")
    .replace(/\s+/g, " ")
    .trim();
  t = t.replace(/^[「『"“](.*)[」』"”]$/u, "$1").trim();
  if (!t) return "";
  const sentences = t.match(/[^。！？!?]+[。！？!?]?/g) ?? [t];
  let out = "";
  for (const s of sentences.slice(0, MAX_REPLY_SENTENCES)) {
    if ((out + s).length > MAX_REPLY_CHARS && out) break;
    out += s.trim();
  }
  if (out.length > MAX_REPLY_CHARS) out = out.slice(0, MAX_REPLY_CHARS - 1) + "…";
  return out;
}

export interface RoleplayFeedback {
  good: string[];
  improve: string[];
  /** 次にこう言うとよい、の一言 */
  nextLine: string;
}

/** 終わったあとのフィードバックを作る指示（JSON で返してもらう） */
export function buildFeedbackPrompt(params: {
  product: RoleplayProductInfo;
  persona: RoleplayPersona;
  history: RoleplayMessage[];
}): string {
  const { product, persona, history } = params;
  return [
    "あなたは飲食店向け営業の先輩トレーナーです。次のロープレ（営業と店の人の会話）を見て、営業側にフィードバックしてください。",
    "",
    "【商材】",
    productLines(product),
    `【相手のタイプ】${persona.label}`,
    "",
    "【会話】",
    transcriptOf(history),
    "",
    "【書き方】",
    "- good：実際に言えていたこと（会話の中の言葉に基づく）を1〜3個。各40文字以内。",
    "- improve：次に直すとよいことを1〜3個。各50文字以内。責める言い方はしない。",
    "- nextLine：直したあとの言い方の例を1つ。80文字以内の話し言葉。",
    "- 金額・割合などの数字や、会話にない事実は書かない。",
    "- 営業の発言が1回もない・意味がない場合は good を空にし、improve に「まず用件を一言で伝える」ことを書く。",
    "",
    '次の形の JSON だけを返してください：{"good":["…"],"improve":["…"],"nextLine":"…"}',
  ].join("\n");
}

function strList(v: unknown, max: number, maxLen: number): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x) => String(x ?? "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((s) => (s.length > maxLen ? s.slice(0, maxLen - 1) + "…" : s))
    .slice(0, max);
}

/** フィードバックの JSON を読み取る。読めなければ null */
export function parseFeedback(raw: string): RoleplayFeedback | null {
  const text = String(raw ?? "").replace(/```json|```/gi, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let obj: unknown;
  try {
    obj = JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  const good = strList(o.good, 3, 60);
  const improve = strList(o.improve, 3, 70);
  let nextLine = String(o.nextLine ?? "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim();
  if (nextLine.length > 100) nextLine = nextLine.slice(0, 99) + "…";
  if (good.length === 0 && improve.length === 0 && !nextLine) return null;
  return { good, improve, nextLine };
}

/** 読み上げ用に、記号や絵文字を外す */
export function speechTextOf(text: string): string {
  return String(text ?? "")
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[「」『』（）()＊*※~〜]/g, " ")
    .replace(/…+/g, "、")
    .replace(/\s+/g, " ")
    .trim();
}

/** 営業の残り回数 */
export function repTurnsLeft(history: RoleplayMessage[]): number {
  const used = history.filter((m) => m.role === "rep").length;
  return Math.max(0, MAX_REP_TURNS - used);
}

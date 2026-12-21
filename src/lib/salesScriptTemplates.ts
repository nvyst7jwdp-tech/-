/**
 * 店舗タブの営業文（DM／メール／テレアポ）のひな形。
 *
 * 導入（2段落目）は、お店を知ったきっかけに合わせて営業担当が A〜C から1つ選ぶ（嘘を書かないため）。
 *   A：SNS（メールでは SNS かホームページ）を見つけた
 *   B：人から口コミで聞いた（知人／地元の方）
 *   C：ネット・マップの評判（口コミ）を見た
 * どのきっかけでも「このお店を選んだ理由」（このお店ならではの具体的なこと）を入れ、わざわざこのお店を選んだと分かるようにする。
 * AI が書くのは、その理由の案・テレアポの「いいところ」・担当者名だけ。ほかはひな形のとおりに出す。
 * DM は「取材のお願い」の形（利用者が実際に送った文を手本にした）。固定の文（名乗り・地域密着で無料の取材・撮影・
 * 写真や動画の提供と個人のグルメSNS・まだ成長途中・詳しい取材内容を送ってよいかの確認）と、お店ごとに書く2段落目からなる。
 * 2段落目は DM でいちばん長くする。AI が書くのは、お店のこだわりを紹介する自然な文（情報源の名前は1つにつき1回）と取材したいこと：
 * きっかけの1行 → こだわりの文 →「どれも{店名}様ならではのこだわりが感じられ、とても印象的でした。」→「{取材したいこと}を取材したく、ご連絡いたしました。」
 * （利用者の依頼で、こだわりを1行ずつ並べる形から、自然な文に変えた。前の形の保存は、文に組み直して使う）
 * メール・テレアポは、今までの掲載のご案内のまま（費用の説明は入れない）。
 * 名乗りは「ぐるポ」編集部の{ログイン中の営業担当の名前}。
 */

export type IntroChoice = "sns" | "word" | "review";

export interface IntroOptions {
  /** きっかけ。null はまだ選んでいない（コピーできない） */
  choice: IntroChoice | null;
  /** A（メール）で見たもの */
  snsKind: "sns" | "website";
  /** B で話を聞いた相手 */
  wordFrom: "知人" | "地元の方" | "フォロワーさん";
  /** このお店を選んだ理由（AI の案を営業担当が直したもの。空なら AI の案） */
  highlight: string;
  /** DM の「〇〇を取材したく」の〇〇（AI の案を営業担当が直したもの。空なら AI の案。どちらも空なら「ぜひ取材させていただきたく」） */
  angle: string;
  /**
   * DM の2段落目に入る、お店のこだわりの文。AI の案を営業担当が直したもの。
   * 空なら AI の案。どちらも空なら、このお店を選んだ理由1つだけで文を作る。
   * 前の形（1行に1つ「情報源：こだわり」）で書かれていても、自然な文に組み直して使う。
   */
  points: string;
}

/** お店のこだわり1つ分。source は書かれていた所（公式サイト・Googleの口コミ・食べログ など） */
export interface DmPoint {
  source: string;
  text: string;
}

/** AI が書く部分 */
export interface ScriptSlots {
  /** このお店を選んだ理由。このお店ならではの具体的なこと（名詞で終わる短い言い方） */
  highlight: string;
  /** DM の「〇〇を取材したく」の〇〇。取材で掘り下げたいこと（名詞で終わる短い言い方）。古い保存には無い */
  angle?: string;
  /** 前の形の、お店のこだわり（情報源の名前つき・1つずつ）。新しい文が無いときに文に組み直して使う */
  points?: DmPoint[];
  /** DM の2段落目に入る、お店のこだわりを紹介する自然な文（です・ます調、2〜4文）。古い保存には無い */
  pointsText?: string;
  /** テレアポの「いいところ」（2文まで） */
  goodPoints: string;
  /** 口コミなどに名前が出ているお店の人。無ければ空 */
  contactName: string;
}

export interface SalesScripts {
  dm: string;
  emailSubject: string;
  emailBody: string;
  teleapo: string;
}

export const INTRO_CHOICES: { id: IntroChoice; label: string; hint: string }[] = [
  { id: "sns", label: "A SNSで見つけた", hint: "お店のアカウントやホームページを見た" },
  { id: "word", label: "B 人から聞いた", hint: "知人・地元の方・フォロワーさんから聞いた" },
  { id: "review", label: "C ネットの評判", hint: "Googleマップなどの口コミを見た" },
];

/** メールの署名に出す URL と連絡先（メニュータブで端末に登録する。空なら署名に出さない） */
export interface MailSignature {
  url: string;
  contact: string;
  /** 営業文で名乗る名前（空ならアカウントの名前） */
  name?: string;
}

const NOT_CHOSEN = "【きっかけを A〜C から選んでください】";
const NO_REASON = "【このお店を選んだ理由を入れてください】";

/** 住所から「〇〇エリア」に使う地名（例：福岡県福岡市城南区堤2丁目 → 福岡市城南区、春日市春日公園 → 春日市） */
export function areaFromAddress(address?: string): string {
  const clean = (address || "")
    .replace(/^日本[、,\s]*/, "")
    .replace(/^〒?\d{3}-?\d{4}[\s、,]*/, "")
    .replace(/^日本[、,\s]*/, "")
    .trim();
  const pref = clean.match(/^(東京都|北海道|(?:京都|大阪)府|.{2,3}県)/)?.[1] ?? "";
  const rest = pref ? clean.slice(pref.length).trim() : clean;
  const m = rest.match(/^([^\s\d丁目番地号]+?(?:市[^\s\d丁目番地号]+?区|郡[^\s\d丁目番地号]+?[町村]|[市区町村]))/);
  const city = m?.[1] ?? "";
  // 郡の中の町村は町村だけにする（〇〇郡〇〇町 → 〇〇町）
  const gun = city.match(/郡(.+[町村])$/);
  return gun ? gun[1] : city;
}

/** 「いいところ」を2文までにする（3文目以降は捨てる） */
export function limitSentences(text: string, max = 2): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return "";
  const sentences = t.match(/[^。！？!?]+[。！？!?]?/g) ?? [t];
  return sentences
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max)
    .join("");
}

/** 魅力に感じたところを、文の途中に入る短い言い方にする（終わりの「。」「です」などを外す） */
export function tidyHighlight(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[「」『』]/g, "")
    .replace(/[。、！!]+$/u, "")
    .replace(/(です|でした)$/u, "")
    .replace(/が(とても)?魅力(的)?$/u, "")
    .trim()
    .slice(0, 60);
}

/**
 * お店の魅力ではなく、「見つけた・載っている」ことそのものを書いた言い方（AI の案が材料の少ないお店でこうなることがある）。
 * 例：「〇〇店内で営業するInstagramアカウントが見つかること」。営業文に入れるとおかしいので、AI の案としては使わない。
 */
const NOT_A_REASON = [
  /アカウント/u,
  /フォロワー/u,
  /(見つか|見付か|みつか)(る|った|ります|りました)/u,
  /(検索|ヒット)(できる|される|する|に出る|で出る)/u,
  /(ホームページ|公式サイト|ウェブサイト|SNS|Instagram|インスタグラム|インスタ|TikTok|口コミ|レビュー|情報|掲載)(が|も)?(ある|あり|ない|少ない|多い|載って|確認でき|公開され)/iu,
  /(営業時間|定休日|電話番号|住所)(が|は|も)/u,
  /(不明|情報なし|特記なし|分からない|わからない)/u,
];

/** AI の案がお店の魅力になっていないか（見つけたこと・載っていることだけを書いている） */
export function isNotAReason(text: string): boolean {
  const t = text.replace(/\s+/g, "");
  return t.length > 0 && NOT_A_REASON.some((re) => re.test(t));
}

/** AI の「このお店を選んだ理由」を整える。お店の魅力になっていない案は空にして、営業担当に書いてもらう */
export function aiHighlight(text: string): string {
  const t = tidyHighlight(text);
  return isNotAReason(t) ? "" : t;
}

/** どのお店にも言えてしまう言葉。「このお店を選んだ理由」に入っていたら、具体的なことに直すよう知らせる */
const VAGUE_WORDS = [
  "美味しい",
  "おいしい",
  "絶品",
  "本格的",
  "こだわりの",
  "種類豊富",
  "品数が多い",
  "満足感",
  "ボリューム",
  "コスパ",
  "素敵な雰囲気",
  "おしゃれ",
  "居心地",
  "丁寧な接客",
  "並み",
  "顔負け",
  "に負けない",
];

/** 文の中にある、どのお店にも言えてしまう言葉（重ならないように、出てきた順） */
export function vagueWordsIn(text: string): string[] {
  const t = text.replace(/\s+/g, "");
  return VAGUE_WORDS.filter((w) => t.includes(w));
}

/** 取材したいことを、「を取材したく」の前に入る短い言い方にする */
export function tidyAngle(text: string): string {
  return tidyHighlight(text)
    .replace(/(を)?取材(したい|したく|させてください|させていただきたい)?$/u, "")
    .trim()
    .slice(0, 60);
}

/** こだわり1つ分を整える（情報源は短く、こだわりは名詞で終わる短い言い方に） */
function tidyPoint(source: string, text: string): DmPoint | null {
  const s = source.replace(/\s+/g, "").replace(/[「」『』：:]/g, "").replace(/では$/u, "").slice(0, 16);
  const t = tidyHighlight(text).replace(/(と評判|が評判|と紹介されて(いる|います))$/u, "").trim().slice(0, 50);
  return s && t ? { source: s, text: t } : null;
}

/** DM に入れるこだわりの数：最低3個（AI にはそう書かせる）、最大5個 */
export const POINTS_MIN = 3;
export const POINTS_MAX = 5;

/** AI が返した配列を、こだわりの一覧にする（最大5個） */
export function tidyPoints(raw: unknown): DmPoint[] {
  if (!Array.isArray(raw)) return [];
  const out: DmPoint[] = [];
  for (const r of raw) {
    const o = (r && typeof r === "object" ? r : {}) as { source?: unknown; text?: unknown };
    const p = tidyPoint(String(o.source ?? ""), String(o.text ?? ""));
    if (p && !out.some((x) => x.source === p.source && x.text === p.text)) out.push(p);
  }
  return out.slice(0, POINTS_MAX);
}

/** 入力欄に出す形（1行に1つ「情報源：こだわり」） */
export function formatPoints(points: DmPoint[] | undefined): string {
  return (points ?? []).map((p) => `${p.source}：${p.text}`).join("\n");
}

/** 入力欄の文字（1行に1つ「情報源：こだわり」）を、こだわりの一覧に戻す。「：」が無い行は無視する */
export function parsePoints(text: string | undefined): DmPoint[] {
  const out: DmPoint[] = [];
  for (const line of (text ?? "").split("\n")) {
    const m = line.match(/^\s*([^：:]+)[：:](.+)$/u);
    if (!m) continue;
    const p = tidyPoint(m[1], m[2]);
    if (p) out.push(p);
  }
  return out.slice(0, POINTS_MAX);
}

/** 前の形のこだわり（1つずつ）を、情報源ごとにまとめた自然な文にする。情報源の名前は1つにつき1回だけ */
export function pointsToProse(points: DmPoint[] | undefined): string {
  const groups: { source: string; texts: string[] }[] = [];
  for (const p of points ?? []) {
    const g = groups.find((x) => x.source === p.source);
    if (g) g.texts.push(p.text);
    else groups.push({ source: p.source, texts: [p.text] });
  }
  const list = (texts: string[]) =>
    texts.length === 1 ? texts[0] : `${texts.slice(0, -1).join("、")}、そして${texts[texts.length - 1]}`;
  return groups
    .map((g, i) => (i === 0 ? `${g.source}では、${list(g.texts)}を拝見しました。` : `${i === 1 ? "また" : "さらに"}、${g.source}でも、${list(g.texts)}が紹介されていました。`))
    .join("");
}

/** こだわりの文を整える（改行・箇条書きの印をなくして1つの段落に。締めの「印象的でした」はアプリが足すので外す） */
export function tidyPointsText(text: string): string {
  return text
    .split("\n")
    .map((l) => l.replace(/^\s*([・\-*●○◯■□]|\d+[.)．）])\s*/u, "").trim())
    .filter(Boolean)
    .map((l) => (/[。！？!?]$/u.test(l) ? l : `${l}。`))
    .join("")
    .replace(/\s+/g, " ")
    .replace(/[^。！？]*印象的でした[。！]?$/u, "")
    .trim()
    .slice(0, 400);
}

/** 入力欄の文字から、DM に入れるこだわりの文を作る。前の形（どの行も「情報源：こだわり」）なら文に組み直す */
export function pointsProseOf(text: string | undefined): string {
  const lines = (text ?? "").split("\n").filter((l) => l.trim());
  if (lines.length === 0) return "";
  if (lines.every((l) => /^\s*[^：:。、]{1,16}[：:].+$/u.test(l))) return pointsToProse(parsePoints(text));
  return tidyPointsText(lines.join("\n"));
}

/** AI の案から、入力欄に最初に入れるこだわりの文（新しい文が無ければ、前の形を文に組み直す） */
export function aiPointsText(slots: Pick<ScriptSlots, "points" | "pointsText"> | undefined): string {
  return tidyPointsText(slots?.pointsText ?? "") || pointsToProse(slots?.points);
}

/** こだわりの文がこれより短いと、知らせる */
export const POINTS_TEXT_MIN = 60;

function tidyContact(text: string): string {
  const t = text.replace(/\s+/g, " ").trim().replace(/(様|さま|さん)$/u, "").trim();
  return t || "ご担当者";
}

function seen(o: IntroOptions): string {
  return o.snsKind === "website" ? "ホームページ" : "SNS";
}

/**
 * DM の2段落目：きっかけの1文だけ（利用者の依頼で、こだわりは「このお店を選んだ理由」1つに絞って短くする）。
 * きっかけは、嘘を書かないよう書き分ける（A：SNS・ホームページで拝見／B：人から聞いた／C：口コミで評判を拝見）。
 */
const PITCH_FREE = "ぐるポでは、地域のお店の魅力をより多くの方に届けるため、無料で取材・掲載をさせていただいています。";
const PITCH_GROW = "まだ成長中のサービスですが、お店の皆さまと一緒に良い場所にしていきたいと考えています。";

function dmIntro(o: IntroOptions, store: string, reason: string, snsName: string): string {
  if (!o.choice) return NOT_CHOSEN;
  if (!reason) return NO_REASON;
  const ask = "ぜひ取材させていただきたくご連絡しました。";
  switch (o.choice) {
    case "sns":
      return `${o.snsKind === "website" ? "ホームページ" : snsName}で${store}様の${reason}を拝見し、${ask}`;
    case "word": {
      const from = o.wordFrom === "フォロワーさん" ? "私のフォロワーさん" : o.wordFrom;
      return `${from}から${store}様の${reason}のお話を伺い、${ask}`;
    }
    case "review":
      return `口コミで${store}様の${reason}が評判なのを拝見し、${ask}`;
  }
}

/** DM のきっかけに書く SNS の名前（見つかったアカウントから。Instagram を先に。無ければ「SNS」） */
export function dmSnsName(labels: string[]): string {
  if (labels.some((l) => /instagram/i.test(l))) return "Instagram";
  if (labels.some((l) => /tiktok/i.test(l))) return "TikTok";
  return "SNS";
}

function teleapoIntro(o: IntroOptions, store: string, reason: string): string {
  if (!o.choice) return NOT_CHOSEN;
  if (!reason) return NO_REASON;
  switch (o.choice) {
    case "sns":
      return `${seen(o)}で${store}さんの${reason}を拝見して、お電話しました。`;
    case "word":
      return `${o.wordFrom}から${store}さんの${reason}がとても良いとお聞きして、お電話しました。`;
    case "review":
      return `口コミで${store}さんの${reason}が評判なのを拝見して、お電話しました。`;
  }
}

/** ひな形に、きっかけ（A〜C）・AI が書いた部分・名乗り・店名・エリアを入れて、DM／メール／テレアポの文を作る */
export function buildSalesScripts(params: {
  slots: ScriptSlots;
  intro: IntroOptions;
  salesRepName: string;
  storeName: string;
  address?: string;
  signature?: MailSignature;
  /** DM のきっかけ（SNS を見た）に書く SNS の名前。無ければ「SNS」 */
  snsName?: string;
}): SalesScripts {
  const { slots, intro } = params;
  const rep = params.salesRepName.trim() || "営業担当";
  const store = params.storeName.trim();
  const area = areaFromAddress(params.address);
  const reason = tidyHighlight(intro.highlight || slots.highlight);
  const goodPoints = limitSentences(slots.goodPoints) || "お店のこだわりを、ぜひ多くの方にご紹介したいと思っています。";

  const intro1 = dmIntro(intro, store, reason, params.snsName?.trim() || "SNS");
  const dm = [
    `はじめまして。グルメSNS「ぐるポ」編集部の${rep}と申します。`,
    intro1,
    PITCH_FREE,
    PITCH_GROW,
    "少しでも気になりましたら、このメッセージに一言お返事いただけるとうれしいです。",
  ].join("\n\n");

  const sigUrl = params.signature?.url.trim() ?? "";
  const sigContact = params.signature?.contact.trim() ?? "";
  const signature = [
    "――――――――――――――",
    "グルメSNS「ぐるポ」編集部",
    `担当：${rep}`,
    ...(sigUrl ? [`URL：${sigUrl}`] : []),
    ...(sigContact ? [`連絡先：${sigContact}`] : []),
    "――――――――――――――",
  ].join("\n");

  // メールも DM と同じ短い決まった文（利用者の依頼）。宛名と署名だけメールの形にする
  const emailBody = [
    `${store}\n店長様・ご担当者様`,
    `はじめまして。グルメSNS「ぐるポ」編集部の${rep}と申します。`,
    intro1,
    PITCH_FREE,
    PITCH_GROW,
    "少しでも気になりましたら、このメールに一言ご返信いただけるとうれしいです。",
    signature,
  ].join("\n\n");

  const emailSubject = `【${area ? `${area}エリアの` : ""}飲食店様へ】新規グルメSNS「ぐるポ」掲載のご案内`;

  const teleapo = [
    `① 名乗り\nお忙しいところすみません。グルメSNS「ぐるポ」編集部の${rep}と申します。${tidyContact(slots.contactName)}様はいらっしゃいますか？`,
    `② きっかけ\n${teleapoIntro(intro, store, reason)}`,
    `③ いいところ\n${goodPoints}`,
    `④ ご提案\n「ぐるポ」は広告費ではなく、口コミで評判の良いお店を中心に応援しているグルメSNSでして、ぜひ${store}さんを掲載させていただけないかと思っています。`,
    "⑤ お願い\nよろしければ、詳しいご案内をお送りしてもよろしいでしょうか？",
  ].join("\n\n");

  return { dm, emailSubject, emailBody, teleapo };
}

/** コピーしてよいか（きっかけを選び、このお店を選んだ理由が入っている） */
export function isIntroChosen(intro: IntroOptions, slots?: ScriptSlots): boolean {
  if (intro.choice === null) return false;
  return Boolean(tidyHighlight(intro.highlight || slots?.highlight || ""));
}

/**
 * AI の答えから JSON の部分だけを取り出して読む。前後に説明の文や ``` が付いていても読めるようにする
 * （「分析結果の解析に失敗しました」で止まる回数を減らすため。読めないときは null）。
 */
export function parseAiJson(raw: string): Record<string, unknown> | null {
  const text = raw.replace(/^\uFEFF/, "").trim();
  const tries = [text, text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "").trim()];
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a >= 0 && b > a) tries.push(text.slice(a, b + 1));
  for (const t of tries) {
    try {
      const v: unknown = JSON.parse(t);
      if (v && typeof v === "object" && !Array.isArray(v)) return v as Record<string, unknown>;
    } catch {
      // 次の読み方を試す
    }
  }
  return null;
}

/** AI の答え（JSON）から読み取った、営業情報の中身 */
export interface InsightFields {
  strengths: string[];
  challenges: string[];
  slots: ScriptSlots;
  reasons: { text: string; source: string }[];
}

/** AI の答えの文（前後に説明や ``` が付いていてもよい）から、営業情報の中身を読み取る。JSON が無ければ null */
export function readInsightFields(rawText: string): InsightFields | null {
  const parsed = parseAiJson(rawText) as {
    highlight?: unknown; angle?: unknown; points?: unknown; pointsText?: unknown; goodPoints?: unknown; contactName?: unknown; strengths?: unknown; challenges?: unknown; reasons?: unknown;
  } | null;
  if (!parsed) return null;
  const list = (v: unknown) => (Array.isArray(v) ? v.map((s) => String(s).trim()).filter(Boolean) : []);
  const reasons = Array.isArray(parsed.reasons)
    ? parsed.reasons
        .map((r) => {
          const o = (r && typeof r === "object" ? r : {}) as { text?: unknown; source?: unknown };
          return { text: String(o.text ?? "").trim(), source: String(o.source ?? "").trim() };
        })
        .filter((r) => r.text)
        .slice(0, 3)
    : [];
  return {
    strengths: list(parsed.strengths),
    challenges: list(parsed.challenges),
    slots: {
      highlight: aiHighlight(typeof parsed.highlight === "string" ? parsed.highlight : ""),
      angle: tidyAngle(typeof parsed.angle === "string" ? parsed.angle : ""),
      points: tidyPoints(parsed.points),
      pointsText: tidyPointsText(typeof parsed.pointsText === "string" ? parsed.pointsText : ""),
      goodPoints: limitSentences(typeof parsed.goodPoints === "string" ? parsed.goodPoints : ""),
      contactName: typeof parsed.contactName === "string" ? parsed.contactName.trim() : "",
    },
    reasons,
  };
}

/** 読み取った中身に、使えるものが1つでもあるか（全部空なら取り込まない） */
export function hasInsightContent(f: InsightFields): boolean {
  return Boolean(f.slots.highlight || f.slots.pointsText || f.slots.goodPoints || f.slots.angle || f.strengths.length > 0 || f.reasons.length > 0);
}

/**
 * claude.ai に貼る依頼文（お店をネットで調べて、営業情報の中身を JSON で返してもらう）。
 * 店名・住所と、アプリが見つけたリンクだけを入れる（Google のお店の情報や顧客のメモは入れない）。
 */
export function buildClaudeResearchPrompt(store: { name: string; address?: string; links?: string[] }): string {
  const links = (store.links ?? []).map((l) => l.trim()).filter(Boolean).slice(0, 8);
  return `次の飲食店をウェブで調べて、営業の連絡に使う材料をまとめてください。必ずウェブ検索を使ってください。

【お店】
- 店名: ${store.name}
- 住所: ${store.address?.trim() || "不明"}
${links.length > 0 ? `- 手がかりのリンク:\n${links.map((l) => `  - ${l}`).join("\n")}\n` : ""}
【調べる所】
お店の公式サイト、Instagram・TikTok（お店の投稿とお客さんの投稿）、Google マップの口コミ、食べログ・ホットペッパー・Retty などのグルメサイト、地域のニュースやブログ。
同じ名前の別のお店と取りちがえないよう、住所で確かめてください。

【決まり】
- 調べて実際に書かれていたことだけを書く。書かれていない料理名・数・歴史・人の名前は作らない。
- 「美味しい」「こだわりの」「雰囲気が良い」「コスパ」のような、どのお店にも言える言葉は使わない。料理やメニューの名前・食材や産地・作り方・お店の形・お店の人のことなど、このお店ならではのことを書く。
- 口コミをそのまま引用しない。金額・悪いところは highlight・pointsText・goodPoints・angle に書かない。
- 「アカウントがあること」「口コミが多いこと」は理由にしない。
- 調べても分からない項目は空文字 "" または空の配列 [] にする。

【返す形】
説明の文は付けず、次の JSON だけを1つのコードブロックで返してください。
{
  "highlight": "このお店を選んだ理由。「〇〇を拝見し、」の〇〇に入る名詞で終わる言い方（25〜50文字）。このお店ならではのことを2つ以上つなげる",
  "angle": "取材したいこと。「〇〇を取材したく、」の〇〇に入る名詞で終わる言い方（25〜50文字）",
  "pointsText": "お店のこだわりを紹介する文。です・ます調で2〜4文（120〜250文字）。店名と締めくくりの感想は書かない",
  "goodPoints": "電話で話す、お店のいいところ。です・ます調で1〜2文",
  "contactName": "口コミやサイトに名前が出ているお店の人（例：店主の田中）。出ていなければ空文字",
  "strengths": ["営業担当が読むメモ用の強み（3〜8個）"],
  "challenges": ["口コミの指摘や集客の伸びしろ（0〜4個。営業文には入れない）"],
  "reasons": [{ "text": "このお店を選んだ具体的な理由（30〜60文字）", "source": "書かれていた所（公式サイト・Instagram・Googleマップの口コミ・食べログ など）" }]
}`;
}

/**
 * 店舗タブの営業文（DM／メール／テレアポ）のひな形。
 * AI が書くのは {きっかけ}{いいところ}{担当者名} の3カ所だけ。ほかはこのひな形のとおりに出す。
 * 名乗りは「ぐるポ編集部の{営業担当名}」（ログイン中の営業担当の名前）。
 *
 * 書き方のきまり（AI への指示と同じ）
 *   {きっかけ}   「、ご連絡しました」の前に続く言い方（例：Googleマップの口コミで炭火焼きが評判だと拝見し）
 *   {いいところ} 口コミや投稿に書かれていることだけで、2文まで
 *   {担当者名}   口コミや投稿に名前が出ている人（例：店主の田中）。分からなければ「ご担当者」
 */

export interface ScriptSlots {
  trigger: string;
  goodPoints: string;
  contactName: string;
}

export interface SalesScripts {
  dm: string;
  emailSubject: string;
  emailBody: string;
  teleapo: string;
}

export const EMAIL_SUBJECT = "【無料取材のご相談】グルメSNSぐるポ編集部より";

/** DM のひな形（{きっかけ}{いいところ}{担当者名}{営業担当名}{店名} を埋める） */
export const DM_TEMPLATE = `{担当者名}様

はじめまして。グルメSNS「ぐるポ」編集部の{営業担当名}です。
{きっかけ}、ご連絡しました。

{いいところ}

ぐるポでは、実際にお店へ行った方の投稿で、お店の魅力をお届けしています。
よろしければ、{店名}さんを無料で取材させていただけないでしょうか。
ご興味があれば、このメッセージにお返事いただけるとうれしいです。`;

/** メールのひな形（少しかしこまった文） */
export const EMAIL_TEMPLATE = `{店名}
{担当者名}様

突然のご連絡、失礼いたします。
グルメSNS「ぐるポ」を運営しております、ぐるポ編集部の{営業担当名}と申します。

{きっかけ}、ご連絡を差し上げました。
{いいところ}

ぐるポでは、実際にご来店いただいた方の投稿を通じて、お店のこだわりを多くの方へお届けしております。
つきましては、貴店を無料で取材させていただけないかと考え、ご相談のご連絡をいたしました。

ご多忙のところ恐れ入りますが、ご興味をお持ちいただけましたら、本メールにご返信いただけますと幸いです。
何卒よろしくお願い申し上げます。

ぐるポ編集部　{営業担当名}`;

/** テレアポのひな形（5点に絞った話し言葉） */
export const TELEAPO_TEMPLATE = `① 名乗り
お忙しいところすみません。グルメSNS「ぐるポ」編集部の{営業担当名}と申します。{担当者名}様はいらっしゃいますか？

② きっかけ
{きっかけ}、お電話しました。

③ いいところ
{いいところ}

④ ご提案
それで、ぐるポで{店名}さんを無料で取材させていただけないかと思っていまして。

⑤ お願い
少しお話しできるお時間をいただけないでしょうか？ご都合のいい日はありますか？`;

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

/** {きっかけ} の終わりの読点・「ので」などを外して「、ご連絡しました」につなげる */
function tidyTrigger(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[、。,.！!]+$/u, "")
    .trim();
}

function tidyContact(text: string): string {
  const t = text.replace(/\s+/g, " ").trim().replace(/(様|さま|さん)$/u, "").trim();
  return t || "ご担当者";
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(きっかけ|いいところ|担当者名|営業担当名|店名)\}/g, (_m, k: string) => values[k] ?? "");
}

/** ひな形に3カ所と名乗り・店名を入れて、DM／メール／テレアポの文を作る */
export function buildSalesScripts(slots: ScriptSlots, salesRepName: string, storeName: string): SalesScripts {
  const trigger = tidyTrigger(slots.trigger) || `${storeName}さんのことを知り`;
  const goodPoints = limitSentences(slots.goodPoints);
  const values = {
    きっかけ: trigger,
    いいところ: goodPoints,
    担当者名: tidyContact(slots.contactName),
    営業担当名: salesRepName.trim() || "営業担当",
    店名: storeName.trim(),
  };
  const clean = (s: string) => s.replace(/\n{3,}/g, "\n\n").trim();
  return {
    dm: clean(fill(DM_TEMPLATE, values)),
    emailSubject: EMAIL_SUBJECT,
    emailBody: clean(fill(EMAIL_TEMPLATE, values)),
    teleapo: clean(fill(TELEAPO_TEMPLATE, values)),
  };
}

/** きっかけを選ぶのに使うお店のデータ（PlaceSalesDetails の一部） */
export interface TriggerSourceData {
  name: string;
  reviews: { text: string }[];
  photoCount: number;
  instagramPostCount?: number;
}

/** きっかけに使える情報源 */
export type TriggerSource = "instagram" | "review" | "photo";

export const TRIGGER_SOURCE_LABEL: Record<TriggerSource, string> = {
  instagram: "Instagramの投稿",
  review: "Googleの口コミ",
  photo: "Googleマップの写真",
};

/** このお店のデータにある情報源（Instagram の投稿は、取れるようになったら instagramPostCount で渡す） */
export function availableTriggerSources(details: TriggerSourceData): TriggerSource[] {
  const out: TriggerSource[] = [];
  if ((details.instagramPostCount ?? 0) > 0) out.push("instagram");
  if (details.reviews.some((r) => r.text.trim())) out.push("review");
  if (details.photoCount > 0) out.push("photo");
  return out;
}

/** データにある情報源の中で、決まった言い方のきっかけ（AI の答えが使えないとき） */
function fallbackTrigger(details: TriggerSourceData): string {
  const sources = availableTriggerSources(details);
  if (sources.includes("review")) return "Googleマップの口コミを拝見し";
  if (sources.includes("instagram")) return "Instagramの投稿を拝見し";
  if (sources.includes("photo")) return "Googleマップでお店の写真を拝見し";
  return `${details.name}さんのことを知り`;
}

/**
 * AI のきっかけが、データにない情報源を使っていないか確かめる。
 * 使っていたら（例：投稿が無いのに「Instagramで拝見し」）、データにある情報源の決まった言い方に差し替える。
 */
export function checkTrigger(trigger: string, sourceType: string, details: TriggerSourceData): string {
  const t = trigger.replace(/\s+/g, " ").trim();
  if (!t) return fallbackTrigger(details);
  const sources = availableTriggerSources(details);
  const mentions: TriggerSource[] = [];
  if (/instagram|インスタ|投稿|ポスト|リール/i.test(t) || sourceType === "instagram") mentions.push("instagram");
  if (/口コミ|クチコミ|レビュー|評判/.test(t) || sourceType === "review") mentions.push("review");
  if (/写真|画像|フォト/.test(t) || sourceType === "photo") mentions.push("photo");
  if (mentions.some((m) => !sources.includes(m))) return fallbackTrigger(details);
  // 口コミをかぎかっこで抜き出していたら使わない（要点だけにするため）
  if (/[「『"].{8,}[」』"]/.test(t)) return fallbackTrigger(details);
  return t;
}

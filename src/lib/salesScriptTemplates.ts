/**
 * 店舗タブの営業文（DM／メール／テレアポ）のひな形。
 *
 * 導入（2段落目）は、お店を知ったきっかけに合わせて営業担当が A〜C から1つ選ぶ（嘘を書かないため）。
 *   A：SNS（メールでは SNS かホームページ）を見つけた
 *   B：人から口コミで聞いた（知人／地元の方）
 *   C：ネット・マップの評判（口コミ）を見た
 * どのきっかけでも「このお店を選んだ理由」（このお店ならではの具体的なこと）を入れ、わざわざこのお店を選んだと分かるようにする。
 * AI が書くのは、その理由の案・テレアポの「いいところ」・担当者名だけ。ほかはひな形のとおりに出す。
 * 掲載の費用の説明は入れない（利用者の指示）。
 * 名乗りは「ぐるポ」編集部の{ログイン中の営業担当の名前}。
 */

export type IntroChoice = "sns" | "word" | "review";

export interface IntroOptions {
  /** きっかけ。null はまだ選んでいない（コピーできない） */
  choice: IntroChoice | null;
  /** A（メール）で見たもの */
  snsKind: "sns" | "website";
  /** B で話を聞いた相手 */
  wordFrom: "知人" | "地元の方";
  /** このお店を選んだ理由（AI の案を営業担当が直したもの。空なら AI の案） */
  highlight: string;
}

/** AI が書く部分 */
export interface ScriptSlots {
  /** このお店を選んだ理由。このお店ならではの具体的なこと（名詞で終わる短い言い方） */
  highlight: string;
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
  { id: "word", label: "B 人から聞いた", hint: "知人や地元の方から評判を聞いた" },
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

function tidyContact(text: string): string {
  const t = text.replace(/\s+/g, " ").trim().replace(/(様|さま|さん)$/u, "").trim();
  return t || "ご担当者";
}

function seen(o: IntroOptions): string {
  return o.snsKind === "website" ? "ホームページ" : "SNS";
}

function dmIntro(o: IntroOptions, store: string, reason: string): string {
  if (!o.choice) return NOT_CHOSEN;
  if (!reason) return NO_REASON;
  switch (o.choice) {
    case "sns":
      return `貴店のアカウントで${reason}を拝見し、ぜひ${store}様をご紹介したいと思いご連絡いたしました！`;
    case "word":
      return `${o.wordFrom}から${store}さんの${reason}がとても良いと伺い、ぜひご紹介したいと思いご連絡いたしました！`;
    case "review":
      return `口コミで${reason}が評判なのを拝見し、ぜひ${store}様をご紹介したいと思いご連絡いたしました！`;
  }
}

function emailIntro(o: IntroOptions, reason: string): string {
  if (!o.choice) return NOT_CHOSEN;
  if (!reason) return NO_REASON;
  switch (o.choice) {
    case "sns":
      return `貴店の${seen(o)}で${reason}を拝見し、ぜひ当サービスでご紹介させていただきたくご連絡いたしました。`;
    case "word":
      return `${o.wordFrom}から貴店の${reason}が素晴らしいと伺い、ぜひ当サービスでご紹介させていただきたくご連絡いたしました。`;
    case "review":
      return `口コミで貴店の${reason}が高く評価されているのを拝見し、ぜひ当サービスでご紹介させていただきたくご連絡いたしました。`;
  }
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
}): SalesScripts {
  const { slots, intro } = params;
  const rep = params.salesRepName.trim() || "営業担当";
  const store = params.storeName.trim();
  const area = areaFromAddress(params.address);
  const reason = tidyHighlight(intro.highlight || slots.highlight);
  const goodPoints = limitSentences(slots.goodPoints) || "お店のこだわりを、ぜひ多くの方にご紹介したいと思っています。";

  const dm = [
    `はじめまして！グルメSNS「ぐるポ」編集部の${rep}です。`,
    dmIntro(intro, store, reason),
    "「ぐるポ」は、新しく立ち上がったグルメSNSで、広告費の大きさではなく「口コミで評判の良いお店」や「これから頑張ろうとしている素敵な個人店」を中心に応援・掲載しています。\n" +
      `ぜひ${store}様のこだわりも、地元のグルメ好きユーザーに届けたくお声がけいたしました。`,
    "もしよろしければ、詳しいご案内をお送りしてもよろしいでしょうか？\nお忙しいところ恐縮ですが、お返事お待ちしております！",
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

  const emailBody = [
    `${store}\n店長様・ご担当者様`,
    `突然のご連絡失礼いたします。\nグルメSNS「ぐるポ」編集部の${rep}と申します。`,
    emailIntro(intro, reason),
    `「ぐるポ」は、新しくスタートしたグルメSNSです。大手サイトのように広告費で順位が決まる仕組みではなく、「口コミで評判の本当に良いお店」や「これからファンを増やしていきたい個人店様」を中心に応援しており、${area ? `${area}エリアの` : ""}注目店としてぜひ${store}様を掲載させていただきたくお声がけいたしました。`,
    "■ ぐるポ掲載のメリット\n・値引きクーポンに頼らず、お店のファンになる新規顧客を集客\n・SNS感覚で手軽に最新情報やおすすめメニューを発信可能",
    "まずはサービスの概要資料をお送りできればと存じますが、ご興味をお持ちいただけますでしょうか。\nご多忙の折とは存じますが、ご検討のほどよろしくお願いいたします。",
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

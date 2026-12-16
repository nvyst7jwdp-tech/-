/**
 * 営業情報パネルに並べる「お店の連絡先とリンク」を作る。
 * 電話・メール・公式サイト・Instagram・TikTok・ほかのSNS・グルメサイト（食べログなど）を、URL から種類を見分けて並べる。
 */

export interface LinkItem {
  label: string;
  url: string;
  /** どうやって見つけたか（search なら「検索で見つけた」、candidate なら「候補・開いて確かめて」と出す） */
  via?: "site" | "search" | "candidate";
}

export interface StoreLinksInput {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  websiteUrl?: string;
  gourmetLinks?: LinkItem[];
  snsLinks?: LinkItem[];
}

export type ContactKind = "phone" | "email" | "website" | "instagram" | "tiktok" | "sns" | "gourmet";

export interface ContactLink {
  kind: ContactKind;
  label: string;
  /** 押したときに開く先（tel: / mailto: / https://） */
  href: string;
  /** 画面に出す補足（電話番号・メールアドレス・@アカウント名） */
  detail?: string;
  /** Instagram のアカウントが見つからず、Instagram の検索を開くとき true */
  isSearch?: boolean;
  /** 小さく出す注意書き（例：検索で見つけた候補） */
  note?: string;
}

const GOURMET_SITES: [RegExp, string][] = [
  [/tabelog\.com/i, "食べログ"],
  [/hotpepper\.jp/i, "ホットペッパー"],
  [/retty\.me/i, "Retty"],
  [/gnavi\.co\.jp/i, "ぐるなび"],
  [/hitosara\.com/i, "ヒトサラ"],
  [/ikyu\.com/i, "一休"],
  [/(maps\.app\.goo\.gl|google\.[a-z.]+\/maps)/i, "Googleマップ"],
  [/uber(eats)?\.com/i, "Uber Eats"],
  [/demae-can\.com/i, "出前館"],
];

const SNS_SITES: [RegExp, string][] = [
  [/(twitter\.com|\/\/(www\.)?x\.com)/i, "X"],
  [/facebook\.com/i, "Facebook"],
  [/(line\.me|lin\.ee)/i, "LINE"],
  [/youtube\.com|youtu\.be/i, "YouTube"],
  [/threads\.net/i, "Threads"],
];

function isHttpUrl(url?: string): url is string {
  return Boolean(url && /^https?:\/\/[^\s]+$/i.test(url.trim()));
}

/** Instagram のアカウント名（https://www.instagram.com/xxxx/ の xxxx）。投稿や検索の URL なら空 */
export function instagramHandle(url: string): string {
  const m = url.match(/instagram\.com\/([A-Za-z0-9._]{1,30})\/?(?:[?#].*)?$/i);
  if (!m) return "";
  const h = m[1];
  if (/^(p|reel|reels|explore|stories|tv|accounts|direct)$/i.test(h)) return "";
  return h;
}

export function tiktokHandle(url: string): string {
  const m = url.match(/tiktok\.com\/@([A-Za-z0-9._]{1,40})/i);
  return m ? m[1] : "";
}

/** アカウントが見つからないときに開く、Instagram の中の検索（Instagram のアプリ・サイトに直接飛ぶ） */
export function instagramSearchUrl(name: string): string {
  return `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(name.trim())}`;
}

export function isValidEmail(email?: string): email is string {
  if (!email) return false;
  const e = email.trim();
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(e) && !/example\.(com|jp)$/i.test(e);
}

function phoneDigits(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

/** 並べる順：電話 → メール → Instagram → TikTok → 公式サイト → ほかのSNS → グルメサイト */
export function buildContactLinks(input: StoreLinksInput): ContactLink[] {
  const out: ContactLink[] = [];
  const seen = new Set<string>();
  const push = (link: ContactLink) => {
    const key = link.href.replace(/\/+$/, "").toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(link);
  };

  const phone = (input.phone || "").trim();
  if (phone && phoneDigits(phone).length >= 9) {
    push({ kind: "phone", label: "電話", href: `tel:${phoneDigits(phone)}`, detail: phone });
  }
  if (isValidEmail(input.email)) {
    const email = input.email.trim();
    push({ kind: "email", label: "メール", href: `mailto:${email}`, detail: email });
  }

  const all: LinkItem[] = [
    ...(isHttpUrl(input.websiteUrl) ? [{ label: "公式サイト", url: input.websiteUrl.trim() }] : []),
    ...(input.snsLinks ?? []),
    ...(input.gourmetLinks ?? []),
  ].filter((l) => isHttpUrl(l.url));

  // Instagram：アカウントの URL を一番に使う（確かなもの → 候補の順）。どこにも無いときだけ Instagram の中の検索を開く
  const igAll = all.filter((l) => /instagram\.com/i.test(l.url) && instagramHandle(l.url));
  const igSure = igAll.filter((l) => l.via !== "candidate");
  const igCand = igAll.filter((l) => l.via === "candidate");
  const igNote = (l: LinkItem) =>
    l.via === "candidate" ? { note: "候補・開いて確かめてください" } : l.via === "search" ? { note: "検索で見つけたアカウント" } : {};
  const igMain = igSure[0] ?? igCand[0];
  if (igMain) {
    const h = instagramHandle(igMain.url);
    push({ kind: "instagram", label: "Instagram", href: `https://www.instagram.com/${h}/`, detail: `@${h}`, ...igNote(igMain) });
    for (const l of igCand) {
      if (l === igMain) continue;
      const c = instagramHandle(l.url);
      push({ kind: "instagram", label: "Instagram候補", href: `https://www.instagram.com/${c}/`, detail: `@${c}`, note: "候補・開いて確かめてください" });
    }
  } else {
    push({ kind: "instagram", label: "Instagramで探す", href: instagramSearchUrl(input.name), isSearch: true });
  }

  for (const l of all) {
    if (/tiktok\.com/i.test(l.url)) {
      const h = tiktokHandle(l.url);
      push({ kind: "tiktok", label: "TikTok", href: l.url.trim(), detail: h ? `@${h}` : undefined });
    }
  }

  for (const l of all) {
    const url = l.url.trim();
    if (/instagram\.com|tiktok\.com/i.test(url)) continue;
    const gourmet = GOURMET_SITES.find(([re]) => re.test(url));
    if (gourmet) continue;
    const sns = SNS_SITES.find(([re]) => re.test(url));
    if (sns) continue;
    push({ kind: "website", label: "公式サイト", href: url });
    break; // 公式サイトは1つだけ
  }

  for (const l of all) {
    const url = l.url.trim();
    const sns = SNS_SITES.find(([re]) => re.test(url));
    if (sns) push({ kind: "sns", label: sns[1], href: url });
  }

  for (const l of all) {
    const url = l.url.trim();
    const gourmet = GOURMET_SITES.find(([re]) => re.test(url));
    if (gourmet) push({ kind: "gourmet", label: gourmet[1], href: url });
  }

  return out;
}

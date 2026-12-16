// 更新・縛りの終わり。お店ごとに「うちの契約の更新・縛りの終わり」と「今のよその契約の終わり」を月で残し、
// 近づいたらホームで知らせる。終わる月は聞いた内容を入れるだけで、アプリが推し量って入れることはない。

export type TermKind = "ours" | "theirs";

export interface ContractTerm {
  id: string;
  kind: TermKind;
  /** うちの契約は商材名、よその契約は分野（回線・ネット など） */
  product: string;
  /** よその契約の会社名（分かれば） */
  company?: string;
  /** 終わる・更新の月（YYYY-MM） */
  endMonth: string;
  note?: string;
  byUid: string;
  byName: string;
  createdAt: string;
}

export const TERM_KIND_LABEL: Record<TermKind, string> = {
  ours: "うちの契約",
  theirs: "よその契約",
};

/** 何か月前から知らせるか */
export const NOTICE_MONTHS = 3;

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

export const isMonth = (v: unknown): v is string => typeof v === "string" && MONTH.test(v);

/** 保存されている形をそろえる（壊れたものは外す） */
export function normalizeTerms(raw: unknown): ContractTerm[] {
  if (!Array.isArray(raw)) return [];
  const out: ContractTerm[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    if (typeof o.id !== "string" || !isMonth(o.endMonth)) continue;
    const kind: TermKind = o.kind === "theirs" ? "theirs" : "ours";
    out.push({
      id: o.id,
      kind,
      product: typeof o.product === "string" ? o.product : "",
      company: typeof o.company === "string" && o.company.trim() ? o.company.trim() : undefined,
      endMonth: o.endMonth,
      note: typeof o.note === "string" && o.note.trim() ? o.note.trim() : undefined,
      byUid: typeof o.byUid === "string" ? o.byUid : "",
      byName: typeof o.byName === "string" ? o.byName : "",
      createdAt: typeof o.createdAt === "string" ? o.createdAt : "",
    });
  }
  return out.sort((a, b) => a.endMonth.localeCompare(b.endMonth));
}

/** today（YYYY-MM-DD）から endMonth まで何か月か（今月は0、先月は-1） */
export function monthsUntil(endMonth: string, today: string): number {
  const [ey, em] = endMonth.split("-").map(Number);
  const [ty, tm] = today.split("-").map(Number);
  return ey * 12 + em - (ty * 12 + tm);
}

export function monthsLeftText(n: number): string {
  if (n < 0) return `${-n}か月過ぎた`;
  if (n === 0) return "今月";
  return `あと${n}か月`;
}

/** 2027-03 → 2027年3月 */
export function monthLabel(endMonth: string): string {
  const [y, m] = endMonth.split("-").map(Number);
  return `${y}年${m}月`;
}

/** 名前の見せ方（うちの契約は商材名、よその契約は「会社名（分野）」） */
export function termTitle(t: ContractTerm): string {
  if (t.kind === "theirs") return t.company ? `${t.company}（${t.product || "分野未設定"}）` : t.product || "よその契約";
  return t.product || "うちの契約";
}

export interface RenewalAlert {
  key: string;
  storeId: string;
  storeName: string;
  storePhone?: string;
  term: ContractTerm;
  monthsLeft: number;
}

interface StoreLike {
  id: string;
  name: string;
  phone?: string;
  ownerUid: string;
  interviewerUid?: string;
  contractTerms?: ContractTerm[];
}

/**
 * ホームに出す知らせ。自分のお店（登録した人か取材担当）のうち、終わる月が NOTICE_MONTHS か月先までのもの。
 * 過ぎたものは1か月前の分まで残す（聞き直しのため）。近い順。済にしたものは出さない。
 */
export function renewalAlerts(stores: StoreLike[], uid: string, today: string, done: Set<string>): RenewalAlert[] {
  const out: RenewalAlert[] = [];
  for (const s of stores) {
    if (s.ownerUid !== uid && s.interviewerUid !== uid) continue;
    for (const t of s.contractTerms ?? []) {
      const key = `${s.id}:${t.id}`;
      if (done.has(key)) continue;
      const n = monthsUntil(t.endMonth, today);
      if (n < -1 || n > NOTICE_MONTHS) continue;
      out.push({ key, storeId: s.id, storeName: s.name.trim() || "店名未設定の店舗", storePhone: s.phone || undefined, term: t, monthsLeft: n });
    }
  }
  return out.sort((a, b) => a.monthsLeft - b.monthsLeft || a.storeName.localeCompare(b.storeName, "ja"));
}

/** 話のきっかけ（数字や効果の言い切りは書かない） */
export function renewalHint(t: ContractTerm, monthsLeft: number): string {
  if (t.kind === "theirs") {
    return monthsLeft < 0
      ? "終わったあとどうしたか聞き、今の契約と比べる話を"
      : "終わる前に、乗りかえるか続けるかを一緒に比べる話を";
  }
  return monthsLeft < 0 ? "更新のあとの様子を聞き、困りごとがないか確かめる" : "更新の前に使い心地を聞き、続けてもらう話を";
}

export const RENEWAL_DONE_KEY = (uid: string) => `gurupo_renewal_done_v1:${uid}`;

export function loadRenewalDone(uid: string): Set<string> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(RENEWAL_DONE_KEY(uid)) ?? "[]");
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

export function saveRenewalDone(uid: string, done: Set<string>): void {
  try {
    localStorage.setItem(RENEWAL_DONE_KEY(uid), JSON.stringify([...done].slice(-300)));
  } catch {
    // 保存できない端末では、開いている間だけ覚える
  }
}

export function newTermId(): string {
  return `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

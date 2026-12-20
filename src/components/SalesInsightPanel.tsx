import React, { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Globe,
  Instagram,
  Copy,
  RefreshCw,
  AlertCircle,
  Star,
  PhoneCall,
  Phone,
  Music2,
  Share2,
  Utensils,
  Mail,
} from "lucide-react";
import { fetchPlaceSalesDetails, fetchStoreRichDetails, type ExternalReviewSource, type StoreLinkItem } from "../services/placesService";
import { buildContactLinks, type ContactKind } from "../lib/storeContactLinks";
import { ClaudeResearchCard } from "./ClaudeResearchCard";
import { canCopyForStatus, type HandlingInfo } from "../lib/contactHandling";
import type { CustomerStatus } from "./CustomerMap";
import { claimStoreHandling } from "../services/storesService";
import {
  generateSalesInsight,
  type SalesMaterial,
  type PlaceSalesDetails,
  SALES_PROMPT_VERSION,
  type SalesInsightResult,
} from "../services/geminiSalesService";
import {
  INTRO_CHOICES,
  buildSalesScripts,
  aiPointsText,
  dmSnsName,
  isIntroChosen,
  type IntroChoice,
  type InsightFields,
  type IntroOptions,
  isNotAReason,
  vagueWordsIn,
} from "../lib/salesScriptTemplates";
import { loadMailSignature, onMailSignatureChange } from "../services/mailSignatureStore";

type ScriptMode = "dm" | "email" | "teleapo";

/** 呼び出し元から渡す、お店の連絡先とリンク */
export interface StoreLinksProp {
  phone?: string;
  email?: string;
  websiteUrl?: string;
  gourmetLinks?: StoreLinkItem[];
  snsLinks?: StoreLinkItem[];
  loading?: boolean;
  /** お店の公式サイトに書かれた紹介の文（話のきっかけの材料） */
  siteText?: string;
  /** グルメサイトのお店のページ・検索に出た説明の文 */
  webText?: string;
  /** Google・グルメサイトなどの口コミ（話のきっかけの材料） */
  reviewSources?: ExternalReviewSource[];
}

/** パネルの中で取った連絡先とリンク（開いている間の覚え） */
const linksCache = new Map<string, StoreLinksProp>();

const CONTACT_ICON: Record<ContactKind, typeof Mail> = {
  phone: Phone,
  email: Mail,
  website: Globe,
  instagram: Instagram,
  tiktok: Music2,
  sns: Share2,
  gourmet: Utensils,
};

const SCRIPT_TABS: { id: ScriptMode; label: string; title: string; Icon: typeof Mail }[] = [
  { id: "dm", label: "DM", title: "Instagram DM", Icon: Instagram },
  { id: "email", label: "メール", title: "メール", Icon: Mail },
  { id: "teleapo", label: "テレアポ", title: "テレアポ（5つの流れ）", Icon: PhoneCall },
];

/** コピーボタン。押すと「✓ コピーしました」になり、軽く弾む（2秒で元に戻る）。動きを減らす設定では弾まない */
function CopyButton({ copied, disabled, onCopy }: { copied: boolean; disabled: boolean; onCopy: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!copied || !ref.current) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    // 押したボタンだけを一瞬弾ませる（index.css には transform を書かない決まりのため、ここで動かす）
    ref.current.animate?.(
      [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(0.98)" }, { transform: "scale(1)" }],
      { duration: 280, easing: "ease-out" }
    );
  }, [copied]);
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      onClick={onCopy}
      aria-live="polite"
      className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-control px-4 text-xs font-semibold disabled:opacity-40 motion-safe:transition-transform motion-safe:duration-100 motion-safe:active:scale-[0.97] ${
        copied ? "bg-success text-white" : "bg-main text-on-main"
      }`}
    >
      {!copied && <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "✓ コピーしました" : "コピー"}</span>
    </button>
  );
}

export interface SalesInsightTarget {
  id: string;
  name: string;
  address: string;
  placeId?: string;
}

type AiFields = Pick<IntroOptions, "highlight" | "angle" | "points">;

type CachedInsight = { details: PlaceSalesDetails; insight: SalesInsightResult | null; error?: string };

/** 開いている間の覚え（エラーも含む） */
const insightCache = new Map<string, CachedInsight>();

/** 前の指示で作った文を、開いている間に自動で作り直したお店（1回だけにする） */
const autoRefreshed = new Set<string>();

/** 前の指示で作った文か（選んだ理由・こだわり・取材したいことの書き方が古い） */
function isOldInsight(insight: SalesInsightResult): boolean {
  // claude.ai で調べて取り込んだものは、自動では作り直さない
  return !insight.viaClaude && (insight.promptVersion ?? 1) < SALES_PROMPT_VERSION;
}

/**
 * 作った営業文は、この端末にお店ごとに保存する（開き直しても一瞬で出す。「再分析」を押したときだけ作り直す）。
 * 顧客データ（Firestore）には書かない。古いものから消して、多くても120件・30日まで。
 */
const SAVED_KEY = "gurupo_sales_insight_v1";
const SAVED_MAX = 120;
const SAVED_DAYS = 30;

type SavedEntry = { details: PlaceSalesDetails; insight: SalesInsightResult; savedAt: number };

/** 端末に残すお店の情報は、お店のIDだけにする（Google の店名・住所・評価・口コミ・電話は残さない） */
function slimDetails(d: PlaceSalesDetails | undefined): PlaceSalesDetails {
  return { placeId: d?.placeId, name: "", address: "", types: [], weekdayText: [], reviews: [], attributes: [], photoCount: 0 };
}

function readSaved(): Record<string, SavedEntry> {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    const obj = raw ? (JSON.parse(raw) as unknown) : null;
    if (!obj || typeof obj !== "object") return {};
    const all = obj as Record<string, SavedEntry>;
    // 前に保存したものに Google の評価・口コミなどが入っていたら、その場で消して書き直す（営業文そのものは残す）
    let dirty = false;
    for (const k of Object.keys(all)) {
      const d = all[k]?.details;
      if (d && (d.name || d.address || d.rating !== undefined || d.phone || d.website || (d.reviews?.length ?? 0) > 0 || (d.weekdayText?.length ?? 0) > 0)) {
        all[k] = { ...all[k], details: slimDetails(d) };
        dirty = true;
      }
    }
    if (dirty) localStorage.setItem(SAVED_KEY, JSON.stringify(all));
    return all;
  } catch {
    return {};
  }
}

function loadSavedInsight(key: string): SavedEntry | null {
  const e = readSaved()[key];
  if (!e || !e.insight || !Array.isArray(e.insight.strengths) || !e.insight.slots || typeof e.insight.slots.highlight !== "string") return null;
  if (Date.now() - e.savedAt > SAVED_DAYS * 86_400_000) return null;
  // 前に作った案が「アカウントが見つかること」のようにお店の魅力になっていないときは、空にして書いてもらう
  if (isNotAReason(e.insight.slots.highlight)) {
    return { ...e, insight: { ...e.insight, slots: { ...e.insight.slots, highlight: "" } } };
  }
  return e;
}

function saveInsight(key: string, details: PlaceSalesDetails, insight: SalesInsightResult) {
  try {
    const all = readSaved();
    all[key] = { details: slimDetails(details), insight, savedAt: Date.now() };
    const keys = Object.keys(all).sort((x, y) => all[y].savedAt - all[x].savedAt);
    keys.slice(SAVED_MAX).forEach((k) => delete all[k]);
    localStorage.setItem(SAVED_KEY, JSON.stringify(all));
  } catch {
    // 保存できない端末（容量いっぱい・プライベートモード）でも、開いている間は使える
  }
}



/**
 * もう作ってある営業情報だけを見る（新しくは作らない＝Gemini を呼ばない）。
 * お店の詳しい画面の「話のきっかけ」に使う。パネルと同じ覚え方（cacheKey）で探す。
 */
export function peekSavedSalesInsight(target: SalesInsightTarget): SalesInsightResult | null {
  const key = `v8:${target.placeId || target.id}:${target.name}`;
  return insightCache.get(key)?.insight ?? loadSavedInsight(key)?.insight ?? null;
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }
}

/** お店を知ったきっかけ（A〜C）を選ぶ。選んだものに合わせて営業文の2段落目が変わる（事実と違うことを書かないため） */
function IntroChooser({
  intro,
  aiHighlight,
  onChange,
}: {
  intro: IntroOptions;
  aiHighlight: string;
  onChange: (patch: Partial<IntroOptions>) => void;
}) {
  const vague = vagueWordsIn(intro.highlight || aiHighlight);
  const pill = (on: boolean) =>
    `min-h-[44px] rounded-control border px-3 text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
      on ? "border-main bg-main-soft font-semibold text-main-text" : "border-line bg-surface font-medium text-ink"
    }`;
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-ink">お店を知ったきっかけ</p>
      <div role="radiogroup" aria-label="お店を知ったきっかけ" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {INTRO_CHOICES.map((c) => {
          const on = intro.choice === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange({ choice: c.id as IntroChoice })}
              className={`${pill(on)} flex flex-col items-start justify-center py-1.5 text-left`}
            >
              <span>{c.label}</span>
              <span className={`text-[11px] font-normal ${on ? "text-main-text" : "text-sub"}`}>{c.hint}</span>
            </button>
          );
        })}
      </div>
      {intro.choice === "sns" && (
        <div className="flex flex-wrap gap-2">
          {(["sns", "website"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={intro.snsKind === k} onClick={() => onChange({ snsKind: k })} className={pill(intro.snsKind === k)}>
              {k === "sns" ? "SNSを見た" : "ホームページを見た"}
            </button>
          ))}
        </div>
      )}
      {intro.choice === "word" && (
        <div className="flex flex-wrap gap-2">
          {(["知人", "地元の方", "フォロワーさん"] as const).map((w) => (
            <button key={w} type="button" aria-pressed={intro.wordFrom === w} onClick={() => onChange({ wordFrom: w })} className={pill(intro.wordFrom === w)}>
              {w}から聞いた
            </button>
          ))}
        </div>
      )}
      {intro.choice && (
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-sub">
            このお店を選んだ理由（文に入ります。このお店ならではのことを、自分の言葉に直せます）
          </span>
          <textarea
            rows={3}
            value={intro.highlight}
            placeholder={aiHighlight || "例：ショーケースに並ぶ季節のケーキと、ケーキ店で味わえる本格ランチ"}
            onChange={(e) => onChange({ highlight: e.target.value.replace(/\n/g, "") })}
            className="min-h-[44px] w-full resize-none rounded-control border border-line bg-surface px-3 py-2.5 text-base leading-relaxed text-ink placeholder:text-sub sm:text-sm"
          />
          {!intro.highlight && !aiHighlight && (
            <span className="block text-[11px] font-medium text-warning-text">
              このお店ならではのことを見つけられませんでした。お店の写真やメニューを見て、気になった料理やお店の形を書いてください。
            </span>
          )}
          {isNotAReason(intro.highlight) && (
            <span className="block text-[11px] font-medium text-warning-text">
              アカウントや情報が「ある・見つかる」ことは、お店を選んだ理由になりません。料理の名前・食材・作り方・お店の形など、お店の魅力に直してください。
            </span>
          )}
          {vague.length > 0 && (
            <span className="block text-[11px] font-medium text-warning-text">
              「{vague.join("」「")}」はどのお店にも言える言葉です。料理の名前・食材・作り方・お店の形など、このお店だけのことに直すと伝わります。
            </span>
          )}
        </label>
      )}
    </div>
  );
}

export function SalesInsightPanel({
  target,
  mapsApiKey,
  geminiApiKey,
  salesRepName,
  profile,
  registeredStoreId,
  registeredStoreStatus,
  onHandlingClaimed,
  embedded = false,
  links,
  onCopyUnregistered,
}: {
  target: SalesInsightTarget;
  mapsApiKey: string;
  geminiApiKey: string;
  salesRepName: string;
  /** コピー時に「対応中」を記録するログイン中ユーザー。無ければ記録しない */
  profile?: { uid: string; name: string };
  /** 登録済み顧客の stores ドキュメントID。未登録の候補店では渡さない */
  registeredStoreId?: string;
  /** 登録済み顧客の保存済みステータス。コピー不可のステータスならコピーを止める。未登録では渡さない */
  registeredStoreStatus?: CustomerStatus;
  /** 対応中を記録できた直後に呼ぶ。呼び出し元の画面データを更新してバッジをすぐ出すため */
  onHandlingClaimed?: (storeId: string, handling: HandlingInfo) => void;
  /** 下からの画面の中など、白い面の中に置くとき true（外枠・余白・影を付けない。枠の中に枠を作らないため） */
  embedded?: boolean;
  /** 呼び出し元ですでに取った連絡先とリンク（無ければパネルの中で取る） */
  links?: StoreLinksProp;
  /** 顧客に登録していないお店でコピーしたときに呼ぶ（店舗タブ：「対応中」で顧客に登録する）。1つのお店で1回だけ */
  onCopyUnregistered?: () => void;
}) {
  const [handlingNotice, setHandlingNotice] = useState("");
  const [handlingFailed, setHandlingFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<PlaceSalesDetails | null>(null);
  const [insight, setInsight] = useState<SalesInsightResult | null>(null);
  const [error, setError] = useState("");
  const [scriptTab, setScriptTab] = useState<ScriptMode>("dm");
  const [copiedMode, setCopiedMode] = useState<ScriptMode | null>(null);
  // 「再分析」を押した回数（お店ごと。別のお店に切り替えたら 0 に戻る）
  const [reload, setReload] = useState<{ key: string; n: number }>({ key: "", n: 0 });

  // AI が書くのはお店ごとの部分だけ（名乗りやきっかけは表示のときに入れる）ので、お店ごとに覚える
  const cacheKey = `v8:${target.placeId || target.id}:${target.name}`;
  const reloadNonce = reload.key === cacheKey ? reload.n : 0;
  const reanalyze = () => setReload((r) => ({ key: cacheKey, n: (r.key === cacheKey ? r.n : 0) + 1 }));
  // 連絡先とリンク：呼び出し元が取ったものがあればそれを使い、無ければここで取る
  const [ownLinks, setOwnLinks] = useState<StoreLinksProp | null>(null);
  const linkKey = `${target.placeId || target.id}:${target.name}`;
  // お店を知ったきっかけ（A〜C）。お店ごとに選び直す
  const [signature, setSignature] = useState(loadMailSignature);
  useEffect(() => onMailSignatureChange(() => setSignature(loadMailSignature())), []);
  const [introState, setIntroState] = useState<{ key: string; intro: IntroOptions; ai: AiFields } | null>(null);
  useEffect(() => {
    if (links !== undefined) return;
    const cached = linksCache.get(linkKey);
    if (cached) {
      setOwnLinks(cached);
      return;
    }
    let active = true;
    setOwnLinks({ loading: true });
    void fetchStoreRichDetails({ name: target.name, address: target.address, placeId: target.placeId, apiKey: mapsApiKey })
      .then((res) => {
        const v: StoreLinksProp = {
          phone: res.phone,
          email: res.email,
          websiteUrl: res.websiteUrl,
          gourmetLinks: res.gourmetLinks,
          snsLinks: res.snsLinks,
          siteText: res.siteText,
          webText: res.materialText,
          reviewSources: res.reviewSources,
        };
        linksCache.set(linkKey, v);
        if (active) setOwnLinks(v);
      })
      .catch(() => {
        if (active) setOwnLinks({});
      });
    return () => {
      active = false;
    };
  }, [links, linkKey, target.name, target.address, target.placeId, mapsApiKey]);
  const linkSource = links ?? ownLinks ?? {};
  const linksLoading = Boolean(linkSource.loading);
  // 話のきっかけの材料（公式サイトの文・グルメサイトなどの口コミ・SNS のアカウント）。そろうまで AI は呼ばない
  const linksReady = !linksLoading && (links !== undefined || ownLinks !== null);
  const materialRef = useRef<SalesMaterial>({});
  materialRef.current = {
    siteText: linkSource.siteText,
    webText: linkSource.webText,
    webReviews: (linkSource.reviewSources ?? []).flatMap((rs) =>
      rs.reviews.map((r) => ({ source: rs.source, rating: r.rating, text: r.text }))
    ),
    snsAccounts: (linkSource.snsLinks ?? []).map((l) => `${l.label}: ${l.url}`),
  };
  const contactLinks = buildContactLinks({
    name: target.name,
    address: target.address,
    phone: linkSource.phone || details?.phone,
    email: linkSource.email,
    websiteUrl: linkSource.websiteUrl || details?.website,
    gourmetLinks: linkSource.gourmetLinks,
    snsLinks: linkSource.snsLinks,
  });

  useEffect(() => {
    let cancelled = false;
    // 店舗切替時に前の店舗のWebサイトURLや分析結果が残らないよう即座にリセット
    // 「再分析」のときは、前の文を出したまま作り直す（作り直している間も読める）
    const saved = reloadNonce === 0 ? loadSavedInsight(cacheKey) : null;
    const cached = reloadNonce === 0 ? insightCache.get(cacheKey) ?? (saved ? { details: saved.details, insight: saved.insight } : undefined) : undefined;
    // 前の指示で作った文は、前の文を出したまま自動で1回だけ作り直す（失敗しても何度も呼ばない）
    const autoRefresh = Boolean(cached?.insight && isOldInsight(cached.insight) && !autoRefreshed.has(cacheKey));
    const keepPrevious = reloadNonce > 0 || autoRefresh;
    if (!keepPrevious) {
      setDetails(null);
      setInsight(null);
    }
    setError("");

    if (cached && !autoRefresh) {
      setDetails(cached.details);
      setInsight(cached.insight);
      setError(cached.error ?? "");
      setLoading(false);
      return;
    }
    if (cached && autoRefresh) {
      setDetails(cached.details);
      setInsight(cached.insight);
    }
    // 公式サイト・口コミなどの材料を調べている間は待つ（そろってから1回だけ作る）
    if (!linksReady) {
      setLoading(true);
      return;
    }

    async function run() {
      if (autoRefresh) autoRefreshed.add(cacheKey);
      setLoading(true);
      try {
        const fetchedDetails = await fetchPlaceSalesDetails({
          name: target.name,
          address: target.address,
          placeId: target.placeId,
          apiKey: mapsApiKey,
        });
        if (cancelled) return;
        setDetails(fetchedDetails);

        try {
          const generated = await generateSalesInsight({
            details: fetchedDetails,
            geminiApiKey,
            material: materialRef.current,
          });
          if (cancelled) return;
          setInsight(generated);
          insightCache.set(cacheKey, { details: fetchedDetails, insight: generated });
          saveInsight(cacheKey, fetchedDetails, generated);
        } catch (geminiErr) {
          if (cancelled) return;
          const msg =
            geminiErr instanceof Error
              ? geminiErr.message
              : "強み・営業スクリプトの生成に失敗しました。";
          setError(msg);
          // 作り直しに失敗しても、前にできた文は消さない
          if (!insightCache.get(cacheKey)?.insight) insightCache.set(cacheKey, {
            details: fetchedDetails,
            insight: null,
            error: msg,
          });
        }
      } catch (placeErr) {
        if (cancelled) return;
        if (!keepPrevious) setDetails({
          placeId: target.placeId,
          name: target.name,
          address: target.address,
          types: [],
          weekdayText: [],
          reviews: [],
          attributes: [],
          photoCount: 0,
        });
        setError(
          placeErr instanceof Error
            ? placeErr.message
            : "店舗の詳細情報取得に失敗しました。"
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [cacheKey, target.name, target.address, target.placeId, mapsApiKey, geminiApiKey, reloadNonce, linksReady]);

  // claude.ai で調べた答えを取り込む（この端末のお店ごとの保存にも入れる）
  const importFromClaude = (fields: InsightFields) => {
    const d: PlaceSalesDetails =
      details ?? { placeId: target.placeId, name: target.name, address: target.address, types: [], weekdayText: [], reviews: [], attributes: [], photoCount: 0 };
    const next: SalesInsightResult = { ...fields, promptVersion: SALES_PROMPT_VERSION, viaClaude: true };
    setDetails(d);
    setInsight(next);
    setError("");
    insightCache.set(cacheKey, { details: d, insight: next });
    saveInsight(cacheKey, d, next);
  };

  // AI の案（選んだ理由・取材したいこと・こだわり）
  const ai: AiFields = {
    highlight: insight?.slots.highlight ?? "",
    angle: insight?.slots.angle ?? "",
    points: aiPointsText(insight?.slots),
  };
  const defaultIntro: IntroOptions = {
    choice: details && (details.reviews.length > 0 || details.rating) ? "review" : null,
    snsKind: "sns",
    wordFrom: "知人",
    // AI の案を最初から入れておく（消したら「理由を入れてください」になり、コピーできない）
    ...ai,
  };
  // 作り直して AI の案が変わったら、自分で直していない欄は新しい案に入れかえる
  const intro: IntroOptions =
    introState?.key === linkKey
      ? {
          ...introState.intro,
          highlight: introState.intro.highlight === introState.ai.highlight ? ai.highlight : introState.intro.highlight,
          angle: introState.intro.angle === introState.ai.angle ? ai.angle : introState.intro.angle,
          points: introState.intro.points === introState.ai.points ? ai.points : introState.intro.points,
        }
      : defaultIntro;
  const updateIntro = (patch: Partial<IntroOptions>) =>
    setIntroState({ key: linkKey, intro: { ...intro, ...patch }, ai });
  const scripts = insight
    ? buildSalesScripts({
        snsName: dmSnsName((linkSource.snsLinks ?? []).map((l) => `${l.label} ${l.url}`)),
        slots: { ...insight.slots, highlight: "" },
        intro,
        salesRepName: signature.name?.trim() || salesRepName,
        storeName: target.name,
        address: target.address || details?.address,
        signature,
      })
    : null;

  const copyBlocked =
    registeredStoreStatus !== undefined && !canCopyForStatus(registeredStoreStatus);

  const autoRegistered = useRef(false);
  const handleCopy = async (mode: ScriptMode, text: string) => {
    if (copyBlocked) return;
    setHandlingNotice("");
    setHandlingFailed(false);
    // 登録済み顧客かつログインユーザーが分かるときだけ「対応中」を記録する
    if (registeredStoreId && profile?.uid) {
      try {
        const result = await claimStoreHandling(
          { uid: profile.uid, name: profile.name },
          registeredStoreId
        );
        if (!result.ok && result.reason === "locked") {
          const started = Date.parse(result.handlingStartedAt);
          const mins = Number.isNaN(started)
            ? 0
            : Math.max(0, Math.floor((Date.now() - started) / 60000));
          setHandlingNotice(`${result.handlingName}さんが対応中です（${mins}分前）`);
          return;
        }
        if (result.ok) {
          onHandlingClaimed?.(registeredStoreId, {
            handlingUid: profile.uid,
            handlingName: profile.name,
            handlingStartedAt: result.handlingStartedAt,
          });
        }
      } catch {
        setHandlingFailed(true);
      }
    }
    await copyText(text);
    // 未登録のお店は、コピーしたら「対応中」で顧客に登録する（利用者の依頼。コピーのあとにして、コピーを待たせない）
    if (!registeredStoreId && onCopyUnregistered && !autoRegistered.current) {
      autoRegistered.current = true;
      onCopyUnregistered();
    }
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode((prev) => (prev === mode ? null : prev)), 2000);
  };

  return (
    <section
      aria-label="営業情報パネル"
      className={`gurupo-toast-pop space-y-3 ${
        embedded ? "" : "rounded-card border border-line bg-surface p-4 shadow-card"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-main-text" />
          <h4 className="text-sm font-semibold text-ink">営業情報パネル</h4>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={reanalyze}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-badge border border-line bg-surface px-2.5 text-[11px] font-semibold text-sub active:opacity-80 disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          <span>再分析</span>
        </button>
      </div>

      {/* お店の連絡先とリンク（電話・メール・Instagram・TikTok・公式サイト・グルメサイト） */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-sub">お店の連絡先とリンク</p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {contactLinks.map((l) => {
            const Icon = CONTACT_ICON[l.kind];
            const external = l.href.startsWith("http");
            // Instagram はアカウント名を大きく出す（スマホでも切れないように）。種類と注意書きは下の行に
            const handleFirst = l.kind === "instagram" && Boolean(l.detail);
            const sub = handleFirst ? l.note ?? "Instagram" : l.note;
            return (
              <a
                key={`${l.kind}-${l.href}`}
                href={l.href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex min-h-[44px] min-w-0 items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-xs font-medium text-ink transition-none [-webkit-tap-highlight-color:transparent] active:bg-surface-2"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-main-text" />
                <span className="flex min-w-0 flex-col py-1">
                  <span className="flex min-w-0 items-center gap-1.5">
                    {handleFirst ? (
                      <span className="truncate">{l.detail}</span>
                    ) : (
                      <>
                        <span className="shrink-0">{l.label}</span>
                        {l.detail && <span className="truncate text-sub">{l.detail}</span>}
                      </>
                    )}
                  </span>
                  {sub && <span className="truncate text-[10px] text-sub">{sub}</span>}
                </span>
              </a>
            );
          })}
        </div>
        {linksLoading && <p className="text-[11px] text-sub">メール・SNS・グルメサイトを探しています...</p>}
        {!linksLoading && !contactLinks.some((l) => l.kind === "email") && (
          <p className="text-[11px] text-sub">メールアドレスは見つかりませんでした（公式サイトの問い合わせ欄も確認してください）</p>
        )}
      </div>

      {/* 取得できた評価・属性サマリー */}
      {details && (details.rating || details.attributes.length > 0) && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-sub">
          {details.rating && (
            <span className="inline-flex items-center gap-1 rounded-badge border border-line bg-surface px-2 py-0.5">
              <Star className="h-3 w-3 fill-warning text-warning" />
              <span>
                {details.rating}（{details.userRatingsTotal ?? 0}件）
              </span>
            </span>
          )}
          {details.attributes.slice(0, 4).map((attr) => (
            <span
              key={attr}
              className="rounded-badge border border-line bg-surface px-2 py-0.5"
            >
              {attr}
            </span>
          ))}
        </div>
      )}

      <ClaudeResearchCard
        key={cacheKey}
        storeName={target.name}
        address={target.address}
        links={contactLinks.filter((l) => l.href.startsWith("http") && !/\/search\?|google\.[a-z.]+\/maps/i.test(l.href)).map((l) => l.href)}
        hasInsight={Boolean(insight)}
        onImport={importFromClaude}
      />

      {loading && !insight ? (
        <div role="status" aria-live="polite" className="overflow-hidden rounded-control bg-surface shadow-card">
          <div aria-hidden="true" className="gurupo-brand-band mx-3 mt-3 h-1 rounded-full" />
          <div className="space-y-3 p-4">
            <p className="text-xs text-sub">お店の情報から営業文を作っています...</p>
            <div aria-hidden="true" className="space-y-2">
              <div className="gurupo-skeleton h-3 w-2/5 rounded-full" />
              <div className="gurupo-skeleton h-3 w-full rounded-full" />
              <div className="gurupo-skeleton h-3 w-11/12 rounded-full" />
              <div className="gurupo-skeleton h-3 w-4/5 rounded-full" />
              <div className="gurupo-skeleton h-3 w-3/5 rounded-full" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {error && (
            <div className="flex items-start gap-2 rounded-control bg-error-soft p-3 text-xs font-semibold text-error-text">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {handlingNotice && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-control bg-warning-soft p-3 text-xs font-semibold text-warning-text"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{handlingNotice}</span>
            </div>
          )}
          {handlingFailed && (
            <p className="text-[11px] font-medium text-sub">対応中として記録できませんでした</p>
          )}

          {insight && scripts && (
            <div className="space-y-3">
              {loading && (
                <p role="status" className="flex items-center gap-1.5 text-xs text-sub">
                  <RefreshCw className="h-3 w-3 animate-spin motion-reduce:animate-none" />
                  <span>作り直し中（できるまで前の文を表示）</span>
                </p>
              )}
              {/* 営業スクリプト（DM／メール／テレアポ） */}
              <div className="gurupo-card-stagger overflow-hidden rounded-control bg-surface shadow-card">
                <div aria-hidden="true" className="gurupo-brand-band mx-3 mt-3 h-1 rounded-full" />
                <div className="space-y-3 p-3">
                  <IntroChooser
                    intro={intro}
                    aiHighlight={insight.slots.highlight}
                    onChange={updateIntro}
                  />
                  <div role="tablist" aria-label="営業文の種類" className="relative grid grid-cols-3 rounded-control bg-surface-2 p-1">
                    <span
                      aria-hidden="true"
                      className="gurupo-tab-slider absolute bottom-1 top-1 rounded-badge bg-main"
                      style={{
                        width: "calc((100% - 0.5rem) / 3)",
                        left: `calc(0.25rem + ${SCRIPT_TABS.findIndex((t) => t.id === scriptTab)} * (100% - 0.5rem) / 3)`,
                      }}
                    />
                    {SCRIPT_TABS.map((t) => {
                      const on = scriptTab === t.id;
                      const Icon = t.Icon;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={on}
                          onClick={() => setScriptTab(t.id)}
                          className={`relative z-10 flex min-h-[40px] items-center justify-center gap-1 rounded-badge text-xs transition-none [-webkit-tap-highlight-color:transparent] ${
                            on ? "font-semibold text-on-main" : "font-medium text-sub"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const tab = SCRIPT_TABS.find((t) => t.id === scriptTab) ?? SCRIPT_TABS[0];
                    const body =
                      scriptTab === "dm" ? scripts.dm : scriptTab === "email" ? scripts.emailBody : scripts.teleapo;
                    const copyValue =
                      scriptTab === "email" ? `件名: ${scripts.emailSubject}\n\n${scripts.emailBody}` : body;
                    const chosen = isIntroChosen(intro);
                    return (
                      <div key={scriptTab} className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-ink">{tab.title}</p>
                          <CopyButton
                            copied={copiedMode === scriptTab}
                            disabled={copyBlocked || !chosen}
                            onCopy={() => void handleCopy(scriptTab, copyValue)}
                          />
                        </div>
                        {scriptTab === "email" && (
                          <p className="gurupo-card-stagger border-b border-line pb-2 text-xs font-semibold text-ink">
                            件名：{scripts.emailSubject}
                          </p>
                        )}
                        <div className="space-y-2 bg-surface">
                          {body.split(/\n{2,}/).map((para, i) => (
                            <p
                              key={i}
                              className="gurupo-card-stagger whitespace-pre-wrap text-sm leading-relaxed text-ink"
                              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                        {scriptTab === "email" && !signature.url && !signature.contact && (
                          <p className="text-[11px] font-medium text-sub">署名の URL と連絡先は、メニュータブの「営業文の名乗りと署名」で登録できます</p>
                        )}
                        {!chosen && !copyBlocked && (
                          <p className="text-[11px] font-medium text-sub">
                            {intro.choice ? "このお店を選んだ理由を入れるとコピーできます" : "きっかけを A〜C から選ぶとコピーできます"}
                          </p>
                        )}
                        {copyBlocked && (
                          <p className="text-[11px] font-medium text-sub">
                            このステータスの店はコピーできません（アポ獲得・契約済みなど）
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* 課題点・改善余地（営業文には入れない。営業担当が読むメモ） */}
              {Array.isArray(insight.challenges) && insight.challenges.length > 0 && (
                <div className="gurupo-card-stagger rounded-control bg-warning-soft p-3" style={{ animationDelay: "60ms" }}>
                  <p className="text-xs font-semibold text-warning-text">
                    メモ：お店の課題点・改善ポイント（{insight.challenges.length}件・営業文には入れていません）
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {insight.challenges.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs font-medium text-warning-text">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* このお店を選んだ理由（根拠つき） */}
              {(insight.reasons ?? []).length > 0 && (
                <div className="gurupo-card-stagger rounded-control bg-accent-soft/60 p-3" style={{ animationDelay: "100ms" }}>
                  <p className="text-xs font-semibold text-accent-text">このお店を選んだ理由</p>
                  <ul className="mt-2 space-y-1.5">
                    {(insight.reasons ?? []).map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-ink">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>
                          {r.text}
                          {r.source && (
                            <span className="ml-1.5 inline-block rounded-full bg-surface px-2 py-0.5 align-middle text-[10px] text-accent-text">
                              {r.source}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 強み一覧 */}
              <div className="gurupo-card-stagger rounded-control bg-surface p-3 shadow-card" style={{ animationDelay: "120ms" }}>
                <p className="text-xs font-semibold text-ink">お店の強み（{insight.strengths.length}件）</p>
                {insight.strengths.length === 0 && (
                  <p className="mt-2 text-xs leading-relaxed text-sub">
                    口コミや公式サイトの材料が少なく、強みを見つけられませんでした。お店の写真やメニューを見て、気になったことを「このお店を選んだ理由」に書いてください。
                  </p>
                )}
                <ul className="mt-2 space-y-1.5">
                  {insight.strengths.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs font-medium leading-relaxed text-sub">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-main" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

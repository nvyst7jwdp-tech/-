import React, { useEffect, useState } from "react";
import {
  Sparkles,
  Globe,
  Instagram,
  Copy,
  Check,
  RefreshCw,
  Loader2,
  AlertCircle,
  Star,
  PhoneCall,
  Mail,
} from "lucide-react";
import { fetchPlaceSalesDetails } from "../services/placesService";
import { canCopyForStatus, type HandlingInfo } from "../lib/contactHandling";
import type { CustomerStatus } from "./CustomerMap";
import { claimStoreHandling } from "../services/storesService";
import {
  buildInstagramSearchUrl,
  generateSalesInsight,
  type PlaceSalesDetails,
  type SalesInsightResult,
} from "../services/geminiSalesService";

export interface SalesInsightTarget {
  id: string;
  name: string;
  address: string;
  placeId?: string;
}

const insightCache = new Map<
  string,
  { details: PlaceSalesDetails; insight: SalesInsightResult | null; error?: string }
>();

function normalizeExternalWebsiteUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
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

export function SalesInsightPanel({
  target,
  mapsApiKey,
  geminiApiKey,
  salesRepName,
  profile,
  registeredStoreId,
  registeredStoreStatus,
  onHandlingClaimed,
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
}) {
  const [handlingNotice, setHandlingNotice] = useState("");
  const [handlingFailed, setHandlingFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<PlaceSalesDetails | null>(null);
  const [insight, setInsight] = useState<SalesInsightResult | null>(null);
  const [error, setError] = useState("");
  const [scriptTab, setScriptTab] = useState<"dm" | "email" | "teleapo">("dm");
  const [copiedMode, setCopiedMode] = useState<"dm" | "email" | "teleapo" | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const cacheKey = `v4:${target.placeId || target.id}:${target.name}`;
  const instagramSearchUrl = buildInstagramSearchUrl(target.name, target.address);
  const officialWebsiteUrl = normalizeExternalWebsiteUrl(details?.website);

  useEffect(() => {
    let cancelled = false;
    // 店舗切替時に前の店舗のWebサイトURLや分析結果が残らないよう即座にリセット
    setDetails(null);
    setInsight(null);
    setError("");

    const cached = reloadNonce === 0 ? insightCache.get(cacheKey) : undefined;
    if (cached) {
      setDetails(cached.details);
      setInsight(cached.insight);
      setError(cached.error ?? "");
      setLoading(false);
      return;
    }

    async function run() {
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
            salesRepName,
            geminiApiKey,
          });
          if (cancelled) return;
          setInsight(generated);
          insightCache.set(cacheKey, { details: fetchedDetails, insight: generated });
        } catch (geminiErr) {
          if (cancelled) return;
          const msg =
            geminiErr instanceof Error
              ? geminiErr.message
              : "強み・営業スクリプトの生成に失敗しました。";
          setError(msg);
          insightCache.set(cacheKey, {
            details: fetchedDetails,
            insight: null,
            error: msg,
          });
        }
      } catch (placeErr) {
        if (cancelled) return;
        setDetails({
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
  }, [cacheKey, target.name, target.address, target.placeId, mapsApiKey, geminiApiKey, salesRepName, reloadNonce]);

  const copyBlocked =
    registeredStoreStatus !== undefined && !canCopyForStatus(registeredStoreStatus);

  const handleCopy = async (mode: "dm" | "email" | "teleapo", text: string) => {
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
    setCopiedMode(mode);
    setTimeout(() => setCopiedMode((prev) => (prev === mode ? null : prev)), 2000);
  };

  return (
    <section
      aria-label="営業情報パネル"
      className="gurupo-toast-pop space-y-3 rounded-card border border-line bg-surface p-4 shadow-card"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-main-text" />
          <h4 className="text-sm font-semibold text-ink">営業情報パネル</h4>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => setReloadNonce((n) => n + 1)}
          className="inline-flex min-h-[32px] items-center gap-1 rounded-badge border border-line bg-surface px-2.5 text-[11px] font-semibold text-sub active:opacity-80 disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          <span>再分析</span>
        </button>
      </div>

      {/* 外部公開情報リンク（WebサイトとInstagramを厳密に分離） */}
      <div className="flex flex-wrap gap-2">
        {officialWebsiteUrl && (
          <a
            key={`web-${cacheKey}`}
            href={officialWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-control border-2 border-line-strong bg-surface px-3 text-xs font-semibold text-ink active:opacity-80"
          >
            <Globe className="h-3.5 w-3.5 text-main-text" />
            <span>Webサイトを開く</span>
          </a>
        )}
        <a
          key={`ig-${cacheKey}`}
          href={instagramSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-control border-2 border-line bg-surface px-3 text-xs font-semibold text-ink active:opacity-80"
        >
          <Instagram className="h-3.5 w-3.5 text-main-text" />
          <span>Instagram候補を検索</span>
        </a>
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

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-control border border-line bg-surface py-5 text-xs font-medium text-sub">
          <Loader2 className="h-4 w-4 animate-spin text-main-text" />
          <span>強みと営業スクリプト（DM・メール・テレアポ）を生成中...</span>
        </div>
      ) : (
        <>
          {error && (
            <div className="flex items-start gap-2 rounded-control border border-error/40 bg-error-soft p-3 text-xs font-semibold text-error-text">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {handlingNotice && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-control border border-warning/40 bg-warning-soft p-3 text-xs font-semibold text-warning-text"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{handlingNotice}</span>
            </div>
          )}
          {handlingFailed && (
            <p className="text-[11px] font-medium text-sub">対応中として記録できませんでした</p>
          )}

          {insight && (
            <div className="space-y-3">
              {/* 強み一覧 */}
              <div className="rounded-control border border-line bg-surface p-3">
                <p className="text-xs font-semibold text-ink">
                  抽出された店舗の強み（{insight.strengths.length}件・上限なし）
                </p>
                <ul className="mt-2 space-y-1.5">
                  {insight.strengths.map((s, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs font-medium leading-relaxed text-sub"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-main" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 課題点・改善余地 */}
              {Array.isArray(insight.challenges) && insight.challenges.length > 0 && (
                <div className="rounded-control border border-warning/40 bg-warning-soft/70 p-3">
                  <p className="text-xs font-semibold text-warning-text">
                    店舗の課題点・改善ポイント（{insight.challenges.length}件）
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {insight.challenges.map((c, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs font-medium text-warning-text"
                      >
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-warning" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 3種スクリプト切替タブ */}
              <div className="space-y-2 rounded-control border border-line bg-surface p-3">
                <div className="grid grid-cols-3 gap-1 rounded-control border border-line bg-surface-2 p-1">
                  <button
                    type="button"
                    onClick={() => setScriptTab("dm")}
                    className={`flex min-h-[34px] items-center justify-center gap-1 rounded-badge text-[11px] font-semibold ${
                      scriptTab === "dm"
                        ? "bg-main text-white"
                        : "text-sub"
                    }`}
                  >
                    <Instagram className="h-3 w-3" />
                    <span>DM</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptTab("email")}
                    className={`flex min-h-[34px] items-center justify-center gap-1 rounded-badge text-[11px] font-semibold ${
                      scriptTab === "email"
                        ? "bg-accent text-white"
                        : "text-sub"
                    }`}
                  >
                    <Mail className="h-3 w-3" />
                    <span>メール</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptTab("teleapo")}
                    className={`flex min-h-[34px] items-center justify-center gap-1 rounded-badge text-[11px] font-semibold ${
                      scriptTab === "teleapo"
                        ? "bg-accent text-white"
                        : "text-sub"
                    }`}
                  >
                    <PhoneCall className="h-3 w-3" />
                    <span>テレアポ</span>
                  </button>
                </div>

                {scriptTab === "dm" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-ink">
                        Instagram DM用スクリプト
                      </p>
                      <button
                        type="button"
                        disabled={copyBlocked}
                        onClick={() => void handleCopy("dm", insight.instagramDm)}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-badge px-2.5 text-xs font-semibold text-white disabled:opacity-40 ${
                          copiedMode === "dm" ? "bg-success" : "bg-main"
                        }`}
                      >
                        {copiedMode === "dm" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedMode === "dm" ? "コピー済み" : "コピー"}</span>
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs font-medium leading-relaxed text-sub">
                      {insight.instagramDm}
                    </pre>
                    {copyBlocked && (
                      <p className="text-[11px] font-medium text-sub">
                        このステータスの店はコピーできません（アポ獲得・契約済みなど）
                      </p>
                    )}
                  </div>
                )}

                {scriptTab === "email" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-ink">
                        メール営業用スクリプト
                      </p>
                      <button
                        type="button"
                        disabled={copyBlocked}
                        onClick={() =>
                          void handleCopy(
                            "email",
                            `件名: ${insight.emailSubject}\n\n${insight.emailBody}`
                          )
                        }
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-badge px-2.5 text-xs font-semibold text-white disabled:opacity-40 ${
                          copiedMode === "email" ? "bg-success" : "bg-accent"
                        }`}
                      >
                        {copiedMode === "email" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedMode === "email" ? "コピー済み" : "コピー"}</span>
                      </button>
                    </div>
                    <div className="rounded-badge bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink">
                      件名：{insight.emailSubject}
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs font-medium leading-relaxed text-sub">
                      {insight.emailBody}
                    </pre>
                    {copyBlocked && (
                      <p className="text-[11px] font-medium text-sub">
                        このステータスの店はコピーできません（アポ獲得・契約済みなど）
                      </p>
                    )}
                  </div>
                )}

                {scriptTab === "teleapo" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-ink">
                        テレアポ用スクリプト
                      </p>
                      <button
                        type="button"
                        disabled={copyBlocked}
                        onClick={() => void handleCopy("teleapo", insight.teleapoScript)}
                        className={`inline-flex min-h-[32px] items-center gap-1 rounded-badge px-2.5 text-xs font-semibold text-white disabled:opacity-40 ${
                          copiedMode === "teleapo" ? "bg-success" : "bg-accent"
                        }`}
                      >
                        {copiedMode === "teleapo" ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedMode === "teleapo" ? "コピー済み" : "コピー"}</span>
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-xs font-medium leading-relaxed text-sub">
                      {insight.teleapoScript}
                    </pre>
                    {copyBlocked && (
                      <p className="text-[11px] font-medium text-sub">
                        このステータスの店はコピーできません（アポ獲得・契約済みなど）
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

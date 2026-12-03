import {
  buildModelGenerationConfig,
  getPrioritizedGeminiModels,
  isQuotaOrRateLimit,
  isUsableDiscoveredModel,
  markModelQuotaExhausted,
} from "../lib/geminiFailover";
const CALL_TIMEOUT_MS = 60_000; // 1回のAI呼び出しの上限

export interface PlaceSalesDetails {
  placeId?: string;
  name: string;
  address: string;
  website?: string;
  phone?: string;
  rating?: number;
  userRatingsTotal?: number;
  priceLevel?: number;
  types: string[];
  weekdayText: string[];
  reviews: { authorName: string; rating: number; text: string }[];
  attributes: string[];
  photoCount: number;
  editorialSummary?: string;
}

export interface SalesInsightResult {
  strengths: string[];
  challenges: string[];
  instagramDm: string;
  emailSubject: string;
  emailBody: string;
  teleapoScript: string;
}

function priceLevelLabel(level?: number): string {
  switch (level) {
    case 0:
      return "無料〜非常に手頃";
    case 1:
      return "リーズナブル（¥）";
    case 2:
      return "標準価格帯（¥¥）";
    case 3:
      return "やや高価格帯（¥¥¥）";
    case 4:
      return "高級・ハイエンド（¥¥¥¥）";
    default:
      return "不明";
  }
}

export function buildInstagramSearchUrl(storeName: string, address: string): string {
  const areaMatch = address.match(
    /(?:東京都|北海道|(?:京都|大阪)府|.{2,3}県)?([^\s\d丁目番地号]+?[市区町村郡])/
  );
  const area = areaMatch?.[1] ?? address.split(/[\s,、]/)[0] ?? "";
  const query = [storeName.trim(), area.trim(), "Instagram"].filter(Boolean).join(" ");
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

export async function generateSalesInsight(params: {
  details: PlaceSalesDetails;
  salesRepName: string;
  geminiApiKey: string;
}): Promise<SalesInsightResult> {
  const { details, salesRepName, geminiApiKey } = params;
  const key = geminiApiKey.trim();
  if (!key) {
    throw new Error(
      "Gemini APIキー（VITE_GEMINI_API_KEY）が未設定です。Vercelの環境変数に設定してください。"
    );
  }

  const reviewText =
    details.reviews.length > 0
      ? details.reviews
          .slice(0, 5)
          .map((r, i) => `口コミ${i + 1}(★${r.rating}): ${r.text.slice(0, 240)}`)
          .join("\n")
      : "口コミ本文なし";

  const prompt = `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業アシスタントです。
以下の公開情報（口コミ・評価・営業時間・属性・Webサイト等）を丁寧にリサーチ・分析した上で、店舗の強み（上限なし・見つかる分だけすべて）と課題点（改善余地や機会損失）を抽出し、一軒一軒に合わせて丁寧に作り込んだ営業スクリプト3種類（Instagram DM用・メール用・テレアポ用）を作成してください。

【店舗情報】
- 店名: ${details.name}
- 住所: ${details.address || "不明"}
- Webサイト: ${details.website || "なし"}
- 評価: ${details.rating ? `★${details.rating}（${details.userRatingsTotal ?? 0}件）` : "不明"}
- 価格帯: ${priceLevelLabel(details.priceLevel)}
- 属性・特徴: ${details.attributes.length > 0 ? details.attributes.join("、") : "特記なし"}
- 営業時間: ${details.weekdayText.length > 0 ? details.weekdayText.join(" / ") : "不明"}
- 掲載写真数: ${details.photoCount}件
- 口コミ抜粋:
${reviewText}

【営業担当者名】
${salesRepName || "ぐるポ営業担当"}

【ルール（一軒一軒リサーチした丁寧で厚みのある文面）】
1. strengths（個数上限なし・ある分だけすべて）：口コミ・Webサイト・営業時間・価格帯・属性・写真点数などから見つかった強みを漏れなくすべて抽出する（5個以上あっても削らずすべて記載）。
2. challenges（1〜4個・課題点がある場合）：口コミの指摘、Web/SNS発信の不足、予約・キャッシュレス・テイクアウト等の機会損失、集客上の伸びしろなど、提案につながる課題点を具体的に記載する（特に見当たらなければ空配列または軽微な伸びしろを記載）。
3. instagramDm（Instagram DM用・300〜420文字程度の丁寧な長め文面）：
   - お店の特徴・看板メニュー・口コミでの評価ポイントや課題意識に触れ、「しっかりお店を調べてご連絡した」ことが伝わる丁寧で礼儀正しい導入にする。
   - グルメSNS「ぐるポ」が星評価競争ではなく「来店確認つき投稿」でお店のこだわりやファンを増やせる点、掲載のみ0円プランや無料取材のメリットを丁寧に説明し、無理のない返信・掲載イメージ送付の打診で結ぶ。
4. emailSubject / emailBody（メール営業用・400〜550文字程度の丁寧なビジネスメール）：
   - 件名は店名と具体的な提案価値が伝わる件名にする。
   - 本文は①丁寧な挨拶とお店への具体的なリサーチ感想（強み・口コミへの言及）、②お店の課題やさらなる集客への提案（ぐるポの仕組み・来店確認つきSNS・掲載のみ0円〜／取材サポート）、③「ご多忙の折恐れ入りますが、数分お時間をいただけますと幸いです」という丁寧な日程打診＋担当者署名。
5. teleapoScript（テレアポ用・丁寧で自然な話し言葉のフルスクリプト）：
   - 電話口でそのまま読み上げても自然で礼儀正しく、一軒一軒調べた熱意が伝わる会話構成にする。
   - 「①挨拶・名乗りと忙しい時間帯への配慮」「②リサーチに基づく具体的な褒め・強みへの言及」「③課題に寄り添ったぐるポのご提案（掲載0円〜・来店体験ベース）」「④切り返し一言＆アポ日程のご相談」をそれぞれ丁寧な文章で記載する。

必ず以下のJSON形式のみで出力してください:
{
  "strengths": ["強み1", "強み2", "強み3", "強み4", "強み5", "強み6"],
  "challenges": ["課題点1", "課題点2"],
  "instagramDm": "丁寧で具体的なInstagram DM文面",
  "emailSubject": "具体的な件名",
  "emailBody": "丁寧で具体的なメール本文",
  "teleapoScript": "丁寧で自然なテレアポスクリプト"
}`;

  type GeminiResp = {
    error?: { code?: number; status?: string; message?: string };
    candidates?: {
      content?: { parts?: { text?: string }[] };
    }[];
  };


  function isTransientError(status: number, message?: string): boolean {
    if (status === 429 || status === 503 || status === 500) return true;
    const m = (message || "").toLowerCase();
    return (
      m.includes("high demand") ||
      m.includes("overloaded") ||
      m.includes("temporarily") ||
      m.includes("try again") ||
      m.includes("rate limit")
    );
  }

  async function callGenerateContent(
    modelName: string
  ): Promise<{ ok: boolean; status: number; data: GeminiResp }> {
    const cleanModel = modelName.replace(/^models\//, "");
    // 応答が返らないまま固まらないよう、1回の呼び出しに上限を付ける
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CALL_TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          cleanModel
        )}:generateContent?key=${encodeURIComponent(key)}`,
        {
          signal: ctrl.signal,
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: buildModelGenerationConfig(cleanModel, {
              temperature: 0.4,
              responseMimeType: "application/json",
            }),
          }),
        }
      );
      // 本文の読み取り完了までタイマーを有効にする。HTML が返っても例外にしない
      const text = await res.text();
      let data: GeminiResp = {};
      try {
        data = text ? (JSON.parse(text) as GeminiResp) : {};
      } catch {
        data = { error: { message: "AIの応答を読み取れませんでした。" } };
      }
      return { ok: res.ok, status: res.status, data };
    } catch (e) {
      const aborted = e instanceof DOMException && e.name === "AbortError";
      return {
        ok: false,
        status: aborted ? 408 : 500,
        data: { error: { message: aborted ? "AIの応答がタイムアウトしました。" : "Gemini API呼び出しに失敗しました。" } },
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function rankFallbackModel(name: string): number {
    const n = name.toLowerCase();
    if (n.includes("gemini-3") && n.includes("flash")) return 1;
    if (n.includes("flash-latest") || n.includes("flash-lite")) return 2;
    if (n.includes("gemini-3") && n.includes("pro")) return 3;
    if (n.includes("pro-latest")) return 4;
    if (n.includes("gemini-2.5") || n.includes("gemini-2.0")) return 8;
    if (n.includes("flash")) return 5;
    return 9;
  }

  let json: GeminiResp = {};
  let succeeded = false;
  let sawTransient = false;
  const errors: string[] = [];

  const poolModels = getPrioritizedGeminiModels();
  for (const m of poolModels) {
    const attempt = await callGenerateContent(m);
    if (attempt.ok) {
      json = attempt.data;
      succeeded = true;
      break;
    }
    const msg = attempt.data.error?.message || "失敗";
    if (isQuotaOrRateLimit(attempt.status, msg)) {
      markModelQuotaExhausted(m);
    }
    if (isTransientError(attempt.status, msg)) {
      sawTransient = true;
    }
    errors.push(`${m}: ${msg}`);
  }

  if (!succeeded) {
    try {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
        { signal: AbortSignal.timeout(20_000) }
      );
      if (listRes.ok) {
        let listJson: { models?: { name?: string; supportedGenerationMethods?: string[] }[] } = {};
        try {
          const listText = await listRes.text();
          listJson = listText ? (JSON.parse(listText) as typeof listJson) : {};
        } catch {
          listJson = {};
        }
        const candidates = (listJson.models ?? [])
          .filter(
            (m) =>
              m.name &&
              m.supportedGenerationMethods?.includes("generateContent") &&
              isUsableDiscoveredModel(m.name)
          )
          .map((m) => (m.name as string).replace(/^models\//, ""))
          .filter((m) => !poolModels.includes(m))
          .sort((a, b) => rankFallbackModel(a) - rankFallbackModel(b));

        for (const candidateModel of candidates.slice(0, 6)) {
          const retry = await callGenerateContent(candidateModel);
          if (retry.ok) {
            json = retry.data;
            succeeded = true;
            break;
          }
          const msg = retry.data.error?.message || "失敗";
          if (isTransientError(retry.status, msg)) {
            sawTransient = true;
          }
          errors.push(`${candidateModel}: ${msg}`);
        }
      }
    } catch {
      // モデル一覧取得失敗時はそのままエラー処理へ
    }
  }

  if (!succeeded) {
    if (sawTransient) {
      throw new Error(
        "AIサーバーが一時的に混雑しています。10秒ほど待ってから「再分析」を押してください。"
      );
    }
    throw new Error(errors[0] || "Gemini API での分析に失敗しました。");
  }

  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed: Partial<SalesInsightResult>;
  try {
    parsed = JSON.parse(cleaned) as Partial<SalesInsightResult>;
  } catch {
    throw new Error("分析結果の解析に失敗しました。もう一度お試しください。");
  }

  const strengths = Array.isArray(parsed.strengths)
    ? parsed.strengths.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const challenges = Array.isArray(parsed.challenges)
    ? parsed.challenges.map((c) => String(c).trim()).filter(Boolean)
    : [];

  if (
    strengths.length === 0 ||
    !parsed.instagramDm ||
    !parsed.emailSubject ||
    !parsed.emailBody ||
    !parsed.teleapoScript
  ) {
    throw new Error("十分な分析結果を取得できませんでした。再分析をお試しください。");
  }

  return {
    strengths,
    challenges,
    instagramDm: String(parsed.instagramDm).trim(),
    emailSubject: String(parsed.emailSubject).trim(),
    emailBody: String(parsed.emailBody).trim(),
    teleapoScript: String(parsed.teleapoScript).trim(),
  };
}

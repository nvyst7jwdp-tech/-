import {
  buildModelGenerationConfig,
  getPrioritizedGeminiModels,
  isQuotaOrRateLimit,
  isUsableDiscoveredModel,
  markModelQuotaExhausted,
} from "../lib/geminiFailover";
import {
  TRIGGER_SOURCE_LABEL,
  availableTriggerSources,
  buildSalesScripts,
  checkTrigger,
  limitSentences,
  type ScriptSlots,
} from "../lib/salesScriptTemplates";
// 1回のAI呼び出しの上限。混んでいるモデルは長く待たずに次のモデルへ回す（短い文だけを書かせるので15秒で足りる）
const CALL_TIMEOUT_MS = 15_000;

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
  /** お店の Instagram の投稿の数（今は取っていない。取れるようになったら入れる） */
  instagramPostCount?: number;
}

export interface SalesInsightResult {
  strengths: string[];
  /** 悪いところ・改善点。営業文には入れず、黄色いメモ欄にだけ出す */
  challenges: string[];
  /** AI が書いた3カ所（きっかけ・いいところ・担当者名） */
  slots: ScriptSlots;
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

  const summaryText = details.editorialSummary?.trim() || "なし";
  const sources = availableTriggerSources(details);
  const sourceText =
    sources.length > 0
      ? sources.map((src) => `- ${TRIGGER_SOURCE_LABEL[src]}`).join("\n")
      : "- なし（情報源に触れず「お店のことを知り」のように書く）";

  const prompt = `あなたは飲食店向けグルメSNS「ぐるポ」の営業アシスタントです。
営業文（DM・メール・テレアポ）はアプリ側の決まったひな形で作ります。あなたが書くのは、ひな形に入れる3カ所（きっかけ・いいところ・担当者名）と、営業担当が読むメモ（強み・課題点）だけです。

【店舗情報】
- 店名: ${details.name}
- 住所: ${details.address || "不明"}
- 評価: ${details.rating ? `★${details.rating}（${details.userRatingsTotal ?? 0}件）` : "不明"}
- 価格帯: ${priceLevelLabel(details.priceLevel)}
- 属性・特徴: ${details.attributes.length > 0 ? details.attributes.join("、") : "特記なし"}
- 営業時間: ${details.weekdayText.length > 0 ? details.weekdayText.join(" / ") : "不明"}
- お店の紹介文: ${summaryText}
- 口コミ抜粋:
${reviewText}

【このお店のデータにある情報源（きっかけに使えるのはこれだけ）】
${sourceText}

【書くもの】
1. trigger（きっかけ）：「〇〇、ご連絡しました」の〇〇に入る短い言い方。例「Googleマップの口コミで炭火焼きが評判だと拝見し」。
   - 上の「データにある情報源」の中から、一番具体的に書けるものを1つだけ選んで書く。
   - データにない情報源は使わない（例：Instagramの投稿が無いのに「Instagramで拝見し」と書かない）。
   - 口コミを使うときは、そのまま引用せず要点だけを書く（かぎかっこで抜き出さない）。
   - goodPoints（いいところ）と同じ内容にしない。きっかけで触れた料理や点は、いいところでは書かない。
   - 最後に「、」や「。」は付けない。
   - sourceType に、選んだ情報源を "instagram" / "review" / "photo" / "none" のどれかで書く。
2. goodPoints（いいところ）：お店のいいところを、です・ます調で1〜2文。きっかけと内容を重ねない。必ず上の口コミ・紹介文に書かれている内容だけを書く。書かれていない料理名・人数・歴史・こだわりは作らない。悪いところ・改善点・課題は絶対に書かない。
3. contactName（担当者名）：口コミや紹介文に名前が出ているお店の人（例「店主の田中」）。出ていなければ空文字にする（推測で名前を作らない）。
4. strengths（強み）：口コミ・紹介文・属性・営業時間・価格帯から分かる強みをすべて。営業担当が読むメモ用。
5. challenges（課題点）：口コミの指摘や集客の伸びしろなど 0〜4個。営業担当が読むメモ用で、営業文には入れない。

必ず次の JSON だけを出力してください:
{
  "trigger": "きっかけ",
  "sourceType": "review",
  "goodPoints": "いいところ（2文まで）",
  "contactName": "",
  "strengths": ["強み1", "強み2"],
  "challenges": ["課題点1"]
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
        { signal: AbortSignal.timeout(10_000) }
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

  let parsed: { trigger?: unknown; sourceType?: unknown; goodPoints?: unknown; contactName?: unknown; strengths?: unknown; challenges?: unknown };
  try {
    parsed = JSON.parse(cleaned) as typeof parsed;
  } catch {
    throw new Error("分析結果の解析に失敗しました。もう一度お試しください。");
  }

  const strengths = Array.isArray(parsed.strengths)
    ? parsed.strengths.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const challenges = Array.isArray(parsed.challenges)
    ? parsed.challenges.map((c) => String(c).trim()).filter(Boolean)
    : [];
  const slots = {
    trigger: checkTrigger(
      typeof parsed.trigger === "string" ? parsed.trigger : "",
      typeof parsed.sourceType === "string" ? parsed.sourceType : "",
      details
    ),
    goodPoints: limitSentences(typeof parsed.goodPoints === "string" ? parsed.goodPoints : ""),
    contactName: typeof parsed.contactName === "string" ? parsed.contactName : "",
  };

  if (!slots.goodPoints) {
    throw new Error("十分な分析結果を取得できませんでした。再分析をお試しください。");
  }

  const scripts = buildSalesScripts(slots, salesRepName, details.name);
  return {
    strengths,
    challenges,
    slots,
    instagramDm: scripts.dm,
    emailSubject: scripts.emailSubject,
    emailBody: scripts.emailBody,
    teleapoScript: scripts.teleapo,
  };
}

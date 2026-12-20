import {
  buildModelGenerationConfig,
  getPrioritizedGeminiModels,
  isQuotaOrRateLimit,
  isUsableDiscoveredModel,
  markModelQuotaExhausted,
} from "../lib/geminiFailover";
import { limitSentences, parseAiJson, tidyAngle, aiHighlight, tidyPoints, tidyPointsText, type ScriptSlots } from "../lib/salesScriptTemplates";
import { ensureOnline } from "../lib/network";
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

/** 話のきっかけを具体的に書くための材料（Google 以外の口コミ・公式サイトの文・SNS のアカウント） */
export interface SalesMaterial {
  siteText?: string;
  /** グルメサイトのお店のページ・検索に出た説明の文（出どころの名前つき） */
  webText?: string;
  webReviews?: { source: string; rating?: string; text: string }[];
  snsAccounts?: string[];
}

/** このお店を選んだ理由の1つと、その根拠がどこに書かれていたか */
export interface SalesReason {
  text: string;
  source: string;
}

/** いまの指示の版。選んだ理由・こだわり・取材したいことの書き方を変えたら1つ上げる */
export const SALES_PROMPT_VERSION = 3;

export interface SalesInsightResult {
  /** このお店を選んだ理由（根拠つき、2〜3個）。古い保存分には無い */
  reasons?: SalesReason[];
  strengths: string[];
  /** 悪いところ・改善点。営業文には入れず、黄色いメモ欄にだけ出す */
  challenges: string[];
  /** どの指示で作ったか。古い指示で作った保存は、開いたときに自動で作り直す */
  promptVersion?: number;
  /** AI が書いた3カ所（魅力に感じたところ・いいところ・担当者名）。文はパネルで、選んだきっかけと合わせて組み立てる */
  slots: ScriptSlots;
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
  geminiApiKey: string;
  material?: SalesMaterial;
}): Promise<SalesInsightResult> {
  ensureOnline();
  const { details, geminiApiKey, material = {} } = params;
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

  // Google 以外の口コミ（食べログ・ホットペッパーなど）。Google の口コミと同じ文は除く
  const googleTexts = new Set(details.reviews.map((r) => r.text.slice(0, 60)));
  const webReviewText =
    (material.webReviews ?? [])
      .filter((r) => r.text.trim() && !googleTexts.has(r.text.slice(0, 60)))
      .slice(0, 12)
      .map((r) => `[${r.source}${r.rating ? ` ★${r.rating}` : ""}] ${r.text.slice(0, 200)}`)
      .join("\n") || "なし";
  const siteText = material.siteText?.trim().slice(0, 1500) || "なし";
  const webText = material.webText?.trim().slice(0, 2600) || "なし";
  const snsText = (material.snsAccounts ?? []).slice(0, 6).join(" / ") || "なし";

  const prompt = `あなたは飲食店向けグルメSNS「ぐるポ」の営業アシスタントです。
営業文（DM・メール・テレアポ）はアプリ側の決まったひな形で作ります。お店を知ったきっかけは営業担当が自分で選びます。あなたが書くのは、ひな形に入れる所（このお店を選んだ理由・お店のこだわりの文・取材したいこと・いいところ・担当者名）と、営業担当が読むメモ（強み・課題点）だけです。

【店舗情報】
- 店名: ${details.name}
- 住所: ${details.address || "不明"}
- 評価: ${details.rating ? `★${details.rating}（${details.userRatingsTotal ?? 0}件）` : "不明"}
- 価格帯: ${priceLevelLabel(details.priceLevel)}
- 属性・特徴: ${details.attributes.length > 0 ? details.attributes.join("、") : "特記なし"}
- 営業時間: ${details.weekdayText.length > 0 ? details.weekdayText.join(" / ") : "不明"}
- お店の紹介文: ${summaryText}
- Google の口コミ:
${reviewText}
- グルメサイトなどの口コミ:
${webReviewText}
- お店の公式サイトに書かれていること:
${siteText}
- グルメサイトのお店のページ・検索に出た説明（[ ] の中が出どころ。別のお店の話が混じっていたら使わない）:
${webText}
- お店の SNS アカウント: ${snsText}

【書くもの】
1. highlight（このお店を選んだ理由）：営業文の「〇〇を拝見し、」の〇〇に入る、名詞で終わる言い方（25〜50文字）。
   - 読んだお店の人が「うちのことをちゃんと見て、わざわざ選んでくれた」と分かるものにする。ほかのお店には当てはまらない、このお店ならではのことを書く。
   - 上の材料に実際に出てくる固有のことばを必ず2つ以上入れる：料理やメニューの名前・食材や産地・作り方や道具・数（種類・席数・年数など、材料に書いてある数だけ）・お店の形や場所（〇〇駅前・古民家・カウンターだけ など）・店主や職人のこと。
   - 2つをつなげて、何がどうすごいのかが分かる1つの言い方にする（「AとB」だけでなく「Aで作るB」「Aなのに B もある」のように関係が見えると良い）。
   - 口コミだけでなく、公式サイトに書かれていることも使う。いくつもの口コミで同じことが褒められていれば、それを優先する。
   - 次のような、どのお店にも言える言葉は使わない：美味しい・おいしい・絶品・本格的・こだわりの・種類豊富・品数が多い・満足感・ボリューム・コスパ・素敵な雰囲気・おしゃれ・居心地の良さ・丁寧な接客・〜並み・〜顔負け・〜に負けない。
   - 書いたあと、店名を伏せて読んでも「あのお店のことだ」と分かるかを確かめる。同じ地域の同じジャンルのお店にも言えてしまうなら、材料からもっと固有のことを探して書き直す。
   - お店の魅力（料理・食材・作り方・お店の形・お店の人）だけを書く。次のことは理由にしない：SNS のアカウントやホームページ・口コミが「ある」「見つかる」こと、アカウントの名前、営業時間・定休日・電話番号・住所そのもの、情報が少ないこと。「お店の SNS アカウント」の欄は、理由の材料に使わない。
   - 材料にお店ならではのことが1つも書かれていないときは、無理に作らず highlight を空文字 "" にする（営業担当が自分で書く）。
   - 口コミをそのまま引用しない（かぎかっこで抜き出さない）。最後に「。」「です」「が魅力」は付けない。
   - 形の見本（中身はまねしない。〔 〕には材料に書かれた、このお店だけのことばが入る）：「〔産地〕の〔食材〕を〔作り方〕で仕上げる〔料理名〕と、〔お店の形〕」「〔数〕種類並ぶ〔料理名〕と、〔店主のこと〕」
2. goodPoints（いいところ）：電話で話す、お店のいいところを、です・ます調で1〜2文。highlight と同じ内容は避ける。必ず上の口コミ・紹介文に書かれている内容だけを書く。書かれていない料理名・人数・歴史・こだわりは作らない。悪いところ・改善点・課題は絶対に書かない。
3. contactName（担当者名）：口コミや紹介文に名前が出ているお店の人（例「店主の田中」）。出ていなければ空文字にする（推測で名前を作らない）。
4. strengths（強み）：口コミ・紹介文・属性・営業時間・価格帯から分かる強みをすべて。営業担当が読むメモ用。
5. challenges（課題点）：口コミの指摘や集客の伸びしろなど 0〜4個。営業担当が読むメモ用で、営業文には入れない。
6. reasons（このお店を選んだ理由の根拠）：営業担当が「なぜこのお店なのか」を話せるよう、具体的な理由を2〜3個。
   - 1つずつ text（30〜60文字、です・ます調でなくてよい、具体的な料理名・数・特徴を入れる）と source（根拠が書かれていた所：「Google口コミ」「食べログ」「ホットペッパー」「公式サイト」「Instagram」など、上の材料に実際にあるものだけ）を書く。
   - 上の材料に書かれていないことは書かない。同じ内容を2回書かない。
7. angle（取材したいこと）：DM の「〇〇を取材したく、ご連絡いたしました。」の〇〇に入る、名詞で終わる言い方（25〜50文字）。
   - 短すぎると、どのお店にも送っている文に見えて不信感を持たれる。このお店のどこに興味を持ち、取材で何を聞きたい・撮りたいのかが、読んだお店の人に具体的に伝わるようにする。
   - 材料に出てくる料理名・食材・作り方・お店の形などを1〜2つ入れ、聞きたいこと（仕込みの工夫・作り方・始めたきっかけ・お店の人の思い・器や盛り付け など）とつなげる。
   - 「ケーキのこだわり」「料理のこだわり」のような、短くて何にでも言える言い方は書かない。
   - 上の口コミ・公式サイト・紹介文・属性に書かれていることだけで作る。書かれていないことは作らない。書けなければ空文字にする。
   - 最後に「を取材」「。」「です」は付けない。
   - 形の見本（中身はまねしない。〔 〕には材料に書かれた、このお店だけのことばが入る）：「〔料理名〕を〔作り方〕で仕上げるまでの仕込みと、〔お店の形〕にした思い」「〔食材〕を使った〔料理名〕が生まれたきっかけや、〔もう1つの料理〕との組み合わせ」
8. pointsText（お店のこだわりの文）：DM の2段落目、「貴店のアカウントを拝見し、ご連絡しました！」のようなきっかけの1行のすぐ後に入る、お店のこだわりを紹介する自然な文章。です・ます調で2〜4文、120〜250文字。
   - 箇条書きにしない。改行しない。メニュー名をただ並べない。何がどう良いのか、どこに惹かれたのかが伝わる、お店の人に話しかけるような文にする。
   - 情報源の名前（「公式サイト」「Googleの口コミ」「食べログ」など、上の材料に実際に文章があるものだけ）は、1つの情報源につき1回だけ出す。同じ情報源のことは1つの文にまとめ、別の情報源は「また、〜の口コミでも」のようにつなぐ。
   - 料理名・食材・産地・作り方・器・数・お店の形・お店の人の工夫など、材料に書かれている具体的なことを3つ以上入れる。highlight と同じ言い方はくり返さない。
   - 「美味しい」「種類豊富」「満足感」「こだわりの食材」「雰囲気の良い店内」「〜並み」のような、どのお店にも言える言葉は使わない。
   - 口コミをそのまま引用しない（かぎかっこで抜き出さない）。悪いところ・改善点・課題・値段への不満・金額は書かない。材料に書かれていないことは作らない。
   - この文のすぐ後にアプリが「どれも{店名}様ならではのこだわりが感じられ、とても印象的でした。」と続けるので、「印象的でした」「素敵だと思いました」のような締めくくりと店名は書かない。
   - 形の見本（中身はまねしない）：「公式サイトでは、〔料理名〕を〔作り方〕で仕上げていることや、〔もう1つの料理〕まで一つのお店で味わえることを拝見しました。また、Googleの口コミでも、〔お店の形・様子〕が多くの方に喜ばれているのが伝わってきました。」
   - 書けるだけの材料がなければ空文字にする。

必ず次の JSON だけを出力してください:
{
  "highlight": "このお店を選んだ理由",
  "angle": "取材したいこと",
  "pointsText": "お店のこだわりの文",
  "goodPoints": "いいところ（2文まで）",
  "contactName": "",
  "strengths": ["強み1", "強み2"],
  "challenges": ["課題点1"],
  "reasons": [{ "text": "理由", "source": "Google口コミ" }]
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
  // 前後に説明の文や ``` が付いていても、JSON の部分だけを取り出して読む
  const parsed = parseAiJson(rawText) as {
    highlight?: unknown; angle?: unknown; points?: unknown; pointsText?: unknown; goodPoints?: unknown; contactName?: unknown; strengths?: unknown; challenges?: unknown; reasons?: unknown;
  } | null;
  if (!parsed) {
    throw new Error("分析結果の解析に失敗しました。もう一度お試しください。");
  }

  const strengths = Array.isArray(parsed.strengths)
    ? parsed.strengths.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const challenges = Array.isArray(parsed.challenges)
    ? parsed.challenges.map((c) => String(c).trim()).filter(Boolean)
    : [];
  const slots: ScriptSlots = {
    highlight: aiHighlight(typeof parsed.highlight === "string" ? parsed.highlight : ""),
    angle: tidyAngle(typeof parsed.angle === "string" ? parsed.angle : ""),
    points: tidyPoints(parsed.points),
    pointsText: tidyPointsText(typeof parsed.pointsText === "string" ? parsed.pointsText : ""),
    goodPoints: limitSentences(typeof parsed.goodPoints === "string" ? parsed.goodPoints : ""),
    contactName: typeof parsed.contactName === "string" ? parsed.contactName : "",
  };

  const reasons: SalesReason[] = Array.isArray(parsed.reasons)
    ? parsed.reasons
        .map((r) => {
          const o = (r && typeof r === "object" ? r : {}) as { text?: unknown; source?: unknown };
          return { text: String(o.text ?? "").trim(), source: String(o.source ?? "").trim() };
        })
        .filter((r) => r.text)
        .slice(0, 3)
    : [];

  // 口コミや公式サイトの材料が少ないお店では、理由も強みも空で返ることがある。そのときも止めない
  // （営業文のひな形は出せる。「選んだ理由」は営業担当が自分で書く。画面の欄の下に案内が出る）

  return { strengths, challenges, slots, reasons, promptVersion: SALES_PROMPT_VERSION };
}

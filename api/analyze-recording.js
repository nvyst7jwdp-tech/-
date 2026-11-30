const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransient(status, msg) {
  if (status === 429 || status === 503 || status === 500) return true;
  const m = String(msg || "").toLowerCase();
  return m.includes("high demand") || m.includes("overloaded") || m.includes("try again");
}

const REQUIRED_TASKS = [
  "オーナー様への感謝メッセージを伝える",
  "商材を獲得した場合、各商材に必要な準備物のご案内をする",
];

function ensureRequiredTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks.map((x) => String(x).trim()).filter(Boolean) : [];
  const result = [...list];
  for (let i = REQUIRED_TASKS.length - 1; i >= 0; i--) {
    const req = REQUIRED_TASKS[i];
    const hasSimilar = result.some((t) =>
      i === 0 ? /感謝|お礼/.test(t) : /準備物|必要書類|必要物/.test(t)
    );
    if (!hasSimilar) {
      result.unshift(req);
    }
  }
  return result;
}

async function analyzeBufferWithGemini({
  audioParts,
  title,
  storeName,
  speakerName,
  recordingType,
  durationSec,
  geminiApiKey,
}) {
  const key = String(geminiApiKey || "").trim();
  if (!key) {
    throw new Error("Vercel環境変数（VITE_GEMINI_API_KEY または GEMINI_API_KEY）が未設定です。");
  }

  const cleanParts = audioParts.map((pt) => ({
    inlineData: {
      mimeType: String(pt.mimeType || "audio/webm").split(";")[0].trim(),
      data: pt.base64Audio,
    },
  }));
  const typeLabel =
    recordingType === "interview"
      ? "インタビュー（前半）"
      : "取材全体（インタビュー＋ぐるポ説明＋今後について）";
  const minFeedbackCount = Math.max(3, Math.ceil((durationSec || 180) / 180));

  const prompt = `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業コーチです。
添付の音声（${typeLabel}）を聞き取り、話者分離された文字起こしと詳細な営業分析・採点を以下のJSON形式で出力してください。

【録音メタ情報】
- タイトル: ${title}
- 店舗名: ${storeName || "未指定"}
- 担当者: ${speakerName}
- 種別: ${typeLabel}

【出力ルール】
1. transcriptTurns: 音声を「取材担当」と「オーナー」の話者ごとに発言単位で分割して配列で出力してください。
   - speaker: "取材担当" または "オーナー"（複数人いる場合は "オーナー側" 等も可）
   - text: 発言内容（自然な日本語）
   - tags: その発言が分析項目に該当する場合のみ配列で付与（"要点", "商材提案", "アウト", "フィードバック" のいずれか複数可、該当なしは空配列 []）
   - highlightReason: tagsが空でない場合、どの要点・商材・懸念・フィードバックに該当するかの短い説明（20〜40字程度）
2. transcript: transcriptTurns を「【取材担当】...\\n\\n【オーナー】...」の形式でまとめた全文文字列。
3. summaryPoints（3〜10個）: 5点に固定せず、会話の情報量に応じて最大10点程度まで要点を簡潔な箇条書きで抽出してください。
4. productProposals（上限なし・可能な限り多く抽出、ただし「ぐるポ掲載」は除外）:
   - ※重要：「ぐるポ掲載」は提案から必ず除外してください。
   - お店の会話内容（課題・要望・設備・光熱費・通信・決済・集客・デリバリー・備品・コスト意識など）から提案可能な商材を、以下の【商材マスタ（ぐるポ掲載除く）】から該当する可能性がある商材をすべて（例：10個以上でも）漏れなく抽出してください。
   - 各商材について以下の4項目を含むオブジェクトで出力:
     - productName: 商材マスタの正確な商材名（「ぐるポ掲載」は不可）
     - evidence: 選択根拠（会話・発言のどの部分から選んだか）
     - storeBenefit: お店にとっての具体的なメリット
     - missingInfo: 情報が不足している場合に追加で確認したい情報（十分なら「追加確認不要」）
   - bundleSuggestions: 2つ以上の商材を組み合わせることでセット割や相乗効果でお得になるプランがある場合（例：USENでんき＋USEN光 plus＋USEN MUSIC、ドコモ光＋ドコモ電気など）は、{ title, products, merit } の配列で提案してください。
   【商材マスタ（ぐるポ掲載除く）】
   - デリバリー: 出前館, Uber Eats, Rocket Now（ロケットナウ）
   - USEN関連: USENでんき, USEN光 plus, U-SPOT biz, USEN PAY, USEN MUSIC（Wi-Fiプラン）, USEN MUSIC（LTEプラン）
   - 光回線・インターネット: au光, TCOM光・TNC光 転用（1G）, TCOM光・TNC光 新規（1G）, BBIQ, ドコモ光（T）新規・ペアなし（ISP：OCN）, BBIQ（T）取次, ドコモ光（T）新規・ペアあり（ISP：GMO）, TCOM光・TNC光 事業者変更, 光ネクスト（マンション）, ドコモ光（T）事業者変更（ISP：GMO）, eo光（トスアップ）, TCOM光・TNC光 新規（10G）, ポケットWi-Fi（Go-Fi）, ドコモ光（T）転用（ISP：GMO）, SBair（ソフトバンク）, 光ネクスト（ファミリー）, SB光（ソフトバンク）, eo光, コミファホームwifi
   - エアコン: エアコン（日立）, エアコン（三菱）, エアコン（ダイキン）, エアコン（東芝）
   - クレジットカード: クレジットカード（セゾン／プラチナ）, セゾンプラチナ・ビジネスカード（T）, クレジットカード（セゾン／コバルト）
   - 電気: エネパル／従量電灯：〜1500KWH以上, エネパル／従量電灯：〜1000KWH以上, エネパル／従量電灯：〜500KWH以上, エネパル／動力：一律, ドコモ電気, アルカナエナジーおうち電気（スイッチング）
   - 不動産・売却関連: 保険マンモス, いえかつLIFE, リビンマッチ, ズバット不動産売却, Re-Guide（リガイド）
   - 法人携帯: Sb法人携帯
   - その他: Lenovo Pro 法人会員登録, スマモニ, プレミアムウォーター, ポケットリサーチ
   ※ recommendedProducts には productProposals で提案したすべての商材名（「ぐるポ掲載」除く）を配列で入れてください。
5. tasks（必須タスク＋会話由来タスク）:
   - 必ず以下の2つの必須タスクを含め、さらに会話から抽出した具体的アクションを追加してください:
     ・「オーナー様への感謝メッセージを伝える」
     ・「商材を獲得した場合、各商材に必要な準備物のご案内をする」
6. outPoints（上限なし・あるだけすべて）: アウト事項・懸念点・断り文句・失注や保留になりそうな注意点を上限なくすべて抽出してください（20個でも可）。
7. feedback（各項目 最低${minFeedbackCount}〜4個以上、音声3分あたり1つ以上を目安）:
   - goodPoints（最低${minFeedbackCount}個以上）: 良かった点
   - improvements（最低${minFeedbackCount}個以上）: 改善できる点
   - nextAdvices（最低${minFeedbackCount}個以上）: 次回に向けた具体的な提案
   - nextAdvice: nextAdvicesの要点をまとめた1〜2文
8. scoreCard（100点満点の取材採点）:
   - totalScore: 0〜100の整数
   - rank: "S"（85以上）, "A"（70〜84）, "B"（50〜69）, "C"（49以下）
   - breakdown: 以下の4観点で採点配列を出力:
     1) label: "商材獲得・クロージング", max: 40, score: 0〜40, comment
     2) label: "クロスセル・複数提案", max: 25, score: 0〜25, comment
     3) label: "次回つながり・関係構築", max: 20, score: 0〜20, comment
     4) label: "ヒアリング・説明品質", max: 15, score: 0〜15, comment
   - summaryComment: 採点の総評コメント（1〜2文）

必ず以下のJSON形式のみで出力してください:
{
  "transcriptTurns": [
    {
      "speaker": "取材担当",
      "text": "本日はお時間ありがとうございます。",
      "tags": [],
      "highlightReason": ""
    },
    {
      "speaker": "オーナー",
      "text": "こちらこそよろしくお願いします。実は最近電気代が高くて困っているんです。",
      "tags": ["要点", "商材提案"],
      "highlightReason": "電気代高騰の課題→電気・USEN系商材の提案根拠"
    }
  ],
  "transcript": "【取材担当】本日はお時間ありがとうございます。\\n\\n【オーナー】こちらこそよろしくお願いします。",
  "summaryPoints": ["要点1", "要点2"],
  "recommendedProducts": ["USENでんき"],
  "productProposals": [
    {
      "productName": "USENでんき",
      "evidence": "オーナーが『最近電気代が高くて困っている』と発言したため",
      "storeBenefit": "店舗の電気料金コストを削減でき、利益率改善につながります",
      "missingInfo": "現在の電力会社と月間の電気代・使用量（kWh）"
    }
  ],
  "bundleSuggestions": [
    {
      "title": "USEN店舗インフラまとめ割プラン",
      "products": ["USENでんき", "USEN光 plus", "USEN PAY"],
      "merit": "電気・光回線・決済をUSENにまとめることで請求一元化とセット割引が狙えます"
    }
  ],
  "tasks": [
    "オーナー様への感謝メッセージを伝える",
    "商材を獲得した場合、各商材に必要な準備物のご案内をする"
  ],
  "outPoints": ["懸念・注意点1"],
  "feedback": {
    "goodPoints": ["良かった点1", "良かった点2", "良かった点3"],
    "improvements": ["改善点1", "改善点2", "改善点3"],
    "nextAdvices": ["次回提案1", "次回提案2", "次回提案3"],
    "nextAdvice": "次回への総合アドバイス"
  },
  "scoreCard": {
    "totalScore": 75,
    "maxScore": 100,
    "rank": "A",
    "breakdown": [
      { "label": "商材獲得・クロージング", "score": 28, "max": 40, "comment": "コメント" },
      { "label": "クロスセル・複数提案", "score": 18, "max": 25, "comment": "コメント" },
      { "label": "次回つながり・関係構築", "score": 17, "max": 20, "comment": "コメント" },
      { "label": "ヒアリング・説明品質", "score": 12, "max": 15, "comment": "コメント" }
    ],
    "summaryComment": "総評コメント"
  }
}`;

  async function callModel(modelName) {
    const clean = modelName.replace(/^models\//, "");
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        clean
      )}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                ...cleanParts,
                { text: prompt },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 16384,
            responseMimeType: "application/json",
            ...(/gemini-2\.5|gemini-3/i.test(clean) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          },
        }),
      }
    );
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  }

  let json = {};
  let succeeded = false;
  let lastMsg = "";

  for (const delay of [0, 1000, 2000]) {
    if (delay > 0) await sleep(delay);
    const attempt = await callModel("gemini-2.5-flash");
    if (attempt.ok) {
      json = attempt.data;
      succeeded = true;
      break;
    }
    lastMsg = attempt.data?.error?.message || "Gemini API呼び出し失敗";
    if (!isTransient(attempt.status, lastMsg)) break;
  }

  if (!succeeded) {
    try {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      if (listRes.ok) {
        const listJson = await listRes.json();
        const fallbacks = (listJson.models || [])
          .filter(
            (m) =>
              m.name &&
              Array.isArray(m.supportedGenerationMethods) &&
              m.supportedGenerationMethods.includes("generateContent") &&
              /flash/i.test(m.name) &&
              !/gemini-2\.5-flash$/i.test(m.name)
          )
          .map((m) => m.name);

        const preferredOrder = [
          "models/gemini-2.5-flash-lite",
          "models/gemini-2.0-flash",
          "models/gemini-2.0-flash-lite",
        ];
        const orderedFallbacks = [
          ...preferredOrder.filter((p) => fallbacks.includes(p)),
          ...fallbacks.filter((m) => !preferredOrder.includes(m)),
        ];
        for (const m of orderedFallbacks.slice(0, 6)) {
          const retry = await callModel(m);
          if (retry.ok) {
            json = retry.data;
            succeeded = true;
            break;
          }
          lastMsg = retry.data?.error?.message || lastMsg;
        }
      }
    } catch {
      // ignore
    }
  }

  if (!succeeded) {
    throw new Error(lastMsg || "音声のAI解析に失敗しました。");
  }

  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  const transcriptTurns = Array.isArray(parsed.transcriptTurns)
    ? parsed.transcriptTurns
        .filter((t) => t && typeof t === "object" && String(t.text || "").trim())
        .map((t) => ({
          speaker: String(t.speaker || "話者").trim(),
          text: String(t.text || "").trim(),
          tags: Array.isArray(t.tags) ? t.tags.map(String).filter(Boolean) : [],
          highlightReason: String(t.highlightReason || "").trim(),
        }))
    : [];

  const summaryPoints = Array.isArray(parsed.summaryPoints)
    ? parsed.summaryPoints.map((x) => String(x).trim()).filter(Boolean).slice(0, 10)
    : [];

  const productProposals = Array.isArray(parsed.productProposals)
    ? parsed.productProposals
        .map((x) => {
          if (typeof x === "string") {
            return {
              productName: "商材提案",
              evidence: "",
              storeBenefit: x.trim(),
              missingInfo: "",
            };
          }
          if (x && typeof x === "object") {
            return {
              productName: String(x.productName || "").trim(),
              evidence: String(x.evidence || "").trim(),
              storeBenefit: String(x.storeBenefit || "").trim(),
              missingInfo: String(x.missingInfo || "").trim(),
            };
          }
          return null;
        })
        .filter((x) => x && (x.productName || x.storeBenefit) && x.productName !== "ぐるポ掲載")
    : [];

  const recommendedProducts = Array.isArray(parsed.recommendedProducts)
    ? parsed.recommendedProducts
        .map((x) => String(x).trim())
        .filter((x) => Boolean(x) && x !== "ぐるポ掲載")
    : [];

  const bundleSuggestions = Array.isArray(parsed.bundleSuggestions)
    ? parsed.bundleSuggestions
        .filter((b) => b && typeof b === "object" && String(b.title || "").trim())
        .map((b) => ({
          title: String(b.title || "").trim(),
          products: Array.isArray(b.products) ? b.products.map(String).filter(Boolean) : [],
          merit: String(b.merit || "").trim(),
        }))
    : [];

  const tasks = ensureRequiredTasks(parsed.tasks);
  const outPoints = Array.isArray(parsed.outPoints)
    ? parsed.outPoints.map((x) => String(x).trim()).filter(Boolean)
    : [];

  const nextAdvices = Array.isArray(parsed.feedback?.nextAdvices)
    ? parsed.feedback.nextAdvices.map(String).filter(Boolean)
    : [];
  const nextAdvice =
    String(parsed.feedback?.nextAdvice || "").trim() ||
    nextAdvices[0] ||
    "次回は具体的なスケジュール提案まで進めるとより効果的です。";

  const transcript =
    String(parsed.transcript || "").trim() ||
    transcriptTurns.map((t) => `【${t.speaker}】${t.text}`).join("\n\n");

  return {
    transcriptTurns,
    transcript,
    summaryPoints:
      summaryPoints.length > 0 ? summaryPoints : ["音声から要点を抽出しました。"],
    recommendedProducts,
    productProposals,
    bundleSuggestions,
    tasks,
    outPoints,
    feedback: {
      goodPoints: Array.isArray(parsed.feedback?.goodPoints)
        ? parsed.feedback.goodPoints.map(String).filter(Boolean)
        : ["丁寧なヒアリングができています。"],
      improvements: Array.isArray(parsed.feedback?.improvements)
        ? parsed.feedback.improvements.map(String).filter(Boolean)
        : [],
      nextAdvices,
      nextAdvice,
    },
    scoreCard: parsed.scoreCard && typeof parsed.scoreCard === "object" ? parsed.scoreCard : null,
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const {
      audioUrl,
      base64Audio: rawBase64,
      audioParts: rawParts,
      mimeType,
      title,
      storeName,
      speakerName,
      recordingType,
      durationSec,
    } = body;

    const audioParts = [];
    if (Array.isArray(rawParts) && rawParts.length > 0) {
      for (const pt of rawParts) {
        if (pt && typeof pt.base64Audio === "string" && pt.base64Audio.length > 0) {
          audioParts.push({ base64Audio: pt.base64Audio, mimeType: pt.mimeType || mimeType || "audio/webm" });
        }
      }
    } else if (typeof rawBase64 === "string" && rawBase64.length > 0) {
      audioParts.push({ base64Audio: rawBase64, mimeType: mimeType || "audio/webm" });
    } else if (typeof audioUrl === "string" && audioUrl.startsWith("data:")) {
      const idx = audioUrl.indexOf(",");
      const b64 = idx >= 0 ? audioUrl.slice(idx + 1) : "";
      if (b64) audioParts.push({ base64Audio: b64, mimeType: mimeType || "audio/webm" });
    } else if (typeof audioUrl === "string" && audioUrl.length > 0) {
      const audioRes = await fetch(audioUrl);
      if (!audioRes.ok) {
        return res.status(502).json({ error: "音声ファイルの取得に失敗しました。" });
      }
      const arrayBuf = await audioRes.arrayBuffer();
      audioParts.push({ base64Audio: Buffer.from(arrayBuf).toString("base64"), mimeType: mimeType || "audio/webm" });
    }

    if (audioParts.length === 0) {
      return res.status(400).json({ error: "音声データ（audioParts / base64Audio / audioUrl）が必要です。" });
    }

    const geminiApiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "";

    const result = await analyzeBufferWithGemini({
      audioParts,
      title: title || "取材録音",
      storeName: storeName || "",
      speakerName: speakerName || "",
      recordingType: recordingType || "full",
      durationSec: Number(durationSec || 0),
      geminiApiKey,
    });

    return res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "サーバー解析に失敗しました。";
    return res.status(500).json({ error: message });
  }
}

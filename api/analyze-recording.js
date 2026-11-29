const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isTransient(status, msg) {
  if (status === 429 || status === 503 || status === 500) return true;
  const m = String(msg || "").toLowerCase();
  return m.includes("high demand") || m.includes("overloaded") || m.includes("try again");
}

async function analyzeBufferWithGemini({
  audioParts,
  title,
  storeName,
  speakerName,
  recordingType,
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
  const typeLabel = recordingType === "interview" ? "インタビュー（前半）" : "取材全体（インタビュー＋商材説明）";
  const prompt = `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業コーチです。
添付の音声（${typeLabel}）を聞き取り、文字起こしと営業分析を以下のJSON形式で出力してください。

【録音メタ情報】
- タイトル: ${title}
- 店舗名: ${storeName || "未指定"}
- 担当者: ${speakerName}
- 種別: ${typeLabel}

【出力ルール】
1. transcript: 音声の内容を自然な日本語で文字起こししてください（話者や流れが分かるよう適宜改行）。
2. summaryPoints（3〜5個）: 会話の要点を簡潔な箇条書きで3〜5個。
3. productProposals（上限なし・可能な限り多く抽出）: お店の会話内容（課題・要望・設備・光熱費・通信・決済・集客・デリバリー・備品・コスト意識など）から提案可能な商材を、2〜4個に抑えず以下の【商材マスタ】52商材の中から該当する可能性がある商材をすべて（例：10個取れるお客様なら10個以上でも）漏れなく抽出してください。少しでも提案の余地がある商材は積極的に含め、それぞれ以下の4項目を含むオブジェクトで出力してください。
   - productName: 商材マスタの正確な商材名
   - evidence: 選択根拠（会話・発言のどの部分からその商材を選んだか）
   - storeBenefit: お店にとっての具体的なメリット
   - missingInfo: 会話の情報が弱い場合に、次回または契約前に追加で確認したい情報（十分なら「追加確認不要」）
   【商材マスタ】
   - デリバリー: 出前館, Uber Eats, Rocket Now（ロケットナウ）
   - ぐるポ: ぐるポ掲載
   - USEN関連: USENでんき, USEN光 plus, U-SPOT biz, USEN PAY, USEN MUSIC（Wi-Fiプラン）, USEN MUSIC（LTEプラン）
   - 光回線・インターネット: au光, TCOM光・TNC光 転用（1G）, TCOM光・TNC光 新規（1G）, BBIQ, ドコモ光（T）新規・ペアなし（ISP：OCN）, BBIQ（T）取次, ドコモ光（T）新規・ペアあり（ISP：GMO）, TCOM光・TNC光 事業者変更, 光ネクスト（マンション）, ドコモ光（T）事業者変更（ISP：GMO）, eo光（トスアップ）, TCOM光・TNC光 新規（10G）, ポケットWi-Fi（Go-Fi）, ドコモ光（T）転用（ISP：GMO）, SBair（ソフトバンク）, 光ネクスト（ファミリー）, SB光（ソフトバンク）, eo光, コミファホームwifi
   - エアコン: エアコン（日立）, エアコン（三菱）, エアコン（ダイキン）, エアコン（東芝）
   - クレジットカード: クレジットカード（セゾン／プラチナ）, セゾンプラチナ・ビジネスカード（T）, クレジットカード（セゾン／コバルト）
   - 電気: エネパル／従量電灯：〜1500KWH以上, エネパル／従量電灯：〜1000KWH以上, エネパル／従量電灯：〜500KWH以上, エネパル／動力：一律, ドコモ電気, アルカナエナジーおうち電気（スイッチング）
   - 不動産・売却関連: 保険マンモス, いえかつLIFE, リビンマッチ, ズバット不動産売却, Re-Guide（リガイド）
   - 法人携帯: Sb法人携帯
   - その他: Lenovo Pro 法人会員登録, スマモニ, プレミアムウォーター, ポケットリサーチ
   ※ recommendedProducts には productProposals で提案したすべての商材名（商材マスタの正確な名称）をそのまま配列で入れてください（上限なし）。
4. tasks（1〜5個）: 担当者が次に行うべき具体的なアクション（やるべきこと）。
5. outPoints（1〜3個）: アウト事項・懸念点・断り文句・失注や保留になりそうな注意点。
6. feedback: 建設的で前向きなトーンの営業フィードバック。
   - goodPoints（2〜3個）: 良かった点
   - improvements（1〜3個）: 改善できる点
   - nextAdvice（1〜2文）: 次回に向けた具体的なアドバイス

必ず以下のJSON形式のみで出力してください:
{
  "transcript": "文字起こし全文",
  "summaryPoints": ["要点1", "要点2", "要点3"],
  "recommendedProducts": ["ぐるポ掲載"],
  "productProposals": [
    {
      "productName": "ぐるポ掲載",
      "evidence": "会話で『SNS更新に手が回らず新規集客を増やしたい』と発言があったため",
      "storeBenefit": "無料取材と記事掲載で手間なく近隣のグルメ好きへ認知を広げられます",
      "missingInfo": "掲載したい看板メニューの写真・価格帯の確認"
    }
  ],
  "tasks": ["タスク1", "タスク2"],
  "outPoints": ["懸念・注意点1"],
  "feedback": {
    "goodPoints": ["良かった点1", "良かった点2"],
    "improvements": ["改善点1"],
    "nextAdvice": "次回への提案"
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
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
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
      // ignore fallback discovery error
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
  const summaryPoints = Array.isArray(parsed.summaryPoints)
    ? parsed.summaryPoints.map((x) => String(x).trim()).filter(Boolean).slice(0, 5)
    : [];
  const recommendedProducts = Array.isArray(parsed.recommendedProducts)
    ? parsed.recommendedProducts.map((x) => String(x).trim()).filter(Boolean).slice(0, 52)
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
        .filter((x) => x && (x.productName || x.storeBenefit))
        .slice(0, 52)
    : [];
  const tasks = Array.isArray(parsed.tasks)
    ? parsed.tasks.map((x) => String(x).trim()).filter(Boolean).slice(0, 6)
    : [];
  const outPoints = Array.isArray(parsed.outPoints)
    ? parsed.outPoints.map((x) => String(x).trim()).filter(Boolean).slice(0, 4)
    : [];

  return {
    transcript: String(parsed.transcript || "").trim(),
    summaryPoints:
      summaryPoints.length > 0 ? summaryPoints : ["音声から要点を抽出しました。"],
    recommendedProducts,
    productProposals,
    tasks,
    outPoints,
    feedback: {
      goodPoints: Array.isArray(parsed.feedback?.goodPoints)
        ? parsed.feedback.goodPoints.map(String).filter(Boolean)
        : ["丁寧なヒアリングができています。"],
      improvements: Array.isArray(parsed.feedback?.improvements)
        ? parsed.feedback.improvements.map(String).filter(Boolean)
        : [],
      nextAdvice: String(
        parsed.feedback?.nextAdvice ||
          "次回は具体的なスケジュール提案まで進めるとより効果的です。"
      ),
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { audioUrl, base64Audio: rawBase64, audioParts: rawParts, mimeType, title, storeName, speakerName, recordingType } = body;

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
      geminiApiKey,
    });

    return res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "サーバー解析に失敗しました。";
    return res.status(500).json({ error: message });
  }
}

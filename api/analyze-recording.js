import {
  GEMINI_MODEL_POOL,
  allowsLongOutput,
  buildThinkingConfig,
  fetchJsonWithTimeout,
  parseJsonSafe,
  stripJsonFence,
  isUsableDiscoveredModel,
} from "./_lib/geminiModels.js";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Vercel の関数時間（api/analyze-recording.js の maxDuration 300 秒）より前に、自分で打ち切って JSON のエラーを返す。
// 先頭モデルは長い取材でも時間切れしにくいよう 190 秒。後続は残り時間で縮める。全体は 270 秒で止め、300 秒までの余裕を残す。
const FIRST_CALL_TIMEOUT_MS = 190 * 1000;
const PER_CALL_TIMEOUT_MS = 120 * 1000;
const TOTAL_DEADLINE_MS = 270 * 1000;

// finishReason が STOP 以外（MAX_TOKENS＝出力が途中で切れた、SAFETY など）の結果は使わず次のモデルへ回す
function badFinishMessage(data) {
  const reason = data?.candidates?.[0]?.finishReason;
  if (reason && reason !== "STOP") {
    return reason === "MAX_TOKENS"
      ? "AIの出力が長すぎて途中で切れました。"
      : `AIの応答が途中で終了しました（${reason}）。`;
  }
  return "";
}

const UNREADABLE_AI_MESSAGE = "AIの応答を読み取れませんでした。";
const EMPTY_AI_MESSAGE = "AIの応答が空でした。";
const DEADLINE_AI_MESSAGE = "AI解析が時間内に終わりませんでした。";
// 次のモデルを呼ぶのに必要な最低の残り時間。これ未満なら打ち切る
const MIN_CALL_REMAINING_MS = 15 * 1000;

/** 200 でも本文が空・JSON化できない・候補が無い応答は失敗として次のモデルへ回す */
function extractUsableAnalysis(data) {
  const candidates = Array.isArray(data?.candidates) ? data.candidates : [];
  if (candidates.length === 0) {
    return { ok: false, message: UNREADABLE_AI_MESSAGE };
  }
  const bad = badFinishMessage(data);
  if (bad) return { ok: false, message: bad };
  const cleaned = stripJsonFence(candidates[0]?.content?.parts?.[0]?.text || "");
  if (!cleaned) return { ok: false, message: EMPTY_AI_MESSAGE };
  try {
    const parsed = JSON.parse(cleaned);
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, message: UNREADABLE_AI_MESSAGE };
    }
    return { ok: true, parsed };
  } catch {
    return { ok: false, message: UNREADABLE_AI_MESSAGE };
  }
}

/** 英語の JSON エラー文を画面に出さない */
function toUserErrorMessage(msg, fallback = "音声のAI解析に失敗しました。") {
  const s = String(msg || "").trim();
  if (!s) return fallback;
  if (/unexpected end of json input|syntaxerror|json.parse/i.test(s)) {
    return UNREADABLE_AI_MESSAGE;
  }
  return s;
}

function isTransient(status, msg) {
  if (status === 429 || status === 503 || status === 500) return true;
  const m = String(msg || "").toLowerCase();
  return m.includes("high demand") || m.includes("overloaded") || m.includes("try again");
}

const REQUIRED_TASKS = [
  "オーナー様への感謝挨拶・お礼メッセージを伝える",
  "撮影した写真・素材をオーナー様へ提供する",
  "商材を獲得した場合、各商材に必要な準備物のご案内をする",
];

function ensureRequiredTasks(tasks) {
  const list = Array.isArray(tasks) ? tasks.map((x) => String(x).trim()).filter(Boolean) : [];
  const result = [...list];
  for (let i = REQUIRED_TASKS.length - 1; i >= 0; i--) {
    const req = REQUIRED_TASKS[i];
    const hasSimilar = result.some((t) =>
      i === 0
        ? /感謝|お礼/.test(t)
        : i === 1
        ? /撮影|素材|写真/.test(t)
        : /準備物|必要書類|必要物/.test(t)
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
  deadlineAt: deadlineAtArg,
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
  const minFeedbackCount = Math.max(5, Math.ceil((durationSec || 180) / 180));

  const prompt = `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業コーチです。
添付の音声（${typeLabel}）を聞き取り、話者分離された文字起こしと詳細な営業分析・採点を以下のJSON形式で出力してください。

【録音メタ情報】
- タイトル: ${title}
- 店舗名: ${storeName || "未指定"}
- 担当者: ${speakerName}
- 種別: ${typeLabel}

【出力ルール】
1. transcriptTurns: 音声を高精度に丁寧に文字起こしし、「取材担当」と「オーナー」の話者ごとに発言単位で分割して配列で出力してください。
   - speaker: "取材担当" または "オーナー"（複数人いる場合は "オーナー側" 等も可）
   - text: 発言内容（自然な日本語で、話題の区切りに改行 \\n を入れて読みやすく整形）
   - tags: その発言が分析項目に該当する場合のみ配列で付与（"要点", "商材提案", "アウト", "フィードバック" のいずれか複数可、該当なしは空配列 []。※タスクは文字起こしに反映不要）
   - highlightReason: tagsが空でない場合、どの要点・商材・懸念・フィードバックに該当するかの短い説明（20〜40字程度）
   - summaryIndex: tagsに "要点" が含まれる場合、対応する summaryPoints の0始まりインデックス
   - evidenceQuote: 要点や商材提案の根拠となった発言内の具体的なフレーズ（10〜40字程度）
2. transcript: transcriptTurns を「【取材担当】...\\n\\n【オーナー】...」の形式でまとめた全文文字列。
3. summaryPoints（最低5個以上・上限なし）: 大切な内容を最低5個、上限なしで漏れなく抽出してください。
4. productProposals（上限なし・可能な限り多く抽出、ただし「ぐるポ掲載」は除外）:
   - ※重要：「ぐるポ掲載」は提案から必ず除外してください。
   - お店の会話内容（課題・要望・設備・光熱費・通信・決済・集客・デリバリー・備品・コスト意識など）から提案可能な商材を、以下の【商材マスタ（ぐるポ掲載除く）】から該当する可能性がある商材をすべて（例：10個以上でも）漏れなく抽出してください。
   - 各商材について以下の項目を含むオブジェクトで出力:
     - productName: 商材マスタの正確な商材名（「ぐるポ掲載」は不可）
     - evidences: 明確な選択根拠の配列（最低3つ以上！会話内の発言・店舗状況・課題など）
     - evidence: evidences を1文にまとめた要約
     - planDetails: プラン内容の具体的な説明
     - priceRange: 想定される価格帯・料金体系（初期費用・月額目安など）
     - cautions: 提案・導入時の注意点（契約条件・違約金・確認事項など）
     - storeBenefit: お店にとっての具体的なメリット
     - missingInfo: 情報が不足している場合に追加で確認したい情報（十分なら「追加確認不要」）
   - bundleSuggestions: 2つ以上の商材を組み合わせることでセット割や相乗効果でお得になるプランがある場合（例：U-POWER＋USEN光 plus＋USEN MUSIC、ドコモ光＋ドコモ電気など）は、{ title, products, merit } の配列で提案してください。
   【商材マスタ（ぐるポ掲載除く）】
   - デリバリー: 出前館, Uber Eats, Rocket Now（ロケットナウ）
   - USEN関連: U-POWER, USEN光 plus, U-SPOT biz, USEN PAY, USEN MUSIC（Wi-Fiプラン）, USEN MUSIC（LTEプラン）
   - 光回線・インターネット: au光, TCOM光・TNC光 転用（1G）, TCOM光・TNC光 新規（1G）, BBIQ, ドコモ光（T）新規・ペアなし（ISP：OCN）, BBIQ（T）取次, ドコモ光（T）新規・ペアあり（ISP：GMO）, TCOM光・TNC光 事業者変更, 光ネクスト（マンション）, ドコモ光（T）事業者変更（ISP：GMO）, eo光（トスアップ）, TCOM光・TNC光 新規（10G）, ポケットWi-Fi（Go-Fi）, ドコモ光（T）転用（ISP：GMO）, SBair（ソフトバンク）, 光ネクスト（ファミリー）, SB光（ソフトバンク）, eo光, コミファホームwifi
   - エアコン: エアコン（日立）, エアコン（三菱）, エアコン（ダイキン）, エアコン（東芝）
   - クレジットカード: クレジットカード（セゾン／プラチナ）, セゾンプラチナ・ビジネスカード（T）, クレジットカード（セゾン／コバルト）
   - 電気: エネパル／従量電灯：〜1500KWH以上, エネパル／従量電灯：〜1000KWH以上, エネパル／従量電灯：〜500KWH以上, エネパル／動力：一律, ドコモ電気, アルカナエナジーおうち電気（スイッチング）
   - 不動産・売却関連: 保険マンモス, いえかつLIFE, リビンマッチ, ズバット不動産売却, Re-Guide（リガイド）
   - 法人携帯: Sb法人携帯
   - その他: Lenovo Pro 法人会員登録, スマモニ, プレミアムウォーター, ポケットリサーチ
   ※ recommendedProducts には productProposals で提案したすべての商材名（「ぐるポ掲載」除く）を配列で入れてください。
5. tasks（必須3タスク＋会話由来タスク、文字起こしへの反映不要）:
   - 必ず以下の3つの必須タスクを含め、さらに会話から抽出した具体的アクションを追加してください:
     ・「オーナー様への感謝挨拶・お礼メッセージを伝える」
     ・「撮影した写真・素材をオーナー様へ提供する」
     ・「商材を獲得した場合、各商材に必要な準備物のご案内をする」
6. outPoints（最低8〜15個以上・上限なし）: 完璧な取材は少ない前提で、小さな懸念点・断り文句・説明不足・確認漏れ・失注リスクを多めにすべて抽出してください。
7. feedback（各項目 最低${minFeedbackCount}個以上）:
   - goodPoints（最低${minFeedbackCount}個以上）: 良かった点
   - improvements（最低${minFeedbackCount}個以上）: 悪かった点・改善できる点
   - nextAdvices（最低${minFeedbackCount}個以上）: 次回に向けた具体的な提案
   - nextAdvice: nextAdvicesの要点をまとめた1〜2文
8. scoreCard（お世辞抜きで厳しめに採点）:
   - 掲載のみ（商材獲得なし）の場合は maxScore: 90（90点満点）とし、クロージング項目は max: 5 で採点。契約済み等は maxScore: 100。
   - 項目を7つに細かく分け、できている項目・できていない項目で点数に明確なバラつきを出してください:
     1) label: "アイスブレイク・関係構築", max: 15
     2) label: "課題・ニーズのヒアリング深掘り", max: 15
     3) label: "ぐるポ価値・掲載メリット伝達", max: 15
     4) label: "商材提案の的確さ・クロスセル", max: 15
     5) label: "クロージング・商材獲得力", max: 15（※掲載のみは max: 5）
     6) label: "切り返し・懸念（アウト）対応", max: 10
     7) label: "次回アポ・今後の導線設計", max: 15
   - 各項目の score は 0〜その項目の max の整数にしてください（max を超えない）。label と max は上記7項目のものをそのまま使い、totalScore は7項目の score の合計にしてください。
   - totalScore: 各項目の合計値
   - rank: 満点比 85%以上="S", 70%以上="A", 50%以上="B", 未満="C"
   - summaryComment: お世辞抜きの率直な総評コメント（1〜2文）
9. 同じ文・同じフレーズを繰り返して出力しないでください。聞き取れない・同じ発言が続く箇所は「（聞き取れず）」と1回だけ書いて先に進み、音声の最後まで書き切ってください。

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
  "recommendedProducts": ["U-POWER"],
  "productProposals": [
    {
      "productName": "U-POWER",
      "evidence": "オーナーが『最近電気代が高くて困っている』と発言したため",
      "storeBenefit": "店舗の電気料金コストを削減でき、利益率改善につながります",
      "missingInfo": "現在の電力会社と月間の電気代・使用量（kWh）"
    }
  ],
  "bundleSuggestions": [
    {
      "title": "USEN店舗インフラまとめ割プラン",
      "products": ["U-POWER", "USEN光 plus", "USEN PAY"],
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
      { "label": "アイスブレイク・関係構築", "score": 12, "max": 15, "comment": "コメント" },
      { "label": "課題・ニーズのヒアリング深掘り", "score": 11, "max": 15, "comment": "コメント" },
      { "label": "ぐるポ価値・掲載メリット伝達", "score": 12, "max": 15, "comment": "コメント" },
      { "label": "商材提案の的確さ・クロスセル", "score": 11, "max": 15, "comment": "コメント" },
      { "label": "クロージング・商材獲得力", "score": 9, "max": 15, "comment": "コメント（掲載のみは max: 5）" },
      { "label": "切り返し・懸念（アウト）対応", "score": 7, "max": 10, "comment": "コメント" },
      { "label": "次回アポ・今後の導線設計", "score": 13, "max": 15, "comment": "コメント" }
    ],
    "summaryComment": "総評コメント"
  }
}`;

  // モデル名と順番は api/_lib/geminiModels.js（唯一の定義）
  const MODEL_POOL = GEMINI_MODEL_POOL;

  // 期限はハンドラ先頭の startedAt+270秒を使う。渡されなければここから 270 秒
  const deadlineAt = Number(deadlineAtArg) > 0 ? Number(deadlineAtArg) : Date.now() + TOTAL_DEADLINE_MS;
  const hasTimeForAnotherCall = () => deadlineAt - Date.now() >= MIN_CALL_REMAINING_MS;

  function callTimeoutMs(isPrimary) {
    const preferred = isPrimary ? FIRST_CALL_TIMEOUT_MS : PER_CALL_TIMEOUT_MS;
    return Math.max(1000, Math.min(preferred, deadlineAt - Date.now()));
  }

  async function callModel(modelName, isPrimary = false) {
    const clean = modelName.replace(/^models\//, "");
    const thinking = buildThinkingConfig(clean);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), callTimeoutMs(isPrimary));
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          clean
        )}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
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
              maxOutputTokens: allowsLongOutput(clean) ? 32768 : 8192,
              responseMimeType: "application/json",
              // thinkingBudget は Gemini 3 以降で非推奨。モデルごとの thinkingLevel を使う
              ...(thinking ? { thinkingConfig: thinking } : {}),
            },
          }),
        }
      );
      // 本文の読み取りまで同じ制限で守り、HTML が返っても例外にしない
      const data = parseJsonSafe(await res.text());
      return { ok: res.ok, status: res.status, data };
    } catch (e) {
      const aborted = e && e.name === "AbortError";
      return {
        ok: false,
        status: aborted ? 408 : 500,
        data: {
          error: {
            message: aborted
              ? "Gemini APIの応答がタイムアウトしました。"
              : "Gemini API呼び出しに失敗しました。",
          },
        },
      };
    } finally {
      clearTimeout(timer);
    }
  }

  let parsed = null;
  let succeeded = false;
  let lastMsg = "";

  let isPrimary = true;
  for (const m of MODEL_POOL) {
    if (!hasTimeForAnotherCall()) {
      lastMsg = DEADLINE_AI_MESSAGE;
      break;
    }
    const attempt = await callModel(m, isPrimary);
    const usable = attempt.ok ? extractUsableAnalysis(attempt.data) : null;
    if (usable?.ok) {
      parsed = usable.parsed;
      succeeded = true;
      break;
    }
    if (attempt.ok) {
      lastMsg = usable.message;
      isPrimary = false;
      continue;
    }
    lastMsg = attempt.data?.error?.message || "Gemini API呼び出しに失敗しました。";
    if (attempt.status === 503 && hasTimeForAnotherCall()) {
      await sleep(700);
      if (hasTimeForAnotherCall()) {
        const retrySame = await callModel(m, isPrimary);
        const retryUsable = retrySame.ok ? extractUsableAnalysis(retrySame.data) : null;
        if (retryUsable?.ok) {
          parsed = retryUsable.parsed;
          succeeded = true;
          break;
        }
        if (retrySame.ok) {
          lastMsg = retryUsable.message;
        } else {
          lastMsg = retrySame.data?.error?.message || lastMsg;
        }
      }
    }
    isPrimary = false;
  }

  if (!succeeded && hasTimeForAnotherCall()) {
    try {
      const listRes = await fetchJsonWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
        {},
        Math.max(1000, Math.min(20_000, deadlineAt - Date.now()))
      );
      if (listRes.ok) {
        const listJson = listRes.data || {};
        const poolSet = new Set(MODEL_POOL);
        const fallbacks = (listJson.models || [])
          .filter(
            (m) =>
              m.name &&
              Array.isArray(m.supportedGenerationMethods) &&
              m.supportedGenerationMethods.includes("generateContent") &&
              isUsableDiscoveredModel(m.name)
          )
          .map((m) => m.name.replace(/^models\//, ""))
          .filter((m) => !poolSet.has(m));

        for (const m of fallbacks.slice(0, 3)) {
          if (!hasTimeForAnotherCall()) {
            lastMsg = DEADLINE_AI_MESSAGE;
            break;
          }
          const retry = await callModel(m);
          const usable = retry.ok ? extractUsableAnalysis(retry.data) : null;
          if (usable?.ok) {
            parsed = usable.parsed;
            succeeded = true;
            break;
          }
          lastMsg = (usable && usable.message) || retry.data?.error?.message || lastMsg;
        }
      }
    } catch {
      // ignore
    }
  }

  if (!succeeded || !parsed) {
    throw new Error(toUserErrorMessage(lastMsg));
  }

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

  const startedAt = Date.now();
  const deadlineAt = startedAt + TOTAL_DEADLINE_MS;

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
      // ヘッダー到着だけでなく本文（arrayBuffer）まで含めて 30 秒で打ち切る
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 30_000);
      try {
        const audioRes = await fetch(audioUrl, { signal: ctrl.signal });
        if (!audioRes.ok) {
          return res.status(502).json({ error: "音声ファイルの取得に失敗しました。" });
        }
        const arrayBuf = await audioRes.arrayBuffer();
        audioParts.push({ base64Audio: Buffer.from(arrayBuf).toString("base64"), mimeType: mimeType || "audio/webm" });
      } catch (e) {
        const aborted = e && e.name === "AbortError";
        return res.status(502).json({
          error: aborted
            ? "音声ファイルの取得が時間内に終わりませんでした。"
            : "音声ファイルの取得に失敗しました。",
        });
      } finally {
        clearTimeout(timer);
      }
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
      deadlineAt,
    });

    return res.status(200).json(result);
  } catch (err) {
    const message = toUserErrorMessage(
      err instanceof Error ? err.message : "",
      "サーバー解析に失敗しました。"
    );
    return res.status(500).json({ error: message });
  }
}

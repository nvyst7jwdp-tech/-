import { PRODUCT_GENRES, PRODUCT_MASTER } from "../data/productMaster";
import { RUBRIC_ITEMS, rubricPromptText } from "./interviewRubric";

/**
 * claude.ai に貼り付けて取材を解析してもらうための文章を作る。
 * 答えは取り込み画面（ManusAnalysisImportFlow）が読める5項目のJSONにそろえる。
 * あわせて、話し手ごとに分けた会話（transcriptTurns）と、各項目の元になった会話の番号（sources）も出してもらう（gurupo-srclink）。
 * 項目の考え方は、以前の音声解析（api/analyze-recording.js、gurupo-voicememo で削除）の解析指示に合わせている。
 */
export function buildClaudeAnalysisPrompt(params: {
  storeName: string;
  speakerName: string;
  transcript: string;
}): string {
  const catalog = PRODUCT_GENRES.map((genre) => {
    const names = PRODUCT_MASTER.filter((p) => p.genre === genre && p.name !== "ぐるポ掲載").map((p) => p.name);
    return names.length ? `- ${genre}: ${names.join(", ")}` : "";
  })
    .filter(Boolean)
    .join("\n");

  return `あなたは飲食店向けグルメSNSサービス「ぐるポ」の営業コーチです。
下の【文字起こし】は、取材担当が店舗のオーナーに取材したときの会話です（話し手の区別がない場合は、内容から取材担当とオーナーを見分けてください）。
この会話を分析し、最後に書いた形のJSONだけを出力してください。

【取材の情報】
- 店舗名: ${params.storeName || "未指定"}
- 取材担当: ${params.speakerName || "未指定"}

【出力のきまり】
1. summaryPoints（5個以上）: 会話の大切な内容を漏れなく。
2. productProposals: 会話の内容（課題・要望・設備・光熱費・通信・決済・集客・デリバリー・コスト意識など）から提案できる商材を、下の【商材一覧】から可能性のあるものをすべて、数を絞らずに多く出す。「ぐるポ掲載」は入れない。
   - 営業が一番取りたいのは「電気」と「光回線・インターネット」（Wi-Fi を含む）。この2つは会話に手がかりが少なくても必ず入れ、配列の最初に置く。手がかりが無いときは、根拠に店の業態・営業時間・設備などから言えることを書き、missingInfo に検針票・請求書・今の契約先・月額など聞くことを書く
   - そのほかの商材も、電気・回線と一緒に提案すると話が進むもの、電気・回線の話を切り出すきっかけになるものを中心に、根拠があればどんどん入れる
   - productName: 商材一覧の正確な名前
   - evidences: 選んだ根拠の配列（3つ以上。会話内の発言・店の状況・課題）
   - evidence: evidences を1文にまとめたもの
   - planDetails: プラン内容の具体的な説明
   - priceRange: 想定される料金の目安（わからなければ「要確認」）
   - cautions: 提案・導入時の注意点
   - storeBenefit: お店にとっての具体的なメリット
   - missingInfo: 追加で確認したい情報（十分なら「追加確認不要」）
   - pitch: 次に会ったとき、この商材の話を切り出す一言目（会話に出たお店の話を使って、自然に）
3. outPoints（8個以上）: 小さな懸念・断り文句・説明不足・確認漏れ・失注のおそれを多めに。
4. feedback:
   - goodPoints（5個以上）: 良かった点
   - improvements（5個以上）: 改善できる点
   - nextAdvices（5個以上）: 次回に向けた具体的な提案
   - nextAdvice: nextAdvices の要点を1〜2文で
5. tasks: 取材が終わったあと、営業が必ずやること（やらないと約束や仕事が止まること）だけ。次の2つを必ず入れ、会話の中で約束したこと・頼まれたこと・期限があることを足す。
   - オーナー様への感謝挨拶・お礼メッセージを伝える
   - 撮影した写真・素材をオーナー様へ提供する
   - 例：ストーリー投稿と完了の報告、記事公開の時期を確かめて伝える、聞き漏らした情報を追加で聞く
   - 「〜した場合」「〜するとよい」のような、やった方がよいくらいのことはタスクに入れず、nextAdvices に入れる
6. transcriptTurns: 【文字起こし】を、話し手が替わるところで区切った会話の配列。
   - no: 1 から順の番号
   - speaker: 「営業」（取材担当・ぐるポ側）か「お店」（オーナー・店舗側）のどちらか。話し手の区別がない文字起こしでも、話の流れから見分ける
   - text: その人の発言。文字起こしの文章を一字も変えず、省略・要約・言い換えをしない（言い間違いや誤字もそのまま）。全文を最初から最後まで入れる
7. sources: 各項目の元になった会話の no の配列。summaryPoints などと同じ順番・同じ個数で並べる（例：要点が3個なら [[2,3],[5],[8,9]]）。
   - キーは summaryPoints / productProposals / outPoints / goodPoints / improvements / nextAdvices / tasks
   - 会話に元がない項目（決まりのタスクなど）は []
8. お世辞は抜きで、率直に書く。会話にないことを作らない。
${rubricPromptText()}

【商材一覧（ぐるポ掲載を除く）】
${catalog}

【出力の形】説明や前置きは書かず、次の形のJSONを1つだけ出力してください。
{
  "summaryPoints": ["要点1"],
  "productProposals": [
    {
      "productName": "商材名",
      "evidences": ["根拠1", "根拠2", "根拠3"],
      "evidence": "根拠のまとめ",
      "planDetails": "",
      "priceRange": "",
      "cautions": "",
      "storeBenefit": "",
      "missingInfo": "",
      "pitch": ""
    }
  ],
  "outPoints": ["懸念1"],
  "feedback": {
    "goodPoints": ["良かった点1"],
    "improvements": ["改善点1"],
    "nextAdvices": ["次回の提案1"],
    "nextAdvice": "まとめ"
  },
  "tasks": ["オーナー様への感謝挨拶・お礼メッセージを伝える"],
  "transcriptTurns": [
    { "no": 1, "speaker": "営業", "text": "発言そのまま" },
    { "no": 2, "speaker": "お店", "text": "発言そのまま" }
  ],
  "sources": {
    "summaryPoints": [[1, 2]],
    "productProposals": [[2]],
    "outPoints": [[2]],
    "goodPoints": [[1]],
    "improvements": [[1]],
    "nextAdvices": [[1]],
    "tasks": [[]]
  },
  "scoreCard": {
    "items": [
${RUBRIC_ITEMS.map((it) => `      { "key": "${it.key}", "score": 0, "reason": "", "turns": [] }`).join(",\n")}
    ],
    "summaryComment": ""
  }
}

【文字起こし】
${params.transcript.trim()}`;
}

/**
 * Claude の答えから JSON 部分だけを取り出す。
 * 「\`\`\`json … \`\`\`」で囲まれていたり、前後に説明が付いていたりしても読めるようにする。
 */
export function extractJsonText(raw: string): string {
  const text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = fenced ? fenced[1].trim() : text;
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  if (start >= 0 && end > start) return body.slice(start, end + 1);
  return body;
}

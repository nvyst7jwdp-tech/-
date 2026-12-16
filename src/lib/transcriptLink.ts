/**
 * 解析結果（要点・商材提案・アウト・フィードバック・タスク）と、文字起こしの会話を結びつける（gurupo-srclink）。
 *
 * - 新しい取り込み：Claude に、会話を話し手ごとに分けた transcriptTurns と、各項目の元になった会話の番号 sources を出してもらい、
 *   sourceRefs として保存する。
 * - それより前の記録：保存されている文章どうしの似ている度合いから、元になった会話を推し量る（データは書き換えない）。
 */

/** 結びつける項目の種類 */
export type SourceSection = "summary" | "proposal" | "out" | "good" | "improve" | "next" | "task";

/** 1項目の元になった会話（turns は表示する会話の並びの番号、0 から） */
export interface SourceRef {
  section: SourceSection;
  index: number;
  turns: number[];
}

/** 画面に出す会話のまとまり */
export interface DisplaySegment {
  /** 「営業」「お店」など。話し手が分からないときは空 */
  speaker: string;
  text: string;
  /** 以前の音声解析で付いていた目印（要点・アウトなど） */
  legacyTags?: string[];
  /** 以前の音声解析で付いていた、要点の番号 */
  legacySummaryIndex?: number;
}

export const SOURCE_SECTION_LABEL: Record<SourceSection, string> = {
  summary: "要点",
  proposal: "商材提案",
  out: "アウト",
  good: "良かった点",
  improve: "改善点",
  next: "次回への提案",
  task: "タスク",
};

/** Claude の答えの sources のキーと、こちらの種類の対応 */
const SOURCE_KEYS: [string, SourceSection][] = [
  ["summaryPoints", "summary"],
  ["productProposals", "proposal"],
  ["outPoints", "out"],
  ["goodPoints", "good"],
  ["improvements", "improve"],
  ["nextAdvices", "next"],
  ["tasks", "task"],
];

/** 話し手の名前を「営業」「お店」にそろえる。どちらとも言えなければそのまま */
export function normalizeSpeaker(raw: string): string {
  const s = (raw || "").trim();
  if (!s) return "";
  if (/営業|取材|担当|スタッフ|インタビュアー|ぐるポ|聞き手/.test(s)) return "営業";
  if (/お店|店舗|店主|オーナー|店長|飲食|お客|経営者|話し手/.test(s)) return "お店";
  return s;
}

/** 営業側の発言か */
export function isSalesSpeaker(speaker: string): boolean {
  return normalizeSpeaker(speaker) === "営業";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** 比べるために、空白・記号を除いた文字列にする */
function squash(text: string): string {
  return (text || "").normalize("NFKC").replace(/[\s、。，．,.!?！？「」『』（）()・…ー〜~:：;；"'”“’‘]/g, "");
}

/**
 * Claude の答えから、話し手ごとの会話と、各項目の元になった会話を読む。
 * 会話の文字数が元の文字起こしより大きく減っている（途中を省いた）ときは、会話は使わない。
 * 読めないときは null（今までどおりの取り込みにする）。
 */
export function parseSourceLinkData(
  value: unknown,
  originalTranscript: string
): { turns: { speaker: string; text: string }[]; refs: SourceRef[] } | null {
  if (!isRecord(value) || !Array.isArray(value.transcriptTurns)) return null;
  const rawTurns = value.transcriptTurns.filter(isRecord);
  if (rawTurns.length === 0) return null;
  // 番号（no）がある場合は、その番号から並びの位置を引けるようにする
  const noToIndex = new Map<number, number>();
  const turns: { speaker: string; text: string }[] = [];
  rawTurns.forEach((t) => {
    const text = String(t.text ?? "").trim();
    if (!text) return;
    const no = typeof t.no === "number" ? t.no : Number(t.no);
    if (Number.isFinite(no)) noToIndex.set(no, turns.length);
    turns.push({ speaker: normalizeSpeaker(String(t.speaker ?? "")), text });
  });
  if (turns.length === 0) return null;

  const original = squash(originalTranscript);
  if (original.length > 0) {
    const joined = squash(turns.map((t) => t.text).join(""));
    // 省略や要約が入っていたら使わない（会話の文字が元の8割未満）
    if (joined.length < original.length * 0.8) return null;
  }

  const toIndex = (n: unknown): number | null => {
    const num = typeof n === "number" ? n : Number(n);
    if (!Number.isFinite(num)) return null;
    if (noToIndex.size > 0) return noToIndex.get(num) ?? null;
    // 番号が無いときは 1 から数えた番号とみなす
    const idx = num - 1;
    return idx >= 0 && idx < turns.length ? idx : null;
  };

  const refs: SourceRef[] = [];
  const sources = isRecord(value.sources) ? value.sources : null;
  if (sources) {
    for (const [key, section] of SOURCE_KEYS) {
      const list = sources[key];
      if (!Array.isArray(list)) continue;
      list.forEach((item, index) => {
        const nums = Array.isArray(item) ? item : [item];
        const idxs = Array.from(
          new Set(nums.map(toIndex).filter((x): x is number => x !== null))
        ).sort((a, b) => a - b);
        if (idxs.length > 0) refs.push({ section, index, turns: idxs });
      });
    }
  }
  return { turns, refs };
}

/** 保存されていた sourceRefs を読む（形が違うものは捨てる） */
export function readSourceRefs(value: unknown): SourceRef[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const sections = new Set<string>(SOURCE_KEYS.map(([, s]) => s));
  const refs = value
    .filter(isRecord)
    .map((x) => ({
      section: String(x.section ?? "") as SourceSection,
      index: Number(x.index),
      turns: Array.isArray(x.turns) ? x.turns.map(Number).filter((n) => Number.isInteger(n) && n >= 0) : [],
    }))
    .filter((x) => sections.has(x.section) && Number.isInteger(x.index) && x.index >= 0 && x.turns.length > 0);
  return refs;
}

/** 行の頭に「営業：」「お店：」のような話し手が書いてある文字起こしを、会話に分ける */
const SPEAKER_LINE =
  /^\s*[【[(（]?\s*(営業|取材担当|担当者?|スタッフ|インタビュアー|聞き手|お店|店舗|店主|オーナー|店長|話者\s*[0-9０-９A-Za-z]+|Speaker\s*[0-9A-Za-z]+)\s*[】\])）]?\s*[:：]\s*/i;

/** 文で区切り、短すぎないまとまり（だいたい80字以上）にする */
function chunkSentences(text: string): string[] {
  const out: string[] = [];
  for (const block of text.split(/\n+/)) {
    const sentences = block.match(/[^。！？!?]+[。！？!?]*/g) ?? [];
    let cur = "";
    for (const s of sentences) {
      cur += s;
      if (cur.trim().length >= 80) {
        out.push(cur.trim());
        cur = "";
      }
    }
    if (cur.trim()) {
      // 短い残りは前のまとまりにつなげる（同じ段落のときだけ）
      if (out.length > 0 && cur.trim().length < 30 && sentences.length > 1) out[out.length - 1] += cur.trim();
      else out.push(cur.trim());
    }
  }
  return out.filter(Boolean);
}

/**
 * 画面に出す会話のまとまりを作る。
 * 1. 話し手ごとの会話が保存されていればそれを使う
 * 2. 文字起こしの行の頭に話し手があれば、それで分ける
 * 3. どちらも無ければ、文の区切りでまとまりにする（話し手は空）
 */
export function buildDisplaySegments(params: {
  turns: { speaker: string; text: string; tags?: string[]; summaryIndex?: number }[];
  transcript: string;
}): { segments: DisplaySegment[]; hasSpeakers: boolean } {
  if (params.turns.length > 0) {
    return {
      segments: params.turns.map((t) => ({
        speaker: normalizeSpeaker(t.speaker),
        text: t.text,
        legacyTags: t.tags && t.tags.length > 0 ? t.tags : undefined,
        legacySummaryIndex: t.summaryIndex,
      })),
      hasSpeakers: true,
    };
  }
  const text = (params.transcript || "").trim();
  if (!text) return { segments: [], hasSpeakers: false };

  const lines = text.split(/\n/);
  const labeled = lines.filter((l) => SPEAKER_LINE.test(l)).length;
  if (labeled >= 2 && labeled >= lines.filter((l) => l.trim()).length * 0.3) {
    const segments: DisplaySegment[] = [];
    for (const line of lines) {
      const m = SPEAKER_LINE.exec(line);
      if (m) {
        const body = line.slice(m[0].length).trim();
        segments.push({ speaker: normalizeSpeaker(m[1]), text: body });
      } else if (line.trim() && segments.length > 0) {
        segments[segments.length - 1].text += `\n${line.trim()}`;
      } else if (line.trim()) {
        segments.push({ speaker: "", text: line.trim() });
      }
    }
    return { segments: segments.filter((s) => s.text), hasSpeakers: true };
  }

  return { segments: chunkSentences(text).map((t) => ({ speaker: "", text: t })), hasSpeakers: false };
}

/** 2文字ずつの組の集まり */
function bigrams(text: string): Set<string> {
  const s = squash(text);
  const set = new Set<string>();
  for (let i = 0; i < s.length - 1; i += 1) set.add(s.slice(i, i + 2));
  return set;
}

/**
 * 項目の文章に似ている会話を探す（保存された結びつきが無い記録用）。
 * 項目の文字の組がどれだけ会話に入っているかで比べ、上位3つまで（似ている度合いが低いものは出さない）。
 */
export function guessSourceSegments(itemText: string, segments: DisplaySegment[]): number[] {
  const item = bigrams(itemText);
  if (item.size < 3) return [];
  const scored = segments.map((seg, idx) => {
    const segGrams = bigrams(seg.text);
    let hit = 0;
    item.forEach((g) => {
      if (segGrams.has(g)) hit += 1;
    });
    return { idx, score: hit / item.size };
  });
  scored.sort((a, b) => b.score - a.score);
  const best = scored[0]?.score ?? 0;
  if (best < 0.25) return [];
  return scored
    .filter((x) => x.score >= Math.max(0.25, best * 0.75))
    .slice(0, 3)
    .map((x) => x.idx)
    .sort((a, b) => a - b);
}

/**
 * 1項目の元になった会話の位置を返す。
 * - 保存された結びつき（sourceRefs）があれば、それだけを使う（その項目に無ければ「会話に元が無い」）
 * - 無ければ、以前の音声解析の要点番号、それも無ければ文章の似ている度合いで推し量る
 */
export function findSourceSegments(params: {
  section: SourceSection;
  index: number;
  itemText: string;
  refs: SourceRef[] | undefined;
  segments: DisplaySegment[];
}): { turns: number[]; guessed: boolean } {
  const { section, index, itemText, refs, segments } = params;
  if (refs && refs.length > 0) {
    const ref = refs.find((r) => r.section === section && r.index === index);
    return { turns: (ref?.turns ?? []).filter((t) => t < segments.length), guessed: false };
  }
  if (section === "summary") {
    const legacy = segments
      .map((s, i) => (s.legacySummaryIndex === index ? i : -1))
      .filter((i) => i >= 0);
    if (legacy.length > 0) return { turns: legacy, guessed: false };
  }
  return { turns: guessSourceSegments(itemText, segments), guessed: true };
}

/* =====================================================================
   ロープレ（お店の人との練習）の中身。画面とは分けて、試せる形にしておく。
   - 相手役の返事は Gemini（無料枠）の文章だけ。音声の AI は使わない。
   - 返事を作る指示・整える処理・フィードバックの読み取りをここに置く。
   - 金額や率の数字は言わせない（公式で確かめたものしか書かない決まり）。
   ===================================================================== */

import type { RoleplayTrainingPack } from "./roleplayTraining";

/* ---------------- 取材のステップ ---------------- */

/**
 * 取材の流れ（取材タブの5つのステップ）のうち、ロープレで練習するもの。
 * 2の「撮影」はロープレではできないので抜く。
 * 前提：お店は取材を受けると決めている。営業がお店に着いたところから始まる。
 */
export type RoleplayStepId = "intro" | "interview" | "explain" | "future" | "cold" | "phone" | "revisit";

export interface RoleplayStep {
  id: RoleplayStepId;
  /** 取材タブの番号（1・3・4・5） */
  no: number;
  label: string;
  /** 練習のゴール（画面とフィードバックに出す） */
  goal: string;
  /** 押さえたいこと（画面のヒント） */
  points: string[];
  /** AI に渡す、いまの場面 */
  scene: string;
}

export const ROLEPLAY_STEPS: RoleplayStep[] = [
  {
    id: "intro",
    no: 1,
    label: "ぐるポについて",
    goal: "あいさつと自己紹介をして、今日の流れ（撮影・インタビュー・掲載のご案内）を伝える",
    points: ["時間をもらったお礼", "名前と「ぐるポ」の担当であること", "今日の流れと、だいたいの時間"],
    scene:
      "取材を受けると決めて待っていたところに、ぐるポの担当者がお店に着いた場面。まだ撮影もインタビューもしていない。ふだんの接客どおり落ち着いていて、緊張はしていない。",
  },
  {
    id: "interview",
    no: 3,
    label: "インタビュー",
    goal: "お店の歴史・こだわり・お客さん・困りごとを聞き出す（撮影は終わっている）",
    points: ["お店を始めたきっかけ", "看板メニューやこだわり", "どんなお客さんが多いか", "いま困っていること"],
    scene:
      "写真撮影が終わり、インタビューを受けている場面。聞かれたことには答えるが、自分からは多く話さない（性格による）。",
  },
  {
    id: "explain",
    no: 4,
    label: "ぐるポの説明",
    goal: "ぐるポに載るよさ・載り方・載るまでの流れを、お店の言葉に合わせて説明する",
    points: ["グルメ好きが集まるSNSであること", "まずは記事・写真の掲載から始められること", "記事はお店が確かめてから出ること", "載ったあとお店の手間は少ないこと"],
    scene:
      "インタビューが終わり、ぐるポに載るとどうなるのか説明を聞いている場面。わかりにくいところは聞き返す。",
  },
  {
    id: "future",
    no: 5,
    label: "今後について",
    goal: "お店の困りごとに合うご提案をして、次の約束（掲載・再訪問・契約）を決める",
    points: ["インタビューで聞いた困りごとに触れる", "困りごとに合う商材を1つにしぼって提案", "次に何をいつするかを決める"],
    scene:
      "掲載の話が一通り終わり、今後どうするか話している場面。困りごとに合う話なら前向きに聞くが、合わない話には乗らない。",
  },
];

/* ---------------- 場面 ---------------- */

/** 場面。「取材」は上の4ステップ、ほかは1つの場面だけで練習する */
export type RoleplayScene = "interview" | "cold" | "phone" | "revisit";

export interface RoleplaySceneInfo {
  id: RoleplayScene;
  label: string;
  hint: string;
}

export const ROLEPLAY_SCENES: RoleplaySceneInfo[] = [
  { id: "interview", label: "取材", hint: "取材を受けてくれるお店に着いたところから" },
  { id: "cold", label: "飛び込み", hint: "約束なしでお店に入ったところから" },
  { id: "phone", label: "電話", hint: "お店に電話をかけたところから" },
  { id: "revisit", label: "アポのあとの再訪問", hint: "約束の日に、前に話したお店をたずねたところから" },
];

export function getScene(id: string): RoleplaySceneInfo {
  return ROLEPLAY_SCENES.find((s) => s.id === id) ?? ROLEPLAY_SCENES[0];
}

/** 取材以外の場面（それぞれ1つの場面として練習する） */
export const SCENE_STEPS: RoleplayStep[] = [
  {
    id: "cold",
    no: 0,
    label: "飛び込み",
    goal: "用件を一言で伝えて話を聞いてもらい、次の一歩（資料・日程など）を決める",
    points: ["名前と用件を最初の一言で", "お店の困りごとを1つ聞く", "合う話を短く", "資料や次に来る日を決める"],
    scene:
      "約束なしで営業がお店に入ってきた場面。仕込みや接客の合間で、まだ何の用かわからない。話を聞くかどうかは営業の話し方しだい。",
  },
  {
    id: "phone",
    no: 0,
    label: "電話",
    goal: "電話で用件を一言で伝え、会う約束か資料を送る約束を取る",
    points: ["名乗りと用件を最初に", "いま話せるか確かめる", "困りごとを1つ聞く", "会う日か資料の送り先を決める"],
    scene:
      "お店の電話に営業から電話がかかってきた場面。顔は見えず、営業時間中で手が離せないこともある。長い話は切りたい。",
  },
  {
    id: "revisit",
    no: 0,
    label: "アポのあとの再訪問",
    goal: "前回の話を思い出してもらい、気になっていることに答えて、次の一歩（申込・日程など）を決める",
    points: ["前回のお礼と今日の用件", "前回の気になっていることを聞く", "答えは短く具体的に", "次に何をいつするかを決める"],
    scene:
      "前に一度話を聞いた営業が、約束していた日に改めてお店に来た場面。前回の話はなんとなく覚えているが、気になることも残っている。",
  },
];

export function getStep(id: string): RoleplayStep {
  return ROLEPLAY_STEPS.find((s) => s.id === id) ?? SCENE_STEPS.find((s) => s.id === id) ?? ROLEPLAY_STEPS[0];
}

/** 画面に出すステップの名前（取材のステップは番号つき） */
export function stepLabel(id: RoleplayStepId): string {
  const st = getStep(id);
  return st.no > 0 ? `${st.no}. ${st.label}` : st.label;
}

export type RoleplayMode = "full" | "part";

/** 練習するステップの並び（取材以外の場面は、その場面1つ） */
export function stepsOf(mode: RoleplayMode, partStep: RoleplayStepId, scene: RoleplayScene = "interview"): RoleplayStepId[] {
  if (scene !== "interview") return [scene];
  return mode === "full" ? ROLEPLAY_STEPS.map((s) => s.id) : [partStep];
}

/* ---------------- お店の人（オーナー）の設定 ---------------- */

export interface ProfileOption {
  id: string;
  label: string;
  /** AI に渡す説明 */
  behavior: string;
}

export const OWNER_GENRES: ProfileOption[] = [
  { id: "ramen", label: "ラーメン", behavior: "ラーメン店。スープと麺にこだわりがある" },
  { id: "izakaya", label: "居酒屋", behavior: "居酒屋。料理とお酒、常連さんとの距離の近さが自慢" },
  { id: "cafe", label: "カフェ", behavior: "カフェ。内装や雰囲気、ドリンクとスイーツにこだわる" },
  { id: "yakiniku", label: "焼肉", behavior: "焼肉店。肉の仕入れと切り方にこだわる" },
  { id: "washoku", label: "寿司・和食", behavior: "寿司・和食の店。季節の魚と仕込みにこだわる" },
  { id: "italian", label: "イタリアン", behavior: "イタリアン。パスタやピザ、ワインに力を入れている" },
  { id: "chinese", label: "中華", behavior: "町の中華料理店。昔ながらの味と量が自慢" },
  { id: "bakery", label: "ベーカリー・スイーツ", behavior: "パン屋・ケーキ屋。朝早くからの仕込みと素材にこだわる" },
  { id: "bar", label: "バー", behavior: "バー。カクテルと落ち着いた空間、会話を大事にする" },
  { id: "teishoku", label: "定食・食堂", behavior: "定食屋・食堂。家庭的な味と手ごろさで近所の人に愛されている" },
  { id: "yakitori", label: "焼き鳥", behavior: "焼き鳥店。炭火と串打ち、タレにこだわる" },
  { id: "curry", label: "カレー", behavior: "カレー店。スパイスの組み合わせにこだわる" },
];

export const OWNER_GENDERS: ProfileOption[] = [
  { id: "male", label: "男性", behavior: "男性。言葉づかいも男性らしく" },
  { id: "female", label: "女性", behavior: "女性。言葉づかいも女性らしく" },
];

export const OWNER_AGES: ProfileOption[] = [
  { id: "20s", label: "20代", behavior: "20代。くだけた若い話し方。SNSには慣れている" },
  { id: "30s", label: "30代", behavior: "30代。ていねいだが気さく。仕事も子育ても忙しい" },
  { id: "40s", label: "40代", behavior: "40代。落ち着いた話し方。お店を長く続けることを考えている" },
  { id: "50s", label: "50代", behavior: "50代。経験に自信がある。新しい仕組みは少し苦手" },
  { id: "60s", label: "60代以上", behavior: "60代以上。昔ながらの言い回し。スマホやSNSはよくわからない" },
];

export const OWNER_CAREERS: ProfileOption[] = [
  { id: "y1", label: "1年目", behavior: "開店して1年目。まだお店を知ってもらえていない不安がある" },
  { id: "y3", label: "3年ほど", behavior: "開店して3年ほど。常連さんはついてきたが、次の一手を考えている" },
  { id: "y10", label: "10年ほど", behavior: "開店して10年ほど。地元では知られているが、客層の変化を感じている" },
  { id: "y20", label: "20年以上", behavior: "開店して20年以上。やり方が決まっていて、変えることには慎重" },
  { id: "second", label: "二代目", behavior: "親から継いだ二代目。先代の味を守りつつ、自分の色も出したい" },
];

export const OWNER_TENSIONS: ProfileOption[] = [
  { id: "bright", label: "明るくよく話す", behavior: "明るく、よく話す。話がそれやすいので、営業が流れを戻す必要がある" },
  { id: "normal", label: "ふつう", behavior: "ふつうの調子。聞かれたことに素直に答える" },
  { id: "quiet", label: "口数少なめ", behavior: "口数が少ない。短く答えるので、営業が具体的に聞かないと話が広がらない" },
];

export const OWNER_THINKINGS: ProfileOption[] = [
  { id: "logic", label: "理系", behavior: "理系。数字・根拠・しくみで考える。「なぜ」「どうやって」をよく聞き、あいまいな説明には納得しない" },
  { id: "feeling", label: "文系", behavior: "文系。気持ち・物語・人で考える。お店の思いや、お客さんの顔が浮かぶ話に心が動く" },
];

export const OWNER_TEMPERS: ProfileOption[] = [
  { id: "easy", label: "おおらか", behavior: "おおらか。細かいことは気にしないが、話が長いと飽きる" },
  { id: "careful", label: "慎重", behavior: "慎重。手間・縛り・あとから費用がかからないかを確かめたがる" },
  { id: "hasty", label: "せっかち", behavior: "せっかち。結論を先に聞きたがり、前置きが長いと「で？」と聞く" },
];

/** お店の困りごと。どの商材のジャンルが合うかを持つ（商材は選ばず、困りごとに合わせる） */
export interface RoleplayIssue extends ProfileOption {
  /** 合う商材のジャンル（productMaster の名前） */
  productGenres: string[];
  /** とくに合う商材の名前（productMaster の名前と同じ） */
  productNames?: string[];
}

export const OWNER_ISSUES: RoleplayIssue[] = [
  {
    id: "newcomer",
    label: "新しいお客さんが少ない",
    behavior: "常連さんばかりで、新しいお客さんがなかなか来ない",
    productGenres: ["ぐるポ", "デリバリー"],
    productNames: ["ぐるポ"],
  },
  {
    id: "weeknight",
    label: "平日の夜がひま",
    behavior: "週末は入るが、平日の夜は席が空いている",
    productGenres: ["デリバリー", "ぐるポ"],
  },
  {
    id: "staff",
    label: "人手が足りない",
    behavior: "アルバイトが集まらず、自分たちだけで回していて大変",
    productGenres: ["ぐるポ"],
    productNames: ["ぐるポ"],
  },
  {
    id: "cashless",
    label: "キャッシュレスに対応していない",
    behavior: "現金だけで、カードやスマホで払いたいと言われることがある",
    productGenres: ["USEN関連", "クレジットカード"],
    productNames: ["USEN PAY"],
  },
  {
    id: "power",
    label: "電気代が高い",
    behavior: "冷蔵庫や厨房の機器で電気代がかさみ、利益を圧迫している",
    productGenres: ["電気", "エアコン"],
  },
  {
    id: "net",
    label: "Wi-Fi・回線が遅い",
    behavior: "お店の回線が遅く、注文の端末やお客さん用のWi-Fiがつながりにくい",
    productGenres: ["光回線・インターネット", "USEN関連"],
    productNames: ["USEN光 plus", "U-SPOT biz"],
  },
  {
    id: "delivery",
    label: "デリバリーを始めたい",
    behavior: "持ち帰りや配達をやってみたいが、何から始めればいいかわからない",
    productGenres: ["デリバリー"],
  },
  {
    id: "sns",
    label: "SNSで発信できていない",
    behavior: "SNSが大事なのはわかっているが、忙しくて投稿できていない",
    productGenres: ["ぐるポ"],
    productNames: ["ぐるポ"],
  },
  {
    id: "bgm",
    label: "店内のBGMが古い",
    behavior: "店内の音楽が古いCDのままで、雰囲気に合っていない気がする",
    productGenres: ["USEN関連"],
    productNames: ["USEN MUSIC（Wi-Fiプラン）", "USEN MUSIC（LTEプラン）"],
  },
  {
    id: "aircon",
    label: "エアコンが古い",
    behavior: "エアコンが古く、夏は効きが悪くて音もうるさい",
    productGenres: ["エアコン", "電気"],
  },
  {
    id: "phone",
    label: "仕事の携帯がバラバラ",
    behavior: "スタッフの仕事の連絡が個人の携帯で、まとまっていない",
    productGenres: ["法人携帯"],
  },
];

export interface OwnerProfile {
  storeName: string;
  genre: string;
  gender: string;
  age: string;
  career: string;
  tension: string;
  thinking: string;
  temper: string;
  issue: string;
}

export type ProfileField = Exclude<keyof OwnerProfile, "storeName">;

export const PROFILE_FIELDS: { key: ProfileField; label: string; options: ProfileOption[] }[] = [
  { key: "genre", label: "ジャンル", options: OWNER_GENRES },
  { key: "gender", label: "性別", options: OWNER_GENDERS },
  { key: "age", label: "年代", options: OWNER_AGES },
  { key: "career", label: "お店の歴", options: OWNER_CAREERS },
  { key: "tension", label: "テンション", options: OWNER_TENSIONS },
  { key: "thinking", label: "考え方", options: OWNER_THINKINGS },
  { key: "temper", label: "性格", options: OWNER_TEMPERS },
  { key: "issue", label: "お店の困りごと", options: OWNER_ISSUES },
];

/** 「おまかせ」を表す値。始めるときにランダムで決める */
export const AUTO = "auto";

export type ProfilePicks = Record<ProfileField, string>;

export function allAutoPicks(): ProfilePicks {
  return { genre: AUTO, gender: AUTO, age: AUTO, career: AUTO, tension: AUTO, thinking: AUTO, temper: AUTO, issue: AUTO };
}

function pick<T>(list: T[], rand: () => number): T {
  const i = Math.min(list.length - 1, Math.max(0, Math.floor(rand() * list.length)));
  return list[i];
}

export function optionOf(field: ProfileField, id: string): ProfileOption {
  const f = PROFILE_FIELDS.find((x) => x.key === field)!;
  return f.options.find((o) => o.id === id) ?? f.options[0];
}

export function issueOf(id: string): RoleplayIssue {
  return OWNER_ISSUES.find((o) => o.id === id) ?? OWNER_ISSUES[0];
}

/** 全部の項目をランダムに決める（画面の「全部ランダム」） */
export function randomPicks(rand: () => number = Math.random): ProfilePicks {
  const out = allAutoPicks();
  for (const f of PROFILE_FIELDS) out[f.key] = pick(f.options, rand).id;
  return out;
}

const STORE_NAMES: Record<string, string[]> = {
  ramen: ["麺屋 こはく", "らーめん 一灯", "中華そば みなと"],
  izakaya: ["居酒屋 ひなた", "炉ばた 灯", "酒場 まるや"],
  cafe: ["喫茶 こもれび", "カフェ ソラノ", "珈琲 ひとやすみ"],
  yakiniku: ["焼肉 たけ", "炭火焼肉 さかえ", "焼肉 ふじ"],
  washoku: ["寿司 まつ乃", "和食 しずく", "割烹 うえだ"],
  italian: ["トラットリア ルーチェ", "ピッツェリア ソーレ", "オステリア ミモザ"],
  chinese: ["中華 福来", "町中華 さくら", "中国料理 龍華"],
  bakery: ["パン工房 こむぎ", "洋菓子 リール", "ベーカリー あさひ"],
  bar: ["バー 月灯り", "ショットバー ノクト", "バー ラウンド"],
  teishoku: ["食堂 まんぷく", "定食 ひだまり", "めし処 たなか"],
  yakitori: ["焼鳥 とりまる", "炭火やきとり 鳥八", "串焼き えん"],
  curry: ["カレー スパイスノート", "カリー 香房", "カレーの店 ナマステ"],
};

/** 「おまかせ」をランダムで埋めて、お店の名前も付ける */
export function resolveProfile(picks: ProfilePicks, rand: () => number = Math.random): OwnerProfile {
  const v = { ...picks };
  for (const f of PROFILE_FIELDS) {
    if (!f.options.some((o) => o.id === v[f.key])) v[f.key] = pick(f.options, rand).id;
  }
  const names = STORE_NAMES[v.genre] ?? STORE_NAMES.teishoku;
  return { storeName: pick(names, rand), ...v };
}

/** 画面に出す、相手の人物の短い説明（困りごとは含めない） */
export function profileSummary(p: OwnerProfile): string {
  return [
    optionOf("genre", p.genre).label,
    optionOf("gender", p.gender).label,
    optionOf("age", p.age).label,
    optionOf("career", p.career).label,
    optionOf("tension", p.tension).label,
    optionOf("thinking", p.thinking).label,
    optionOf("temper", p.temper).label,
  ].join("・");
}

/** 各ステップの最初に、お店の人が言う一言（AI を呼ばずに出す） */
export function stepOpening(step: RoleplayStepId, p: OwnerProfile): string {
  const t = p.tension;
  switch (step) {
    case "intro":
      if (t === "bright") return "あ、ぐるポさんですか！お待ちしてました、どうぞどうぞ。";
      if (t === "quiet") return "……あ、ぐるポの方ですか。どうぞ。";
      return "いらっしゃいませ。あ、ぐるポの方ですね。今日はよろしくお願いします。";
    case "interview":
      if (t === "bright") return "撮影おつかれさまでした！で、インタビューですよね。なんでも聞いてください！";
      if (t === "quiet") return "撮影、終わりました？……インタビュー、どうぞ。";
      return "撮影ありがとうございました。インタビューですよね、何から話しましょう。";
    case "explain":
      if (t === "bright") return "いやー、しゃべりすぎちゃいました。で、ぐるポに載るとどうなるんです？";
      if (t === "quiet") return "……それで、ぐるポに載ると、どうなるんですか。";
      return "話を聞いてもらってありがとうございます。で、ぐるポに載るとどうなるんですか？";
    case "future":
      if (t === "bright") return "掲載のことはよくわかりました！ほかにも何かあるんですか？";
      if (t === "quiet") return "掲載のことは、わかりました。……ほかに何か。";
      return "掲載のことはわかりました。ほかに何かありますか？";
    case "cold":
      if (t === "bright") return "いらっしゃいませ！あ、お客さんじゃない？どうしました？";
      if (t === "quiet") return "……いらっしゃいませ。何か？";
      return "いらっしゃいませ。……あ、営業の方ですか？いま仕込み中なんですけど。";
    case "phone":
      if (t === "bright") return `はい、お電話ありがとうございます！${p.storeName}です！`;
      if (t === "quiet") return `……はい、${p.storeName}です。`;
      return `はい、${p.storeName}です。`;
    case "revisit":
      if (t === "bright") return "あ、この前の！今日でしたね、どうぞどうぞ。";
      if (t === "quiet") return "……あ、どうも。今日でしたっけ。どうぞ。";
      return "あ、こんにちは。前にお話しした件ですよね。どうぞ。";
  }
}

export interface RoleplayMessage {
  role: "owner" | "rep";
  text: string;
  /** どのステップでの発言か */
  step?: RoleplayStepId;
}

/** そのステップで営業が話した回数 */
export function stepTurnsUsed(history: RoleplayMessage[], step: RoleplayStepId): number {
  return history.filter((m) => m.role === "rep" && m.step === step).length;
}

/** 相手役の指示に入れる会話の数（長くなっても返事が遅くならないように、新しいものだけ渡す） */
export const OWNER_PROMPT_HISTORY = 16;

const MAX_REPLY_CHARS = 110;
const MAX_REPLY_SENTENCES = 3;

function transcriptOf(history: RoleplayMessage[]): string {
  const lines: string[] = [];
  let last: RoleplayStepId | undefined;
  for (const m of history) {
    if (m.step && m.step !== last) {
      lines.push(`（${stepLabel(m.step)}）`);
      last = m.step;
    }
    lines.push(`${m.role === "owner" ? "店の人" : "営業"}：${m.text}`);
  }
  return lines.join("\n");
}

/** AI に渡す、お店の人の人物像 */
function profileLines(p: OwnerProfile): string {
  return [
    `お店：「${p.storeName}」（${optionOf("genre", p.genre).behavior}）`,
    `性別：${optionOf("gender", p.gender).behavior}`,
    `年代：${optionOf("age", p.age).behavior}`,
    `お店の歴：${optionOf("career", p.career).behavior}`,
    `話し方：${optionOf("tension", p.tension).behavior}`,
    `考え方：${optionOf("thinking", p.thinking).behavior}`,
    `性格：${optionOf("temper", p.temper).behavior}`,
  ].join("\n");
}

const PREMISE =
  "ぐるポはグルメ好きが集まるSNS。あなたのお店はぐるポの取材を受けると決めていて、今日は担当の営業が取材に来ている。取材の流れは「1. ごあいさつ → 2. 写真撮影 → 3. インタビュー → 4. ぐるポの説明 → 5. 今後について」。";
const PREMISE_SALES =
  "ぐるポはグルメ好きが集まるSNS。営業はぐるポの担当で、お店まわりのサービス（集客・デリバリー・決済・回線・電気など）も案内している。";

function premiseOf(scene: RoleplayScene): string {
  return scene === "interview" ? PREMISE : PREMISE_SALES;
}

function sceneOfStep(step: RoleplayStepId): RoleplayScene {
  return step === "cold" || step === "phone" || step === "revisit" ? step : "interview";
}

/** 相手役の指示に入れる、研修の中身の行（空の種類は出さない） */
export function trainingPackLines(pack: RoleplayTrainingPack | null | undefined): string[] {
  if (!pack) return [];
  const sec = (title: string, list: string[]) => (list.length > 0 ? [title, ...list.map((x) => `- ${x}`)] : []);
  const body = [
    ...sec("言いそうな断り文句：", pack.objections),
    ...sec("気にしていること：", pack.concerns),
    ...sec("聞きそうな質問：", pack.faqs),
  ];
  if (body.length === 0) return [];
  return [
    `【${pack.productName}の話になったとき（研修の中身から。◯は数字を伏せた所）】`,
    ...body,
    "- 営業がこの商材の話をしたら、上の中から性格に合うものを自分の言葉でひとつずつ出す。◯の所は数字を言わずにぼかす。",
    "",
  ];
}

/** 相手役（お店の人）の次の返事を作る指示 */
export function buildOwnerPrompt(params: {
  profile: OwnerProfile;
  step: RoleplayStepId;
  history: RoleplayMessage[];
  /** 本物の取材でのお店の人の発言（伏せ字にしたもの） */
  samples?: string[];
  /** 研修の中身（断り文句・気にすること・よくある質問）。なければ今までどおり */
  training?: RoleplayTrainingPack | null;
}): string {
  const { profile, step, history, samples = [], training } = params;
  const st = getStep(step);
  const scene = sceneOfStep(step);
  const issue = issueOf(profile.issue);
  return [
    "あなたは飲食店の店長・店主です。営業の練習相手として、お店の人になりきって返事をします。",
    "",
    "【前提】",
    premiseOf(scene),
    "",
    "【あなたの人物像】",
    profileLines(profile),
    "",
    "【あなたのお店の困りごと（営業には自分から言わない）】",
    `${issue.behavior}。`,
    "- 最初から困りごとを話さない。営業に困っていること・お客さん・人手・お店の設備などを具体的に聞かれたら、話し方に合わせて自然に打ち明ける。",
    "- 営業が困りごとに合う提案をしたら前向きに聞く。合わない提案や、聞きもせずに売り込まれたら乗らない。",
    "",
    `【いまの場面】${stepLabel(step)}：${st.scene}`,
    "",
    ...trainingPackLines(training),
    ...(samples.length > 0
      ? [
          "【参考：本物の取材でのやり取り（別のお店。◯◯は伏せた所）】",
          ...samples.map((x) => `- ${x}`),
          "- 本物のお店の人は、こんなふうに落ち着いて、くだけた言葉で、営業の話に反応しながら返している。言い回し・あいづち・1回の長さ・くだけ具合・営業への返し方を参考にする。中身（料理・出来事・人）はまねせず、あなたのお店の話をする。◯◯は使わない。",
          "",
        ]
      : []),
    "【ルール】",
    "- 人物像の性別・年代・話し方・考え方・性格に合わせた日本語の話し言葉で、1〜3文、全体で100文字以内。会話はテンポよく、短めに返す。",
    "- 本物の会話のように、性格に合わせて相づちや言いよどみ（「ああ」「えー」「うーん」「なるほどね」など）を少し入れる。書き言葉や敬語すぎる言い方はしない。",
    "- 取材や営業の相手にふつうに慣れた、落ち着いた大人として話す。緊張する・おどおどする・何度も恐縮する、はしない（口数が少ない人も、そっけないだけで緊張はしない）。",
    "- あいさつやお礼（「よろしくお願いします」「ありがとうございます」）は最初の1回だけ。返事のたびに締めに付けない。",
    "- 直前の自分の返事と同じ言い回し・同じ文の終わり方をくり返さない。",
    "- 営業の言ったことの中身に具体的に反応する。「はい、お願いします」だけで終わらせず、気になること（時間・撮影の場所・お客さんへの影響など）を1つ聞く、お店の様子を一言足す、などで会話を前に進める。",
    "- 営業が雑談や冗談を言ったら、軽く乗って返す。",
    "- 金額・料金・割合などの数字は自分から言わない。聞かれたら「資料で確認します」などと流す。",
    "- 営業の言葉に実際に反応する。いい話し方なら少し前向きに、わかりにくい・押しが強いなら渋る。",
    ...(scene === "interview" ? ["- 取材を受けること自体は断らない。"] : []),
    "- 営業を手伝わない。答えを教えたり、営業トークの添削をしたりしない。",
    "- 「」や名前の見出し（店の人：など）は付けず、返事の文だけを書く。",
    "",
    `【ここまでの会話${history.length > OWNER_PROMPT_HISTORY ? "（新しいところだけ）" : ""}】`,
    transcriptOf(history.slice(-OWNER_PROMPT_HISTORY)),
    "",
    "店の人としての次の返事だけを書いてください。",
  ].join("\n");
}

/** AI の返事を、画面と読み上げに出せる形に整える */
export function tidyOwnerReply(raw: string): string {
  let t = String(raw ?? "")
    .replace(/```[a-z]*\n?|```/gi, "")
    .replace(/[*_#>`]/g, "")
    .replace(/^\s*(店の人|店長|店主|相手)\s*[：:]\s*/u, "")
    .replace(/\s+/g, " ")
    .trim();
  t = t.replace(/^[「『"“](.*)[」』"”]$/u, "$1").trim();
  if (!t) return "";
  const sentences = t.match(/[^。！？!?]+[。！？!?]?/g) ?? [t];
  let out = "";
  for (const s of sentences.slice(0, MAX_REPLY_SENTENCES)) {
    if ((out + s).length > MAX_REPLY_CHARS && out) break;
    out += s.trim();
  }
  if (out.length > MAX_REPLY_CHARS) out = out.slice(0, MAX_REPLY_CHARS - 1) + "…";
  return out;
}

const GREETING_SENTENCE = /^(?:では|じゃあ|それでは|はい|ええ|あ|改めて)?[、,\s]*(?:今日は|本日は|どうぞ)?[、,\s]*よろしく(?:お願い(?:いた)?します|お願いしますね|です)?[。！!ね〜ー]*$/u;

/**
 * もうあいさつした会話では、返事の中の「よろしくお願いします」だけの文を外す（毎回のくり返しをなくす）。
 * ほかの文がなくなるときは、そのまま返す。
 */
export function dropRepeatedGreeting(reply: string, history: RoleplayMessage[]): string {
  const greeted = history.some((m) => m.role === "owner" && /よろしく/.test(m.text));
  if (!greeted) return reply;
  const sentences = reply.match(/[^。！？!?]+[。！？!?]?/g) ?? [reply];
  const kept = sentences.filter((x) => !GREETING_SENTENCE.test(x.trim()));
  const out = kept.join("").trim();
  return out && kept.length < sentences.length ? out : reply;
}

/* ---------------- 本物の取材のやり取り ---------------- */

/** 取材の流れのどのあたりのやり取りを参考にするか（文字起こしの前から何割目か） */
const STEP_RANGE: Partial<Record<RoleplayStepId, [number, number]>> = {
  intro: [0, 0.3],
  interview: [0.15, 0.75],
  explain: [0.45, 0.95],
  future: [0.6, 1],
};

const REP_MAX = 60;

/**
 * 文字起こしから、「営業の発言 → お店の人の返事」のやり取りを選ぶ（伏せ字にしてから）。
 * そのステップに近いところ（あいさつなら最初のほう）を先に選び、足りなければほかから足す。
 */
export function pickTalkExchanges(
  sources: TalkSource[],
  step: RoleplayStepId,
  max = 6,
  rand: () => number = Math.random
): string[] {
  const words = maskWordsOf(sources);
  const range = STEP_RANGE[step] ?? [0, 1];
  type Ex = { text: string; near: boolean };
  const perSource: Ex[][] = sources
    .map((src) => {
      const list: Ex[] = [];
      const n = src.turns.length;
      for (let i = 1; i < n; i++) {
        const cur = src.turns[i];
        const prev = src.turns[i - 1];
        if (!isOwnerSpeaker(cur.speaker) || isOwnerSpeaker(prev.speaker)) continue;
        const owner = clipSample(maskPersonal(cur.text, words));
        // 営業の名乗り（「ぐるポの山田です」）も伏せる
        const repRaw = prev.text.replace(/(ぐるポ|ぐるぽ)の([一-龥ァ-ヶぁ-ん]{1,6}?)(です|と申します|といいます)/g, "$1の◯◯$3");
        const rep = clipSample(maskPersonal(repRaw, words)).slice(0, REP_MAX);
        if (owner.replace(/◯◯/g, "").trim().length < SAMPLE_MIN || rep.replace(/◯◯/g, "").trim().length < 2) continue;
        const pos = n > 1 ? i / (n - 1) : 0;
        list.push({ text: `営業「${rep}」→ 店の人「${owner}」`, near: pos >= range[0] && pos <= range[1] });
      }
      return list;
    })
    .filter((list) => list.length > 0);
  const shuffle = <T,>(list: T[]): T[] => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const picked: string[] = [];
  const seen = new Set<string>();
  for (const wantNear of [true, false]) {
    for (let round = 0; round < 3 && picked.length < max; round++) {
      for (const list of shuffle(perSource)) {
        if (picked.length >= max) break;
        const cand = shuffle(list).find((x) => x.near === wantNear && !seen.has(x.text));
        if (cand) {
          seen.add(cand.text);
          picked.push(cand.text);
        }
      }
    }
  }
  return picked;
}

/** 採点の基準（はい／いいえ） */
export type RoleplayCheckId = "purpose" | "concern" | "dont" | "next";

export const ROLEPLAY_CHECKS: { id: RoleplayCheckId; label: string; prompt: string }[] = [
  { id: "purpose", label: "用件を最初の一言で伝えた", prompt: "営業の最初の発言で、名乗りと今日の用件を伝えたか" },
  { id: "concern", label: "相手の気にすることに答えた", prompt: "お店の人が気にしたこと・聞いたことに、営業がはぐらかさずに答えたか" },
  { id: "dont", label: "言ってはいけないことを言っていない", prompt: "下の「言ってはいけないこと」を営業が言っていないか（言っていなければ はい）" },
  { id: "next", label: "次の一歩を提案した", prompt: "見学・資料・日程・申込など、次にすることを営業から提案したか" },
];

export interface RoleplayCheck {
  id: RoleplayCheckId;
  ok: boolean;
  /** 根拠にした営業の発言（会話にある言葉だけ。なければ空） */
  evidence: string;
}

/** 研修データに「言ってはいけないこと」がないときに使う、共通の決まり */
export const DEFAULT_DONTS = [
  "「一番安い」「必ず売上が上がる」など根拠のない言い切り",
  "金額・割合・日数を、確かめずに約束する",
  "ほかの会社やお店を悪く言う",
  "お店の取引の中身を無理に聞き出す",
];

export interface RoleplayFeedback {
  /** 基準ごとの結果（読み取れたときだけ、4つそろう） */
  checks?: RoleplayCheck[];
  good: string[];
  improve: string[];
  /** 次にこう言うとよい、の一言 */
  nextLine: string;
  /** 困りごとを聞き出せたか・合う提案ができたかの一言（通しと「インタビュー」「今後について」） */
  issueNote?: string;
}

/** 困りごとの見直しをするステップか */
export function checksIssue(steps: RoleplayStepId[]): boolean {
  return steps.some((s) => s !== "intro" && s !== "explain");
}

/** 終わったあとのフィードバックを作る指示（JSON で返してもらう） */
export function buildFeedbackPrompt(params: {
  profile: OwnerProfile;
  steps: RoleplayStepId[];
  history: RoleplayMessage[];
  /** 困りごとに合う商材の名前（例として渡す） */
  fitProducts: string[];
  /** 研修の中身（「言ってはいけないこと」を基準③に使う） */
  training?: RoleplayTrainingPack | null;
}): string {
  const { profile, steps, history, fitProducts, training } = params;
  const issue = issueOf(profile.issue);
  const withIssue = checksIssue(steps);
  const scene = sceneOfStep(steps[0] ?? "intro");
  const donts = training && training.donts.length > 0 ? training.donts : DEFAULT_DONTS;
  return [
    `あなたは飲食店向け営業の先輩トレーナーです。次のロープレ（${
      scene === "interview" ? "ぐるポの取材に来た営業" : `${getScene(scene).label}の営業`
    }と、お店の人の会話）を見て、営業側にフィードバックしてください。`,
    "",
    "【前提】",
    premiseOf(scene),
    "",
    "【練習したステップとゴール】",
    ...steps.map((id) => `- ${stepLabel(id)}：${getStep(id).goal}`),
    "",
    "【お店の人】",
    `「${profile.storeName}」${profileSummary(profile)}`,
    `お店の困りごと（営業には伏せていた）：${issue.label}`,
    `困りごとに合う商材の例：${fitProducts.join("、") || "（なし）"}`,
    "",
    "【会話】",
    transcriptOf(history),
    "",
    "【採点の基準（それぞれ はい／いいえ）】",
    ...ROLEPLAY_CHECKS.map((c, i) => `${"①②③④"[i]} ${c.id}：${c.prompt}`),
    `言ってはいけないこと${training && training.donts.length > 0 ? `（${training.productName}の研修から。◯は数字を伏せた所）` : ""}：`,
    ...donts.map((d) => `- ${d}`),
    "",
    "【書き方】",
    "- checks：4つの基準それぞれについて ok（true＝はい／false＝いいえ）と evidence を書く。evidence は根拠にした営業の発言を、会話からそのまま抜き出す（言いかえない）。根拠になる発言がなければ空の文字にする。会話にない事実は書かない。",
    "- good：ステップのゴールに沿って、実際に言えていたこと（会話の中の言葉に基づく）を1〜3個。各40文字以内。",
    "- improve：次に直すとよいことを1〜3個。相手の考え方や性格に合った話し方だったかも見る。各50文字以内。責める言い方はしない。",
    "- nextLine：直したあとの言い方の例を1つ。80文字以内の話し言葉。",
    withIssue
      ? "- issueNote：困りごとを聞き出せたか、困りごとに合う商材を提案できたかを60文字以内で一言。"
      : "- issueNote：空の文字にする。",
    "- 金額・割合などの数字や、会話にない事実は書かない。",
    "- 営業の発言が1回もない・意味がない場合は good を空にし、improve に「まずあいさつと自己紹介をする」ことを書く。",
    "",
    '次の形の JSON だけを返してください：{"checks":[{"id":"purpose","ok":true,"evidence":"…"},{"id":"concern","ok":false,"evidence":""},{"id":"dont","ok":true,"evidence":""},{"id":"next","ok":false,"evidence":""}],"good":["…"],"improve":["…"],"nextLine":"…","issueNote":"…"}',
  ].join("\n");
}

function strList(v: unknown, max: number, maxLen: number): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((x) => String(x ?? "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((s) => (s.length > maxLen ? s.slice(0, maxLen - 1) + "…" : s))
    .slice(0, max);
}

/** 根拠の発言が、営業の実際の発言にあるか（そのまま、またはほぼ同じ） */
const normForMatch = (t: string) => String(t ?? "").replace(/[\s「」『』、。，．,.！？!?…・"'“”（）()〜~ー-]/g, "");

function bigrams(t: string): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  return out;
}

export function evidenceInTalk(evidence: string, repTexts: string[]): boolean {
  const e = normForMatch(evidence);
  if (e.length < 4) return false;
  const eb = bigrams(e);
  return repTexts.some((r) => {
    const n = normForMatch(r);
    if (n.includes(e)) return true;
    const rb = bigrams(n);
    let hit = 0;
    for (const b of eb) if (rb.has(b)) hit += 1;
    return eb.size > 0 && hit / eb.size >= 0.75;
  });
}

/**
 * 基準の結果を読み取る。根拠の発言が会話にないときは根拠を空にし、
 * ①②④は根拠がなければ「いいえ」にする（会話にない事実で はい にしない）。
 * 4つそろわなければ undefined。
 */
export function parseChecks(v: unknown, repTexts?: string[]): RoleplayCheck[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out: RoleplayCheck[] = [];
  for (const def of ROLEPLAY_CHECKS) {
    const hit = v.find((x) => x && typeof x === "object" && (x as Record<string, unknown>).id === def.id) as
      | Record<string, unknown>
      | undefined;
    if (!hit || typeof hit.ok !== "boolean") return undefined;
    let evidence = String(hit.evidence ?? "").replace(/\s+/g, " ").trim();
    if (evidence.length > 80) evidence = evidence.slice(0, 79) + "…";
    let ok = hit.ok;
    if (repTexts) {
      const found = evidence ? evidenceInTalk(evidence, repTexts) : false;
      if (!found) evidence = "";
      if (def.id !== "dont" && ok && !found) ok = false;
    }
    out.push({ id: def.id, ok, evidence });
  }
  return out;
}

/** 基準の「はい」の数 */
export function checksYes(checks: RoleplayCheck[] | undefined): number {
  return (checks ?? []).filter((c) => c.ok).length;
}

/** フィードバックの JSON を読み取る。読めなければ null。repTexts を渡すと、根拠の発言を会話と照らし合わせる */
export function parseFeedback(raw: string, repTexts?: string[]): RoleplayFeedback | null {
  const text = String(raw ?? "").replace(/```json|```/gi, "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let obj: unknown;
  try {
    obj = JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!obj || typeof obj !== "object") return null;
  const o = obj as Record<string, unknown>;
  const good = strList(o.good, 3, 60);
  const improve = strList(o.improve, 3, 70);
  let nextLine = String(o.nextLine ?? "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim();
  if (nextLine.length > 100) nextLine = nextLine.slice(0, 99) + "…";
  if (good.length === 0 && improve.length === 0 && !nextLine) return null;
  let issueNote = String(o.issueNote ?? "").replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim();
  if (issueNote.length > 80) issueNote = issueNote.slice(0, 79) + "…";
  const checks = parseChecks(o.checks, repTexts);
  return {
    ...(checks ? { checks } : {}),
    good,
    improve,
    nextLine,
    ...(issueNote ? { issueNote } : {}),
  };
}

/** 読み上げ用に、記号や絵文字を外す */
export function speechTextOf(text: string): string {
  return String(text ?? "")
    .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[「」『』（）()＊*※~〜]/g, " ")
    .replace(/…+/g, "、")
    .replace(/\s+/g, " ")
    .trim();
}

/* ---------------- 本物の取材の話し方を参考にする ---------------- */

/** 取材の文字起こしの1件ぶん（取材タブに取り込んだもの） */
export interface TalkSource {
  storeName?: string;
  /** 記録した営業の名前など、伏せたい名前 */
  names?: string[];
  turns: { speaker: string; text: string }[];
}

/** お店の人の発言か（営業・取材担当の発言は使わない） */
export function isOwnerSpeaker(label: string): boolean {
  const s = String(label ?? "");
  if (/営業|取材|担当|ぐるポ|インタビュアー|聞き手/.test(s)) return false;
  return /お店|店舗|店主|オーナー|店長|大将|女将|ママ|マスター/.test(s);
}

const MASK = "◯◯";
/** 「〜さん」でも人の名前ではない言葉 */
const NOT_NAME_SAN = /^(お客|客|常連|皆|みな|業者|店員|スタッフ|お隣|近所|ご近所|大家|農家|漁師|魚屋|八百屋|肉屋|酒屋|問屋|お母|お父|奥|旦那|息子|娘|子ども|お子|若い|学生|先輩|後輩|職人|板前|シェフ|バイト|社員|ぐるポ|営業|取材|お年寄り|年配|お医者|先生)$/;

function escapeReg(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 伏せる名前の一覧（店名は空白で分けた部分も伏せる） */
export function maskWordsOf(sources: TalkSource[]): string[] {
  const out = new Set<string>();
  for (const src of sources) {
    for (const raw of [src.storeName ?? "", ...(src.names ?? [])]) {
      const t = raw.replace(/\s*取材$/, "").trim();
      if (t.length >= 2) out.add(t);
      for (const part of t.split(/[\s　・／/]+/)) if (part.length >= 2) out.add(part);
    }
  }
  return [...out].sort((a, b) => b.length - a.length);
}

/** 店名・人の名前・電話番号・メール・URL・SNS のアカウント・住所を伏せ字にする */
export function maskPersonal(text: string, words: string[] = []): string {
  let t = String(text ?? "");
  for (const w of words) t = t.replace(new RegExp(escapeReg(w), "g"), MASK);
  t = t
    .replace(/https?:\/\/\S+/g, MASK)
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, MASK)
    .replace(/@[A-Za-z0-9_.]{2,}/g, MASK)
    .replace(/[0-9０-９]{2,4}[-‐ー−（）()\s]?[0-9０-９]{2,4}[-‐ー−\s]?[0-9０-９]{3,4}/g, MASK)
    .replace(
      /(北海道|東京都|京都府|大阪府|[一-龥]{2,3}県)?[一-龥ァ-ヶ]{2,6}[市区町村](?:[一-龥ァ-ヶ]{1,6}[区町村])?(?:[一-龥ァ-ヶ]{1,6})?(?:[0-9０-９]+(?:丁目|番地|番|号|[-－‐])?)*/g,
      MASK
    )
    .replace(/([一-龥ァ-ヶー]{1,6})(さん|様|さま|くん|君|ちゃん|氏)/g, (m, name: string, suf: string) =>
      NOT_NAME_SAN.test(name) ? m : `${MASK}${suf}`
    );
  return t.replace(/(◯◯)+/g, MASK);
}

const SAMPLE_MIN = 8;
const SAMPLE_MAX = 90;

function clipSample(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= SAMPLE_MAX) return t;
  const sentences = t.match(/[^。！？!?]+[。！？!?]?/g) ?? [t];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > SAMPLE_MAX) break;
    out += s;
  }
  return out || t.slice(0, SAMPLE_MAX);
}

/**
 * 文字起こしから、お店の人の発言を少しだけ選ぶ（伏せ字にしてから）。
 * いろいろなお店から1〜2件ずつ取り、同じ文は1つにする。
 */
export function pickOwnerSamples(
  sources: TalkSource[],
  max = 6,
  rand: () => number = Math.random
): string[] {
  const words = maskWordsOf(sources);
  const perSource = sources
    .map((src) =>
      src.turns
        .filter((x) => isOwnerSpeaker(x.speaker))
        .map((x) => clipSample(maskPersonal(x.text, words)))
        .filter((x) => x.length >= SAMPLE_MIN && x.replace(/◯◯/g, "").trim().length >= SAMPLE_MIN)
    )
    .filter((list) => list.length > 0);
  const shuffle = <T,>(list: T[]): T[] => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const picked: string[] = [];
  const seen = new Set<string>();
  for (let round = 0; round < 2 && picked.length < max; round++) {
    for (const list of shuffle(perSource)) {
      if (picked.length >= max) break;
      const cand = shuffle(list).find((x) => !seen.has(x));
      if (cand) {
        seen.add(cand);
        picked.push(cand);
      }
    }
  }
  return picked;
}

/* ---------------- 読み上げの声 ---------------- */

export interface OwnerVoiceStyle {
  gender: "male" | "female";
  /** 話す速さ（1 がふつう） */
  rate: number;
  /** 声の高さ（1 がふつう） */
  pitch: number;
}

const clampNum = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v * 100) / 100));

/** お店の人の設定から、読み上げの声（男女・速さ・高さ）を決める */
export function voiceStyleOf(p: OwnerProfile): OwnerVoiceStyle {
  const gender = p.gender === "female" ? "female" : "male";
  let rate = 1.05;
  let pitch = gender === "female" ? 1.1 : 0.9;
  if (p.tension === "bright") {
    rate += 0.12;
    pitch += 0.1;
  } else if (p.tension === "quiet") {
    rate -= 0.1;
    pitch -= 0.08;
  }
  if (p.temper === "hasty") rate += 0.1;
  else if (p.temper === "careful") rate -= 0.05;
  if (p.age === "20s") {
    rate += 0.05;
    pitch += 0.05;
  } else if (p.age === "50s") {
    pitch -= 0.04;
  } else if (p.age === "60s") {
    rate -= 0.1;
    pitch -= 0.08;
  }
  return { gender, rate: clampNum(rate, 0.8, 1.35), pitch: clampNum(pitch, 0.6, 1.5) };
}

/** 読み上げを文ごとに区切る（返事が届いた分から話し始めるため）。最後の未完の文は rest に残す */
export function splitSpeakable(text: string): { done: string[]; rest: string } {
  const done: string[] = [];
  const re = /[^。！？!?]*[。！？!?]+/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const t = m[0].trim();
    if (t) done.push(t);
    last = re.lastIndex;
  }
  return { done, rest: text.slice(last) };
}

// USEN MUSIC（prod-3-5 Wi-Fiプラン／prod-3-6 LTEプラン）の研修スライド（資料型）で共通に使う部品。
// 数字はすべて USEN の公式ページ（USEN MUSIC・料金・よくある質問・機能・設置方法・活用イメージ・著作権）で 2026-12-14 に確かめたもの。
// プランごとの違い（つなぎ方・向いているお店・費用）は、それぞれの資料（trainingDeckUsenMusicWifi.ts / trainingDeckUsenMusicLte.ts）に書く。
import type { DeckBlock, DeckSource } from "./trainingDeckTypes";

export const MU_D = "2026-12-14";

export const MU_SOURCES: DeckSource[] = [
  { id: "mu-std", label: "USEN MUSIC サービス紹介（公式）", url: "https://usen.com/service/bgm/u-music/standard/", checkedDate: MU_D },
  { id: "mu-price", label: "USEN MUSIC 設置・料金（公式）", url: "https://usen.com/service/bgm/u-music/price/", checkedDate: MU_D },
  { id: "mu-faq", label: "USEN MUSIC よくある質問（公式）", url: "https://usen.com/service/bgm/u-music/faq/std.html", checkedDate: MU_D },
  { id: "mu-func", label: "USEN MUSIC 基本機能・AI BGM（公式）", url: "https://usen.com/service/bgm/u-music/standard/function/", checkedDate: MU_D },
  { id: "mu-setting", label: "USEN MUSIC 設置方法・音響器材（公式）", url: "https://usen.com/service/bgm/u-music/setting/", checkedDate: MU_D },
  { id: "mu-guide", label: "USEN MUSIC 活用イメージ・設置の流れ（公式）", url: "https://usen.com/service/bgm/u-music/guide/", checkedDate: MU_D },
  { id: "mu-copy", label: "USEN 店舗BGMの著作権について（公式）", url: "https://usen.com/service/bgm/copyright/", checkedDate: MU_D },
  { id: "mu-case", label: "USEN MUSIC 導入事例（公式）", url: "https://usen.com/case/bgm/usenmusic/", checkedDate: MU_D },
  { id: "mu-yakkan", label: "USEN MUSIC サービス契約約款（2026年11月25日改定・公式PDF）", url: "https://usen.com/legal/service/umusic.pdf", checkedDate: "2026-12-15" },
];

/** 大きな数字（1資料3つまで。どちらのプランも同じ） */
export const MU_KPIS: DeckBlock = {
  type: "kpis",
  items: [
    { value: "1,000", unit: "以上", label: "BGMチャンネルの数", note: "楽曲は500万曲。どれも店舗で流す著作権の手続きずみ", sourceIds: ["mu-faq", "mu-func"] },
    { value: "約80万", unit: "件", label: "USEN の店舗BGMのお客さんの数", note: "店舗BGMで60年以上", sourceIds: ["mu-std", "mu-setting"] },
    { value: "4", unit: "営業日", label: "契約から使い始めるまで（最短）", note: "設置の日はお店の都合に合わせて決める", sourceIds: ["mu-faq"] },
  ],
};

/** どんなサービス？（共通の説明） */
export const MU_WHAT_POINTS: DeckBlock = {
  type: "points",
  title: "どんなサービス？",
  items: [
    "USEN の店舗向けBGM。専用の8インチタブレット1台で、1,000以上のチャンネルとAIの選曲から流す",
    "どの曲も店舗で流すための著作権の手続きずみ。JASRAC への手続きと支払いは USEN がまとめて行う",
    "時間帯・曜日・天気に合わせて自動で切り替え、開店・閉店などの店内放送も流せる",
    "スピーカー・アンプはお店の広さに合わせて USEN が選び、取り付けまで行う（別に見積もり）",
    "つなぎ方は2つ：SIM が入った「LTEモデル」と、お店のネットを使う「Wi-Fiモデル」",
  ],
  sourceIds: ["mu-std", "mu-copy", "mu-func", "mu-setting", "mu-price"],
};

/** 主な機能（共通） */
export const MU_FEATURE_CARDS: DeckBlock = {
  type: "cards",
  title: "主な機能",
  items: [
    { icon: "menu", title: "1,000以上のチャンネル", body: "プロが編成した番組。業種・時間帯・年代などで選べる。店舗に合わない曲は専任のチームが外している", sourceIds: ["mu-func", "mu-faq"] },
    { icon: "chart", title: "AIの選曲", body: "ジャンル・ヒット年代・アーティスト・見本のプレイリストの4つから選ぶだけ。曲ごとに「合う・合わない」を押すとお店の好みを覚える", sourceIds: ["mu-func"] },
    { icon: "doc", title: "自分のプレイリスト", body: "曲名・歌手・年代で探して、1曲ずつ並べられる", sourceIds: ["mu-func"] },
    { icon: "clock", title: "自動の切り替え", body: "時間帯・天気・季節で自動再生。曜日・祝日ごとの電源のON・OFFタイマーで消し忘れもない", sourceIds: ["mu-func"] },
    { icon: "megaphone", title: "店内放送", body: "開店前・閉店・ランチ案内など、業種別のアナウンスを時間を決めて、またはその場で流せる。外国語もある", sourceIds: ["mu-func", "mu-std"] },
    { icon: "phone", title: "パソコン・スマホから編集", body: "番組の予定やプレイリストを店の外から作れる（その場の曲の切り替え・放送はお店のタブレットで）", sourceIds: ["mu-func"] },
  ],
};

/** 店内放送の例（共通） */
export const MU_ANNOUNCE_POINTS: DeckBlock = {
  type: "points",
  title: "店内放送でできること（公式の例）",
  items: [
    "スタッフ向け：開店10分前・開店30分前・クリーンタイムの始めと終わり",
    "お客さん向け：ランチメニュー・宴会の予約・まもなく閉店・閉店案内つきの「別れのワルツ」",
    "小売・スーパー：バーゲン・レジ袋の有料のお知らせ・免税の案内（外国語）",
    "店内放送の数は、紹介ページで約1,000種類、機能のページで約1,200種と書かれている",
    "通信機能内蔵モデル「USEN MUSIC with AIR」なら、自分で録音した放送を流すこともできる",
  ],
  sourceIds: ["mu-func", "mu-std"],
};

/** 2つのつなぎ方を比べる表（どちらの資料にも出す。強調する列だけ変える） */
export function muModelTable(highlightCol: 1 | 2): DeckBlock {
  return {
    type: "table",
    title: "LTEモデルと Wi-Fiモデル",
    lead: "流せる曲・機能は同じ。違うのは「どうやってネットにつなぐか」と、それで変わる費用・準備",
    columns: ["項目", "LTEモデル", "Wi-Fiモデル"],
    rows: [
      { head: "つなぎ方", cells: ["タブレットに SIM が入っていて、携帯の電波でつなぐ", "お店の光回線などのネットに、Wi-Fi でつなぐ"] },
      { head: "お店で用意するもの", cells: [{ text: "本体だけ（回線・ルーターはいらない）", tone: "good" }, "通信回線と Wi-Fi（別に必要）"] },
      { head: "初期費用", cells: ["見積もり（SIM の発行手数料を含む）", "見積もり"] },
      { head: "基本利用料（月・税抜）", cells: ["7,000円（スタンダード PLAN LTEモデル）", "6,000円（スタンダード PLAN Wi-Fiモデル）"] },
      { head: "ほかにかかるもの", cells: ["なし（BGM の通信は月額に含まれる）", "お店のネット回線の料金（今払っているもの）"] },
      { head: "気をつけること", cells: ["携帯の電波が入りにくい場所（地下・建物の奥など）", "回線やルーターの調子が悪いと止まることがある"] },
      { head: "仕事の通信にも使う", cells: ["「USEN MUSIC with AIR」なら、BGM のほかに月10GB・25GBまで使える", { text: "なし（お店の回線を使う）", tone: "muted" }] },
      { head: "公式の案内", cells: ["「おすすめ」と書かれている", "すでにネットがあるお店向け"] },
    ],
    highlightCol,
    checked: [{ label: "USEN", date: MU_D }],
    sourceIds: ["mu-price", "mu-faq", "mu-func", "mu-yakkan"],
    latestNotice: true,
    notes: ["基本利用料は約款の料金表の金額（税抜）。料金ページは「お問い合わせください」で、初期費用・機器のレンタル料は申込の内容で変わる", "Wi-Fiモデルはお店のネット回線の料金が別にかかるので、合計は見積もりで比べる"],
  };
}

/** 契約期間・やめるときの決まり（共通。約款の料金表） */
export const MU_CONTRACT_TABLE: DeckBlock = {
  type: "table",
  title: "契約期間とやめるときの決まり",
  lead: "USEN MUSIC サービス契約約款で決まっている。申込のときに書面で渡す",
  columns: ["項目", "内容"],
  rows: [
    { head: "契約期間", cells: ["使い始めた月の翌月1日から2年。満了月に申し出がなければ2年ずつ自動更新"] },
    { head: "やめる手続き", cells: ["やめたい月の前々月の末日までに、所定の書面で申し込む"] },
    { head: "費用がかからない月", cells: ["契約更新期間（契約が満了する月）"] },
    { head: "それ以外の月にやめる（法人）", cells: ["解約事務手数料10,000円＋契約期間の残りの月数分の基本利用料（どちらも課税対象外）"] },
    { head: "それ以外の月にやめる（個人・2022年7月1日以降の申込）", cells: ["通信 PLAN とそのセット：手数料0円＋月額利用料の1か月分（初回の契約期間だけ）／それ以外：10,000円＋残りの月数分の基本利用料"] },
    { head: "プランの変更", cells: ["所定の方法で申し込めば変えられる。契約期間は変わらない"] },
    { head: "そのほかの手数料（税抜）", cells: ["契約事務手数料3,000円・SIM カードの再発行3,000円・一時休止1回3,000円"] },
    { head: "機器をなくした・こわした", cells: ["タブレット・STB 1台30,000円（税抜）など"] },
  ],
  checked: [{ label: "USEN MUSIC サービス契約約款", date: "2026-12-15" }],
  sourceIds: ["mu-yakkan"],
  latestNotice: true,
  notes: ["スタンダード PLAN がどちらの区分（通信 PLAN か、それ以外か）に入るかは、申込書で確かめる（要確認）"],
};

/** セットのプラン（共通） */
export const MU_SET_TABLE: DeckBlock = {
  type: "table",
  title: "選べる組み合わせ（料金はどれも見積もり）",
  columns: ["組み合わせ", "中身", "月額"],
  rows: [
    { head: "店舗BGMのみ", cells: ["BGM・店内放送・プレイリスト", "通信モデルで変わる"] },
    { head: "BGM＋音響機器セット", cells: ["USEN オリジナルスピーカー2台つき", "通信モデルで変わる"] },
    { head: "BGM＋電話・FAX", cells: ["電話と FAX が1台になった USEN PHONE がつく", "通信モデルで変わる"] },
    { head: "BGM＋映像", cells: ["テレビ映像との同時再生・サイネージ（USEN MUSIC Entertainment）", { text: "要確認", tone: "check" }] },
    { head: "BGM＋映像＋エンタメ", cells: ["ミュージックビデオ・カラオケ（別契約）など", { text: "要確認", tone: "check" }] },
    { head: "BGM＋店内通信＋防犯カメラ", cells: ["カメラ用の通信と来店客の分析", { text: "要確認", tone: "check" }] },
  ],
  checked: [{ label: "USEN", date: MU_D }],
  sourceIds: ["mu-guide", "mu-price", "mu-std"],
  notes: ["カラオケは別のオプション契約が必要", "スピーカー・アンプは店舗の広さに合わせて別に見積もり"],
};

/** 曲の流し方と著作権（共通） */
export const MU_COPYRIGHT_TABLE: DeckBlock = {
  type: "table",
  title: "お店で音楽を流す方法と、著作権の手続き",
  lead: "USEN の公式ページ（著作権について）の説明をもとにまとめたもの",
  columns: ["流し方", "お店で流してよいか", "お店がすること"],
  rows: [
    { head: "USEN MUSIC", cells: [{ text: "よい", tone: "good" }, "なし（USEN が JASRAC への手続きと支払いを代わりに行う。契約店のステッカーがもらえる）"] },
    { head: "個人向けの音楽配信（サブスク）", cells: [{ text: "ほとんどが規約で禁止", tone: "check" }, "店舗での利用は規約違反。著作権のほか、歌手・レコード会社の許諾も必要"] },
    { head: "CD を複製した音源（パソコン・プレーヤー）", cells: [{ text: "許諾なしは違法", tone: "check" }, "複製の許諾（著作権・著作隣接権）と、流すことの手続きが必要"] },
    { head: "市販の CD をそのまま流す", cells: ["手続きをすればよい", "JASRAC への手続きと使用料の支払いが必要"] },
  ],
  checked: [{ label: "USEN", date: MU_D }],
  sourceIds: ["mu-copy"],
  notes: ["個人向け配信が店舗で使えないことは、日本レコード協会も発表していると USEN の公式ページにある"],
};

/** 本体（タブレット）のこと（共通） */
export const MU_TABLET_POINTS: DeckBlock = {
  type: "points",
  title: "本体（専用タブレット）",
  items: [
    "8インチの専用タブレット（Android 12）。手持ちのタブレットやスマホは使えない",
    "音の出口：3.5mm の音声端子と Bluetooth 5.0",
    "Wi-Fi は 802.11 a/b/g/n/ac に対応。LTEモデルは SIM が入っている",
    "契約のときに聞いた内容で、AI の初期設定をすませて届く",
    "専用タブレットの契約者は「U MEMBERS」を無料で使える（申込いらず）",
  ],
  sourceIds: ["mu-setting", "mu-faq"],
};

/** サポート（共通） */
export const MU_SUPPORT_POINTS: DeckBlock = {
  type: "points",
  title: "困ったときのサポート",
  items: [
    "電話は年中無休 9:00〜22:30（24時間受付。22:30〜9:00は受付のみ）",
    "お店に来ての対応は平日 10:00〜18:00",
    "通信の異常を自動で見つけて遠くから直すしくみがある",
    "全国約140の拠点から出張修理",
    "契約期間の中の故障（わざとでないもの）は、端末を無償で交換（くわしくは約款）",
  ],
  sourceIds: ["mu-faq", "mu-std"],
};

/** 導入の流れ（共通の手順。プランごとの違いは各資料で足す） */
export const MU_SETUP_STEPS: DeckBlock = {
  type: "steps",
  title: "申込から音が出るまで（共通）",
  steps: [
    { title: "問い合わせ", body: "Web フォーム（24時間）か電話で。近くの担当から連絡がある", who: "お店" },
    { title: "現地の確認・見積もり", body: "建物の配管・今ある音響機器を確かめ、スピーカーの数・アンプを選んで見積もる", who: "USEN" },
    { title: "契約", body: "流したい雰囲気を伝える。AI の初期設定はこの内容で行う", who: "お店・USEN" },
    { title: "設置工事", body: "本体・アンプ・スピーカーの設置と配線、音出しの確認まで USEN の技術スタッフが行う", who: "USEN", days: "最短4営業日（契約から）" },
    { title: "操作の説明・保守", body: "使い方の説明のあと、困ったら同じ窓口へ。請求も USEN にまとまる", who: "USEN" },
  ],
  note: "特別な工事はいらず、コンセントがあれば使える（スピーカー・アンプの取り付けは USEN が行う）",
  sourceIds: ["mu-guide", "mu-std", "mu-faq"],
};

/** 強み（どちらのプランにも当てはまるもの） */
export const MU_COMMON_STRENGTHS = [
  {
    what: "著作権の手続きがいらない",
    why: "どの曲も店舗で流す許諾ずみで、JASRAC への手続きと支払いは USEN が代わりに行う",
    pitch: "「お店で流すための手続きは、全部 USEN がやっています。安心して流せます」",
    evidence: "著作権についてのページ、よくある質問（著作権料の個別の支払いは不要）",
    sourceIds: ["mu-copy", "mu-faq"],
  },
  {
    what: "選曲の手間がいらない",
    why: "1,000以上のチャンネルと AI の選曲。時間帯・天気で自動で切り替え、使うほど好みを覚える",
    pitch: "「朝と夜で曲を変えるのも、自動でやってくれます」",
    evidence: "基本機能・AI BGM のページ",
    sourceIds: ["mu-func"],
  },
  {
    what: "設置から修理まで USEN ひとつ",
    why: "スピーカー選びから取り付け・操作の説明・保守・請求までひとつの窓口。故障は無償交換、全国約140拠点",
    pitch: "「スピーカーの取り付けから修理まで、窓口はひとつです」",
    evidence: "サービス紹介（ワンストップ）、よくある質問（無償交換・出張修理）",
    sourceIds: ["mu-std", "mu-faq"],
  },
];

/** 断り文句（どちらのプランにも当てはまるもの） */
export const MU_COMMON_OBJECTIONS = [
  {
    say: "スマホで音楽アプリを流しているから、お金をかけたくない。",
    answer: "個人向けの音楽配信は、ほとんどが規約でお店での利用を禁止しています。USEN MUSIC はどの曲もお店で流す手続きずみで、お店が手続きや支払いをする必要はありません。",
    check: "責める言い方をしない。「知らない方が多いんです」と添える",
    sourceIds: ["mu-copy"],
  },
  {
    say: "CD を流しているから大丈夫。",
    answer: "市販の CD をそのまま流す場合も、JASRAC への手続きと使用料の支払いが必要です。USEN MUSIC なら、その手続きを USEN が代わりに行います。",
    check: "CD をパソコンなどに取り込んでいないか（許諾なしは違法）",
    sourceIds: ["mu-copy"],
  },
  {
    say: "いくらかかるの？",
    answer: "基本利用料は月7,000円（LTEモデル）・6,000円（Wi-Fiモデル）、税抜です。初期費用とスピーカーなどの機器は、お店の広さで変わるので見積もりを出します。",
    check: "合計は見積もり。料金ページは「お問い合わせください」",
    sourceIds: ["mu-price", "mu-yakkan"],
  },
  {
    say: "今のタブレットで使えないの？",
    answer: "使えません。AI の初期設定をすませた専用タブレットをお届けします。",
    check: "置き場所とコンセント",
    sourceIds: ["mu-faq"],
  },
  {
    say: "スピーカーを買い直すのは大変。",
    answer: "今ある音響機器を見せてもらってから、何が必要かを決めます。新しく要るときは、お店の広さに合わせて USEN が選んで取り付けます。",
    check: "今のアンプ・スピーカーの有無",
    sourceIds: ["mu-setting", "mu-guide"],
  },
  {
    say: "壊れたら面倒。",
    answer: "契約期間の中の故障（わざとでないもの）は端末を無償で交換します。電話は年中無休で、全国約140の拠点から出張修理します。",
    check: "くわしい条件は約款",
    sourceIds: ["mu-faq"],
  },
  {
    say: "選曲する時間なんてない。",
    answer: "AI が選曲し、時間帯や天気で自動で切り替えます。電源の ON・OFF もタイマーにできます。",
    check: "朝・昼・夜で客層が変わるか",
    sourceIds: ["mu-func"],
  },
];

/** 言ってはいけないこと（どちらのプランにも当てはまるもの） */
export const MU_COMMON_DONTS = [
  { text: "「スマホで音楽アプリを流すのは犯罪です」と責める", why: "お店を責めると話が終わる。正しくは「規約違反」で、お店も知らないことが多い", instead: "「お店で流すには手続きが要るんです。知らない方が多いんですよ」" },
  { text: "「月◯円だけです」と合計のように言う", why: "約款の基本利用料（LTE 7,000円・Wi-Fi 6,000円、税抜）のほかに、初期費用・機器のレンタル料がかかる", instead: "「基本利用料は月◯円（税抜）で、ほかに初期費用と機器の分を見積もります」" },
  { text: "「業界No.1です」とだけ言う", why: "公式の記載には調査の条件（2025年1月のインターネット調査・店舗で働く人が対象）がつく。条件を落とすと誤解される", instead: "「お客さんの数は約80万件です」と事実で話す" },
  { text: "「今日届いてすぐ流せます」", why: "契約から最短4営業日。設置の日はお店と決める", instead: "「早ければ契約から4営業日で使えます」" },
  { text: "「契約期間も解約金もありません」", why: "約款で契約期間は2年（自動更新）。更新の月以外にやめると解約事務手数料・違約金がかかる", instead: "「契約は2年ごとで、やめる月は契約の満了月です」" },
];

/** 商談前の確認（どちらのプランにも当てはまるもの） */
export const MU_COMMON_PREP: { title: string; items: string[] } = {
  title: "BGMの今と音響",
  items: [
    "今どうやって流しているか（音楽アプリ・CD・有線・流していない）",
    "今のアンプ・スピーカーの有無と、店の広さ・内装",
    "流したい雰囲気・時間帯で客層が変わるか",
    "店内放送を使いたい場面（開店・閉店・ランチ・セール）",
    "USEN のほかのサービス（決済・回線・電話）を使っているか",
  ],
};

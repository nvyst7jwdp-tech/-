// 不動産の一括査定（いえカツLIFE・リビンマッチ・ズバット不動産売却・RE-Guide）の研修スライドで共通に使う部品。
// どの会社でも同じ「不動産を売るときの基本」（売り方・費用・流れ・個人情報の扱い）をまとめる。
// 数字は各社の公式ページ（2026-12-14 確認）に書かれているものだけ。出典の id は FD_COMMON_SOURCES のもの。
import type { DeckBlock, DeckSource } from "./trainingDeckTypes";

export const FD_CHECKED = "2026-12-14";

/** 共通の部品が使う出典（各商材の資料の sources に足す） */
export const FD_COMMON_SOURCES: DeckSource[] = [
  { id: "fdc-ik-top", label: "いえカツLIFE 売却方法ごとの特徴・よくある質問（公式）", url: "https://iekatu-life.com/", checkedDate: FD_CHECKED },
  { id: "fdc-lv-sell", label: "リビンマッチ 不動産売却の流れ・よくある質問（公式）", url: "https://www.lvnmatch.jp/sell/", checkedDate: FD_CHECKED },
  { id: "fdc-lv-faq", label: "リビンマッチ よくある質問（公式）", url: "https://www.lvnmatch.jp/faq/", checkedDate: FD_CHECKED },
  { id: "fdc-zb-flow", label: "ズバット不動産売却 不動産売却の流れ（公式）", url: "https://sumikamatch.jp/flowstep/", checkedDate: FD_CHECKED },
  { id: "fdc-zb-fee", label: "ズバット不動産売却 よくある質問・仲介手数料（公式）", url: "https://sumikamatch.jp/faq/cost/aikbfe/", checkedDate: FD_CHECKED },
  { id: "fdc-zb-desk", label: "ズバット不動産売却 よくある質問・机上査定（公式）", url: "https://sumikamatch.jp/faq/assessment/3943/", checkedDate: FD_CHECKED },
  { id: "fdc-lv-top", label: "リビンマッチ トップ（公式）", url: "https://www.lvnmatch.jp/", checkedDate: FD_CHECKED },
  { id: "fdc-zb-top", label: "ズバット不動産売却 トップ（公式）", url: "https://sumikamatch.jp/", checkedDate: FD_CHECKED },
  { id: "fdc-zb-camp", label: "ズバット不動産売却 キャンペーン情報（公式）", url: "https://sumikamatch.jp/campaign/", checkedDate: FD_CHECKED },
  { id: "fdc-rg-top", label: "RE-Guide不動産一括査定 トップ（公式）", url: "https://www.re-guide.jp/assess/", checkedDate: FD_CHECKED },
  { id: "fdc-ik-company", label: "いえカツLIFE 運営会社（公式）", url: "https://iekatu-life.com/company_data", checkedDate: "2026-12-15" },
  { id: "fdc-ik-terms", label: "いえカツLIFE 利用規約（公式）", url: "https://iekatu-life.com/terms", checkedDate: "2026-12-15" },
  { id: "fdc-rg-price", label: "RE-Guide 不動産売却ガイド 売り出し価格を決める（公式）", url: "https://www.re-guide.jp/assess/docs/guide/price.html", checkedDate: FD_CHECKED },
];

/** 一括査定のしくみ（どの会社も同じ形） */
export const FD_HOW_IT_WORKS: DeckBlock = {
  type: "steps",
  title: "一括査定のしくみ（どのサイトも同じ形）",
  steps: [
    { title: "持ち主が入力する", body: "物件の場所・種類・広さ・築年数などと、連絡先を1回だけ入力する", who: "物件の持ち主" },
    { title: "サイトが会社を選ぶ", body: "物件の場所や種類に合う不動産会社を、提携している会社の中から選んで、まとめて査定を頼む", who: "一括査定サイト" },
    { title: "各社から連絡が来る", body: "選ばれた不動産会社から、電話やメールで直接連絡が来る。査定の結果や、訪問して詳しく見るかを相談する", who: "不動産会社" },
    { title: "比べて決める", body: "査定額だけでなく、根拠・売り方・担当者の対応を比べる。売るかどうか、どこに頼むかは持ち主が決める", who: "物件の持ち主" },
  ],
  note: "査定額は「売れると見込まれる値段」で、その値段で売れることを約束するものではない（各社の公式ページに書かれている）",
  sourceIds: ["fdc-lv-sell", "fdc-ik-top"],
};

/** 机上査定と訪問査定 */
export const FD_APPRAISAL_TYPES: DeckBlock = {
  type: "table",
  title: "机上査定（簡易査定）と訪問査定（本査定）",
  lead: "まず机上査定で目安を知り、売ると決めたら訪問査定で詳しく見てもらう、という使い方ができる",
  columns: ["項目", "机上査定（簡易査定）", "訪問査定（本査定）"],
  rows: [
    { head: "どうやって出す", cells: ["過去の取引事例や路線価など、物件の情報と周りの事例から出す", "不動産会社が現地を見て、権利や法令の問題、市場の動きも調べて出す"] },
    { head: "家に来るか", cells: [{ text: "来ない", tone: "good" }, "来る（日時は相談して決める）"] },
    { head: "わかること", cells: ["おおよその値段（今の資産価値の目安）", "実際の売り出し価格を決めるための査定価格"] },
    { head: "向いている人", cells: ["まず目安だけ知りたい人", "売ることを具体的に考えている人"] },
  ],
  checked: [
    { label: "ズバット不動産売却", date: FD_CHECKED },
    { label: "RE-Guide", date: FD_CHECKED },
  ],
  sourceIds: ["fdc-zb-desk", "fdc-rg-price"],
  notes: ["RE-Guide の売却ガイドでは「査定価格は、おおよそ3か月以内に売れると思われる価格」と説明している"],
};

/** 3つの売り方（仲介・業者買取・リースバック）。いえカツLIFE の公式の説明がもと */
export const FD_SELL_METHODS: DeckBlock = {
  type: "table",
  title: "3つの売り方を比べる",
  lead: "どれがよいかは人によって違う。違いを知ったうえで、持ち主が不動産会社と相談して決める",
  columns: ["項目", "仲介", "業者買取", "リースバック"],
  rows: [
    { head: "どんな方法", cells: ["不動産会社が買う人を探す", "不動産会社がそのまま買い取る", "売ったあと、買った人に家賃を払って住み続ける"] },
    { head: "向いている人", cells: ["できるだけ高く売りたい人", "早く確実に売りたい人", "売ったあとも今の家に住みたい人"] },
    { head: "仲介手数料", cells: ["かかる（上限は法律で決まっている）", { text: "かからない", tone: "good" }, { text: "要確認（会社ごと）", tone: "check" }] },
    { head: "期間", cells: ["査定の依頼から引き渡しまで3〜6か月ほどが目安（半年以上のことも）", "買主が会社なので早い（日数は会社ごとに要確認）", "お金が入るまで1週間〜1か月ほど（いえカツLIFEの説明）"] },
    { head: "気をつけること", cells: ["買う人が見つかるまで売れない。査定額で売れるとは限らない", "会社は安く買うほど利益になるので、売主と利益がぶつかることがある", "売る値段が住宅ローンの残りより高くないと使えない。家賃が周りより高くなることがある"] },
  ],
  checked: [
    { label: "いえカツLIFE", date: FD_CHECKED },
    { label: "リビンマッチ", date: FD_CHECKED },
  ],
  sourceIds: ["fdc-ik-top", "fdc-lv-sell"],
  notes: ["リースバックは、将来買い戻せる場合がある（いえカツLIFEの説明）。条件は会社ごとに違う"],
};

/** 売るときにかかるお金（仲介で売ったとき） */
export const FD_SELL_COSTS: DeckBlock = {
  type: "table",
  title: "売るときにかかるお金（仲介で売ったとき）",
  lead: "一括査定そのものは無料。お金がかかるのは、実際に売ったとき",
  columns: ["項目", "中身", "いつ"],
  rows: [
    { head: "仲介手数料", cells: ["上限は「売った値段（税抜）×3%＋6万円＋消費税」（400万円を超える取引のとき）。例：3,000万円で売ると上限は105万6,000円（税込）", "売買契約が決まったら。契約時と引き渡し時に半分ずつ払うことが多い"] },
    { head: "印紙税", cells: ["売買契約書にかかる税金", "売買契約のとき"] },
    { head: "登記の費用", cells: ["住宅ローンの抵当権を消す手続きなど", "引き渡しのとき"] },
    { head: "所得税・住民税", cells: ["売って利益が出たときにかかる。原則、確定申告が必要", "売った翌年の確定申告"] },
  ],
  checked: [
    { label: "リビンマッチ", date: FD_CHECKED },
    { label: "ズバット不動産売却", date: FD_CHECKED },
  ],
  sourceIds: ["fdc-lv-sell", "fdc-lv-faq", "fdc-zb-fee"],
  latestNotice: true,
  notes: [
    "仲介手数料は成功報酬。売買契約が決まらなければ、原則かからない（リビンマッチ・ズバットの説明）",
    "上限は法律で決まっていて、下限や定価はない（ズバットの説明）。安い物件の特例などは不動産会社に確かめる",
    "税金の計算は、税理士や税務署に確かめるよう案内する（営業担当は計算しない）",
  ],
};

/** 売ると決めてから引き渡しまで */
export const FD_SELL_FLOW: DeckBlock = {
  type: "steps",
  title: "売ると決めてから、引き渡しまで（仲介のとき）",
  steps: [
    { title: "準備", body: "相場を調べ、買ったときの売買契約書・重要事項説明書などの書類をそろえる", who: "持ち主" },
    { title: "査定と会社選び", body: "複数の会社に査定を頼み、比べて、売却を任せる会社と媒介契約を結ぶ", who: "持ち主・不動産会社" },
    { title: "売り出し・内覧", body: "売り出し価格を決めて売り出す。買いたい人の内覧に対応し、値段や引き渡しの時期を話し合う", who: "不動産会社", days: "3〜6か月ほどが目安" },
    { title: "売買契約", body: "重要事項の説明を受け、手付金（売った値段の5〜10%ほど）を受け取って契約する", who: "持ち主・買主" },
    { title: "引き渡し", body: "残りの代金を受け取り、ローンがあれば返して抵当権を消し、鍵を渡す", who: "持ち主・買主", days: "契約から1〜2か月ほど" },
  ],
  note: "期間の目安はリビンマッチの公式の説明。場所や物件の状態、値段によってはもっとかかる",
  sourceIds: ["fdc-zb-flow", "fdc-lv-sell"],
};

/** 媒介契約の3つの種類（中身の細かい決まりは不動産会社が説明する） */
export const FD_CONTRACT_TYPES: DeckBlock = {
  type: "cards",
  title: "媒介契約は3種類（売却を任せるときの契約）",
  items: [
    { icon: "users", title: "一般媒介契約", body: "複数の不動産会社に同時に頼める", sourceIds: ["fdc-lv-faq"] },
    { icon: "store", title: "専任媒介契約", body: "1社だけに任せる契約", sourceIds: ["fdc-lv-faq"] },
    { icon: "shield", title: "専属専任媒介契約", body: "1社だけに任せ、自分で見つけた買主とも直接は契約しない形", sourceIds: ["fdc-lv-faq"] },
  ],
};

/** 個人情報と同意（紹介する前に必ず） */
export const FD_PRIVACY_NOTE: DeckBlock = {
  type: "note",
  tone: "warning",
  body:
    "一括査定に入力した名前・電話番号・物件の情報は、サイトが選んだ不動産会社に渡り、その会社から連絡が来る。紹介する前に「複数の会社から連絡が来ること」「情報が不動産会社に渡ること」を伝え、本人の同意をもらう。本人に代わって勝手に入力しない。",
  sourceIds: ["fdc-lv-sell"],
};

/** 言ってはいけないこと（不動産の一括査定で共通） */
/** max は「最大6社」のような、その商材の依頼先の数 */
export function fdDonts(max: string): { text: string; why: string; instead?: string }[] {
  return [
  { text: "「必ず高く売れます」「査定額で売れます」", why: "査定額は見込みで、売れる値段を約束するものではないと各社が書いている", instead: "「複数の会社の査定と根拠を比べられます」" },
  { text: "「一番高く買ってくれます」「業界最安の手数料です」", why: "根拠がない。手数料は会社ごとに決まり、サイトが決めるものではない", instead: "「どこに頼むかは比べてから決められます」" },
  { text: "「絶対に損はしません」「必ず得します」", why: "売るかどうか・いくらで売るかで結果は変わる。税金がかかることもある", instead: "「売るかどうかは、査定を見てから決められます」" },
  { text: "本人の同意なしに名前や電話番号を入力する・人に教える", why: "個人情報は不動産会社に渡り、連絡が来る。本人の同意が前提", instead: "連絡が来ることを伝え、本人の前で本人に入力してもらう" },
  { text: "「電話は来ません」「1社からしか連絡は来ません」", why: "一括査定は複数の会社から電話やメールが来るしくみ", instead: `「${max}から連絡が来ます。都合のよい時間を書いておけます」` },
  { text: "持ち主でない人（借りている人・家族の一人）に、勝手に売る話を進めさせる", why: "売るには持ち主（共有なら全員）の判断が必要", instead: "「持ち主の方はどなたですか」と先に確かめる" },
  { text: "税金・ローン・相続の中身を言い切る", why: "営業担当は専門家ではない。間違えると大きな損になる", instead: "「不動産会社や税理士・司法書士に確かめましょう」" },
  { text: "売る気がない人に、特典目当ての入力をすすめる", why: "売る意思のない査定依頼は不動産会社の迷惑になると、サイト側も注意している", instead: "売ることを考えている人にだけ案内する" },
  ];
}

/** 商談前の確認（不動産の一括査定で共通） */
export const FD_PREP_GROUPS: { title: string; items: string[] }[] = [
  {
    title: "紹介する前の同意（いちばん大事）",
    items: [
      "持ち主本人か（共有なら、ほかの持ち主の考えも聞いているか）",
      "複数の不動産会社から電話・メールが来ることを伝え、了解をもらった",
      "名前・電話番号・物件の情報が不動産会社に渡ることを伝え、同意をもらった",
      "入力は本人にしてもらう（代わりに入力しない）",
      "家族に知られたくないなど、連絡のしかたの希望を聞いた",
    ],
  },
  {
    title: "物件のこと",
    items: [
      "場所（都道府県・市区町村・町名）",
      "種類（マンション・一戸建て・土地・店舗やビル・アパート一棟 など）",
      "広さ・築年数（わかる範囲で）",
      "住宅ローンが残っているか（リースバックを考えるなら特に）",
      "相続・共有・借地など、事情があるか",
    ],
  },
  {
    title: "あると話が早い書類（なくても査定は頼める）",
    items: ["固定資産税の納税通知書", "登記簿謄本", "買ったときの売買契約書・重要事項説明書", "建物の図面"],
  },
];

/** 4つの一括査定サイトを比べる表。highlightCol はその資料の商材の列（1〜4） */
export function fdCompareTable(highlightCol: 1 | 2 | 3 | 4): DeckBlock {
  return {
    type: "table",
    title: "4つの一括査定サイトを比べる（公式ページの記載）",
    lead: "どれがよいかではなく、物件と持ち主の希望に合うものを選ぶ。数字は各社の公式ページの書き方のまま",
    columns: ["項目", "いえカツLIFE", "リビンマッチ", "ズバット不動産売却", "RE-Guide"],
    rows: [
      { head: "提携している会社", cells: ["超厳選800社", "全国2,100社以上（サービスごとに違う）", "厳選800社", "独自の審査を通った900社以上"] },
      { head: "一度に頼める数", cells: ["最大6社", "最大6社", "最大6社", { text: "最大10社", tone: "good" }] },
      { head: "入力の時間", cells: ["最短60秒", "最短45秒", "58秒", "約1分"] },
      { head: "売り方", cells: ["仲介・業者買取・リースバックをまとめて査定", "売却・買取・任意売却・リースバック・土地活用など目的ごとに", "売却（仲介）の査定が中心", "売却の査定・収益物件の査定・賃料の査定"] },
      { head: "物件で目立つ点", cells: ["相続・離婚・共有持分・借地・底地・再建築不可なども案内", "戸建て・マンション・土地のほか、アパートや山林も", "マンション・戸建て・土地。売却事例から相場を調べられる", "アパート一棟・マンション一棟・事務所や店舗ビルも選べる"] },
      { head: "運営", cells: ["サムライ・アドウェイズ（アドウェイズグループ）", "リビン・テクノロジーズ（東証グロース・4445）", "ウェブクルー", "ウェイブダッシュ（2006年にSBI不動産ガイドとして開始）"] },
      { head: "安心の材料", cells: ["弁護士の初回法律相談が無料", "プライバシーマーク", "ISO27001", "参加する会社を独自に審査"] },
    ],
    highlightCol,
    checked: [
      { label: "いえカツLIFE", date: FD_CHECKED },
      { label: "リビンマッチ", date: FD_CHECKED },
      { label: "ズバット不動産売却", date: FD_CHECKED },
      { label: "RE-Guide", date: FD_CHECKED },
    ],
    sourceIds: ["fdc-ik-top", "fdc-ik-company", "fdc-ik-terms", "fdc-lv-top", "fdc-lv-faq", "fdc-zb-top", "fdc-zb-camp", "fdc-rg-top"],
    latestNotice: true,
    notes: [
      "どのサイトも査定の依頼は無料。売ったときの仲介手数料などは、頼んだ不動産会社に払う",
      "提携の数・入力の時間は各社の書き方で、数え方が同じとは限らない。多い・速いで優劣を言わない",
      "ズバット不動産売却のキャンペーンページには、RE-Guide・HOME4U に加盟する会社とも提携している旨の記載がある（同じ会社から連絡が来ることもありうる）",
    ],
  };
}

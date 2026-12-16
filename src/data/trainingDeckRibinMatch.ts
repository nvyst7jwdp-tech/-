// リビンマッチ（prod-8-3）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はリビンマッチの公式ページ（2026-12-14 確認）に書かれているものだけ。共通の部品は trainingDeckFudosanCommon.ts。
// 営業担当がするのは「物件を持っているお店の人などに、リビンマッチの一括査定を案内し、本人の同意をとって申込を手伝う」ところまで。
import type { TrainingDeck } from "./trainingDeckTypes";
import {
  FD_APPRAISAL_TYPES,
  FD_CHECKED,
  FD_COMMON_SOURCES,
  FD_CONTRACT_TYPES,
  FD_HOW_IT_WORKS,
  FD_PREP_GROUPS,
  FD_PRIVACY_NOTE,
  FD_SELL_COSTS,
  FD_SELL_FLOW,
  FD_SELL_METHODS,
  fdCompareTable,
  fdDonts,
} from "./trainingDeckFudosanCommon.ts";

const D = FD_CHECKED;

export const RIBIN_MATCH_DECK: TrainingDeck = {
  productId: "prod-8-3",
  sources: [
    ...FD_COMMON_SOURCES,
    { id: "lv-present", label: "リビンマッチ 売却依頼で2千円分のギフトカードをプレゼント（公式）", url: "https://www.lvnmatch.jp/sell/present/", checkedDate: "2026-12-15" },
    { id: "lv-privacy", label: "リビンマッチ 個人情報の取り扱い（公式）", url: "https://www.lvnmatch.jp/privacy/", checkedDate: D },
  ],
  summary: [
    "査定の依頼は==無料==。最短45秒の入力で、最大6社に売却の査定をまとめて頼める。",
    "東証グロース上場のリビン・テクノロジーズが運営。売却のほか買取・任意売却・リースバック・土地活用・賃貸管理など==目的ごとに==相談先を探せる。",
    "入力した情報は提携する不動産会社に渡り、各社から直接連絡が来る。紹介の前に==本人の同意==をもらう。",
  ],
  toConfirm: [
    "取り扱いのない地域（よくある質問に「一部の地域においてはお取り扱いがない」とあるが、どこかは公式に記載なし。フォームで確かめる）",
    "私たちから紹介したときの申込の方法と、紹介が成立したと見なされる条件（本人確認・査定の完了など）",
  ],
  checklist: [
    { id: "overview", label: "リビンマッチを「無料・最短45秒で最大6社に査定、目的ごとに相談先を探せる」と一言で言える", chapterId: "lv-overview" },
    { id: "fit", label: "持ち主か・目的（売る・貸す・活用する）・物件の場所を聞き、合うかを確かめた", chapterId: "lv-fit" },
    { id: "price", label: "査定は無料で、売ったときの仲介手数料などを説明できる", chapterId: "lv-cost" },
    { id: "flow", label: "4つの手順と、連絡が来ることへの本人の同意を確かめてから申込を手伝った", chapterId: "lv-apply" },
    { id: "cautions", label: "「必ず高く売れる」などの言い切りをせず、個人情報を勝手に入力しなかった", chapterId: "lv-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "lv-objections" },
  ],
  chapters: [
    // ===== 1 概要 =====
    {
      id: "lv-overview",
      audience: "both",
      kind: "overview",
      title: "リビンマッチをひと目で",
      shortLabel: "概要",
      conclusion: "上場企業が運営する不動産の比較サイト。無料・最短45秒で最大6社に査定を頼め、売る以外の目的にも相談先がある",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "2,100", unit: "社以上", label: "全国の提携不動産会社", note: "サービスごとに社数は違う。よくある質問では「全国数百社」と書いている", sourceIds: ["fdc-lv-top", "fdc-lv-faq"] },
            { value: "6", unit: "社", label: "一度に査定を頼める数（最大）", sourceIds: ["fdc-lv-sell", "fdc-lv-faq"] },
            { value: "45", unit: "秒", label: "申込の入力（最短）", sourceIds: ["fdc-lv-sell"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "物件の情報と連絡先を1回入力すると、合う不動産会社（最大6社）にまとめて無料で査定を頼める",
                "戸建て・マンション・土地のほか、アパートや山林などにも広く対応している",
                "運営はリビン・テクノロジーズ株式会社（東証グロース上場・証券コード4445）",
                "年間240,000件の査定依頼・資料請求の実績があると公式に書かれている",
                "プライバシーマークを取っていて、物件や個人情報が許可なくネットなどに公開されることはないと案内している",
              ],
              sourceIds: ["fdc-lv-top", "fdc-lv-sell"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "目的ごとのサービス",
              items: [
                { icon: "yen", title: "売る", body: "不動産売却・不動産買取・任意売却・リースバック", sourceIds: ["fdc-lv-top"] },
                { icon: "store", title: "貸す・活かす", body: "賃貸管理（賃料の査定を含む）・土地活用", sourceIds: ["fdc-lv-top"] },
                { icon: "check", title: "住まいを直す", body: "住み替え＋リフォーム・外壁塗装", sourceIds: ["fdc-lv-top"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "営業担当がするのは「案内」と「本人の同意をとって申込を手伝う」ところまで。査定額を出す・売り方を決める・契約するのは不動産会社と持ち主。",
        },
      ],
    },

    // ===== 2 お店（持ち主）：申込から連絡まで =====
    {
      id: "lv-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "申し込んでから、査定の連絡が来るまで",
      shortLabel: "申込〜連絡",
      conclusion: "入力すると、頼んだ不動産会社から直接連絡が来る。比べて納得できる会社があれば、そこで初めて契約する",
      blocks: [
        FD_HOW_IT_WORKS,
        {
          type: "steps",
          title: "リビンマッチの場合（4つのステップ）",
          steps: [
            { title: "物件と連絡先を入力", body: "物件の種類・場所と連絡先を入れる。最大6社にまとめて無料で査定を頼める", who: "持ち主", days: "最短45秒" },
            { title: "各社から直接連絡", body: "査定を頼んだ不動産会社から直接連絡が来る。査定価格や売り方を相談する", who: "不動産会社" },
            { title: "比べて選ぶ", body: "査定価格・売却プラン・担当者の対応を比べ、納得できる会社と媒介契約を結ぶ", who: "持ち主" },
            { title: "売却活動・成約", body: "売却活動を始め、買う人が見つかれば売買契約へ", who: "不動産会社・持ち主" },
          ],
          sourceIds: ["fdc-lv-sell"],
        },
        FD_APPRAISAL_TYPES,
        {
          type: "points",
          title: "選べる物件の種類（申込フォームより）",
          items: [
            "分譲マンション・一戸建て・土地",
            "一棟アパート・一棟マンション、投資マンション（1R・1K）",
            "一棟ビル・区分所有ビル（ビル1室）",
            "店舗・工場・倉庫、農地、その他",
          ],
          sourceIds: ["fdc-lv-sell"],
        },
      ],
    },

    // ===== 3 費用 =====
    {
      id: "lv-cost",
      audience: "store",
      kind: "plans",
      title: "かかるお金",
      shortLabel: "費用",
      conclusion: "リビンマッチの利用は無料。お金がかかるのは、実際に売ったときに不動産会社へ払う仲介手数料など",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "リビンマッチで無料のもの・お金がかかるもの",
          columns: ["項目", "金額", "だれに払う"],
          rows: [
            { head: "一括査定の依頼", cells: [{ text: "無料（利用料0円）", tone: "good" }, { text: "なし", tone: "muted" }] },
            { head: "売れなかったとき", cells: [{ text: "仲介手数料は原則かからない（成功報酬）", tone: "good" }, { text: "なし", tone: "muted" }] },
            { head: "仲介で売れたとき", cells: ["仲介手数料（400万円を超える取引は「税抜の取引額×3%＋60,000円」が上限＋消費税）", "売却を任せた不動産会社"] },
            { head: "ふつうの広告費・案内の費用", cells: [{ text: "別に払う必要はない", tone: "good" }, "特別に頼んだ広告などは請求されることがある"] },
          ],
          checked: [{ label: "リビンマッチ", date: D }],
          sourceIds: ["fdc-lv-faq", "fdc-lv-sell", "fdc-lv-top"],
          latestNotice: true,
        },
        FD_SELL_COSTS,
      ],
    },

    // ===== 4 向いている人 =====
    {
      id: "lv-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いている人・合わない人",
      shortLabel: "向いている人",
      conclusion: "地方の物件や、売る以外（貸す・活かす）も考えたい人に向く。持ち主でない人・連絡を受けたくない人には向かない",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いている人",
          items: [
            { icon: "map", title: "地方の物件", body: "全国の査定ができると案内（一部の地域は取り扱いなし）" },
            { icon: "chart", title: "売るか貸すか迷っている", body: "売却の査定のほか、賃料の査定・土地活用のサービスもある" },
            { icon: "doc", title: "ローンの返済が苦しい", body: "任意売却の相談先も探せる" },
            { icon: "store", title: "住み続けたい", body: "リースバックの相談先も探せる" },
            { icon: "users", title: "大手と地元を比べたい", body: "大手から地域密着の会社まで提携していると案内している" },
            { icon: "shield", title: "近所に知られたくない", body: "よくある質問で、知られたくないときは買取という方法もあると案内" },
          ],
        },
        {
          type: "cards",
          title: "合わない・先に確かめる人",
          tone: "caution",
          items: [
            { icon: "x", title: "持ち主でない", body: "借りている人などは査定を頼めない" },
            { icon: "phone", title: "連絡を受けたくない", body: "査定を頼んだ会社から直接連絡が来るしくみ" },
            { icon: "x", title: "売る予定がまったくない", body: "冷やかしの入力はしない" },
            { icon: "map", title: "取り扱いのない地域", body: "一部の地域は取り扱いがない。申込の前に確かめる" },
          ],
        },
      ],
    },

    // ===== 5 申込の流れ =====
    {
      id: "lv-apply",
      audience: "store",
      kind: "flow",
      title: "申込の手伝いと、売るまでの流れ",
      shortLabel: "申込の流れ",
      conclusion: "目的を聞いて入口を選び、同意をもらってから本人に入力してもらう",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          title: "営業担当がすること",
          steps: [
            { title: "目的を聞く", body: "売りたい・早く現金にしたい・貸したい・土地を活かしたいのどれか", who: "営業担当", say: "「売るか、貸すか、まだ迷われていますか？」" },
            { title: "持ち主と物件を確かめる", body: "持ち主本人か、物件の種類と場所（都道府県・市区町村・町名）", who: "営業担当" },
            { title: "連絡が来ることの同意", body: "最大6社から直接連絡が来ること、情報が提携の不動産会社に渡ることを伝え、了解をもらう", who: "営業担当", say: "「入力すると、選んだ会社から直接お電話かメールが来ます。よろしいですか？」" },
            { title: "本人が入力", body: "目的に合うサービスのページで、本人に入力してもらう", who: "持ち主", days: "最短45秒" },
          ],
          note: "私たちからの紹介で申し込むときの入口（専用ページなど）と、紹介が成立したと見なされる条件は要確認",
          sourceIds: ["fdc-lv-sell", "fdc-lv-top"],
        },
        FD_PRIVACY_NOTE,
        {
          type: "note",
          tone: "info",
          body: "リビンマッチの個人情報の取り扱いには、取得した個人情報を提携企業（選んだ不動産関連サービスを提供する会社）に提供することがあると書かれている。お客さまに聞かれたら、この点を正しく伝える。",
          sourceIds: ["lv-privacy"],
        },
        FD_SELL_FLOW,
      ],
    },

    // ===== 6 売り方・目的の比較 =====
    {
      id: "lv-methods",
      audience: "both",
      kind: "plan_compare",
      title: "売り方と目的を比べる",
      shortLabel: "売り方の比較",
      conclusion: "仲介・買取・リースバックのほか、任意売却・賃料査定・土地活用もある。目的に合う入口を選ぶ",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        FD_SELL_METHODS,
        {
          type: "table",
          title: "売る以外も含めた、リビンマッチの入口",
          columns: ["目的", "使うサービス", "向いている人"],
          rows: [
            { head: "高く売りたい", cells: ["不動産売却（仲介）", "時間に余裕があり、希望の値段を大事にしたい人"] },
            { head: "早く・知られずに売りたい", cells: ["不動産買取", "早さや近所に知られないことを大事にしたい人"] },
            { head: "ローンが返せない", cells: ["任意売却", "住宅ローンの返済が苦しい人（専門の相談が必要）"] },
            { head: "売っても住みたい", cells: ["リースバック", "売ったあとも今の家に住み続けたい人"] },
            { head: "貸したい", cells: ["賃貸管理（賃料の査定）", "売らずに貸して収入にしたい人"] },
            { head: "土地を活かしたい", cells: ["土地活用", "空いている土地に建物を建てるなどを考える人"] },
          ],
          checked: [{ label: "リビンマッチ", date: D }],
          sourceIds: ["fdc-lv-top", "fdc-lv-faq"],
        },
        {
          type: "points",
          title: "ギフトカードの特典（公式の記載）",
          items: [
            "不動産売却は2千円分、土地活用は契約後の電話取材で1万円分のギフトカード",
            "不動産売却の2千円分の条件：リビンマッチで査定を頼んだあと、提携の会社と媒介契約を結び、申請して10分ほどの電話取材に答える。1物件につき1回、持ち主本人だけ",
            "対象外：査定の依頼の前から媒介契約の会社と査定・面談をしていた、依頼のときにすでにその会社と媒介契約していた、申請に不備・うそがあった",
            "電話取材は申請した月の翌月末まで。確認のメールに14日以内に返さないと無効。ギフトカードは国内の住所に郵送。条件は予告なく変わることがある",
            "特典を目当てに申し込むことはすすめない",
          ],
          sourceIds: ["fdc-lv-top", "lv-present"],
        },
        FD_CONTRACT_TYPES,
      ],
    },

    // ===== 7 他との違い =====
    {
      id: "lv-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの一括査定と比べる",
      shortLabel: "他社との比較",
      conclusion: "リビンマッチは「目的ごとの入口」「上場企業の運営」「プライバシーマーク」が目立つ。最大の依頼数は6社",
      keep: { kinds: ["comparison"] },
      blocks: [
        fdCompareTable(2),
        {
          type: "points",
          title: "使い分けの目安",
          items: [
            "売るか貸すか迷っている・土地活用も考えたい → リビンマッチ",
            "仲介・買取・リースバックを一度に並べて比べたい・事情のある物件 → いえカツLIFE",
            "ふつうのマンション・戸建て・土地で、相場も調べたい → ズバット不動産売却",
            "アパート一棟や店舗ビル、もっと多くの会社と比べたい → RE-Guide（最大10社）",
          ],
          sourceIds: ["fdc-lv-top", "fdc-ik-top", "fdc-zb-top", "fdc-rg-top"],
        },
        {
          type: "note",
          tone: "info",
          body: "リビンマッチは「最大6社」。ズバット不動産売却・いえカツLIFE も最大6社で、数は同じ。「リビンマッチのほうが多くの会社に頼める」とは言わない。",
        },
      ],
    },

    // ===== 8 強み =====
    {
      id: "lv-strengths",
      audience: "both",
      kind: "strengths",
      title: "リビンマッチの強み",
      shortLabel: "強み",
      conclusion: "上場企業の運営で、目的ごとに相談先を探せ、入力が短い",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "上場企業が運営している",
              why: "運営のリビン・テクノロジーズは東証グロース上場（証券コード4445）。会社の情報を調べやすい",
              pitch: "「上場している会社が運営しているサイトです」",
              evidence: "公式ページのヘッダー「リビン・テクノロジーズ株式会社（東証グロース上場）が運営」",
              sourceIds: ["fdc-lv-sell"],
            },
            {
              what: "売る以外の目的にも入口がある",
              why: "売却・買取・任意売却・リースバックのほか、賃料の査定・土地活用・住み替え＋リフォームまでサービスがある",
              pitch: "「売るか貸すか決めていなくても、両方の相談先を探せます」",
              evidence: "公式トップページのサービス一覧",
              sourceIds: ["fdc-lv-top"],
            },
            {
              what: "入力が短い",
              why: "最短45秒で、スマホやパソコンから一度の入力で複数社に頼める。1社ずつ探して問い合わせる手間が省ける",
              pitch: "「1分かからずに、まとめて頼めます」",
              evidence: "不動産売却のページ「最短45秒の簡単お申し込み」",
              sourceIds: ["fdc-lv-sell"],
            },
            {
              what: "個人情報の管理",
              why: "プライバシーマークを取得し、物件や個人情報が許可なくネットなどに公開されることはないと案内している",
              pitch: "「個人情報はプライバシーマークの基準で管理されています。入力した情報は選んだ不動産会社に届きます」",
              evidence: "公式トップページの記載、個人情報の取り扱いのページ",
              sourceIds: ["fdc-lv-top", "lv-privacy"],
            },
            {
              what: "地方や多様な物件にも",
              why: "全国の査定ができると案内し（一部地域を除く）、アパートや山林・農地なども選べる",
              pitch: "「地方の土地や古い家でも、まず頼んでみられます」",
              evidence: "よくある質問「全国の査定が可能」、不動産売却のページ「アパートや山林などにも広く対応」",
              sourceIds: ["fdc-lv-faq", "fdc-lv-sell"],
            },
          ],
        },
      ],
    },

    // ===== 9 商談の流れ =====
    {
      id: "lv-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "不動産の話が出たら目的を聞き、合う入口を案内して、同意をとってから申込を手伝う",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "きっかけ", body: "店舗の建物・実家・使っていない土地などの話が出たときに切り出す", say: "「使っていない土地があるとおっしゃっていましたね。今後どうされる予定ですか？」" },
            { title: "目的を聞く", body: "売る・貸す・活かす・住み続けるのどれに近いか", say: "「売るか貸すか、まだ決めていなくても大丈夫です」" },
            { title: "持ち主と場所", body: "持ち主本人か、物件の種類と場所", say: "「持ち主はご自身ですか？場所はどちらですか？」" },
            { title: "案内", body: "無料・最短45秒・最大6社、目的ごとの入口があることを伝える", say: "「無料で最大6社にまとめて頼めます。売る以外の相談先も探せます」" },
            { title: "同意と申込", body: "連絡が来ること・情報が渡ることへの同意をもらい、本人に入力してもらう", say: "「ご本人のスマホで、一緒に入力しましょうか」" },
          ],
        },
      ],
    },

    // ===== 10 場面ごとの一言 =====
    {
      id: "lv-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "目的に合わせて入口を変える。数字は公式に書いてあるものだけ",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "相続した実家がある", line: "「相続の登記が済む前でも、査定や相談はできます。手続きの状況も不動産会社に伝えてください」", point: "リビンマッチのよくある質問にある内容" },
            { scene: "売るか貸すか迷っている", line: "「売った場合の査定と、貸した場合の家賃の査定を、両方とって比べられます」", point: "どちらがよいかは言わない" },
            { scene: "期間を聞かれた", line: "「仲介だと、査定の依頼から引き渡しまで3〜6か月ほどが目安と案内されています」", point: "半年以上かかることもあると添える" },
            { scene: "費用を聞かれた", line: "「リビンマッチは無料です。売れたときだけ、任せた不動産会社に仲介手数料を払います」", point: "上限の計算は表を見せる" },
            { scene: "住みながら売れるか", line: "「住みながら売ることもできます。内覧の日時は不動産会社を通して調整できます」", point: "公式のよくある質問より" },
            { scene: "締め", line: "「入力は最短45秒です。ご本人のお名前で、今一緒にやりましょうか」", point: "同意をもらってから。代わりに入力しない" },
          ],
        },
      ],
    },

    // ===== 11 断り文句 =====
    {
      id: "lv-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式のよくある質問の中身で返す",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "査定したら売らないといけないんでしょう？",
              answer: "いいえ。査定を頼んだ会社と相談したうえで、売るかどうかを決められます。売買契約の前なら、やめることもできます。",
              check: "いつごろ売りたいか",
              sourceIds: ["fdc-lv-sell"],
            },
            {
              say: "費用がかかるのでは？",
              answer: "リビンマッチの利用は無料です。仲介手数料は売れたときだけの成功報酬で、売れなければ原則かかりません。",
              check: "特別に頼んだ広告費は別になることも伝える",
              sourceIds: ["fdc-lv-faq", "fdc-lv-sell"],
            },
            {
              say: "田舎の土地だから無理でしょう。",
              answer: "全国の査定ができると案内されています。ただ、一部の地域は取り扱いがないので、入力して確かめましょう。",
              check: "物件の場所",
              sourceIds: ["fdc-lv-faq"],
            },
            {
              say: "電話がたくさん来るのが嫌だ。",
              answer: "査定を頼んだ会社（最大6社）から直接連絡が来るしくみです。それが心配なら、頼む会社の数を少なめにする方法もあります。",
              check: "連絡を受けることに納得しているか",
              sourceIds: ["fdc-lv-sell", "fdc-lv-faq"],
            },
            {
              say: "近所に知られたくない。",
              answer: "仲介だとチラシやネットで買う人を探すので、知られたくないときは買取という方法もあると、リビンマッチも案内しています。",
              check: "早さと値段のどちらを大事にするか",
              sourceIds: ["fdc-lv-faq"],
            },
            {
              say: "ローンが残っているから売れない。",
              answer: "返済中でも売れます。ふつうは売った代金でローンを返し、抵当権を消してから引き渡します。足りないときは自己資金などで補う必要があります。",
              check: "ローンの残り（細かい計算は不動産会社・金融機関へ）",
              sourceIds: ["fdc-lv-sell"],
            },
            {
              say: "ネットに個人情報を入れるのが不安。",
              answer: "リビンマッチはプライバシーマークを取っています。入力した情報は、選んだサービスを提供する提携の不動産会社に届き、そこから連絡が来ます。",
              check: "情報が渡る先を正しく伝え、同意をもらう",
              sourceIds: ["fdc-lv-top", "lv-privacy"],
            },
          ],
        },
      ],
    },

    // ===== 12 言ってはいけない =====
    {
      id: "lv-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけない・してはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "売れる値段・得を約束しない。調査の順位を根拠なく使わない。個人情報は同意をとってから",
      blocks: [
        {
          type: "donts",
          items: [
            ...fdDonts("最大6社"),
            { text: "「No.1のサイトだから安心です」とだけ言う", why: "公式の「認知度No.1」は調査の主体・時期・比べた範囲つきの表示。条件を落とすと誤解される", instead: "使うなら公式の注記（調査の主体・時期）をそのまま見せる。ふだんは事実（上場企業の運営・無料・最大6社）で話す" },
            { text: "「全国どこでも査定できます」", why: "一部の地域は取り扱いがないと、よくある質問に書かれている", instead: "「全国に対応していますが、一部の地域は取り扱いがありません」" },
            { text: "「任意売却ならローンがなくなります」", why: "任意売却は金融機関との話し合いが必要で、結果は人によって違う", instead: "「専門の会社に相談できる入口があります」" },
          ],
        },
      ],
    },

    // ===== 13 商談前の確認 =====
    {
      id: "lv-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "同意・持ち主・目的・場所を確かめてから案内する",
      blocks: [
        {
          type: "checklist",
          groups: [
            ...FD_PREP_GROUPS,
            {
              title: "リビンマッチならではの確認",
              items: [
                "目的（売る・早く売る・ローンが苦しい・住み続けたい・貸す・土地を活かす）",
                "目的に合うサービスのページから申し込むか",
                "物件のある地域が取り扱いの対象か",
                "相続なら、相続登記や遺産分割の状況（わかる範囲で）",
                "アンケートの特典は条件を公式で確かめる（目当てにはさせない）",
              ],
            },
          ],
        },
      ],
    },
  ],
};

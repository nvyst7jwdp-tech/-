// Re-Guide（リガイド）（prod-8-5）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字は RE-Guide不動産一括査定 の公式ページ（2026-12-14 確認）に書かれているものだけ。共通の部品は trainingDeckFudosanCommon.ts。
// 営業担当がするのは「物件を持っているお店の人などに、RE-Guide の一括査定を案内し、本人の同意をとって申込を手伝う」ところまで。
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

export const RE_GUIDE_DECK: TrainingDeck = {
  productId: "prod-8-5",
  sources: [
    ...FD_COMMON_SOURCES,
    { id: "rg-inv", label: "RE-Guide 収益物件の売却査定（公式）", url: "https://www.re-guide.jp/assess/investment/", checkedDate: D },
    { id: "rg-company", label: "株式会社ウェイブダッシュ 会社概要（公式）", url: "https://www.wavedash.co.jp/company/", checkedDate: "2026-12-15" },
    { id: "rg-privacy", label: "株式会社ウェイブダッシュ 個人情報の取り扱いについて（公式）", url: "https://www.wavedash.co.jp/company/privacy.html", checkedDate: "2026-12-15" },
    { id: "rg-lease", label: "RE-Guide 賃料一括査定（公式）", url: "https://www.re-guide.jp/lease/", checkedDate: "2026-12-15" },
    { id: "rg-qa", label: "RE-Guide 不動産売却Q&A（公式）", url: "https://www.re-guide.jp/assess/docs/qa/", checkedDate: D },
  ],
  summary: [
    "査定の依頼は==無料==。独自の審査を通った900社以上が参加し、1度の入力で==最大10社==に査定を頼める。",
    "2006年に始まった21年目のサイト（旧SBI不動産一括査定）。アパート一棟・マンション一棟・事務所や店舗ビルも選べ、収益物件の査定ページもある。",
    "頼んだ会社から連絡が来る。紹介の前に==本人の同意==をもらい、頼む数は本人と決める。",
  ],
  toConfirm: [
    "地方で何社まで頼めるか（地域によって参加している会社の数が違う。地域ごとの社数は公式に記載なし。フォームで確かめる）",
    "申込フォームで机上査定（簡易査定）を選べるか、その書き方（公式のトップページ・Q&A に記載なし）",
    "私たちから紹介したときの申込の方法と、紹介が成立したと見なされる条件",
  ],
  checklist: [
    { id: "overview", label: "RE-Guide を「無料で、審査を通った900社以上から最大10社に査定を頼める」と一言で言える", chapterId: "rg-overview" },
    { id: "fit", label: "持ち主か・物件の種類（住まいか収益物件か）・場所を聞き、合うかを確かめた", chapterId: "rg-fit" },
    { id: "price", label: "査定は無料で、売ったときの仲介手数料などを説明できる", chapterId: "rg-cost" },
    { id: "flow", label: "入力の4つの項目と、連絡が来ることへの本人の同意を確かめてから申込を手伝った", chapterId: "rg-apply" },
    { id: "cautions", label: "「必ず高く売れる」などの言い切りをせず、個人情報を勝手に入力しなかった", chapterId: "rg-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "rg-objections" },
  ],
  chapters: [
    // ===== 1 概要 =====
    {
      id: "rg-overview",
      audience: "both",
      kind: "overview",
      title: "RE-Guide（リガイド）をひと目で",
      shortLabel: "概要",
      conclusion: "21年目の不動産一括査定。独自の審査を通った900社以上から、無料で最大10社に査定を頼める",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "900", unit: "社以上", label: "独自の審査を通って参加している会社", sourceIds: ["fdc-rg-top"] },
            { value: "10", unit: "社", label: "一度に査定を頼める数（最大）", sourceIds: ["fdc-rg-top"] },
            { value: "21", unit: "年目", label: "運営の年数", note: "2006年に SBI不動産ガイドとして開始", sourceIds: ["fdc-rg-top"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "家・土地・ビルなどの情報を1度入力すると、合う不動産会社にまとめて無料で査定を頼める（最大10社）",
                "参加しているのは独自の審査を通った会社だけ。プロの目で日々サービスをチェックしていると案内している",
                "以前の名前は「SBI不動産一括査定」。2006年に SBI不動産ガイドとして始まった",
                "入力フォームは Yahoo! JAPAN ID からユーザー情報を引き継げる",
                "運営は株式会社ウェイブダッシュ（本社は東京都千代田区霞が関、設立1990年2月、資本金1億円）。大手から地域密着の会社まで、全国の不動産会社と提携している",
                "ウェイブダッシュの個人情報保護方針では、本人の承諾がある場合と法令に基づく場合のほかは、個人情報を第三者に開示・提供しないとしている（査定を頼んだ会社には承諾のうえで渡る）",
              ],
              sourceIds: ["fdc-rg-top", "rg-company", "rg-privacy"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "選べる物件の種類",
              items: [
                { icon: "store", title: "住まい", body: "マンション・一戸建て・土地", sourceIds: ["fdc-rg-top"] },
                { icon: "chart", title: "収益物件", body: "アパート一棟・マンション一棟", sourceIds: ["fdc-rg-top", "rg-inv"] },
                { icon: "doc", title: "事業用", body: "事務所・店舗ビル（一棟・一室）、その他", sourceIds: ["fdc-rg-top"] },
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
      id: "rg-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "申し込んでから、査定の連絡が来るまで",
      shortLabel: "申込〜連絡",
      conclusion: "4つの項目を選んで入力すると、頼んだ会社から連絡が来る。まず目安を知り、納得できた会社に詳しく見てもらう",
      blocks: [
        FD_HOW_IT_WORKS,
        {
          type: "steps",
          title: "RE-Guide の入力（約1分）",
          steps: [
            { title: "物件の地域", body: "都道府県を選ぶ", who: "持ち主" },
            { title: "市区町村", body: "市区町村を選ぶ", who: "持ち主" },
            { title: "町名", body: "町名を選ぶ", who: "持ち主" },
            { title: "物件の種類", body: "マンション・一戸建て・土地・アパート一棟・マンション一棟・事務所や店舗ビル（一棟・一室）・その他から選ぶ。そのあと詳しい情報と連絡先を入れ、頼む会社を選ぶ", who: "持ち主", days: "約1分" },
          ],
          note: "Yahoo! JAPAN ID でユーザー情報を引き継ぐと入力が短くなる",
          sourceIds: ["fdc-rg-top"],
        },
        FD_APPRAISAL_TYPES,
        {
          type: "points",
          title: "RE-Guide の売却ガイドでの説明",
          items: [
            "まず売却を考えた事情や希望の条件を、不動産会社に伝えて相談する",
            "とりあえず目安を知りたい人には簡易査定がある。物件の情報と周りの取引事例から、おおむねの査定価格が出る",
            "実際の売り出し価格を決めるには、現地を調べる本査定が必要",
            "査定価格は売り出し価格ではない。根拠を示してもらい、持ち主の希望とすり合わせて決める",
          ],
          sourceIds: ["fdc-rg-price"],
        },
      ],
    },

    // ===== 3 費用 =====
    {
      id: "rg-cost",
      audience: "store",
      kind: "plans",
      title: "かかるお金",
      shortLabel: "費用",
      conclusion: "RE-Guide の査定は無料。お金がかかるのは、売れたときに不動産会社へ払う仲介手数料など",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "RE-Guide で無料のもの・お金がかかるもの",
          columns: ["項目", "金額", "だれに払う"],
          rows: [
            { head: "一括査定の依頼（最大10社）", cells: [{ text: "無料", tone: "good" }, { text: "なし", tone: "muted" }] },
            { head: "収益物件の売却査定", cells: [{ text: "無料（同じ入力フォーム）", tone: "good" }, { text: "なし", tone: "muted" }] },
            { head: "仲介で売れたとき", cells: ["仲介手数料（上限は法律で決まっている）", "売却を任せた不動産会社"] },
            { head: "売買契約・引き渡しのとき", cells: ["印紙税・抵当権を消す登記の費用など", "国・司法書士など"] },
            { head: "売って利益が出たとき", cells: ["所得税・住民税（長く持っていたものは軽く、短いものは重い）", "国・市区町村"] },
          ],
          checked: [{ label: "RE-Guide", date: D }],
          sourceIds: ["fdc-rg-top", "rg-inv", "rg-qa"],
          notes: ["税金の中身は RE-Guide の売却Q&A（情報提供：朝日住宅株式会社）の説明。計算は税理士・税務署に確かめる"],
        },
        FD_SELL_COSTS,
      ],
    },

    // ===== 4 向いている人 =====
    {
      id: "rg-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いている人・合わない人",
      shortLabel: "向いている人",
      conclusion: "多めの会社と比べたい人、アパート一棟や店舗ビルなど収益物件・事業用の物件を持つ人に向く",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いている人",
          items: [
            { icon: "users", title: "多めの会社と比べたい", body: "最大10社まで頼める" },
            { icon: "chart", title: "収益物件を持っている", body: "アパート一棟・マンション一棟の査定ページがある（資産の組み替え・買い替えなど）" },
            { icon: "store", title: "店舗・事務所ビル", body: "事務所・店舗ビルの一棟・一室も種類として選べる" },
            { icon: "shield", title: "審査を通った会社がよい", body: "参加は独自の審査を通った会社だけ" },
            { icon: "clock", title: "まず目安を知りたい", body: "簡易査定で目安を知ってから本査定へ進める" },
          ],
        },
        {
          type: "cards",
          title: "合わない・先に確かめる人",
          tone: "caution",
          items: [
            { icon: "x", title: "持ち主でない", body: "持ち主（売る権限のある人）でないと頼めない" },
            { icon: "phone", title: "連絡を受けたくない", body: "頼んだ会社から電話・メールが来る。10社に頼めば連絡も増える" },
            { icon: "map", title: "参加会社が少ない地域", body: "地域によっては頼める会社が少ないことがある（地域ごとの社数は公式に記載なし＝要確認）" },
            { icon: "x", title: "売る気がない", body: "興味だけの入力はしない" },
          ],
        },
        {
          type: "points",
          title: "収益物件の持ち主によくある悩み（公式の収益物件ページより）",
          items: [
            "管理・メンテナンスの費用の負担が大きい",
            "銀行の評価がいまひとつ",
            "空室が続いている・家賃の収入が減った",
            "最新の査定額とプロの意見を比べて、出口（売り時・売り方）を考えたい",
          ],
          sourceIds: ["rg-inv"],
        },
      ],
    },

    // ===== 5 申込の流れ =====
    {
      id: "rg-apply",
      audience: "store",
      kind: "flow",
      title: "申込の手伝いと、売るまでの流れ",
      shortLabel: "申込の流れ",
      conclusion: "頼む会社の数を本人と決め、同意をもらってから本人に入力してもらう",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          title: "営業担当がすること",
          steps: [
            { title: "持ち主と物件を確かめる", body: "持ち主本人か、物件の種類（住まいか収益物件・事業用か）と場所", who: "営業担当", say: "「こちらはご自宅ですか、貸しているアパートですか？」" },
            { title: "頼む数を決める", body: "最大10社まで頼めるが、頼んだ数だけ連絡が来る。本人と相談して決める", who: "営業担当・持ち主", say: "「多いほど比べられますが、そのぶん連絡も増えます。何社くらいにしますか？」" },
            { title: "連絡が来ることの同意", body: "頼んだ会社から電話・メールが来ること、情報が不動産会社に渡ることを伝え、了解をもらう", who: "営業担当" },
            { title: "本人が入力", body: "地域・市区町村・町名・物件の種類を選び、詳しい情報と連絡先を入れる", who: "持ち主", days: "約1分" },
          ],
          note: "私たちからの紹介で申し込むときの入口と、紹介が成立したと見なされる条件は要確認",
          sourceIds: ["fdc-rg-top"],
        },
        FD_PRIVACY_NOTE,
        FD_SELL_FLOW,
        {
          type: "note",
          tone: "info",
          body: "住宅の買い替えは、売却と購入を同時に進めるので3か月から6か月はみておくよう、RE-Guide の売却Q&A が案内している。",
          sourceIds: ["rg-qa"],
        },
      ],
    },

    // ===== 6 売り方の比較 =====
    {
      id: "rg-methods",
      audience: "both",
      kind: "plan_compare",
      title: "売り方と査定の入口を比べる",
      shortLabel: "売り方の比較",
      conclusion: "住まいは売却査定、アパート一棟などは収益物件の査定、貸すなら賃料査定。売り方は不動産会社と相談する",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "RE-Guide の査定の入口",
          columns: ["入口", "向いている物件", "わかること"],
          rows: [
            { head: "不動産一括査定", cells: ["マンション・一戸建て・土地など", "複数社の査定額と根拠"] },
            { head: "収益物件の売却査定", cells: ["ワンルーム・マンション一棟・アパート一棟", "最新の査定額とプロの意見（売り時・売り方の考え）"] },
            { head: "賃料査定", cells: ["貸すことを考えている物件", "貸したときの家賃を、複数の会社に無料でまとめて査定してもらえる（RE-Guide賃料一括査定。旧SBI賃料一括査定）"] },
          ],
          checked: [{ label: "RE-Guide", date: "2026-12-15" }],
          sourceIds: ["fdc-rg-top", "rg-inv", "rg-lease"],
        },
        FD_SELL_METHODS,
        FD_CONTRACT_TYPES,
        {
          type: "note",
          tone: "info",
          body: "RE-Guide の売却Q&A には「買取制度ってなに？」「急いで売りたい。どうしたらいい？」などの答えもある。売り方に迷う人には、査定を頼んだ会社に買取もあわせて聞くよう伝える。",
          sourceIds: ["rg-qa"],
        },
      ],
    },

    // ===== 7 他との違い =====
    {
      id: "rg-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの一括査定と比べる",
      shortLabel: "他社との比較",
      conclusion: "RE-Guide は「最大10社」「参加会社の審査」「収益物件・事業用ビルの種類」が目立つ",
      keep: { kinds: ["comparison"] },
      blocks: [
        fdCompareTable(4),
        {
          type: "points",
          title: "使い分けの目安",
          items: [
            "多めの会社と比べたい・アパート一棟や店舗ビル → RE-Guide（最大10社）",
            "仲介・買取・リースバックを一度に比べたい・事情のある物件 → いえカツLIFE",
            "売るか貸すか迷っている・土地活用も → リビンマッチ",
            "ふつうのマンション・戸建て・土地で、相場も調べたい → ズバット不動産売却",
          ],
          sourceIds: ["fdc-rg-top", "fdc-ik-top", "fdc-lv-top", "fdc-zb-top"],
        },
        {
          type: "note",
          tone: "info",
          body: "ズバット不動産売却は RE-Guide に加盟する会社とも提携していると、ズバットの公式ページにある。両方に申し込むと同じ会社から2回連絡が来ることがある。",
          sourceIds: ["fdc-zb-camp"],
        },
      ],
    },

    // ===== 8 強み =====
    {
      id: "rg-strengths",
      audience: "both",
      kind: "strengths",
      title: "RE-Guide の強み",
      shortLabel: "強み",
      conclusion: "最大10社に頼め、参加会社は審査済み、長く続くサイトで、収益物件や事業用ビルも選べる",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "最大10社に頼める",
              why: "1度の入力で多めの会社に頼め、査定額と根拠を比べられる",
              pitch: "「1回の入力で、最大10社の査定を比べられます」",
              evidence: "公式トップページ「最大10社に査定可能」",
              sourceIds: ["fdc-rg-top"],
            },
            {
              what: "参加会社は独自の審査を通った会社だけ",
              why: "900社以上が審査を通って参加し、プロの目で日々サービスをチェックしていると案内している",
              pitch: "「審査を通った会社だけが参加しています」",
              evidence: "公式トップページ「参加会社の独自審査」「日々サービスをチェック」",
              sourceIds: ["fdc-rg-top"],
            },
            {
              what: "長く続いているサイト",
              why: "2006年に SBI不動産ガイドとして始まり、21年目。以前の名前は SBI不動産一括査定",
              pitch: "「以前は SBI不動産一括査定という名前だったサイトです」",
              evidence: "公式トップページ「運営21年目 老舗サイト」「旧SBI不動産一括査定」",
              sourceIds: ["fdc-rg-top"],
            },
            {
              what: "収益物件・事業用ビルも選べる",
              why: "アパート一棟・マンション一棟・事務所や店舗ビル（一棟・一室）を種類として選べ、収益物件の査定ページもある",
              pitch: "「お店の入っているビルや、貸しているアパートも頼めます」",
              evidence: "公式の入力フォームの物件種別、収益物件の売却査定のページ",
              sourceIds: ["fdc-rg-top", "rg-inv"],
            },
            {
              what: "入力が楽",
              why: "約1分の入力で、Yahoo! JAPAN ID からユーザー情報を引き継げる",
              pitch: "「Yahoo! JAPAN ID があれば、入力がもっと短くなります」",
              evidence: "公式トップページ「簡単一括査定依頼」",
              sourceIds: ["fdc-rg-top"],
            },
          ],
        },
      ],
    },

    // ===== 9 商談の流れ =====
    {
      id: "rg-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "物件の種類（住まいか収益物件か）を聞き、頼む数を本人と決めてから、同意をとって案内する",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "きっかけ", body: "お店の入るビル・貸しているアパート・住み替えなどの話が出たときに切り出す", say: "「上の階のお部屋も、オーナーさんがお持ちなんですか？」" },
            { title: "持ち主と種類", body: "持ち主本人か、住まいか・収益物件か・事業用か", say: "「貸していらっしゃる物件ですか？」" },
            { title: "希望を聞く", body: "目安を知りたいだけか、売ることを考えているか", say: "「まず今いくらくらいか、目安を知りたい感じですか？」" },
            { title: "案内", body: "無料・最大10社・審査を通った会社だけであること", say: "「審査を通った会社に、無料で最大10社まで頼めます」" },
            { title: "同意と申込", body: "頼む数を決め、連絡が来ること・情報が渡ることに同意をもらい、本人に入力してもらう", say: "「何社くらいに頼みましょうか。連絡はその数だけ来ます」" },
          ],
        },
      ],
    },

    // ===== 10 場面ごとの一言 =====
    {
      id: "rg-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "住まいと収益物件で言い方を変える。比べる数と連絡の数はセットで話す",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "家に来られたくない", line: "「まず物件の情報で出す簡易査定で目安を知って、納得できた会社だけに詳しく見てもらえます」", point: "RE-Guide の売却ガイドの説明" },
            { scene: "アパートのオーナー", line: "「アパート一棟の売却査定のページもあります。今の査定額と、プロの意見を比べられます」", point: "利回りや家賃の資料があると話が早い" },
            { scene: "店舗ビルを持っている", line: "「事務所・店舗ビルの一棟も、一室だけでも種類として選べます」", point: "持ち主かを先に確かめる" },
            { scene: "査定額と売り出し価格", line: "「査定価格は、だいたい3か月で売れると思われる値段です。売り出す値段は根拠を聞いて決めます」", point: "RE-Guide の売却ガイドの説明" },
            { scene: "何社に頼むか迷う", line: "「多いほど比べられますが、連絡も増えます。まず数社にして、足りなければ足すこともできます」", point: "数は本人が決める" },
            { scene: "締め", line: "「入力は1分ほどです。ご本人のスマホで一緒にやりましょうか」", point: "同意をもらってから" },
          ],
        },
      ],
    },

    // ===== 11 断り文句 =====
    {
      id: "rg-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式に書いてあることで返す",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "家に来られるのは抵抗がある。",
              answer: "まず物件の情報と周りの取引事例で出す簡易査定で目安を知り、納得できた会社だけに現地を見てもらう進め方ができます。",
              check: "申込フォームで簡易査定を選べるかは公式に記載なし（要確認）。来てほしくないことは連絡が来たときに会社へ伝える",
              sourceIds: ["fdc-rg-price"],
            },
            {
              say: "聞いたことのない会社から連絡が来たら不安。",
              answer: "RE-Guide に参加しているのは、独自の審査を通った会社だけです。大手から地域密着の会社まで入っています。",
              check: "最後にどこに頼むかは本人が決める",
              sourceIds: ["fdc-rg-top"],
            },
            {
              say: "10社も電話が来たら大変。",
              answer: "最大10社まで頼めますが、数は自分で選べます。まず少なめに頼んで比べる方法もあります。",
              check: "連絡のつく時間を書いてもらう",
              sourceIds: ["fdc-rg-top"],
            },
            {
              say: "お金がかかるんでしょう？",
              answer: "査定の依頼は無料です。お金がかかるのは、実際に売れたときに任せた不動産会社へ払う仲介手数料などです。",
              check: "売るときの費用の表を見せる",
              sourceIds: ["fdc-rg-top", "fdc-lv-faq"],
            },
            {
              say: "アパート一棟なんて扱っていないでしょう？",
              answer: "物件の種類にアパート一棟・マンション一棟があり、収益物件の売却査定のページもあります。",
              check: "家賃の収入・空室の状況（わかる範囲で）",
              sourceIds: ["fdc-rg-top", "rg-inv"],
            },
            {
              say: "まだ売るか決めていない。",
              answer: "今の資産価値を知りたい方にも簡易査定は役立つと、RE-Guide も案内しています。売るかどうかは比べてから決められます。",
              check: "売る時期の考え",
              sourceIds: ["fdc-rg-price"],
            },
          ],
        },
      ],
    },

    // ===== 12 言ってはいけない =====
    {
      id: "rg-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけない・してはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "売れる値段を約束しない。「SBIの会社」などの誤解をさせない。個人情報は同意をとってから",
      blocks: [
        {
          type: "donts",
          items: [
            ...fdDonts("頼んだ会社（最大10社）"),
            { text: "「SBIグループのサービスです」", why: "公式の表記は「旧SBI不動産一括査定」。今の運営は株式会社ウェイブダッシュ", instead: "「以前は SBI不動産一括査定という名前だったサイトです」" },
            { text: "「10社に頼めば400万円以上高くなります」", why: "公式の「400万円以上の差が出ることも」は例で、高くなることの約束ではない", instead: "「会社によって査定額が違うことがあります」" },
            { text: "「10社に頼んだほうが得です」と数をすすめる", why: "頼んだ数だけ連絡が来る。数は持ち主が決める", instead: "「何社にするか一緒に決めましょう」" },
          ],
        },
      ],
    },

    // ===== 13 商談前の確認 =====
    {
      id: "rg-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "同意・持ち主・物件の種類・頼む数を確かめてから案内する",
      blocks: [
        {
          type: "checklist",
          groups: [
            ...FD_PREP_GROUPS,
            {
              title: "RE-Guide ならではの確認",
              items: [
                "住まい・収益物件・事業用ビルのどれか（入口が変わる）",
                "頼む会社の数（最大10社。連絡もその数だけ来る）",
                "収益物件なら、家賃の収入・空室・管理の状況（わかる範囲で）",
                "Yahoo! JAPAN ID で入力するか",
                "ズバット不動産売却など、ほかのサイトにも申し込んでいないか",
              ],
            },
          ],
        },
      ],
    },
  ],
};

// ズバット不動産売却（prod-8-4）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はズバット不動産売却の公式ページ（2026-12-14 確認）に書かれているものだけ。共通の部品は trainingDeckFudosanCommon.ts。
// 営業担当がするのは「物件を持っているお店の人などに、ズバット不動産売却の一括査定を案内し、本人の同意をとって申込を手伝う」ところまで。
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

export const ZUBAT_FUDOSAN_DECK: TrainingDeck = {
  productId: "prod-8-4",
  sources: [
    ...FD_COMMON_SOURCES,
    { id: "zb-faq", label: "ズバット不動産売却 よくあるご質問（公式）", url: "https://sumikamatch.jp/faq/", checkedDate: D },
  ],
  summary: [
    "査定の依頼は==無料==。58秒の入力で、最大6社に査定をまとめて頼める。",
    "比較サイトを20年以上運営するウェブクルーのサービスで、==ISO27001==に基づいて情報を管理。売却事例から相場も調べられる。",
    "最大6社から電話・メールが来る。紹介の前に==本人の同意==をもらい、連絡してよい時間を書いてもらう。",
  ],
  toConfirm: [
    "受け付けている地域の細かい条件（相場のページは全都道府県があるが、地域ごとに頼める社数は公式に記載なし。すべての地域で6社そろうとは限らない）",
    "私たちから紹介したときの申込の方法と、紹介が成立したと見なされる条件（電話での申込はキャンペーン対象外など、入口で扱いが変わる）",
  ],
  checklist: [
    { id: "overview", label: "ズバット不動産売却を「無料・58秒で最大6社に査定、相場も調べられる」と一言で言える", chapterId: "zb-overview" },
    { id: "fit", label: "持ち主か・物件の種類と場所・連絡を受けられるかを聞き、合うかを確かめた", chapterId: "zb-fit" },
    { id: "price", label: "査定は無料で、売ったときの仲介手数料と、キャンペーンの条件を説明できる", chapterId: "zb-cost" },
    { id: "flow", label: "3つのステップと、連絡が来ることへの本人の同意を確かめてから申込を手伝った", chapterId: "zb-apply" },
    { id: "cautions", label: "「必ず高く売れる」「1万円もらえる」だけを言うなどをせず、個人情報を勝手に入力しなかった", chapterId: "zb-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "zb-objections" },
  ],
  chapters: [
    // ===== 1 概要 =====
    {
      id: "zb-overview",
      audience: "both",
      kind: "overview",
      title: "ズバット不動産売却をひと目で",
      shortLabel: "概要",
      conclusion: "比較サイトのズバットが運営する不動産の一括査定。無料・58秒の入力で最大6社に頼め、相場も調べられる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "6", unit: "社", label: "一度に査定を頼める数（最大）", sourceIds: ["fdc-zb-top"] },
            { value: "58", unit: "秒", label: "入力にかかる時間", sourceIds: ["fdc-zb-top"] },
            { value: "2,000万", unit: "人以上", label: "比較サイトの累計利用者数", note: "ズバットの比較サイト全体。2023年8月時点", sourceIds: ["fdc-zb-top"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "マンション・戸建て・土地などを売るときに、無料で複数社の査定額を比べられる",
                "物件の情報と連絡先を入れると、最大6社に査定を頼め、各社からメールや電話で結果が届く",
                "全国の都道府県・市区町村ごとの売却事例から、相場を調べられる",
                "売却の流れ・税金・媒介契約などをまとめた「不動産売却ガイド」がある（宅建士・FP・税理士・司法書士などが執筆・監修）",
                "運営は株式会社ウェブクルー。比較サイトを20年以上運営し、ISO27001に基づいて情報を管理している",
              ],
              sourceIds: ["fdc-zb-top", "fdc-zb-camp"],
            },
          ],
          right: [
            {
              type: "cards",
              title: "提携する会社の基準（公式の説明）",
              items: [
                { icon: "shield", title: "厳しいハードル", body: "最適な提案ができる不動産会社とだけ提携していると案内", sourceIds: ["fdc-zb-top"] },
                { icon: "users", title: "経験のある担当者", body: "業界歴10年以上、不動産コンサルティングマスター、宅地建物取引士の資格を持つ人などが在籍", sourceIds: ["fdc-zb-top"] },
                { icon: "store", title: "大手と地域の会社", body: "大手のほか、地域に詳しい会社も多く参加していると案内", sourceIds: ["zb-faq"] },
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
      id: "zb-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "申し込んでから、査定の結果が届くまで",
      shortLabel: "申込〜連絡",
      conclusion: "58秒で入力すると、最大6社からメールや電話で査定の結果が届く。比べてから訪問査定を頼むかを決める",
      blocks: [
        FD_HOW_IT_WORKS,
        {
          type: "steps",
          title: "ズバット不動産売却の場合（3つのステップ）",
          steps: [
            { title: "物件情報と連絡先を入力", body: "物件の種類（マンション・戸建て・土地など）、都道府県・市区町村などと連絡先を入れる", who: "持ち主", days: "58秒" },
            { title: "複数社に査定を依頼", body: "合う不動産会社（最大6社）にまとめて査定を頼む", who: "ズバット不動産売却" },
            { title: "査定結果を比べる", body: "各社からメールや電話で査定結果が届く。比べて、話を聞きたい会社を選ぶ", who: "持ち主・不動産会社" },
          ],
          note: "わからないことは、お問い合わせ窓口 0120-829-221（10:00〜17:30、日曜・年末年始・ビル点検日などを除く）",
          sourceIds: ["fdc-zb-top", "fdc-zb-flow"],
        },
        FD_APPRAISAL_TYPES,
        {
          type: "points",
          title: "申し込む前に使える道具（公式ページ）",
          items: [
            "売却相場：都道府県・市区町村・町域ごとの最新の売却事例と売却の動き、エリアごとに得意な会社",
            "手取り金額シミュレーション：売ったあと手元に残るお金の目安",
            "建物の減価償却費シミュレーション",
            "売却経験者のインタビュー（成功談）",
          ],
          sourceIds: ["fdc-zb-top"],
        },
      ],
    },

    // ===== 3 費用 =====
    {
      id: "zb-cost",
      audience: "store",
      kind: "plans",
      title: "かかるお金",
      shortLabel: "費用",
      conclusion: "査定の依頼は無料。お金がかかるのは、売れたときに不動産会社へ払う仲介手数料など",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "ズバット不動産売却で無料のもの・お金がかかるもの",
          columns: ["項目", "金額", "だれに払う"],
          rows: [
            { head: "一括査定の依頼", cells: [{ text: "無料", tone: "good" }, { text: "なし", tone: "muted" }] },
            { head: "相場の検索・シミュレーション", cells: [{ text: "無料（サイトで使える）", tone: "good" }, { text: "なし", tone: "muted" }] },
            { head: "仲介で売れたとき", cells: ["仲介手数料。400万円を超える取引は「取引額×3%＋60,000円＋消費税」が上限", "売却を任せた不動産会社"] },
            { head: "支払いのタイミング", cells: ["売買契約が決まってから。契約時と引き渡し時に半分ずつが多い", "売却を任せた不動産会社"] },
          ],
          checked: [{ label: "ズバット不動産売却", date: D }],
          sourceIds: ["fdc-zb-top", "fdc-zb-fee"],
          latestNotice: true,
          notes: ["仲介手数料は上限が法律で決まっていて、定価や下限はない（ズバットの説明）。過度な値引き交渉は売却活動に影響することがあるとも案内している"],
        },
        FD_SELL_COSTS,
      ],
    },

    // ===== 4 向いている人 =====
    {
      id: "zb-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いている人・合わない人",
      shortLabel: "向いている人",
      conclusion: "ふつうのマンション・戸建て・土地で、相場を見ながら最大6社で比べたい人に向く",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いている人",
          items: [
            { icon: "chart", title: "相場をまず知りたい", body: "売却事例から相場を調べ、そのうえで査定を頼める" },
            { icon: "users", title: "6社くらいで比べたい", body: "依頼は最大6社。多すぎる連絡を避けつつ比べられる" },
            { icon: "shield", title: "情報の管理が気になる", body: "運営会社はISO27001に基づいて情報を管理" },
            { icon: "doc", title: "初めて売る", body: "売却の流れ・税金・媒介契約をまとめたガイドがある" },
            { icon: "store", title: "住み替え・相続・資産整理", body: "公式のアンケートでも売る理由として挙がっている" },
          ],
        },
        {
          type: "cards",
          title: "合わない・先に確かめる人",
          tone: "caution",
          items: [
            { icon: "x", title: "持ち主でない", body: "持ち主本人（売る権限のある人）でないと頼めない" },
            { icon: "phone", title: "電話・メールに出られない", body: "各社から電話やメールで結果が届く" },
            { icon: "x", title: "すでに売り出している物件", body: "キャンペーンの対象外。査定の目的を確かめる" },
            { icon: "x", title: "売る気がない", body: "売る意思のない査定依頼はやめるよう、公式が注意している" },
          ],
        },
        {
          type: "bars",
          title: "ズバット利用者が結んだ契約の内訳（アンケート）",
          unit: "%",
          items: [
            { label: "2022〜2023年 一般媒介", value: 42 },
            { label: "2022〜2023年 専任媒介", value: 38 },
            { label: "2022〜2023年 売買契約", value: 14 },
            { label: "2022〜2023年 専属専任媒介", value: 6 },
          ],
          sourceIds: ["fdc-zb-top"],
          notes: ["2022年1月〜2023年12月のユーザーアンケートより（公式トップページの記載）。人数は書かれていない"],
        },
      ],
    },

    // ===== 5 申込の流れ =====
    {
      id: "zb-apply",
      audience: "store",
      kind: "flow",
      title: "申込の手伝いと、売るまでの流れ",
      shortLabel: "申込の流れ",
      conclusion: "同意をもらってから、本人にネットで入力してもらう。売るまでの4つの段階も先に見せる",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          title: "営業担当がすること",
          steps: [
            { title: "持ち主と物件を確かめる", body: "持ち主本人か、物件の種類・場所・築年数", who: "営業担当", say: "「こちらはご自身のお名前で持たれていますか？」" },
            { title: "相場を一緒に見る", body: "公式の相場ページで、同じ市区町村の売却事例を一緒に見る", who: "営業担当", say: "「まず、この辺りでいくらくらいで売れているか見てみましょう」" },
            { title: "連絡が来ることの同意", body: "最大6社から電話・メールが来ること、情報が不動産会社に渡ることを伝え、了解をもらう", who: "営業担当", say: "「入力すると、最大6社からお電話かメールが来ます。よろしいですか？」" },
            { title: "本人が入力", body: "本人にネットで入力してもらう。連絡のつく時間帯も書く", who: "持ち主", days: "58秒" },
          ],
          note: "公式のキャンペーンは「電話での一括査定の依頼は対象外」。私たちからの紹介の入口と、紹介が成立したと見なされる条件は要確認",
          sourceIds: ["fdc-zb-top", "fdc-zb-camp"],
        },
        FD_PRIVACY_NOTE,
        FD_SELL_FLOW,
      ],
    },

    // ===== 6 プラン・キャンペーン =====
    {
      id: "zb-campaign",
      audience: "both",
      kind: "plan_compare",
      title: "売り方とキャンペーン",
      shortLabel: "売り方・特典",
      conclusion: "ズバットは売却（仲介）の査定が中心。媒介契約を結ぶと現金1万円のキャンペーンがあるが、条件つき",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        FD_SELL_METHODS,
        {
          type: "table",
          title: "現金1万円プレゼントのキャンペーン（公式）",
          lead: "2026年12月15日に公式ページで掲載を確かめた。予告なく中止・変更の場合がある（使ったあとに中止・変更になっても、使ってから120日以内の応募は有効）。商談の前に公式ページで確かめる",
          columns: ["項目", "中身"],
          rows: [
            { head: "もらえるもの", cells: ["現金1万円（楽天銀行かんたん振込で口座へ）"] },
            { head: "条件", cells: ["サイトから申し込み、紹介された不動産会社と一般・専任・専属専任のどれかの媒介契約を結ぶ"] },
            { head: "応募のしかた", cells: ["一括査定から約30日後と約90日後に届くアンケートメールで、契約した会社を答える"] },
            { head: "応募の期間", cells: ["一括査定の依頼から120日以内"] },
            { head: "対象外", cells: [{ text: "電話で申し込んだ／すでに売り出し中の物件／RE-Guide・HOME4U 加盟の会社と契約した／同じ物件で何度も申し込んだ", tone: "check" }] },
            { head: "届く時期", cells: ["アンケートに答えた翌月末ごろ"] },
          ],
          checked: [{ label: "ズバット不動産売却", date: "2026-12-15" }],
          sourceIds: ["fdc-zb-camp"],
          latestNotice: true,
        },
        FD_CONTRACT_TYPES,
      ],
    },

    // ===== 7 他との違い =====
    {
      id: "zb-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの一括査定と比べる",
      shortLabel: "他社との比較",
      conclusion: "ズバットは「相場を調べられる」「ISO27001」「比較サイトの運営実績」が目立つ。依頼数は最大6社",
      keep: { kinds: ["comparison"] },
      blocks: [
        fdCompareTable(3),
        {
          type: "points",
          title: "使い分けの目安",
          items: [
            "ふつうのマンション・戸建て・土地で、相場を見ながら比べたい → ズバット不動産売却",
            "仲介・買取・リースバックを一度に比べたい・事情のある物件 → いえカツLIFE",
            "売るか貸すか迷っている・土地活用も → リビンマッチ",
            "アパート一棟や店舗ビル、もっと多くの会社と比べたい → RE-Guide（最大10社）",
          ],
          sourceIds: ["fdc-zb-top", "fdc-ik-top", "fdc-lv-top", "fdc-rg-top"],
        },
        {
          type: "note",
          tone: "info",
          body: "ズバットは RE-Guide・HOME4U に加盟する会社とも提携していると公式のキャンペーンページにある。RE-Guide とあわせて申し込むと、同じ会社から2回連絡が来ることがある。",
          sourceIds: ["fdc-zb-camp"],
        },
      ],
    },

    // ===== 8 強み =====
    {
      id: "zb-strengths",
      audience: "both",
      kind: "strengths",
      title: "ズバット不動産売却の強み",
      shortLabel: "強み",
      conclusion: "比較サイトの運営実績と情報管理、相場を調べる道具、6社までに絞った依頼",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "比較サイトの運営実績",
              why: "ウェブクルーは比較サイトを20年以上運営し、累計利用者は2,000万人以上（2023年8月時点）",
              pitch: "「自動車保険などの比較サイトも運営している会社のサービスです」",
              evidence: "公式トップページ「20年以上にわたる比較サイトの運営実績」",
              sourceIds: ["fdc-zb-top"],
            },
            {
              what: "情報の管理",
              why: "個人情報を含むすべての情報をISO27001に基づいて管理していると案内している",
              pitch: "「情報セキュリティの国際規格に基づいて管理されています。入力した情報は選ばれた不動産会社に届きます」",
              evidence: "公式ページ「ISOを取得しています」",
              sourceIds: ["fdc-zb-top", "fdc-zb-flow"],
            },
            {
              what: "相場を自分で調べられる",
              why: "都道府県・市区町村・町域ごとの売却事例、手取り金額のシミュレーションがあり、査定を見る前に目安を持てる",
              pitch: "「まずこの辺りの売却事例を一緒に見てみましょう」",
              evidence: "公式トップページの「売却相場を調べる」「手取り金額シミュレーション」",
              sourceIds: ["fdc-zb-top"],
            },
            {
              what: "依頼は最大6社まで",
              why: "比べられる数を持ちつつ、連絡が来る会社の数を6社までに抑えられる",
              pitch: "「頼むのは最大6社までなので、比べやすい数です」",
              evidence: "公式ページ「最大6社の査定額を比較」",
              sourceIds: ["fdc-zb-top"],
            },
            {
              what: "専門家のガイドとよくある質問",
              why: "宅建士・FP・税理士・司法書士などが執筆・監修するガイドと、事業責任者が答えるよくある質問がある",
              pitch: "「売却の流れや税金も、ガイドで先に読めます」",
              evidence: "公式トップページ「不動産売却ガイド」、よくあるご質問",
              sourceIds: ["fdc-zb-top", "zb-faq"],
            },
          ],
        },
      ],
    },

    // ===== 9 商談の流れ =====
    {
      id: "zb-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "相場を一緒に見て関心を確かめ、同意をとってから査定を案内する",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "きっかけ", body: "住み替え・相続・使っていない家などの話が出たときに切り出す", say: "「住み替えを考えているとおっしゃっていましたね」" },
            { title: "持ち主と物件", body: "持ち主本人か、物件の種類・場所・築年数", say: "「マンションですか、一戸建てですか？」" },
            { title: "相場を見る", body: "公式の相場ページで近くの売却事例を一緒に見る", say: "「この辺りの売却事例を見てみましょう」" },
            { title: "案内", body: "無料・58秒・最大6社、各社から結果が届くこと", say: "「無料で最大6社の査定を比べられます」" },
            { title: "同意と申込", body: "連絡が来ること・情報が渡ることへの同意、連絡のつく時間を書く", say: "「お電話のつながる時間を書いておきましょう」" },
          ],
        },
      ],
    },

    // ===== 10 場面ごとの一言 =====
    {
      id: "zb-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "相場・机上査定・ガイドなど、持ち主が自分で確かめられる道具を見せる",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "家に来られたくない", line: "「物件の情報だけで出す机上査定という方法もあります。現地を見ないぶん、おおよその値段になります」", point: "ズバットのよくある質問の説明" },
            { scene: "古い家だから不安", line: "「値段がつくかは、まず複数の会社に見てもらってからです」", point: "「必ずつく」とは言わない" },
            { scene: "手数料を値切りたい", line: "「上限は法律で決まっていて、下限はありません。ただ、値引きより高く早く売ってもらうほうがよいこともあると、ズバットも案内しています」", point: "交渉は持ち主と不動産会社で" },
            { scene: "キャンペーンを聞かれた", line: "「紹介された会社と媒介契約を結ぶと、条件つきで現金1万円があります。電話での申込は対象外です」", point: "予告なく変わることも言う" },
            { scene: "何社から来るか", line: "「最大6社です。お電話のつながる時間を書いておけます」", point: "「来ない」とは言わない" },
            { scene: "締め", line: "「入力は58秒ほどです。ご本人のスマホで一緒にやりましょうか」", point: "同意をもらってから" },
          ],
        },
      ],
    },

    // ===== 11 断り文句 =====
    {
      id: "zb-objections",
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
              say: "ネットに個人情報を入れるのが不安。",
              answer: "運営会社は、個人情報を含むすべての情報をISO27001に基づいて管理していると案内しています。入力した情報は、選ばれた不動産会社に届いて、そこから連絡が来ます。",
              check: "情報が渡る先を正しく伝え、同意をもらう",
              sourceIds: ["fdc-zb-top"],
            },
            {
              say: "何社から電話が来るの？",
              answer: "最大6社です。各社からメールや電話で査定の結果が届きます。連絡のつく時間を書いておけます。",
              check: "連絡を受けることへの納得",
              sourceIds: ["fdc-zb-top"],
            },
            {
              say: "まだ売ると決めていない。",
              answer: "相場を調べるだけなら申込も要りません。査定を頼んでも、売るかどうかは比べてから決められます。",
              check: "売る時期の考え",
              sourceIds: ["fdc-zb-top", "fdc-lv-sell"],
            },
            {
              say: "お金がかかるんでしょう？",
              answer: "査定の依頼は無料です。仲介手数料は売れたときの成功報酬で、売れなければかかりません。",
              check: "上限の計算は表で見せる",
              sourceIds: ["fdc-zb-top", "fdc-zb-fee"],
            },
            {
              say: "家に来られるのは嫌だ。",
              answer: "まず物件の情報で出す机上査定で目安を知り、話を聞きたい会社だけ訪問査定に進む使い方ができます。",
              check: "机上査定の希望を伝えるか",
              sourceIds: ["fdc-zb-desk"],
            },
            {
              say: "1万円もらえるなら入れてみようかな。",
              answer: "キャンペーンは、紹介された会社と媒介契約を結んだときのものです。売る気がない申込は不動産会社の迷惑になると公式も注意しているので、売ることを考えているときに使ってください。",
              check: "売る意思があるか",
              sourceIds: ["fdc-zb-camp"],
            },
          ],
        },
      ],
    },

    // ===== 12 言ってはいけない =====
    {
      id: "zb-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけない・してはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "売れる値段を約束しない。キャンペーンは条件ごと伝える。個人情報は同意をとってから",
      blocks: [
        {
          type: "donts",
          items: [
            ...fdDonts("最大6社"),
            { text: "「申し込めば1万円もらえます」", why: "媒介契約を結ぶことなど条件があり、電話申込・売り出し中の物件などは対象外。予告なく変わる", instead: "条件・対象外・変わることがある点をセットで伝える" },
            { text: "「ISOがあるから絶対に情報は漏れません」", why: "ISO27001は管理のしくみの規格で、絶対を約束するものではない", instead: "「国際規格に基づいて管理しています」と事実だけ言う" },
            { text: "サイトの査定額の例（◯百万円の差）を、その人の物件にも当てはまるように話す", why: "公式の例は利用者の実績の一例で、画像はイメージと注記がある", instead: "「会社によって査定額が違うことがあります」" },
          ],
        },
      ],
    },

    // ===== 13 商談前の確認 =====
    {
      id: "zb-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "同意・持ち主・物件・連絡のつく時間を確かめ、キャンペーンの最新を公式で見てから行く",
      blocks: [
        {
          type: "checklist",
          groups: [
            ...FD_PREP_GROUPS,
            {
              title: "ズバット不動産売却ならではの確認",
              items: [
                "物件のある市区町村の相場ページを、行く前に開いておく",
                "連絡のつく時間帯（入力のときに書いてもらう）",
                "すでに売り出し中の物件ではないか",
                "キャンペーンが続いているか・条件（公式で確かめる）",
                "RE-Guide などほかのサイトにも申し込んでいないか（同じ会社から何度も連絡が来ることがある）",
              ],
            },
          ],
        },
      ],
    },
  ],
};

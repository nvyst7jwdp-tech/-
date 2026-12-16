// Lenovo Pro 法人会員登録（prod-10-1）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 営業が案内するのは、レノボ公式の法人専用ストア「Lenovo Pro」への無料の会員登録（パソコンを買うのはお店が必要になったとき）。
// 数字はすべてレノボ・ジャパンの公式ページ（Lenovo Pro の特典・初回購入キャンペーン・法人向け販売規約）で 2026-12-14 に確かめたもの。
// 家電量販店や他社の法人ストアの価格は公式で確かめていないので書かない（「要確認」）。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const LENOVO_PRO_DECK: TrainingDeck = {
  productId: "prod-10-1",
  sources: [
    { id: "lp-benefits", label: "Lenovo Pro 法人専用ストアの特典・よくある質問（公式）", url: "https://www.lenovo.com/jp/ja/business/benefits/", checkedDate: D },
    { id: "lp-first", label: "Lenovo Pro デビューキャンペーン（初回購入・公式）", url: "https://www.lenovo.com/jp/ja/d/deals/lenovopro-firstpurchase/", checkedDate: D },
    { id: "lp-lease", label: "Lenovo Pro リース（お申し込み手順・公式）", url: "https://www.lenovo.com/jp/ja/lenovopro/news/lease/", checkedDate: "2026-12-15" },
    { id: "lp-reg", label: "Lenovo Pro 会員無料登録（会員登録の流れ・公式）", url: "https://www.lenovo.com/jp/ja/lenovopro/registration-bf2/", checkedDate: "2026-12-15" },
    { id: "lp-terms", label: "Lenovo 販売規約（法人のお客様・公式）", url: "https://www.lenovo.com/jp/ja/selling-agreement/direct", checkedDate: D },
  ],
  summary: [
    "Lenovo Pro は、レノボ公式の法人専用ストアの==無料==の会員登録。入会費・年会費・最低購入台数はない。",
    "登録すると==1台から会員価格==。初回購入は1台あたり5,000円OFF（クーポンの期限は2027年1月14日まで）。",
    "営業がすすめるのは「登録」まで。買うかどうかはお店が決め、価格やキャンペーンは==公式ページで最新==を見せる。",
  ],
  toConfirm: [
    "登録のときに入れる情報のうち、法人番号の要否・個人事業主の場合の入れ方・会社の規模の条件（公式の案内は「メールアドレスや会社名を入力」まで。登録フォームのページは開けなかった）",
    "自社経由で登録するときの担当者番号（紹介コード）の入れ方と、最新のキャンペーンコードの有無",
    "後払いの条件と、使える支払い方法の最新の一覧（販売規約は「クレジットカード、銀行振込など、注文時点で利用可能な方法」とだけ書いている。リースの審査の基準は公式に記載なし）",
    "送料無料・まとめ買い割引・ポイントの付き方の細かい条件（公式は「時期や製品によって異なる」とだけ書いている）",
    "家電量販店・他社の法人ストアの価格（公式で確かめていない）",
  ],
  checklist: [
    { id: "overview", label: "Lenovo Pro を「無料の法人会員。1台から会員価格」と一言で言える", chapterId: "lp-overview" },
    { id: "fit", label: "パソコンの買い替え・増設の予定を聞き、登録が役に立つお店か確かめた", chapterId: "lp-fit" },
    { id: "price", label: "登録が無料なことと、初回5,000円OFF・会員ランクの割引を説明できる", chapterId: "lp-cost" },
    { id: "flow", label: "登録から初めて買うまでの流れと、クーポンの使い方を案内した", chapterId: "lp-apply" },
    { id: "cautions", label: "買うことを無理にすすめず、条件つきの割引を言い切らなかった", chapterId: "lp-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "lp-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "lp-overview",
      audience: "both",
      kind: "overview",
      title: "Lenovo Pro をひと目で",
      shortLabel: "概要",
      conclusion: "レノボ公式の法人専用ストアの無料会員。1台から会員価格で買え、相談の窓口もつく",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "0", unit: "円", label: "会員登録料・入会費・年会費", note: "最低購入台数の条件もなし", sourceIds: ["lp-benefits"] },
            { value: "5,000", unit: "円OFF", label: "初回購入の1台あたりの割引", note: "クーポンは2027年1月14日まで。1モデル5台まで", sourceIds: ["lp-first"] },
            { value: "5", unit: "%OFF", label: "会員ランクでの割引（最大）", note: "年間200万円以上の購入で「エリート」。非会員向け価格から", sourceIds: ["lp-benefits"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "レノボ・ジャパン公式の、法人のお客さん専用のオンラインストアの会員プログラム",
                "スタートアップから成長中の会社、個人事業主まで、仕事でパソコンを使うお客さんが対象",
                "登録すると、対象の製品をすぐ会員価格で買える。1台からでもよい",
                "専任の担当者に、用途・予算・台数・納期を伝えて相談できる（電話・チャット）",
                "後払い・リースなどの支払い方法も選べる（条件や審査あり）",
              ],
              sourceIds: ["lp-benefits"],
            },
          ],
          right: [
            {
              type: "points",
              title: "会員の特典（公式に書かれているもの）",
              items: [
                "法人限定の特別価格（1台から）",
                "プレミアムサポート：中小企業向けスペシャリストの1対1のアドバイスと、IT資産管理ツール",
                "ITソリューションの提案（パソコン・サーバー・構成のカスタマイズ）",
                "初回購入1台あたり5,000円OFF＋全オーダーでポイント付与",
                "中古パソコンの買い取り額を1台につき5,000円増額",
                "送料無料・まとめ買い割引など（内容や条件は時期・製品で変わる）",
              ],
              sourceIds: ["lp-benefits"],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "営業がお店にすすめるのは「無料の会員登録」。パソコンを買うかどうか・いつ買うかはお店が決める。",
        },
      ],
    },

    // ===== 2 お店：登録してから買うまで =====
    {
      id: "lp-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "登録してから、パソコンが届くまで",
      shortLabel: "登録〜購入",
      conclusion: "登録は無料。必要になったら会員価格で選び、相談しながら買える",
      blocks: [
        {
          type: "steps",
          title: "会員になってから買うまで",
          steps: [
            { title: "無料で登録する", body: "公式の登録ページから会員登録。登録が終わるとすぐ会員価格が見られる" },
            { title: "初回クーポンを受け取る", body: "初めて買うときに使える5,000円OFFのクーポンがメールで届く" },
            { title: "選ぶ・相談する", body: "ストアで選ぶか、専任の担当者に用途・予算・台数・納期を相談する" },
            { title: "ログインして注文", body: "クーポンは Lenovo Pro にログインして注文するときだけ使える。会計のときに入れる" },
            { title: "支払い・お届け", body: "クレジットカード・銀行振込のほか、後払い・リースも選べる（条件や審査あり）" },
          ],
          sourceIds: ["lp-benefits", "lp-first", "lp-terms"],
        },
        {
          type: "cards",
          title: "困ったときの窓口",
          items: [
            { icon: "phone", title: "電話", body: "見積り・購入の相談は 0120-148-333", sourceIds: ["lp-benefits"] },
            { icon: "menu", title: "チャット", body: "公式ページのチャットでも相談できる", sourceIds: ["lp-benefits"] },
            { icon: "clock", title: "折り返しの電話", body: "「コールバックをリクエスト」から、電話をかけてもらえる", sourceIds: ["lp-benefits"] },
            { icon: "doc", title: "クーポンが届かない", body: "営業担当者か専用窓口（0120-148-333）・チャットに連絡する", sourceIds: ["lp-first"] },
          ],
        },
        {
          type: "points",
          title: "急ぎのときは",
          items: [
            "希望の納期を伝えると、短納期のモデルを含めて条件に合う製品を案内してもらえる",
            "在庫限りの限定価格や短納期製品のコーナーがある",
            "タブレットの無料貸出で、使い心地やソフトの動きを確かめられる",
          ],
          sourceIds: ["lp-benefits"],
        },
      ],
    },

    // ===== 3 お店：費用 =====
    {
      id: "lp-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用と割引",
      shortLabel: "費用と割引",
      conclusion: "登録にお金はかからない。かかるのは買ったパソコンの代金だけ",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "登録と会員の費用",
          columns: ["項目", "金額・内容"],
          rows: [
            { head: "会員登録料・入会費", cells: [{ text: "0円", tone: "good" }] },
            { head: "年会費", cells: [{ text: "0円", tone: "good" }] },
            { head: "最低購入台数", cells: [{ text: "なし（1台から会員価格）", tone: "good" }] },
            { head: "パソコンの代金", cells: ["機種・構成で変わる（見積りは電話・チャット）"] },
            { head: "リース", cells: ["ThinkPad などを月額約2,980円から（公式の表示。条件・審査あり）"] },
          ],
          checked: [{ label: "Lenovo Pro", date: D }],
          sourceIds: ["lp-benefits"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "会員ランク（年間の購入額で上がる）",
          lead: "登録すると「プロ」から始まり、1年の購入額で上がる。割引は非会員向け価格からの最大の率",
          columns: ["ランク", "条件", "対象製品の割引"],
          rows: [
            { head: "プロ", cells: ["最低利用金額なし（全企業向け）", "最大3%OFF"] },
            { head: "プラス", cells: ["年間30万円以上の購入", "最大4%OFF"] },
            { head: "エリート", cells: ["年間200万円以上の購入", { text: "最大5%OFF", tone: "good" }] },
          ],
          checked: [{ label: "Lenovo Pro", date: D }],
          sourceIds: ["lp-benefits"],
          latestNotice: true,
          notes: ["「最大」なので、製品によって率は変わる", "キャンペーン中の製品は、さらに安くなる場合がある（公式のよくある質問）"],
        },
        {
          type: "table",
          title: "初回購入のクーポン（Lenovo Pro デビューキャンペーン）",
          columns: ["項目", "内容"],
          rows: [
            { head: "割引", cells: [{ text: "初回購入1台につき5,000円OFF", tone: "good" }] },
            { head: "対象", cells: ["Lenovo Pro 法人専用ストアで初めて買うとき"] },
            { head: "対象製品", cells: ["専用キャンペーンページに載っているすべての製品"] },
            { head: "有効期限", cells: ["2027年1月14日（木）まで"] },
            { head: "台数", cells: ["1モデル最大5台まで（6台以上は専用窓口に相談）"] },
            { head: "ほかのクーポン", cells: ["併用できない（割引額の高いほうを使う）"] },
            { head: "使い方", cells: ["ログインして、会計のときにEクーポンを入れる"] },
          ],
          checked: [{ label: "Lenovo Pro", date: D }],
          sourceIds: ["lp-first"],
          latestNotice: true,
          notes: ["期間中でも予告なく終わる場合がある"],
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "lp-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・登録の条件",
      shortLabel: "向いているお店",
      conclusion: "仕事でパソコンを使い、これから買い替え・増設がありそうなお店に向く",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "tablet", title: "パソコンが古くなってきた", body: "起動に時間がかかる・バッテリーが半日もたないなら、入れ替えを考える時期と公式も書いている" },
            { icon: "users", title: "スタッフが増える", body: "1台からでも会員価格で追加できる" },
            { icon: "yen", title: "まとめて払うのが重い", body: "後払い・リースも選べる（条件や審査あり）" },
            { icon: "doc", title: "相談しながら選びたい", body: "用途・予算・台数・納期を伝えて、担当者に選んでもらえる" },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "x", title: "パソコンを買う予定がない", body: "登録は無料だが、使う場面がないと特典は生きない" },
            { icon: "tablet", title: "Mac だけを使う", body: "Lenovo の製品のストアなので、Mac は扱っていない" },
            { icon: "store", title: "仕事で使わない", body: "法人・事業用のストア。家で使うだけなら個人向けのストアになる" },
          ],
        },
        {
          type: "table",
          title: "用途別のおすすめの性能の目安（公式ページより）",
          lead: "お店の使い方を聞いて、担当者に相談するときの目安にする",
          columns: ["使い方", "目安"],
          rows: [
            { head: "事務（Word・Excel・メール・Web会議）", cells: ["Core i5・メモリ16GB・SSD 256GB〜"] },
            { head: "データ分析・たくさんのアプリを同時に", cells: ["Core i7以上・メモリ32GB・SSD 512GB〜"] },
            { head: "外回りが多い", cells: ["重さ1kg台・バッテリー12時間以上のモバイルノート"] },
            { head: "動画編集・制作", cells: ["Core i7〜i9・GPU搭載・メモリ32GB以上"] },
          ],
          checked: [{ label: "Lenovo Pro", date: D }],
          sourceIds: ["lp-benefits"],
          notes: ["バッテリーの時間はカタログの条件での値。実際は短くなることがあると公式も書いている"],
        },
        {
          type: "points",
          title: "仕事用パソコンを選ぶときのポイント（公式ページより）",
          items: [
            "仕事用は、セキュリティ（TPMチップ・Windows Pro・指紋や顔の認証）、丈夫さ、サポートの3つが個人向けとの大きな違い",
            "標準の保証は1年のモデルが多く、仕事用では3年以上に延ばせる",
            "仕事用パソコンは4〜5年で入れ替える前提で計画すると、OSのサポート終了と保証切れが重なりにくい",
            "同じ機種にそろえると、設定の手順や予備の部品を共通にでき、故障のときも代わりをすぐ用意できる",
          ],
          sourceIds: ["lp-benefits"],
        },
      ],
    },

    // ===== 5 お店：登録の流れ =====
    {
      id: "lp-apply",
      audience: "store",
      kind: "flow",
      title: "登録から初めて買うまで",
      shortLabel: "登録の流れ",
      conclusion: "オンラインで無料登録。買うときにログインして初回クーポンを使う",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "予定を聞く", body: "パソコンの台数・古さ・買い替えや増設の予定を聞く", who: "営業", days: "商談のとき" },
            { title: "無料で登録", body: "Lenovo Pro の公式ページの「今すぐ無料登録」から登録する", who: "お店", days: "その場で" },
            { title: "クーポンを受け取る", body: "初回購入のクーポンがメールで届く。届かないときは営業担当者か専用窓口（0120-148-333）・チャットへ", who: "Lenovo", days: "登録のあと（日数は公式に記載なし）" },
            { title: "必要なときに買う", body: "ログインして会員価格で注文。会計のときにクーポンを入れる", who: "お店", days: "必要になったとき" },
          ],
          note: "登録画面でメールアドレスや会社名などを入れて送ると、Lenovo Pro からメールが届き、その案内に従って登録を終える（公式の案内）。法人番号の要否など細かい項目は公式で確かめられなかった（要確認）",
          sourceIds: ["lp-benefits", "lp-first", "lp-reg"],
        },
        {
          type: "table",
          title: "買ったあとのキャンセル・返品（法人向け販売規約より）",
          columns: ["製品の種類", "お店の都合のキャンセル・返品"],
          rows: [
            { head: "構成を選んで注文したもの（CTO製品）", cells: [{ text: "注文後はできない", tone: "check" }] },
            { head: "それ以外の製品", cells: ["届いてから10日以内に電話かメールで連絡。送料はお店の負担で返送し、確認後に返金"] },
            { head: "新装整備品の傷・汚れ", cells: [{ text: "傷や汚れを理由にした返品はできない", tone: "muted" }] },
          ],
          checked: [{ label: "Lenovo", date: D }],
          sourceIds: ["lp-terms"],
          notes: ["ほかにも返品できない場合がある。注文の前に規約を確かめる"],
        },
        {
          type: "points",
          title: "準備しておくと話が早いもの（公式ページより）",
          items: [
            "必要な台数と、届けてほしい時期（部署ごとに時期が違うなら分けて伝える）",
            "共通で使う構成（CPU・メモリ・ストレージを用途ごとに1〜2つにまとめる）",
            "保証の年数と、故障したときの修理の方法（送って直す・来て直す）",
          ],
          sourceIds: ["lp-benefits"],
        },
      ],
    },

    // ===== 6 買い方の比較（どちらにも） =====
    {
      id: "lp-plans",
      audience: "both",
      kind: "plan_compare",
      title: "買う・リース・後払いを比べる",
      shortLabel: "買い方の比較",
      conclusion: "長く使うなら購入、最初の出費をおさえるならリース。どちらも Lenovo Pro で選べる",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "パソコンの用意のしかた（公式ページの考え方）",
          columns: ["項目", "購入", "リース", "レンタル"],
          rows: [
            { head: "向いている場面", cells: ["長く使う", "最初の出費をおさえたい", "短い期間・試しに使う"] },
            { head: "Lenovo Pro で", cells: [{ text: "できる", tone: "good" }, { text: "できる（条件・審査あり）", tone: "good" }, { text: "公式に記載なし（公式は「購入・リースに対応」と案内）", tone: "check" }] },
            { head: "払い方", cells: ["カード・銀行振込・後払いなど", "毎月払う", { text: "—", tone: "muted" }] },
          ],
          checked: [{ label: "Lenovo Pro", date: "2026-12-15" }],
          sourceIds: ["lp-benefits", "lp-terms", "lp-lease"],
          notes: [
            "タブレットは無料の貸出で試せる（使い心地・ソフトの動きの確認用）",
            "リースの申込：コールセンターに電話かチャットでリース希望と伝える → 営業担当と機種を決める（契約期間に合わせた「プレミアサポート＋翌営業日オンサイト修理」の申込が必須）→ レノボか提携パートナー企業が審査 → 結果と手続きを営業担当が案内",
          ],
        },
        {
          type: "table",
          title: "登録しないで買う・登録して買う",
          columns: ["項目", "登録しない", "Lenovo Pro に登録"],
          rows: [
            { head: "価格", cells: ["非会員向け価格", "会員価格（ランクで最大3〜5%OFF）"] },
            { head: "初回の割引", cells: [{ text: "なし", tone: "muted" }, "1台あたり5,000円OFF（2027年1月14日まで）"] },
            { head: "ポイント", cells: [{ text: "公式に記載なし（要確認）", tone: "check" }, "全オーダーで付与"] },
            { head: "相談の窓口", cells: [{ text: "公式に記載なし（要確認）", tone: "check" }, "専任担当者・プレミアムサポート"] },
            { head: "中古パソコンの買い取り", cells: [{ text: "公式に記載なし（要確認）", tone: "check" }, "1台につき5,000円増額"] },
            { head: "費用", cells: ["—", "登録・年会費0円"] },
          ],
          highlightCol: 2,
          checked: [{ label: "Lenovo Pro", date: D }],
          sourceIds: ["lp-benefits", "lp-first"],
          latestNotice: true,
        },
        {
          type: "note",
          tone: "info",
          body: "このほか ThinkPad のセールなど、時期ごとのキャンペーンがある（2026年12月は「12月24日まで」の冬のセールを公式が案内）。商談の日に公式ページで今のものを確かめる。",
          sourceIds: ["lp-benefits"],
        },
      ],
    },

    // ===== 7 他との違い（どちらにも） =====
    {
      id: "lp-compare",
      audience: "both",
      kind: "comparison",
      title: "家電量販店・個人向けストアと比べる",
      shortLabel: "他との違い",
      conclusion: "違いは値段の言い切りではなく、法人向けの価格の仕組み・相談の窓口・支払い方法",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "パソコンを買う場所を比べる",
          lead: "家電量販店や他社のストアの価格・特典は公式で確かめていないので「要確認」",
          columns: ["項目", "Lenovo Pro", "家電量販店", "個人向けのオンラインストア"],
          rows: [
            { head: "会員の費用", cells: ["0円", { text: "店ごとに違う（要確認）", tone: "check" }, { text: "店ごとに違う（要確認）", tone: "check" }] },
            { head: "法人向けの価格", cells: ["1台から会員価格", { text: "店ごとに違う（要確認）", tone: "check" }, { text: "なし（個人向け）", tone: "muted" }] },
            { head: "相談", cells: ["専任担当者（電話・チャット）", "店頭の店員", { text: "店ごとに違う（要確認）", tone: "check" }] },
            { head: "仕事向けの支払い", cells: ["後払い・リース（条件・審査あり）", { text: "店ごとに違う（要確認）", tone: "check" }, { text: "店ごとに違う（要確認）", tone: "check" }] },
            { head: "実物を見る", cells: ["タブレットは無料貸出あり", "店頭で見られる", { text: "店ごとに違う（要確認）", tone: "check" }] },
          ],
          highlightCol: 1,
          checked: [{ label: "Lenovo Pro", date: D }],
          sourceIds: ["lp-benefits"],
          latestNotice: true,
          notes: ["お店がすでに使っている買い方を否定しない。違いを並べて、お店に選んでもらう"],
        },
        {
          type: "points",
          title: "Lenovo Pro を選ぶ理由になりやすいこと",
          items: [
            "注文や見積りを会社のアカウントでまとめられる",
            "台数がそろうと、同じ機種でそろえる相談がしやすい",
            "急ぎのときに短納期モデルを案内してもらえる",
            "買い替えのときに、古いパソコンの買い取りの特典がある",
          ],
          sourceIds: ["lp-benefits"],
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "lp-strengths",
      audience: "both",
      kind: "strengths",
      title: "Lenovo Pro の強み",
      shortLabel: "強み",
      conclusion: "無料で登録でき、1台から会員価格、相談と支払いの選択肢がある",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "登録にお金も条件もかからない",
              why: "会員登録料・入会費・年会費が0円で、最低購入台数もない。登録だけしておいても損がない",
              pitch: "「登録は無料で、買わなくてもお金はかかりません。必要なときにすぐ会員価格で買えます」",
              evidence: "Lenovo Pro のよくある質問「会員登録料、入会費、年会費はいずれも無料」",
              sourceIds: ["lp-benefits"],
            },
            {
              what: "1台から会員価格、初回はさらに割引",
              why: "1台でも会員価格。初めて買うときは1台あたり5,000円OFFのクーポンが使える",
              pitch: "「1台だけでも会員価格です。初めての1回は1台5,000円引きのクーポンがあります」",
              evidence: "特典のページ・デビューキャンペーンのページ（期限2027年1月14日）",
              sourceIds: ["lp-benefits", "lp-first"],
            },
            {
              what: "相談できる担当者がいる",
              why: "用途・予算・台数・納期を伝えると、専任の担当者がパソコン・周辺機器・ソフト・サーバーまで提案する",
              pitch: "「どれを選べばいいか分からなくても、電話やチャットで相談して決められます」",
              evidence: "よくある質問「自社に適したパソコンやIT機器について相談できますか？」",
              sourceIds: ["lp-benefits"],
            },
            {
              what: "まとめて払わなくてよい方法がある",
              why: "後払い・リースなど、法人向けの支払い方法がある（条件や審査あり）",
              pitch: "「一度に払うのが重ければ、リースや後払いも相談できます」",
              evidence: "特典のページ「柔軟な支払方法」・よくある質問",
              sourceIds: ["lp-benefits"],
            },
            {
              what: "買えば買うほど割引が上がる",
              why: "1年の購入額で「プロ」「プラス」「エリート」と上がり、対象製品が非会員向け価格から最大3〜5%OFF",
              pitch: "「台数が増えるほど、会員の割引も上がる仕組みです」",
              evidence: "会員ランクの概要（年間30万円以上でプラス、200万円以上でエリート）",
              sourceIds: ["lp-benefits"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "lp-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "パソコンの今と予定を聞き、無料登録だけをすすめる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "お店で使っているパソコンを聞く", say: "「レジや予約、事務でパソコンはお使いですか？」" },
            { title: "今の困りごと", body: "古さ・遅さ・台数の不足・買い替えの予定", say: "「使い始めて何年くらいですか？動きが遅いことはありませんか？」" },
            { title: "提案", body: "無料の会員登録をすすめる。買うのは必要なときでよい", say: "「無料で登録だけしておくと、必要になったときにすぐ会員価格で買えます」" },
            { title: "特典を見せる", body: "初回5,000円OFF・会員ランク・相談の窓口を公式ページで見せる", say: "「初めての1回は1台5,000円引きです。期限はこちらに書いてあります」" },
            { title: "登録", body: "その場で一緒に登録する。クーポンが届かなければ窓口を案内", say: "「メールアドレスがあれば、今このまま登録できます」" },
          ],
        },
        {
          type: "points",
          title: "話す順番のコツ",
          items: [
            "「買ってください」ではなく「登録だけしておきましょう」と言う",
            "割引の数字は「最大」「初回」「期限つき」をセットで言う",
            "パソコンの性能や機種の相談は、専任の担当者につなぐ（営業がその場で決めない）",
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "lp-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "「無料」「1台から」「必要なときに」の3つを短く伝える",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "買う予定がないと言われた", line: "「登録は無料なので、急に壊れたときのために作っておくだけでも大丈夫です」", point: "買うことはすすめない" },
            { scene: "1台しかいらない", line: "「1台からでも会員価格です。最低の台数はありません」", point: "最低購入台数なしは公式のよくある質問" },
            { scene: "どれを選べばいいか分からない", line: "「使い方と予算を伝えれば、担当者が選んでくれます。電話でもチャットでも大丈夫です」", point: "0120-148-333 を案内" },
            { scene: "まとめて払うのが重い", line: "「リースや後払いも選べます。審査はあります」", point: "条件や審査があると必ず言う" },
            { scene: "急いでいる", line: "「納期を伝えると、早く届くモデルを案内してもらえます」", point: "何日で届くとは言わない" },
            { scene: "締め", line: "「今日は登録だけしておきましょう。クーポンはメールで届きます」", point: "届かないときの窓口も伝える" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "lp-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、無料で登録だけできる事実で返す",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "今はパソコンを買う予定がありません。",
              answer: "登録料も年会費も0円で、登録しても買う必要はありません。急に壊れたときやスタッフが増えたときに、すぐ会員価格で買えるよう準備しておく形です。",
              check: "登録しても自動でお金がかからないことを言う",
              sourceIds: ["lp-benefits"],
            },
            {
              say: "個人でやっているお店でも登録できる？",
              answer: "Lenovo Pro は個人事業主も対象と公式に書かれています。仕事でパソコンを使うなら登録できます。",
              check: "登録はメールアドレスや会社名などを入れる。法人番号の要否など細かい項目は要確認（公式で確かめられず）",
              sourceIds: ["lp-benefits"],
            },
            {
              say: "量販店で買うのと何が違うの？",
              answer: "法人向けの会員価格で1台から買え、初回は1台5,000円OFF、担当者に相談でき、リースや後払いも選べます。どちらが安いかは、その日の価格で比べてください。",
              check: "「量販店より安い」とは言わない",
              sourceIds: ["lp-benefits", "lp-first"],
            },
            {
              say: "Mac しか使わないので。",
              answer: "Lenovo Pro は Lenovo の製品のストアなので、Mac を使い続けるなら合いません。無理にはおすすめしません。",
              check: "Windows のパソコンを使う予定があるか",
            },
            {
              say: "登録したら営業の電話がたくさん来ない？",
              answer: "メールマガジンは登録するかを選べます。電話の相談は、お店から必要なときにかける形です。",
              check: "連絡の頻度は要確認。約束しない",
              sourceIds: ["lp-benefits"],
            },
            {
              say: "ネットで買って、届いたら合わなかったら困る。",
              answer: "構成を選んで注文したもの（CTO製品）は注文後にキャンセル・返品ができません。それ以外は届いて10日以内なら、送料はお店の負担で返品の連絡ができます。迷うときは注文の前に担当者に相談してください。",
              check: "CTO製品かどうか",
              sourceIds: ["lp-terms"],
            },
            {
              say: "割引はいつまで？",
              answer: "初回5,000円OFFのクーポンは2027年1月14日（木）までと公式に書かれています。期間中でも予告なく終わる場合があります。",
              check: "商談の日に公式ページで確かめる",
              sourceIds: ["lp-first"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "lp-donts",
      audience: "sales",
      kind: "donts",
      title: "言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "買うことを迫らず、条件つきの割引を言い切らない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「量販店より必ず安い」「業界最安」", why: "他の店の価格を公式で確かめていない。会員の割引も「最大」の率", instead: "「会員価格で1台から買えます。その日の価格で比べてください」" },
            { text: "「どれでも5%引きです」", why: "5%は年間200万円以上の購入の「エリート」の最大の率。登録したては「プロ」で最大3%", instead: "ランクと「最大」をセットで言う" },
            { text: "「5,000円引きはずっと使えます」", why: "初回の購入だけ。期限は2027年1月14日まで、予告なく終わる場合もある", instead: "「初めての1回だけ、期限つきです」" },
            { text: "「◯日で届きます」と約束する", why: "納期は製品・構成で変わる", instead: "「担当者に納期を伝えて確かめましょう」" },
            { text: "「返品できるので気軽に」", why: "構成を選んだ CTO製品は注文後のキャンセル・返品ができない", instead: "「構成を選んだものは返品できないので、注文前に相談しましょう」" },
            { text: "登録の代わりに購入を迫る", why: "営業がすすめるのは無料登録。買うかどうかはお店が決める", instead: "「登録だけしておきましょう」" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "lp-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "お店のパソコンの今と予定、登録に使う情報、今のキャンペーンを確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "お店のパソコン",
              items: ["何台あるか・何年使っているか", "買い替え・増設の予定（スタッフが増えるなど）", "Windows のパソコンを使うか（Mac だけなら合わない）", "急ぎかどうか"],
            },
            {
              title: "登録の準備",
              items: ["仕事で使うこと（法人・個人事業主）", "登録に使うメールアドレス（ログインのたびにメールで確認コードが届く場合がある＝要確認）", "自社経由の担当者番号・紹介コードの入れ方（要確認）"],
            },
            {
              title: "説明すること",
              items: ["登録・年会費0円、最低購入台数なし", "初回1台あたり5,000円OFF（期限・台数・併用不可）", "会員ランク（最大3〜5%OFF）", "CTO製品は注文後に返品できない"],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["初回クーポンの期限と対象製品", "今のセール・キャンペーン", "後払い・リースの条件"],
            },
          ],
        },
      ],
    },
  ],
};

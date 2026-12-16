// アルカナエナジーおうち電気（スイッチング）（prod-7-6）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はすべてアルカナエナジーの公式サイトと「ご契約に関わる重要事項（低圧）2026年10月10日版」で 2026-12-14 に確かめたもの。
// ドコモでんきの数字は、ドコモでんきの公式サイト・公式のお知らせ・重要事項説明書で同じ日に確かめたもの。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";

export const ARCANA_DENKI_DECK: TrainingDeck = {
  productId: "prod-7-6",
  sources: [
    { id: "arc-top", label: "アルカナエナジー 公式サイト（料金プラン）", url: "https://arcana-energy.co.jp/", checkedDate: D },
    {
      id: "arc-imp",
      label: "アルカナエナジー ご契約に関わる重要事項（低圧）2026年10月10日版（公式・PDF）",
      url: "https://arcana-energy.co.jp/contract/ArcanaEnergy_ImportantInfo_Before_20261010_ja.pdf",
      checkedDate: D,
    },
    { id: "arc-contract", label: "アルカナエナジー 約款および重要事項説明書の一覧（公式）", url: "https://arcana-energy.co.jp/contract", checkedDate: D },
    { id: "arc-faq", label: "アルカナエナジー よくある質問（公式）", url: "https://arcana-energy.co.jp/faq", checkedDate: D },
    { id: "arc-fuel", label: "アルカナエナジー 調達調整額（公式）", url: "https://arcana-energy.co.jp/fuel-cost-adjustment", checkedDate: D },
    { id: "arc-estimate", label: "アルカナエナジー 料金シミュレーション（公式）", url: "https://arcana-energy.co.jp/estimate", checkedDate: D },
    { id: "arc-apply", label: "アルカナエナジー お申し込み（公式）", url: "https://arcana-energy.co.jp/apply", checkedDate: D },
    { id: "arc-about", label: "アルカナエナジー 会社概要（公式）", url: "https://arcana-energy.co.jp/about", checkedDate: D },
    {
      id: "arc-tc",
      label: "アルカナエナジー 電気供給約款 2026年10月10日版（公式・PDF）",
      url: "https://arcana-energy.co.jp/contract/ArcanaEnergy_T&C_20261010_ja.pdf",
      checkedDate: "2026-12-15",
    },
    {
      id: "ddk-kyokyu",
      label: "ドコモでんき 供給約款 2026年12月1日版（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_kyokyu_2026_1201.pdf",
      checkedDate: "2026-12-15",
    },
    { id: "ddk-top", label: "ドコモでんき 公式サイト（トップ）", url: "https://denki.docomo.ne.jp/", checkedDate: D },
    { id: "ddk-notice", label: "ドコモでんき お知らせ：dポイント還元率の改定（公式）", url: "https://denki.docomo.ne.jp/notice/detail/259.html", checkedDate: D },
    {
      id: "ddk-imp",
      label: "ドコモでんき ご契約に関する重要事項説明書 東京電力エリア（公式・PDF）",
      url: "https://denki.docomo.ne.jp/assets_brand/pdf/terms/docomodenki_important_kanto_2026_0521.pdf",
      checkedDate: D,
    },
  ],
  summary: [
    "「アルカナ おうちでんき」は==基本料金0円==で、使った分だけ1つの単価で払う家庭向けの電気。今の電力会社からの切り替え（スイッチング）は原則工事なし。",
    "ただし毎月、市場の値段で動く==調達調整額==（追加の負担に上限なし）と再エネ賦課金が足される。単価だけで「安い」と言わない。",
    "契約は1年の自動更新で、==1年以内の解約は22,000円==（税込）。初回事務手数料3,300円（税込）もかかる。申込の前に必ず伝える。",
  ],
  toConfirm: [
    "調達調整額のその月の単価（月ごとに変わり、上限がない。商談の日に公式ページで見る）",
    "代理店（このポータル）経由で申し込むときに、どの版の重要事項説明が使われるか（申込画面・受付メールの書面で確かめる）",
    "申込から供給開始までの日数（公式に記載なし。約款・重要事項説明は「切替手続きにより確定した供給開始日」とだけ書いている）",
    "割引・キャンペーンの有無（公式サイト・重要事項説明 2026年10月10日版に記載なし）",
    "地域の電力会社の今の単価（お店ごとに検針票で確かめる）",
  ],
  checklist: [
    { id: "overview", label: "おうちでんきを「基本料金0円・使った分だけ、調達調整額は別」と一言で言える", chapterId: "arc-overview" },
    { id: "fit", label: "オール電化・一括受電・引っ越しでないか、電気を多く使う家かを確かめた", chapterId: "arc-fit" },
    { id: "price", label: "エリアの単価・調達調整額・手数料（3,300円・22,000円など）を説明できる", chapterId: "arc-cost" },
    { id: "flow", label: "申込の手順と、検針票で見る番号を案内した", chapterId: "arc-apply" },
    { id: "cautions", label: "言ってはいけないこと（必ず安くなる・解約は無料 など）を避けた", chapterId: "arc-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "arc-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "arc-overview",
      audience: "both",
      kind: "overview",
      title: "アルカナ おうちでんきをひと目で",
      shortLabel: "概要",
      conclusion: "基本料金0円・単価1つのシンプルな家庭向けの電気。毎月の調達調整額と契約の条件をセットで話す",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "0", unit: "円", label: "おうちでんきの基本料金", note: "全9エリアで0円。使った分だけ払う", sourceIds: ["arc-top", "arc-imp"] },
            { value: "29.80", unit: "円/kWh", label: "東京エリアの電力量料金（税込）", note: "単価は1段だけ。エリアで違う", sourceIds: ["arc-top", "arc-imp"] },
            { value: "1", unit: "年", label: "契約期間（自動更新）", note: "1年以内の解約は解約手数料22,000円（税込）", sourceIds: ["arc-imp"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "アルカナエナジー株式会社（小売電気事業者 A0040、2021年設立）の電気",
                "おうちでんきは、地域の電力会社の「従量電灯B」（関西・中国・四国は従量電灯A）に当たる家庭向けのプラン",
                "基本料金がなく、使った量（kWh）×1つの単価。電気を多く使う人に向くと公式に書かれている",
                "今と同じ送配電網で届けるので、電気の品質は変わらない",
                "オール電化の人は対象外",
              ],
              sourceIds: ["arc-top", "arc-about", "arc-faq"],
            },
          ],
          right: [
            {
              type: "points",
              title: "電気料金の中身",
              items: [
                "基本料金（おうちでんきは0円）",
                "電力量料金＝使った量×エリアの単価",
                "± 調達調整額＝使った量×その月の調達調整単価（市場の値段で決まる）",
                "＋ 再エネ賦課金＝使った量×全国一律の単価",
                "合計が月500円（税込）に届かない月は「最低利用料金500円＋再エネ賦課金」",
              ],
              sourceIds: ["arc-imp"],
            },
          ],
        },
        {
          type: "note",
          tone: "warning",
          body: "調達調整額は日本卸電力取引所の値段に連動し、追加の負担になるときの上限はないと重要事項説明に書かれている。単価の安さだけで話さず、毎月の調達調整額も必ず見せる。",
          sourceIds: ["arc-imp", "arc-fuel"],
        },
      ],
    },

    // ===== 2 お店：切り替えから毎月の請求まで =====
    {
      id: "arc-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "切り替えてから、毎月払うまで",
      shortLabel: "切替〜毎月",
      conclusion: "今の電力会社の解約はアルカナが行い、立会いも工事も原則いらない。請求は毎月、マイページで見る",
      blocks: [
        {
          type: "steps",
          title: "切り替えの流れ（今の住所のまま）",
          steps: [
            { title: "見積もり", body: "料金シミュレーションで、今の電気代とどれくらい違うかを確かめる", who: "お店", days: "その場" },
            { title: "申し込む", body: "申込フォームに、今の電力会社・お客さま番号・供給地点特定番号などを入れる", who: "お店", days: "3分ほど" },
            { title: "切り替えの手続き", body: "アルカナが申込を承諾したあと、今の電力会社の解約も含めて手続きする。お店からの連絡はいらない", who: "アルカナ", days: "申込のあと" },
            { title: "供給開始", body: "切替手続きで確定した日から、アルカナの電気になる。立会い・工事は原則なし", who: "アルカナ", days: "確定した日" },
          ],
          note: "供給開始までの日数は公式・約款に書かれていない（要確認）",
          sourceIds: ["arc-top", "arc-faq", "arc-imp", "arc-estimate", "arc-tc"],
        },
        {
          type: "steps",
          title: "毎月の流れ",
          steps: [
            { title: "検針", body: "送配電会社のメーターで、前の検針日から今回の検針日の前日までの量を測る" },
            { title: "料金の計算", body: "電力量料金±調達調整額＋再エネ賦課金（基本料金0円）" },
            { title: "支払い", body: "原則クレジットカードか口座振替。お支払いは原則、検針日の翌月末日" },
            { title: "確かめる", body: "使用量・請求金額はマイページで見る" },
          ],
          sourceIds: ["arc-imp", "arc-faq"],
        },
        {
          type: "cards",
          title: "支払い方法ごとの注意",
          items: [
            { icon: "yen", title: "クレジットカード", body: "Visa・Mastercard・JCB・AMEX・Diners と、国内の各カード会社のカード", sourceIds: ["arc-faq"] },
            { icon: "doc", title: "口座振替", body: "手続きが終わるまでは振込で払う", sourceIds: ["arc-imp"] },
            { icon: "store", title: "コンビニ払い", body: "1請求330円（税込）の手数料。電気を使わない月もかかる。請求書は毎月20日前後、期限は発行から14日以内", sourceIds: ["arc-faq", "arc-imp"] },
            { icon: "clock", title: "支払いが遅れたとき", body: "コンビニ払いは期限を過ぎて請求書を出すたびに297円（税込、最大3回891円）。延滞利息は年14.5%", sourceIds: ["arc-faq", "arc-imp"] },
          ],
        },
      ],
    },

    // ===== 3 お店：料金と手数料 =====
    {
      id: "arc-cost",
      audience: "store",
      kind: "plans",
      title: "エリアごとの料金と手数料",
      shortLabel: "料金と手数料",
      conclusion: "単価はエリアで違う。調達調整額・再エネ賦課金・初回事務手数料・解約手数料も合わせて見せる",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "アルカナ おうちでんきの料金（税込）",
          columns: ["エリア", "基本料金", "電力量料金（1kWh）"],
          rows: [
            { head: "北海道", cells: ["0円", "35.05円"] },
            { head: "東北", cells: ["0円", "31.95円"] },
            { head: "東京", cells: ["0円", "29.80円"] },
            { head: "中部", cells: ["0円", "28.55円"] },
            { head: "北陸", cells: ["0円", "26.95円"] },
            { head: "関西", cells: ["0円", "25.45円"] },
            { head: "中国", cells: ["0円", "28.05円"] },
            { head: "四国", cells: ["0円", "29.65円"] },
            { head: "九州", cells: ["0円", "29.05円"] },
          ],
          checked: [{ label: "アルカナエナジー", date: D }],
          sourceIds: ["arc-top", "arc-imp"],
          latestNotice: true,
          notes: ["このほかに調達調整額と再エネ賦課金がかかる", "沖縄エリアの料金表はない"],
        },
        {
          type: "table",
          title: "調達調整単価（低圧・1kWhあたり・税込）",
          lead: "公式ページに表示されている「1月」の単価。補助金の値引き（低圧1.0円）を引いた後の金額で計算する",
          columns: ["エリア", "補助金適用前", "補助金適用後"],
          rows: [
            { head: "北海道", cells: ["11.33円", "10.33円"] },
            { head: "東北", cells: ["14.86円", "13.86円"] },
            { head: "東京", cells: ["20.34円", "19.34円"] },
            { head: "中部", cells: ["20.87円", "19.87円"] },
            { head: "北陸", cells: ["14.54円", "13.54円"] },
            { head: "関西", cells: ["14.16円", "13.16円"] },
            { head: "中国", cells: ["11.00円", "10.00円"] },
            { head: "四国", cells: ["8.41円", "7.41円"] },
            { head: "九州", cells: ["10.72円", "9.72円"] },
          ],
          checked: [{ label: "アルカナエナジー", date: D }],
          sourceIds: ["arc-fuel"],
          latestNotice: true,
          notes: [
            "調達調整単価は毎月変わる。市場の値段が基準より高いと足され、低いと引かれる",
            "国の値引き（低圧）は公式ページで、2027年1月分1.0円・2月分と3月分4.5円（1kWhあたり）。補助金適用後の単価×使用量で計算する",
            "たとえば東京で300kWh使うと、電力量料金8,940円に、この月の単価なら調達調整額5,802円が足される計算（再エネ賦課金は別）",
          ],
        },
        {
          type: "table",
          title: "手数料など（電気料金とは別）",
          columns: ["項目", "金額（税込）", "いつかかるか"],
          rows: [
            { head: "初回事務手数料", cells: ["3,300円", "契約が成り立ったとき1回（更新のときはかからない）"] },
            { head: "解約手数料", cells: [{ text: "22,000円", tone: "check" }, "お客さまの希望で、供給開始から1年以内にやめるとき"] },
            { head: "コンビニ等支払手数料", cells: ["330円", "コンビニなどで払うとき1請求ごと"] },
            { head: "再請求事務手数料", cells: ["330円", "カード・口座で払えず再請求するとき1回ごと"] },
            { head: "最低利用料金", cells: ["月500円", "基本料金・電力量料金・調達調整額の合計がこれより少ない月"] },
            { head: "延滞利息", cells: ["年14.5%", "支払期日を過ぎたとき"] },
          ],
          checked: [{ label: "アルカナエナジー", date: D }],
          sourceIds: ["arc-imp"],
          latestNotice: true,
          notes: ["2026年10月10日以降の申込に適用される書面。一部の代理店経由の申込は申込日にかかわらずこの書面になると公式にある"],
        },
      ],
    },

    // ===== 4 お店：向いている人 =====
    {
      id: "arc-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いている人・申し込める条件",
      shortLabel: "向いている人",
      conclusion: "電気をたくさん使い、1年以上続ける家に向く。オール電化・一括受電・引っ越し直後は先に確かめる",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いている人",
          items: [
            { icon: "users", title: "家族が多く電気をよく使う", body: "基本料金0円・単価1つなので、使う量が多いほど段階で単価が上がるプランとの差が出やすい", sourceIds: ["arc-top"] },
            { icon: "yen", title: "基本料金がもったいないと感じる", body: "アンペアに関係なく基本料金は0円", sourceIds: ["arc-imp"] },
            { icon: "doc", title: "料金のしくみを簡単にしたい", body: "単価が1つなので計算しやすい（調達調整額は別）", sourceIds: ["arc-top"] },
            { icon: "clock", title: "長く使うつもりの人", body: "1年以内にやめると22,000円かかるので、1年以上住む家に向く", sourceIds: ["arc-imp"] },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれない人",
          tone: "caution",
          items: [
            { icon: "x", title: "オール電化", body: "おうちでんきの対象外", sourceIds: ["arc-top"] },
            { icon: "store", title: "マンションの一括受電", body: "建物全体で一括して契約している場合がある。管理会社に確かめる", sourceIds: ["arc-faq"] },
            { icon: "map", title: "近く引っ越す・沖縄", body: "1年以内に引っ越して続けられないと解約手数料がかかる。沖縄エリアの料金表はない", sourceIds: ["arc-imp", "arc-faq"] },
            { icon: "chart", title: "電気代の上下が心配", body: "調達調整額は市場の値段で動き、追加の負担に上限がない", sourceIds: ["arc-imp"] },
          ],
        },
        {
          type: "points",
          title: "お店・事務所の電気には別のプランがある",
          items: [
            "アルカナ しごとでんき：従量電灯C（関西・中国・四国は従量電灯B）に当たる事務所・お店向け。契約容量6kVA以上が対象",
            "アルカナ でんき低圧電力：動力（業務用のエアコン・冷蔵庫など）を使う事務所・お店向け",
            "申込フォームは「個人」「法人」を選べる。お店の電気はプランと契約名義を確かめてから案内する",
          ],
          sourceIds: ["arc-top", "arc-apply"],
        },
      ],
    },

    // ===== 5 お店：申込の流れ =====
    {
      id: "arc-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "検針票を見ながらフォームに入れるだけ。重要事項説明（手数料・契約期間）に同意してから送る",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "検針票を用意", body: "今の電力会社の検針票（請求書）を用意する", who: "お店", days: "その場" },
            { title: "見積もり", body: "料金シミュレーションでエリア・個人か法人か・使用量を入れて、今の料金と比べる", who: "お店と営業", days: "数分" },
            { title: "申込フォーム", body: "「他社から乗り換え」を選び、契約場所・今の電力会社・お客さま番号・供給地点特定番号・名前・連絡先を入れる", who: "お店", days: "3分ほど" },
            { title: "書面に同意", body: "電気供給約款・重要事項説明書・プライバシーポリシーを確かめて同意し、申し込む", who: "お店", days: "その場" },
            { title: "供給開始", body: "アルカナが切り替えの手続きをし、確定した日から供給開始（日数は公式に記載なし）", who: "アルカナ", days: "確定した日" },
          ],
          note: "使用量が分かる検針票の画像（jpg・gif・png、5MBまで）を申込フォームに添えることもできる",
          sourceIds: ["arc-estimate", "arc-apply", "arc-imp"],
        },
        {
          type: "points",
          title: "シミュレーションで使う使用量の目安（公式）",
          items: ["1人世帯：約200kWh", "2〜3人世帯：約350kWh", "4人世帯：約450kWh", "5人世帯：約550kWh"],
          sourceIds: ["arc-estimate"],
        },
        {
          type: "points",
          title: "引っ越しのとき",
          items: [
            "申込フォームで「引っ越し」を選ぶと、入居予定日と時間帯を入れられる（新しく電気を使い始める扱い）",
            "アルカナを使っている人が引っ越し先でも続けるときは、問い合わせフォームから連絡すると新しい住所の登録用URLが届く",
          ],
          sourceIds: ["arc-apply", "arc-faq"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "arc-plans",
      audience: "both",
      kind: "plan_compare",
      title: "3つのプランと、払う金額の考え方",
      shortLabel: "プラン・費用の比較",
      conclusion: "家はおうちでんき、6kVA以上のお店はしごとでんき、動力は低圧電力。どれも調達調整額が足される",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "アルカナの3つのプラン（東京エリア・税込）",
          columns: ["項目", "おうちでんき", "しごとでんき", "でんき低圧電力"],
          rows: [
            { head: "向いている人", cells: ["一般家庭（従量電灯B相当）", "事務所・お店（従量電灯C相当、6kVA以上）", "動力を使う事務所・お店"] },
            { head: "基本料金", cells: [{ text: "0円", tone: "good" }, "1kVAあたり月140.00円", "1kWあたり月898.00円"] },
            { head: "電力量料金（1kWh）", cells: ["29.80円", "31.40円", "夏季28.30円／その他季26.70円"] },
            { head: "調達調整額・再エネ賦課金", cells: ["かかる", "かかる", "かかる"] },
          ],
          highlightCol: 1,
          checked: [{ label: "アルカナエナジー", date: D }],
          sourceIds: ["arc-top", "arc-imp"],
          latestNotice: true,
          notes: ["しごとでんき・低圧電力の単価はエリアで違う（重要事項説明の別表第2表）"],
        },
        {
          type: "table",
          title: "使用量ごとの電力量料金（東京エリア・おうちでんき）",
          lead: "電力量料金＝使用量×29.80円。調達調整額と再エネ賦課金はこのほかにかかる",
          columns: ["使用量（1か月）", "電力量料金（税込）", "目安"],
          rows: [
            { head: "200kWh", cells: ["5,960円", "1人世帯の目安"] },
            { head: "350kWh", cells: ["10,430円", "2〜3人世帯の目安"] },
            { head: "450kWh", cells: ["13,410円", "4人世帯の目安"] },
            { head: "550kWh", cells: ["16,390円", "5人世帯の目安"] },
          ],
          checked: [{ label: "アルカナエナジー", date: D }],
          sourceIds: ["arc-top", "arc-estimate"],
          latestNotice: true,
          notes: ["公式の単価と、公式の世帯ごとの使用量の目安から計算した金額", "調達調整単価が1kWhあたり10円なら、350kWhで3,500円が足される"],
        },
        {
          type: "points",
          title: "調達調整額のしくみ（重要事項説明より）",
          items: [
            "日本卸電力取引所の各時間の値段と、供給した量の加重平均で「市場価格の平均値」を出す",
            "平均が「基準追加負担価格」（東京10円・九州8円50銭など）より高いと、差額が足される",
            "平均が「基準還元価格」（東京4円・九州2円50銭など）より低いと、差額が引かれる",
            "3か月の市場価格をもとに、2か月あとの検針期間に反映する（例：9〜11月の値段が翌年1月分に）",
          ],
          sourceIds: ["arc-imp"],
        },
        {
          type: "note",
          tone: "warning",
          body: "割引やキャンペーンは公式サイトに載っていない。「今だけ安い」などとは言わず、調達調整額を入れた金額で比べる。",
        },
      ],
    },

    // ===== 7 他との比較（どちらにも） =====
    {
      id: "arc-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの電気と比べる",
      shortLabel: "他社との比較",
      conclusion: "アルカナは単価と基本料金0円、ドコモでんきはポイントと縛りのなさ。比べる軸を先にそろえる",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "アルカナ おうちでんき・ドコモでんき・地域の電力会社",
          columns: ["項目", "アルカナ おうちでんき", "ドコモでんき", "地域の電力会社（今の契約）"],
          rows: [
            { head: "基本料金", cells: [{ text: "0円", tone: "good" }, "契約アンペアで決まる（料金単価表）", { text: "検針票で確認", tone: "check" }] },
            { head: "電力量料金", cells: ["1段（東京29.80円/kWh）", "3段階（使うほど高い）", { text: "検針票で確認", tone: "check" }] },
            { head: "毎月変わる調整", cells: ["調達調整額（市場価格に連動、追加の負担に上限なし）", "燃料費等調整額（2027年1月検針分から電力市場連動を含む）", "燃料費調整額"] },
            { head: "ポイント", cells: [{ text: "公式に記載なし", tone: "muted" }, "dポイント 0.5%〜12%（条件で変わる）", { text: "今の契約で確認", tone: "check" }] },
            { head: "契約期間", cells: ["1年の自動更新", { text: "期間の定めなし", tone: "good" }, { text: "今の契約で確認", tone: "check" }] },
            { head: "やめるとき", cells: ["1年以内は22,000円（税込）", "ドコモへの連絡不要（他社へ申し込むだけ）", { text: "今の契約で確認", tone: "check" }] },
            { head: "最初の手数料", cells: ["初回事務手数料3,300円（税込）", { text: "約款・重要事項説明書に定めなし（払込票などの手数料は別）", tone: "muted" }, "—"] },
          ],
          highlightCol: 1,
          checked: [
            { label: "アルカナエナジー", date: D },
            { label: "ドコモでんき", date: D },
          ],
          sourceIds: ["arc-top", "arc-imp", "ddk-top", "ddk-notice", "ddk-imp", "ddk-kyokyu"],
          latestNotice: true,
          notes: ["地域の電力会社の単価は、そのお店の検針票の金額で比べる"],
        },
        {
          type: "note",
          tone: "info",
          body: "ドコモのスマホとdカードを使う家なら、ドコモでんきのポイントも計算に入れて比べる。ドコモを使わない家なら、アルカナの単価と調達調整額で比べる。どちらがよいかはお店ごとに違う。",
          sourceIds: ["ddk-notice"],
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "arc-strengths",
      audience: "both",
      kind: "strengths",
      title: "アルカナ おうちでんきの強み",
      shortLabel: "強み",
      conclusion: "基本料金0円の分かりやすさと、手続きの手軽さ。品質は今と同じ",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "基本料金が0円",
              why: "契約アンペアに関係なく基本料金がかからず、使った分だけ払う",
              pitch: "「基本料金はありません。使った分だけのお支払いです」",
              evidence: "公式サイトの料金プラン、重要事項説明の別表第2表（全9エリアで基本料金0.00円）",
              sourceIds: ["arc-top", "arc-imp"],
            },
            {
              what: "単価が1つで分かりやすい",
              why: "使った量で単価が上がる3段階ではなく、1つの単価。電気を多く使う人に向くと公式にある",
              pitch: "「使う量が増えても単価は同じなので、計算がかんたんです」",
              evidence: "公式サイト「基本料金はなく、使った分だけお支払い頂くシンプルなプラン。電気を多く使う方にオススメ」",
              sourceIds: ["arc-top"],
            },
            {
              what: "電気の品質は今と同じ",
              why: "今までと同じ送配電網を使うので、不安定になったり使えなくなったりしない",
              pitch: "「電線もメーターもそのまま。電気の質は変わりません」",
              evidence: "よくある質問「送配電の仕組みは現在使用されているものをそのまま使用します」",
              sourceIds: ["arc-faq", "arc-top"],
            },
            {
              what: "切り替えの手間が少ない",
              why: "今の電力会社の解約はアルカナが行い、立会い・工事は原則なし。Webで申し込める",
              pitch: "「今の電力会社への連絡はいりません。検針票の番号を入れるだけです」",
              evidence: "よくある質問（解約の手続き・立会い工事）、申込フォーム",
              sourceIds: ["arc-faq", "arc-apply"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "arc-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "検針票を先に見て、調達調整額を入れた金額で比べ、手数料と契約期間を伝えてから申し込む",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "ご自宅の電気代の悩みを聞く", say: "「ご自宅の電気、基本料金がかからないプランがあるので、検針票で比べてみませんか」" },
            { title: "検針票を見る", body: "エリア・今のプラン・使用量・金額。オール電化や一括受電でないか", say: "「オール電化ではないですよね？ 先月はどれくらい使われていますか」" },
            { title: "比べる", body: "公式のシミュレーションと、調達調整額の今月の単価を入れた金額を見せる", say: "「基本料金0円と単価に、毎月変わる調達調整額を足すと、こうなります」" },
            { title: "条件を伝える", body: "初回事務手数料3,300円、1年の自動更新、1年以内の解約は22,000円", say: "「最初に3,300円、1年以内にやめると22,000円かかります。1年以上お住まいの予定ですか」" },
            { title: "申込", body: "検針票の番号を一緒に入れ、重要事項説明に同意してもらう", say: "「お客さま番号と供給地点特定番号をここに入れれば、3分ほどで終わります」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "arc-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "「基本料金0円」と「調達調整額は別」をいつもセットで言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "電気代が高いと言われた", line: "「基本料金がかからないプランです。今の検針票と並べて比べてみましょう」", point: "必ず調達調整額を入れた金額で比べる" },
            { scene: "安いのかと聞かれた", line: "「単価はこの表のとおりです。毎月の調達調整額で変わるので、今月の単価を入れて計算しますね」", point: "「必ず安い」とは言わない" },
            { scene: "停電を心配された", line: "「電線もメーターも今と同じものを使うので、電気の質は変わりません」", point: "工事・立会いも原則なし" },
            { scene: "引っ越しの予定があると言われた", line: "「1年以内にやめると22,000円かかるので、引っ越しの時期を先に教えてください」", point: "引っ越し先で続けられるかも確かめる" },
            { scene: "お店の電気も聞かれた", line: "「お店には、6kVA以上のしごとでんきと、動力の低圧電力があります。検針票の契約の種類を見せてください」", point: "おうちでんきとは別のプラン" },
            { scene: "締め", line: "「手数料と契約期間をご確認いただいたうえで、今日このまま申し込めます」", point: "重要事項説明を一緒に開いて見せる" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "arc-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、重要事項説明と公式の料金で返す。手数料のことは隠さない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "基本料金0円って、本当に得なの？",
              answer: "基本料金はかかりませんが、使った量×単価に、毎月変わる調達調整額と再エネ賦課金が足されます。今の検針票の使用量で、合計がいくらになるか一緒に計算しましょう。",
              check: "調達調整額の今月の単価を公式ページで見る",
              sourceIds: ["arc-imp", "arc-fuel"],
            },
            {
              say: "解約するとお金がかかるの？",
              answer: "供給開始から1年以内にお客さまの都合でやめると、解約手数料22,000円（税込）がかかります。1年をすぎれば解約手数料はかかりません。契約は1年ごとの自動更新です。",
              check: "1年以内に引っ越す予定がないか",
              sourceIds: ["arc-imp"],
            },
            {
              say: "新電力って倒産したら電気が止まらない？",
              answer: "電気は今と同じ送配電網で届きます。会社の先のことは約束できないので、重要事項説明の「当社からの契約の解除」も一緒に見てください。市場の値段などが見込みを超えたときに、アルカナから15日前までに知らせて解除することがあると書かれています。",
              check: "「絶対に大丈夫」とは言わない",
              sourceIds: ["arc-faq", "arc-imp"],
            },
            {
              say: "電気代が急に上がったりしない？",
              answer: "調達調整額は卸電力取引所の値段で毎月決まり、追加の負担に上限はありません。そのため月によって上がることがあります。公式ページで毎月の単価を見られます。",
              check: "上がる可能性を必ず伝える",
              sourceIds: ["arc-imp", "arc-fuel"],
            },
            {
              say: "手続きが面倒。",
              answer: "今の電力会社の解約はアルカナが行います。立会いや工事も原則なく、検針票の番号を入れるだけで申し込めます。",
              check: "検針票がその場にあるか",
              sourceIds: ["arc-faq"],
            },
            {
              say: "マンションだけど切り替えられる？",
              answer: "建物全体で一括して契約している場合は切り替えられないことがあります。検針票が電力会社から届いているかを見て、分からなければ管理会社に確かめてください。",
              check: "供給地点特定番号があるか",
              sourceIds: ["arc-faq"],
            },
            {
              say: "コンビニで払いたい。",
              answer: "コンビニ払いもできますが、1請求ごとに330円（税込）の手数料がかかり、電気を使わない月もかかります。クレジットカードか口座振替なら手数料はかかりません。",
              check: "払い方を申込のときに決める",
              sourceIds: ["arc-faq", "arc-imp"],
            },
            {
              say: "オール電化なんだけど。",
              answer: "おうちでんきはオール電化の方は対象外です。今のプランのままのほうがよい場合があるので、無理におすすめしません。",
              check: "検針票のプラン名",
              sourceIds: ["arc-top"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "arc-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "単価だけの「安い」と、手数料・契約期間を落とした説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「業界最安です」「一番安い電気です」「必ず安くなります」", why: "公式は「最安値の電気供給を目指す」と書いているだけで、安さの保証はない。調達調整額で毎月変わる", instead: "「基本料金0円で、単価はこの表のとおりです」と事実で話す" },
            { text: "「基本料金0円だから、使わなければタダ」", why: "合計が月500円に届かない月は最低利用料金500円（税込）＋再エネ賦課金がかかる", instead: "「使わない月も最低500円かかります」" },
            { text: "「解約はいつでも無料です」", why: "供給開始から1年以内の解約は22,000円（税込）", instead: "「1年以内にやめると22,000円かかります」" },
            { text: "調達調整額を言わずに単価だけで比べる", why: "調達調整額は上限がなく、月によって大きい", instead: "今月の調達調整単価を入れた金額で比べる" },
            { text: "「オール電化でも大丈夫です」", why: "おうちでんきはオール電化の方は対象外", instead: "今のプランを確かめ、対象外なら無理にすすめない" },
            { text: "申込を急がせて重要事項説明を見せない", why: "手数料・契約期間・解除の条件は重要事項説明に書かれている", instead: "書面を一緒に開き、手数料と契約期間を指でさして伝える" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "arc-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "検針票・今月の調達調整単価・手数料と契約期間の3つをそろえてから話す",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "検針票で見ること",
              items: [
                "エリア（どの送配電会社か）と今のプラン名（従量電灯B・A か、オール電化でないか）",
                "お客さま番号・供給地点特定番号（22桁）",
                "毎月の使用量（季節の上下）と金額",
                "建物で一括受電していないか",
              ],
            },
            {
              title: "お客さまに確かめること",
              items: [
                "1年以上住む予定か（1年以内の解約は22,000円）",
                "支払い方法（カード・口座振替か、コンビニ払い330円か）",
                "お店の電気も見直したいか（しごとでんき・低圧電力）",
                "今の電力会社をやめるときに違約金などがかからないか",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: [
                "エリアの電力量料金（料金プランのページ）",
                "調達調整額の今月の単価（調達調整額のページ）",
                "重要事項説明の最新の版（手数料・契約期間）",
              ],
            },
          ],
        },
      ],
    },
  ],
};

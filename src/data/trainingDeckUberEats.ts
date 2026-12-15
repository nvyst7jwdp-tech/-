// Uber Eats（prod-1-2）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字は Uber Eats の加盟店向け公式ページと Uber Japan の公式ニュースルーム・公式ブログで 2026-12-14 に確かめたもの。
// 出前館は出前館の公式ページ（2026-12-13 確認）、Rocket Now はこのアプリに記録してある 2026-11-29 の確認内容と、
// 運営会社 CP One Japan 合同会社の公式の発表（PR TIMES、2026-12-15 確認）を使う。
// 分からないもの（登録手数料の金額・手数料の計算の基準・契約期間など）は「要確認」。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-14";
const DC = "2026-12-13";
const RN = "2026-11-29";
const PR = "2026-12-15";

export const UBER_EATS_DECK: TrainingDeck = {
  productId: "prod-1-2",
  sources: [
    { id: "ue-top", label: "Uber Eats 加盟店向けページ（公式）", url: "https://merchants.ubereats.com/jp/ja/", checkedDate: D },
    { id: "ue-price", label: "Uber Eats 価格設定（公式）", url: "https://merchants.ubereats.com/jp/ja/pricing/", checkedDate: D },
    { id: "ue-faq", label: "Uber Eats 加盟店向けよくある質問（公式）", url: "https://merchants.ubereats.com/jp/ja/faq/", checkedDate: D },
    { id: "ue-signup", label: "Uber Eats 利用を開始する・よくある質問（公式）", url: "https://merchants.ubereats.com/jp/ja/s/signup/", checkedDate: D },
    { id: "ue-dp", label: "Uber Eats に掲載（配達・お持ち帰り）（公式）", url: "https://merchants.ubereats.com/jp/ja/services/delivery-pickup/", checkedDate: D },
    { id: "ue-rest", label: "Uber Eats レストラン向けページ（公式）", url: "https://merchants.ubereats.com/jp/ja/business/restaurants/", checkedDate: D },
    { id: "ue-direct", label: "Uber Direct（公式）", url: "https://merchants.ubereats.com/jp/ja/services/uber-direct/", checkedDate: D },
    { id: "ue-isp", label: "Uber Japan ニュースルーム「お店と同じ価格」開始（公式）", url: "https://www.uber.com/jp/ja/newsroom/eats-in-store-price-launch/", checkedDate: D },
    { id: "ue-isp2", label: "Uber Japan ニュースルーム「お店と同じ価格」24,000店舗以上に拡大（公式）", url: "https://www.uber.com/jp/ja/newsroom/delivery-in-store-price-v2-launch/", checkedDate: D },
    { id: "ue-pickup", label: "Uber Japan ニュースルーム お持ち帰り機能の強化（公式）", url: "https://www.uber.com/jp/ja/newsroom/pickup-upgrade-202504/", checkedDate: D },
    { id: "ue-area", label: "Uber Japan ニュースルーム 10県22都市でサービス開始（公式）", url: "https://www.uber.com/ja-JP/newsroom/2025-q1-business-update", checkedDate: D },
    { id: "ue-case", label: "Uber Japan 公式ブログ 小雀屋さんの「お店と同価格」の話（公式）", url: "https://www.uber.com/jp/ja/blog/ue-kogaraya/", checkedDate: D },
    { id: "dc-cost", label: "出前館 出店費用（公式）", url: "https://service.demae-can.co.jp/restaurant/cost/", checkedDate: DC },
    { id: "dc-faq", label: "出前館 よくある質問（公式）", url: "https://service.demae-can.co.jp/restaurant/faq/", checkedDate: DC },
    { id: "rn-top", label: "Rocket Now 加盟店向けページ（公式）", url: "https://www.rocketnow.co.jp/merchant/", checkedDate: RN },
    { id: "rn-pr-bk", label: "CP One Japan 公式発表 バーガーキングと提携・登録料などが無料（2025-06-30・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000002.000161570.html", checkedDate: PR },
    { id: "ue-pickup-price", label: "Uber Eats 公式ブログ「お持ち帰り」価格の設定・変更方法", url: "https://www.uber.com/jp/ja/blog/how-to-setup-pickup/", checkedDate: PR },
  ],
  summary: [
    "手数料は配達のしかたで変わる：Uber の配達パートナー==35%==・セルフ配達==15%==・お持ち帰り==12%==。",
    "全国47都道府県で使え、加盟店は12万。2026年からは「お店と同じ価格」でお客さんを呼ぶ流れが強い。",
    "登録手数料の金額・手数料の計算の基準・契約の条件は==公式で確かめてから==話す。",
  ],
  toConfirm: [
    "初回の登録手数料の金額（公式に「導入キット・タブレット・ソフト・写真撮影の料金」とあるが金額は書かれていない。公式の問い合わせ先は r.jp@uber.com）",
    "手数料（35%・15%・12%）を税込・税抜どちらの金額にかけるか（公式は「注文額に対して一定割合」までで、税込・税抜は書かれていない）",
    "契約期間・解約の方法・違約金の有無（加盟店向けの公式ページに書かれていない）",
    "セルフ配達が、お店のある市で使えるか（公式に「都市により異なる」とある。お店ごとに確かめる）",
    "店舗の持ち主が変わったときの手続き（日本の公式ページに書かれていない）",
    "お客さんの画面の多言語表示のしくみ（公式に書かれていない）",
    "Rocket Now の手数料の率（運営会社の公式の発表にも率は書かれていない）",
  ],
  checklist: [
    { id: "overview", label: "Uber Eats を「配達のしかたで手数料が変わる、全国で使える出前のサービス」と一言で言える", chapterId: "ue-overview" },
    { id: "fit", label: "お店が配達パートナー・セルフ配達・お持ち帰りのどれに向くかを確かめた", chapterId: "ue-fit" },
    { id: "price", label: "3つの手数料と、登録手数料・計算の基準が要確認であることを説明できる", chapterId: "ue-cost" },
    { id: "flow", label: "申込の3つの手順と、審査で見られること（エリア・営業許可・メニュー）を案内した", chapterId: "ue-apply" },
    { id: "cautions", label: "言ってはいけないこと（一番安い・必ず売れる・配達時間の約束 など）を避けた", chapterId: "ue-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "ue-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "ue-overview",
      audience: "both",
      kind: "overview",
      title: "Uber Eats をひと目で",
      shortLabel: "概要",
      conclusion: "アプリで注文を受け、配達・セルフ配達・お持ち帰りから選べる。手数料は注文の分だけ、率は選んだ方法で変わる",
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "12万", unit: "店", label: "加盟店の数", note: "2026年1月時点の公式発表", sourceIds: ["ue-isp"] },
            { value: "47", unit: "都道府県", label: "サービスを出しているところ", note: "2021年9月から。都市部が中心", sourceIds: ["ue-area"] },
            { value: "10万", unit: "人", label: "全国の配達パートナー", note: "2026年の公式発表", sourceIds: ["ue-isp"] },
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "お客さんが Uber Eats アプリ（Uber アプリからも）で注文し、お店の料理や商品を受け取るサービス",
                "注文はお店のタブレットの「注文管理ツール」に届く。新しい注文は画面が緑に光り、音で知らせる",
                "届け方は3つ：Uber の配達パートナーが届ける／お店のスタッフが届ける（セルフ配達）／お客さんが取りに来る（お持ち帰り）",
                "売上は毎週、お店の銀行口座に振り込まれる",
                "日本では2016年に東京の一部で始まり、2026年9月で10周年",
              ],
              sourceIds: ["ue-dp", "ue-faq", "ue-isp2"],
            },
          ],
          right: [
            {
              type: "bars",
              title: "「お店と同じ価格」の対象店舗",
              unit: "店舗",
              items: [
                { label: "2026年3月（開始時）", value: 18000, sub: "約1万8千" },
                { label: "2026年10月", value: 24000, sub: "24,000以上" },
              ],
              sourceIds: ["ue-isp", "ue-isp2"],
              notes: ["加盟店全体の数ではなく、アプリの値段を店頭と同じにしている店舗の数", "2026年10月はレストランに加えて食料品・日用品も対象"],
            },
          ],
        },
        {
          type: "cards",
          title: "お店が使える道具",
          items: [
            { icon: "tablet", title: "注文管理ツール", body: "タブレットで注文を受け、配達の様子や営業時間を管理する", sourceIds: ["ue-dp"] },
            { icon: "chart", title: "Uber Eats マネージャー", body: "メニュー・支払い・売上・お客さんのデータを1か所で見る", sourceIds: ["ue-dp", "ue-signup"] },
            { icon: "megaphone", title: "Uber マーケティングマネージャー", body: "アプリの中の広告や割引で、新しいお客さん・常連さんに知らせる", sourceIds: ["ue-dp"] },
            { icon: "menu", title: "メニュー作り（Menu Maker）", body: "写真つきで商品を並べ、時間帯や特別なメニューに合わせて変える", sourceIds: ["ue-dp", "ue-faq"] },
            { icon: "store", title: "POS レジとのつなぎこみ", body: "使っているレジとつなげると、注文がレジに直接入る（すべてのレジが対応ではない）", sourceIds: ["ue-dp", "ue-faq"] },
            { icon: "users", title: "お客さんの声", body: "コメントを見て、メニューや対応をよくする", sourceIds: ["ue-dp"] },
          ],
        },
      ],
    },

    // ===== 2 お店：注文から売上まで =====
    {
      id: "ue-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "注文が入ってから、売上を受け取るまで",
      shortLabel: "注文〜売上",
      conclusion: "タブレットで注文を受けて作り、渡すか届ける。売上は月曜から月曜までの分が、毎週振り込まれる",
      blocks: [
        {
          type: "stepsPair",
          left: {
            title: "Uber の配達パートナーが届ける",
            steps: [
              "お客さんがアプリで注文する",
              "タブレットの画面が緑に光り、音が鳴る",
              "注文を受けて調理する",
              "近くの配達パートナーが取りに来る",
              "配達パートナーに渡して終わり。お客さんはアプリで進み具合を見られる",
            ],
          },
          right: {
            title: "お店のスタッフが届ける（セルフ配達）",
            steps: [
              "お客さんがアプリで注文する",
              "タブレットで注文を受ける",
              "調理して、お店のスタッフが届ける",
              "セルフ配達が使えるかは市ごとに違うので、先に確かめる",
            ],
          },
          sourceIds: ["ue-dp", "ue-faq", "ue-signup"],
        },
        {
          type: "steps",
          title: "お持ち帰り（お客さんが取りに来る）",
          steps: [
            { title: "アプリで注文・支払い", body: "お客さんは「お持ち帰り」を選んで注文する。配達手数料・サービス料はかからない" },
            { title: "受け取りの目安が出る", body: "お客さんのアプリに、受け取れる目安の時間が出る。店頭で長く待たせずにすむ" },
            { title: "店頭で渡す", body: "できあがったら来たお客さんに渡す。配達パートナーは来ない" },
          ],
          note: "お持ち帰りを始めるときは、サポートか担当マネージャーに相談すると公式にある",
          sourceIds: ["ue-pickup", "ue-dp"],
        },
        {
          type: "steps",
          title: "売上の受け取り（毎週）",
          steps: [
            { title: "1週間をしめる", body: "月曜0時から次の月曜0時までの注文が1回分", days: "毎週" },
            { title: "月曜に振込の手続き", body: "月曜に振込の処理が始まる。銀行の処理にふつう1〜2日かかる", days: "1〜2日" },
            { title: "口座を変えたとき", body: "口座を新しく登録・変えた直後は、入金まで1週間ほど余分にかかることがある", days: "約1週間" },
          ],
          sourceIds: ["ue-faq"],
        },
        {
          type: "note",
          tone: "info",
          body: "配達エリアはお店ごとに違い、料理の種類・場所・距離・予想の配達時間などから自動で決まり、時間によって動く。配達時間は配達パートナーの数で変わり、約束はされていない。",
          sourceIds: ["ue-dp", "ue-faq"],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "ue-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用の一覧",
      shortLabel: "費用の一覧",
      conclusion: "手数料は届け方で35%・15%・12%。初回の登録手数料は金額が公式に書かれていないので、申込のときに確かめる",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "届け方ごとの手数料（Uber Eats に掲載）",
          columns: ["項目", "Uber の配達パートナー", "セルフ配達", "お持ち帰り"],
          rows: [
            { head: "手数料", cells: ["35%", "15%", "12%"] },
            { head: "だれが届ける", cells: ["Uber の配達パートナー", "お店のスタッフ", { text: "お客さんが取りに来る", tone: "muted" }] },
            { head: "バーチャルレストラン", cells: ["使える（同じ手数料）", "使える", { text: "使えない", tone: "muted" }] },
            { head: "手数料の計算の基準", cells: [{ text: "注文額に一定の割合をかける（税込・税抜は公式に記載なし）", tone: "check" }, { text: "同じく注文額にかける（税込・税抜は公式に記載なし）", tone: "check" }, { text: "同じく注文額にかける（税込・税抜は公式に記載なし）", tone: "check" }] },
            { head: "使えるか", cells: ["配達エリアの中", { text: "市ごとに違う（公式。お店の市で使えるかは申込で確かめる）", tone: "check" }, "サポートか担当のアカウントマネージャーに頼んで始める。値段は管理画面のメニューで「お持ち帰り」価格を店頭と同じに設定"] },
          ],
          highlightCol: 1,
          checked: [{ label: "Uber Eats", date: D }, { label: "Uber Eats 公式ブログ", date: PR }],
          sourceIds: ["ue-price", "ue-signup", "ue-dp", "ue-pickup-price"],
          latestNotice: true,
          notes: ["表の料金プランは日本国内だけのもの（公式の注記）", "どのプランにも、配達・お持ち帰りの運営、注文の管理と追跡、決済の処理、分析データ、24時間のサポートが入っている"],
        },
        {
          type: "table",
          title: "手数料のほかにかかるもの",
          columns: ["項目", "中身", "金額"],
          rows: [
            { head: "初回の登録手数料", cells: ["導入キット・タブレット・お店用のソフト・プロの写真撮影の料金", { text: "公式に金額の記載なし（要確認）", tone: "check" }] },
            { head: "月額の固定費", cells: ["公式の価格のページに記載なし", { text: "要確認（公式に記載なし）", tone: "check" }] },
            { head: "広告・割引", cells: ["使うかはお店が選ぶ（マーケティングマネージャー）", { text: "使った分（金額のしくみは公式の価格のページに記載なし）", tone: "check" }] },
            { head: "Uber Direct（自社の注文の配達だけ頼む）", cells: ["仲介の手数料・初期費用・月額の最低料金なし。距離などで決まる配達料", "1回690円から"] },
          ],
          checked: [{ label: "Uber Eats", date: D }],
          sourceIds: ["ue-signup", "ue-price", "ue-direct", "ue-dp"],
          latestNotice: true,
          notes: ["Uber Direct の配達料は、注文の種類・距離・届ける早さ・つなぎ方・地域で上下する"],
        },
        {
          type: "note",
          tone: "warning",
          body: "手数料を「売上の何円」と言うときは、税込・税抜どちらにかかるかを公式（または申込の画面）で確かめてから。ここが分からないうちは、率だけを伝える。",
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "ue-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・出店の条件",
      shortLabel: "向いているお店",
      conclusion: "配達エリアの中で、席を増やさずに売上を足したいお店に向く。届け方を選べるので、人手に合わせられる",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "store", title: "満席で売上が頭打ち", body: "席を増やさずに、店の外へ売る道を足せる" },
            { icon: "bike", title: "配達する人がいない", body: "Uber の配達パートナーが取りに来る" },
            { icon: "users", title: "配れるスタッフがいる", body: "セルフ配達なら手数料は15%" },
            { icon: "clock", title: "レジ待ちを減らしたい", body: "お持ち帰りは先に注文・支払いがすむ。手数料は12%" },
            { icon: "megaphone", title: "新しいお客さんを増やしたい", body: "最初の2週間は「新規登録店」としてトップに出る" },
            { icon: "chart", title: "数字を見て工夫したい", body: "売れ筋・時間帯をデータで見て、メニューや営業時間を変えられる" },
          ],
          // 新規登録店の掲載はよくある質問より
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "map", title: "配達エリアの外・配達パートナーが少ない所", body: "配達時間は配達パートナーの数で変わり、約束されていない" },
            { icon: "yen", title: "利益がとても薄い", body: "配達パートナーを使うと手数料35%。値付けを考えないと残らない" },
            { icon: "clock", title: "ピークに厨房の余裕がない", body: "店内と注文が重なると遅れやすい" },
            { icon: "menu", title: "写真やメニューを用意できない", body: "メニュー（カタログ）を出すことが申込の条件に入っている" },
          ],
        },
        {
          type: "points",
          title: "申込で確かめられること（公式のよくある質問より）",
          items: [
            "お店が対象のエリアの中にあること",
            "営業許可があること（お店のある地域の許可・決まりを先に満たす）",
            "まだ Uber Eats に登録していないお店であること",
            "申込にメニューやカタログが入っていること",
            "申し込んでも、必ず提携できるとは限らない",
          ],
          sourceIds: ["ue-faq", "ue-dp"],
        },
        {
          type: "points",
          title: "目立ちやすくするには（公式より）",
          items: [
            "正確で、写真のそろったメニューにする",
            "営業時間を守り、遅れや品切れを減らして安定して運営する",
            "よい評価を重ねると「Eats 厳選」のお店として目立ちやすくなる",
            "スポンサー広告・アプリの中の割引・相手をしぼった広告も使える",
          ],
          sourceIds: ["ue-rest", "ue-faq"],
        },
      ],
    },

    // ===== 5 お店：申込から開始まで =====
    {
      id: "ue-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "登録→届け方を選ぶ→メニューを出す、の3つ。店舗の数によっては登録から数日で注文を受け始められる",
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "登録", body: "公式の「利用を開始する」で店名か住所を入れて進む。事業名・所在地・許可証・見込みの注文数などを入れる", who: "お店", days: "公式に記載なし" },
            { title: "Uber が確かめる", body: "Uber がアカウントを確かめて設定する。すべての申込が通るわけではない", who: "Uber", days: "公式に記載なし" },
            { title: "届け方を選ぶ", body: "Uber の配達パートナーか、自分のお店で配るかを選ぶ。お持ち帰りはサポートか担当に相談", who: "お店", days: "—" },
            { title: "メニューを出して開始", body: "メニュー・営業時間・選べる中身・値段を入れ、タブレットで注文を受け始める", who: "お店", days: "店舗数により数日" },
          ],
          note: "「店舗の数によっては、登録から数日で注文を受け始められる」と公式にある。日数の約束はしない",
          sourceIds: ["ue-dp", "ue-signup", "ue-rest"],
        },
        {
          type: "points",
          title: "準備するもの",
          items: [
            "お店の名前・住所などの基本の情報",
            "営業許可（お店のある地域の許可）",
            "メニュー（カタログ）：商品名・値段・写真・選べる中身",
            "営業時間",
            "売上を受け取る銀行口座",
            "注文を受けるタブレットと、通信・電源（音量を上げ、ずっとつないでおく）",
          ],
          sourceIds: ["ue-dp", "ue-faq", "ue-rest"],
        },
        {
          type: "note",
          tone: "info",
          body: "申込を途中でやめたときは、公式ページの「申請を続ける」から続きを入れられる。",
          sourceIds: ["ue-top", "ue-signup"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "ue-plans",
      audience: "both",
      kind: "plan_compare",
      title: "届け方と費用を比べる",
      shortLabel: "届け方・費用の比較",
      conclusion: "配る人がいなければ配達パートナー、いればセルフ配達。お持ち帰りは店頭での受け取りを増やしたい店に",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "3つの届け方の違い",
          columns: ["項目", "Uber の配達パートナー", "セルフ配達", "お持ち帰り"],
          rows: [
            { head: "手数料", cells: ["35%", "15%", "12%"] },
            { head: "お店の手間", cells: ["作って渡すだけ", "作って届ける（人・乗り物が要る）", "作って店頭で渡す"] },
            { head: "向いているお店", cells: ["配る人がいない", "配れるスタッフがいる", "店の近くのお客さん・テイクアウトの多い店"] },
            { head: "お客さんの配達手数料・サービス料", cells: [{ text: "かかる場合あり", tone: "check" }, { text: "かかる場合あり", tone: "check" }, { text: "かからない", tone: "good" }] },
            { head: "注意", cells: ["配達時間は約束されない", "市ごとに使えるか違う", "バーチャルレストランは不可"] },
          ],
          checked: [{ label: "Uber Eats", date: D }],
          sourceIds: ["ue-price", "ue-dp", "ue-pickup", "ue-signup"],
          latestNotice: true,
        },
        {
          type: "table",
          title: "Uber Eats に掲載と Uber Direct",
          lead: "Uber Direct は、お店のホームページ・アプリ・電話で受けた注文を Uber の配達パートナーに届けてもらうしくみ",
          columns: ["項目", "Uber Eats に掲載", "Uber Direct"],
          rows: [
            { head: "注文の入口", cells: ["Uber Eats アプリ・Uber アプリ", "お店のホームページ・アプリ・SNS・電話"] },
            { head: "料金", cells: ["注文ごとの手数料（35%・15%・12%）", "仲介の手数料なし。配達ごとの料金（1回690円から）"] },
            { head: "予約", cells: ["最大7日前まで", "最大30日先まで（地域の配達パートナーによる）"] },
            { head: "お客さんとの関係", cells: ["Uber Eats のお客さん", "お店のお客さんのまま"] },
            { head: "届ける範囲", cells: ["お店ごとに自動で決まる", "ふつう半径5km ほど（相談で長い距離も）"] },
          ],
          checked: [{ label: "Uber Eats", date: D }],
          sourceIds: ["ue-rest", "ue-direct", "ue-price"],
          latestNotice: true,
          notes: ["Uber Direct は地域によって使えない場合がある（公式のよくある質問）"],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "「お店と同じ価格」の取り組み",
              items: [
                "2026年3月20日に始まった、アプリの値段を店頭と同じにする取り組み",
                "一時的な割引ではなく、ずっと続ける形として案内されている",
                "対象のお店には「お店と同じ価格」の目印が出る",
                "お客さんには配達手数料・サービス料が別にかかる場合がある（Uber One の会員は特典で0円）",
                "加盟店の条件・手数料が変わるかは、公式の発表に書かれていない（要確認：公式に記載なし）",
              ],
              sourceIds: ["ue-isp", "ue-isp2"],
            },
          ],
          right: [
            {
              type: "points",
              title: "1店の例（公式ブログ・小雀屋さん）",
              items: [
                "ねらいは、まだ来たことのないお客さんに注文してもらうこと",
                "約2.5か月で、売上が約1.1倍・注文数が約1.5倍・新しいお客さんが約1.7倍",
                "利益の率は下がったが、人を増やさずに売上が増え、利益の額は上がったと話している",
                "工夫：Uber Eats 用の棚を置く・メニューをしぼる・担当者と月1回話す",
                "1店の例で、どのお店でも同じになるとは限らない",
              ],
              sourceIds: ["ue-case"],
            },
          ],
        },
      ],
    },

    // ===== 7 他のサービスとの比較（どちらにも） =====
    {
      id: "ue-compare",
      audience: "both",
      kind: "comparison",
      title: "他の出前サービスと比べる",
      shortLabel: "他社との比較",
      conclusion: "公式で確かめられたことだけを並べる。届け方の選びやすさとお持ち帰りの手数料が Uber Eats の特徴",
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "Uber Eats・出前館・Rocket Now",
          columns: ["項目", "Uber Eats", "出前館", "Rocket Now"],
          rows: [
            {
              head: "手数料（配達をまかせる）",
              cells: ["35%", "サービス10%＋配達代行25%（商品代金・税抜）＋決済〜3%", { text: "要確認（率は公式の発表に記載なし）", tone: "check" }],
            },
            {
              head: "手数料（自分で配る）",
              cells: ["15%（市ごとに使えるか違う）", "サービス10%（商品代金・税抜）＋決済〜3%", { text: "公式に記載なし", tone: "muted" }],
            },
            {
              head: "お持ち帰り",
              cells: ["12%", { text: "公式の料金のページに記載なし", tone: "muted" }, { text: "公式に記載なし", tone: "muted" }],
            },
            {
              head: "最初の費用",
              cells: [{ text: "初回の登録手数料あり（金額は公式に記載なし）", tone: "check" }, "初期制作費用0円（一部有料の場合あり）", "登録料・月額固定費なし（公式の発表）。初期費用0円（記録）"],
            },
            {
              head: "端末",
              cells: ["タブレット（登録手数料に含むと案内）", "iPad・Android（借りるなら月2,000円税抜）。スマホ不可", "タブレットのレンタル0円（記録）"],
            },
            {
              head: "売上の振込",
              cells: ["毎週（月曜〜月曜の分を月曜から手続き。銀行で1〜2日）", "毎月（利用料と相殺）", { text: "要確認（公式に記載なし）", tone: "check" }],
            },
            {
              head: "契約期間",
              cells: [{ text: "要確認（公式に記載なし）", tone: "check" }, "1年の自動更新・違約金なし", "長期契約不要・解約手数料なし（公式の発表）"],
            },
          ],
          highlightCol: 1,
          checked: [
            { label: "Uber Eats", date: D },
            { label: "出前館", date: DC },
            { label: "Rocket Now", date: RN },
            { label: "Rocket Now 公式の発表", date: PR },
          ],
          sourceIds: ["ue-price", "ue-signup", "ue-faq", "dc-cost", "dc-faq", "rn-top", "rn-pr-bk"],
          latestNotice: true,
          notes: [
            "出前館の決済手数料はキャッシュレス決済のときだけ",
            "Rocket Now の書類・端末は、このアプリに記録した確認内容（2026-11-29）。登録料・月額固定費・解約手数料なしは運営会社の公式の発表（2025-06-30、2026-12-15 確認）",
            "Uber Eats の手数料は、税込・税抜どちらにかかるかが公式ページに書かれていない",
          ],
        },
        {
          type: "cards",
          title: "比べるときの見どころ",
          items: [
            { icon: "bike", title: "届け方を選べるか", body: "Uber Eats は配達パートナー・セルフ配達・お持ち帰りの3つ。出前館は配達代行か自社配達の2つ（併用は原則不可）", sourceIds: ["ue-price", "dc-faq"] },
            { icon: "yen", title: "お金の入り方", body: "Uber Eats は毎週振込。出前館は毎月、利用料と相殺して振込", sourceIds: ["ue-faq", "dc-cost"] },
            { icon: "tablet", title: "端末", body: "どれもタブレットで受ける。出前館は他社と同じ端末での併用を遠慮と案内", sourceIds: ["ue-dp", "dc-faq"] },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どこが安いか」ではなく、お店の人手（配れるか）・お客さんの層・お金の入り方の違いで話す。すでに他社に入っているお店には「入口を増やす」話にする。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "ue-strengths",
      audience: "both",
      kind: "strengths",
      title: "Uber Eats の強み",
      shortLabel: "強み",
      conclusion: "届け方を3つから選べ、毎週お金が入り、全国で名前が知られている",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "届け方を3つから選べる",
              why: "配る人がいなければ配達パートナー（35%）、配れればセルフ配達（15%）、店頭で渡すならお持ち帰り（12%）。人手に合わせて手数料が変わる",
              pitch: "「配達の人がいなくても始められますし、自分で配れるなら手数料はぐっと下がります」",
              evidence: "価格設定のページ（Uber 配達パートナー35%・セルフ配達15%・お持ち帰り12%）",
              sourceIds: ["ue-price"],
            },
            {
              what: "売上が毎週入る",
              why: "月曜から月曜までの分が、毎週銀行口座に振り込まれる。月に1回より、お金の回りが見えやすい",
              pitch: "「売上は毎週振り込まれるので、仕入れの支払いにも回しやすいです」",
              evidence: "よくある質問（毎週・月曜に振込の処理、銀行の処理に1〜2日）",
              sourceIds: ["ue-faq"],
            },
            {
              what: "全国で使え、加盟店が多い",
              why: "2021年9月から47都道府県で出していて、加盟店は12万、配達パートナーは全国10万人",
              pitch: "「全国で使われているアプリなので、名前を知っているお客さんが多いです」",
              evidence: "Uber Japan ニュースルーム（2025年3月・2026年の発表）",
              sourceIds: ["ue-area", "ue-isp"],
            },
            {
              what: "始めたばかりでも見つけてもらいやすい",
              why: "登録してから最初の2週間は「新規登録店」としてトップページに出る。Uber も新しいお客さんを集める広告を続けている",
              pitch: "「最初の2週間はアプリのトップに新しいお店として出ます」",
              evidence: "加盟店向けよくある質問",
              sourceIds: ["ue-faq"],
            },
            {
              what: "数字と道具がそろっている",
              why: "マネージャーで売上・お客さんのデータを見て、メニュー・営業時間・割引を変えられる。レジとのつなぎこみや24時間のサポートもある",
              pitch: "「よく売れる時間や商品が数字で見えるので、メニューの見直しに使えます」",
              evidence: "掲載のページ・価格設定のページ（全プラン共通の中身）",
              sourceIds: ["ue-dp", "ue-price"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "ue-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "人手と客層を先に聞き、届け方を決めてから手数料の表を見せる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "出前・テイクアウトをしているかを聞き、話してよいかの許可をもらう", say: "「出前やテイクアウトってされてますか？席を増やさずに売上を足すお話を3分だけさせてください」" },
            { title: "悩みを聞く", body: "満席で断っていないか、レジ待ち、配る人がいるか、他社に入っているか", say: "「お昼にレジが混んで、お待たせすることはありますか？」" },
            { title: "届け方を決める", body: "配る人がいなければ配達パートナー、いればセルフ配達、テイクアウトが多ければお持ち帰り", say: "「配達の人がいなければ Uber の配達パートナーが取りに来ます」" },
            { title: "費用の説明", body: "手数料の表を見せ、登録手数料の金額と計算の基準は確かめてから伝えると言う", say: "「手数料は届け方で変わります。こちらの表で全部お見せしますね」" },
            { title: "申込", body: "エリア・営業許可・メニューを一緒に確かめ、その場で登録へ", say: "「営業許可とメニューがあれば、今日このまま登録を進められます」" },
          ],
        },
        {
          type: "points",
          title: "聞いておくこと",
          items: [
            "1日の注文の見込み（登録で聞かれる）",
            "ピークの時間と、厨房の余裕",
            "配れるスタッフ・乗り物がいるか",
            "すでに入っている出前サービスと、その端末の置き場所",
            "テイクアウトの多さ（お持ち帰りの提案に使う）",
            "使っているレジ（つなぎこみに対応しているかは公式の一覧で確かめる）",
          ],
          sourceIds: ["ue-dp", "ue-faq"],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "ue-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "短く、お店の言葉で。率は公式の表を見せながら言い、金額にするときは基準を確かめてから",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "忙しそうなとき", line: "「お忙しいところすみません。資料だけ置いて、空いている時間にまた伺います」", point: "ピークの時間は避けて出直す" },
            { scene: "出前館にもう入っている", line: "「入口が増える形です。Uber Eats を使うお客さんにも届けられます」", point: "客層の違いは「〜と言われています」と決めつけずに" },
            { scene: "手数料を聞かれた", line: "「配達をまかせると35%、ご自分で配ると15%、お持ち帰りなら12%です」", point: "表を見せ、最新は公式でと添える" },
            { scene: "配る人がいない", line: "「Uber の配達パートナーが取りに来ますので、作って渡すだけです」", point: "配達時間の約束はしない" },
            { scene: "テイクアウトが多い", line: "「お持ち帰りなら、先に注文と支払いがすんでいるのでレジ待ちが減ります」", point: "お客さんの配達手数料・サービス料がかからない点も言える" },
            { scene: "お金の回りを気にしている", line: "「売上は毎週振り込まれます」", point: "口座を変えた直後は1週間ほど遅れることがある" },
            { scene: "締め", line: "「営業許可とメニューがあれば始められます。今日そろうものから確かめましょう」", point: "必ず提携できるとは言わない" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "ue-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式の事実で返す。分からないことはその場で約束しない",
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "手数料35%は高すぎます。",
              answer: "35%は Uber の配達パートナーに届けてもらう場合です。ご自分で配れるならセルフ配達で15%、お持ち帰りなら12%です。届け方を選んで、手元にいくら残るかで考えましょう。",
              check: "「安い」とは言わない。セルフ配達が市で使えるか",
              sourceIds: ["ue-price"],
            },
            {
              say: "最初にお金がかかるんでしょう？",
              answer: "初回の登録手数料があり、タブレット・導入キット・写真撮影などの料金と案内されています。金額は公式ページに書かれていないので、申込の前に確かめてお伝えします。",
              check: "金額をその場で言わない",
              sourceIds: ["ue-signup"],
            },
            {
              say: "もう出前館に入っているので。",
              answer: "やめる必要はなく、入口が増える形です。Uber Eats のアプリから注文するお客さんにも届けられます。",
              check: "端末の置き場所と、ピークに回せるか",
              sourceIds: ["ue-dp"],
            },
            {
              say: "配達が遅れたら、お店の評判が下がりそう。",
              answer: "配達時間は配達パートナーの数で変わり、約束はされていません。ピークは受付を調整し、メニューをしぼって作る時間を短くするお店もあります。",
              check: "厨房の余裕。メニューをしぼれるか",
              sourceIds: ["ue-faq", "ue-case"],
            },
            {
              say: "うちは住宅街なので、配達が来ないのでは？",
              answer: "配達エリアはお店ごとに自動で決まり、時間によって動きます。まずお店が対象のエリアに入っているかを確かめましょう。",
              check: "申込でエリアを確かめる",
              sourceIds: ["ue-dp", "ue-faq"],
            },
            {
              say: "準備する時間がありません。",
              answer: "店名か住所を入れて登録を始め、途中でやめても「申請を続ける」から続けられます。店舗の数によっては登録から数日で始められます。",
              check: "メニューと写真がそろっているか",
              sourceIds: ["ue-signup", "ue-top"],
            },
            {
              say: "売上が入るのが遅いと困る。",
              answer: "売上は毎週、月曜から月曜までの分が振り込まれます。月曜に手続きが始まり、銀行の処理にふつう1〜2日です。",
              check: "口座を変えた直後は約1週間遅れることがある",
              sourceIds: ["ue-faq"],
            },
            {
              say: "途中でやめたら違約金がかかりますか？",
              answer: "契約期間や解約の条件は公式ページに書かれていないので、確かめてからお返事します。",
              check: "その場で「違約金なし」と言わない",
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "ue-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "根拠のない言い切りと、条件を落とした説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「一番安い」「必ず売上が上がる」", why: "根拠がなく、公式にも書かれていない", instead: "「届け方を選べる」「毎週振り込まれる」と事実で話す" },
            { text: "「手数料は15%です」とだけ言う", why: "15%はセルフ配達のとき。配達パートナーなら35%", instead: "3つの率を表でそろえて見せる" },
            { text: "「最初の費用は0円です」", why: "初回の登録手数料があると公式にある（金額は公式に記載なし）", instead: "「登録手数料の金額は確かめてお伝えします」" },
            { text: "「30分で届きます」など配達時間を約束する", why: "配達時間は配達パートナーの数で変わり、約束されていない", instead: "「エリアと時間帯で変わります」" },
            { text: "「申し込めば必ず出店できます」", why: "すべての申込が通るわけではないと公式にある", instead: "「エリアと許可を確かめて、申し込みます」" },
            { text: "「お店と同じ価格にすれば注文が増えます」と言い切る", why: "公式ブログの例は1店の結果", instead: "「こういう例があります」と出典をつけて伝える" },
            { text: "他社の契約書や手数料率を見せるよう迫る", why: "お店の取引の中身を無理に聞き出さない", instead: "お店が話してくれた範囲で比べる" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "ue-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "エリア・許可・メニュー・届け方を、行く前と商談中に確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "申込で見られること",
              items: [
                "お店が対象のエリアに入っているか",
                "営業許可があるか（地域の決まりを満たしているか）",
                "まだ Uber Eats に登録していないお店か（前の持ち主が登録していないか）",
                "メニュー（商品名・値段・写真）を出せるか",
              ],
            },
            {
              title: "届け方を決める",
              items: [
                "配れるスタッフ・乗り物がいるか（セルフ配達）",
                "セルフ配達がその市で使えるか",
                "テイクアウトが多いか（お持ち帰り）",
                "バーチャルレストランならお持ち帰りは使えない",
              ],
            },
            {
              title: "お店の準備",
              items: [
                "タブレットの置き場所・電源・通信（音量を上げ、ずっとつないでおく）",
                "使っているレジとつなげるか（対応の一覧で確かめる）",
                "ピークに厨房の余裕があるか、メニューをしぼれるか",
                "配達パートナーに渡す棚や場所を決められるか",
                "売上を受け取る銀行口座",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["手数料の率（35%・15%・12%）", "初回の登録手数料の金額", "手数料が税込・税抜どちらにかかるか", "契約期間・解約の条件"],
            },
          ],
        },
      ],
    },
  ],
};

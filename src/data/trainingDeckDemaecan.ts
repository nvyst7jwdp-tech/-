// 出前館（prod-1-1）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 数字はすべて出前館の公式ページ（出店のご案内）で 2026-12-13 に確かめたもの。
// 2026-12-15 に出前館の公式ページ（トップ・出店費用・よくある質問・出店の流れ）を見直した。
// Uber Eats は Uber Eats の公式（2026-12-14 確認）、Rocket Now はこのアプリに記録してある 2026-11-29 の確認内容と
// 運営会社の公式の発表（PR TIMES、2026-12-15 確認）を使い、分からないものは「要確認」。
import type { TrainingDeck } from "./trainingDeckTypes";

const D = "2026-12-13";
const OTHER = "2026-11-29";
const PR = "2026-12-15";
// 2026-12-20：公式ページの図（加盟店の数は2022年まで）より新しい、決算説明の資料（2026年10月15日）の数字を足した。
const IR = "2026-12-20";

export const DEMAECAN_DECK: TrainingDeck = {
  productId: "prod-1-1",
  sources: [
    { id: "dc-top", label: "出前館 出店のご案内（公式）", url: "https://service.demae-can.co.jp/restaurant/", checkedDate: D },
    { id: "dc-cost", label: "出前館 出店費用（公式）", url: "https://service.demae-can.co.jp/restaurant/cost/", checkedDate: D },
    { id: "dc-adv", label: "出前館 当社の強み（公式）", url: "https://service.demae-can.co.jp/restaurant/advantage/", checkedDate: D },
    { id: "dc-plan", label: "出前館 選べる配達プラン（公式）", url: "https://service.demae-can.co.jp/restaurant/advantage/plan/", checkedDate: D },
    { id: "dc-ir", label: "出前館 2026年8月期 通期 決算説明会資料（2026年10月15日。公式のIR資料）", url: "https://corporate.demae-can.co.jp/ir_information/library/doc01.html", checkedDate: IR },
    { id: "dc-merit", label: "出前館 フードデリバリーのメリット（公式）", url: "https://service.demae-can.co.jp/restaurant/merit/", checkedDate: D },
    { id: "dc-start", label: "出前館 出店の流れ（公式）", url: "https://service.demae-can.co.jp/restaurant/start-guide/", checkedDate: D },
    { id: "dc-faq", label: "出前館 よくある質問（公式）", url: "https://service.demae-can.co.jp/restaurant/faq/", checkedDate: D },
    { id: "ue-top", label: "Uber Eats 加盟店向けページ（公式）", url: "https://merchants.ubereats.com/jp/ja/", checkedDate: OTHER },
    { id: "ue-price", label: "Uber Eats 価格設定（公式）", url: "https://merchants.ubereats.com/jp/ja/pricing/", checkedDate: "2026-12-14" },
    { id: "rn-top", label: "Rocket Now 加盟店向けページ（公式）", url: "https://www.rocketnow.co.jp/merchant/", checkedDate: OTHER },
    { id: "dc-top2", label: "出前館 出店のご案内・「お店価格での出店」キャンペーン（公式）", url: "https://service.demae-can.co.jp/restaurant/", checkedDate: PR },
    { id: "dc-faq2", label: "出前館 よくある質問（公式・見直し）", url: "https://service.demae-can.co.jp/restaurant/faq/", checkedDate: PR },
    { id: "ue-signup", label: "Uber Eats 利用を開始する・よくある質問（公式）", url: "https://merchants.ubereats.com/jp/ja/s/signup/", checkedDate: "2026-12-14" },
    { id: "rn-pr-bk", label: "CP One Japan 公式発表 バーガーキングと提携・登録料などが無料（2025-06-30・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000002.000161570.html", checkedDate: PR },
    { id: "rn-pr-area", label: "CP One Japan 公式発表 46都道府県・420都市に拡大（2026-08-07・PR TIMES）", url: "https://prtimes.jp/main/html/rd/p/000000029.000161570.html", checkedDate: PR },
  ],
  summary: [
    "初期費用・月額運営費用は==0円==。かかるのは注文の分の手数料と、借りるならタブレット代。",
    "配達は「配達代行」か「自社配達」を選ぶ。手数料と向いているお店が違う。",
    "数字は商談の前に==公式ページで最新==を確かめ、分からないことは「確認してお返事します」。",
  ],
  toConfirm: [
    "申込から使い始めるまでの日数（2026-12-15 に見直しても公式ページに書かれていない）",
    "キャンペーン中の決済手数料の扱い（公式のキャンペーンの表に決済手数料の行がない）。キャンペーンは 2026-12-15 も公式ページに出ているが、予告なく終わる場合がある",
    "配達代行の営業時間・受付時間（公式に「出店エリアによって異なる。営業担当者に確認」とある）",
    "Uber Eats の契約期間・初回の登録手数料の金額・手数料が税込か税抜か（Uber Eats の公式に書かれていない）、Rocket Now の手数料の率（運営会社の公式の発表にも書かれていない）",
  ],
  checklist: [
    { id: "overview", label: "出前館を「初期・月額0円、注文の分だけ手数料」と一言で言える", chapterId: "dc-overview" },
    { id: "fit", label: "お店が配達代行・自社配達のどちらに向くかを確かめた", chapterId: "dc-fit" },
    { id: "price", label: "費用の一覧と、キャンペーンの条件・期間を説明できる", chapterId: "dc-cost" },
    { id: "flow", label: "申込の3つの手順と、準備する書類を案内した", chapterId: "dc-apply" },
    { id: "cautions", label: "言ってはいけないこと（一番安い・必ず売れる など）を避けた", chapterId: "dc-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "dc-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "dc-overview",
      audience: "both",
      kind: "overview",
      title: "出前館をひと目で",
      shortLabel: "概要",
      conclusion: "初期費用・月額運営費用0円で始められ、注文が入った分だけ手数料がかかる出前のサービス",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["overview"] },
      blocks: [
        {
          type: "kpis",
          items: [
            { value: "0", unit: "円", label: "初期制作費用・月額運営費用", note: "基本料金は一部有料の場合あり", sourceIds: ["dc-cost"] },
            { value: "11万", unit: "店舗以上", label: "加盟店の数", note: "2022年12月末時点", sourceIds: ["dc-adv"] },
            { value: "1", unit: "年", label: "契約は自動更新・違約金なし", note: "更新費・更新手続きもなし", sourceIds: ["dc-faq"] },
          ],
        },
        {
          type: "bars",
          title: "3か月の間に1回以上注文した利用者の数",
          unit: "万人",
          items: [
            { label: "2025年6〜8月", value: 264 },
            { label: "2025年9〜11月", value: 248 },
            { label: "2025年12月〜2026年2月", value: 245 },
            { label: "2026年3〜5月", value: 283 },
            { label: "2026年6〜8月", value: 272 },
          ],
          sourceIds: ["dc-ir"],
          notes: [
            "出前館の決算説明の資料（2026年10月15日）の「四半期アクティブユーザー数」。出前館の年度は9月から8月",
            "同じ資料で、2026年6〜8月の注文の数は1,605万件（前の年の同じ時期の108%）",
          ],
        },
        {
          type: "split",
          left: [
            {
              type: "points",
              title: "どんなサービス？",
              items: [
                "お客さんがアプリやサイトで注文し、お店の料理を届ける出前のサービス",
                "注文はお店のタブレットに届く（iPad・Android。手元になければ借りられる）",
                "配達は、出前館の配達員に任せる「配達代行」か、お店のスタッフが配る「自社配達」を選ぶ",
                "売上は毎月、出前館の利用料と相殺して振り込まれる",
              ],
              sourceIds: ["dc-top", "dc-plan", "dc-cost"],
            },
          ],
          right: [
            {
              type: "bars",
              title: "フードデリバリーの市場規模",
              unit: "億円",
              items: [
                { label: "2019年", value: 1700 },
                { label: "2022年", value: 3300 },
                { label: "2025年", value: 4100, estimate: true, sub: "見込み" },
              ],
              sourceIds: ["dc-merit"],
              notes: ["2025年は見込み。もとになった調査の名前は公式ページに書かれていない"],
            },
          ],
        },
      ],
    },

    // ===== 2 お店：注文から売上まで =====
    {
      id: "dc-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "注文が入ってから、売上を受け取るまで",
      shortLabel: "注文〜売上",
      conclusion: "注文はタブレットに届き、作って渡すだけ。売上は毎月、利用料と相殺して振り込まれる",
      blocks: [
        {
          type: "stepsPair",
          left: {
            title: "配達代行（出前館の配達員が配る）",
            steps: [
              "注文がタブレットに届く",
              "調理にかかる時間を選ぶ",
              "受け取りの時間までに用意する",
              "配達員が着く5〜10分前に知らせが届く",
              "配達員に渡して終わり",
            ],
          },
          right: {
            title: "自社配達（お店のスタッフが配る）",
            steps: [
              "注文がタブレットに届く",
              "お届けの時間を決める",
              "配達するスタッフのスマホに注文が届く（プリンタで印刷もできる）",
              "スタッフがお客さんに届ける",
            ],
          },
          sourceIds: ["dc-start"],
        },
        {
          type: "steps",
          title: "売上の受け取り（毎月）",
          steps: [
            { title: "利用料と売上を比べる", body: "その月の出前館の利用料と売上を相殺して、支払う金額を決める" },
            { title: "差額が振り込まれる", body: "振込手数料はお店の負担（三井住友銀行なら0円）" },
            { title: "相殺しきれない月", body: "利用料のほうが多い月は、差額をお店が出前館に払う" },
          ],
          sourceIds: ["dc-cost"],
        },
      ],
    },

    // ===== 3 お店：費用の一覧 =====
    {
      id: "dc-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用の一覧",
      shortLabel: "費用の一覧",
      conclusion: "決まってかかるのは、タブレットを借りるときの月2,000円（税抜）だけ。あとは注文の分だけ",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "費用の一覧（通常の出店）",
          columns: ["項目", "配達代行", "自社配達"],
          rows: [
            { head: "初期制作費用", cells: [{ text: "0円", tone: "good" }, { text: "0円", tone: "good" }] },
            { head: "月額運営費用", cells: [{ text: "0円", tone: "good" }, { text: "0円", tone: "good" }] },
            { head: "サービス手数料", cells: ["商品代金（税抜）の10%", "商品代金（税抜）の10%"] },
            { head: "配達代行手数料", cells: ["商品代金（税抜）の25%", { text: "なし", tone: "muted" }] },
            { head: "決済手数料", cells: ["注文金額（税込）の〜3%（キャッシュレスのときだけ）", "注文金額（税込）の〜3%（キャッシュレスのときだけ）"] },
            { head: "タブレット", cells: ["手持ちの iPad・Android なら0円／借りるなら月2,000円（税抜）", "手持ちの iPad・Android なら0円／借りるなら月2,000円（税抜）"] },
            { head: "振込手数料", cells: ["お店の負担（三井住友銀行なら0円）", "お店の負担（三井住友銀行なら0円）"] },
            { head: "解約", cells: [{ text: "費用なし", tone: "good" }, { text: "費用なし", tone: "good" }] },
          ],
          highlightCol: 1,
          checked: [{ label: "出前館", date: D }],
          sourceIds: ["dc-cost", "dc-faq", "dc-start"],
          latestNotice: true,
          notes: ["初期制作費用・月額運営費用は「一部有料となる場合あり」と公式に書かれている", "配達する人の人件費（自社配達）は含まない"],
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "dc-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "向いているお店・出店の条件",
      shortLabel: "向いているお店",
      conclusion: "席を増やさずに売上を足したいお店に向く。出店には決まった条件がある",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "store", title: "満席で売上が頭打ち", body: "席を増やさずに、店の外へ売る道を足せる" },
            { icon: "bike", title: "配達する人がいない", body: "配達代行なら、出前館の配達員が配る" },
            { icon: "moon", title: "夜・雨の日を伸ばしたい", body: "家で食べたいお客さんの注文を受けられる" },
            { icon: "yen", title: "固定費をかけたくない", body: "初期・月額0円。注文の分だけ手数料" },
          ],
        },
        {
          type: "cards",
          title: "合わないかもしれないお店",
          tone: "caution",
          items: [
            { icon: "clock", title: "ピークに厨房の余裕がない", body: "店内と出前が重なり、遅れが出やすい" },
            { icon: "tablet", title: "端末をほかと兼用したい", body: "スマホは使えず、他サービスと同じ端末での併用は遠慮と公式にある" },
            { icon: "map", title: "移動販売の店", body: "いろいろな場所へ移動する店は出店できない" },
          ],
        },
        {
          type: "points",
          title: "出店の条件（よくある質問より）",
          items: [
            "営業許可証があること（オープン前で書類がない場合は原則申し込めない）",
            "メニューはドリンクを除いて10品以上を、写真つきで出すのが目安（専門店は相談）",
            "自社配達は、9時〜26時のうち5時間以上は注文を受けること",
            "配達代行の受け取り場所は、営業許可証の住所と同じであること",
            "配達代行と自社配達の併用は原則できない",
          ],
          sourceIds: ["dc-faq"],
        },
      ],
    },

    // ===== 5 お店：申込から開始まで =====
    {
      id: "dc-apply",
      audience: "store",
      kind: "flow",
      title: "申込から使い始めるまで",
      shortLabel: "申込〜開始",
      conclusion: "3つの手順で始められる。かかる日数は公式に書かれていないので、申込のときに確かめる",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["flow"] },
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "申込・掲載情報の入力", body: "フォームから申し込み（1分ほど）、掲載する情報を入れて電子契約", who: "お店", days: "公式に記載なし" },
            { title: "タブレットの準備", body: "iPad・Android が使える（使えるOSは出店時に確認）。なければ借りる", who: "お店", days: "公式に記載なし" },
            { title: "お店のページを確かめる", body: "メールで届く案内から、お店のページを確かめて公開", who: "お店", days: "公式に記載なし" },
            { title: "オープン後のフォロー", body: "オープンから2週間ほどで、出前館のサポートから電話がある", who: "出前館", days: "2週間ほど" },
          ],
          note: "申込から使い始めるまでの日数は、公式ページに書かれていない（要確認：公式に記載なし。2026-12-15 見直し）。あとから配達のしかたを切り替えるときは、手続きと設定に1〜2週間ほどと公式にある",
          sourceIds: ["dc-start", "dc-faq2"],
        },
        {
          type: "points",
          title: "準備するもの",
          items: [
            "店舗の基本情報",
            "店舗のロゴ画像",
            "メニュー表・メニューの画像",
            "営業許可証",
            "配達エリア（自社配達のときだけ）",
            "酒類販売業免許（お酒を出すときだけ）",
          ],
          sourceIds: ["dc-start"],
        },
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "dc-plans",
      audience: "both",
      kind: "plan_compare",
      title: "プランと費用を比べる",
      shortLabel: "プラン・費用の比較",
      conclusion: "配る人がいなければ配達代行、自店で配れるなら自社配達。条件に合えば最初の3か月はキャンペーン",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        {
          type: "table",
          title: "配達代行と自社配達",
          columns: ["項目", "配達代行", "自社配達"],
          rows: [
            { head: "手数料", cells: ["サービス10%＋配達代行25%＋決済〜3%", "サービス10%＋決済〜3%"] },
            { head: "配達する人", cells: ["出前館の配達員（登録のときに研修・テストあり）", "お店のスタッフ"] },
            { head: "向いているお店", cells: ["配達する人・バイクがないお店", "配達できるスタッフがいるお店"] },
            { head: "受付の時間", cells: [{ text: "出店エリアで違う（公式：営業担当者に確認）", tone: "check" }, "9時〜26時のうち5時間以上"] },
            { head: "あとから切り替え", cells: ["できる（手続き・設定に1〜2週間ほど）", "できる（手続き・設定に1〜2週間ほど）"] },
          ],
          checked: [{ label: "出前館", date: D }],
          sourceIds: ["dc-cost", "dc-plan", "dc-adv", "dc-faq"],
          latestNotice: true,
          notes: ["決済手数料はキャッシュレス決済のときだけ。率は商品代金（税抜）または注文金額（税込）にかかる"],
        },
        {
          type: "table",
          title: "通常の出店と「お店価格での出店」キャンペーン",
          lead: "キャンペーンは条件つき。予告なく終わる場合がある",
          columns: ["項目", "通常の出店", "キャンペーン中"],
          rows: [
            { head: "期間", cells: ["ずっと", "出店から3か月間"] },
            { head: "条件", cells: [{ text: "なし", tone: "muted" }, "初めての出店・全メニューを店頭と同じ価格・配達代行を使う（バーチャルレストランは除く）"] },
            { head: "加盟店手数料（サービス・配達代行）", cells: ["35%", { text: "0%", tone: "good" }] },
            { head: "成果報酬型の広告（追加の選択）", cells: ["10%〜", { text: "無料", tone: "good" }] },
            { head: "タブレットのレンタル", cells: ["月2,200円（税込）", { text: "無料", tone: "good" }] },
            { head: "決済手数料", cells: ["〜3%（キャッシュレスのとき）", { text: "公式のキャンペーンの表に記載なし（要確認）", tone: "check" }] },
            { head: "終わったあと", cells: [{ text: "—", tone: "muted" }, "左の通常の料金（切り替わる日は公式に記載なし。申込時に確かめる）"] },
          ],
          highlightCol: 2,
          checked: [{ label: "出前館", date: D }, { label: "出前館（キャンペーンの掲載を見直し）", date: PR }],
          sourceIds: ["dc-top", "dc-top2"],
          latestNotice: true,
        },
        {
          type: "simulation",
          sim: {
            title: "月の売上ごとの試算（通常の出店）",
            salesLevels: [100000, 300000, 500000, 1000000],
            taxRate: 0.08,
            cashlessRatio: 0.8,
            plans: [
              {
                name: "配達代行",
                fees: [
                  { label: "サービス手数料", rate: 0.1, base: "net" },
                  { label: "配達代行手数料", rate: 0.25, base: "net" },
                  { label: "決済手数料", rate: 0.03, base: "cashless", upTo: true },
                ],
                fixed: [{ label: "タブレットのレンタル", yen: 2000, optional: true }],
              },
              {
                name: "自社配達",
                fees: [
                  { label: "サービス手数料", rate: 0.1, base: "net" },
                  { label: "決済手数料", rate: 0.03, base: "cashless", upTo: true },
                ],
                fixed: [{ label: "タブレットのレンタル", yen: 2000, optional: true }],
                note: "配達するスタッフの人件費・バイク代は入っていない",
              },
            ],
            assumptions: [
              "月の売上は税込。商品代金（税抜）は、食べ物の軽減税率8%で割り戻して計算（10%のものがあると少しずれる）",
              "キャッシュレス決済の割合は80%（公式の「手数料イメージ」と同じ仮定）",
              "決済手数料は上限の3%で計算（公式は「〜3%」）",
              "タブレットは借りる場合の月2,000円（税抜）。手持ちの端末なら0円",
              "手数料にかかる消費税・振込手数料・材料費・人件費は入れていない。キャンペーンも入れていない",
            ],
            sourceIds: ["dc-cost"],
          },
        },
      ],
    },

    // ===== 7 他のサービスとの比較（どちらにも） =====
    {
      id: "dc-compare",
      audience: "both",
      kind: "comparison",
      title: "他の出前サービスと比べる",
      shortLabel: "他社との比較",
      conclusion: "公式で確かめられたことだけを並べる。分からないところは「要確認」として商談前に調べる",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["comparison"] },
      blocks: [
        {
          type: "table",
          title: "出前館・Uber Eats・Rocket Now",
          columns: ["項目", "出前館", "Uber Eats", "Rocket Now"],
          rows: [
            {
              head: "手数料",
              cells: [
                "配達代行 10%＋25%＋決済〜3%／自社配達 10%＋決済〜3%",
                "Uber の配達パートナー35%／セルフ配達15%／お持ち帰り12%",
                { text: "要確認（率は公式の発表に記載なし）", tone: "check" },
              ],
            },
            {
              head: "初期費用",
              cells: ["0円（一部有料の場合あり）", { text: "初回の登録手数料あり（金額は公式に記載なし）", tone: "check" }, "登録料・月額固定費なし（公式の発表）。初期費用0円（記録）"],
            },
            {
              head: "契約期間",
              cells: ["1年の自動更新・違約金なし", { text: "要確認（公式に記載なし）", tone: "check" }, "長期契約不要・解約手数料なし（公式の発表）"],
            },
            {
              head: "配達の方式",
              cells: ["配達代行か自社配達を選ぶ（併用は原則不可）", "Uber の配達パートナー・セルフ配達（使えるかは市ごとに違う）・お持ち帰り", "Rocket Now が配る（46都道府県・420都市の対応エリアのみ）"],
            },
            {
              head: "端末の条件",
              cells: [
                "iPad・Android（借りるなら月2,000円税抜）。スマホ不可",
                "受注用のタブレットが必要",
                "タブレットのレンタル0円（公式ページ記載）",
              ],
            },
          ],
          highlightCol: 1,
          checked: [
            { label: "出前館", date: D },
            { label: "Uber Eats", date: "2026-12-14" },
            { label: "Rocket Now", date: OTHER },
            { label: "Rocket Now 公式の発表", date: PR },
          ],
          sourceIds: ["dc-cost", "dc-faq", "ue-top", "ue-price", "ue-signup", "rn-top", "rn-pr-bk", "rn-pr-area"],
          latestNotice: true,
          notes: [
            "Rocket Now の端末・初期費用は、このアプリに記録した確認内容（2026-11-29）。登録料・月額固定費・解約手数料なしとエリアは運営会社の公式の発表（2026-12-15 確認）",
            "Wolt は2026年3月に日本でのサービスを、menu は2026年9月にサービスを終了したので、表に入れていない",
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "比べるときは「どちらが安いか」ではなく、お店に合う配達のしかたと、決まってかかる費用の違いで話す。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "dc-strengths",
      audience: "both",
      kind: "strengths",
      title: "出前館の強み",
      shortLabel: "強み",
      conclusion: "固定費がほぼかからず、配達のしかたを選べ、名前を知っているお客さんが多い",
      blocks: [
        {
          type: "strengths",
          items: [
            {
              what: "固定費がほぼかからない",
              why: "初期制作費用・月額運営費用が0円で、注文がない月に大きな費用が出にくい",
              pitch: "「最初にお金がかからないので、まず試してから決められます」",
              evidence: "出店費用のページ「初期制作費用・月額運営費用0円」（一部有料の場合あり）",
              sourceIds: ["dc-cost"],
            },
            {
              what: "配達のしかたを選べる",
              why: "配る人がいない店は配達代行、配れる店は手数料の少ない自社配達。あとから切り替えもできる",
              pitch: "「配達の人がいなくても大丈夫です。出前館の配達員が取りに来ます」",
              evidence: "選べる配達プランのページ、よくある質問（切り替えは1〜2週間ほど）",
              sourceIds: ["dc-plan", "dc-faq"],
            },
            {
              what: "加盟店が多く、名前が知られている",
              why: "加盟店11万店舗以上、国内の認知率80%（2021年の自社調査）。注文するお客さんに名前が届いている",
              pitch: "「名前を知っているお客さんが多いサービスです」",
              evidence: "当社の強みのページ（加盟店数は2022年12月末時点）。決算説明の資料（2026年10月15日）では、2026年6〜8月に注文した利用者は272万人",
              sourceIds: ["dc-adv", "dc-ir"],
            },
            {
              what: "始めやすく、手伝いがある",
              why: "申込は1分ほどで電子契約。メニュー選び・価格の決め方・販促グッズを無料で手伝い、オープン後2週間ほどで電話のフォローがある",
              pitch: "「メニュー選びや値段の付け方も、出前館が無料で一緒に考えてくれます」",
              evidence: "出店のご案内・出店の流れのページ",
              sourceIds: ["dc-top", "dc-start"],
            },
            {
              what: "やめるときの負担が軽い",
              why: "契約は1年の自動更新で、違約金も解約の費用もない",
              pitch: "「合わなければやめても違約金はかかりません」",
              evidence: "よくある質問・出店費用のページ",
              sourceIds: ["dc-faq", "dc-cost"],
            },
          ],
        },
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "dc-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "悩みを先に聞き、配達のしかたを決めてから費用を表で見せる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "出前をしているかを聞き、話してよいかの許可をもらう", say: "「出前ってもうされてますか？席を増やさずに売上を足すお話を3分だけさせてください」" },
            { title: "悩みを聞く", body: "満席で断っていないか、夜や雨の日、配る人がいるか", say: "「ピークで席が埋まって、お断りすることはありますか？」" },
            { title: "提案", body: "配る人がいなければ配達代行、いれば自社配達を提案", say: "「配達の人がいなくても、出前館の配達員が取りに来ます」" },
            { title: "費用の説明", body: "費用の一覧と試算を見せ、キャンペーンの条件も伝える", say: "「最初と毎月の固定はかかりません。かかるのは注文の分の手数料です」" },
            { title: "申込", body: "準備するものを一緒に確かめ、その場で申込へ", say: "「営業許可証とメニュー表があれば、今日このまま申し込めます」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "dc-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "短く、お店の言葉で。数字は公式の表を見せながら言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "忙しそうなとき", line: "「お忙しいところすみません。資料だけ置いて、空いている時間にまた伺います」", point: "ピークの時間は避けて出直す" },
            { scene: "もう他の出前サービスを使っている", line: "「出前館を使っているお客さんにも届けられます。端末は分けて使う形です」", point: "同じ端末での併用は遠慮と公式にある" },
            { scene: "費用を聞かれた", line: "「最初と毎月の固定は0円です。こちらの表で、かかるものを全部お見せしますね」", point: "必ず表を見せ、最新は公式でと添える" },
            { scene: "キャンペーンを聞かれた", line: "「初めての出店で、全メニュー店頭と同じ値段、配達代行なら3か月間おトクになります」", point: "条件と「予告なく終わる場合あり」を必ず言う" },
            { scene: "迷っている", line: "「違約金がないので、忙しい時期をまたいで試してから決めることもできます」", point: "「みんなやっている」など根拠のない言い方はしない" },
            { scene: "締め", line: "「準備するものは5つだけです。今日そろうものから一緒に確かめましょう」", point: "書類の確認リストを一緒に見る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "dc-objections",
      audience: "sales",
      kind: "objections",
      title: "断り文句と返し方",
      shortLabel: "断り文句",
      conclusion: "否定せずに受け止め、公式の事実で返す。分からないことはその場で約束しない",
      // 今までの章の中身（画像・表・グラフ・リストなど）をこの章に残す
      keep: { kinds: ["objections"] },
      blocks: [
        {
          type: "objections",
          items: [
            {
              say: "注文が入らなかったら赤字になりませんか？",
              answer: "初期費用と月額運営費用は0円で、手数料は注文が入った分だけです。決まってかかるのは、タブレットを借りるときの月2,000円（税抜）だけです。",
              check: "手持ちの iPad・Android があるか",
              sourceIds: ["dc-cost"],
            },
            {
              say: "手持ちのスマホや他社のタブレットで受けられますか？",
              answer: "スマホは使えません。他のサービスと同じ端末での併用も、通知音が鳴らないことがあるため遠慮してほしいと出前館が案内しています。手持ちのタブレットを出前館用にするか、借りる形です。",
              check: "置き場所・電源・通信",
              sourceIds: ["dc-faq"],
            },
            {
              say: "途中でやめたら違約金がかかりますか？",
              answer: "契約は1年の自動更新ですが、違約金も解約の費用もありません。",
              check: "解約の手続きの締め日は公式に記載なし（要確認）",
              sourceIds: ["dc-faq", "dc-cost"],
            },
            {
              say: "手数料が高いですよね。",
              answer: "配達代行は配る人の分も入って10%＋25%、自社配達なら10%です（決済手数料は別）。売上ごとの試算を一緒に見て、手元にいくら残るかで考えましょう。",
              check: "「安い」とは言わない",
              sourceIds: ["dc-cost"],
            },
            {
              say: "配達する人がいないので無理です。",
              answer: "配達代行なら、出前館の配達員が取りに来ます。配達員は登録のときに研修とテストを受けています。",
              check: "配達代行のエリアに入っているか",
              sourceIds: ["dc-plan", "dc-adv"],
            },
            {
              say: "もう他の出前サービスをやっているので。",
              answer: "出前館を使っているお客さんにも届けられます。端末は分けて使う形になります。",
              check: "ピークに注文が重なっても回せるか",
              sourceIds: ["dc-faq"],
            },
            {
              say: "忙しくて準備する時間がありません。",
              answer: "申込は1分ほどで、契約は電子契約です。メニュー選びや値段の付け方も、出前館が無料で手伝います。",
              check: "書類がその場でそろうか",
              sourceIds: ["dc-start", "dc-top"],
            },
            {
              say: "店頭と同じ値段だと儲からない。",
              answer: "店頭と同じ値段はキャンペーンの条件です。条件に合わなければ通常の出店になります。値付けは出前館が無料で相談にのります。",
              check: "通常の出店の費用も見せる",
              sourceIds: ["dc-top"],
            },
            {
              say: "メニューが少ないけど大丈夫？",
              answer: "ドリンクを除いて10品以上を写真つきで出すのが目安です。専門店で品数が少ない場合は相談できます。",
              check: "メニューの写真があるか",
              sourceIds: ["dc-faq"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "dc-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "根拠のない言い切りと、条件を落とした説明はしない",
      blocks: [
        {
          type: "donts",
          items: [
            { text: "「一番安い」「必ず売上が上がる」", why: "根拠がなく、公式にも書かれていない", instead: "「固定費がかからない」「配達のしかたを選べる」と事実で話す" },
            { text: "「手数料0円です」とだけ言う", why: "キャンペーンは条件つき・3か月間。決済手数料の扱いは公式のキャンペーンの表に書かれていない", instead: "条件・期間・終わったあとの料金をセットで言う" },
            { text: "「スマホで受けられます」", why: "スマホでの利用は断られている", instead: "「iPad・Android か、借りるタブレットです」" },
            { text: "「配達代行と自社配達を両方使えます」", why: "併用は原則できない", instead: "「どちらか選び、あとから切り替えられます」" },
            { text: "「◯日から始められます」と約束する", why: "開始までの日数は公式に書かれていない", instead: "「申込のときに出前館に確かめてお伝えします」" },
            { text: "他社の契約書や手数料率を見せるよう迫る", why: "お店の取引の中身を無理に聞き出さない", instead: "お店が話してくれた範囲で比べる" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "dc-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "書類・キャンペーンの条件・店の準備を、行く前と商談中に確かめる",
      blocks: [
        {
          type: "checklist",
          groups: [
            {
              title: "必要書類",
              items: [
                "店舗の基本情報",
                "店舗のロゴ画像",
                "メニュー表・メニューの画像（ドリンクを除いて10品以上・写真つきが目安）",
                "営業許可証（住所が受け取り場所と同じか）",
                "配達エリア（自社配達のときだけ）",
                "酒類販売業免許（お酒を出すときだけ）",
              ],
            },
            {
              title: "お店価格（キャンペーン）の確認",
              items: [
                "初めての出店か",
                "全メニューを店頭と同じ価格にできるか",
                "配達代行を使うか（バーチャルレストランは対象外）",
                "キャンペーンが今も続いているか（公式で確かめる）",
              ],
            },
            {
              title: "お店の準備",
              items: [
                "タブレット（iPad・Android）があり、出前館用にできるか",
                "置き場所・電源・通信",
                "自社配達なら、9時〜26時のうち5時間以上受けられるか",
                "配達代行の営業時間・受付時間（エリアで違う）",
                "ピークに厨房の余裕があるか",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["手数料の率", "タブレットのレンタル料", "キャンペーンの条件と期間"],
            },
          ],
        },
      ],
    },
  ],
};

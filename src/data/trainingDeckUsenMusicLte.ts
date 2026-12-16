// USEN MUSIC（LTEプラン）（prod-3-6）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 公式の呼び名は「LTEモデル」。数字はすべて USEN の公式ページで 2026-12-14 に確かめたもの（出典は trainingDeckUsenMusicCommon.ts）。
// Wi-Fiプランと同じところは共通の部品を使い、つなぎ方・向いているお店・費用の違いはこのファイルに書く。
import type { TrainingDeck } from "./trainingDeckTypes";
import {
  MU_ANNOUNCE_POINTS,
  MU_COMMON_DONTS,
  MU_COMMON_OBJECTIONS,
  MU_COMMON_PREP,
  MU_CONTRACT_TABLE,
  MU_COMMON_STRENGTHS,
  MU_COPYRIGHT_TABLE,
  MU_D,
  MU_FEATURE_CARDS,
  MU_KPIS,
  MU_SET_TABLE,
  MU_SETUP_STEPS,
  MU_SOURCES,
  MU_SUPPORT_POINTS,
  MU_TABLET_POINTS,
  MU_WHAT_POINTS,
  muModelTable,
} from "./trainingDeckUsenMusicCommon.ts";

export const USEN_MUSIC_LTE_DECK: TrainingDeck = {
  productId: "prod-3-6",
  sources: MU_SOURCES,
  summary: [
    "タブレットに==SIM が入っていて==、光回線や Wi-Fi がなくても流せる店舗BGM（公式の「おすすめ」）。",
    "携帯の電波で届くので、==地下・建物の奥==は現地の電波チェックで確かめる。",
    "基本利用料は==月7,000円（税抜・約款）==。初期費用（SIM の発行手数料を含む）と機器は見積もり。仕事の通信もまとめるなら「USEN MUSIC with AIR」。",
  ],
  toConfirm: [
    "LTEモデルの初期費用（約款では「申込書で決める」。見積もり）",
    "スタンダード PLAN が、個人の解約の決まりで「通信 PLAN」に入るか（申込書で確かめる）",
    "使っている携帯の電波（会社）と、電波チェックで足りないと分かったときの対応（公式に記載なし）",
    "あとから Wi-Fiモデルに変える手続きの細かい条件（約款ではプランの変更はでき、契約期間は変わらない。費用は公式に記載なし）",
  ],
  checklist: [
    { id: "overview", label: "USEN MUSIC（LTEモデル）を「SIM 入りで回線いらずの、著作権の手続きずみの店舗BGM」と一言で言える", chapterId: "ml-overview" },
    { id: "fit", label: "ネットの有無と、置き場所の携帯の電波を確かめ、LTE・Wi-Fi のどちらが合うか判断した", chapterId: "ml-fit" },
    { id: "price", label: "料金は SIM の発行手数料を含む見積もりで、回線の料金がいらないことを説明できる", chapterId: "ml-cost" },
    { id: "flow", label: "申込から設置までの流れと、電波チェックがあることを案内した", chapterId: "ml-apply" },
    { id: "cautions", label: "言ってはいけないこと（どこでも電波が入る・その場の金額・条件を落とした言い切り など）を避けた", chapterId: "ml-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "ml-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "ml-overview",
      audience: "both",
      kind: "overview",
      title: "USEN MUSIC（LTEモデル）をひと目で",
      shortLabel: "概要",
      conclusion: "SIM 入りのタブレットで、光回線も Wi-Fi もなしに、著作権の手続きずみの1,000以上のチャンネルを流せる",
      keep: { kinds: ["overview"] },
      blocks: [
        MU_KPIS,
        {
          type: "split",
          left: [MU_WHAT_POINTS],
          right: [
            {
              type: "cards",
              title: "LTEモデルの特徴",
              items: [
                { icon: "tablet", title: "SIM が入っている", body: "光回線・ルーター・プロバイダはいらない。本体だけで流せる", sourceIds: ["mu-faq", "mu-price"] },
                { icon: "check", title: "公式の「おすすめ」", body: "料金表で LTEモデルに「おすすめ」と書かれている", sourceIds: ["mu-price"] },
                { icon: "chart", title: "仕事の通信にも", body: "「USEN MUSIC with AIR」なら、BGM のほかにレジ・決済端末などの通信にも使える", sourceIds: ["mu-price", "mu-faq"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "公式の呼び名は「LTEモデル」。この研修では「LTEプラン」と呼んでいる。すでに安定したネットがあるお店には「Wi-Fiモデル」（Wi-Fiプラン）も選べる。",
          sourceIds: ["mu-price", "mu-faq"],
        },
      ],
    },

    // ===== 2 お店：音が届くまで・毎日の使い方 =====
    {
      id: "ml-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "音が届くしくみと、毎日の使い方",
      shortLabel: "しくみ・使い方",
      conclusion: "携帯の電波 → 専用タブレット → アンプ → スピーカー。お店のネットを通らないので、ネットの調子に左右されない",
      blocks: [
        {
          type: "steps",
          title: "音が届くまで（LTEモデル）",
          steps: [
            { title: "携帯の電波（LTE）", body: "タブレットに入った SIM で、BGM を受け取る。お店の回線は使わない" },
            { title: "専用タブレット", body: "1,000以上のチャンネル・AI の選曲・店内放送をここから流す。コンセントがあれば使える" },
            { title: "アンプ・スピーカー", body: "店の広さに合わせて USEN が選んで取り付ける（別に見積もり）" },
          ],
          note: "設置の前に、現地の確認で電波のチェックをする",
          sourceIds: ["mu-faq", "mu-price", "mu-std", "mu-setting"],
        },
        {
          type: "steps",
          title: "毎日の流れ（設定したあと）",
          steps: [
            { title: "開店前に自動で ON", body: "曜日・祝日ごとに電源の ON・OFF をタイマーにできる" },
            { title: "時間で曲が変わる", body: "モーニング・ランチ・ディナーなど、時間帯・天気・季節で自動で切り替え" },
            { title: "店内放送", body: "開店・ランチ案内・閉店などを決めた時間に、またはその場で流す" },
            { title: "好みを教える", body: "合わない曲は「DISLIKE」、合う曲は「LIKE」。AI がお店の好みを覚える" },
            { title: "閉店後に自動で OFF", body: "消し忘れがない" },
          ],
          sourceIds: ["mu-func"],
        },
        MU_FEATURE_CARDS,
        MU_ANNOUNCE_POINTS,
      ],
    },

    // ===== 3 お店：費用 =====
    {
      id: "ml-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用（LTEモデル）",
      shortLabel: "費用",
      conclusion: "月額・初期費用は見積もり（初期費用に SIM の発行手数料を含む）。BGM のためのネット回線の料金はいらない",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "LTEモデルでかかるもの",
          columns: ["項目", "LTEモデル", "ひとこと"],
          rows: [
            { head: "基本利用料", cells: ["月7,000円（税抜）", "スタンダード PLAN LTEモデル（約款）。BGM の通信はこの中"] },
            { head: "初期費用", cells: [{ text: "見積もり", tone: "check" }, "SIM の発行手数料を含む"] },
            { head: "ネット回線・Wi-Fi", cells: [{ text: "いらない", tone: "good" }, "BGM のために回線を引かなくてよい"] },
            { head: "アンプ・スピーカー", cells: [{ text: "見積もり", tone: "check" }, "店の広さ・内装で決める。レンタルの機器もある"] },
            { head: "著作権の使用料", cells: [{ text: "お店の支払いなし", tone: "good" }, "USEN が JASRAC に手続き・支払い"] },
            { head: "故障したとき", cells: [{ text: "無償で交換", tone: "good" }, "契約期間の中の、わざとでない故障。くわしくは約款"] },
            { head: "契約期間", cells: ["2年（自動更新）", "満了月以外にやめると解約事務手数料・違約金（下の表）"] },
          ],
          highlightCol: 1,
          checked: [{ label: "USEN", date: MU_D }, { label: "USEN MUSIC サービス契約約款", date: "2026-12-15" }],
          sourceIds: ["mu-price", "mu-faq", "mu-copy", "mu-yakkan"],
          latestNotice: true,
          notes: ["公式サイトの表示はすべて税抜", "レンタルの音響機器（スピーカー・アンプなど）は、自然故障なら無償で交換"],
        },
        {
          type: "table",
          title: "仕事の通信もまとめる「USEN MUSIC with AIR」",
          lead: "LTE の通信を BGM 以外にも使えるモデル。基本利用料は約款の料金表（税抜）",
          columns: ["プラン", "BGM のほかに使える量", "つなげる機械の目安", "基本利用料（月・税抜）"],
          rows: [
            { head: "ベーシック通信プラン", cells: ["月10GBまで", "POSレジ・電子決済端末・サイネージ・業務用ノートパソコンなど", "6,300円"] },
            { head: "プレミアム通信プラン", cells: ["月25GBまで", "上に加えて、注文用タブレット・デリバリー用タブレット・IPカメラなど", "7,300円"] },
          ],
          checked: [{ label: "USEN", date: MU_D }, { label: "USEN MUSIC サービス契約約款", date: "2026-12-15" }],
          sourceIds: ["mu-price", "mu-faq", "mu-yakkan"],
          latestNotice: true,
          notes: ["10GB・25GB をこえた月は、月末まで最大500kbps に遅くなる", "USEN MESSAGE を使いたいときは、このモデルを選ぶ", "自分で録音した店内放送を流せるのも with AIR"],
        },
        MU_SET_TABLE,
        MU_CONTRACT_TABLE,
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "ml-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "LTEモデルが向いているお店",
      shortLabel: "向いているお店",
      conclusion: "ネット回線がない・Wi-Fi が不安定・開業前で回線を待っているお店に向く。電波が弱い場所は確かめる",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "x", title: "ネット回線がない", body: "回線を引かずに、本体だけで流せる" },
            { icon: "moon", title: "開業前で回線工事を待っている", body: "ネットの開通を待たずに BGM の準備ができる（契約から最短4営業日）" },
            { icon: "clock", title: "Wi-Fi がよく切れる", body: "お店のネットを通らないので、ルーターの調子に左右されない" },
            { icon: "tablet", title: "レジ・決済の通信もまとめたい", body: "「USEN MUSIC with AIR」なら月10GB・25GBまで仕事の通信にも使える" },
            { icon: "shield", title: "音楽アプリを流している", body: "個人向けの配信をやめて、お店で流してよい BGM に切り替えたい" },
          ],
        },
        {
          type: "cards",
          title: "確かめが必要・Wi-Fiモデルが合うかもしれないお店",
          tone: "caution",
          items: [
            { icon: "map", title: "地下・建物の奥", body: "携帯の電波が入りにくいことがある。現地の電波チェックで確かめる" },
            { icon: "store", title: "安定したネットがすでにある", body: "今のネットを活かす Wi-Fiモデルも選べる。両方の見積もりを並べる" },
            { icon: "phone", title: "置き場所でスマホの電波が弱い", body: "タブレットを置く場所を変えられるかも一緒に考える" },
          ],
        },
        {
          type: "points",
          title: "LTEモデルの条件",
          items: [
            "専用タブレットを置く場所とコンセント（公式「コンセントがあれば利用可能」）",
            "置き場所で携帯の電波（LTE）が入ること（設置の前に電波チェック）",
            "手持ちのタブレット・スマホでは使えない（専用タブレットを使う）",
            "スピーカー・アンプなどの音響機器（USEN が選んで取り付け）",
          ],
          sourceIds: ["mu-faq", "mu-std"],
        },
      ],
    },

    // ===== 5 お店：申込から設置まで =====
    {
      id: "ml-apply",
      audience: "store",
      kind: "flow",
      title: "申込から音が出るまで",
      shortLabel: "申込〜設置",
      conclusion: "現地の確認（電波チェック）・見積もり・設置まで USEN が行う。最短4営業日。回線の開通を待たなくてよい",
      keep: { kinds: ["flow"] },
      blocks: [
        MU_SETUP_STEPS,
        {
          type: "points",
          title: "LTEモデルで、設置の日までにお店がすること",
          items: [
            "タブレットを置きたい場所で、スマホの電波が入るか見ておく（現地の確認でも電波チェックをする）",
            "タブレットの置き場所とコンセントを決める",
            "流したい雰囲気・店内放送を使いたい時間をメモしておく（AI の初期設定に使う）",
            "レジや決済端末の通信もまとめたいなら、申込の前に「with AIR」にするか決める",
            "ネット回線・ルーターの用意はいらない",
          ],
          sourceIds: ["mu-std", "mu-faq", "mu-price"],
        },
        MU_TABLET_POINTS,
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "ml-plans",
      audience: "both",
      kind: "plan_compare",
      title: "LTEモデルと Wi-Fiモデルを比べる",
      shortLabel: "モデルの比較",
      conclusion: "流せるものは同じ。ネットがない・不安定・仕事の通信もまとめたいなら LTE",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        muModelTable(1),
        {
          type: "steps",
          title: "どちらにするか、3つの質問で決める",
          steps: [
            { title: "ネット回線はある？", body: "ない・開通を待っている → LTEモデル。ある → 次へ", say: "「お店に光回線のネットは来ていますか？」" },
            { title: "Wi-Fi はよく切れない？", body: "よく切れる・ルーターを夜切る → LTEモデル。安定している → 次へ", say: "「Wi-Fi が途切れて困ることはありますか？」" },
            { title: "置き場所の電波は？", body: "電波チェックで弱い・ネットが安定している → Wi-Fiモデル。電波が入る → LTEモデル", say: "「ここでスマホの電波は入りますか？」" },
          ],
          sourceIds: ["mu-price", "mu-faq", "mu-std"],
        },
        {
          type: "note",
          tone: "info",
          body: "公式の料金表では LTEモデルに「おすすめ」と書かれている。基本利用料は約款で LTE 7,000円・Wi-Fi 6,000円（税抜）。Wi-Fiモデルは回線の料金が別なので、ネットがあるお店には両方の合計を見積もりで並べる。",
          sourceIds: ["mu-price", "mu-yakkan"],
        },
      ],
    },

    // ===== 7 他の流し方との比較（どちらにも） =====
    {
      id: "ml-compare",
      audience: "both",
      kind: "comparison",
      title: "ほかの流し方と比べる",
      shortLabel: "ほかとの比較",
      conclusion: "個人向けの音楽配信はお店では規約違反。CD も手続きが要る。USEN MUSIC は手続きを USEN がまとめて行う",
      keep: { kinds: ["comparison"] },
      blocks: [
        MU_COPYRIGHT_TABLE,
        {
          type: "cards",
          title: "スマホで音楽アプリを流すのと比べて（LTEモデル）",
          items: [
            { icon: "shield", title: "お店で流す許諾", body: "どの曲も商用の許諾ずみ。店舗に合わない曲は専任チームが外している", sourceIds: ["mu-faq", "mu-func"] },
            { icon: "phone", title: "スマホを取られない", body: "専用タブレットが SIM で流すので、スタッフのスマホやお店の Wi-Fi を使わない", sourceIds: ["mu-faq"] },
            { icon: "megaphone", title: "店内放送と自動切り替え", body: "時間帯で番組を変え、開店・閉店の案内も流せる", sourceIds: ["mu-func"] },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "ほかの会社の業務用BGMと比べるときは、その会社の公式ページで料金・チャンネル・つなぎ方を確かめてから話す（この資料には入れていない）。",
        },
      ],
    },

    // ===== 8 強み（どちらにも） =====
    {
      id: "ml-strengths",
      audience: "both",
      kind: "strengths",
      title: "USEN MUSIC（LTEモデル）の強み",
      shortLabel: "強み",
      conclusion: "著作権の手続きがいらず、選曲は自動、ネットがなくても流せ、困ったら USEN ひとつで済む",
      blocks: [
        {
          type: "strengths",
          items: [
            ...MU_COMMON_STRENGTHS,
            {
              what: "ネット回線がいらない",
              why: "タブレットに SIM が入っていて、光回線・ルーター・プロバイダなしで流せる。回線の開通を待たなくてよい",
              pitch: "「ネットがなくても、コンセントがあれば流せます」",
              evidence: "よくある質問（SIM 内蔵で別途の回線は不要）、料金ページ（LTEモデルはおすすめ）",
              sourceIds: ["mu-faq", "mu-price"],
            },
            {
              what: "仕事の通信もまとめられる",
              why: "「USEN MUSIC with AIR」なら BGM のほかに月10GB・25GBまで、レジ・決済端末・注文用タブレットなどに使える",
              pitch: "「レジやカードの機械の通信も、この1台でまかなえるプランがあります」",
              evidence: "料金ページ（通信機能内蔵モデル）、よくある質問（業務用通信）",
              sourceIds: ["mu-price", "mu-faq"],
            },
          ],
        },
        MU_SUPPORT_POINTS,
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "ml-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "今の流し方を聞き、ネットと電波の様子でモデルを決め、現地の確認と見積もりにつなげる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "BGM を何で流しているかを聞く。責めない", say: "「いい雰囲気ですね。BGM は何で流されていますか？」" },
            { title: "著作権の話", body: "個人向けの配信は店舗では規約違反と、やさしく伝える", say: "「実はお店で流すには手続きが要るんです。知らない方が多いんですよ」" },
            { title: "ネットと電波を聞く", body: "回線があるか・Wi-Fi が安定しているか・置き場所でスマホの電波が入るか", say: "「お店にネットは来ていますか？ここでスマホの電波は入りますか？」" },
            { title: "モデルを決める", body: "ネットがない・不安定なら LTEモデル。仕事の通信もまとめるなら with AIR", say: "「SIM が入っているので、ネットがなくても流せます」" },
            { title: "機能を見せる", body: "時間で変わる番組・AI・店内放送を見せる", say: "「朝と夜で曲が自動で変わり、閉店の案内も流せます」" },
            { title: "見積もりへ", body: "店の広さ・今の音響機器を確かめ、現地の確認（電波チェック）と見積もりの日を決める", say: "「電波とスピーカーの場所を見て、見積もりをお出しします」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "ml-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "責めずに、お店の雰囲気をほめてから。電波は確かめてから言う",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "忙しそうなとき", line: "「お忙しいところすみません。チャンネルの一覧だけ置いて、また伺います」", point: "ピークの時間は避ける" },
            { scene: "音楽アプリを流している", line: "「お店で流すには手続きが要るんです。USEN MUSIC はそれを全部やっています」", point: "「犯罪」「違法」と責めない" },
            { scene: "ネットがない", line: "「SIM が入っているので、ネットを引かなくてもコンセントだけで流せます」", point: "スピーカー・アンプは別に見積もり" },
            { scene: "開業前", line: "「回線の工事を待たずに、BGM の準備を進められます。早ければ契約から4営業日です」", point: "オープン日から逆算して日程を決める" },
            { scene: "地下のお店", line: "「携帯の電波を使うので、まず置き場所の電波を確かめさせてください」", point: "電波が弱ければ Wi-Fiモデルも出す" },
            { scene: "金額を聞かれた", line: "「基本利用料は月7,000円（税抜）です。初期費用とスピーカーは広さで変わるので見積もりでお出しします」", point: "合計のように言わない" },
            { scene: "締め", line: "「電波とスピーカーの場所を見る日を決めましょう」", point: "次の約束を決めて帰る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "ml-objections",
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
            ...MU_COMMON_OBJECTIONS,
            {
              say: "店にネットがないから無理でしょう？",
              answer: "LTEモデルはタブレットに SIM が入っているので、光回線も Wi-Fi もいりません。コンセントがあれば使えます。",
              check: "置き場所の携帯の電波",
              sourceIds: ["mu-faq", "mu-price"],
            },
            {
              say: "地下だから電波が心配。",
              answer: "現地の確認で電波をチェックしてから決めます。電波が弱くてお店にネットがあるなら、Wi-Fiモデルにする方法もあります。",
              check: "「どこでも入ります」とは言わない",
              sourceIds: ["mu-std", "mu-price"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "ml-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "責める言い方・根拠のない言い切り・その場の金額は言わない。電波は確かめてから",
      blocks: [
        {
          type: "donts",
          items: [
            ...MU_COMMON_DONTS,
            { text: "「どこでも電波が入ります」", why: "地下や建物の奥では入りにくいことがある。公式も現地で電波チェックをする", instead: "「置き場所の電波を確かめてから決めましょう」" },
            { text: "「通信料はかかりません」", why: "BGM の通信は月額に含まれるが、月額そのものは見積もり", instead: "「BGM のための回線の契約はいりません」" },
            { text: "「キッチンカーでも使えます」と約束する", why: "移動しながら使えるかは公式ページに書かれていない", instead: "「使う場所が決まっていれば、USEN に確かめます」" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "ml-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "今の流し方・音響・ネットと電波を確かめてから見積もりへ",
      blocks: [
        {
          type: "checklist",
          groups: [
            MU_COMMON_PREP,
            {
              title: "ネットと電波（LTEモデルに合うか）",
              items: [
                "お店にネット回線があるか（ないなら LTE）",
                "Wi-Fi がよく切れないか",
                "タブレットを置く場所でスマホの電波が入るか（地下・建物の奥は注意）",
                "開業前なら、オープン日と回線の開通日",
                "レジ・決済端末・注文用タブレットの通信もまとめたいか（それなら with AIR）",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["料金ページ（見積もりの案内・with AIR の容量）", "チャンネル一覧", "サポートの時間"],
            },
          ],
        },
      ],
    },
  ],
};

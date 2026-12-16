// USEN MUSIC（Wi-Fiプラン）（prod-3-5）の研修スライド（資料型）。表示は TrainingDeckBlocks.tsx。
// 公式の呼び名は「Wi-Fiモデル」。数字はすべて USEN の公式ページで 2026-12-14 に確かめたもの（出典は trainingDeckUsenMusicCommon.ts）。
// LTEプランと同じところは共通の部品を使い、つなぎ方・向いているお店・費用の違いはこのファイルに書く。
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

export const USEN_MUSIC_WIFI_DECK: TrainingDeck = {
  productId: "prod-3-5",
  sources: MU_SOURCES,
  summary: [
    "お店の==今のネットと Wi-Fi==を使って、著作権の手続きずみの1,000以上のチャンネルを流す店舗BGM。",
    "回線とルーターはお店で用意する。==ネットがない・よく切れる==お店には LTEモデルを出す。",
    "基本利用料は==月6,000円（税抜・約款）==。初期費用と機器は見積もり。契約は2年ごとの自動更新。",
  ],
  toConfirm: [
    "Wi-Fiモデルの初期費用（約款では「申込書で決める」。見積もり）",
    "スタンダード PLAN が、個人の解約の決まりで「通信 PLAN」に入るか（申込書で確かめる）",
    "あとから LTEモデルに変える手続きの細かい条件（約款ではプランの変更はでき、契約期間は変わらない。費用は公式に記載なし）",
    "ネットが切れたときに BGM が流れ続けるか（約款には「通信回線が止まったときは提供を止めることがある」とだけある。公式に記載なし）",
    "USEN PHONE などセットにしたときの料金（見積もり）",
  ],
  checklist: [
    { id: "overview", label: "USEN MUSIC（Wi-Fiモデル）を「お店のネットで流す、著作権の手続きずみの店舗BGM」と一言で言える", chapterId: "mw-overview" },
    { id: "fit", label: "お店に光回線と安定した Wi-Fi があるかを確かめ、Wi-Fi・LTE のどちらが合うか判断した", chapterId: "mw-fit" },
    { id: "price", label: "料金は見積もりで、回線の料金は別にかかることを説明できる", chapterId: "mw-cost" },
    { id: "flow", label: "申込から設置までの流れと、設置の日までにお店がすること（Wi-Fi の情報など）を案内した", chapterId: "mw-apply" },
    { id: "cautions", label: "言ってはいけないこと（犯罪と責める・その場の金額・条件を落とした言い切り など）を避けた", chapterId: "mw-donts" },
    { id: "counter", label: "断り文句5つ以上に返せる", chapterId: "mw-objections" },
  ],
  chapters: [
    // ===== 1 概要（どちらにも） =====
    {
      id: "mw-overview",
      audience: "both",
      kind: "overview",
      title: "USEN MUSIC（Wi-Fiモデル）をひと目で",
      shortLabel: "概要",
      conclusion: "お店の今のネットと Wi-Fi で、著作権の手続きずみの1,000以上のチャンネルを流せる店舗BGM",
      keep: { kinds: ["overview"] },
      blocks: [
        MU_KPIS,
        {
          type: "split",
          left: [MU_WHAT_POINTS],
          right: [
            {
              type: "cards",
              title: "Wi-Fiモデルの特徴",
              items: [
                { icon: "store", title: "今のネットを使う", body: "タブレットに通信機能は入っていない。お店の光回線などに Wi-Fi でつなぐ", sourceIds: ["mu-faq", "mu-price"] },
                { icon: "check", title: "流せるものは同じ", body: "チャンネル・AI の選曲・店内放送は LTEモデルと同じ", sourceIds: ["mu-func"] },
                { icon: "map", title: "電波よりネット次第", body: "携帯の電波が弱い場所でも、ネットが安定していれば使える", sourceIds: ["mu-price"] },
              ],
            },
          ],
        },
        {
          type: "note",
          tone: "info",
          body: "公式の呼び名は「Wi-Fiモデル」。この研修では「Wi-Fiプラン」と呼んでいる。ネットがないお店には SIM 入りの「LTEモデル」（LTEプラン）を出す。",
          sourceIds: ["mu-price"],
        },
      ],
    },

    // ===== 2 お店：音が届くまで・毎日の使い方 =====
    {
      id: "mw-store-flow",
      audience: "store",
      kind: "store_flow",
      title: "音が届くしくみと、毎日の使い方",
      shortLabel: "しくみ・使い方",
      conclusion: "お店のネット → Wi-Fi → 専用タブレット → アンプ → スピーカーの順に音が届く。毎日の操作はほぼいらない",
      blocks: [
        {
          type: "steps",
          title: "音が届くまで（Wi-Fiモデル）",
          steps: [
            { title: "お店のネット回線", body: "光回線など、お店で契約しているネット。ここが止まると BGM も届かない" },
            { title: "Wi-Fi ルーター", body: "お店の Wi-Fi に専用タブレットをつなぐ（802.11 a/b/g/n/ac に対応）" },
            { title: "専用タブレット", body: "1,000以上のチャンネル・AI の選曲・店内放送をここから流す" },
            { title: "アンプ・スピーカー", body: "店の広さに合わせて USEN が選んで取り付ける（別に見積もり）" },
          ],
          sourceIds: ["mu-faq", "mu-setting", "mu-price"],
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
      id: "mw-cost",
      audience: "store",
      kind: "plans",
      title: "かかる費用（Wi-Fiモデル）",
      shortLabel: "費用",
      conclusion: "月額・初期費用は見積もり。Wi-Fiモデルは、お店のネット回線の料金が別にかかる",
      keep: { kinds: ["plans"] },
      blocks: [
        {
          type: "table",
          title: "Wi-Fiモデルでかかるもの",
          columns: ["項目", "Wi-Fiモデル", "ひとこと"],
          rows: [
            { head: "基本利用料", cells: ["月6,000円（税抜）", "スタンダード PLAN Wi-Fiモデル（約款）。セット・機器で変わる"] },
            { head: "初期費用", cells: [{ text: "見積もり", tone: "check" }, "申込の内容で変わる（SIM の発行手数料はない）"] },
            { head: "ネット回線・Wi-Fi", cells: ["お店で用意", "今払っている回線の料金はそのまま。ない場合は先に用意が必要"] },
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
        MU_SET_TABLE,
        MU_CONTRACT_TABLE,
        {
          type: "note",
          tone: "info",
          body: "基本利用料（月6,000円・税抜）のほかは、「お店の広さと、今のネットを使えるか」で見積もりが決まると伝える。LTEモデルとどちらが安いかは見積もりで並べて見せる。",
          sourceIds: ["mu-price", "mu-yakkan"],
        },
      ],
    },

    // ===== 4 お店：向いているお店 =====
    {
      id: "mw-fit",
      audience: "store",
      kind: "fit_and_pitch",
      title: "Wi-Fiモデルが向いているお店",
      shortLabel: "向いているお店",
      conclusion: "光回線と安定した Wi-Fi がすでにあるお店に向く。ネットがない・不安定なら LTEモデル",
      keep: { kinds: ["fit_and_pitch"] },
      blocks: [
        {
          type: "cards",
          title: "向いているお店",
          items: [
            { icon: "store", title: "光回線と Wi-Fi がある", body: "今のネットにつなぐだけ。BGM のための回線を新しく用意しなくてよい" },
            { icon: "map", title: "携帯の電波が弱いがネットはある", body: "地下や建物の奥でも、ネットが安定していれば流せる" },
            { icon: "users", title: "曲を時間で変えたい", body: "ランチとディナーで客層が変わる飲食店・美容室など" },
            { icon: "megaphone", title: "店内放送を使いたい", body: "開店・閉店・セールの案内を自動で流したいお店" },
            { icon: "shield", title: "音楽アプリを流している", body: "個人向けの配信をやめて、お店で流してよい BGM に切り替えたい" },
          ],
        },
        {
          type: "cards",
          title: "LTEモデルのほうが合うかもしれないお店",
          tone: "caution",
          items: [
            { icon: "x", title: "ネット回線がない", body: "Wi-Fiモデルは通信機能が入っていない。回線を引かないなら LTEモデル" },
            { icon: "clock", title: "Wi-Fi がよく切れる", body: "ルーターの調子に BGM が左右される" },
            { icon: "moon", title: "開業前で回線工事を待っている", body: "ネットが使えるまで BGM も流せない" },
            { icon: "tablet", title: "仕事の通信もまとめたい", body: "レジや決済端末の通信も BGM の機械でまかなうなら、LTE を使う「USEN MUSIC with AIR」" },
          ],
        },
        {
          type: "points",
          title: "Wi-Fiモデルの条件",
          items: [
            "お店にネット回線と Wi-Fi があること（公式「通信回線とWi-Fiは別途必要」）",
            "専用タブレットを置く場所とコンセント",
            "タブレットを置く場所まで Wi-Fi が届くこと",
            "手持ちのタブレット・スマホでは使えない（専用タブレットを使う）",
          ],
          sourceIds: ["mu-price", "mu-faq"],
        },
      ],
    },

    // ===== 5 お店：申込から設置まで =====
    {
      id: "mw-apply",
      audience: "store",
      kind: "flow",
      title: "申込から音が出るまで",
      shortLabel: "申込〜設置",
      conclusion: "現地の確認・見積もり・設置まで USEN が行う。最短4営業日。Wi-Fi の情報は設置の日までに用意",
      keep: { kinds: ["flow"] },
      blocks: [
        MU_SETUP_STEPS,
        {
          type: "points",
          title: "Wi-Fiモデルで、設置の日までにお店がすること",
          items: [
            "ネット回線が使える状態にしておく（開業前なら回線の開通日を確かめる）",
            "Wi-Fi の名前（SSID）とパスワードがわかるようにしておく",
            "タブレットを置く場所で Wi-Fi がつながるか、スマホで確かめておく",
            "タブレットの置き場所とコンセントを決める",
            "流したい雰囲気・店内放送を使いたい時間をメモしておく（AI の初期設定に使う）",
          ],
          sourceIds: ["mu-price", "mu-faq"],
        },
        MU_TABLET_POINTS,
      ],
    },

    // ===== 6 プラン・費用の比較（どちらにも） =====
    {
      id: "mw-plans",
      audience: "both",
      kind: "plan_compare",
      title: "Wi-Fiモデルと LTEモデルを比べる",
      shortLabel: "モデルの比較",
      conclusion: "流せるものは同じ。ネットが安定していれば Wi-Fi、ネットがない・不安定なら LTE",
      keep: { kinds: ["initial_campaign"] },
      blocks: [
        muModelTable(2),
        {
          type: "steps",
          title: "どちらにするか、3つの質問で決める",
          steps: [
            { title: "ネット回線はある？", body: "ない → LTEモデル。ある → 次へ", say: "「お店に光回線のネットは来ていますか？」" },
            { title: "Wi-Fi はよく切れない？", body: "よく切れる・ルーターを夜切る → LTEモデル。安定している → 次へ", say: "「Wi-Fi が途切れて困ることはありますか？」" },
            { title: "仕事の通信もまとめたい？", body: "レジ・決済端末の通信もまとめたい → USEN MUSIC with AIR（LTE）。そうでない → Wi-Fiモデル", say: "「レジやカードの機械はどのネットにつないでいますか？」" },
          ],
          sourceIds: ["mu-price", "mu-faq"],
        },
        {
          type: "note",
          tone: "info",
          body: "公式の料金表では LTEモデルに「おすすめ」と書かれている。ただし、お店にネットがあるなら Wi-Fiモデルも選べる。基本利用料は約款で Wi-Fi 6,000円・LTE 7,000円（税抜）。Wi-Fiモデルは回線の料金が別なので、両方の合計を見積もりで並べる。",
          sourceIds: ["mu-price", "mu-yakkan"],
        },
      ],
    },

    // ===== 7 他の流し方との比較（どちらにも） =====
    {
      id: "mw-compare",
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
          title: "USEN MUSIC にしかないもの（個人向け配信と比べて）",
          items: [
            { icon: "shield", title: "お店で流す許諾", body: "どの曲も商用の許諾ずみ。店舗に合わない曲は専任チームが外している", sourceIds: ["mu-faq", "mu-func"] },
            { icon: "clock", title: "時間で切り替え", body: "時間帯・天気・季節で自動で番組を変える", sourceIds: ["mu-func"] },
            { icon: "megaphone", title: "店内放送", body: "業種別のアナウンスを時間を決めて流せる", sourceIds: ["mu-func"] },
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
      id: "mw-strengths",
      audience: "both",
      kind: "strengths",
      title: "USEN MUSIC（Wi-Fiモデル）の強み",
      shortLabel: "強み",
      conclusion: "著作権の手続きがいらず、選曲は自動、今のネットを活かせ、困ったら USEN ひとつで済む",
      blocks: [
        {
          type: "strengths",
          items: [
            ...MU_COMMON_STRENGTHS,
            {
              what: "今のネットを活かせる",
              why: "タブレットに通信機能を入れず、お店の回線と Wi-Fi で流す。回線がすでにあるお店向けのモデル",
              pitch: "「今お店にある Wi-Fi につなぐだけで流せます」",
              evidence: "よくある質問（ネット環境がある店舗向けに通信機能のない Wi-Fiモデル）、料金ページ",
              sourceIds: ["mu-faq", "mu-price"],
            },
            {
              what: "携帯の電波に左右されない",
              why: "電波ではなくお店のネットで届くので、携帯の電波が入りにくい場所でもネットが安定していれば流せる",
              pitch: "「地下で携帯がつながりにくくても、お店のネットで流せます」",
              evidence: "料金ページ（Wi-Fiモデルは通信回線と Wi-Fi を使う）",
              sourceIds: ["mu-price"],
            },
          ],
        },
        MU_SUPPORT_POINTS,
      ],
    },

    // ===== 9 営業：商談の流れ =====
    {
      id: "mw-sales-flow",
      audience: "sales",
      kind: "sales_flow",
      title: "商談の流れ",
      shortLabel: "商談の流れ",
      conclusion: "今の流し方を聞き、ネットの様子でモデルを決め、見積もりにつなげる",
      blocks: [
        {
          type: "steps",
          steps: [
            { title: "最初の一言", body: "BGM を何で流しているかを聞く。責めない", say: "「いい雰囲気ですね。BGM は何で流されていますか？」" },
            { title: "著作権の話", body: "個人向けの配信は店舗では規約違反と、やさしく伝える", say: "「実はお店で流すには手続きが要るんです。知らない方が多いんですよ」" },
            { title: "ネットを聞く", body: "光回線・Wi-Fi があるか、よく切れないか", say: "「お店の Wi-Fi は安定していますか？」" },
            { title: "モデルを決める", body: "安定したネットがあれば Wi-Fiモデル、なければ LTEモデル", say: "「今の Wi-Fi につなぐ形なら、BGM 用の回線はいりません」" },
            { title: "機能を見せる", body: "時間で変わる番組・AI・店内放送を見せる", say: "「朝と夜で曲が自動で変わり、閉店の案内も流せます」" },
            { title: "見積もりへ", body: "店の広さ・今の音響機器を確かめ、現地の確認と見積もりの日を決める", say: "「スピーカーを見せていただければ、見積もりをお出しします」" },
          ],
        },
      ],
    },

    // ===== 10 営業：場面ごとの一言 =====
    {
      id: "mw-talks",
      audience: "sales",
      kind: "sales_talk",
      title: "場面ごとの一言",
      shortLabel: "場面ごとの一言",
      conclusion: "責めずに、お店の雰囲気をほめてから。金額は見積もりで",
      blocks: [
        {
          type: "talks",
          items: [
            { scene: "忙しそうなとき", line: "「お忙しいところすみません。チャンネルの一覧だけ置いて、また伺います」", point: "ピークの時間は避ける" },
            { scene: "音楽アプリを流している", line: "「お店で流すには手続きが要るんです。USEN MUSIC はそれを全部やっています」", point: "「犯罪」「違法」と責めない" },
            { scene: "Wi-Fi がある", line: "「今の Wi-Fi につなぐだけで、BGM のための回線はいりません」", point: "Wi-Fi の名前とパスワードを設置の日までに" },
            { scene: "Wi-Fi が不安定と言われた", line: "「それなら SIM が入った LTEモデルにすると、お店のネットに左右されません」", point: "無理に Wi-Fiモデルにしない" },
            { scene: "金額を聞かれた", line: "「基本利用料は月6,000円（税抜）です。初期費用とスピーカーは広さで変わるので見積もりでお出しします」", point: "合計のように言わない。回線の料金は別" },
            { scene: "雰囲気にこだわるお店", line: "「AI が使うほどお店の好みを覚えていきます。合わない曲は押すだけで外せます」", point: "LIKE・DISLIKE を見せる" },
            { scene: "締め", line: "「スピーカーの場所を見せていただけますか。現地の確認の日を決めましょう」", point: "次の約束を決めて帰る" },
          ],
        },
      ],
    },

    // ===== 11 営業：断り文句と返し方 =====
    {
      id: "mw-objections",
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
              say: "Wi-Fi がたまに切れるけど大丈夫？",
              answer: "Wi-Fiモデルはお店のネットに左右されます。よく切れるなら、SIM が入っていてお店のネットを使わない LTEモデルもあります。",
              check: "切れる頻度・ルーターを夜に切っていないか",
              sourceIds: ["mu-price", "mu-faq"],
            },
            {
              say: "回線をもう1本引くのは嫌だ。",
              answer: "Wi-Fiモデルは今のお店のネットにつなぐので、BGM のための回線はいりません。",
              check: "タブレットの置き場所まで Wi-Fi が届くか",
              sourceIds: ["mu-price"],
            },
          ],
        },
      ],
    },

    // ===== 12 営業：言ってはいけないこと =====
    {
      id: "mw-donts",
      audience: "sales",
      kind: "donts",
      title: "聞いてはいけない・言ってはいけないこと",
      shortLabel: "言ってはいけない",
      conclusion: "責める言い方・根拠のない言い切り・その場の金額は言わない",
      blocks: [
        {
          type: "donts",
          items: [
            ...MU_COMMON_DONTS,
            { text: "「Wi-Fiモデルのほうが安いです」", why: "モデルで月額が変わるとしか公式に書かれていない", instead: "「両方の見積もりを並べてお見せします」" },
            { text: "「Wi-Fi が不安定でも大丈夫です」", why: "Wi-Fiモデルはお店のネットに左右される", instead: "不安定なら LTEモデルを出す" },
            { text: "Wi-Fi のパスワードをメモして持ち帰る", why: "お店の大事な情報。設置の日に USEN のスタッフとお店で入れる", instead: "「設置の日にわかるようにしておいてください」" },
          ],
        },
      ],
    },

    // ===== 13 営業：商談前の確認リスト =====
    {
      id: "mw-prep",
      audience: "sales",
      kind: "prep",
      title: "商談前の確認リスト",
      shortLabel: "商談前の確認",
      conclusion: "今の流し方・音響・ネットの様子を確かめてから見積もりへ",
      blocks: [
        {
          type: "checklist",
          groups: [
            MU_COMMON_PREP,
            {
              title: "ネット（Wi-Fiモデルに合うか）",
              items: [
                "光回線などのネット回線があるか（開業前なら開通日）",
                "Wi-Fi が安定しているか・夜にルーターを切っていないか",
                "タブレットを置く場所まで Wi-Fi が届くか",
                "お客さん用の Wi-Fi と同じ回線で混んでいないか",
                "レジ・決済端末の通信もまとめたいか（それなら LTE の with AIR）",
              ],
            },
            {
              title: "行く前に公式で最新を確認",
              items: ["料金ページ（見積もりの案内・セットの種類）", "チャンネル一覧", "サポートの時間"],
            },
          ],
        },
      ],
    },
  ],
};
